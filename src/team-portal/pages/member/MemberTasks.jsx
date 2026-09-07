import React, { useState, useEffect } from 'react';
import { CheckSquare, Upload, Link as LinkIcon, FileText, AlertCircle, CheckCircle2, Clock, X } from 'lucide-react';
import { PortalDashboardLayout } from '../../layouts/PortalDashboardLayout';
import api from '../../services/api';

export const MemberTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedTask, setSelectedTask] = useState(null);

  // Modal Submission form state
  const [submissionLink, setSubmissionLink] = useState('');
  const [submissionNotes, setSubmissionNotes] = useState('');
  const [submissionFile, setSubmissionFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');

  const fetchTasks = async () => {
    try {
      const res = await api.get('/member/tasks');
      if (res.data?.success) {
        setTasks(res.data.tasks || []);
      }
    } catch (err) {
      console.error('Failed to load tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleOpenSubmitModal = (task) => {
    setSelectedTask(task);
    setSubmissionLink(task.submission?.link || '');
    setSubmissionNotes(task.submission?.notes || '');
    setSubmissionFile(null);
    setSubmitError('');
    setSubmitSuccess('');
  };

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    if (!submissionLink && !submissionFile && !submissionNotes) {
      setSubmitError('Please provide at least a link, file, or explanation of your work.');
      return;
    }

    setSubmitting(true);
    setSubmitError('');

    try {
      const formData = new FormData();
      if (submissionLink) formData.append('link', submissionLink);
      if (submissionNotes) formData.append('notes', submissionNotes);
      if (submissionFile) formData.append('submissionFile', submissionFile);

      const res = await api.post(`/member/tasks/${selectedTask._id}/submit`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data?.success) {
        setSubmitSuccess('Your work has been submitted successfully! Admin will review it shortly.');
        await fetchTasks();
        setTimeout(() => {
          setSelectedTask(null);
        }, 1500);
      }
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to submit task. Please check details.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredTasks = tasks.filter((t) => {
    if (filter === 'all') return true;
    return t.status === filter;
  });

  return (
    <PortalDashboardLayout role="member">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2">
              <CheckSquare className="w-6 h-6 text-emerald-400" />
              <span>Assigned Deliverables</span>
            </h1>
            <p className="text-xs text-muted-foreground mt-1">Review deadlines, requirements, and submit deliverables.</p>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-card rounded-lg border border-border self-start">
            {['all', 'pending', 'submitted', 'approved'].map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold capitalize transition-colors ${
                  filter === tab ? 'bg-blue-600 text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Task Cards Grid */}
        {loading ? (
          <div className="text-center py-12 text-xs text-muted-foreground">Loading assignments...</div>
        ) : filteredTasks.length === 0 ? (
          <div className="p-8 rounded-xl bg-card border border-border text-center text-xs text-muted-foreground">
            No tasks found in category: <span className="font-semibold text-foreground">{filter}</span>.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTasks.map((task) => {
              const isOverdue = new Date(task.dueDate) < new Date() && task.status === 'pending';
              return (
                <div
                  key={task._id}
                  className="p-5 rounded-xl bg-card border border-border hover:border-border transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="text-sm font-bold text-foreground">{task.title}</h3>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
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
                      {task.description || 'No detailed instructions provided.'}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-border flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-[11px]">
                      <Clock className={`w-3.5 h-3.5 ${isOverdue ? 'text-red-400' : 'text-muted-foreground'}`} />
                      <span className={isOverdue ? 'text-red-400 font-semibold' : 'text-muted-foreground'}>
                        Due: {new Date(task.dueDate).toLocaleDateString()}
                      </span>
                    </div>

                    <button
                      onClick={() => handleOpenSubmitModal(task)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        task.status === 'approved'
                          ? 'bg-secondary text-muted-foreground hover:text-foreground'
                          : 'bg-emerald-600 hover:bg-emerald-500 text-foreground shadow-sm'
                      }`}
                    >
                      {task.status === 'approved'
                        ? 'View Submission'
                        : task.status === 'submitted'
                        ? 'Update Submission'
                        : 'Submit Work'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Task Submission Modal */}
        {selectedTask && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-card border border-border rounded-2xl p-6 shadow-2xl relative">
              <button
                onClick={() => setSelectedTask(null)}
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-base font-bold text-foreground mb-1">Submit Deliverable</h2>
              <p className="text-xs text-muted-foreground mb-4">{selectedTask.title}</p>

              {submitError && (
                <div className="mb-4 p-3 rounded-lg bg-red-950/60 border border-red-800 text-red-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              {submitSuccess && (
                <div className="mb-4 p-3 rounded-lg bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{submitSuccess}</span>
                </div>
              )}

              <form onSubmit={handleTaskSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">
                    Deliverable URL (Google Drive, GitHub, Figma, etc.)
                  </label>
                  <div className="relative">
                    <LinkIcon className="w-4 h-4 text-muted-foreground absolute left-3 top-2.5" />
                    <input
                      type="url"
                      value={submissionLink}
                      onChange={(e) => setSubmissionLink(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-lg bg-background border border-border text-foreground placeholder-slate-500 text-xs focus:outline-none focus:border-blue-500"
                      placeholder="https://drive.google.com/..."
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">
                    Or Upload File Attachment (ZIP, PDF, DOCX, PNG)
                  </label>
                  <input
                    type="file"
                    onChange={(e) => setSubmissionFile(e.target.files[0])}
                    className="w-full text-xs text-muted-foreground file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-secondary file:text-foreground hover:file:bg-accent cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">
                    Notes & Executive Summary
                  </label>
                  <textarea
                    rows={3}
                    value={submissionNotes}
                    onChange={(e) => setSubmissionNotes(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground placeholder-slate-500 text-xs focus:outline-none focus:border-blue-500 resize-none"
                    placeholder="Briefly describe the work completed, any milestones reached, or specific instructions for review..."
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
                  <button
                    type="button"
                    onClick={() => setSelectedTask(null)}
                    className="px-4 py-2 rounded-lg text-xs font-semibold text-muted-foreground hover:text-foreground"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-foreground text-xs font-semibold transition-colors shadow-md"
                  >
                    {submitting ? 'Submitting...' : 'Submit Deliverable'}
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
