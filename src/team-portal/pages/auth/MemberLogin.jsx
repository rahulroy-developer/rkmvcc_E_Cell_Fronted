import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { PortalAuthLayout } from '../../layouts/PortalAuthLayout';
import { usePortalAuth } from '../../context/PortalAuthContext';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Label } from '../../components/ui/Label';
import { Separator } from '../../components/ui/Separator';
import api from '../../services/api';

export const MemberLogin = () => {
  const navigate = useNavigate();
  const { loginMember } = usePortalAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/auth/login/member', formData);
      if (res.data?.success) {
        loginMember(res.data.token, res.data.user);
        navigate('/dashboard/member');
      }
    } catch (err) {
      const data = err.response?.data;
      if (data?.status === 'pending_verification') {
        navigate('/pending-verification', { state: { email: formData.email } });
      } else if (data?.profileComplete === false) {
        navigate('/complete-profile', { state: { email: formData.email } });
      } else {
        setError(data?.message || 'Authentication failed. Please check your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <PortalAuthLayout
      title="Member Login"
      subtitle="Sign in to your member workspace using your registered credentials."
      role="member"
    >
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email */}
        <div className="space-y-1.5">
          <Label htmlFor="member-email">Email Address</Label>
          <div className="relative">
            <Mail className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              id="member-email"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="pl-9"
              placeholder="write your mail"
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <Label htmlFor="member-password">Password</Label>
          <div className="relative">
            <Lock className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              id="member-password"
              type={showPassword ? "text" : "password"}
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="pl-9 pr-10"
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
          className="w-full mt-2 bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 border border-emerald-500/30"
        >
          <span>{loading ? 'Authenticating…' : 'Sign In as Member'}</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </form>

      <div className="mt-6 space-y-3">
        <Separator />
        <p className="text-xs text-muted-foreground text-center">
          Need an account?{' '}
          <Link to="/signup" className="text-emerald-400 hover:underline font-semibold">
            Apply as Normal Member
          </Link>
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
