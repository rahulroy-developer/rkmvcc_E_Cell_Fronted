import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { FolderKanban, Users, Shield, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { PortalDashboardLayout } from '../../layouts/PortalDashboardLayout';
import api from '../../services/api';

export const AdminTeams = () => {
  const [teams, setTeams] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Edit Modal State
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null);
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const fetchData = async () => {
    try {
      const [teamsRes, usersRes] = await Promise.all([
        api.get('/admin/teams'),
        api.get('/admin/members?status=active&limit=150')
      ]);
      if (teamsRes.data?.success) setTeams(teamsRes.data.teams || []);
      if (usersRes.data?.success) setAllUsers(usersRes.data.members || []);
    } catch (err) {
      console.error('Failed to load teams data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const memberEligibleUsers = allUsers.filter((u) => u.role === 'member');

  const openEditModal = (team) => {
    setEditingTeam(team);
    setSelectedMembers(team.members?.map((m) => m._id) || []);
    setShowEditModal(true);
  };

  const handleUpdateTeam = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback('');

    try {
      const res = await api.put(`/admin/teams/${editingTeam._id}`, {
        members: selectedMembers
      });

      if (res.data?.success) {
        setFeedback(`Team "${editingTeam.name}" updated successfully!`);
        await fetchData();
        setTimeout(() => {
          setShowEditModal(false);
          setEditingTeam(null);
          setFeedback('');
        }, 1500);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update team.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PortalDashboardLayout role="admin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2">
              <FolderKanban className="w-6 h-6 text-blue-400" />
              <span>Manage Your Teams</span>
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              View and manage members for the teams assigned to you.
            </p>
          </div>
        </div>

        {/* Teams Grid */}
        {loading ? (
          <div className="text-center py-16 text-xs text-muted-foreground">Loading architecture...</div>
        ) : teams.length === 0 ? (
          <div className="p-8 rounded-xl bg-card border border-border text-center text-xs text-muted-foreground">
            You are not an admin of any team currently.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {teams.map((team) => (
              <div key={team._id} className="p-5 rounded-xl bg-card border border-border hover:border-border transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="text-sm font-bold text-foreground line-clamp-1">{team.name}</h3>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-500/10 text-blue-400 border border-blue-500/30">
                      {team.members?.length || 0} Members
                    </span>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2 mb-4">
                    {team.description || 'No description provided.'}
                  </p>

                  <div className="space-y-3 mb-4">
                    {/* Admins Block */}
                    <div>
                      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1.5">
                        <Shield className="w-3 h-3 text-amber-500" />
                        <span>Admins ({team.admins?.length || 0})</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {team.admins?.map((admin) => (
                          <div key={admin._id} className="flex items-center gap-1.5 px-2 py-1 rounded bg-amber-500/10 border border-amber-500/20 text-[10px]">
                            {admin.profilePic ? (
                              <img src={admin.profilePic} alt={admin.name} className="w-3.5 h-3.5 rounded-full object-cover" />
                            ) : (
                              <div className="w-3.5 h-3.5 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-500 font-bold">{admin.name.charAt(0)}</div>
                            )}
                            <span className="text-foreground font-medium">{admin.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Members Block */}
                    <div>
                      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1.5">
                        <Users className="w-3 h-3 text-blue-400" />
                        <span>Members</span>
                      </div>
                      {team.members?.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {team.members.map((member) => (
                            <span key={member._id} className="px-2 py-0.5 rounded bg-secondary border border-border text-[10px] text-foreground">
                              {member.name}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[10px] text-muted-foreground italic">No members assigned yet.</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-border mt-auto flex items-center justify-end">
                  <button
                    onClick={() => openEditModal(team)}
                    className="px-3 py-1 rounded bg-secondary hover:bg-accent text-foreground text-[11px] font-semibold border border-border transition-colors"
                  >
                    Edit Members
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Edit Team Modal */}
        {showEditModal && typeof document !== 'undefined' && createPortal(
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-card border border-border rounded-2xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto my-auto">
              <button
                onClick={() => { setShowEditModal(false); setEditingTeam(null); }}
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-base font-bold text-foreground mb-1">Edit Team Members: {editingTeam?.name}</h2>
              <p className="text-xs text-muted-foreground mb-4">Add or kick members from this team.</p>

              {feedback && (
                <div className="mb-4 p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{feedback}</span>
                </div>
              )}

              <form onSubmit={handleUpdateTeam} className="space-y-4 text-xs">
                <div>
                  <label className="flex items-center gap-2 font-semibold text-foreground mb-2">
                    <Users className="w-4 h-4 text-blue-400" />
                    <span>Manage Members ({selectedMembers.length} selected)</span>
                  </label>
                  <div className="max-h-48 overflow-y-auto p-2 rounded-lg bg-background border border-border space-y-1">
                    {memberEligibleUsers.map((m) => {
                      const isChecked = selectedMembers.includes(m._id);
                      return (
                        <label
                          key={m._id}
                          className={`flex items-center justify-between p-2 rounded cursor-pointer border transition-colors ${
                            isChecked ? 'bg-blue-500/10 border-blue-500/30' : 'hover:bg-card border-transparent'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedMembers([...selectedMembers, m._id]);
                                } else {
                                  setSelectedMembers(selectedMembers.filter((id) => id !== m._id));
                                }
                              }}
                              className="w-3.5 h-3.5 rounded border-input bg-background text-blue-600 focus:ring-blue-500 focus:ring-offset-background"
                            />
                            <div>
                              <span className="text-foreground font-medium block">{m.name}</span>
                              <span className="text-[9px] text-muted-foreground">{m.ecellId}</span>
                            </div>
                          </div>
                        </label>
                      );
                    })}
                    {memberEligibleUsers.length === 0 && (
                      <div className="p-2 text-center text-muted-foreground text-[10px]">
                        No eligible members found.
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => { setShowEditModal(false); setEditingTeam(null); }}
                    className="flex-1 py-2 rounded-lg font-semibold bg-secondary hover:bg-accent text-foreground transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 py-2 rounded-lg font-semibold bg-blue-600 hover:bg-blue-500 text-foreground transition-colors disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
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
