import React, { useState, useEffect } from 'react';
import { ShieldAlert, Search, Filter, Clock } from 'lucide-react';
import { PortalDashboardLayout } from '../../layouts/PortalDashboardLayout';
import api from '../../services/api';

export const SuperAdminAuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchAction, setSearchAction] = useState('/');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/superadmin/audit-logs', {
        params: { page, limit: 20, action: searchAction }
      });
      if (res.data?.success) {
        setLogs(res.data.logs || []);
        setTotalPages(res.data.totalPages || 1);
      }
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchLogs();
  };

  return (
    <PortalDashboardLayout role="superadmin">
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-purple-400" />
            <span>System Audit & Security Trail</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Immutable log of all administrative actions, consensus votes, member status transitions, and authentication events.
          </p>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-2 max-w-md">
          <input
            type="text"
            value={searchAction}
            onChange={(e) => setSearchAction(e.target.value)}
            placeholder="Filter by action (e.g. VOTE, VERIFY, SIGNUP, TEAM)..."
            className="flex-1 px-3.5 py-2 rounded-lg bg-background border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-secondary hover:bg-accent text-foreground text-xs font-semibold rounded-lg transition-colors"
          >
            Filter
          </button>
        </form>

        {/* Audit Table */}
        {loading ? (
          <div className="text-center py-16 text-xs text-muted-foreground">Loading audit records...</div>
        ) : logs.length === 0 ? (
          <div className="p-8 rounded-xl bg-card border border-border text-center text-xs text-muted-foreground">
            No audit records found.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full whitespace-nowrap text-left text-xs text-foreground">
              <thead className="bg-background text-muted-foreground uppercase tracking-wider text-[10px] border-b border-border">
                <tr>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Actor</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Target</th>
                  <th className="px-4 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 font-mono text-[11px]">
                {logs.map((log) => (
                  <tr key={log._id} className="hover:bg-secondary transition-colors">
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-foreground font-sans font-semibold">
                      {log.actorName || log.actor?.name || 'System'}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-secondary text-foreground">
                        {log.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-purple-400 font-semibold">{log.action}</td>
                    <td className="px-4 py-3 text-muted-foreground">{log.targetType}</td>
                    <td className="px-4 py-3 text-muted-foreground font-sans truncate max-w-xs">
                      {JSON.stringify(log.details)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PortalDashboardLayout>
  );
};
