import React, { useState, useEffect } from 'react';
import { UserCheck, Shield, ShieldAlert, ArrowUpRight, ArrowDownRight, CheckCircle2, Search } from 'lucide-react';
import { PortalDashboardLayout } from '../../layouts/PortalDashboardLayout';
import api from '../../services/api';

export const SuperAdminRoles = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('/');
  const [feedback, setFeedback] = useState('/');
  const [updatingId, setUpdatingId] = useState(null);

  const fetchMembers = async () => {
    try {
      const res = await api.get('/admin/members?status=active&limit=100');
      if (res.data?.success) {
        setMembers(res.data.members || []);
      }
    } catch (err) {
      console.error('Failed to load members for roles:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    setUpdatingId(userId);
    setFeedback('/');
    try {
      const res = await api.post(`/superadmin/members/${userId}/role`, { role: newRole });
      if (res.data?.success) {
        setFeedback(res.data.message);
        await fetchMembers();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to modify role.');
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredMembers = members.filter(
    (m) =>
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase()) ||
      (m.ecellId && m.ecellId.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <PortalDashboardLayout role="superadmin">
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2">
            <UserCheck className="w-6 h-6 text-emerald-400" />
            <span>Role Elevation & Assignment Desk</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Elevate verified Normal Members to Admin rank or adjust administrative assignments.
          </p>
        </div>

        {feedback && (
          <div className="p-3 rounded-lg bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {/* Search */}
        <div className="max-w-md">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search member by name, email, or E-Cell ID..."
            className="w-full px-3.5 py-2 rounded-lg bg-card border border-border text-xs text-foreground placeholder-slate-500 focus:outline-none focus:border-purple-500"
          />
        </div>

        {/* Member Table */}
        {loading ? (
          <div className="text-center py-16 text-xs text-muted-foreground">Loading roster...</div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full whitespace-nowrap text-left text-xs text-foreground">
              <thead className="bg-background text-muted-foreground uppercase tracking-wider text-[10px] border-b border-border">
                <tr>
                  <th className="px-4 py-3">Member</th>
                  <th className="px-4 py-3">E-Cell ID</th>
                  <th className="px-4 py-3">Current Role</th>
                  <th className="px-4 py-3 text-right">Role Elevation Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredMembers.map((m) => (
                  <tr key={m._id} className="hover:bg-secondary transition-colors">
                    <td className="px-4 py-3">
                      <div>
                        <span className="font-semibold text-foreground block">{m.name}</span>
                        <span className="text-[10px] text-muted-foreground block">{m.email}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-emerald-400 font-semibold">
                      {m.ecellId}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          m.role === 'superadmin'
                            ? 'bg-purple-500/10 text-purple-400 border border-purple-500/30'
                            : m.role === 'admin'
                            ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30'
                            : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                        }`}
                      >
                        {m.role === 'superadmin' ? 'Super Admin' : m.role === 'admin' ? 'Admin' : 'Normal Member'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {m.role === 'superadmin' ? (
                        <span className="text-[11px] text-muted-foreground italic">Root Authority</span>
                      ) : m.role === 'admin' ? (
                        <button
                          onClick={() => handleRoleChange(m._id, 'member')}
                          disabled={updatingId === m._id}
                          className="px-3 py-1 rounded bg-secondary hover:bg-amber-950/50 hover:text-amber-300 text-foreground text-[11px] font-semibold border border-border transition-colors inline-flex items-center gap-1"
                        >
                          <ArrowDownRight className="w-3.5 h-3.5 text-amber-400" />
                          <span>Demote to Member</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => handleRoleChange(m._id, 'admin')}
                          disabled={updatingId === m._id}
                          className="px-3 py-1 rounded bg-blue-600 hover:bg-blue-500 text-foreground text-[11px] font-semibold transition-colors inline-flex items-center gap-1 shadow-md shadow-blue-600/20"
                        >
                          <ArrowUpRight className="w-3.5 h-3.5" />
                          <span>Elevate to Admin</span>
                        </button>
                      )}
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
