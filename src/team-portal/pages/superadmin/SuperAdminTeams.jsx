import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { FolderKanban, Plus, Users, Shield, CheckCircle2, AlertCircle, X, ShieldAlert } from 'lucide-react';
import { PortalDashboardLayout } from '../../layouts/PortalDashboardLayout';
import api from '../../services/api';

export const SuperAdminTeams = () => {
  const [teams, setTeams] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('/');
  const [description, setDescription] = useState('/');
  const [selectedAdmins, setSelectedAdmins] = useState([]);
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [creating, setCreating] = useState(false);
  const [feedback, setFeedback] = useState('/');

  const fetchData = async () => {
    try {
      const [teamsRes, usersRes] = await Promise.all([
        api.get('/superadmin/teams'),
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

  const adminEligibleUsers = allUsers.filter(
    (u) => u.role === 'admin' || u.role === 'superadmin'
  );
  const memberEligibleUsers = allUsers.filter((u) => u.role === 'member');

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    if (selectedAdmins.length === 0) {
      alert('Governance Violation: A team cannot be created without at least 1 Admin assigned to it.');
      return;
    }

    setCreating(true);
    setFeedback('/');

    try {
      const res = await api.post('/superadmin/teams', {
        name,
        description,
        admins: selectedAdmins,
        members: selectedMembers
      });

      if (res.data?.success) {
        setFeedback(`Team "${res.data.team.name}" created successfully with ${selectedAdmins.length} admin(s)!`);
        setName('/');
        setDescription('/');
        setSelectedAdmins([]);
        setSelectedMembers([]);
        await fetchData();
        setTimeout(() => {
          setShowModal(false);
          setFeedback('/');
        }, 1500);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create team.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <PortalDashboardLayout role="superadmin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2">
              <FolderKanban className="w-6 h-6 text-blue-400" />
              <span>Team Architecture & Assignment</span>
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Create official squads. A team cannot be created without at least 1 Admin assigned to it.
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-foreground text-xs font-semibold transition-colors shadow-lg shadow-blue-600/20 self-start"
          >
            <Plus className="w-4 h-4" />
            <span>Create Team</span>
          </button>
        </div>

        {/* Teams List */}
        {loading ? (
          <div className="text-center py-16 text-xs text-muted-foreground">Loading teams...</div>
        ) : teams.length === 0 ? (
          <div className="p-8 rounded-xl bg-card border border-border text-center text-xs text-muted-foreground">
            No teams established yet. Click "Create Team" to initialize team squads.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {teams.map((t) => (
              <div key={t._id} className="p-5 rounded-xl bg-card border border-border flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="text-sm font-bold text-foreground">{t.name}</h3>
                    <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/30 text-[10px] font-bold">
                      {t.members?.length || 0} Members
                    </span>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed mb-4">
                    {t.description || 'No description provided.'}
                  </p>

                  {/* Designated Team Admins */}
                  <div className="mb-3 p-3 rounded-lg bg-background border border-border">
                    <span className="text-[10px] uppercase tracking-wider text-blue-400 font-bold flex items-center gap-1.5 mb-1.5">
                      <Shield className="w-3 h-3" />
                      <span>Designated Admins ({t.admins?.length || 0})</span>
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {t.admins?.map((adm) => (
                        <span key={adm._id} className="px-2 py-0.5 rounded bg-blue-950/60 border border-blue-800/60 text-[10px] text-blue-300 font-medium">
                          {adm.name}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Members */}
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold block mb-1">
                      Members Assigned:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {t.members?.length === 0 ? (
                        <span className="text-[10px] text-muted-foreground italic">None assigned yet</span>
                      ) : (
                        t.members?.map((m) => (
                          <span key={m._id} className="px-2 py-0.5 rounded bg-secondary border border-border text-[10px] text-foreground">
                            {m.name}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create Team Modal */}
        {showModal && typeof document !== 'undefined' && createPortal(
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-card border border-border rounded-2xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto my-auto">
              <button
                onClick={() => setShowModal(false)}
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-base font-bold text-foreground mb-1">Create Team Squad</h2>
              <p className="text-xs text-muted-foreground mb-4">
                Architecture Rule: You must assign at least 1 Admin to lead this team.
              </p>

              {feedback && (
                <div className="mb-4 p-3 rounded-lg bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{feedback}</span>
                </div>
              )}

              <form onSubmit={handleCreateTeam} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-foreground mb-1">Team Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Technical Operations, Corporate Outreach, PR & Media"
                    className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-foreground mb-1">Squad Description</label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Primary mandate, scope of operations..."
                    className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground placeholder-slate-500 focus:outline-none focus:border-blue-500 resize-none"
                  />
                </div>

                {/* Mandatory Designated Admins */}
                <div>
                  <label className="block font-semibold text-foreground mb-1 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-blue-400">
                      <Shield className="w-3.5 h-3.5" />
                      <span>Designate Team Admins (At Least 1 Required) *</span>
                    </span>
                    <span className="text-[10px] text-muted-foreground font-mono">
                      {selectedAdmins.length} designated
                    </span>
                  </label>
                  <div className="max-h-32 overflow-y-auto p-2 rounded-lg bg-background border border-border space-y-1">
                    {adminEligibleUsers.map((adm) => {
                      const isChecked = selectedAdmins.includes(adm._id);
                      return (
                        <label
                          key={adm._id}
                          className="flex items-center gap-2 p-1.5 rounded hover:bg-card cursor-pointer text-foreground"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedAdmins([...selectedAdmins, adm._id]);
                              } else {
                                setSelectedAdmins(selectedAdmins.filter((id) => id !== adm._id));
                              }
                            }}
                            className="rounded bg-secondary border-border text-blue-600 focus:ring-0"
                          />
                          <span className="font-semibold text-foreground">{adm.name}</span>
                          <span className="text-blue-400 font-mono text-[10px]">({adm.role})</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Assign Members */}
                <div>
                  <label className="block font-semibold text-foreground mb-1">
                    Assign Members ({selectedMembers.length} selected)
                  </label>
                  <div className="max-h-32 overflow-y-auto p-2 rounded-lg bg-background border border-border space-y-1">
                    {memberEligibleUsers.map((m) => {
                      const isChecked = selectedMembers.includes(m._id);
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
                                setSelectedMembers([...selectedMembers, m._id]);
                              } else {
                                setSelectedMembers(selectedMembers.filter((id) => id !== m._id));
                              }
                            }}
                            className="rounded bg-secondary border-border text-blue-600 focus:ring-0"
                          />
                          <span className="text-foreground">{m.name}</span>
                          <span className="text-muted-foreground font-mono text-[10px]">({m.ecellId || m.email})</span>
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
                    disabled={creating || selectedAdmins.length === 0}
                    className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-foreground font-semibold shadow-md shadow-blue-600/20"
                  >
                    {creating ? 'Creating...' : 'Create Team'}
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
