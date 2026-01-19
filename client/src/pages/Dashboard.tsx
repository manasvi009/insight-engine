import { Layout } from "../components/ui/Layout";
import { useDatasets } from "../hooks/use-datasets";
import { StatsCard } from "../components/ui/StatsCard";
import { 
  FileText, 
  BarChart, 
  Clock, 
  Plus,
  Trash2,
  ArrowUpRight
} from "lucide-react";
import { Link } from "wouter";
import { useDeleteDataset } from "@/hooks/use-datasets";
import { format } from "date-fns";

export default function Dashboard() {
  const { data: datasets, isLoading } = useDatasets();
  const deleteDataset = useDeleteDataset();

  if (isLoading) {
    return (
      <Layout>
        <div className="animate-pulse space-y-8">
          <div className="h-8 w-48 bg-gray-200 rounded-lg"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="h-32 bg-gray-200 rounded-2xl"></div>
            <div className="h-32 bg-gray-200 rounded-2xl"></div>
            <div className="h-32 bg-gray-200 rounded-2xl"></div>
          </div>
        </div>
      </Layout>
    );
  }

  const datasetList = datasets || [];
  const totalDatasets = datasetList.length;
  const totalRows = datasetList.reduce((acc: number, curr: any) => acc + (curr.rowCount || 0), 0);
  
  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground mt-1">Welcome back to your analytics overview.</p>
          </div>
          <Link href="/upload">
            <button className="hidden md:flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 rounded-xl font-semibold transition-all shadow-lg shadow-primary/20">
              <Plus className="w-5 h-5" />
              Upload Dataset
            </button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatsCard 
            title="Total Datasets" 
            value={totalDatasets} 
            icon={<FileText className="w-5 h-5 text-primary" />}
            color="bg-primary"
          />
          <StatsCard 
            title="Total Data Rows" 
            value={totalRows.toLocaleString()} 
            icon={<BarChart className="w-5 h-5 text-accent" />} 
            color="bg-accent"
          />
          <StatsCard 
            title="Recent Activity" 
            value={datasetList.length > 0 ? "Active" : "None"} 
            icon={<Clock className="w-5 h-5 text-emerald-500" />} 
            color="bg-emerald-500"
          />
        </div>

        {/* Recent Files Table */}
        <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
          <div className="p-6 border-b border-border flex items-center justify-between">
            <h2 className="text-lg font-display font-bold">Recent Datasets</h2>
            <Link href="/datasets">
              <span className="text-sm font-medium text-primary hover:underline cursor-pointer">View All</span>
            </Link>
          </div>
          
          {datasetList.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground flex flex-col items-center">
              <FileText className="w-12 h-12 mb-4 opacity-20" />
              <p>No datasets uploaded yet.</p>
              <Link href="/upload">
                <button className="mt-4 text-primary font-medium hover:underline">Upload your first file</button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-muted/50 border-b border-border">
                    <th className="px-6 py-4 font-semibold text-muted-foreground">Name</th>
                    <th className="px-6 py-4 font-semibold text-muted-foreground">Rows</th>
                    <th className="px-6 py-4 font-semibold text-muted-foreground">Uploaded</th>
                    <th className="px-6 py-4 font-semibold text-muted-foreground text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {datasetList.slice(0, 5).map((dataset: any) => (
                    <tr key={dataset.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4 font-medium text-foreground">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center text-primary">
                            <FileText className="w-4 h-4" />
                          </div>
                          {dataset.originalName}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">{dataset.rowCount?.toLocaleString()}</td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {format(new Date(dataset.createdAt), 'MMM d, yyyy')}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link href={`/dataset/${dataset.id}`}>
                            <button className="p-2 hover:bg-primary/10 text-primary rounded-lg transition-colors group" title="Analyze">
                              <ArrowUpRight className="w-4 h-4 group-hover:scale-110 transition-transform" />
                            </button>
                          </Link>
                          <button 
                            onClick={() => {
                              if(confirm('Are you sure you want to delete this dataset?')) {
                                deleteDataset.mutate(dataset.id);
                              }
                            }}
                            className="p-2 hover:bg-destructive/10 text-muted-foreground hover:text-destructive rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
