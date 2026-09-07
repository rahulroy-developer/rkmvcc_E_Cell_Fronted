import React, { useState, useEffect } from 'react';
import { FileText, Plus, Upload, Download, CheckCircle2, AlertCircle, X, ShieldAlert } from 'lucide-react';
import { PortalDashboardLayout } from '../../layouts/PortalDashboardLayout';
import api from '../../services/api';

export const AdminNotices = () => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  // Draft Notice Modal State
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [attachment, setAttachment] = useState(null);
  const [drafting, setDrafting] = useState(false);
  const [feedback, setFeedback] = useState('');

  const fetchNotices = async () => {
    try {
      const res = await api.get('/admin/notices');
      if (res.data?.success) {
        setNotices(res.data.notices || []);
      }
    } catch (err) {
      console.error('Failed to load notices:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  const handleDraftNotice = async (e) => {
    e.preventDefault();
    setDrafting(true);
    setFeedback('');

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('body', body);
      if (attachment) formData.append('attachment', attachment);

      const res = await api.post('/admin/notices', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data?.success) {
        setFeedback('Notice drafted and submitted to the 3-Admin Approval Desk!');
        setTitle('');
        setBody('');
        setAttachment(null);
        await fetchNotices();
        setTimeout(() => {
          setShowModal(false);
          setFeedback('');
        }, 1500);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to draft notice.');
    } finally {
      setDrafting(false);
    }
  };

  const serverUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

  return (
    <PortalDashboardLayout role="admin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2">
              <FileText className="w-6 h-6 text-blue-400" />
              <span>Official Notices & Announcements</span>
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Draft official notices for internal broadcasting. Notices go live on the public site once 3 admins approve.
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-foreground text-xs font-semibold transition-colors shadow-lg shadow-blue-600/20 self-start"
          >
            <Plus className="w-4 h-4" />
            <span>Draft New Notice</span>
          </button>
        </div>

        {/* Notice List */}
        {loading ? (
          <div className="text-center py-16 text-xs text-muted-foreground">Loading notices...</div>
        ) : notices.length === 0 ? (
          <div className="p-8 rounded-xl bg-card border border-border text-center text-xs text-muted-foreground">
            No notices found. Draft a new notice to initiate publication consensus.
          </div>
        ) : (
          <div className="space-y-4">
            {notices.map((n) => (
              <div key={n._id} className="p-5 rounded-xl bg-card border border-border flex flex-col justify-between">
                <div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                    <h3 className="text-sm font-bold text-foreground">{n.title}</h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider self-start sm:self-auto ${
                        n.status === 'published'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          : n.status === 'pending_approval'
                          ? 'bg-purple-500/10 text-purple-400 border border-purple-500/30'
                          : 'bg-red-500/10 text-red-400 border border-red-500/30'
                      }`}
                    >
                      {n.status.replace('_', ' ')}
                    </span>
                  </div>

                  <p className="text-xs text-foreground leading-relaxed whitespace-pre-wrap mb-4">
                    {n.body}
                  </p>
                </div>

                <div className="pt-3 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="text-[11px] text-muted-foreground">
                    Drafted by <span className="text-foreground font-semibold">{n.createdBy?.name}</span> &bull;{' '}
                    {new Date(n.createdAt).toLocaleDateString()}
                  </div>

                  {n.attachment && (
                    <a
                      href={`${serverUrl}${n.attachment}`}
                      target="_blank"
                      download
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-secondary hover:bg-accent text-blue-400 font-medium self-start sm:self-auto border border-border"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Attachment</span>
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Draft Notice Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-card border border-border rounded-2xl p-6 shadow-2xl relative">
              <button
                onClick={() => setShowModal(false)}
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-base font-bold text-foreground mb-1">Draft New Notice</h2>
              <p className="text-xs text-muted-foreground mb-4">
                Submitted notices enter the 3-Admin Approval Desk before being exposed to the public.
              </p>

              {feedback && (
                <div className="mb-4 p-3 rounded-lg bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{feedback}</span>
                </div>
              )}

              <form onSubmit={handleDraftNotice} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-foreground mb-1">Notice Headline *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Call for E-Summit 2026 Core Volunteers"
                    className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-foreground mb-1">Notice Content *</label>
                  <textarea
                    required
                    rows={4}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Provide official announcement details, instructions, dates..."
                    className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground placeholder-slate-500 focus:outline-none focus:border-blue-500 resize-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-foreground mb-1">Optional Document / Circular (PDF, Image)</label>
                  <input
                    type="file"
                    onChange={(e) => setAttachment(e.target.files[0])}
                    className="w-full text-xs text-muted-foreground file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-secondary file:text-foreground hover:file:bg-accent cursor-pointer"
                  />
                </div>

                <div className="p-3 rounded-lg bg-purple-950/30 border border-purple-800/40 text-[11px] text-purple-300">
                  Governance Rule: This notice will not be visible on the public Notice page until 3 distinct Admins cast approval votes.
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
                    disabled={drafting}
                    className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-foreground font-semibold shadow-md shadow-blue-600/20"
                  >
                    {drafting ? 'Submitting...' : 'Submit for 3-Admin Approval'}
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
