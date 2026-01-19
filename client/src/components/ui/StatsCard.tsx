import { ReactNode } from "react";
import { motion } from "framer-motion";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: string;
  color?: string;
}

export function StatsCard({ title, value, icon, trend, color = "bg-primary" }: StatsCardProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-2xl p-6 border border-border shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-muted-foreground font-medium text-sm">{title}</h3>
        <div className={`p-2 rounded-lg ${color} bg-opacity-10 text-opacity-100`}>
          {icon}
        </div>
      </div>
      <div className="flex items-end gap-2">
        <span className="text-3xl font-display font-bold text-foreground">{value}</span>
        {trend && (
          <span className="text-xs font-medium text-emerald-500 mb-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10">
            {trend}
          </span>
        )}
      </div>
    </motion.div>
  );
}
