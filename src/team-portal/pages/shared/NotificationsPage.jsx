import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Clock, ExternalLink } from 'lucide-react';
import { PortalDashboardLayout } from '../../layouts/PortalDashboardLayout';
import { usePortalAuth } from '../../context/PortalAuthContext';
import api from '../../services/api';

export const NotificationsPage = () => {
  const { memberUser, adminUser, superAdminUser } = usePortalAuth();
  const currentRole = superAdminUser ? 'superadmin' : adminUser ? 'admin' : 'member';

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
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  const handleMarkSingleRead = async (id) => {
    try {
      await api.put(`/profile/notifications/${id}/read`);
      await fetchNotifications();
    } catch (err) {
      console.error('Failed to mark as read:', err);
    }
  };

  return (
    <PortalDashboardLayout role={currentRole}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2">
              <Bell className="w-6 h-6 text-primary" />
              <span>In-App Notifications</span>
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Task updates, verification alerts, meeting reminders, and approval outcomes.
            </p>
          </div>

          <button
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary hover:bg-accent text-foreground text-xs font-semibold border border-border transition-colors self-start"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>Mark All as Read</span>
          </button>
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
                className={`p-4 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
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
                      <Link to={n.link} className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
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
