import React, { useState, useEffect } from 'react';
import { CheckSquare, Upload, Link as LinkIcon, FileText, AlertCircle, CheckCircle2, Clock, X } from 'lucide-react';
import { PortalDashboardLayout } from '../../layouts/PortalDashboardLayout';
import { Skeleton } from '@/components/ui/skeleton';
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
      <div className="space-y-3 sm:space-y-5">
        {/* Mobile Header & Segmented Filter Control */}
        <div className="flex flex-col gap-2 sm:gap-3">
          {/* Removed Heading */}

          {/* iOS-Style Segmented Control */}
          <div className="w-full p-1 bg-secondary/80 backdrop-blur-md rounded-2xl border border-border/70 flex items-center gap-1 shadow-inner overflow-x-auto no-scrollbar">
            {[
              { id: 'all', label: 'All', count: tasks.length },
              { id: 'pending', label: 'Pending', count: tasks.filter((t) => t.status === 'pending').length },
              { id: 'submitted', label: 'Submitted', count: tasks.filter((t) => t.status === 'submitted').length },
              { id: 'approved', label: 'Approved', count: tasks.filter((t) => t.status === 'approved').length },
            ].map((tab) => {
              const isActive = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={`flex-1 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold transition-all whitespace-nowrap active:scale-95 flex items-center justify-center gap-1 sm:gap-1.5 min-h-[34px] sm:min-h-[38px] ${
                    isActive
                      ? 'bg-card text-foreground shadow-sm border border-border/80 ring-1 ring-black/5 dark:ring-white/5'
                      : 'text-muted-foreground hover:text-foreground hover:bg-card/40'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className={`text-[9.5px] sm:text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    isActive ? 'bg-primary/15 text-primary font-bold' : 'bg-muted/80 text-muted-foreground'
                  }`}>
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Task Cards Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="rounded-3xl bg-card border border-border p-4 sm:p-5 shadow-sm space-y-4">
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <Skeleton className="h-5 w-2/3 rounded-md" />
                    <Skeleton className="h-5 w-16 rounded-full shrink-0" />
                  </div>
                  <Skeleton className="h-3 w-full rounded-md" />
                  <Skeleton className="h-3 w-4/5 rounded-md" />
                </div>
                <div className="pt-3 border-t border-border/60 space-y-3">
                  <Skeleton className="h-6 w-32 rounded-xl" />
                  <Skeleton className="h-11 w-full rounded-2xl" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="p-8 sm:p-12 rounded-3xl bg-card/60 border border-border/80 text-center space-y-2 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-secondary border border-border/70 flex items-center justify-center mx-auto text-muted-foreground shadow-sm">
              <CheckSquare className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-foreground">No tasks in {filter}</h3>
            <p className="text-xs text-muted-foreground max-w-xs mx-auto">
              Everything in this category is currently clear. Switch tabs or check back later!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
            {filteredTasks.map((task) => {
              const isOverdue = new Date(task.dueDate) < new Date() && task.status === 'pending';
              const dueDateObj = new Date(task.dueDate);
              const formattedDate = dueDateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

              return (
                <div
                  key={task._id}
                  className="rounded-3xl bg-gradient-to-b from-card to-card/90 border border-border/80 p-4 sm:p-5 shadow-sm space-y-4 hover:border-border transition-all flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    {/* Top Row: Title & Status Chip */}
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-base font-bold text-foreground leading-snug tracking-tight">
                        {task.title}
                      </h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0 shadow-sm ${
                          task.status === 'approved'
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            : task.status === 'submitted'
                            ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                            : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                        }`}
                      >
                        {task.status}
                      </span>
                    </div>

                    {/* Task Description */}
                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
                      {task.description || 'No detailed instructions provided.'}
                    </p>
                  </div>

                  {/* Bottom Action Section */}
                  <div className="pt-3 border-t border-border/60 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-secondary/80 border border-border/60 text-[11px] font-mono shadow-sm">
                        <Clock className={`w-3.5 h-3.5 shrink-0 ${isOverdue ? 'text-destructive' : 'text-muted-foreground'}`} />
                        <span className={isOverdue ? 'text-destructive font-bold' : 'text-muted-foreground'}>
                          Due {formattedDate}
                        </span>
                      </div>

                      {isOverdue && (
                        <span className="text-[10px] font-bold text-destructive px-2 py-0.5 rounded-full bg-destructive/10 border border-destructive/20">
                          Past Due
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenSubmitModal(task)}
                      className={`w-full py-3 px-4 rounded-2xl font-bold text-xs transition-all active:scale-[0.98] min-h-[44px] flex items-center justify-center gap-2 shadow-sm ${
                        task.status === 'approved'
                          ? 'bg-secondary hover:bg-accent text-muted-foreground hover:text-foreground border border-border'
                          : task.status === 'submitted'
                          ? 'bg-secondary hover:bg-accent text-foreground border border-border'
                          : 'bg-primary hover:opacity-90 text-primary-foreground shadow-md shadow-primary/20'
                      }`}
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {task.status === 'approved'
                          ? 'View Verified Submission'
                          : task.status === 'submitted'
                          ? 'Update Submitted Work'
                          : 'Submit Work'}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Task Submission Modal — Bottom sheet on mobile, centered modal on desktop */}
        {selectedTask && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150">
            <div className="fixed inset-0" onClick={() => setSelectedTask(null)} />
            <div className="relative z-10 w-full max-w-lg bg-card border border-border rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 shadow-2xl max-h-[90dvh] overflow-y-auto animate-in slide-in-from-bottom duration-200">
              <div className="w-12 h-1.5 bg-muted rounded-full mx-auto mb-3 sm:hidden" />
              <button
                onClick={() => setSelectedTask(null)}
                className="absolute top-4 right-4 p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary active:scale-95 transition-transform"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-base font-bold text-foreground mb-0.5">Submit Deliverable</h2>
              <p className="text-xs text-muted-foreground mb-4 truncate pr-8">{selectedTask.title}</p>

              {submitError && (
                <div className="mb-4 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              {submitSuccess && (
                <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{submitSuccess}</span>
                </div>
              )}

              <form onSubmit={handleTaskSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">
                    Deliverable URL (Google Drive, GitHub, Figma, etc.)
                  </label>
                  <div className="relative">
                    <LinkIcon className="w-4 h-4 text-muted-foreground absolute left-3 top-3" />
                    <input
                      type="url"
                      value={submissionLink}
                      onChange={(e) => setSubmissionLink(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground text-sm sm:text-xs focus:outline-none focus:border-primary min-h-[42px]"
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
                    className="w-full text-xs text-muted-foreground file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-secondary file:text-foreground hover:file:bg-accent cursor-pointer"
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
                    className="w-full p-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground text-sm sm:text-xs focus:outline-none focus:border-primary resize-none"
                    placeholder="Briefly describe the work completed, any milestones reached, or specific instructions for review..."
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
                  <button
                    type="button"
                    onClick={() => setSelectedTask(null)}
                    className="w-1/2 sm:w-auto px-4 py-2.5 rounded-xl text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors min-h-[40px]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-1/2 sm:w-auto px-4 py-2.5 rounded-xl bg-primary hover:opacity-90 disabled:opacity-50 text-primary-foreground text-xs font-semibold transition-all shadow-sm active:scale-95 min-h-[40px]"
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
