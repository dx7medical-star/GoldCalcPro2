import React from 'react';
import { RefreshCw } from 'lucide-react';

export default function PullToRefreshIndicator({ pullY, refreshing, threshold = 72 }) {
  const progress = Math.min(pullY / threshold, 1);
  const ready = progress >= 1;

  if (pullY === 0 && !refreshing) return null;

  return (
    <div
      className="flex items-center justify-center transition-all duration-150 overflow-hidden"
      style={{ height: refreshing ? 48 : pullY }}
    >
      <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all
        ${ready || refreshing ? 'border-primary bg-primary/10' : 'border-muted-foreground/30 bg-muted'}`}
      >
        <RefreshCw
          className={`w-4 h-4 transition-all duration-150
            ${refreshing ? 'animate-spin text-primary' : ready ? 'text-primary' : 'text-muted-foreground'}`}
          style={{ transform: refreshing ? undefined : `rotate(${progress * 360}deg)` }}
        />
      </div>
    </div>
  );
}