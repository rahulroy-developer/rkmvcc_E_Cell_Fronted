import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { PortalAuthProvider } from './context/PortalAuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';

// Auth Pages
import { PortalLanding } from './pages/auth/PortalLanding';
import { MemberLogin } from './pages/auth/MemberLogin';
import { AdminLogin } from './pages/auth/AdminLogin';
import { SuperAdminLogin } from './pages/auth/SuperAdminLogin';
import { MemberSignup } from './pages/auth/MemberSignup';
import { CompleteProfile } from './pages/auth/CompleteProfile';
import { PendingVerification } from './pages/auth/PendingVerification';

// Member Pages
import { MemberDashboard } from './pages/member/MemberDashboard';
import { MemberTasks } from './pages/member/MemberTasks';
import { MemberIdCardPage } from './pages/member/MemberIdCardPage';
import { MemberMeetings } from './pages/member/MemberMeetings';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminMembers } from './pages/admin/AdminMembers';
import { AdminTasks } from './pages/admin/AdminTasks';
import { AdminApprovals } from './pages/admin/AdminApprovals';
import { AdminNotices } from './pages/admin/AdminNotices';
import { AdminMeetings } from './pages/admin/AdminMeetings';

// Super Admin Pages
import { SuperAdminDashboard } from './pages/superadmin/SuperAdminDashboard';
import { SuperAdminRoles } from './pages/superadmin/SuperAdminRoles';
import { SuperAdminTeams } from './pages/superadmin/SuperAdminTeams';
import { SuperAdminAuditLogs } from './pages/superadmin/SuperAdminAuditLogs';

// Shared Pages
import { NotificationsPage } from './pages/shared/NotificationsPage';
import { PublicVerifyPage } from './pages/shared/PublicVerifyPage';
import { ProfileSettings } from './pages/shared/ProfileSettings';
import { SharedIdCardPage } from './pages/shared/SharedIdCardPage';

export default function TeamPortalApp() {
  return (
    <BrowserRouter>
      <PortalAuthProvider>
        <Routes>
          {/* Public QR Code Verification Page */}
          <Route path="/verify/:memberId" element={<PublicVerifyPage />} />

          {/* Portal Gateway & Auth Routes */}
          <Route path="/team-portal" element={<PortalLanding />} />
          <Route path="/team-portal/login/member" element={<MemberLogin />} />
          <Route path="/team-portal/login/admin" element={<AdminLogin />} />
          <Route path="/team-portal/login/superadmin" element={<SuperAdminLogin />} />
          <Route path="/team-portal/signup" element={<MemberSignup />} />
          <Route path="/team-portal/complete-profile" element={<CompleteProfile />} />
          <Route path="/team-portal/pending-verification" element={<PendingVerification />} />

          {/* Member Dashboard Routes */}
          <Route
            path="/team-portal/dashboard/member"
            element={
              <ProtectedRoute requiredRole="member">
                <MemberDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/team-portal/dashboard/member/tasks"
            element={
              <ProtectedRoute requiredRole="member">
                <MemberTasks />
              </ProtectedRoute>
            }
          />
          <Route
            path="/team-portal/dashboard/member/id-card"
            element={
              <ProtectedRoute requiredRole="member">
                <MemberIdCardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/team-portal/dashboard/member/meetings"
            element={
              <ProtectedRoute requiredRole="member">
                <MemberMeetings />
              </ProtectedRoute>
            }
          />

          {/* Admin Dashboard Routes */}
          <Route
            path="/team-portal/dashboard/admin"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/team-portal/dashboard/admin/members"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminMembers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/team-portal/dashboard/admin/tasks"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminTasks />
              </ProtectedRoute>
            }
          />
          <Route
            path="/team-portal/dashboard/admin/approvals"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminApprovals />
              </ProtectedRoute>
            }
          />
          <Route
            path="/team-portal/dashboard/admin/notices"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminNotices />
              </ProtectedRoute>
            }
          />
          <Route
            path="/team-portal/dashboard/admin/meetings"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminMeetings />
              </ProtectedRoute>
            }
          />

          {/* Super Admin Dashboard Routes */}
          <Route
            path="/team-portal/dashboard/superadmin"
            element={
              <ProtectedRoute requiredRole="superadmin">
                <SuperAdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/team-portal/dashboard/superadmin/roles"
            element={
              <ProtectedRoute requiredRole="superadmin">
                <SuperAdminRoles />
              </ProtectedRoute>
            }
          />
          <Route
            path="/team-portal/dashboard/superadmin/teams"
            element={
              <ProtectedRoute requiredRole="superadmin">
                <SuperAdminTeams />
              </ProtectedRoute>
            }
          />
          <Route
            path="/team-portal/dashboard/superadmin/audit-logs"
            element={
              <ProtectedRoute requiredRole="superadmin">
                <SuperAdminAuditLogs />
              </ProtectedRoute>
            }
          />

          {/* Shared Notifications Route */}
          <Route
            path="/team-portal/dashboard/shared/notifications"
            element={
              <ProtectedRoute requiredRole="any">
                <NotificationsPage />
              </ProtectedRoute>
            }
          />
          
          {/* Shared Profile Settings Route */}
          <Route
            path="/team-portal/dashboard/shared/profile"
            element={
              <ProtectedRoute requiredRole="any">
                <ProfileSettings />
              </ProtectedRoute>
            }
          />
          
          {/* Shared ID Card Route */}
          <Route
            path="/team-portal/dashboard/shared/id-card"
            element={
              <ProtectedRoute requiredRole="any">
                <SharedIdCardPage />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="/team-portal/*" element={<Navigate to="/team-portal" replace />} />
        </Routes>
      </PortalAuthProvider>
    </BrowserRouter>
  );
}
