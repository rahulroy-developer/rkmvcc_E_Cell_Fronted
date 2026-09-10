import React, { useState, useEffect } from 'react';
import { Vote, CheckCircle2, XCircle, Clock, ShieldCheck, AlertCircle, User, FileText } from 'lucide-react';
import { PortalDashboardLayout } from '../../layouts/PortalDashboardLayout';
import { usePortalAuth } from '../../context/PortalAuthContext';
import api from '../../services/api';

export const AdminApprovals = () => {
  const { adminUser, superAdminUser } = usePortalAuth();
  const currentAdmin = adminUser || superAdminUser;

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending'); // 'pending' or 'resolved'
  const [votingId, setVotingId] = useState(null);
  const [message, setMessage] = useState('/');

  const fetchApprovals = async () => {
    try {
      const res = await api.get('/admin/approvals');
      if (res.data?.success) {
        setRequests(res.data.requests || []);
      }
    } catch (err) {
      console.error('Failed to load approval requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovals();
  }, []);

  const handleVote = async (requestId, vote) => {
    setVotingId(requestId);
    setMessage('/');
    try {
      const res = await api.post(`/admin/approvals/${requestId}/vote`, { vote });
      if (res.data?.success) {
        setMessage(res.data.message);
        await fetchApprovals();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit vote.');
    } finally {
      setVotingId(null);
    }
  };

  const filteredRequests = requests.filter((r) => {
    if (activeTab === 'pending') return r.status === 'pending';
    return r.status !== 'pending';
  });

  const getActionTitle = (type) => {
    switch (type) {
      case 'publish_notice':
        return 'Publish Official Notice';
      case 'deactivate_member':
        return 'Deactivate Member Account';
      case 'reactivate_member':
        return 'Reactivate Member Account';
      case 'delete_member':
        return 'Permanent Member Removal';
      default:
        return type.replace('_', ' ');
    }
  };

  return (
    <PortalDashboardLayout role="admin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2">
              <Vote className="w-6 h-6 text-purple-400" />
              <span>3-Admin Consensus Voting Desk</span>
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Decisions on notice publication and member status require 3 distinct administrative approvals.
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-card rounded-lg border border-border self-start">
            <button
              onClick={() => setActiveTab('pending')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold capitalize transition-colors ${
                activeTab === 'pending' ? 'bg-purple-600 text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Pending Consensus
            </button>
            <button
              onClick={() => setActiveTab('resolved')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold capitalize transition-colors ${
                activeTab === 'resolved' ? 'bg-purple-600 text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Resolved History
            </button>
          </div>
        </div>

        {message && (
          <div className="p-3 rounded-lg bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {/* List of Approval Requests */}
        {loading ? (
          <div className="text-center py-16 text-xs text-muted-foreground">Loading consensus registry...</div>
        ) : filteredRequests.length === 0 ? (
          <div className="p-8 rounded-xl bg-card border border-border text-center text-xs text-muted-foreground">
            No approval requests found in <span className="font-semibold text-foreground">{activeTab}</span>.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredRequests.map((req) => {
              const currentUserId = currentAdmin?._id || currentAdmin?.id;
              const isCreator = req.requestedBy?._id?.toString() === currentUserId?.toString();
              const hasVotedApprove = req.approvals?.some(
                (admin) => admin._id?.toString() === currentUserId?.toString()
              );
              const hasVotedReject = req.rejections?.some(
                (admin) => admin._id?.toString() === currentUserId?.toString()
              );
              const hasVoted = hasVotedApprove || hasVotedReject;
              const approvalCount = req.approvals?.length || 0;
              const progressPct = Math.min((approvalCount / 3) * 100, 100);

              return (
                <div
                  key={req._id}
                  className="p-6 rounded-2xl bg-card border border-border hover:border-border transition-all space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="px-2.5 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 font-bold text-[10px] uppercase tracking-wider">
                          {getActionTitle(req.actionType)}
                        </span>
                        <span className="text-[11px] text-muted-foreground font-mono">
                          Initiated: {new Date(req.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-foreground">{req.reason}</h3>
                      <p className="text-xs text-muted-foreground mt-1">
                        Requested by: <span className="text-foreground font-semibold">{req.requestedBy?.name}</span> ({req.requestedBy?.role})
                      </p>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                          req.status === 'approved'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                            : req.status === 'rejected'
                            ? 'bg-red-500/10 text-red-400 border border-red-500/30'
                            : req.status === 'expired'
                            ? 'bg-secondary text-muted-foreground border border-border'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                        }`}
                      >
                        {req.status}
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar towards 3 Approvals */}
                  <div className="p-3.5 rounded-xl bg-background border border-border space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground font-medium">Consensus Progress</span>
                      <span className="font-bold text-purple-400 font-mono">{approvalCount} / 3 Approvals</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-secondary overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-purple-500 to-emerald-400 transition-all duration-500"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>

                    {/* Approver badges */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Approvers:</span>
                      {req.approvals?.length === 0 ? (
                        <span className="text-[10px] text-muted-foreground italic">None yet</span>
                      ) : (
                        req.approvals.map((adm) => (
                          <span
                            key={adm._id}
                            className="px-2 py-0.5 rounded bg-emerald-950/50 border border-emerald-800/60 text-[10px] text-emerald-300 font-medium"
                          >
                            ✓ {adm.name}
                          </span>
                        ))
                      )}

                      {req.rejections?.length > 0 && (
                        <>
                          <span className="text-[10px] text-muted-foreground uppercase tracking-wider ml-2">Rejections:</span>
                          {req.rejections.map((adm) => (
                            <span
                              key={adm._id}
                              className="px-2 py-0.5 rounded bg-red-950/50 border border-red-800/60 text-[10px] text-red-300 font-medium"
                            >
                              ✕ {adm.name}
                            </span>
                          ))}
                        </>
                      )}
                    </div>
                  </div>

                  {/* Voting Actions */}
                  {req.status === 'pending' && (
                    <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-[11px] text-muted-foreground">
                        {isCreator ? (
                          <span className="text-amber-400 font-medium">
                            Self-approval restriction: You initiated this request and cannot vote on your own submission.
                          </span>
                        ) : hasVoted ? (
                          <span className="text-emerald-400 font-medium">
                            ✓ Your vote ({hasVotedApprove ? 'Approved' : 'Rejected'}) has been officially logged.
                          </span>
                        ) : (
                          <span>Your vote is needed to reach the 3-admin quorum.</span>
                        )}
                      </div>

                      {!isCreator && !hasVoted && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleVote(req._id, 'reject')}
                            disabled={votingId === req._id}
                            className="px-4 py-2 rounded-lg bg-red-950/50 hover:bg-red-900/60 border border-red-800/80 text-red-300 text-xs font-semibold transition-colors flex items-center gap-1.5"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                          <button
                            onClick={() => handleVote(req._id, 'approve')}
                            disabled={votingId === req._id}
                            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-foreground text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Approve Action</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </PortalDashboardLayout>
  );
};
