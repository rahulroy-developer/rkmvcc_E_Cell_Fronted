/**
 * @file PortalDashboardLayout.jsx
 * @description The core layout wrapper for all authenticated Team Portal views.
 * Handles the responsive sidebar/bottom navigation menu, dynamic role-based 
 * routing structure, and the global notification center.
 */
import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, CheckSquare, IdCard, Video, Bell, Users, Vote,
  FileText, ShieldAlert, UserCheck, FolderKanban, LogOut,
  X, Sparkles, ChevronRight, Sun, Moon, Palette, Droplet, User as UserIcon,
  CheckCheck, Clock, ExternalLink
} from 'lucide-react';
import { usePortalAuth } from '../context/PortalAuthContext';
import api, { getServerUrl } from '../services/api';
import { Skeleton } from '@/components/ui/skeleton';

export const PortalDashboardLayout = ({ children, role = 'member' }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { memberUser, adminUser, superAdminUser, logout, theme, setTheme } = usePortalAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [mobileThemeOpen, setMobileThemeOpen] = useState(false);
  const [notifPanelOpen, setNotifPanelOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notifLoading, setNotifLoading] = useState(false);
  const notifBellRef = useRef(null);

  // If a Super Admin is authenticated and viewing shared admin desks, preserve the Super Admin Terminal
  const activeRole = role === 'admin' && superAdminUser ? 'superadmin' : role;
  const currentUser =
    activeRole === 'superadmin'
      ? superAdminUser
      : activeRole === 'admin'
      ? adminUser
      : memberUser;

  // Fetch unread notifications count
  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const endpoint = '/profile/notifications';
        const res = await api.get(endpoint);
        if (res.data?.success) {
          setUnreadCount(res.data.unreadCount || 0);
        }
      } catch {
        // quiet catch if notifications not yet seeded
      }
    };
    fetchUnread();
    const timer = setInterval(fetchUnread, 30000); // 30s poll
    
    window.addEventListener('notificationsUpdated', fetchUnread);
    
    return () => {
      clearInterval(timer);
      window.removeEventListener('notificationsUpdated', fetchUnread);
    };
  }, [activeRole]);

  const handleLogout = () => {
    setMobileMoreOpen(false);
    logout(activeRole);
    navigate(`/login/${activeRole}`);
  };

  const openNotifPanel = async () => {
    setNotifPanelOpen((prev) => !prev);
    if (notifPanelOpen) return;
    setNotifLoading(true);
    try {
      const res = await api.get('/profile/notifications');
      if (res.data?.success) {
        setNotifications(res.data.notifications || []);
        setUnreadCount(0);
      }
    } catch { /* quiet */ }
    finally { setNotifLoading(false); }
  };

  const markAllNotifRead = async () => {
    try {
      await api.put('/profile/notifications/mark-all-read');
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch { /* quiet */ }
  };

  // Close notification panel on outside click
  useEffect(() => {
    if (!notifPanelOpen) return;
    const handler = (e) => {
      if (notifBellRef.current && !notifBellRef.current.closest('[data-notif-panel]')?.contains(e.target)) {
        setNotifPanelOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [notifPanelOpen]);

  // Nav item definitions based on role
  const getAllNavItems = () => {
    if (activeRole === 'superadmin') {
      return [
        { label: 'Overview', path: '/dashboard/superadmin', icon: LayoutDashboard, mobilePrimary: true },
        { label: 'Roster', path: '/dashboard/admin/members', icon: Users, mobilePrimary: true },
        { label: 'Consensus', path: '/dashboard/admin/approvals', icon: Vote, mobilePrimary: true },
        { label: 'Builder', path: '/dashboard/superadmin/teams', icon: FolderKanban, mobilePrimary: true },
        { label: 'Role Promotions', path: '/dashboard/superadmin/roles', icon: UserCheck },
        { label: 'Tasks Desk', path: '/dashboard/admin/tasks', icon: CheckSquare },
        { label: 'Notices Desk', path: '/dashboard/admin/notices', icon: FileText },
        { label: 'Meetings & Video', path: '/dashboard/admin/meetings', icon: Video },
        { label: 'System Audit Logs', path: '/dashboard/superadmin/audit-logs', icon: ShieldAlert },
        { label: 'Notifications', path: '/dashboard/shared/notifications', icon: Bell, badge: unreadCount },
        { label: 'Digital ID Card', path: '/dashboard/shared/id-card', icon: IdCard },
      ];
    }

    if (activeRole === 'admin') {
      return [
        { label: 'Overview', path: '/dashboard/admin', icon: LayoutDashboard, mobilePrimary: true },
        { label: 'Roster', path: '/dashboard/admin/members', icon: Users, mobilePrimary: true },
        { label: 'Approvals', path: '/dashboard/admin/approvals', icon: Vote, mobilePrimary: true },
        { label: 'Tasks Desk', path: '/dashboard/admin/tasks', icon: CheckSquare, mobilePrimary: true },
        { label: 'Teams', path: '/dashboard/admin/teams', icon: FolderKanban },
        { label: 'Notices & Pubs', path: '/dashboard/admin/notices', icon: FileText },
        { label: 'Meetings & Meet', path: '/dashboard/admin/meetings', icon: Video },
        { label: 'Notifications', path: '/dashboard/shared/notifications', icon: Bell, badge: unreadCount },
        { label: 'Digital ID Card', path: '/dashboard/shared/id-card', icon: IdCard },
      ];
    }

    // Normal Member
    return [
      { label: 'Dashboard', path: '/dashboard/member', icon: LayoutDashboard, mobilePrimary: true },
      { label: 'Tasks', path: '/dashboard/member/tasks', icon: CheckSquare, mobilePrimary: true },
      { label: 'Digital ID', path: '/dashboard/shared/id-card', icon: IdCard, mobilePrimary: true },
      { label: 'Meetings', path: '/dashboard/member/meetings', icon: Video, mobilePrimary: true },
      { label: 'Alerts', path: '/dashboard/shared/notifications', icon: Bell, badge: unreadCount }
    ];
  };

  const allNavItems = getAllNavItems();
  const mobilePrimaryTabs = allNavItems.filter((item) => item.mobilePrimary);

  const roleStyles = {
    member: {
      badge: 'bg-primary/10 text-primary border-primary/25',
      badgeText: 'Member',
      activeLink: 'bg-primary/10 text-primary border border-primary/30 shadow-[0_0_15px_rgba(0,0,0,0.05)]',
      activeIcon: 'text-primary',
      activeTab: 'text-primary',
      tabIndicator: 'bg-primary'
    },
    admin: {
      badge: 'bg-blue-500/10 text-blue-500 border-blue-500/25',
      badgeText: 'Admin Command',
      activeLink: 'bg-blue-500/10 text-blue-600 border border-blue-500/30 shadow-[0_0_15px_rgba(37,99,235,0.15)]',
      activeIcon: 'text-blue-500',
      activeTab: 'text-blue-500',
      tabIndicator: 'bg-blue-500'
    },
    superadmin: {
      badge: 'bg-purple-500/10 text-purple-500 border-purple-500/25',
      badgeText: 'Super Admin',
      activeLink: 'bg-purple-500/10 text-purple-600 border border-purple-500/30 shadow-[0_0_15px_rgba(168,85,247,0.15)]',
      activeIcon: 'text-purple-500',
      activeTab: 'text-purple-500',
      tabIndicator: 'bg-purple-500'
    }
  }[activeRole];

  // Helper to format breadcrumb title
  const currentViewTitle = () => {
    const matchedItem = allNavItems.find((i) => i.path === location.pathname);
    if (matchedItem) return matchedItem.label;
    if (location.pathname.includes('/profile')) return 'Profile Settings';
    const slug = location.pathname.split('/').pop() || 'Dashboard';
    return slug.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  };

  const serverUrl = getServerUrl();
  const profilePicUrl = currentUser?.profilePic && currentUser.profilePic !== '/default-avatar.png'
    ? currentUser.profilePic.startsWith('http') ? currentUser.profilePic : `${serverUrl}${currentUser.profilePic}`
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser?.name || 'User')}&background=1e293b&color=cbd5e1`;

  return (
    <div className="portal-root h-screen overflow-hidden flex flex-col md:flex-row antialiased selection:bg-primary/30 relative">
      
      {/* Background Watermark Logo */}
      <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-0 select-none">
        <img
          src="/Logo-removebg-preview.png"
          alt="Watermark"
          className="w-[80vw] max-w-[620px] object-contain opacity-[0.065] dark:opacity-[0.055] transition-opacity duration-300"
        />
      </div>

      {/* ========================================================================= */}
      {/* 💻 DESKTOP SIDEBAR                                                        */}
      {/* ========================================================================= */}
      <aside className="hidden md:flex flex-col w-64 lg:w-72 bg-background/90 backdrop-blur-md p-5 z-40 relative h-screen border-none">
        <div>
          {/* Org Logo & Role Title */}
          <div className="flex items-center gap-3 pb-5 border-b border-border">
            <img src="/logo.jpg" alt="Logo" className="w-10 h-10 rounded-xl border border-border object-cover shadow-sm" />
            <div className="min-w-0 flex-1">
              <h2 className="text-xs uppercase tracking-[0.2em] font-extrabold truncate text-foreground">RKMVCC E-CELL</h2>
              <span className={`inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${roleStyles.badge}`}>
                <Sparkles className="w-2.5 h-2.5" /> {roleStyles.badgeText}
              </span>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <nav className="mt-5 space-y-1 overflow-y-auto max-h-[calc(100vh-280px)] pr-1 custom-scrollbar">
            {allNavItems.map((item, idx) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={idx}
                  to={item.path}
                  className={`relative flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors duration-150 active:scale-[0.98] group ${
                    isActive ? roleStyles.activeLink : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 relative z-10">
                    <Icon className={`w-4 h-4 shrink-0 transition-colors ${isActive ? roleStyles.activeIcon : 'text-muted-foreground group-hover:text-foreground'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {Boolean(item.badge) && item.badge > 0 && (
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-primary text-primary-foreground shrink-0 relative z-10">{item.badge}</span>
                  )}
                  {isActive && (
                    <motion.div
                      layoutId="desktopActiveNavIndicator"
                      className="absolute inset-0 rounded-xl bg-primary/10 border border-primary/20 pointer-events-none"
                      transition={{ type: "spring", stiffness: 450, damping: 35 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto pt-4 border-t border-border">
          {/* Settings / Profile Links */}
          <Link to="/dashboard/shared/profile" className="flex items-center gap-3 p-2 rounded-xl bg-secondary border border-border mb-2 hover:bg-accent transition-colors">
            <div className="w-8 h-8 rounded-lg overflow-hidden border border-border shadow-inner">
              <img src={profilePicUrl} alt="/" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold truncate leading-tight">{currentUser?.name}</p>
              <p className="text-[10px] text-muted-foreground font-mono truncate leading-tight mt-0.5">Profile Settings</p>
            </div>
          </Link>
          <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-destructive/10 hover:bg-destructive/20 text-destructive text-xs font-medium transition-all duration-150 ease-out border border-destructive/20 active:scale-[0.98]">
            <LogOut className="w-3.5 h-3.5" /> <span>End Session</span>
          </button>
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* 📱 / 🖥️ MAIN VIEWPORT COLUMN                                              */}
      {/* ========================================================================= */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden relative z-10">
        {/* 📱 MOBILE HEADER */}
        <header className="md:hidden shrink-0 h-16 z-30 bg-background/80 backdrop-blur-2xl px-4 py-2 flex items-center justify-between select-none">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              to="/dashboard/shared/profile"
              className="flex items-center gap-2.5 min-w-0 active:scale-[0.98] transition-transform group"
              aria-label="Open profile settings"
            >
              <div className="relative shrink-0">
                <img
                  src={profilePicUrl}
                  alt={currentUser?.name || "Profile"}
                  className="w-8 h-8 rounded-full border border-border object-cover shadow-sm ring-1 ring-border group-hover:ring-primary/40 transition-all"
                />
              </div>
              <div className="min-w-0">
                <span className="text-xs sm:text-[13px] font-bold tracking-tight block leading-tight truncate text-foreground group-hover:text-primary transition-colors">
                  {currentUser?.name || 'Member'}
                </span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className={`inline-block px-1.5 py-0.2 rounded text-[9px] font-medium border ${roleStyles.badge} leading-tight truncate`}>
                    {roleStyles.badgeText}
                  </span>
                  <span className="text-[10px] text-muted-foreground font-medium truncate hidden min-[370px]:inline">
                    &bull; {currentViewTitle()}
                  </span>
                </div>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {/* Mobile Header Theme Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setMobileThemeOpen(!mobileThemeOpen)}
                className="p-2 rounded-xl text-muted-foreground hover:text-foreground active:scale-90 transition-all"
                aria-label="Toggle theme appearance"
              >
                <Palette className="w-5 h-5" />
              </button>
              <AnimatePresence>
                {mobileThemeOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.92, y: -8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.92, y: -8 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute right-0 mt-2 w-36 bg-card border border-border rounded-2xl shadow-2xl p-1 z-50"
                  >
                    <button
                      type="button"
                      onClick={() => { setTheme('light'); setMobileThemeOpen(false); }}
                      className={`w-full flex items-center gap-2 px-3 py-2 text-xs rounded-xl transition-colors ${
                        theme === 'light' ? 'bg-primary text-primary-foreground font-semibold' : 'hover:bg-accent text-foreground'
                      }`}
                    >
                      <Sun className="w-3.5 h-3.5" /> <span>Light</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => { setTheme('dark'); setMobileThemeOpen(false); }}
                      className={`w-full flex items-center gap-2 px-3 py-2 text-xs rounded-xl transition-colors ${
                        theme === 'dark' ? 'bg-primary text-primary-foreground font-semibold' : 'hover:bg-accent text-foreground'
                      }`}
                    >
                      <Moon className="w-3.5 h-3.5" /> <span>Dark</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => { setTheme('monochrome'); setMobileThemeOpen(false); }}
                      className={`w-full flex items-center gap-2 px-3 py-2 text-xs rounded-xl transition-colors ${
                        theme === 'monochrome' ? 'bg-primary text-primary-foreground font-semibold' : 'hover:bg-accent text-foreground'
                      }`}
                    >
                      <Droplet className="w-3.5 h-3.5" /> <span>Mono</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => { setTheme('negative'); setMobileThemeOpen(false); }}
                      className={`w-full flex items-center gap-2 px-3 py-2 text-xs rounded-xl transition-colors ${
                        theme === 'negative' ? 'bg-primary text-primary-foreground font-semibold' : 'hover:bg-accent text-foreground'
                      }`}
                    >
                      <Droplet className="w-3.5 h-3.5 rotate-180" /> <span>Negative</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile Header Bell — Floating Notification Panel Toggle */}
            <div className="relative" data-notif-panel>
              <button
                ref={notifBellRef}
                type="button"
                onClick={openNotifPanel}
                className="relative p-2 text-muted-foreground active:scale-95 transition-transform"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-destructive animate-pulse" />}
              </button>

              {/* Floating Notification Panel */}
              <AnimatePresence>
                {notifPanelOpen && (
                  <>
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="fixed inset-0 z-40"
                      onClick={() => setNotifPanelOpen(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, scale: 0.94, y: -10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.94, y: -10 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute right-0 top-full mt-2 w-[min(88vw,340px)] bg-card/95 backdrop-blur-2xl border border-border rounded-2xl shadow-2xl z-50 overflow-hidden"
                    >
                      {/* Panel Header */}
                      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                        <div className="flex items-center gap-2">
                          <Bell className="w-4 h-4 text-primary" />
                          <span className="text-xs font-bold text-foreground">Notifications</span>
                          {unreadCount > 0 && (
                            <span className="px-1.5 py-0.5 text-[9px] font-bold rounded-full bg-primary text-primary-foreground">{unreadCount}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={markAllNotifRead}
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                            title="Mark all read"
                          >
                            <CheckCheck className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setNotifPanelOpen(false)}
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Notification List */}
                      <div className="overflow-y-auto max-h-[60vh] divide-y divide-border">
                        {notifLoading ? (
                          <div className="divide-y divide-border">
                            {[1, 2, 3].map((i) => (
                              <div key={i} className="flex items-start gap-3 px-4 py-3">
                                <Skeleton className="w-7 h-7 rounded-lg shrink-0 mt-0.5" />
                                <div className="flex-1 space-y-1.5 min-w-0">
                                  <Skeleton className="h-3 w-3/4 rounded-full" />
                                  <Skeleton className="h-2.5 w-full rounded-full" />
                                  <Skeleton className="h-2 w-1/3 rounded-full" />
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : notifications.length === 0 ? (
                          <div className="py-10 text-center text-xs text-muted-foreground">No notifications yet.</div>
                        ) : (
                          notifications.slice(0, 10).map((n) => (
                            <div
                              key={n._id}
                              className={`flex items-start gap-3 px-4 py-3 transition-colors ${
                                n.read ? 'opacity-70' : 'bg-primary/5 cursor-pointer hover:bg-primary/10'
                              }`}
                            >
                              <div className={`mt-0.5 p-1.5 rounded-lg shrink-0 ${
                                n.read ? 'bg-secondary text-muted-foreground' : 'bg-primary/10 text-primary'
                              }`}>
                                <Bell className="w-3 h-3" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold text-foreground leading-tight truncate">{n.title}</p>
                                <p className="text-[10px] text-muted-foreground mt-0.5 leading-snug line-clamp-2">{n.message}</p>
                                <span className="text-[9px] text-muted-foreground/70 mt-1 block">
                                  <Clock className="w-2.5 h-2.5 inline mr-0.5" />
                                  {new Date(n.createdAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-1.5" />}
                            </div>
                          ))
                        )}
                      </div>

                      {/* View All Footer */}
                      <div className="border-t border-border px-4 py-2.5">
                        <Link
                          to="/dashboard/shared/notifications"
                          onClick={() => setNotifPanelOpen(false)}
                          className="flex items-center justify-center gap-1 text-xs text-primary hover:underline font-semibold"
                        >
                          <span>View All Notifications</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* 🖥️ DESKTOP HEADER */}
        <header className="hidden md:flex shrink-0 items-center justify-end px-8 py-5 bg-background/60 backdrop-blur-md z-30 select-none">
          <div className="flex items-center gap-4">
            {/* Theme Switcher Dropdown */}
            <div className="relative">
              <button onClick={() => setThemeMenuOpen(!themeMenuOpen)} className="p-2 rounded-xl bg-secondary border border-border text-muted-foreground hover:text-foreground hover:bg-accent transition-colors" aria-label="Theme selector">
                <Palette className="w-4 h-4" />
              </button>
              <AnimatePresence>
                {themeMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.94, y: -8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.94, y: -8 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute right-0 mt-2 w-40 bg-card border border-border rounded-xl shadow-xl overflow-hidden z-50"
                  >
                    <button onClick={() => {setTheme('light'); setThemeMenuOpen(false);}} className={`w-full flex items-center gap-2 px-3 py-2 text-xs text-left hover:bg-accent ${theme === 'light' ? 'bg-primary/10 text-primary font-semibold' : ''}`}>
                      <Sun className="w-4 h-4" /> Light
                    </button>
                    <button onClick={() => {setTheme('dark'); setThemeMenuOpen(false);}} className={`w-full flex items-center gap-2 px-3 py-2 text-xs text-left hover:bg-accent ${theme === 'dark' ? 'bg-primary/10 text-primary font-semibold' : ''}`}>
                      <Moon className="w-4 h-4" /> Dark
                    </button>
                    <button onClick={() => {setTheme('monochrome'); setThemeMenuOpen(false);}} className={`w-full flex items-center gap-2 px-3 py-2 text-xs text-left hover:bg-accent ${theme === 'monochrome' ? 'bg-primary/10 text-primary font-semibold' : ''}`}>
                      <Droplet className="w-4 h-4" /> Monochrome
                    </button>
                    <button onClick={() => {setTheme('negative'); setThemeMenuOpen(false);}} className={`w-full flex items-center gap-2 px-3 py-2 text-xs text-left hover:bg-accent ${theme === 'negative' ? 'bg-primary/10 text-primary font-semibold' : ''}`}>
                      <Droplet className="w-4 h-4 rotate-180" /> Negative
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Desktop Header Bell — Floating Notification Panel */}
            <div className="relative" data-notif-panel>
              <button
                type="button"
                onClick={openNotifPanel}
                className="relative p-2 rounded-xl bg-secondary border border-border text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-destructive text-destructive-foreground rounded-full text-[9px] font-bold flex items-center justify-center ring-2 ring-background">{unreadCount}</span>}
              </button>

              {/* Floating Notification Panel */}
              <AnimatePresence>
                {notifPanelOpen && (
                  <>
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="fixed inset-0 z-40"
                      onClick={() => setNotifPanelOpen(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, scale: 0.94, y: -10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.94, y: -10 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute right-0 top-full mt-2 w-80 bg-card/95 backdrop-blur-2xl border border-border rounded-2xl shadow-2xl z-50 overflow-hidden"
                    >
                      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                        <div className="flex items-center gap-2">
                          <Bell className="w-4 h-4 text-primary" />
                          <span className="text-xs font-bold text-foreground">Notifications</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button type="button" onClick={markAllNotifRead} className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors" title="Mark all read">
                            <CheckCheck className="w-3.5 h-3.5" />
                          </button>
                          <button type="button" onClick={() => setNotifPanelOpen(false)} className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="overflow-y-auto max-h-[55vh] divide-y divide-border">
                        {notifLoading ? (
                          <div className="divide-y divide-border">
                            {[1, 2, 3].map((i) => (
                              <div key={i} className="flex items-start gap-3 px-4 py-3">
                                <Skeleton className="w-7 h-7 rounded-lg shrink-0 mt-0.5" />
                                <div className="flex-1 space-y-1.5 min-w-0">
                                  <Skeleton className="h-3 w-3/4 rounded-full" />
                                  <Skeleton className="h-2.5 w-full rounded-full" />
                                  <Skeleton className="h-2 w-1/3 rounded-full" />
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : notifications.length === 0 ? (
                          <div className="py-10 text-center text-xs text-muted-foreground">No notifications yet.</div>
                        ) : (
                          notifications.slice(0, 10).map((n) => (
                            <div key={n._id} className={`flex items-start gap-3 px-4 py-3 transition-colors ${
                              n.read ? 'opacity-70' : 'bg-primary/5 hover:bg-primary/10'
                            }`}>
                              <div className={`mt-0.5 p-1.5 rounded-lg shrink-0 ${
                                n.read ? 'bg-secondary text-muted-foreground' : 'bg-primary/10 text-primary'
                              }`}><Bell className="w-3 h-3" /></div>
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold text-foreground leading-tight">{n.title}</p>
                                <p className="text-[10px] text-muted-foreground mt-0.5 leading-snug line-clamp-2">{n.message}</p>
                                <span className="text-[9px] text-muted-foreground/70 mt-1 block">
                                  <Clock className="w-2.5 h-2.5 inline mr-0.5" />
                                  {new Date(n.createdAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-1.5" />}
                            </div>
                          ))
                        )}
                      </div>
                      <div className="border-t border-border px-4 py-2.5">
                        <Link to="/dashboard/shared/notifications" onClick={() => setNotifPanelOpen(false)} className="flex items-center justify-center gap-1 text-xs text-primary hover:underline font-semibold">
                          <span>View All Notifications</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* 📜 SCROLLABLE PAGE CONTENT BODY WITH FLUID PAGE ENTRANCE */}
        <main className="flex-1 min-h-0 overflow-y-auto scrollbar-hide px-3 sm:px-6 md:px-8 max-w-7xl w-full mx-auto py-2.5 sm:py-4 md:py-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="w-full"
          >
            {children}
          </motion.div>
        </main>

        {/* 📱 MOBILE BOTTOM NAV */}
        <nav className="md:hidden shrink-0 z-30 bg-background/90 backdrop-blur-2xl px-2 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center justify-around select-none">
          {mobilePrimaryTabs.map((item, idx) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={idx}
                to={item.path}
                className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all duration-150 active:scale-90 relative min-h-[44px] ${isActive ? roleStyles.activeTab : 'text-muted-foreground'}`}
              >
                <div className="relative">
                  <Icon className="w-5 h-5 transition-transform" />
                  {Boolean(item.badge) && item.badge > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-1 -right-2 w-4 h-4 bg-primary text-primary-foreground rounded-full text-[9px] font-bold flex items-center justify-center"
                    >
                      {item.badge}
                    </motion.span>
                  )}
                </div>
                <span className="text-[10px] font-medium tracking-tight mt-0.5 truncate max-w-[62px]">{item.label.split(' ')[0]}</span>
                {isActive && (
                  <motion.span
                    layoutId="mobileActiveTabIndicator"
                    transition={{ type: "spring", stiffness: 450, damping: 32 }}
                    className={`w-1.5 h-1.5 rounded-full mt-0.5 ${roleStyles.tabIndicator}`}
                  />
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* ========================================================================= */}
      {/* 📱 MOBILE "MORE" DRAWER                                                   */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {mobileMoreOpen && (
          <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setMobileMoreOpen(false)}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 350 }}
              className="relative z-50 w-full max-h-[88vh] overflow-y-auto bg-background/95 backdrop-blur-2xl border-t border-border rounded-t-3xl p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl"
            >
            <div className="w-12 h-1.5 bg-muted rounded-full mx-auto mb-4" />
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl overflow-hidden border border-border shadow-inner">
                  <img src={profilePicUrl} alt="/" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">{currentUser?.name}</h3>
                  <p className="text-xs text-muted-foreground font-mono mt-0.5">{currentUser?.ecellId || currentUser?.email}</p>
                </div>
              </div>
              <button onClick={() => setMobileMoreOpen(false)} className="p-2 rounded-full bg-secondary text-muted-foreground hover:text-foreground active:scale-95 transition-transform" aria-label="Close menu">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mobile Theme Appearance Selector */}
            <div className="mb-4 p-3 rounded-2xl bg-secondary/60 border border-border">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5 text-primary" /> Theme Appearance
                </span>
                <span className="text-[10px] text-muted-foreground uppercase font-mono">{theme}</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl text-[10px] font-semibold transition-all active:scale-95 border min-h-[44px] ${
                    theme === 'light'
                      ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                      : 'bg-background/80 text-muted-foreground border-border hover:text-foreground'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5 mb-1" />
                  <span>Light</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl text-[10px] font-semibold transition-all active:scale-95 border min-h-[44px] ${
                    theme === 'dark'
                      ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                      : 'bg-background/80 text-muted-foreground border-border hover:text-foreground'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5 mb-1" />
                  <span>Dark</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('monochrome')}
                  className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl text-[10px] font-semibold transition-all active:scale-95 border min-h-[44px] ${
                    theme === 'monochrome'
                      ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                      : 'bg-background/80 text-muted-foreground border-border hover:text-foreground'
                  }`}
                >
                  <Droplet className="w-3.5 h-3.5 mb-1" />
                  <span>Mono</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('negative')}
                  className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl text-[10px] font-semibold transition-all active:scale-95 border min-h-[44px] ${
                    theme === 'negative'
                      ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                      : 'bg-background/80 text-muted-foreground border-border hover:text-foreground'
                  }`}
                >
                  <Droplet className="w-3.5 h-3.5 rotate-180 mb-1" />
                  <span>Negative</span>
                </button>
              </div>
            </div>

            {/* Links */}
            <div className="space-y-1.5 mb-5">
              {allNavItems.map((item, idx) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={idx}
                    to={item.path}
                    onClick={() => setMobileMoreOpen(false)}
                    className={`flex items-center justify-between p-3 rounded-xl text-xs font-medium transition-all active:scale-[0.98] min-h-[44px] ${
                      isActive ? roleStyles.activeLink : 'bg-secondary border border-border text-foreground hover:bg-accent'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${isActive ? roleStyles.activeIcon : 'text-muted-foreground'}`} />
                      <span>{item.label}</span>
                    </div>
                    {Boolean(item.badge) && item.badge > 0 ? (
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-primary text-primary-foreground">{item.badge}</span>
                    ) : (
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    )}
                  </Link>
                );
              })}
              <Link to="/dashboard/shared/profile" onClick={() => setMobileMoreOpen(false)} className="flex items-center justify-between p-3 rounded-xl text-xs font-medium transition-all active:scale-[0.98] min-h-[44px] bg-secondary border border-border hover:bg-accent">
                 <div className="flex items-center gap-3"><UserIcon className="w-4 h-4 text-muted-foreground" /><span>Profile Settings</span></div>
                 <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </Link>
            </div>
            <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 p-3.5 rounded-xl bg-destructive/10 text-destructive border border-destructive/20 text-xs font-semibold active:scale-[0.98] min-h-[44px]">
              <LogOut className="w-4 h-4" /> <span>Sign Out</span>
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  </div>
);
};
