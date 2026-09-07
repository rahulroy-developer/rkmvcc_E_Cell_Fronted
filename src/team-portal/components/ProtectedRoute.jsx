import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { usePortalAuth } from '../context/PortalAuthContext';

export const ProtectedRoute = ({ children, requiredRole = 'member' }) => {
  const location = useLocation();
  const { memberUser, memberToken, adminUser, adminToken, superAdminUser, superAdminToken } = usePortalAuth();

  if (requiredRole === 'superadmin') {
    if (!superAdminToken || !superAdminUser) {
      return <Navigate to="/team-portal/login/superadmin" state={{ from: location }} replace />;
    }
    return children;
  }

  if (requiredRole === 'admin') {
    // Both Admin and SuperAdmin can access admin routes
    if (adminToken && adminUser) return children;
    if (superAdminToken && superAdminUser) return children;
    return <Navigate to="/team-portal/login/admin" state={{ from: location }} replace />;
  }

  // Normal Member
  if (requiredRole === 'member') {
    if (!memberToken || !memberUser) {
      return <Navigate to="/team-portal/login/member" state={{ from: location }} replace />;
    }

    // Check photo gate
    if (!memberUser.profileComplete) {
      return <Navigate to="/team-portal/complete-profile" replace />;
    }

    // Check verification status
    if (memberUser.status === 'pending_verification') {
      return <Navigate to="/team-portal/pending-verification" replace />;
    }

    return children;
  }
  
  if (requiredRole === 'any') {
    if ((memberToken && memberUser) || (adminToken && adminUser) || (superAdminToken && superAdminUser)) {
      return children;
    }
    return <Navigate to="/team-portal" state={{ from: location }} replace />;
  }

  return children;
};
