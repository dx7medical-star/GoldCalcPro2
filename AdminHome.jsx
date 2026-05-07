import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, History, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AdminHome() {
  const navigate = useNavigate();

  const sections = [
    { path: '/admin',         icon: LayoutDashboard, label: 'Dashboard',         color: 'text-primary',  bg: 'bg-primary/10' },
    { path: '/admin/users',   icon: Users,           label: 'Foydalanuvchilar',  color: 'text-chart-2',  bg: 'bg-chart-2/10' },
    { path: '/admin/history', icon: History,         label: 'Hisob-kitob tarixi', color: 'text-accent',  bg: 'bg-accent/10' },
  ];

  return (
    <div className="space-y-2">
      {sections.map((sec, i) => {
        const Icon = sec.icon;
        return (
          <motion.button
            key={sec.path}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => navigate(sec.path)}
            className="w-full flex items-center gap-4 bg-card rounded-2xl border border-border px-4 py-3.5 text-left active:scale-[0.98] transition-transform duration-100 hover:bg-muted/30"
          >
            <div className={`w-10 h-10 rounded-xl ${sec.bg} flex items-center justify-center shrink-0`}>
              <Icon className={`w-5 h-5 ${sec.color}`} />
            </div>
            <span className="flex-1 text-sm font-medium text-foreground">{sec.label}</span>
            <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
          </motion.button>
        );
      })}
    </div>
  );
}