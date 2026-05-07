import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function OrderTypeToggle({ value, onChange }) {
  return (
    <div className="flex rounded-xl overflow-hidden border border-border bg-muted p-1 gap-1">
      <button
        type="button"
        onClick={() => onChange('buy')}
        className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all duration-200
          ${value === 'buy'
            ? 'bg-chart-2 text-white shadow-sm'
            : 'text-muted-foreground hover:text-foreground'
          }`}
      >
        <TrendingUp className="w-4 h-4" />
        BUY
      </button>
      <button
        type="button"
        onClick={() => onChange('sell')}
        className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all duration-200
          ${value === 'sell'
            ? 'bg-destructive text-white shadow-sm'
            : 'text-muted-foreground hover:text-foreground'
          }`}
      >
        <TrendingDown className="w-4 h-4" />
        SELL
      </button>
    </div>
  );
}