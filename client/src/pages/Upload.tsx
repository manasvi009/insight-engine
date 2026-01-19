import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Layout } from "../components/ui/Layout";
import { useUploadDataset } from "../hooks/use-datasets";
import { UploadCloud, FileText, Loader2 } from "lucide-react";
import { useLocation } from "wouter";

export default function Upload() {
  const uploadMutation = useUploadDataset();
  const [, setLocation] = useLocation();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      uploadMutation.mutate(acceptedFiles[0], {
        onSuccess: (data) => {
          // Redirect to the analysis page of the new dataset
          setLocation(`/dataset/${data.id}`);
        }
      });
    }
  }, [uploadMutation, setLocation]);

  const { getRootProps, getInputProps, isDragActive, acceptedFiles } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx']
    },
    maxFiles: 1
  });

  return (
    <Layout>
      <div className="max-w-4xl mx-auto h-[calc(100vh-140px)] flex flex-col items-center justify-center">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-display font-bold mb-2">Upload Data</h1>
          <p className="text-muted-foreground">Drag and drop your CSV or Excel file to begin analysis.</p>
        </div>

        <div 
          {...getRootProps()} 
          className={`
            w-full max-w-2xl aspect-[3/2] rounded-3xl border-2 border-dashed 
            flex flex-col items-center justify-center cursor-pointer transition-all duration-300
            ${isDragActive ? "border-primary bg-primary/5 scale-102" : "border-border bg-card hover:border-primary/50"}
            ${uploadMutation.isPending ? "opacity-50 pointer-events-none" : ""}
          `}
        >
          <input {...getInputProps()} />
          
          {uploadMutation.isPending ? (
            <div className="flex flex-col items-center animate-pulse">
              <Loader2 className="w-16 h-16 text-primary animate-spin mb-4" />
              <p className="text-lg font-medium text-primary">Processing your file...</p>
              <p className="text-sm text-muted-foreground mt-2">This usually takes a few seconds.</p>
            </div>
          ) : (
            <>
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                <UploadCloud className="w-10 h-10 text-primary" />
              </div>
              
              {acceptedFiles.length > 0 ? (
                <div className="flex items-center gap-3 bg-muted px-4 py-2 rounded-lg">
                  <FileText className="w-5 h-5 text-primary" />
                  <span className="font-medium">{acceptedFiles[0].name}</span>
                </div>
              ) : (
                <>
                  <p className="text-xl font-medium mb-2">
                    {isDragActive ? "Drop file here..." : "Drag & Drop file here"}
                  </p>
                  <p className="text-muted-foreground mb-8">or click to browse</p>
                  <div className="px-4 py-1.5 rounded-full bg-muted text-xs font-medium text-muted-foreground">
                    Supports .CSV, .XLSX
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
