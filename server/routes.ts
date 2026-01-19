import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import fs from "fs";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerAudioRoutes } from "./replit_integrations/audio";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";
import { parse as parseCsv } from "csv-parse/sync";

// Setup OpenAI
const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

// Setup upload directory
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const upload = multer({ 
  dest: uploadDir,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // 1. Setup Auth
  await setupAuth(app);
  registerAuthRoutes(app);
  
  // 2. Setup Chat & Audio Integrations
  registerChatRoutes(app);
  registerAudioRoutes(app);

  // 3. API Routes

  // List Datasets
  app.get(api.datasets.list.path, isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const userId = user.claims.sub;
    const datasets = await storage.listDatasets(userId);
    res.json(datasets);
  });

  // Get Dataset
  app.get(api.datasets.get.path, isAuthenticated, async (req, res) => {
    const id = parseInt(req.params.id);
    const dataset = await storage.getDataset(id);
    
    if (!dataset) return res.status(404).json({ message: "Dataset not found" });
    
    // Check ownership
    const user = req.user as any;
    if (dataset.userId !== user.claims.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    res.json(dataset);
  });

  // Upload Dataset
  app.post(api.datasets.upload.path, isAuthenticated, upload.single("file"), async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const user = req.user as any;
    const userId = user.claims.sub;

    try {
      const dataset = await storage.createDataset({
        userId,
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        filePath: req.file.path,
        rowCount: 0,
        columnNames: [],
        summary: {},
      });

      // Async: Parse and update stats
      // In a real app, this should be a background job
      processDataset(dataset.id, req.file.path);

      res.status(201).json(dataset);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Failed to upload dataset" });
    }
  });

  // Delete Dataset
  app.delete(api.datasets.delete.path, isAuthenticated, async (req, res) => {
    const id = parseInt(req.params.id);
    const dataset = await storage.getDataset(id);
    
    if (!dataset) return res.status(404).json({ message: "Dataset not found" });
    
    const user = req.user as any;
    if (dataset.userId !== user.claims.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Delete file
    if (fs.existsSync(dataset.filePath)) {
      fs.unlinkSync(dataset.filePath);
    }

    await storage.deleteDataset(id);
    res.status(204).send();
  });

  // List Insights
  app.get(api.insights.list.path, isAuthenticated, async (req, res) => {
    const id = parseInt(req.params.id);
    // Verify dataset access first
    const dataset = await storage.getDataset(id);
    if (!dataset) return res.status(404).json({ message: "Dataset not found" });
    
    const user = req.user as any;
    if (dataset.userId !== user.claims.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const insights = await storage.listInsights(id);
    res.json(insights);
  });

  // Analyze Dataset (AI)
  app.post(api.datasets.analyze.path, isAuthenticated, async (req, res) => {
    const id = parseInt(req.params.id);
    const { query } = req.body; // Optional specific question

    const dataset = await storage.getDataset(id);
    if (!dataset) return res.status(404).json({ message: "Dataset not found" });

    const user = req.user as any;
    if (dataset.userId !== user.claims.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    try {
      const insights = await generateInsights(dataset, query);
      res.json(insights);
    } catch (err) {
      console.error("Analysis failed:", err);
      res.status(500).json({ message: "Analysis failed" });
    }
  });

  return httpServer;
}

// Helper: Process dataset to extract metadata (basic)
async function processDataset(datasetId: number, filePath: string) {
  try {
    const fileContent = fs.readFileSync(filePath, "utf-8");
    // Simple CSV parsing for now. 
    // NOTE: This reads full file into memory. For large files, use streaming.
    const records = parseCsv(fileContent, {
      columns: true,
      skip_empty_lines: true,
      to: 100 // Only read first 100 rows for summary/preview to save memory
    });

    if (records.length > 0) {
      const columnNames = Object.keys(records[0]);
      // Estimate total rows (simple line count for speed)
      const fullContent = fs.readFileSync(filePath, "utf-8");
      const totalRows = fullContent.split('\n').length - 1; // Approx

      await storage.updateDatasetSummary(datasetId, totalRows, columnNames, {
        preview: records.slice(0, 5)
      });
    }
  } catch (err) {
    console.error(`Failed to process dataset ${datasetId}:`, err);
  }
}

// Helper: Generate AI Insights
async function generateInsights(dataset: any, userQuery?: string) {
  // Read data sample
  const fileContent = fs.readFileSync(dataset.filePath, "utf-8");
  const records = parseCsv(fileContent, {
    columns: true,
    skip_empty_lines: true,
    to: 50 // Send small sample to AI
  });

  const prompt = `
    You are a data analyst. Analyze the following dataset sample (first 50 rows).
    Dataset Name: ${dataset.originalName}
    User Query: ${userQuery || "Provide general insights and trends."}
    
    Data Sample:
    ${JSON.stringify(records)}

    Provide a response in JSON format with the following structure:
    {
      "summary": "A brief text summary of the analysis.",
      "insights": [
        {
          "type": "chart",
          "title": "Chart Title",
          "description": "Description of what this chart shows.",
          "content": {
            "chartType": "bar" | "line" | "pie",
            "data": [{"label": "A", "value": 10}, ...],
            "xAxisKey": "label",
            "yAxisKey": "value"
          }
        },
        {
          "type": "text",
          "title": "Key Finding",
          "description": "Explanation of the finding.",
          "content": { "text": "..." }
        }
      ]
    }
  `;

  const completion = await openai.chat.completions.create({
    model: "gpt-5.1",
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
  });

  const result = JSON.parse(completion.choices[0].message.content || "{}");

  // Save insights to DB
  const savedInsights = [];
  if (result.insights && Array.isArray(result.insights)) {
    for (const item of result.insights) {
      const saved = await storage.createInsight({
        datasetId: dataset.id,
        type: item.type,
        title: item.title,
        description: item.description,
        content: item.content,
      });
      savedInsights.push(saved);
    }
  }

  return {
    summary: result.summary,
    insights: savedInsights
  };
}
