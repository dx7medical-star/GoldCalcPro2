import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import { I18nProvider } from '@/lib/i18n';
import { ThemeProvider } from '@/lib/ThemeContext';

import AppLayout from '@/components/layout/AppLayout';
import SlTpRisk from '@/pages/SlTpRisk';
import SlTpDollar from '@/pages/SlTpDollar';
import ProfitLoss from '@/pages/ProfitLoss';
import LotCalc from '@/pages/LotCalc';
import HistoryPage from '@/pages/HistoryPage';
import ProfilePage from '@/pages/ProfilePage';
import AdminLayout from '@/components/layout/AdminLayout';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import AdminUsers from '@/pages/admin/AdminUsers';
import AdminHistory from '@/pages/admin/AdminHistory';
import MarginCalc from '@/pages/MarginCalc';
import LotMarginCalc from '@/pages/LotMarginCalc';
import LeverageCalc from '@/pages/LeverageCalc';
import MoreScreen from '@/pages/MoreScreen';
import CalculatorHome from '@/pages/CalculatorHome';
import AdminHome from '@/pages/AdminHome';
import PremiumGuard from '@/components/subscription/PremiumGuard';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin, deviceBlocked } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center">
            <span className="text-accent-foreground font-bold text-lg">Au</span>
          </div>
          <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (deviceBlocked) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background p-6">
        <div className="text-center p-8 bg-card rounded-2xl border border-border max-w-sm shadow-lg">
          <div className="w-14 h-14 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">🚫</span>
          </div>
          <h1 className="text-xl font-bold text-foreground mb-2">Kirish taqiqlangan</h1>
          <p className="text-sm text-muted-foreground">
            Siz allaqachon boshqa qurilmadan tizimga kirgansiz. Faqat bitta qurilmadan kirish mumkin. Iltimos, administrator bilan bog'laning.
          </p>
        </div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/calculator" element={<CalculatorHome />} />
        <Route path="/sltprisk" element={<SlTpRisk />} />
        <Route path="/" element={<Navigate to="/profile" replace />} />

        <Route path="/sl-tp-dollar" element={<PremiumGuard><SlTpDollar /></PremiumGuard>} />
        <Route path="/profit-loss" element={<ProfitLoss />} />
        <Route path="/lot-calc" element={<PremiumGuard><LotCalc /></PremiumGuard>} />
        <Route path="/margin-calc" element={<PremiumGuard><MarginCalc /></PremiumGuard>} />
        <Route path="/lot-margin-calc" element={<PremiumGuard><LotMarginCalc /></PremiumGuard>} />
        <Route path="/leverage-calc" element={<PremiumGuard><LeverageCalc /></PremiumGuard>} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/more" element={<MoreScreen />} />
        <Route path="/admin-home" element={<AdminHome />} />
      </Route>
      {/* Admin panel — uses AdminLayout with sidebar (desktop) */}
      <Route element={<AdminLayout />}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/history" element={<AdminHistory />} />
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <ThemeProvider>
          <I18nProvider>
            <Router>
              <AuthenticatedApp />
            </Router>
            <Toaster />
          </I18nProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App