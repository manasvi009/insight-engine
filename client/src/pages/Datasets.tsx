import { Layout } from "../components/ui/Layout";
import { useDatasets, useDeleteDataset } from "../hooks/use-datasets";
import { Link } from "wouter";
import { format } from "date-fns";
import { FileText, Trash2, ArrowRight, Plus } from "lucide-react";
import { motion } from "framer-motion";

export default function Datasets() {
  const { data: datasets, isLoading } = useDatasets();
  const deleteDataset = useDeleteDataset();

  if (isLoading) return <div className="p-8">Loading...</div>;

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">My Datasets</h1>
            <p className="text-muted-foreground mt-1">Manage and analyze your uploaded files.</p>
          </div>
          <Link href="/upload">
            <button className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 rounded-xl font-semibold transition-all shadow-lg shadow-primary/20">
              <Plus className="w-5 h-5" />
              Upload New
            </button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {datasets?.map((dataset: any, index: number) => (
            <motion.div
              key={dataset.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="group bg-card border border-border rounded-2xl p-6 hover:shadow-lg transition-all hover:border-primary/50 relative"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <FileText className="w-6 h-6" />
                </div>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    if(confirm("Delete this dataset?")) deleteDataset.mutate(dataset.id);
                  }}
                  className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              
              <h3 className="text-lg font-bold font-display text-foreground truncate mb-1" title={dataset.originalName}>
                {dataset.originalName}
              </h3>
              <p className="text-sm text-muted-foreground mb-6">
                {dataset.rowCount?.toLocaleString()} rows • {format(new Date(dataset.createdAt), 'MMM d, yyyy')}
              </p>
              
              <Link href={`/dataset/${dataset.id}`}>
                <button className="w-full py-2.5 rounded-xl border border-border text-foreground font-medium hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all flex items-center justify-center gap-2 group-hover:shadow-md">
                  Analyze Data <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
            </motion.div>
          ))}
          
          {/* Empty State / Add New Card */}
          <Link href="/upload">
            <div className="border-2 border-dashed border-border rounded-2xl p-6 flex flex-col items-center justify-center text-center h-full min-h-[220px] cursor-pointer hover:border-primary hover:bg-primary/5 transition-all group">
              <div className="w-12 h-12 rounded-full bg-muted group-hover:bg-primary/20 flex items-center justify-center mb-4 transition-colors">
                <Plus className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
              <h3 className="font-semibold text-foreground">Upload New Dataset</h3>
              <p className="text-sm text-muted-foreground mt-1">CSV or Excel files supported</p>
            </div>
          </Link>
        </div>
      </div>
    </Layout>
  );
}
