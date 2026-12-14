import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DemoProvider, useDemo } from './context/DemoContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { ToastContainer } from './components/ToastContainer';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ClaimsPage } from './pages/ClaimsPage';
import { ClaimDetailPage } from './pages/ClaimDetailPage';
import { PriorityQueuePage } from './pages/PriorityQueuePage';
import { AlertsPage } from './pages/AlertsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { VendorsPage } from './pages/VendorsPage';
import { ReturnsPage } from './pages/ReturnsPage';
import { EvidenceCenterPage } from './pages/EvidenceCenterPage';
import { ActivityLogPage } from './pages/ActivityLogPage';
import { WeeklyReportPage } from './pages/WeeklyReportPage';
import { SettingsPage } from './pages/SettingsPage';
import { ClaimDossierModal } from './components/ClaimDossierModal';
import { RaiseClaimModal } from './components/RaiseClaimModal';
import { ResolveClaimModal } from './components/ResolveClaimModal';
import { EscalateClaimModal } from './components/EscalateClaimModal';
import { CsvImportModal } from './components/CsvImportModal';
import { AskRadarDrawer } from './components/AskRadarDrawer';
import { LiveDemoRunnerModal } from './components/LiveDemoRunnerModal';
import { ReturnRecord } from './types';

function MainApp() {
  const { isAuthenticated } = useAuth();

  // Navigation state
  const [showLanding, setShowLanding] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Selected claim for detail view
  const [selectedClaimId, setSelectedClaimId] = useState<string>('CLM-1042');

  // Modals state
  const [packageClaimId, setPackageClaimId] = useState<string | null>(null);
  const [raiseClaimTarget, setRaiseClaimTarget] = useState<ReturnRecord | null>(null);
  const [resolveClaimTarget, setResolveClaimTarget] = useState<ReturnRecord | null>(null);
  const [escalateClaimTarget, setEscalateClaimTarget] = useState<ReturnRecord | null>(null);
  const [showCsvImport, setShowCsvImport] = useState(false);
  const [showAskRadar, setShowAskRadar] = useState(false);

  // Helper to open claim workspace
  const handleOpenClaim = (id: string) => {
    setSelectedClaimId(id);
    setActiveTab('claim-detail');
  };

  const handleOpenVendorClaims = (_vendorName: string) => {
    setActiveTab('claims');
  };

  if (showLanding) {
    return (
      <LandingPage
        onLaunch={() => {
          setShowLanding(false);
          setActiveTab('overview');
        }}
        onLoginClick={() => {
          setShowLanding(false);
          setShowLogin(true);
        }}
      />
    );
  }

  if (!isAuthenticated || showLogin) {
    return (
      <LoginPage
        onSuccess={() => {
          setShowLogin(false);
          setActiveTab('overview');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0B101B] text-slate-100 flex flex-col font-sans select-none">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          if (tab === 'landing') setShowLanding(true);
          else setActiveTab(tab);
        }}
        onOpenAskRadar={() => setShowAskRadar(true)}
        onOpenImport={() => setShowCsvImport(true)}
      />

      {/* Main Container: Sidebar + Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Collapsible Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          collapsed={sidebarCollapsed}
          setCollapsed={setSidebarCollapsed}
          onOpenImport={() => setShowCsvImport(true)}
        />

        {/* Content Viewport */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-[#0B101B]">
          <div className="max-w-7xl mx-auto">
            {activeTab === 'overview' && (
              <DashboardPage
                onOpenClaim={handleOpenClaim}
                onNavigateTab={setActiveTab}
              />
            )}

            {activeTab === 'claims' && (
              <ClaimsPage
                onOpenClaim={handleOpenClaim}
                onOpenPackage={(id) => setPackageClaimId(id)}
                onRaiseModal={(claim) => setRaiseClaimTarget(claim)}
              />
            )}

            {activeTab === 'claim-detail' && (
              <ClaimDetailPage
                claimId={selectedClaimId}
                onBack={() => setActiveTab('claims')}
                onOpenPackage={(id) => setPackageClaimId(id)}
                onRaiseModal={(claim) => setRaiseClaimTarget(claim)}
                onResolveModal={(claim) => setResolveClaimTarget(claim)}
                onEscalateModal={(claim) => setEscalateClaimTarget(claim)}
              />
            )}

            {activeTab === 'priority-queue' && (
              <PriorityQueuePage
                onOpenClaim={handleOpenClaim}
                onRaiseModal={(claim) => setRaiseClaimTarget(claim)}
              />
            )}

            {activeTab === 'alerts' && <AlertsPage onOpenClaim={handleOpenClaim} />}

            {activeTab === 'analytics' && <AnalyticsPage onNavigateTab={setActiveTab} />}

            {activeTab === 'vendors' && <VendorsPage onOpenVendorClaims={handleOpenVendorClaims} />}

            {activeTab === 'returns' && <ReturnsPage onOpenClaim={handleOpenClaim} />}

            {activeTab === 'evidence' && <EvidenceCenterPage onOpenClaim={handleOpenClaim} />}

            {activeTab === 'activity' && <ActivityLogPage onOpenClaim={handleOpenClaim} />}

            {activeTab === 'weekly-report' && <WeeklyReportPage />}

            {activeTab === 'settings' && <SettingsPage />}
          </div>
        </main>
      </div>

      {/* Global Modals & Drawers */}
      {packageClaimId && (
        <ClaimDossierModal
          claimId={packageClaimId}
          isOpen={!!packageClaimId}
          onClose={() => setPackageClaimId(null)}
        />
      )}

      {raiseClaimTarget && (
        <RaiseClaimModal
          claim={raiseClaimTarget}
          isOpen={!!raiseClaimTarget}
          onClose={() => setRaiseClaimTarget(null)}
          onSuccess={() => {}}
        />
      )}

      {resolveClaimTarget && (
        <ResolveClaimModal
          claim={resolveClaimTarget}
          isOpen={!!resolveClaimTarget}
          onClose={() => setResolveClaimTarget(null)}
          onSuccess={() => {}}
        />
      )}

      {escalateClaimTarget && (
        <EscalateClaimModal
          claim={escalateClaimTarget}
          isOpen={!!escalateClaimTarget}
          onClose={() => setEscalateClaimTarget(null)}
          onSuccess={() => {}}
        />
      )}

      <CsvImportModal
        isOpen={showCsvImport}
        onClose={() => setShowCsvImport(false)}
        onSuccess={() => setActiveTab('claims')}
      />

      <AskRadarDrawer
        isOpen={showAskRadar}
        onClose={() => setShowAskRadar(false)}
        onOpenClaim={handleOpenClaim}
      />

      <LiveDemoRunnerModal
        onOpenClaim={handleOpenClaim}
        onOpenPackage={(id) => setPackageClaimId(id)}
        onRaiseClaim={(id) => {
          setSelectedClaimId(id);
        }}
        onResolveClaim={(id) => {
          setSelectedClaimId(id);
        }}
        onNavigateTab={setActiveTab}
      />

      {/* Global Toast Notifications Container */}
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <DemoProvider>
        <MainApp />
      </DemoProvider>
    </AuthProvider>
  );
}
