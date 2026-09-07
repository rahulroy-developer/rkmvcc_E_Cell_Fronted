import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckSquare, Video, IdCard, ArrowRight, ShieldCheck, Clock, Sparkles } from 'lucide-react';
import { PortalDashboardLayout } from '../../layouts/PortalDashboardLayout';
import { usePortalAuth } from '../../context/PortalAuthContext';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import api from '../../services/api';

export const MemberDashboard = () => {
  const { memberUser } = usePortalAuth();
  const [tasks, setTasks] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
      <div className="space-y-6">
        {/* Welcome Glass Banner */}
        <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-slate-900/60 via-slate-900/40 to-emerald-950/20 border border-white/[0.08] backdrop-blur-2xl shadow-xl shadow-black/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
          <div className="relative z-10 max-w-2xl">
            <Badge variant="success" className="mb-3">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Verified Member &bull; ID: {memberUser?.ecellId || 'Active'}</span>
            </Badge>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground tracking-tight leading-tight">
              Welcome back, {memberUser?.name || 'Fellow Engineer'}
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed font-normal">
              Track deliverables, inspect assigned tasks, join scheduled video conferences, and access your verified digital credential.
            </p>
          </div>
        </div>

        {/* Minimalist Glass Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
          <Card className="hover:border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2 p-4 sm:p-5">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Pending Tasks
              </span>
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Clock className="w-4 h-4" />
              </div>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 pt-0">
              <div className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
                {pendingTasks.length}
              </div>
              <p className="text-[11px] text-muted-foreground mt-1">Awaiting your deliverable</p>
            </CardContent>
          </Card>

          <Card className="hover:border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2 p-4 sm:p-5">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Completed
              </span>
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <CheckSquare className="w-4 h-4" />
              </div>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 pt-0">
              <div className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
                {approvedTasks.length}
              </div>
              <p className="text-[11px] text-muted-foreground mt-1">Verified by squad admin</p>
            </CardContent>
          </Card>

          <Card className="hover:border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2 p-4 sm:p-5">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Scheduled Meets
              </span>
              <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
                <Video className="w-4 h-4" />
              </div>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 pt-0">
              <div className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
                {meetings.length}
              </div>
              <p className="text-[11px] text-muted-foreground mt-1">Google Meet sessions</p>
            </CardContent>
          </Card>
        </div>

        {/* Action Highlights Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Quick Tasks */}
          <Card className="flex flex-col justify-between">
            <CardHeader className="p-5 sm:p-6 pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
                  <CheckSquare className="w-4 h-4 text-emerald-400" />
                  <span>Recent Action Items</span>
                </CardTitle>
                <Link
                  to="/team-portal/dashboard/member/tasks"
                  className="text-xs text-blue-400 hover:text-blue-300 font-medium inline-flex items-center gap-1 transition-colors"
                >
                  <span>View desk</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </CardHeader>

            <CardContent className="p-5 sm:p-6 pt-0 flex-1 flex flex-col justify-between">
              {tasks.length === 0 ? (
                <div className="py-8 text-center text-xs text-muted-foreground">
                  No deliverables currently assigned. All caught up!
                </div>
              ) : (
                <div className="space-y-2 mb-4">
                  {tasks.slice(0, 3).map((task) => (
                    <div
                      key={task._id}
                      className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.05] hover:border-border transition-colors flex items-center justify-between"
                    >
                      <div className="min-w-0 pr-3">
                        <p className="text-xs font-semibold text-foreground truncate">
                          {task.title}
                        </p>
                        <p className="text-[10px] text-muted-foreground font-mono mt-0.5">
                          Due {new Date(task.dueDate).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge
                        variant={
                          task.status === 'approved'
                            ? 'success'
                            : task.status === 'submitted'
                            ? 'blue'
                            : 'warning'
                        }
                      >
                        {task.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}

              <Link to="/team-portal/dashboard/member/tasks" className="block w-full">
                <Button variant="secondary" className="w-full text-xs">
                  Go to Deliverables Desk
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Digital ID Card Teaser */}
          <Card className="flex flex-col justify-between">
            <CardHeader className="p-5 sm:p-6 pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
                  <IdCard className="w-4 h-4 text-blue-400" />
                  <span>Digital Identity Card</span>
                </CardTitle>
                <Badge variant="success">Authenticated</Badge>
              </div>
            </CardHeader>

            <CardContent className="p-5 sm:p-6 pt-0 flex-1 flex flex-col justify-between">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-950/80 to-slate-900/60 border border-white/[0.06] text-center space-y-2 mb-4 shadow-inner">
                <p className="text-xs font-semibold text-foreground">Interactive 3D Credential</p>
                <p className="text-[11px] text-muted-foreground leading-relaxed max-w-sm mx-auto">
                  Your identity credential contains dynamic authenticity verification, squad role, and a cryptographic QR code.
                </p>
              </div>

              <Link to="/team-portal/dashboard/member/id-card" className="block w-full">
                <Button variant="glass" className="w-full text-xs font-semibold">
                  Open Interactive ID Card & QR
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </PortalDashboardLayout>
  );
};
