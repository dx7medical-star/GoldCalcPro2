import { useEffect, useRef, useState } from 'react';

/**
 * Pull-to-refresh hook for mobile.
 * @param {() => void} onRefresh  - callback to fire when pulled far enough
 * @param {number} threshold      - px needed to trigger (default 72)
 */
export function usePullToRefresh(onRefresh, threshold = 72) {
  const [pullY, setPullY] = useState(0);   // 0‥threshold (clamped)
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current || window;

    const canPull = () => {
      // Only allow pull when already at top
      const scrollTop = containerRef.current
        ? containerRef.current.scrollTop
        : window.scrollY;
      return scrollTop <= 0;
    };

    const onTouchStart = (e) => {
      if (canPull()) startY.current = e.touches[0].clientY;
    };

    const onTouchMove = (e) => {
      if (startY.current === null) return;
      const delta = e.touches[0].clientY - startY.current;
      if (delta > 0 && canPull()) {
        setPullY(Math.min(delta * 0.5, threshold));
      }
    };

    const onTouchEnd = async () => {
      if (pullY >= threshold && !refreshing) {
        setRefreshing(true);
        await onRefresh();
        setRefreshing(false);
      }
      setPullY(0);
      startY.current = null;
    };

    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: true });
    el.addEventListener('touchend', onTouchEnd);

    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
    };
  }, [pullY, refreshing, threshold, onRefresh]);

  return { pullY, refreshing, containerRef };
}