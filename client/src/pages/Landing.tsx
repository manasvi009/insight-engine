import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import { ArrowRight, BarChart2, Brain, Zap, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans selection:bg-primary/20">
      {/* Navigation */}
      <header className="px-6 py-6 max-w-7xl mx-auto w-full flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="w-8 h-8 text-primary" />
          <span className="font-display font-bold text-xl tracking-tight">SmartAnalytix</span>
        </div>
        <div>
          {user ? (
            <Link href="/dashboard">
              <button className="bg-primary text-primary-foreground px-6 py-2.5 rounded-full font-medium hover:bg-primary/90 transition-all hover:shadow-lg hover:shadow-primary/20">
                Go to Dashboard
              </button>
            </Link>
          ) : (
            <Link href="/api/login">
              <button className="bg-foreground text-background px-6 py-2.5 rounded-full font-medium hover:bg-foreground/90 transition-all">
                Log In
              </button>
            </Link>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 pt-20 pb-32 max-w-5xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-accent/10 text-accent font-semibold text-sm mb-6 border border-accent/20">
            AI-Powered Intelligence
          </span>
          <h1 className="text-5xl md:text-7xl font-display font-bold tracking-tight text-foreground mb-6 leading-[1.1]">
            Turn your data into <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">actionable insights</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
            Upload your spreadsheets and let our AI handle the heavy lifting. 
            Automated cleaning, beautiful visualizations, and deep insights in seconds.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {user ? (
               <Link href="/upload">
                <button className="group relative px-8 py-4 rounded-full font-semibold text-lg bg-primary text-primary-foreground shadow-xl shadow-primary/30 hover:shadow-2xl hover:shadow-primary/40 hover:-translate-y-1 transition-all duration-300">
                  <span className="flex items-center gap-2">
                    Start Analyzing <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </button>
              </Link>
            ) : (
              <Link href="/api/login">
                <button className="group relative px-8 py-4 rounded-full font-semibold text-lg bg-primary text-primary-foreground shadow-xl shadow-primary/30 hover:shadow-2xl hover:shadow-primary/40 hover:-translate-y-1 transition-all duration-300">
                  <span className="flex items-center gap-2">
                    Get Started Free <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </button>
              </Link>
            )}
            
            <button className="px-8 py-4 rounded-full font-semibold text-lg bg-card border border-border text-foreground hover:bg-muted/50 transition-colors">
              View Demo
            </button>
          </div>
        </motion.div>

        {/* Feature Grid */}
        <div className="grid md:grid-cols-3 gap-8 mt-32 w-full text-left">
          <FeatureCard 
            icon={<Zap className="w-6 h-6 text-amber-500" />}
            title="Instant Analysis"
            description="Upload CSV or Excel files and get immediate statistical summaries and data cleaning."
          />
          <FeatureCard 
            icon={<BarChart2 className="w-6 h-6 text-blue-500" />}
            title="Smart Visualizations"
            description="Automatically generated charts that best represent your data patterns and trends."
          />
          <FeatureCard 
            icon={<ShieldCheck className="w-6 h-6 text-emerald-500" />}
            title="Secure & Private"
            description="Your data is processed securely and private to your account. Enterprise-grade security."
          />
        </div>
      </main>

      {/* Decorative Background Elements */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/5 rounded-full blur-[120px]" />
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="bg-card p-6 rounded-2xl border border-border shadow-sm hover:shadow-md transition-shadow">
      <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-bold font-display mb-2">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">
        {description}
      </p>
    </div>
  );
}
