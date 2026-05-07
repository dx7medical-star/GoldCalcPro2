import React from 'react';
import { useLocation, Navigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useSubscription, PREMIUM_CALC_PATHS } from '@/lib/useSubscription';

export default function PremiumGuard({ children }) {
  const location = useLocation();

  const { data: user } = useQuery({
    queryKey: ['me'],
    queryFn: () => base44.auth.me(),
    staleTime: 60000,
  });

  const { isPremium, isLoading } = useSubscription(user?.email, user?.role);

  if (isLoading || !user) return children;

  if (PREMIUM_CALC_PATHS.includes(location.pathname) && !isPremium) {
    return <Navigate to="/calculator" replace />;
  }

  return children;
}