import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CheckSquare, Plus, Users, Calendar, Clock, Link as LinkIcon, Download, CheckCircle2, XCircle, X } from 'lucide-react';
import { PortalDashboardLayout } from '../../layouts/PortalDashboardLayout';
import api, { getServerUrl } from '../../services/api';

export const AdminTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  // Create Task Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState([]);
  const [teamId, setTeamId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [creating, setCreating] = useState(false);

  // Review Submission Modal State
  const [selectedTask, setSelectedTask] = useState(null);
  const [reviewing, setReviewing] = useState(false);

  const fetchData = async () => {
    try {
      const [tasksRes, membersRes, teamsRes] = await Promise.all([
        api.get('/admin/tasks'),
        api.get('/admin/members?status=active&limit=100'),
        api.get('/admin/teams')
      ]);
      if (tasksRes.data?.success) setTasks(tasksRes.data.tasks || []);
      if (membersRes.data?.success) setMembers(membersRes.data.members || []);
      if (teamsRes.data?.success) setTeams(teamsRes.data.teams || []);
    } catch (err) {
      console.error('Failed to load tasks data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (assignedTo.length === 0 && !teamId) {
      alert('Please assign at least one member or select a team for the task.');
      return;
    }

    setCreating(true);
    try {
      const res = await api.post('/admin/tasks', {
        title,
        description,
        assignedTo,
        teamId,
        dueDate
      });
      if (res.data?.success) {
        setShowCreateModal(false);
        setTitle('');
        setDescription('');
        setAssignedTo([]);
        setTeamId('');
        setDueDate('');
        await fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create task.');
    } finally {
      setCreating(false);
    }
  };

  const handleReviewSubmission = async (status) => {
    setReviewing(true);
    try {
      const res = await api.put(`/admin/tasks/${selectedTask._id}/review`, { status });
      if (res.data?.success) {
        setSelectedTask(null);
        await fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to review submission.');
    } finally {
      setReviewing(false);
    }
  };

  const serverUrl = getServerUrl();

  return (
    <PortalDashboardLayout role="admin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2">
              <CheckSquare className="w-6 h-6 text-blue-400" />
              <span>Deliverables & Task Management</span>
            </h1>
            <p className="text-xs text-muted-foreground mt-1">Assign tasks to members, set deadlines, and review work submissions.</p>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-foreground text-xs font-semibold transition-colors shadow-lg shadow-blue-600/20 self-start"
          >
            <Plus className="w-4 h-4" />
            <span>Assign New Task</span>
          </button>
        </div>

        {/* Task Grid */}
        {loading ? (
          <div className="text-center py-16 text-xs text-muted-foreground">Loading task desk...</div>
        ) : tasks.length === 0 ? (
          <div className="p-8 rounded-xl bg-card border border-border text-center text-xs text-muted-foreground">
            No tasks created yet. Click "Assign New Task" to create one.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tasks.map((task) => (
              <div key={task._id} className="p-5 rounded-xl bg-card border border-border hover:border-border transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="text-sm font-bold text-foreground line-clamp-1">{task.title}</h3>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        task.status === 'approved'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          : task.status === 'submitted'
                          ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                      }`}
                    >
                      {task.status}
                    </span>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3 mb-4">
                    {task.description || 'No detailed instructions.'}
                  </p>

                  {/* Assigned Members */}
                  <div className="mb-3">
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold block mb-1">
                      Assigned To ({task.assignedTo?.length || 0}):
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {task.assignedTo?.map((u) => (
                        <span key={u._id} className="px-2 py-0.5 rounded bg-secondary border border-border text-[10px] text-foreground">
                          {u.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-border flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground">
                    Due: {new Date(task.dueDate).toLocaleDateString()}
                  </span>

                  {task.status === 'submitted' ? (
                    <button
                      onClick={() => setSelectedTask(task)}
                      className="px-3 py-1 rounded bg-blue-600 hover:bg-blue-500 text-foreground text-[11px] font-semibold transition-colors"
                    >
                      Review Work
                    </button>
                  ) : task.submission?.submittedAt ? (
                    <button
                      onClick={() => setSelectedTask(task)}
                      className="px-3 py-1 rounded bg-secondary hover:bg-accent text-foreground text-[11px] font-semibold border border-border"
                    >
                      View Details
                    </button>
                  ) : (
                    <span className="text-[11px] text-muted-foreground italic">Awaiting submission</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create Task Modal */}
        {showCreateModal && typeof document !== 'undefined' && createPortal(
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-card border border-border rounded-2xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto my-auto">
              <button
                onClick={() => setShowCreateModal(false)}
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-base font-bold text-foreground mb-1">Create New Deliverable</h2>
              <p className="text-xs text-muted-foreground mb-4">Assign work, set deliverables, and designate deadlines.</p>

              <form onSubmit={handleCreateTask} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-foreground mb-1">Task Title *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Design Hackathon Sponsorship Deck"
                    className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-foreground mb-1">Detailed Instructions</label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Provide specific objectives, expected deliverables, reference links..."
                    className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground placeholder-slate-500 focus:outline-none focus:border-blue-500 resize-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-foreground mb-1">Due Date & Time *</label>
                  <input
                    type="datetime-local"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-foreground mb-1">
                    Assign to Team
                  </label>
                  <select
                    value={teamId}
                    onChange={(e) => {
                      setTeamId(e.target.value);
                      if (e.target.value) setAssignedTo([]); // Clear individuals if team selected
                    }}
                    className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:border-blue-500 mb-3"
                  >
                    <option value="">No Team (Select Individual Members Below)</option>
                    {teams.map(team => (
                      <option key={team._id} value={team._id}>{team.name}</option>
                    ))}
                  </select>

                  <label className="block font-semibold text-foreground mb-1">
                    Or Assign Individual Members ({assignedTo.length} selected)
                  </label>
                  <div className={`max-h-36 overflow-y-auto p-2 rounded-lg bg-background border border-border space-y-1 ${teamId ? 'opacity-50 pointer-events-none' : ''}`}>
                    {members.map((m) => {
                      const isChecked = assignedTo.includes(m._id);
                      return (
                        <label
                          key={m._id}
                          className="flex items-center gap-2 p-1.5 rounded hover:bg-card cursor-pointer text-foreground"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            disabled={!!teamId}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setAssignedTo([...assignedTo, m._id]);
                              } else {
                                setAssignedTo(assignedTo.filter((id) => id !== m._id));
                              }
                            }}
                            className="rounded bg-secondary border-border text-blue-600 focus:ring-0"
                          />
                          <span className="font-semibold text-foreground">{m.name}</span>
                          <span className="text-muted-foreground font-mono text-[10px]">({m.ecellId || m.email})</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 rounded-lg text-muted-foreground hover:text-foreground"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-foreground font-semibold shadow-md shadow-blue-600/20"
                  >
                    {creating ? 'Creating...' : 'Assign Task'}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

        {/* Review Submission Modal */}
        {selectedTask && typeof document !== 'undefined' && createPortal(
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-card border border-border rounded-2xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto my-auto">
              <button
                onClick={() => setSelectedTask(null)}
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-base font-bold text-foreground mb-1">Review Deliverable Submission</h2>
              <p className="text-xs text-muted-foreground mb-4">{selectedTask.title}</p>

              <div className="space-y-4 text-xs">
                {/* Submission Link */}
                {selectedTask.submission?.link && (
                  <div className="p-3 rounded-xl bg-background border border-border">
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold block mb-1">
                      Submitted Link:
                    </span>
                    <a
                      href={selectedTask.submission.link}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-400 hover:underline break-all flex items-center gap-1.5"
                    >
                      <LinkIcon className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>{selectedTask.submission.link}</span>
                    </a>
                  </div>
                )}

                {/* Submission File */}
                {selectedTask.submission?.file && (
                  <div className="p-3 rounded-xl bg-background border border-border flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold block">
                        File Deliverable
                      </span>
                      <span className="text-foreground font-mono text-[11px]">Attached Document / Archive</span>
                    </div>
                    <a
                      href={`${serverUrl}${selectedTask.submission.file}`}
                      target="_blank"
                      rel="noreferrer"
                      download
                      className="px-3 py-1.5 rounded-lg bg-secondary hover:bg-accent border border-border text-foreground font-semibold flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </a>
                  </div>
                )}

                {/* Submission Notes */}
                {selectedTask.submission?.notes && (
                  <div className="p-3 rounded-xl bg-background border border-border">
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold block mb-1">
                      Notes / Summary:
                    </span>
                    <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap font-sans">
                      {selectedTask.submission.notes}
                    </p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
                  <button
                    onClick={() => handleReviewSubmission('rejected')}
                    disabled={reviewing}
                    className="px-4 py-2 rounded-lg bg-red-900/40 hover:bg-red-800/60 border border-red-800 text-red-300 font-semibold flex items-center gap-1.5"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Request Revision</span>
                  </button>

                  <button
                    onClick={() => handleReviewSubmission('approved')}
                    disabled={reviewing}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-foreground font-semibold flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Approve Deliverable</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
      </div>
    </PortalDashboardLayout>
  );
};
