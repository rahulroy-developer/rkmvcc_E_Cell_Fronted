import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, ChevronLeft } from 'lucide-react';

export const PortalAuthLayout = ({ children, title, subtitle, role = 'member', showBack = true, maxWidth = 'max-w-md sm:max-w-lg' }) => {
  const roleBadge = {
    member: { label: 'Normal Member Access', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25' },
    admin: { label: 'Admin Command Desk', color: 'bg-blue-500/10 text-blue-400 border-blue-500/25' },
    superadmin: { label: 'Super Admin Terminal', color: 'bg-purple-500/10 text-purple-400 border-purple-500/25' }
  }[role] || { label: 'Team Portal', color: 'bg-white/[0.06] text-foreground border-border' };

  return (
    <div className="portal-root min-h-screen w-full flex flex-col justify-between selection:bg-primary/20 selection:text-foreground antialiased relative overflow-x-hidden overflow-y-auto">
      {/* Ambient glass light effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden select-none">
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.06, 0.12, 0.06] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-blue-600 rounded-full blur-[120px]"
        />
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.04, 0.09, 0.04] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute bottom-0 right-0 w-[450px] h-[300px] bg-indigo-600 rounded-full blur-[100px]"
        />
        
        {/* Background Watermark Logo */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
          <img
            src="/Logo-removebg-preview.png"
            alt="Watermark"
            className="w-[80vw] max-w-[620px] object-contain opacity-[0.065] dark:opacity-[0.055] pointer-events-none transition-opacity duration-300"
          />
        </div>
      </div>

      {/* Glass Top Header */}
      <header className="relative z-10 w-full px-4 sm:px-6 py-2 sm:py-2.5 max-w-5xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Link to="/" className="flex items-center gap-2.5 group">
            <img
              src="/Logo-removebg-preview.png"
              alt="ECell RKMVCC"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl border border-border object-contain p-0.5 shadow-lg shadow-black/40 group-hover:border-border transition-all duration-150"
            />
            <div>
              <span className="text-[11px] sm:text-xs uppercase tracking-[0.2em] font-extrabold text-foreground block leading-tight">
                RKMVCC E-CELL
              </span>
              <span className="text-[9px] text-muted-foreground font-medium leading-tight">Internal Portal</span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          {showBack && (
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-border text-foreground hover:text-foreground text-xs font-medium transition-all duration-150 active:scale-95"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Gateway</span>
            </Link>
          )}

          <div className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full border text-[10px] sm:text-[11px] font-semibold tracking-wider flex items-center gap-1.5 backdrop-blur-md ${roleBadge.color}`}>
            <Lock className="w-3 h-3" />
            <span>{roleBadge.label}</span>
          </div>
        </div>
      </header>

      {/* Main Glass Surface Box */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-2 sm:p-4 py-2 sm:py-3 w-full my-auto">
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className={`w-full ${maxWidth} bg-card backdrop-blur-2xl border border-border rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-2xl shadow-black/50 ring-1 ring-white/[0.05] inset-shadow-white/5`}
        >
          <div className="text-center mb-3 sm:mb-4">
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-foreground">{title}</h1>
            {subtitle && <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">{subtitle}</p>}
          </div>

          {children}
        </motion.div>
      </main>

      {/* Minimalist Footer */}
      <footer className="relative z-10 py-2 text-center text-[10px] text-muted-foreground border-t border-white/[0.06] px-4">
        <p>Restricted Internal Access &bull; Ramakrishna Mission Vivekananda Centenary College, Rahara</p>
      </footer>
    </div>
  );
};
