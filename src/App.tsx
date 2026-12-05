import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { BrandProvider } from './context/BrandContext';
import { ToastProvider } from './components/common/Toast';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { ScrollToTopButton } from './components/common/ScrollToTopButton';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

// Pages
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { CropsPage } from './pages/CropsPage';
import { ExpertsPage } from './pages/ExpertsPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { FaqPage } from './pages/FaqPage';
import { LoginPage } from './pages/LoginPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { FarmerRegisterPage } from './pages/FarmerRegisterPage';
import { ExpertRegisterPage } from './pages/ExpertRegisterPage';
import { FarmerDashboardPage } from './pages/FarmerDashboardPage';
import { FarmerProblemsPage } from './pages/FarmerProblemsPage';
import { FarmerCropCarePage } from './pages/FarmerCropCarePage';
import { FarmerWeatherPage } from './pages/FarmerWeatherPage';
import { FarmerExpertAdvicePage } from './pages/FarmerExpertAdvicePage';
import { FarmerKnowledgeBasePage } from './pages/FarmerKnowledgeBasePage';
import { FarmerNotificationsPage } from './pages/FarmerNotificationsPage';
import { FarmerProfilePage } from './pages/FarmerProfilePage';
import { FarmerAiChatPage } from './pages/FarmerAiChatPage';
import { FarmerDiagnosisPage } from './pages/FarmerDiagnosisPage';
import { FarmerDiagnosisNewPage } from './pages/FarmerDiagnosisNewPage';
import { FarmerDiagnosisTrackingPage } from './pages/FarmerDiagnosisTrackingPage';
import { FarmerDiagnosisPrescriptionPage } from './pages/FarmerDiagnosisPrescriptionPage';
import { FarmerDiagnosisFollowupPage } from './pages/FarmerDiagnosisFollowupPage';
import { FloatingAiChatWidget } from './components/chat/FloatingAiChatWidget';
import { FarmerDashboardLayout } from './components/dashboard/FarmerDashboardLayout';
import { ExpertDashboardLayout } from './components/dashboard/ExpertDashboardLayout';
import { ExpertDashboardPage } from './pages/ExpertDashboardPage';
import { ExpertRequestsPage } from './pages/ExpertRequestsPage';
import { ExpertDiagnosisRequestsPage } from './pages/ExpertDiagnosisRequestsPage';
import { ExpertDiagnosisWorkspacePage } from './pages/ExpertDiagnosisWorkspacePage';
import { ExpertFarmersPage } from './pages/ExpertFarmersPage';
import { ExpertPrescriptionsPage } from './pages/ExpertPrescriptionsPage';
import { ExpertKnowledgePage } from './pages/ExpertKnowledgePage';
import { ExpertOutbreaksPage } from './pages/ExpertOutbreaksPage';
import { ExpertNotificationsPage } from './pages/ExpertNotificationsPage';
import { ExpertProfilePage } from './pages/ExpertProfilePage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminDiagnosisCasesPage } from './pages/AdminDiagnosisCasesPage';
import { AdminExpertsPage } from './pages/AdminExpertsPage';
import { AdminFarmersPage } from './pages/AdminFarmersPage';
import { AdminAuditPage } from './pages/AdminAuditPage';
import { AdminUsersPage } from './pages/AdminUsersPage';
import { AdminProblemsPage } from './pages/AdminProblemsPage';
import { AdminCropsPage } from './pages/AdminCropsPage';
import { AdminContentPage } from './pages/AdminContentPage';
import { AdminNotificationsPage } from './pages/AdminNotificationsPage';
import { AdminExpertManagementPage } from './pages/AdminExpertManagementPage';
import { AdminFaqsPage } from './pages/AdminFaqsPage';
import { AdminReportsPage } from './pages/AdminReportsPage';
import { AdminSettingsPage } from './pages/AdminSettingsPage';
import { AdminSupportPage } from './pages/AdminSupportPage';
import { AdminRolesPage } from './pages/AdminRolesPage';
import { AdminDiseasesPage } from './pages/AdminDiseasesPage';
import { AdminKnowledgeBasePage } from './pages/AdminKnowledgeBasePage';
import { AdminMonitoringPage } from './pages/AdminMonitoringPage';
import { ProfilePage } from './pages/ProfilePage';
import { NotFoundPage } from './pages/NotFoundPage';

// Scroll to top helper
const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

