import React, { useState, useEffect } from 'react';
import { Video, Calendar, Clock, ExternalLink, Users } from 'lucide-react';
import { PortalDashboardLayout } from '../../layouts/PortalDashboardLayout';
import { Skeleton } from '@/components/ui/skeleton';
import api from '../../services/api';

export const MemberMeetings = () => {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMeetings = async () => {
      try {
        const res = await api.get('/member/meetings');
        if (res.data?.success) {
          setMeetings(res.data.meetings || []);
        }
      } catch (err) {
        console.error('Failed to load meetings:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMeetings();
  }, []);

  return (
    <PortalDashboardLayout role="member">
      <div className="space-y-3 sm:space-y-5">
        {/* Removed Heading */}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="rounded-3xl bg-card border border-border p-4 sm:p-5 shadow-sm space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-5 w-3/4 rounded-md" />
                      <Skeleton className="h-3 w-1/2 rounded-md" />
                    </div>
                    <Skeleton className="h-5 w-16 rounded-full shrink-0" />
                  </div>
                  <div className="flex gap-2">
                    <Skeleton className="h-6 w-24 rounded-xl" />
                    <Skeleton className="h-6 w-28 rounded-xl" />
                  </div>
                </div>
                <div className="pt-3 border-t border-border/60">
                  <Skeleton className="h-11 w-full rounded-2xl" />
                </div>
              </div>
            ))}
          </div>
        ) : meetings.length === 0 ? (
          <div className="p-8 sm:p-12 rounded-3xl bg-card/60 border border-border/80 text-center space-y-2 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-secondary border border-border/70 flex items-center justify-center mx-auto text-muted-foreground shadow-sm">
              <Video className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-foreground">No Upcoming Sessions</h3>
            <p className="text-xs text-muted-foreground max-w-xs mx-auto">
              You are all caught up. Any newly scheduled team meetings or Google Meets will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
            {meetings.map((m) => {
              const date = new Date(m.dateTime);
              const isToday = new Date().toDateString() === date.toDateString();
              const formattedDate = date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
              const formattedTime = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

              return (
                <div
                  key={m._id}
                  className="rounded-3xl bg-gradient-to-b from-card to-card/90 border border-border/80 p-4 sm:p-5 shadow-sm space-y-4 hover:border-border transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    {/* Top Row: Title & Upcoming Tag */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-bold text-foreground leading-snug tracking-tight">
                          {m.title}
                        </h3>
                        <p className="text-xs text-muted-foreground mt-1 leading-relaxed line-clamp-2">
                          {m.description || 'General sync and project updates.'}
                        </p>
                      </div>

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0 shadow-sm ${
                          isToday
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 animate-pulse'
                            : 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                        }`}
                      >
                        {isToday ? 'Today' : 'Upcoming'}
                      </span>
                    </div>

                    {/* Metadata chips */}
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-secondary/80 border border-border/60 text-xs font-medium text-foreground shadow-sm">
                        <Calendar className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span>{formattedDate}</span>
                      </div>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-secondary/80 border border-border/60 text-xs font-mono text-muted-foreground shadow-sm">
                        <Clock className="w-3.5 h-3.5 text-primary/80 shrink-0" />
                        <span>{formattedTime} &bull; {m.durationMinutes || 60}m</span>
                      </div>
                    </div>
                  </div>

                  {/* Join Action CTA */}
                  <div className="pt-3 border-t border-border/60">
                    <a
                      href={m.meetLink}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold transition-all shadow-md shadow-blue-500/20 active:scale-[0.98] min-h-[44px]"
                    >
                      <Video className="w-4 h-4" />
                      <span>Join Google Meet</span>
                      <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </PortalDashboardLayout>
  );
};
