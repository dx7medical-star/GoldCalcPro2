import React from 'react';
import { motion } from 'framer-motion';

export default function ResultCard({ label, value, variant = 'default', suffix = '' }) {
  const variants = {
    default: 'bg-card border border-border',
    profit: 'bg-chart-2/10 border border-chart-2/30',
    loss: 'bg-destructive/10 border border-destructive/30',
    primary: 'bg-primary/10 border border-primary/30',
  };

  const textVariants = {
    default: 'text-foreground',
    profit: 'text-chart-2',
    loss: 'text-destructive',
    primary: 'text-primary',
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`rounded-xl p-4 ${variants[variant]}`}
    >
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-xl font-bold ${textVariants[variant]}`}>
        {value}{suffix}
      </p>
    </motion.div>
  );
}