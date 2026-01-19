import { z } from 'zod';
import { insertDatasetSchema, datasets, insights } from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

// ============================================
// API CONTRACT
// ============================================
export const api = {
  datasets: {
    list: {
      method: 'GET' as const,
      path: '/api/datasets',
      responses: {
        200: z.array(z.custom<typeof datasets.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/datasets/:id',
      responses: {
        200: z.custom<typeof datasets.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    upload: {
      method: 'POST' as const,
      path: '/api/datasets',
      // Input validation handled by multer/busboy, schema here for ref
      responses: {
        201: z.custom<typeof datasets.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/datasets/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    analyze: {
      method: 'POST' as const,
      path: '/api/datasets/:id/analyze',
      input: z.object({
        query: z.string().optional(),
      }),
      responses: {
        200: z.object({
          insights: z.array(z.custom<typeof insights.$inferSelect>()),
          summary: z.string(),
        }),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  insights: {
    list: {
      method: 'GET' as const,
      path: '/api/datasets/:id/insights',
      responses: {
        200: z.array(z.custom<typeof insights.$inferSelect>()),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
};

// ============================================
// URL HELPER
// ============================================
export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

// ============================================
// TYPE HELPERS
// ============================================
export type DatasetResponse = z.infer<typeof api.datasets.get.responses[200]>;
export type AnalysisResponse = z.infer<typeof api.datasets.analyze.responses[200]>;
