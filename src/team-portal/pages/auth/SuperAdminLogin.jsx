import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, AlertCircle, KeyRound, Eye, EyeOff } from 'lucide-react';
import { PortalAuthLayout } from '../../layouts/PortalAuthLayout';
import { usePortalAuth } from '../../context/PortalAuthContext';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Label } from '../../components/ui/Label';
import { Separator } from '../../components/ui/Separator';
import api from '../../services/api';

export const SuperAdminLogin = () => {
  const navigate = useNavigate();
  const { loginSuperAdmin } = usePortalAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/auth/login/superadmin', formData);
      if (res.data?.success) {
        loginSuperAdmin(res.data.token, res.data.user);
        navigate('/dashboard/superadmin');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Super Admin authentication failed. Insufficient clearance.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PortalAuthLayout
      title="Super Admin Terminal"
      subtitle="Highest level system security gateway. Multi-factor verified."
      role="superadmin"
    >
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Super Admin Email */}
        <div className="space-y-1.5">
          <Label htmlFor="sa-email">Super Admin Identifier</Label>
          <div className="relative">
            <Mail className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              id="sa-email"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="pl-9 focus-visible:ring-purple-500/50"
              placeholder="write your mail"
            />
          </div>
        </div>

        {/* Master Passphrase */}
        <div className="space-y-1.5">
          <Label htmlFor="sa-password">Master Passphrase</Label>
          <div className="relative">
            <Lock className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              id="sa-password"
              type={showPassword ? "text" : "password"}
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="pl-9 pr-10 focus-visible:ring-purple-500/50"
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
          className="w-full mt-2 bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/20 border border-purple-500/30"
        >
          <KeyRound className="w-4 h-4" />
          <span>{loading ? 'Decrypting Clearance…' : 'Authorize Terminal'}</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </form>

      <div className="mt-6 space-y-3">
        <Separator />
        <p className="text-[11px] text-muted-foreground text-center">
          Tip: Default seeded root credentials are available in server logs during initial bootstrap.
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
