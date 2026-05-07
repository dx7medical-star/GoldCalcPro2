import React from 'react';
import { motion } from 'framer-motion';

const colors = {
  primary: 'bg-primary/10 text-primary border-primary/20',
  profit: 'bg-chart-2/10 text-chart-2 border-chart-2/20',
  loss: 'bg-destructive/10 text-destructive border-destructive/20',
  accent: 'bg-accent/20 text-accent-foreground border-accent/30',
  muted: 'bg-muted text-muted-foreground border-border',
};

export default function AdminStatCard({ icon: Icon, label, value, color = 'primary' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-xl border border-border p-4 flex items-center gap-4"
    >
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center border ${colors[color]}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-xs text-muted-foreground font-medium">{label}</p>
        <p className="text-xl font-bold text-foreground">{value}</p>
      </div>
    </motion.div>
  );
}