import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, UserCheck, CheckSquare, Vote, ArrowRight, Shield, Video, Sparkles } from 'lucide-react';
import { PortalDashboardLayout } from '../../layouts/PortalDashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import api from '../../services/api';
import { BentoCardGrid, ParticleCard, GlobalSpotlight } from '../../../components/animations/MagicBento';

export const AdminDashboard = () => {
  const gridRef = React.useRef(null);
  const [metrics, setMetrics] = useState({
    totalMembers: 0,
    pendingVerification: 0,
    activeTasks: 0,
    pendingApprovals: 0,
    publishedNotices: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const res = await api.get('/admin/overview');
        if (res.data?.success) {
          setMetrics(res.data.metrics);
        }
      } catch (err) {
        console.error('Failed to load admin metrics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMetrics();
  }, []);

  const metricCards = [
    {
      title: 'Pending Verifications',
      value: metrics.pendingVerification,
      sub: 'Applications awaiting review',
      link: '/dashboard/admin/members?status=pending_verification',
      badgeColor: 'warning',
      accentColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
      icon: UserCheck
    },
    {
      title: 'Active Tasks',
      value: metrics.activeTasks,
      sub: 'Deliverables in progress',
      link: '/dashboard/admin/tasks',
      badgeColor: 'blue',
      accentColor: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
      icon: CheckSquare
    },
    {
      title: 'Pending Approvals',
      value: metrics.pendingApprovals,
      sub: 'Requires 3-admin consensus',
      link: '/dashboard/admin/approvals',
      badgeColor: 'purple',
      accentColor: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
      icon: Vote
    },
    {
      title: 'Active Members',
      value: metrics.totalMembers,
      sub: 'Verified roster members',
      link: '/dashboard/admin/members',
      badgeColor: 'success',
      accentColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      icon: Users
    }
  ];

  return (
    <PortalDashboardLayout role="admin">
      <BentoCardGrid gridRef={gridRef} className="space-y-6">
        <GlobalSpotlight gridRef={gridRef} />
        {/* Header Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-white/[0.06]">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                Admin Command Desk
              </h1>
              <Badge variant="blue">Squad Operations</Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-1 font-normal">
              Real-time squad oversight, multi-sig consensus approvals, task tracking, and applicant verification.
            </p>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {metricCards.map((c, i) => {
            const Icon = c.icon;
            return (
              <ParticleCard
                key={i}
                className="h-full"
                glowColor={
                  c.badgeColor === 'warning' ? '251, 191, 36' :
                  c.badgeColor === 'blue' ? '59, 130, 246' :
                  c.badgeColor === 'purple' ? '168, 85, 247' :
                  '16, 185, 129'
                }
              >
                <Link
                  to={c.link}
                  className="group block h-full"
                >
                  <Card className="hover:border-border h-full flex flex-col justify-between">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 p-4 sm:p-5">
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        {c.title}
                      </span>
                      <div className={`p-2 rounded-xl border ${c.accentColor}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                    </CardHeader>

                    <CardContent className="p-4 sm:p-5 pt-0">
                      <div className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight group-hover:text-foreground transition-colors">
                        {c.value}
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-1">{c.sub}</p>

                      <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs text-muted-foreground group-hover:text-foreground transition-colors">
                        <span className="font-medium">Open Desk</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-150" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </ParticleCard>
            );
          })}
        </div>

        {/* Operational Desks Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          <ParticleCard className="h-full" glowColor="168, 85, 247">
            <Card className="hover:border-border h-full flex flex-col justify-between">
              <CardHeader className="p-5 sm:p-6 pb-3">
                <div className="p-2 w-fit rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 mb-2">
                  <Vote className="w-4 h-4" />
                </div>
                <CardTitle className="text-sm sm:text-base">3-Admin Consensus</CardTitle>
              </CardHeader>
              <CardContent className="p-5 sm:p-6 pt-0 flex flex-col justify-between flex-1">
                <p className="text-xs text-muted-foreground leading-relaxed mb-4">
                  Global notices and member status mutations strictly require 3 distinct admin approvals before auto-execution.
                </p>
                <Link
                  to="/dashboard/admin/approvals"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-400 hover:text-purple-300 transition-colors"
                >
                  <span>Go to Approvals</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </CardContent>
            </Card>
          </ParticleCard>

          <ParticleCard className="h-full" glowColor="16, 185, 129">
            <Card className="hover:border-border h-full flex flex-col justify-between">
              <CardHeader className="p-5 sm:p-6 pb-3">
                <div className="p-2 w-fit rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-2">
                  <UserCheck className="w-4 h-4" />
                </div>
                <CardTitle className="text-sm sm:text-base">Member Verification</CardTitle>
              </CardHeader>
              <CardContent className="p-5 sm:p-6 pt-0 flex flex-col justify-between flex-1">
                <p className="text-xs text-muted-foreground leading-relaxed mb-4">
                  Inspect applicant responses to &quot;Why join us?&quot; and issue cryptographically authenticated E-Cell IDs.
                </p>
                <Link
                  to="/dashboard/admin/members"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  <span>Review Applicants</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </CardContent>
            </Card>
          </ParticleCard>

          <ParticleCard className="h-full" glowColor="59, 130, 246">
            <Card className="hover:border-border h-full flex flex-col justify-between">
              <CardHeader className="p-5 sm:p-6 pb-3">
                <div className="p-2 w-fit rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 mb-2">
                  <Video className="w-4 h-4" />
                </div>
                <CardTitle className="text-sm sm:text-base">Meet Scheduling</CardTitle>
              </CardHeader>
              <CardContent className="p-5 sm:p-6 pt-0 flex flex-col justify-between flex-1">
                <p className="text-xs text-muted-foreground leading-relaxed mb-4">
                  Create squad meetings synchronized with Google Calendar and automatically provision real Google Meet rooms.
                </p>
                <Link
                  to="/dashboard/admin/meetings"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors"
                >
                  <span>Schedule Session</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </CardContent>
            </Card>
          </ParticleCard>
        </div>
      </BentoCardGrid>
    </PortalDashboardLayout>
  );
};
