import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, AlertCircle, Shield, Eye, EyeOff } from 'lucide-react';
import { PortalAuthLayout } from '../../layouts/PortalAuthLayout';
import { usePortalAuth } from '../../context/PortalAuthContext';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Label } from '../../components/ui/Label';
import { Separator } from '../../components/ui/Separator';
import api from '../../services/api';

export const AdminLogin = () => {
  const navigate = useNavigate();
  const { loginAdmin } = usePortalAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/auth/login/admin', formData);
      if (res.data?.success) {
        loginAdmin(res.data.token, res.data.user);
        navigate('/dashboard/admin');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Admin authentication failed. Ensure you possess active admin privileges.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PortalAuthLayout
      title="Admin Command Desk"
      subtitle="Administrative credentials required. All actions are logged and audited."
      role="admin"
    >
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Admin Email */}
        <div className="space-y-1.5">
          <Label htmlFor="admin-email">Admin Email</Label>
          <div className="relative">
            <Mail className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              id="admin-email"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="pl-9 focus-visible:ring-blue-500/50"
              placeholder="write your mail"
            />
          </div>
        </div>

        {/* Security Password */}
        <div className="space-y-1.5">
          <Label htmlFor="admin-password">Security Password</Label>
          <div className="relative">
            <Lock className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              id="admin-password"
              type={showPassword ? "text" : "password"}
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="pl-9 pr-10 focus-visible:ring-blue-500/50"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={loading}
          className="w-full mt-2 bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20 border border-blue-500/30"
        >
          <Shield className="w-4 h-4" />
          <span>{loading ? 'Verifying…' : 'Access Admin Desk'}</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </form>

      <div className="mt-6 space-y-3">
        <Separator />
        <p className="text-[11px] text-muted-foreground text-center">
          Admin accounts are elevated exclusively by the Super Admin. No self-service registration.
        </p>
        <div className="text-center">
          <Link to="/" className="text-[11px] text-muted-foreground hover:text-foreground transition-colors">
            ← Switch portal tier
          </Link>
        </div>
      </div>
    </PortalAuthLayout>
  );
};
