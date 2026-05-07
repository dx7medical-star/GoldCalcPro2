import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useEffect } from 'react';

/**
 * Returns the current user's subscription record.
 * Admins always get isPremium=true with no expiry.
 * Non-admins get auto-created Free 24h subscription if none exists.
 */
export function useSubscription(userEmail, userRole) {
  const qc = useQueryClient();

  // Admin bypass — no DB query needed
  const isAdmin = userRole === 'admin';

  const { data: subscription, isLoading } = useQuery({
    queryKey: ['subscription', userEmail],
    queryFn: async () => {
      if (!userEmail || isAdmin) return null;
      const list = await base44.entities.Subscription.filter({ user_email: userEmail }, '-created_date', 1);
      if (list.length > 0) return list[0];

      // Auto-create Free 24h subscription for new users
      const now = new Date();
      const end = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      return await base44.entities.Subscription.create({
        user_email: userEmail,
        plan_type: 'free',
        status: 'active',
        start_date: now.toISOString(),
        end_date: end.toISOString(),
      });
    },
    enabled: !!userEmail && !isAdmin,
    staleTime: 30000,
    refetchInterval: 60000, // auto-refresh every minute to catch expiry
  });

  // Real-time subscription changes
  useEffect(() => {
    if (!userEmail || isAdmin) return;
    const unsub = base44.entities.Subscription.subscribe((event) => {
      if (event.data?.user_email === userEmail) {
        qc.invalidateQueries({ queryKey: ['subscription', userEmail] });
      }
    });
    return unsub;
  }, [userEmail, isAdmin, qc]);

  if (isAdmin) {
    return {
      subscription: null,
      isLoading: false,
      isPremium: true,
      isAdmin: true,
      isUnlimited: true,
      effectivePlan: 'admin',
      isExpired: false,
      endDate: null,
    };
  }

  const now = new Date();
  const endDate = subscription?.end_date ? new Date(subscription.end_date) : null;
  const isExpired = endDate ? now > endDate : false;
  const effectivePlan = (!subscription || isExpired || subscription.plan_type === 'free') ? 'free' : 'premium';
  const isPremium = effectivePlan === 'premium';

  return { subscription, isLoading, isPremium, isAdmin: false, isUnlimited: false, effectivePlan, isExpired, endDate };
}

/** FREE plan accessible calculator paths */
export const FREE_CALC_PATHS = ['/sltprisk', '/profit-loss'];

/** All premium-only paths */
export const PREMIUM_CALC_PATHS = ['/sl-tp-dollar', '/lot-calc', '/margin-calc', '/lot-margin-calc', '/leverage-calc'];

export function isCalcLocked(path, isPremium) {
  return PREMIUM_CALC_PATHS.includes(path) && !isPremium;
}