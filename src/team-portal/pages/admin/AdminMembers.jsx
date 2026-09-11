import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams } from 'react-router-dom';
import { Users, Search, UserCheck, ShieldAlert, AlertCircle, CheckCircle2, X, ExternalLink, Shield } from 'lucide-react';
import { PortalDashboardLayout } from '../../layouts/PortalDashboardLayout';
import { usePortalAuth } from '../../context/PortalAuthContext';
import api, { getServerUrl } from '../../services/api';

export const AdminMembers = () => {
  const { superAdminUser } = usePortalAuth();
  const isSuperAdmin = Boolean(superAdminUser);
  const [searchParams] = useSearchParams();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'all');
  const [page, setPage] = useState(1);
  const [, setTotalPages] = useState(1);

  // Review Application Modal State
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const [verifyMessage, setVerifyMessage] = useState('');

  // Request Member Action Modal State (Deactivate / Reactivate / Delete)
  const [actionModalUser, setActionModalUser] = useState(null);
  const [actionType, setActionType] = useState('deactivate_member');
  const [actionReason, setActionReason] = useState('');
  const [actionSubmitting, setActionSubmitting] = useState(false);
  const [actionFeedback, setActionFeedback] = useState('');

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12, search };
      if (statusFilter !== 'all') params.status = statusFilter;

      const res = await api.get('/admin/members', { params });
      if (res.data?.success) {
        setMembers(res.data.members || []);
        setTotalPages(res.data.totalPages || 1);
      }
    } catch (err) {
      console.error('Failed to load members:', err);
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchMembers();
  };

  // Verify Member Handler
  const handleVerifyMember = async (userId) => {
    setVerifying(true);
    setVerifyMessage('');
    try {
      const res = await api.post(`/admin/verify-member/${userId}`);
      if (res.data?.success) {
        setVerifyMessage(`Verified! Assigned ID: ${res.data.user.ecellId}`);
        await fetchMembers();
        setTimeout(() => {
          setSelectedApplicant(null);
          setVerifyMessage('');
        }, 1500);
      }
    } catch (err) {
      setVerifyMessage(err.response?.data?.message || 'Verification failed.');
    } finally {
      setVerifying(false);
    }
  };

  // Submit Member Action Request (Initiates 3-Admin Approval)
  const handleInitiateAction = async (e) => {
    e.preventDefault();
    setActionSubmitting(true);
    setActionFeedback('');

    try {
      const res = await api.post('/admin/request-action', {
        userId: actionModalUser._id,
        actionType,
        reason: actionReason
      });

      if (res.data?.success) {
        if (res.data.executed) {
          setActionFeedback(res.data.message || 'Action executed immediately via Super Admin authority!');
        } else {
          setActionFeedback('3-Admin Approval Request created! Action logged for consensus voting.');
        }
        await fetchMembers();
        setTimeout(() => {
          setActionModalUser(null);
          setActionFeedback('');
          setActionReason('');
        }, 1500);
      }
    } catch (err) {
      setActionFeedback(err.response?.data?.message || 'Failed to initiate action request.');
    } finally {
      setActionSubmitting(false);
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
              <Users className="w-6 h-6 text-blue-400" />
              <span>Member Verification & Roster</span>
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Review new applications, verify member identities, and manage permissions.
            </p>
          </div>

          {/* Status Filters */}
          <div className="flex items-center gap-1.5 p-1 bg-card rounded-lg border border-border self-start">
            {['all', 'pending_verification', 'active', 'deactivated'].map((st) => (
              <button
                key={st}
                onClick={() => {
                  setStatusFilter(st);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold capitalize transition-colors ${
                  statusFilter === st ? 'bg-blue-600 text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex gap-2 max-w-md">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, or E-cell ID..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-background border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-secondary hover:bg-accent text-foreground text-xs font-semibold rounded-lg transition-colors"
          >
            Search
          </button>
        </form>

        {/* Members Roster Table */}
        {loading ? (
          <div className="text-center py-16 text-xs text-muted-foreground">Loading roster...</div>
        ) : members.length === 0 ? (
          <div className="p-8 rounded-xl bg-card border border-border text-center text-xs text-muted-foreground">
            No members found matching criteria.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full whitespace-nowrap text-left text-xs text-foreground">
              <thead className="bg-background text-muted-foreground uppercase tracking-wider text-[10px] border-b border-border">
                <tr>
                  <th className="px-4 py-3">Member</th>
                  <th className="px-4 py-3">E-Cell ID</th>
                  <th className="px-4 py-3">Team</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {members.map((m) => {
                  const avatar = m.profilePic && m.profilePic !== '/default-avatar.png'
                    ? m.profilePic.startsWith('http')
                      ? m.profilePic
                      : `${serverUrl}${m.profilePic}`
                    : `https://ui-avatars.com/api/?name=${encodeURIComponent(m.name)}&background=1e293b&color=cbd5e1`;

                  return (
                    <tr key={m._id} className="hover:bg-secondary transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img src={avatar} alt={m.name} className="w-8 h-8 rounded-full object-cover border border-border bg-secondary" />
                          <div>
                            <span className="font-semibold text-foreground block">{m.name}</span>
                            <span className="text-[10px] text-muted-foreground block">{m.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-emerald-400 font-semibold">
                        {m.ecellId || 'Pending'}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {m.team ? m.team.name : 'Unassigned'}
                      </td>
                      <td className="px-4 py-3 text-[11px] font-mono text-muted-foreground">
                        {m.mobile}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            m.status === 'active'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                              : m.status === 'pending_verification'
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                              : 'bg-red-500/10 text-red-400 border border-red-500/30'
                          }`}
                        >
                          {m.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {m.status === 'pending_verification' ? (
                            <button
                              onClick={() => setSelectedApplicant(m)}
                              className="px-3 py-1 rounded bg-amber-600 hover:bg-amber-500 text-foreground text-[11px] font-semibold transition-colors"
                            >
                              Review Application
                            </button>
                          ) : (m.role === 'superadmin' && !isSuperAdmin) ? (
                            <span className="px-3 py-1 text-[11px] font-semibold text-muted-foreground border border-transparent">
                              Protected
                            </span>
                          ) : (
                            <button
                              onClick={() => setActionModalUser(m)}
                              className="px-3 py-1 rounded bg-secondary hover:bg-accent text-foreground text-[11px] font-semibold border border-border transition-colors"
                            >
                              Manage Action
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Review Applicant Modal */}
        {selectedApplicant && typeof document !== 'undefined' && createPortal(
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-card border border-border rounded-2xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto my-auto">
              <button
                onClick={() => setSelectedApplicant(null)}
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-base font-bold text-foreground mb-1">Applicant Verification</h2>
              <p className="text-xs text-muted-foreground mb-4">Review statement of intent before granting official membership.</p>

              {verifyMessage && (
                <div className="mb-4 p-3 rounded-lg bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{verifyMessage}</span>
                </div>
              )}

              <div className="space-y-4 text-xs">
                {/* Applicant Summary */}
                <div className="p-3 rounded-xl bg-background border border-border flex items-center gap-3">
                  <img
                    src={selectedApplicant.profilePic && selectedApplicant.profilePic !== '/default-avatar.png' ? (selectedApplicant.profilePic.startsWith('http') ? selectedApplicant.profilePic : `${serverUrl}${selectedApplicant.profilePic}`) : `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedApplicant.name)}&background=1e293b&color=cbd5e1`}
                    alt={selectedApplicant.name}
                    className="w-12 h-12 rounded-xl object-cover border border-border bg-card"
                  />
                  <div>
                    <h3 className="font-bold text-foreground text-sm">{selectedApplicant.name}</h3>
                    <p className="text-muted-foreground">{selectedApplicant.email}</p>
                    <p className="text-muted-foreground font-mono">{selectedApplicant.mobile}</p>
                  </div>
                </div>

                {/* Essay: Why Join Us? */}
                <div>
                  <span className="font-semibold text-foreground block mb-1">
                    Application Statement ("Why do you want to join us?"):
                  </span>
                  <div className="p-3 rounded-xl bg-background border border-border text-foreground leading-relaxed italic whitespace-pre-wrap">
                    "{selectedApplicant.whyJoinUs || 'No statement submitted.'}"
                  </div>
                </div>

                {/* Social Profiles */}
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <a
                    href={selectedApplicant.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-lg bg-background border border-border text-blue-400 hover:underline flex items-center justify-between"
                  >
                    <span>LinkedIn Profile</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <div className="p-2 rounded-lg bg-background border border-border text-foreground truncate">
                    <span className="text-muted-foreground">IG: </span>
                    <span>{selectedApplicant.instagram}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
                  <button
                    type="button"
                    onClick={() => setSelectedApplicant(null)}
                    className="px-4 py-2 rounded-lg text-muted-foreground hover:text-foreground"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleVerifyMember(selectedApplicant._id)}
                    disabled={verifying}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-foreground font-semibold flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>{verifying ? 'Verifying...' : 'Verify & Activate Member'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

        {/* Member Action Request Modal (3-Admin Consensus) */}
        {actionModalUser && typeof document !== 'undefined' && createPortal(
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-card border border-border rounded-2xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto my-auto">
              <button
                onClick={() => setActionModalUser(null)}
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-base font-bold text-foreground mb-1 flex items-center gap-2">
                {isSuperAdmin ? <ShieldAlert className="w-4 h-4 text-amber-500" /> : <Shield className="w-4 h-4 text-blue-500" />}
                <span>{isSuperAdmin ? 'Super Admin Direct Action' : 'Request Member Action'}</span>
              </h2>
              <p className="text-xs text-muted-foreground mb-4">
                Target: <span className="text-foreground font-semibold">{actionModalUser.name}</span> ({actionModalUser.ecellId || actionModalUser.email})
              </p>

              {actionFeedback && (
                <div className="mb-4 p-3 rounded-lg bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{actionFeedback}</span>
                </div>
              )}

              <form onSubmit={handleInitiateAction} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">Action Type</label>
                  <select
                    value={actionType}
                    onChange={(e) => setActionType(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground text-xs focus:outline-none focus:border-primary"
                  >
                    {isSuperAdmin ? (
                      <>
                        <option className="bg-background text-foreground" value="deactivate_member">Deactivate Member (Immediate Execution)</option>
                        <option className="bg-background text-foreground" value="reactivate_member">Reactivate Member (Immediate Execution)</option>
                        <option className="bg-background text-foreground" value="delete_member">Permanent Removal / Soft Delete (Immediate Execution)</option>
                      </>
                    ) : (
                      <>
                        <option className="bg-background text-foreground" value="deactivate_member">Deactivate Member (Auto-deactivates, requires 3 approvals to confirm)</option>
                        <option className="bg-background text-foreground" value="reactivate_member">Reactivate Deactivated Member (Requires 3 approvals)</option>
                        <option className="bg-background text-foreground" value="delete_member">Permanent Removal / Soft Delete (Requires 3 approvals)</option>
                      </>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">Reason / Justification *</label>
                  <textarea
                    required
                    rows={3}
                    value={actionReason}
                    onChange={(e) => setActionReason(e.target.value)}
                    placeholder={isSuperAdmin ? "Provide official record rationale for this direct administrative action..." : "Provide official rationale for fellow admins to evaluate during consensus voting..."}
                    className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground text-xs focus:outline-none focus:border-primary resize-none"
                  />
                </div>

                {isSuperAdmin ? (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-2.5">
                    <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">
                      <strong>Super Admin Override:</strong> As Super Admin, your action executes directly on the system without requiring consensus approval.
                    </span>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-900 dark:text-purple-200 text-xs flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-purple-500 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">
                      <strong>Governance Notice:</strong> In accordance with governance rules, 3 distinct Admin or Super Admin approvals are mandatory before this action finalizes.
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
                  <button
                    type="button"
                    onClick={() => setActionModalUser(null)}
                    className="px-4 py-2 rounded-lg text-muted-foreground hover:text-foreground text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={actionSubmitting}
                    className={`px-4 py-2 rounded-lg text-white text-xs font-semibold shadow-md active:scale-95 transition-all disabled:opacity-50 ${
                      isSuperAdmin
                        ? actionType === 'delete_member'
                          ? 'bg-red-600 hover:bg-red-700'
                          : 'bg-amber-600 hover:bg-amber-700'
                        : 'bg-blue-600 hover:bg-blue-500'
                    }`}
                  >
                    {actionSubmitting
                      ? 'Processing...'
                      : isSuperAdmin
                      ? actionType === 'delete_member'
                        ? 'Delete Immediately (Super Admin)'
                        : actionType === 'reactivate_member'
                        ? 'Reactivate Immediately (Super Admin)'
                        : 'Deactivate Immediately (Super Admin)'
                      : 'Submit for 3-Admin Approval'}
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
