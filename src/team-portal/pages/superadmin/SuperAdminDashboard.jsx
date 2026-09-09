import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, FolderKanban, UserCheck, ShieldAlert, Vote, Users, ArrowRight, Sparkles } from 'lucide-react';
import { PortalDashboardLayout } from '../../layouts/PortalDashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

export const SuperAdminDashboard = () => {
  const adminSections = [
    {
      title: 'Team Architecture & Builder',
      tag: 'Governance Rule >= 1 Admin',
      desc: 'Create official teams, assign squad leads, and enforce database-level leadership quorum rules.',
      link: '/dashboard/superadmin/teams',
      accentColor: 'border-blue-500/20 text-blue-400 bg-blue-500/10',
      icon: FolderKanban
    },
    {
      title: 'Role Elevation & Promotions',
      tag: 'IAM Access Control',
      desc: 'Elevate verified Normal Members to Squad Admin rank or reassign administrative responsibilities.',
      link: '/dashboard/superadmin/roles',
      accentColor: 'border-emerald-500/20 text-emerald-400 bg-emerald-500/10',
      icon: UserCheck
    },
    {
      title: 'System Audit Logs',
      tag: 'Immutable Ledger',
      desc: 'View comprehensive tamper-evident records of all administrative actions, consensus votes, and logins.',
      link: '/dashboard/superadmin/audit-logs',
      accentColor: 'border-purple-500/20 text-purple-400 bg-purple-500/10',
      icon: ShieldAlert
    },
    {
      title: '3-Admin Consensus Quorum',
      tag: 'Multi-Sig Decision Desk',
      desc: 'Participate as a designated voting administrator on member removal, reactivations, and notice releases.',
      link: '/dashboard/admin/approvals',
      accentColor: 'border-amber-500/20 text-amber-400 bg-amber-500/10',
      icon: Vote
    }
  ];

  return (
    <PortalDashboardLayout role="superadmin">
      <div className="space-y-6">
        {/* Header Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-white/[0.06]">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                Super Admin Terminal
              </h1>
              <Badge variant="purple">Executive Access</Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-1 font-normal">
              Top-tier operational governance, team architecture, consensus protocols, and immutable security audit logs.
            </p>
          </div>
        </div>

        {/* Console Sections Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {adminSections.map((s, idx) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -3, scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                className="h-full"
              >
                <Link
                  to={s.link}
                  className="group block h-full"
                >
                  <Card className="hover:border-border h-full flex flex-col justify-between">
                    <CardHeader className="p-5 sm:p-6 pb-3">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className={`p-2.5 rounded-xl border ${s.accentColor} shadow-inner`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] font-mono uppercase text-muted-foreground font-semibold tracking-wider">
                          {s.tag}
                        </span>
                      </div>
                      <CardTitle className="text-sm sm:text-base group-hover:text-foreground transition-colors">
                        {s.title}
                      </CardTitle>
                    </CardHeader>

                    <CardContent className="p-5 sm:p-6 pt-0">
                      <p className="text-xs text-muted-foreground leading-relaxed font-normal mb-5">
                        {s.desc}
                      </p>

                      <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs text-muted-foreground group-hover:text-purple-300 transition-colors">
                        <span className="font-semibold">Enter Console</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-150" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </PortalDashboardLayout>
  );
};
