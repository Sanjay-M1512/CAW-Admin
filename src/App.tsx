import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import { AdminLayout } from './components/layout/AdminLayout';
import { AuthProvider } from './contexts/AuthContext';
import { AnalyticsPage } from './pages/analytics/Analytics';
import { AuditLogsPage } from './pages/audit/AuditLogs';
import { ForgotPasswordPage } from './pages/auth/ForgotPassword';
import { LoginPage } from './pages/auth/Login';
import { ClimateManagementPage } from './pages/climate/ClimateManagement';
import { DashboardPage } from './pages/dashboard/Dashboard';
import { GroundManagementPage } from './pages/grounds/GroundManagement';
import { SystemMonitoringPage } from './pages/monitoring/SystemMonitoring';
import { AdminProfilePage } from './pages/profile/AdminProfile';
import { TeamManagementPage } from './pages/teams/TeamManagement';
import { UserManagementPage } from './pages/users/UserManagement';
import { AdminRoute } from './routes/AdminRoute';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          <Route
            path="/"
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="users" element={<UserManagementPage />} />
            <Route path="teams" element={<TeamManagementPage />} />
            <Route path="grounds" element={<GroundManagementPage />} />
            <Route path="monitoring" element={<SystemMonitoringPage />} />
            <Route path="audit-logs" element={<AuditLogsPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="climate" element={<ClimateManagementPage />} />
            <Route path="profile" element={<AdminProfilePage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
