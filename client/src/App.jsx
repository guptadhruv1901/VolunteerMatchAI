import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Layouts
import RootLayout from './layouts/RootLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Public Pages
import LandingPage from './pages/LandingPage';
import AboutPage from './pages/AboutPage';
import HowItWorksPage from './pages/HowItWorksPage';
import BrowseOpportunitiesPage from './pages/BrowseOpportunitiesPage';
import NgoDirectoryPage from './pages/NgoDirectoryPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MatchIntelligenceDashboard from './pages/MatchIntelligenceDashboard';

// Volunteer Pages
import VolunteerDashboard from './pages/volunteer/VolunteerDashboard';
import VolunteerOpportunities from './pages/volunteer/VolunteerOpportunities';
import VolunteerApplications from './pages/volunteer/VolunteerApplications';
import VolunteerSchedules from './pages/volunteer/VolunteerSchedules';
import VolunteerTasks from './pages/volunteer/VolunteerTasks';
import VolunteerHistory from './pages/volunteer/VolunteerHistory';
import VolunteerProfile from './pages/volunteer/VolunteerProfile';
import VolunteerAssistant from './pages/volunteer/VolunteerAssistant';

// NGO Pages
import NgoDashboard from './pages/ngo/NgoDashboard';
import NgoOpportunities from './pages/ngo/NgoOpportunities';
import NgoApplications from './pages/ngo/NgoApplications';
import NgoCandidates from './pages/ngo/NgoCandidates';
import NgoSchedulesTasks from './pages/ngo/NgoSchedulesTasks';
import NgoAssistant from './pages/ngo/NgoAssistant';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminNgos from './pages/admin/AdminNgos';
import AdminUsers from './pages/admin/AdminUsers';
import AdminAuditLogs from './pages/admin/AdminAuditLogs';

// Protected Route Guard Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '4rem' }}>Verifying session...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Website Routes */}
          <Route element={<RootLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/opportunities" element={<BrowseOpportunitiesPage />} />
            <Route path="/ngos" element={<NgoDirectoryPage />} />
            <Route path="/match-intelligence" element={<MatchIntelligenceDashboard />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          {/* Volunteer Portal Dashboard Routes */}
          <Route
            path="/volunteer"
            element={
              <ProtectedRoute allowedRoles={['volunteer', 'admin']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<VolunteerDashboard />} />
            <Route path="opportunities" element={<VolunteerOpportunities />} />
            <Route path="applications" element={<VolunteerApplications />} />
            <Route path="schedules" element={<VolunteerSchedules />} />
            <Route path="tasks" element={<VolunteerTasks />} />
            <Route path="history" element={<VolunteerHistory />} />
            <Route path="profile" element={<VolunteerProfile />} />
            <Route path="assistant" element={<VolunteerAssistant />} />
          </Route>

          {/* NGO Portal Dashboard Routes */}
          <Route
            path="/ngo"
            element={
              <ProtectedRoute allowedRoles={['ngo', 'admin']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<NgoDashboard />} />
            <Route path="opportunities" element={<NgoOpportunities />} />
            <Route path="applications" element={<NgoApplications />} />
            <Route path="candidates" element={<NgoCandidates />} />
            <Route path="schedules" element={<NgoSchedulesTasks />} />
            <Route path="assistant" element={<NgoAssistant />} />
          </Route>

          {/* Admin Portal Dashboard Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="ngos" element={<AdminNgos />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="audit-logs" element={<AdminAuditLogs />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
