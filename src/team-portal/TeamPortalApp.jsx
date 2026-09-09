import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { PortalAuthProvider } from './context/PortalAuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { portalPath } from './portalConfig';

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
    <BrowserRouter basename={portalPath}>
      <PortalAuthProvider>
        <Routes>


          {/* Portal Gateway & Auth Routes */}
          <Route path="/" element={<PortalLanding />} />
          <Route path="/login/member" element={<MemberLogin />} />
          <Route path="/login/admin" element={<AdminLogin />} />
          <Route path="/login/superadmin" element={<SuperAdminLogin />} />
          <Route path="/signup" element={<MemberSignup />} />
          <Route path="/complete-profile" element={<CompleteProfile />} />
          <Route path="/pending-verification" element={<PendingVerification />} />

          {/* Member Dashboard Routes */}
          <Route
            path="/dashboard/member"
            element={
              <ProtectedRoute requiredRole="member">
                <MemberDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/member/tasks"
            element={
              <ProtectedRoute requiredRole="member">
                <MemberTasks />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/member/id-card"
            element={
              <ProtectedRoute requiredRole="member">
                <MemberIdCardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/member/meetings"
            element={
              <ProtectedRoute requiredRole="member">
                <MemberMeetings />
              </ProtectedRoute>
            }
          />

          {/* Admin Dashboard Routes */}
          <Route
            path="/dashboard/admin"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/admin/members"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminMembers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/admin/tasks"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminTasks />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/admin/approvals"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminApprovals />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/admin/notices"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminNotices />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/admin/meetings"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminMeetings />
              </ProtectedRoute>
            }
          />

          {/* Super Admin Dashboard Routes */}
          <Route
            path="/dashboard/superadmin"
            element={
              <ProtectedRoute requiredRole="superadmin">
                <SuperAdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/superadmin/roles"
            element={
              <ProtectedRoute requiredRole="superadmin">
                <SuperAdminRoles />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/superadmin/teams"
            element={
              <ProtectedRoute requiredRole="superadmin">
                <SuperAdminTeams />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/superadmin/audit-logs"
            element={
              <ProtectedRoute requiredRole="superadmin">
                <SuperAdminAuditLogs />
              </ProtectedRoute>
            }
          />

          {/* Shared Notifications Route */}
          <Route
            path="/dashboard/shared/notifications"
            element={
              <ProtectedRoute requiredRole="any">
                <NotificationsPage />
              </ProtectedRoute>
            }
          />
          
          {/* Shared Profile Settings Route */}
          <Route
            path="/dashboard/shared/profile"
            element={
              <ProtectedRoute requiredRole="any">
                <ProfileSettings />
              </ProtectedRoute>
            }
          />
          
          {/* Shared ID Card Route */}
          <Route
            path="/dashboard/shared/id-card"
            element={
              <ProtectedRoute requiredRole="any">
                <SharedIdCardPage />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="/*" element={<Navigate to="/" replace />} />
          
        </Routes>
      </PortalAuthProvider>
    </BrowserRouter>
  );
}
