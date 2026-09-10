import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Clock, ExternalLink, ArrowLeft, Trash2 } from 'lucide-react';
import { PortalDashboardLayout } from '../../layouts/PortalDashboardLayout';
import { usePortalAuth } from '../../context/PortalAuthContext';
import api from '../../services/api';

export const NotificationsPage = () => {
  const { memberUser, adminUser, superAdminUser, refreshMemberProfile } = usePortalAuth();
  const currentRole = superAdminUser ? 'superadmin' : adminUser ? 'admin' : 'member';
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/profile/notifications');
      if (res.data?.success) {
        setNotifications(res.data.notifications || []);
      }
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await api.put('/profile/notifications/mark-all-read');
      await fetchNotifications();
      window.dispatchEvent(new Event('notificationsUpdated'));
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  const handleMarkSingleRead = async (id) => {
    try {
      await api.put(`/profile/notifications/${id}/read`);
      await fetchNotifications();
      window.dispatchEvent(new Event('notificationsUpdated'));
    } catch (err) {
      console.error('Failed to mark as read:', err);
    }
  };

  const handleClearNotifications = async () => {
    try {
      await api.delete('/profile/notifications/clear-all');
      setNotifications([]);
      window.dispatchEvent(new Event('notificationsUpdated'));
    } catch (err) {
      console.error('Failed to clear notifications:', err);
    }
  };

  return (
    <PortalDashboardLayout role={currentRole}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button onClick={() => navigate(-1)} className="p-1.5 hover:bg-secondary rounded-full transition-colors flex items-center gap-1 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm font-medium pr-2">Back</span>
          </button>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleClearNotifications}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-destructive/10 hover:bg-destructive/20 text-destructive text-xs font-semibold transition-all active:scale-95 min-h-[42px]"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
            <button
              onClick={handleMarkAllRead}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-secondary hover:bg-accent text-foreground text-xs font-semibold border border-border transition-all active:scale-95 min-h-[42px]"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark Read</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-16 text-xs text-muted-foreground">Loading notifications...</div>
        ) : notifications.length === 0 ? (
          <div className="p-8 rounded-xl bg-card border border-border text-center text-xs text-muted-foreground">
            No notifications on your feed.
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => (
              <div
                key={n._id}
                onClick={() => !n.read && handleMarkSingleRead(n._id)}
                className={`p-4 rounded-2xl border transition-all active:scale-[0.99] flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  n.read
                    ? 'bg-card border-border text-muted-foreground opacity-80'
                    : 'bg-card border-primary/50 text-foreground shadow-md cursor-pointer hover:border-primary'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`p-2 rounded-lg mt-0.5 ${
                      n.read ? 'bg-secondary text-muted-foreground' : 'bg-primary/10 text-primary'
                    }`}
                  >
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className={`text-xs font-bold ${n.read ? 'text-foreground' : 'text-foreground'}`}>{n.title}</h3>
                    <p className={`text-xs mt-0.5 ${n.read ? 'text-muted-foreground' : 'text-foreground/90'}`}>{n.message}</p>
                    <span className="text-[10px] text-muted-foreground mt-1 block">
                      {new Date(n.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>

                {n.link && (
                  <div className="self-start sm:self-auto">
                    {n.link.startsWith('http') ? (
                      <a
                        href={n.link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                      >
                        <span>Open Link</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <Link
                        to={n.link}
                        onClick={() => {
                          if (memberUser) refreshMemberProfile?.();
                        }}
                        className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                      >
                        <span>View Page</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </PortalDashboardLayout>
  );
};
