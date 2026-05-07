import React, { useRef, useEffect } from 'react';
import { useI18n } from '@/lib/i18n';
import { motion } from 'framer-motion';
import { useTheme } from '@/lib/ThemeContext';



export default function SlTpChart({ entry, sl, tp }) {
  const { t } = useI18n();
  const { isDark } = useTheme();
  const canvasRef = useRef(null);

  const isValid = entry && sl && tp && !isNaN(entry) && !isNaN(sl) && !isNaN(tp);

  useEffect(() => {
    if (!isValid) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const W = canvas.offsetWidth;
    const H = canvas.offsetHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    // Colors
    const bg = isDark ? '#0f172a' : '#f8fafc';
    const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
    const textColor = isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.35)';
    const GREEN = '#22c55e';
    const RED = '#ef4444';
    const BLUE = '#3b82f6';
    const LABEL_PANEL = isDark ? '#1e293b' : '#fff';

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const LABEL_W = 80;
    const CHART_W = W - LABEL_W - 12;
    const PAD_TOP = 16;
    const PAD_BOT = 16;
    const chartH = H - PAD_TOP - PAD_BOT;

    // Price range with padding
    const pricePad = Math.abs(tp - sl) * 0.3;
    const minP = Math.min(sl, entry, tp) - pricePad;
    const maxP = Math.max(sl, entry, tp) + pricePad;
    const priceRange = maxP - minP;

    const toY = (price) => PAD_TOP + ((maxP - price) / priceRange) * chartH;

    // Grid lines
    const gridCount = 5;
    for (let i = 0; i <= gridCount; i++) {
      const y = PAD_TOP + (chartH / gridCount) * i;
      ctx.beginPath();
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      ctx.moveTo(0, y);
      ctx.lineTo(CHART_W, y);
      ctx.stroke();

      const price = maxP - (priceRange / gridCount) * i;
      ctx.fillStyle = textColor;
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(price.toFixed(2), W - 4, y + 3.5);
    }

    // Zone fills
    const entryY = toY(entry);
    const tpY = toY(tp);
    const slY = toY(sl);

    // Profit zone
    const profitTop = Math.min(entryY, tpY);
    const profitBot = Math.max(entryY, tpY);
    ctx.fillStyle = 'rgba(34,197,94,0.07)';
    ctx.fillRect(0, profitTop, CHART_W, profitBot - profitTop);

    // Loss zone
    const lossTop = Math.min(entryY, slY);
    const lossBot = Math.max(entryY, slY);
    ctx.fillStyle = 'rgba(239,68,68,0.07)';
    ctx.fillRect(0, lossTop, CHART_W, lossBot - lossTop);

    // TP line
    ctx.beginPath();
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = GREEN;
    ctx.lineWidth = 1.5;
    ctx.moveTo(0, tpY);
    ctx.lineTo(CHART_W, tpY);
    ctx.stroke();

    // Entry line
    ctx.beginPath();
    ctx.setLineDash([]);
    ctx.strokeStyle = BLUE;
    ctx.lineWidth = 2;
    ctx.moveTo(0, entryY);
    ctx.lineTo(CHART_W, entryY);
    ctx.stroke();

    // SL line
    ctx.beginPath();
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = RED;
    ctx.lineWidth = 1.5;
    ctx.moveTo(0, slY);
    ctx.lineTo(CHART_W, slY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Label helper
    const drawLabel = (label, price, color, y) => {
      const lx = CHART_W + 2;
      const lh = 18;
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.15;
      ctx.fillRect(lx, y - lh / 2, LABEL_W - 4, lh);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.strokeRect(lx, y - lh / 2, LABEL_W - 4, lh);
      ctx.fillStyle = color;
      ctx.font = 'bold 9px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${label} ${price.toFixed(2)}`, lx + 4, y + 3.5);
    };

    drawLabel('TP', tp, GREEN, tpY);
    drawLabel('Entry', entry, BLUE, entryY);
    drawLabel('SL', sl, RED, slY);

  }, [entry, sl, tp, isDark, isValid]);

  if (!isValid) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-xl border border-border p-4 overflow-hidden"
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-foreground">{t('chart')}</h3>
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-chart-2 inline-block rounded" />TP</span>
          <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-primary inline-block rounded" />{t('entryLine')}</span>
          <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-destructive inline-block rounded" />SL</span>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        className="w-full rounded-lg"
        style={{ height: 220 }}
      />
    </motion.div>
  );
}