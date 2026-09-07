import React, { useState, useEffect } from 'react';
import { Video, Plus, Calendar, Clock, ExternalLink, Users, X, CheckCircle2 } from 'lucide-react';
import { PortalDashboardLayout } from '../../layouts/PortalDashboardLayout';
import api from '../../services/api';

export const AdminMeetings = () => {
  const [meetings, setMeetings] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Schedule Modal State
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dateTime, setDateTime] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [attendees, setAttendees] = useState([]);
  const [scheduling, setScheduling] = useState(false);
  const [feedback, setFeedback] = useState('');

  const fetchData = async () => {
    try {
      const [meetsRes, membersRes] = await Promise.all([
        api.get('/member/meetings'),
        api.get('/admin/members?status=active&limit=100')
      ]);
      if (meetsRes.data?.success) setMeetings(meetsRes.data.meetings || []);
      if (membersRes.data?.success) setMembers(membersRes.data.members || []);
    } catch (err) {
      console.error('Failed to load meeting data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleScheduleMeeting = async (e) => {
    e.preventDefault();
    setScheduling(true);
    setFeedback('');

    try {
      const res = await api.post('/admin/meetings', {
        title,
        description,
        dateTime,
        durationMinutes: Number(durationMinutes),
        attendees
      });

      if (res.data?.success) {
        setFeedback('Meeting scheduled! Google Meet link generated and dispatched to attendees.');
        setTitle('');
        setDescription('');
        setDateTime('');
        setAttendees([]);
        await fetchData();
        setTimeout(() => {
          setShowModal(false);
          setFeedback('');
        }, 1500);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to schedule meeting.');
    } finally {
      setScheduling(false);
    }
  };

  return (
    <PortalDashboardLayout role="admin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2">
              <Video className="w-6 h-6 text-blue-400" />
              <span>Google Meet & Calendar Scheduler</span>
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Create video meetings powered by Google Calendar with automatic Google Meet link generation.
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-foreground text-xs font-semibold transition-colors shadow-lg shadow-blue-600/20 self-start"
          >
            <Plus className="w-4 h-4" />
            <span>Schedule Session</span>
          </button>
        </div>

        {/* Meetings Grid */}
        {loading ? (
          <div className="text-center py-16 text-xs text-muted-foreground">Loading meeting schedule...</div>
        ) : meetings.length === 0 ? (
          <div className="p-8 rounded-xl bg-card border border-border text-center text-xs text-muted-foreground">
            No active meetings scheduled. Click "Schedule Session" to generate a Google Meet.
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
                      {m.description || 'No detailed agenda.'}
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
                    <span className="text-[10px] font-mono text-muted-foreground truncate max-w-[180px]">{m.meetLink}</span>
                    <a
                      href={m.meetLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-foreground text-xs font-semibold transition-colors"
                    >
                      <span>Join Meet</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Schedule Meeting Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-card border border-border rounded-2xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
              <button
                onClick={() => setShowModal(false)}
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-base font-bold text-foreground mb-1">Schedule Team Session</h2>
              <p className="text-xs text-muted-foreground mb-4">Creates a real Google Meet room with calendar reminders.</p>

              {feedback && (
                <div className="mb-4 p-3 rounded-lg bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{feedback}</span>
                </div>
              )}

              <form onSubmit={handleScheduleMeeting} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-foreground mb-1">Meeting Title *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Weekly All-Hands & Sprint Review"
                    className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-foreground mb-1">Agenda & Notes</label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Brief bullet points of topics to cover..."
                    className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground placeholder-slate-500 focus:outline-none focus:border-blue-500 resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-foreground mb-1">Date & Time *</label>
                    <input
                      type="datetime-local"
                      required
                      value={dateTime}
                      onChange={(e) => setDateTime(e.target.value)}
                      className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-foreground mb-1">Duration (Minutes)</label>
                    <select
                      value={durationMinutes}
                      onChange={(e) => setDurationMinutes(e.target.value)}
                      className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:border-blue-500"
                    >
                      <option value="30">30 Minutes</option>
                      <option value="45">45 Minutes</option>
                      <option value="60">1 Hour</option>
                      <option value="90">1.5 Hours</option>
                      <option value="120">2 Hours</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-foreground mb-1">
                    Select Attendees ({attendees.length} selected - Leave empty to invite all)
                  </label>
                  <div className="max-h-36 overflow-y-auto p-2 rounded-lg bg-background border border-border space-y-1">
                    {members.map((m) => {
                      const isChecked = attendees.includes(m._id);
                      return (
                        <label
                          key={m._id}
                          className="flex items-center gap-2 p-1.5 rounded hover:bg-card cursor-pointer text-foreground"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setAttendees([...attendees, m._id]);
                              } else {
                                setAttendees(attendees.filter((id) => id !== m._id));
                              }
                            }}
                            className="rounded bg-secondary border-border text-blue-600 focus:ring-0"
                          />
                          <span className="font-semibold text-foreground">{m.name}</span>
                          <span className="text-muted-foreground font-mono text-[10px]">({m.email})</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 rounded-lg text-muted-foreground hover:text-foreground font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={scheduling}
                    className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-foreground font-semibold shadow-md shadow-blue-600/20"
                  >
                    {scheduling ? 'Generating Meet...' : 'Generate Google Meet'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </PortalDashboardLayout>
  );
};
