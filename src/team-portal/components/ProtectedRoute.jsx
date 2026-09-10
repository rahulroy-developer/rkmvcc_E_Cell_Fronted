import React, { useState, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { usePortalAuth } from '../context/PortalAuthContext';

export const ProtectedRoute = ({ children, requiredRole = 'member' }) => {
  const location = useLocation();
  const { memberUser, memberToken, adminUser, adminToken, superAdminUser, superAdminToken, refreshMemberProfile } = usePortalAuth();
  const [checkingVerification, setCheckingVerification] = useState(
    Boolean(requiredRole === 'member' && memberToken && memberUser?.status === 'pending_verification')
  );

  useEffect(() => {
    if (requiredRole === 'member' && memberToken && memberUser?.status === 'pending_verification') {
      refreshMemberProfile()
        .catch(() => null)
        .finally(() => {
          setCheckingVerification(false);
        });
    }
  }, [memberToken]);

  if (requiredRole === 'superadmin') {
    if (!superAdminToken || !superAdminUser) {
      return <Navigate to="/login/superadmin" state={{ from: location }} replace />;
    }
    return children;
  }

  if (requiredRole === 'admin') {
    // Both Admin and SuperAdmin can access admin routes
    if (adminToken && adminUser) return children;
    if (superAdminToken && superAdminUser) return children;
    return <Navigate to="/login/admin" state={{ from: location }} replace />;
  }

  // Normal Member
  if (requiredRole === 'member') {
    if (!memberToken || !memberUser) {
      return <Navigate to="/login/member" state={{ from: location }} replace />;
    }

    // If we're verifying live status against the server, briefly hold before deciding to redirect
    if (checkingVerification) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-muted-foreground text-xs">
          Verifying credentials...
        </div>
      );
    }

    // Check photo gate (only if no profile photo set)
    if (!memberUser.profileComplete && !memberUser.profilePic) {
      return <Navigate to="/complete-profile" replace />;
    }

    // Check verification status
    if (memberUser.status === 'pending_verification') {
      return <Navigate to="/pending-verification" replace />;
    }

    return children;
  }
  
  if (requiredRole === 'any') {
    if ((memberToken && memberUser) || (adminToken && adminUser) || (superAdminToken && superAdminUser)) {
      return children;
    }
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  return children;
};
