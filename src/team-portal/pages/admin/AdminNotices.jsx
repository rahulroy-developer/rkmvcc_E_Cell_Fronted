import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { FileText, Plus, Upload, Download, CheckCircle2, AlertCircle, X, ShieldAlert } from 'lucide-react';
import { PortalDashboardLayout } from '../../layouts/PortalDashboardLayout';
import { usePortalAuth } from '../../context/PortalAuthContext';
import api, { getServerUrl } from '../../services/api';

export const AdminNotices = () => {
  const { superAdminUser } = usePortalAuth();
  const isSuperAdmin = Boolean(superAdminUser);

  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  // Draft Notice Modal State
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('/');
  const [body, setBody] = useState('/');
  const [attachment, setAttachment] = useState(null);
  const [drafting, setDrafting] = useState(false);
  const [feedback, setFeedback] = useState('/');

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
    setFeedback('/');

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('body', body);
      if (attachment) formData.append('attachment', attachment);

      const res = await api.post('/admin/notices', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data?.success) {
        setFeedback(isSuperAdmin ? 'Notice published instantly via Super Admin override!' : 'Notice drafted and submitted to the 3-Admin Approval Desk!');
        setTitle('/');
        setBody('/');
        setAttachment(null);
        await fetchNotices();
        setTimeout(() => {
          setShowModal(false);
          setFeedback('/');
        }, 1500);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to process notice.');
    } finally {
      setDrafting(false);
    }
  };

  const serverUrl = getServerUrl();

  return (
    <PortalDashboardLayout role={isSuperAdmin ? 'superadmin' : 'admin'}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2">
              <FileText className="w-6 h-6 text-blue-400" />
              <span>Official Notices & Announcements</span>
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              {isSuperAdmin
                ? 'Publish official notices for internal broadcasting. As Super Admin, notices go live immediately without approval.'
                : 'Draft official notices for internal broadcasting. Notices go live on the public site once 3 admins approve.'}
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-white text-xs font-semibold transition-colors shadow-lg self-start ${
              isSuperAdmin ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-600/20' : 'bg-blue-600 hover:bg-blue-500 shadow-blue-600/20'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>{isSuperAdmin ? 'Publish New Notice' : 'Draft New Notice'}</span>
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
        {showModal && typeof document !== 'undefined' && createPortal(
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-card border border-border rounded-2xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto my-auto">
              <button
                onClick={() => setShowModal(false)}
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-base font-bold text-foreground mb-1 flex items-center gap-2">
                {isSuperAdmin ? <ShieldAlert className="w-4 h-4 text-amber-500" /> : <FileText className="w-4 h-4 text-blue-500" />}
                <span>{isSuperAdmin ? 'Publish Official Notice' : 'Draft New Notice'}</span>
              </h2>
              <p className="text-xs text-muted-foreground mb-4">
                {isSuperAdmin
                  ? 'As Super Admin, this announcement will be published instantly to the notice board.'
                  : 'Submitted notices enter the 3-Admin Approval Desk before being exposed to the public.'}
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

                {isSuperAdmin ? (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-2.5">
                    <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">
                      <strong>Super Admin Override:</strong> As Super Admin, this notice will be published instantly across the portal and public website without requiring voting approval.
                    </span>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-900 dark:text-purple-200 text-xs flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-purple-500 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">
                      <strong>Governance Rule:</strong> This notice will not be visible on the public Notice page until 3 distinct Admins cast approval votes.
                    </span>
                  </div>
                )}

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
                    className={`px-4 py-2 rounded-lg text-white font-semibold shadow-md active:scale-95 transition-all disabled:opacity-50 ${
                      isSuperAdmin
                        ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-600/20'
                        : 'bg-blue-600 hover:bg-blue-500 shadow-blue-600/20'
                    }`}
                  >
                    {drafting
                      ? (isSuperAdmin ? 'Publishing...' : 'Submitting...')
                      : (isSuperAdmin ? 'Publish Instantly (Super Admin)' : 'Submit for 3-Admin Approval')}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
      </div>
    </PortalDashboardLayout>
  );
};
