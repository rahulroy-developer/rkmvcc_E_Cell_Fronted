import React, { useState, useEffect } from 'react';
import { Video, Calendar, Clock, ExternalLink, Users } from 'lucide-react';
import { PortalDashboardLayout } from '../../layouts/PortalDashboardLayout';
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
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2">
            <Video className="w-6 h-6 text-blue-400" />
            <span>Team Sessions & Google Meets</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Access live team discussions and official Google Calendar meeting links.
          </p>
        </div>

        {loading ? (
          <div className="text-center py-16 text-xs text-muted-foreground">Loading scheduled sessions...</div>
        ) : meetings.length === 0 ? (
          <div className="p-8 rounded-xl bg-card border border-border text-center text-xs text-muted-foreground">
            No meetings scheduled at this time.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {meetings.map((m) => {
              const date = new Date(m.dateTime);
              return (
                <div key={m._id} className="p-5 rounded-xl bg-card border border-border flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-foreground mb-1">{m.title}</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed mb-4">
                      {m.description || 'No agenda specified.'}
                    </p>

                    <div className="space-y-1.5 text-xs text-foreground">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="w-3.5 h-3.5 text-blue-400" />
                        <span>{date.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Clock className="w-3.5 h-3.5 text-amber-400" />
                        <span>{date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({m.durationMinutes} mins)</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-border flex items-center justify-between">
                    <span className="text-[11px] text-muted-foreground">Google Meet</span>
                    <a
                      href={m.meetLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-foreground text-xs font-semibold transition-colors shadow-md shadow-blue-600/20"
                    >
                      <span>Join Meeting</span>
                      <ExternalLink className="w-3.5 h-3.5" />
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
