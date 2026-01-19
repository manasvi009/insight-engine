import { useState, useRef, useEffect } from "react";
import { Layout } from "../components/ui/Layout";
import { useRoute } from "wouter";
import { useDataset, useAnalyzeDataset } from "../hooks/use-datasets";
import { useInsights } from "../hooks/use-insights";
import { 
  Send, 
  Sparkles, 
  Table as TableIcon, 
  BarChart2, 
  MessageSquare,
  Bot
} from "lucide-react";
import { InsightChart } from "../components/charts/AnalysisCharts";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";

type ViewMode = "data" | "charts" | "chat";

export default function DatasetAnalysis() {
  const [, params] = useRoute("/dataset/:id");
  const id = parseInt(params?.id || "0");
  
  const { data: dataset, isLoading: isDatasetLoading } = useDataset(id);
  const { data: insights, isLoading: isInsightsLoading } = useInsights(id);
  const analyzeMutation = useAnalyzeDataset();
  
  const [activeView, setActiveView] = useState<ViewMode>("charts");
  const [chatQuery, setChatQuery] = useState("");
  const [chatHistory, setChatHistory] = useState<Array<{role: 'user' | 'assistant', content: string | React.ReactNode}>>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initial welcome message
  useEffect(() => {
    if (dataset && chatHistory.length === 0) {
      setChatHistory([
        {
          role: 'assistant',
          content: `Hello! I've analyzed **${dataset.originalName}**. You can ask me questions like "Show me the sales trend" or "What are the outliers?".`
        }
      ]);
    }
  }, [dataset]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory]);

  const handleSendMessage = async () => {
    if (!chatQuery.trim()) return;
    
    const userMsg = chatQuery;
    setChatQuery("");
    setChatHistory(prev => [...prev, { role: 'user', content: userMsg }]);

    try {
      // Optimistic update waiting state could be added here
      const result = await analyzeMutation.mutateAsync({ id, query: userMsg });
      
      const newInsights = result.insights.filter(i => i.type === 'chart').map((insight, idx) => (
        <div key={`chat-chart-${Date.now()}-${idx}`} className="my-4 h-64 w-full">
          <InsightChart insight={insight} />
        </div>
      ));

      setChatHistory(prev => [
        ...prev, 
        { 
          role: 'assistant', 
          content: (
            <div className="space-y-4">
              <p>{result.summary}</p>
              {newInsights}
            </div>
          ) 
        }
      ]);
    } catch (err) {
      setChatHistory(prev => [...prev, { role: 'assistant', content: "Sorry, I couldn't analyze that right now." }]);
    }
  };

  if (isDatasetLoading || isInsightsLoading) {
    return (
      <Layout>
        <div className="h-full flex items-center justify-center">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-muted-foreground animate-pulse">Loading analysis...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!dataset) return <div>Dataset not found</div>;

  return (
    <Layout>
      <div className="h-[calc(100vh-100px)] flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between mb-6 pb-6 border-b border-border">
          <div>
            <h1 className="text-2xl font-display font-bold">{dataset.originalName}</h1>
            <p className="text-sm text-muted-foreground">{dataset.rowCount?.toLocaleString()} rows • Uploaded today</p>
          </div>
          
          <div className="flex bg-muted/50 p-1 rounded-xl">
            <TabButton 
              active={activeView === "data"} 
              onClick={() => setActiveView("data")} 
              icon={TableIcon} 
              label="Data Preview" 
            />
            <TabButton 
              active={activeView === "charts"} 
              onClick={() => setActiveView("charts")} 
              icon={BarChart2} 
              label="Visualizations" 
            />
            <TabButton 
              active={activeView === "chat"} 
              onClick={() => setActiveView("chat")} 
              icon={MessageSquare} 
              label="AI Assistant" 
            />
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 min-h-0 overflow-hidden relative">
          <AnimatePresence mode="wait">
            
            {/* Visualizations View */}
            {activeView === "charts" && (
              <motion.div 
                key="charts"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full overflow-y-auto pr-2 pb-20"
              >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {insights?.filter(i => i.type === 'chart').map((insight, idx) => (
                    <InsightChart key={insight.id} insight={insight} />
                  ))}
                  {insights?.length === 0 && (
                    <div className="col-span-full text-center py-20 text-muted-foreground">
                      No charts generated yet. Try asking the AI to visualize something!
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Data Preview View */}
            {activeView === "data" && (
              <motion.div
                key="data"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full overflow-auto bg-card rounded-2xl border border-border"
              >
                {/* Simplified Data Table Placeholder - real data would come from an endpoint */}
                <div className="p-8 text-center text-muted-foreground">
                  <TableIcon className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p>Raw data preview is available in the backend.</p>
                  <p className="text-sm">For this demo, focus on the charts and AI chat.</p>
                </div>
              </motion.div>
            )}

            {/* Chat View */}
            {activeView === "chat" && (
              <motion.div
                key="chat"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full flex flex-col bg-card rounded-2xl border border-border shadow-sm overflow-hidden"
              >
                <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6">
                  {chatHistory.map((msg, idx) => (
                    <div key={idx} className={clsx("flex gap-4", msg.role === 'user' ? "flex-row-reverse" : "flex-row")}>
                      <div className={clsx(
                        "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                        msg.role === 'user' ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground"
                      )}>
                        {msg.role === 'user' ? "U" : <Bot className="w-5 h-5" />}
                      </div>
                      <div className={clsx(
                        "max-w-[80%] rounded-2xl p-4 text-sm leading-relaxed shadow-sm",
                        msg.role === 'user' 
                          ? "bg-primary text-primary-foreground rounded-tr-sm" 
                          : "bg-muted text-foreground rounded-tl-sm"
                      )}>
                        {msg.content}
                      </div>
                    </div>
                  ))}
                  {analyzeMutation.isPending && (
                    <div className="flex gap-4">
                      <div className="w-8 h-8 rounded-full bg-accent text-accent-foreground flex items-center justify-center shrink-0">
                         <Bot className="w-5 h-5" />
                      </div>
                      <div className="bg-muted rounded-2xl rounded-tl-sm p-4 flex items-center gap-2">
                        <span className="w-2 h-2 bg-foreground/40 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-2 h-2 bg-foreground/40 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-2 h-2 bg-foreground/40 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-4 border-t border-border bg-card">
                  <div className="relative flex items-center">
                    <input
                      type="text"
                      value={chatQuery}
                      onChange={(e) => setChatQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                      placeholder="Ask a question about your data..."
                      className="w-full bg-muted border-none rounded-xl py-3 pl-4 pr-12 focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                    />
                    <button 
                      onClick={handleSendMessage}
                      disabled={!chatQuery.trim() || analyzeMutation.isPending}
                      className="absolute right-2 p-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Layout>
  );
}

function TabButton({ active, onClick, icon: Icon, label }: { active: boolean, onClick: () => void, icon: any, label: string }) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
        active 
          ? "bg-white text-foreground shadow-sm" 
          : "text-muted-foreground hover:text-foreground hover:bg-white/50"
      )}
    >
      <Icon className="w-4 h-4" />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
