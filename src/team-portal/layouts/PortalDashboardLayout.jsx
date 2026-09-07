import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, CheckSquare, IdCard, Video, Bell, Users, Vote,
  FileText, ShieldAlert, UserCheck, FolderKanban, LogOut, MoreHorizontal,
  X, Sparkles, ChevronRight, Sun, Moon, Palette, Droplet, User as UserIcon
} from 'lucide-react';
import { usePortalAuth } from '../context/PortalAuthContext';
import api from '../services/api';

export const PortalDashboardLayout = ({ children, role = 'member' }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { memberUser, adminUser, superAdminUser, logout, theme, setTheme } = usePortalAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);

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
    return () => clearInterval(timer);
  }, [activeRole]);

  const handleLogout = () => {
    setMobileMoreOpen(false);
    logout(activeRole);
    navigate(`/team-portal/login/${activeRole}`);
  };

  // Nav item definitions based on role
  const getAllNavItems = () => {
    if (activeRole === 'superadmin') {
      return [
        { label: 'Executive Overview', path: '/team-portal/dashboard/superadmin', icon: LayoutDashboard, mobilePrimary: true },
        { label: 'Member Roster', path: '/team-portal/dashboard/admin/members', icon: Users, mobilePrimary: true },
        { label: 'Approval Consensus', path: '/team-portal/dashboard/admin/approvals', icon: Vote, mobilePrimary: true },
        { label: 'Team Builder', path: '/team-portal/dashboard/superadmin/teams', icon: FolderKanban, mobilePrimary: true },
        { label: 'Role Promotions', path: '/team-portal/dashboard/superadmin/roles', icon: UserCheck },
        { label: 'Tasks Desk', path: '/team-portal/dashboard/admin/tasks', icon: CheckSquare },
        { label: 'Notices Desk', path: '/team-portal/dashboard/admin/notices', icon: FileText },
        { label: 'Meetings & Video', path: '/team-portal/dashboard/admin/meetings', icon: Video },
        { label: 'System Audit Logs', path: '/team-portal/dashboard/superadmin/audit-logs', icon: ShieldAlert },
        { label: 'Notifications', path: '/team-portal/dashboard/shared/notifications', icon: Bell, badge: unreadCount },
        { label: 'Digital ID Card', path: '/team-portal/dashboard/shared/id-card', icon: IdCard },
      ];
    }

    if (activeRole === 'admin') {
      return [
        { label: 'Admin Overview', path: '/team-portal/dashboard/admin', icon: LayoutDashboard, mobilePrimary: true },
        { label: 'Member Roster', path: '/team-portal/dashboard/admin/members', icon: Users, mobilePrimary: true },
        { label: 'Approvals', path: '/team-portal/dashboard/admin/approvals', icon: Vote, mobilePrimary: true },
        { label: 'Tasks Desk', path: '/team-portal/dashboard/admin/tasks', icon: CheckSquare, mobilePrimary: true },
        { label: 'Notices & Pubs', path: '/team-portal/dashboard/admin/notices', icon: FileText },
        { label: 'Meetings & Meet', path: '/team-portal/dashboard/admin/meetings', icon: Video },
        { label: 'Notifications', path: '/team-portal/dashboard/shared/notifications', icon: Bell, badge: unreadCount },
        { label: 'Digital ID Card', path: '/team-portal/dashboard/shared/id-card', icon: IdCard },
      ];
    }

    // Normal Member
    return [
      { label: 'Dashboard', path: '/team-portal/dashboard/member', icon: LayoutDashboard, mobilePrimary: true },
      { label: 'Tasks', path: '/team-portal/dashboard/member/tasks', icon: CheckSquare, mobilePrimary: true },
      { label: 'Digital ID', path: '/team-portal/dashboard/shared/id-card', icon: IdCard, mobilePrimary: true },
      { label: 'Meetings', path: '/team-portal/dashboard/member/meetings', icon: Video, mobilePrimary: true },
      { label: 'Alerts', path: '/team-portal/dashboard/shared/notifications', icon: Bell, badge: unreadCount, mobilePrimary: true }
    ];
  };

  const allNavItems = getAllNavItems();
  const mobilePrimaryTabs = allNavItems.filter((item) => item.mobilePrimary);
  const mobileSecondaryItems = allNavItems.filter((item) => !item.mobilePrimary);

  const roleStyles = {
    member: {
      badge: 'bg-primary/10 text-primary border-primary/25',
      badgeText: 'Member Portal',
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

  const serverUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
  const profilePicUrl = currentUser?.profilePic && currentUser.profilePic !== '/default-avatar.png'
    ? currentUser.profilePic.startsWith('http') ? currentUser.profilePic : `${serverUrl}${currentUser.profilePic}`
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser?.name || 'User')}&background=1e293b&color=cbd5e1`;

  return (
    <div className="portal-root h-screen overflow-hidden flex flex-col md:flex-row antialiased selection:bg-primary/30">
      
      {/* ========================================================================= */}
      {/* 📱 MOBILE HEADER                                                          */}
      {/* ========================================================================= */}
      <header className="md:hidden fixed top-0 inset-x-0 h-14 z-40 bg-background/80 backdrop-blur-2xl border-b border-border px-4 flex items-center justify-between select-none shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <img src="/logo.jpg" alt="E-Cell" className="w-7 h-7 rounded-full border border-border object-cover shadow-sm" />
          </div>
          <div>
            <span className="text-[13px] font-bold tracking-tight block leading-tight">{currentViewTitle()}</span>
            <span className={`inline-block px-1.5 py-0.2 rounded text-[9px] font-medium border ${roleStyles.badge} leading-tight`}>
              {roleStyles.badgeText}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <Link to="/team-portal/dashboard/shared/notifications" className="relative p-2 text-muted-foreground active:scale-95 transition-transform">
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-destructive animate-pulse" />}
          </Link>
          <button onClick={() => setMobileMoreOpen(true)} className="w-8 h-8 rounded-full bg-secondary border border-border flex items-center justify-center text-xs font-bold active:scale-95 transition-transform overflow-hidden">
            <img src={profilePicUrl} alt="" className="w-full h-full object-cover" />
          </button>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* 💻 DESKTOP SIDEBAR                                                        */}
      {/* ========================================================================= */}
      <aside className="hidden md:flex flex-col w-64 lg:w-72 bg-background border-r border-border p-5 z-40 shadow-sm relative h-screen">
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
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all duration-150 ease-out active:scale-[0.98] group ${
                    isActive ? roleStyles.activeLink : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 transition-colors ${isActive ? roleStyles.activeIcon : 'text-muted-foreground group-hover:text-foreground'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {Boolean(item.badge) && item.badge > 0 && (
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-primary text-primary-foreground shrink-0">{item.badge}</span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto pt-4 border-t border-border">
          {/* Settings / Profile Links */}
          <Link to="/team-portal/dashboard/shared/profile" className="flex items-center gap-3 p-2 rounded-xl bg-secondary border border-border mb-2 hover:bg-accent transition-colors">
            <div className="w-8 h-8 rounded-lg overflow-hidden border border-border shadow-inner">
              <img src={profilePicUrl} alt="" className="w-full h-full object-cover" />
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
      {/* 📱 MOBILE BOTTOM NAV                                                      */}
      {/* ========================================================================= */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-background/90 backdrop-blur-2xl border-t border-border px-1 py-1.5 flex items-center justify-around shadow-[0_-10px_35px_rgba(0,0,0,0.05)] select-none">
        {mobilePrimaryTabs.map((item, idx) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link key={idx} to={item.path} className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all duration-150 active:scale-90 relative ${isActive ? roleStyles.activeTab : 'text-muted-foreground'}`}>
              <div className="relative">
                <Icon className="w-5 h-5 transition-transform" />
                {Boolean(item.badge) && item.badge > 0 && <span className="absolute -top-1 -right-2 w-4 h-4 bg-primary text-primary-foreground rounded-full text-[9px] font-bold flex items-center justify-center">{item.badge}</span>}
              </div>
              <span className="text-[10px] font-medium tracking-tight mt-1 truncate max-w-[62px]">{item.label.split(' ')[0]}</span>
              {isActive && <span className={`w-1.5 h-1.5 rounded-full mt-0.5 ${roleStyles.tabIndicator}`} />}
            </Link>
          );
        })}
        {mobileSecondaryItems.length > 0 && (
          <button onClick={() => setMobileMoreOpen(true)} className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all duration-150 active:scale-90 ${mobileMoreOpen ? roleStyles.activeTab : 'text-muted-foreground'}`}>
            <MoreHorizontal className="w-5 h-5" />
            <span className="text-[10px] font-medium tracking-tight mt-1">More</span>
            {mobileMoreOpen && <span className={`w-1.5 h-1.5 rounded-full mt-0.5 ${roleStyles.tabIndicator}`} />}
          </button>
        )}
      </nav>

      {/* ========================================================================= */}
      {/* 📱 MOBILE "MORE" DRAWER                                                   */}
      {/* ========================================================================= */}
      {mobileMoreOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end animate-in fade-in duration-150">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={() => setMobileMoreOpen(false)} />
          <div className="relative z-50 w-full max-h-[85vh] overflow-y-auto bg-background/95 backdrop-blur-2xl border-t border-border rounded-t-3xl p-5 shadow-2xl animate-in slide-in-from-bottom duration-200 ease-out">
            <div className="w-12 h-1.5 bg-muted rounded-full mx-auto mb-4" />
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl overflow-hidden border border-border shadow-inner">
                  <img src={profilePicUrl} alt="" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">{currentUser?.name}</h3>
                  <p className="text-xs text-muted-foreground font-mono mt-0.5">{currentUser?.ecellId || currentUser?.email}</p>
                </div>
              </div>
              <button onClick={() => setMobileMoreOpen(false)} className="p-2 rounded-full bg-secondary text-muted-foreground">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1.5 mb-6">
              {mobileSecondaryItems.map((item, idx) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link key={idx} to={item.path} onClick={() => setMobileMoreOpen(false)} className={`flex items-center justify-between p-3 rounded-xl text-xs font-medium transition-all active:scale-[0.98] ${isActive ? roleStyles.activeLink : 'bg-secondary border border-border hover:bg-accent'}`}>
                    <div className="flex items-center gap-3"><Icon className="w-4 h-4 text-muted-foreground" /><span>{item.label}</span></div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </Link>
                );
              })}
              <Link to="/team-portal/dashboard/shared/profile" onClick={() => setMobileMoreOpen(false)} className="flex items-center justify-between p-3 rounded-xl text-xs font-medium transition-all active:scale-[0.98] bg-secondary border border-border hover:bg-accent">
                 <div className="flex items-center gap-3"><UserIcon className="w-4 h-4 text-muted-foreground" /><span>Profile Settings</span></div>
                 <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </Link>
            </div>
            <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 p-3.5 rounded-xl bg-destructive/10 text-destructive border border-destructive/20 text-xs font-semibold active:scale-[0.98]">
              <LogOut className="w-4 h-4" /> <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 🖥️ MAIN SCROLLABLE CONTENT                                                */}
      {/* ========================================================================= */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Desktop Header */}
        <header className="hidden md:flex items-center justify-between px-8 py-3.5 bg-background/60 backdrop-blur-md border-b border-border sticky top-0 z-30 select-none shadow-sm">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="uppercase tracking-widest text-[11px] font-semibold">Operations Desk</span>
            <span>/</span>
            <span className="text-foreground font-semibold">{currentViewTitle()}</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[11px] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> <span>Live System</span>
            </div>

            {/* Theme Switcher Dropdown */}
            <div className="relative">
              <button onClick={() => setThemeMenuOpen(!themeMenuOpen)} className="p-2 rounded-xl bg-secondary border border-border text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
                <Palette className="w-4 h-4" />
              </button>
              {themeMenuOpen && (
                <div className="absolute right-0 mt-2 w-40 bg-card border border-border rounded-xl shadow-xl overflow-hidden z-50">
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
                </div>
              )}
            </div>

            <Link to="/team-portal/dashboard/shared/notifications" className="relative p-2 rounded-xl bg-secondary border border-border text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-destructive text-destructive-foreground rounded-full text-[9px] font-bold flex items-center justify-center ring-2 ring-background">{unreadCount}</span>}
            </Link>

            <div className="h-4 w-px bg-border" />

            <div className="text-right">
              <span className="text-xs font-semibold block leading-tight">{currentUser?.name}</span>
              <span className="text-[10px] text-muted-foreground font-mono block leading-tight mt-0.5">{currentUser?.ecellId || currentUser?.role}</span>
            </div>
          </div>
        </header>

        {/* Scrollable Page Content Body */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 md:px-8 max-w-7xl w-full mx-auto pt-20 pb-24 md:pt-6 md:pb-8 custom-scrollbar">
          {children}
        </main>
      </div>
    </div>
  );
};
