/**
 * @file PortalAuthContext.jsx
 * @description Core Context Provider for managing authentication state in the Team Portal.
 * Handles JWT storage, role-based user state (Member, Admin, Super Admin), and dynamic 
 * portal-wide theme switching based on the logged-in user's preferences.
 */
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const PortalAuthContext = createContext(null);

export const PortalAuthProvider = ({ children }) => {
  // ==========================================
  // STATE MANAGEMENT
  // ==========================================

  // Member State
  const [memberUser, setMemberUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ecell_member_user')) || null;
    } catch {
      return null;
    }
  });
  const [memberToken, setMemberToken] = useState(() => localStorage.getItem('ecell_member_token') || null);

  // Admin State
  const [adminUser, setAdminUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ecell_admin_user')) || null;
    } catch {
      return null;
    }
  });
  const [adminToken, setAdminToken] = useState(() => localStorage.getItem('ecell_admin_token') || null);

  // Super Admin State
  const [superAdminUser, setSuperAdminUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ecell_superadmin_user')) || null;
    } catch {
      return null;
    }
  });
  const [superAdminToken, setSuperAdminToken] = useState(() => localStorage.getItem('ecell_superadmin_token') || null);

  // Login handler for Normal Member
  const loginMember = (token, user) => {
    logout('admin');
    logout('superadmin');
    setMemberToken(token);
    setMemberUser(user);
    localStorage.setItem('ecell_member_token', token);
    localStorage.setItem('ecell_member_user', JSON.stringify(user));
  };

  // Login handler for Admin
  const loginAdmin = (token, user) => {
    logout('member');
    logout('superadmin');
    setAdminToken(token);
    setAdminUser(user);
    localStorage.setItem('ecell_admin_token', token);
    localStorage.setItem('ecell_admin_user', JSON.stringify(user));
  };

  // Login handler for Super Admin
  const loginSuperAdmin = (token, user) => {
    logout('member');
    logout('admin');
    setSuperAdminToken(token);
    setSuperAdminUser(user);
    localStorage.setItem('ecell_superadmin_token', token);
    localStorage.setItem('ecell_superadmin_user', JSON.stringify(user));
  };

  // Logout handler for specific role
  const logout = (role) => {
    if (role === 'member') {
      setMemberToken(null);
      setMemberUser(null);
      localStorage.removeItem('ecell_member_token');
      localStorage.removeItem('ecell_member_user');
    } else if (role === 'admin') {
      setAdminToken(null);
      setAdminUser(null);
      localStorage.removeItem('ecell_admin_token');
      localStorage.removeItem('ecell_admin_user');
    } else if (role === 'superadmin') {
      setSuperAdminToken(null);
      setSuperAdminUser(null);
      localStorage.removeItem('ecell_superadmin_token');
      localStorage.removeItem('ecell_superadmin_user');
    }
  };

  // ==========================================
  // AUTHENTICATION & SESSION SYNC
  // ==========================================

  /**
   * Syncs the latest member profile from the backend on component mount.
   * Useful to reflect real-time changes to task counts or statuses.
   */
  const refreshMemberProfile = useCallback(async () => {
    try {
      const res = await api.get('/member/profile');
      if (res.data?.success && res.data.user) {
        setMemberUser(res.data.user);
        localStorage.setItem('ecell_member_user', JSON.stringify(res.data.user));
        return res.data.user;
      }
    } catch (err) {
      console.warn('Failed to refresh member profile:', err);
    }
    return null;
  }, []);

  // Sync fresh profile on mount whenever token exists
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (memberToken) {
      refreshMemberProfile();
    }
  }, [memberToken, refreshMemberProfile]);

  // Update active user in state and localStorage across all roles
  const updateActiveUser = (updatedData) => {
    if (superAdminUser) {
      const merged = { ...superAdminUser, ...updatedData };
      setSuperAdminUser(merged);
      localStorage.setItem('ecell_superadmin_user', JSON.stringify(merged));
    } else if (adminUser) {
      const merged = { ...adminUser, ...updatedData };
      setAdminUser(merged);
      localStorage.setItem('ecell_admin_user', JSON.stringify(merged));
    } else if (memberUser) {
      const merged = { ...memberUser, ...updatedData };
      setMemberUser(merged);
      localStorage.setItem('ecell_member_user', JSON.stringify(merged));
    }
  };

  // ==========================================
  // THEME MANAGEMENT ENGINE
  // ==========================================
  
  /**
   * Applies the theme preference of the currently active user to the `<html>` element.
   * This overrides the global Tailwind settings and enforces custom CSS variables from `index.css`.
   */
  const activeUser = superAdminUser || adminUser || memberUser;
  const activeToken = superAdminToken || adminToken || memberToken;
  
  const [theme, setThemeState] = useState(() => {
    return activeUser?.themePreference || localStorage.getItem('ecell_theme') || 'dark';
  });

  useEffect(() => {
    if (activeUser?.themePreference) {
      setThemeState(activeUser.themePreference);
    }
  }, [activeUser?.themePreference]);

  useEffect(() => {
    const root = document.documentElement;

    // Remove all portal-scoped theme classes
    root.classList.remove('dark', 'theme-light', 'theme-monochrome', 'theme-negative');

    const activeTheme = theme || 'dark';

    // Map theme values to CSS classes:
    // 'dark'        → .dark (shadcn standard, also portal default)
    // 'light'       → .theme-light
    // 'monochrome'  → .theme-monochrome
    // 'negative'    → .theme-negative
    if (activeTheme === 'dark') {
      root.classList.add('dark');
    } else if (activeTheme !== 'dark') {
      root.classList.add(`theme-${activeTheme}`);
    }

    localStorage.setItem('ecell_theme', activeTheme);
  }, [theme]);

  const setTheme = async (newTheme) => {
    setThemeState(newTheme);
    if (activeToken) {
      try {
        await api.put('/profile', { themePreference: newTheme }, {
          headers: { Authorization: `Bearer ${activeToken}` }
        });
        
        // Update local storage models so the theme persists on reload without refetching immediately
        if (memberUser) {
          const updated = { ...memberUser, themePreference: newTheme };
          setMemberUser(updated);
          localStorage.setItem('ecell_member_user', JSON.stringify(updated));
        }
        if (adminUser) {
          const updated = { ...adminUser, themePreference: newTheme };
          setAdminUser(updated);
          localStorage.setItem('ecell_admin_user', JSON.stringify(updated));
        }
        if (superAdminUser) {
          const updated = { ...superAdminUser, themePreference: newTheme };
          setSuperAdminUser(updated);
          localStorage.setItem('ecell_superadmin_user', JSON.stringify(updated));
        }
      } catch (err) {
        console.error('Failed to save theme preference to server', err);
      }
    }
  };

  return (
    <PortalAuthContext.Provider
      value={{
        memberUser,
        memberToken,
        loginMember,
        adminUser,
        adminToken,
        loginAdmin,
        superAdminUser,
        superAdminToken,
        loginSuperAdmin,
        logout,
        refreshMemberProfile,
        updateActiveUser,
        theme,
        setTheme,
        activeUser,
        activeToken
      }}
    >
      {children}
    </PortalAuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const usePortalAuth = () => {
  const context = useContext(PortalAuthContext);
  if (!context) {
    throw new Error('usePortalAuth must be used within a PortalAuthProvider');
  }
  return context;
};
