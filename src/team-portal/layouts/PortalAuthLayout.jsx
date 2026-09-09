import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, Sparkles, ChevronLeft } from 'lucide-react';

export const PortalAuthLayout = ({ children, title, subtitle, role = 'member', showBack = true }) => {
  const roleBadge = {
    member: { label: 'Normal Member Access', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25' },
    admin: { label: 'Admin Command Desk', color: 'bg-blue-500/10 text-blue-400 border-blue-500/25' },
    superadmin: { label: 'Super Admin Terminal', color: 'bg-purple-500/10 text-purple-400 border-purple-500/25' }
  }[role] || { label: 'Team Portal', color: 'bg-white/[0.06] text-foreground border-border' };

  return (
    <div className="portal-root h-screen w-full flex flex-col justify-between selection:bg-primary/20 selection:text-foreground antialiased overflow-hidden">
      {/* Ambient glass light effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden select-none">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-blue-600/[0.07] rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[450px] h-[300px] bg-indigo-600/[0.05] rounded-full blur-[100px]" />
        
        {/* Background Watermark Logo */}
        <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] dark:opacity-[0.02]">
          <img src="/logo.jpg" alt="Watermark" className="w-[80vw] max-w-[600px] object-contain pointer-events-none grayscale" />
        </div>
      </div>

      {/* Glass Top Header */}
      <header className="relative z-10 w-full px-5 py-4 sm:py-5 max-w-5xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/team-portal" className="flex items-center gap-3 group">
            <img
              src="/logo.jpg"
              alt="RKMVCC E-Cell"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-border object-cover shadow-lg shadow-black/40 group-hover:border-border transition-all duration-150"
            />
            <div>
              <span className="text-xs uppercase tracking-[0.2em] font-extrabold text-foreground block leading-tight">
                RKMVCC E-CELL
              </span>
              <span className="text-[10px] text-muted-foreground font-medium leading-tight">Internal Portal</span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          {showBack && (
            <Link
              to="/team-portal"
              className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-border text-foreground hover:text-foreground text-xs font-medium transition-all duration-150 active:scale-95"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Gateway</span>
            </Link>
          )}

          <div className={`px-2.5 py-1 rounded-full border text-[11px] font-semibold tracking-wider flex items-center gap-1.5 backdrop-blur-md ${roleBadge.color}`}>
            <Lock className="w-3 h-3" />
            <span>{roleBadge.label}</span>
          </div>
        </div>
      </header>

      {/* Main Glass Surface Box */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-6 py-8">
        <div className="w-full max-w-md sm:max-w-lg bg-card backdrop-blur-2xl border border-border rounded-3xl p-6 sm:p-8 shadow-2xl shadow-black/50 ring-1 ring-white/[0.05] inset-shadow-white/5">
          <div className="text-center mb-6">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">{title}</h1>
            {subtitle && <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{subtitle}</p>}
          </div>

          {children}
        </div>
      </main>

      {/* Minimalist Footer */}
      <footer className="relative z-10 py-5 text-center text-[11px] text-muted-foreground border-t border-white/[0.06] px-4">
        <p>Restricted Internal Access &bull; Ramakrishna Mission Vivekananda Centenary College, Rahara</p>
      </footer>
    </div>
  );
};
