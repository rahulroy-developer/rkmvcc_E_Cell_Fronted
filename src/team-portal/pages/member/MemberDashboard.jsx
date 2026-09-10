import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckSquare, Video, ArrowRight, ShieldCheck, Clock } from 'lucide-react';
import { PortalDashboardLayout } from '../../layouts/PortalDashboardLayout';
import { usePortalAuth } from '../../context/PortalAuthContext';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { StreakBadge } from '@/components/ui/streak-badge';
import { Skeleton } from '@/components/ui/skeleton';
import api from '../../services/api';

export const MemberDashboard = () => {
  const { memberUser, refreshMemberProfile } = usePortalAuth();
  const [tasks, setTasks] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    refreshMemberProfile?.();
    const fetchData = async () => {
      try {
        const [tasksRes, meetsRes] = await Promise.all([
          api.get('/member/tasks'),
          api.get('/member/meetings')
        ]);
        if (tasksRes.data?.success) setTasks(tasksRes.data.tasks || []);
        if (meetsRes.data?.success) setMeetings(meetsRes.data.meetings || []);
      } catch (err) {
        console.warn('Dashboard data fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const pendingTasks = tasks.filter((t) => t.status === 'pending');
  const submittedTasks = tasks.filter((t) => t.status === 'submitted');
  const approvedTasks = tasks.filter((t) => t.status === 'approved');

  return (
    <PortalDashboardLayout role="member">
      {loading ? (
        <div className="space-y-4 animate-in fade-in duration-200">
          {/* Welcome Banner Skeleton */}
          <div className="rounded-2xl border border-border p-4 sm:p-5 bg-card/60 shadow-sm">
            <div className="flex flex-row items-center justify-between gap-3">
              <div className="space-y-2 flex-1 min-w-0">
                <Skeleton className="h-4 w-36 rounded-full" />
                <Skeleton className="h-6 w-48 sm:w-72" />
                <Skeleton className="h-3.5 w-full max-w-md" />
              </div>
              <Skeleton className="h-20 w-24 sm:h-24 sm:w-28 rounded-2xl shrink-0" />
            </div>
          </div>

          {/* Metrics Skeleton Grid */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-3 sm:p-4 rounded-xl border border-border bg-card space-y-2">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-7 w-12" />
                <Skeleton className="h-2.5 w-20" />
              </div>
            ))}
          </div>

          {/* Cards Skeleton Showcase */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2].map((i) => (
              <div key={i} className="rounded-2xl border border-border bg-card p-5 space-y-4 shadow-sm">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-3.5 w-2/3" />
                </div>
                <Skeleton className="h-40 sm:h-48 w-full rounded-xl" />
                <div className="flex gap-2 pt-1">
                  <Skeleton className="h-8 w-24 rounded-lg" />
                  <Skeleton className="h-8 w-24 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-2.5 sm:space-y-4">
          {/* Welcome Card — Native Compact Mobile App Hero Widget */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-border/70 bg-gradient-to-br from-secondary/80 via-card/90 to-card p-3 sm:p-5 shadow-sm backdrop-blur-xl"
          >
            {/* Ambient lighting */}
            <div className="pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full bg-primary/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-10 -left-10 w-32 h-32 rounded-full bg-amber-500/5 blur-2xl" />

            <div className="relative z-10 space-y-1.5 sm:space-y-2">
              {/* Row 1: Greeting & Streak Pill */}
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0 pr-1">
                  <p className="text-[9.5px] sm:text-[10px] font-semibold text-muted-foreground uppercase tracking-widest leading-none">Workspace</p>
                  <h1 className="text-base sm:text-2xl font-black text-foreground tracking-tight leading-tight mt-0.5 truncate">
                    Welcome, {memberUser?.name || 'Member'}!
                  </h1>
                </div>

                <StreakBadge
                  size="capsule"
                  length={Number(memberUser?.streak?.count ?? memberUser?.streak ?? 1)}
                  frequency="daily"
                  subtitle="Streak"
                  className="shrink-0"
                />
              </div>

              {/* Row 2: Status Chips */}
              <div className="flex items-center justify-between gap-2 pt-0.5 border-t border-border/40">
                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9.5px] sm:text-[10px] font-semibold tracking-wide whitespace-nowrap shadow-sm">
                  <ShieldCheck className="w-3 h-3 shrink-0" />
                  <span>Verified</span>
                  <span className="text-emerald-400/40 font-mono">&bull;</span>
                  <span className="font-mono text-emerald-300 font-bold">{memberUser?.ecellId || 'Active'}</span>
                </div>

                <span className="text-[10px] sm:text-[10.5px] text-muted-foreground font-medium truncate">
                  {pendingTasks.length > 0 ? `${pendingTasks.length} task${pendingTasks.length > 1 ? 's' : '/'} in queue` : 'All tasks cleared'}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Quick Metrics Widgets — Compact iOS Squircle Cards */}
          <div className="grid grid-cols-3 gap-1.5 sm:gap-3">
            <motion.div whileHover={{ y: -3, scale: 1.02 }} whileTap={{ scale: 0.96 }} transition={{ duration: 0.15 }}>
              <Link
                to="/dashboard/member/tasks"
                className="group relative overflow-hidden rounded-2xl bg-gradient-to-b from-card to-secondary/40 border border-border/80 p-2 sm:p-4 flex flex-col justify-between shadow-sm active:scale-[0.96] transition-all hover:border-amber-500/40 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)] h-full"
              >
                <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/25 flex items-center justify-center shrink-0 shadow-sm">
                  <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <div className="mt-1.5 sm:mt-2">
                  <div className="text-lg sm:text-3xl font-black text-foreground tracking-tight leading-none">{pendingTasks.length}</div>
                  <p className="text-[10.5px] sm:text-xs font-bold text-foreground mt-1 leading-tight truncate">Pending</p>
                  <p className="text-[9px] sm:text-[10px] text-muted-foreground font-medium leading-tight mt-0.5 truncate">To submit</p>
                </div>
              </Link>
            </motion.div>

            <motion.div whileHover={{ y: -3, scale: 1.02 }} whileTap={{ scale: 0.96 }} transition={{ duration: 0.15 }}>
              <Link
                to="/dashboard/member/tasks"
                className="group relative overflow-hidden rounded-2xl bg-gradient-to-b from-card to-secondary/40 border border-border/80 p-2 sm:p-4 flex flex-col justify-between shadow-sm active:scale-[0.96] transition-all hover:border-emerald-500/40 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)] h-full"
              >
                <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 flex items-center justify-center shrink-0 shadow-sm">
                  <CheckSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <div className="mt-1.5 sm:mt-2">
                  <div className="text-lg sm:text-3xl font-black text-foreground tracking-tight leading-none">{approvedTasks.length}</div>
                  <p className="text-[10.5px] sm:text-xs font-bold text-foreground mt-1 leading-tight truncate">Completed</p>
                  <p className="text-[9px] sm:text-[10px] text-muted-foreground font-medium leading-tight mt-0.5 truncate">Verified</p>
                </div>
              </Link>
            </motion.div>

            <motion.div whileHover={{ y: -3, scale: 1.02 }} whileTap={{ scale: 0.96 }} transition={{ duration: 0.15 }}>
              <Link
                to="/dashboard/member/meetings"
                className="group relative overflow-hidden rounded-2xl bg-gradient-to-b from-card to-secondary/40 border border-border/80 p-2 sm:p-4 flex flex-col justify-between shadow-sm active:scale-[0.96] transition-all hover:border-blue-500/40 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)] h-full"
              >
                <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-blue-500/15 text-blue-400 border border-blue-500/25 flex items-center justify-center shrink-0 shadow-sm">
                  <Video className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <div className="mt-1.5 sm:mt-2">
                  <div className="text-lg sm:text-3xl font-black text-foreground tracking-tight leading-none">{meetings.length}</div>
                  <p className="text-[10.5px] sm:text-xs font-bold text-foreground mt-1 leading-tight truncate">Meetings</p>
                  <p className="text-[9px] sm:text-[10px] text-muted-foreground font-medium leading-tight mt-0.5 truncate">Sessions</p>
                </div>
              </Link>
            </motion.div>
          </div>

          {/* Recent Deliverables / Action Items */}
          <div className="rounded-2xl sm:rounded-3xl border border-border/80 bg-card/85 p-3 sm:p-5 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between pb-1 border-b border-border/50">
              <div className="flex items-center gap-1.5">
                <div className="w-6 h-6 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <CheckSquare className="w-3.5 h-3.5" />
                </div>
                <h2 className="text-xs sm:text-sm font-bold text-foreground leading-tight">Assigned Deliverables</h2>
              </div>
              <Link
                to="/dashboard/member/tasks"
                className="text-xs text-primary hover:underline font-semibold inline-flex items-center gap-1 active:scale-95 transition-transform"
              >
                <span>View all</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {tasks.length === 0 ? (
              <div className="py-4 text-center space-y-0.5">
                <p className="text-xs font-semibold text-foreground">No pending deliverables</p>
                <p className="text-[10.5px] text-muted-foreground">You are completely up to date.</p>
              </div>
            ) : (
              <div className="space-y-1.5">
                {tasks.slice(0, 2).map((task) => {
                  const isOverdue = new Date(task.dueDate) < new Date() && task.status === 'pending';
                  return (
                    <Link
                      key={task._id}
                      to="/dashboard/member/tasks"
                      className="group p-2.5 rounded-xl bg-secondary/50 hover:bg-secondary/80 border border-border/60 hover:border-border transition-all flex items-center justify-between gap-2.5 active:scale-[0.98]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-bold text-foreground truncate">{task.title}</p>
                          <span
                            className={`px-1.5 py-0.2 rounded-full text-[9px] font-bold uppercase tracking-wider shrink-0 ${
                              task.status === 'approved'
                                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                                : task.status === 'submitted'
                                ? 'bg-blue-500/15 text-blue-400 border border-blue-500/25'
                                : 'bg-amber-500/15 text-amber-400 border border-amber-500/25'
                            }`}
                          >
                            {task.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 mt-0.5 text-[10px]">
                          <Clock className={`w-3 h-3 shrink-0 ${isOverdue ? 'text-destructive' : 'text-muted-foreground'}`} />
                          <span className={isOverdue ? 'text-destructive font-medium' : 'text-muted-foreground'}>
                            Due {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 transition-all shrink-0" />
                    </Link>
                  );
                })}
              </div>
            )}

            <Link to="/dashboard/member/tasks" className="block w-full pt-0.5">
              <button
                type="button"
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-secondary hover:bg-accent border border-border text-foreground text-xs font-semibold active:scale-[0.98] transition-all min-h-[36px] shadow-sm"
              >
                <CheckSquare className="w-3.5 h-3.5 text-primary" />
                <span>Open Deliverables Desk</span>
              </button>
            </Link>
          </div>
        </div>
    )}
    </PortalDashboardLayout>
  );
};