// Public Layout Wrapper with Sticky Navbar and Footer
const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#fbfdfa] dark:bg-[#0a1114] text-slate-800 dark:text-slate-100 transition-colors duration-200">
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <BrandProvider>
          <AuthProvider>
            <ToastProvider>
              <BrowserRouter>
                <ScrollToTop />
                <ScrollToTopButton />
                <FloatingAiChatWidget />
                <Routes>
              {/* Dedicated Public Navigation Pages */}
              <Route
                path="/"
                element={
                  <PublicLayout>
                    <HomePage />
                  </PublicLayout>
                }
              />
              <Route
                path="/services"
                element={
                  <PublicLayout>
                    <ServicesPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/crops"
                element={
                  <PublicLayout>
                    <CropsPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/experts"
                element={
                  <PublicLayout>
                    <ExpertsPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/how-it-works"
                element={
                  <PublicLayout>
                    <HowItWorksPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/contact"
                element={
                  <PublicLayout>
                    <ContactPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/about"
                element={
                  <PublicLayout>
                    <AboutPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/faq"
                element={
                  <PublicLayout>
                    <FaqPage />
                  </PublicLayout>
                }
              />

              {/* Dedicated Auth Routes with Shared Public Header & Branding */}
              <Route
                path="/login"
                element={
                  <PublicLayout>
                    <LoginPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/forgot-password"
                element={
                  <PublicLayout>
                    <ForgotPasswordPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/admin/login"
                element={
                  <PublicLayout>
                    <LoginPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/register/farmer"
                element={
                  <PublicLayout>
                    <FarmerRegisterPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/register/expert"
                element={
                  <PublicLayout>
                    <ExpertRegisterPage />
                  </PublicLayout>
                }
              />

              {/* Protected Farmer Routes with Persistent Global Layout Architecture */}
              <Route
                element={
                  <ProtectedRoute allowedRoles={['farmer']}>
                    <FarmerDashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/dashboard/farmer" element={<FarmerDashboardPage />} />
                <Route path="/dashboard/farmer/problems" element={<FarmerProblemsPage />} />
                <Route path="/dashboard/farmer/problems/new" element={<FarmerDiagnosisNewPage />} />
                <Route path="/dashboard/farmer/problems/:id" element={<FarmerProblemsPage />} />
                <Route path="/dashboard/farmer/crop-care" element={<FarmerCropCarePage />} />
                <Route path="/dashboard/farmer/crop-care/calendar" element={<FarmerCropCarePage />} />
                <Route path="/dashboard/farmer/crop-care/irrigation" element={<FarmerCropCarePage />} />
                <Route path="/dashboard/farmer/crop-care/fertilizer" element={<FarmerCropCarePage />} />
                <Route path="/dashboard/farmer/crop-care/protection" element={<FarmerCropCarePage />} />
                <Route path="/dashboard/farmer/crop-care/tasks" element={<FarmerCropCarePage />} />
                <Route path="/dashboard/farmer/weather" element={<FarmerWeatherPage />} />
                <Route path="/dashboard/farmer/weather/alerts" element={<FarmerWeatherPage />} />
                <Route path="/dashboard/farmer/expert-advice" element={<FarmerExpertAdvicePage />} />
                <Route path="/dashboard/farmer/ai-chat" element={<FarmerAiChatPage />} />
                <Route path="/dashboard/farmer/diagnosis" element={<FarmerDiagnosisPage />} />
                <Route path="/dashboard/farmer/diagnosis/new" element={<FarmerDiagnosisNewPage />} />
                <Route path="/dashboard/farmer/diagnosis/:id/tracking" element={<FarmerDiagnosisTrackingPage />} />
                <Route path="/dashboard/farmer/diagnosis/:caseId/tracking" element={<FarmerDiagnosisTrackingPage />} />
                <Route path="/dashboard/farmer/diagnosis/:id/prescription" element={<FarmerDiagnosisPrescriptionPage />} />
                <Route path="/dashboard/farmer/diagnosis/:caseId/prescription" element={<FarmerDiagnosisPrescriptionPage />} />
                <Route path="/dashboard/farmer/diagnosis/:id/follow-up" element={<FarmerDiagnosisFollowupPage />} />
                <Route path="/dashboard/farmer/diagnosis/:caseId/follow-up" element={<FarmerDiagnosisFollowupPage />} />
                <Route path="/dashboard/farmer/knowledge-base" element={<FarmerKnowledgeBasePage />} />
                <Route path="/dashboard/farmer/notifications" element={<FarmerNotificationsPage />} />
                <Route path="/dashboard/farmer/profile" element={<FarmerProfilePage />} />
              </Route>
              {/* Protected Expert Routes with Persistent Global Layout Architecture */}
              <Route
                element={
                  <ProtectedRoute allowedRoles={['expert']}>
                    <ExpertDashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/dashboard/expert" element={<ExpertDashboardPage />} />
                <Route path="/dashboard/expert/requests" element={<ExpertRequestsPage />} />
                <Route path="/dashboard/expert/requests/:id" element={<ExpertRequestsPage />} />
                <Route path="/dashboard/expert/diagnosis-requests" element={<ExpertDiagnosisRequestsPage />} />
                <Route path="/dashboard/expert/diagnosis-requests/:id" element={<ExpertDiagnosisWorkspacePage />} />
                <Route path="/dashboard/expert/farmers" element={<ExpertFarmersPage />} />
                <Route path="/dashboard/expert/farmers/:id" element={<ExpertFarmersPage />} />
                <Route path="/dashboard/expert/prescriptions" element={<ExpertPrescriptionsPage />} />
                <Route path="/dashboard/expert/prescriptions/create" element={<ExpertPrescriptionsPage />} />
                <Route path="/dashboard/expert/prescriptions/edit/:id" element={<ExpertPrescriptionsPage />} />
                <Route path="/dashboard/expert/knowledge" element={<ExpertKnowledgePage />} />
                <Route path="/dashboard/expert/outbreaks" element={<ExpertOutbreaksPage />} />
                <Route path="/dashboard/expert/notifications" element={<ExpertNotificationsPage />} />
                <Route path="/dashboard/expert/profile" element={<ExpertProfilePage />} />
              </Route>
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/experts"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminExpertsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/verify-experts"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminExpertsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/farmers"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminFarmersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/farmers-directory"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminFarmersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/audit"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminAuditPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/activity"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminAuditPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/system-health"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminMonitoringPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/monitoring"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminMonitoringPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminUsersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users/farmers"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminUsersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users/experts"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminUsersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users/admins"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminUsersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/roles"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminRolesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users/:id"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminUsersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/problems"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminProblemsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/diagnosis-cases"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDiagnosisCasesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/problems/new"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminProblemsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/problems/in-progress"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminProblemsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/problems/resolved"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminProblemsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/problems/:id"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminProblemsPage />
                  </ProtectedRoute>
                }
              />

              {/* Crop Management Routes */}
              <Route
                path="/admin/crops"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminCropsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/crops/all"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminCropsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/crops/add"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminCropsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/crops/categories"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminCropsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/crops/diseases"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDiseasesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/diseases"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDiseasesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/crops/:id"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminCropsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/crops/:id/edit"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminCropsPage />
                  </ProtectedRoute>
                }
              />

              {/* Agricultural Content & Advisory Routes */}
              <Route
                path="/admin/content"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminContentPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/content/articles"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminContentPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/content/advice"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminContentPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/content/new"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminContentPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/knowledge-base"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminKnowledgeBasePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/content/:id"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminContentPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/content/:id/edit"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminContentPage />
                  </ProtectedRoute>
                }
              />

              {/* Notification Management Routes */}
              <Route
                path="/admin/notifications"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminNotificationsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/notifications/send"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminNotificationsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/notifications/history"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminNotificationsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/notifications/:id"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminNotificationsPage />
                  </ProtectedRoute>
                }
              />

              {/* Expert Management & Performance Routes */}
              <Route
                path="/admin/expert-management"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminExpertManagementPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/expert-management/all"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminExpertManagementPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/expert-management/verified"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminExpertManagementPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/expert-management/pending"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminExpertManagementPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/expert-management/:id"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminExpertManagementPage />
                  </ProtectedRoute>
                }
              />

              {/* FAQ Management Routes */}
              <Route
                path="/admin/faqs"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminFaqsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/faqs/all"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminFaqsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/faqs/add"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminFaqsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/faqs/categories"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminFaqsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/faqs/:id"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminFaqsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/faqs/:id/edit"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminFaqsPage />
                  </ProtectedRoute>
                }
              />

              {/* Reports & Analytics Routes */}
              <Route
                path="/admin/reports"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminReportsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/reports/problems"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminReportsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/reports/users"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminReportsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/reports/experts"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminReportsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/reports/crops"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminReportsPage />
                  </ProtectedRoute>
                }
              />

              {/* Phase 8 — System Settings & Configuration Routes */}
              <Route
                path="/admin/settings"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminSettingsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/settings/general"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminSettingsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/settings/security"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminSettingsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/settings/notifications"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminSettingsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/settings/appearance"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminSettingsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/settings/branding"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminSettingsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/settings/data"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminSettingsPage />
                  </ProtectedRoute>
                }
              />

              {/* Phase 9 — Feedback & Support Management Routes */}
              <Route
                path="/admin/support"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminSupportPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/support/all"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminSupportPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/support/open"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminSupportPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/support/in-progress"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminSupportPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/support/resolved"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminSupportPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/support/feedback"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminSupportPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/support/:id"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminSupportPage />
                  </ProtectedRoute>
                }
              />

              {/* Protected Profile Page */}
              <Route
                path="/dashboard/profile"
                element={
                  <ProtectedRoute allowedRoles={['farmer', 'expert', 'admin']}>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/profile"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />

              {/* 404 Fallback */}
              <Route
                path="*"
                element={
                  <PublicLayout>
                    <NotFoundPage />
                  </PublicLayout>
                }
              />
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </BrandProvider>
  </LanguageProvider>
</ThemeProvider>
);
}

export default App;
