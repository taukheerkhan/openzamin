import React from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { CompareModal, ContactModal, ReportModal } from './components/Modals';
import { OpenZaminProvider, useOpenZamin } from './context/OpenZaminContext';
import { AuthPage } from './pages/AuthPage';
import { BuyerHubPage } from './pages/BuyerHubPage';
import { HomePage } from './pages/HomePage';
import { LegalPage } from './pages/LegalPage';
import { PlotDetailPage } from './pages/PlotDetailPage';
import { PlotsPage } from './pages/PlotsPage';
import { PostPlotPage } from './pages/PostPlotPage';
import { SellerDashboardPage } from './pages/SellerDashboardPage';
import { ToolsPage } from './pages/ToolsPage';

const ToastBanner: React.FC = () => {
  const { toast } = useOpenZamin();
  if (!toast) return null;
  const Icon =
    toast.tone === 'success' ? CheckCircle2 : toast.tone === 'warn' ? AlertCircle : Info;
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-20 left-1/2 z-[70] -translate-x-1/2 md:bottom-6"
    >
      <div className="animate-modal-rise inline-flex items-center gap-2 rounded-full bg-[#141916] px-4 py-2.5 text-xs font-semibold text-white shadow-xl dark:bg-white dark:text-neutral-900">
        <Icon className="h-4 w-4 shrink-0" />
        <span>{toast.message}</span>
      </div>
    </div>
  );
};

const OpenZaminShell: React.FC = () => {
  const { route } = useOpenZamin();

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--ink)]">
      <Header />
      <div key={route} className="animate-page-in flex-1">
        {route === 'home' && <HomePage />}
        {route === 'plots' && <PlotsPage />}
        {route === 'plot' && <PlotDetailPage />}
        {route === 'post' && <PostPlotPage />}
        {route === 'buyer' && <BuyerHubPage />}
        {route === 'seller' && <SellerDashboardPage />}
        {route === 'tools' && <ToolsPage />}
        {route === 'login' && <AuthPage />}
        {route === 'legal' && <LegalPage />}
      </div>
      <Footer />
      <ContactModal />
      <ReportModal />
      <CompareModal />
      <ToastBanner />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <OpenZaminProvider>
        <OpenZaminShell />
      </OpenZaminProvider>
    </ErrorBoundary>
  );
}
