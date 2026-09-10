import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Globe, Lock, Upload, ArrowRight, AlertCircle, Users } from 'lucide-react';
import { PortalAuthLayout } from '../../layouts/PortalAuthLayout';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Label } from '../../components/ui/Label';
import { Separator } from '../../components/ui/Separator';
import api from '../../services/api';

const InstagramIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
  </svg>
);

/** Reusable icon-prefixed input field */
const IconInput = ({ icon: Icon, id, label, required, ...inputProps }) => (
  <div className="space-y-1">
    <Label htmlFor={id} className="text-xs font-semibold text-foreground">
      {label} {required && <span className="text-muted-foreground font-normal">*</span>}
    </Label>
    <div className="relative">
      <Icon className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
      <Input id={id} required={required} className="pl-8 h-9 text-xs" {...inputProps} />
    </div>
  </div>
);

export const MemberSignup = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    linkedin: '',
    instagram: '',
    whyJoinUs: '',
    teamId: '',
    password: '',
    confirmPassword: ''
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTeams = async () => {
      try {
        const res = await api.get('/public/teams-list');
        if (res.data?.success) {
          setTeams(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load teams:', err);
      }
    };
    fetchTeams();
  }, []);

  const set = (key) => (e) => setFormData((prev) => ({ ...prev, [key]: e.target.value }));

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (formData.whyJoinUs.trim().length < 20) {
      setError('Please provide at least 20 characters explaining why you want to join us.');
      return;
    }

    setLoading(true);
    try {
      const data = new FormData();
      Object.keys(formData).forEach((key) => data.append(key, formData[key]));
      if (photoFile) data.append('pic', photoFile);

      const res = await api.post('/auth/signup', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data?.success) {
        if (photoFile) {
          navigate('/pending-verification', {
            state: { email: formData.email, name: formData.name }
          });
        } else {
          navigate('/complete-profile', {
            state: { email: formData.email, name: formData.name }
          });
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed. Please review your information.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PortalAuthLayout
      title="Member Application"
      subtitle="Complete this application to join the RKMVCC Entrepreneurship Cell."
      role="member"
      maxWidth="max-w-3xl lg:max-w-4xl"
    >
      {error && (
        <div className="mb-3 p-2.5 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 items-start">
        {/* Left Column: Personal & Contact Coordinates */}
        <div className="space-y-2.5">
          {/* Compact Photo & Name Row */}
          <div className="flex items-center gap-3">
            <div className="relative group cursor-pointer shrink-0">
              <div className="w-12 h-12 rounded-full border-2 border-dashed border-border hover:border-emerald-500 overflow-hidden bg-secondary flex items-center justify-center transition-colors shadow-sm">
                {photoPreview ? (
                  <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center">
                    <Upload className="w-4 h-4 mx-auto text-muted-foreground group-hover:text-emerald-400 transition-colors" />
                    <span className="text-[8px] text-muted-foreground block font-medium">Photo</span>
                  </div>
                )}
              </div>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
                title="Upload Photo (Optional)"
              />
            </div>
            <div className="flex-1 min-w-0">
              <IconInput icon={User} id="signup-name" label="Full Name" required type="text"
                value={formData.name} onChange={set('name')} placeholder="e.g. Rahul Sharma" />
            </div>
          </div>

          <IconInput icon={Mail} id="signup-email" label="Email Address" required type="email"
            value={formData.email} onChange={set('email')} placeholder="student@rkmvcc.ac.in" />

          <div className="grid grid-cols-2 gap-2.5">
            <IconInput icon={Phone} id="signup-mobile" label="Mobile" required type="tel"
              value={formData.mobile} onChange={set('mobile')} placeholder="+91 9876543210" />
            <IconInput icon={InstagramIcon} id="signup-instagram" label="Instagram" required type="text"
              value={formData.instagram} onChange={set('instagram')} placeholder="@username" />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <IconInput icon={Globe} id="signup-linkedin" label="LinkedIn URL" required type="url"
              value={formData.linkedin} onChange={set('linkedin')} placeholder="linkedin.com/in/..." />
            
            <div className="space-y-1">
              <Label htmlFor="signup-team" className="text-xs font-semibold text-foreground">
                Join a Team
              </Label>
              <div className="relative">
                <Users className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  id="signup-team"
                  value={formData.teamId}
                  onChange={set('teamId')}
                  className="w-full h-9 pl-8 pr-3 text-xs rounded-lg bg-background border border-input text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring transition-colors shadow-sm appearance-none"
                >
                  <option value="">No Team (General)</option>
                  {teams.map(team => (
                    <option key={team._id} value={team._id}>{team.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Statement, Passwords & Actions */}
        <div className="space-y-2.5 flex flex-col justify-between h-full">
          {/* Statement of purpose */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <Label htmlFor="signup-why" className="text-xs font-semibold text-foreground">
                Why do you want to join us? <span className="text-muted-foreground font-normal">*</span>
              </Label>
              <span className="text-[9px] text-muted-foreground font-mono">Min 20 chars</span>
            </div>
            <textarea
              id="signup-why"
              required
              rows={3}
              value={formData.whyJoinUs}
              onChange={set('whyJoinUs')}
              className="w-full p-2.5 rounded-lg bg-background border border-input text-foreground placeholder:text-muted-foreground text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring transition-colors resize-none shadow-sm"
              placeholder="Describe your interests in entrepreneurship, past projects, or what you hope to contribute..."
            />
          </div>

          {/* Passwords side by side */}
          <div className="grid grid-cols-2 gap-2.5">
            <IconInput icon={Lock} id="signup-password" label="Password" required type="password"
              value={formData.password} onChange={set('password')} placeholder="••••••••" />
            <IconInput icon={Lock} id="signup-confirm" label="Confirm Password" required type="password"
              value={formData.confirmPassword} onChange={set('confirmPassword')} placeholder="••••••••" />
          </div>

          {/* Submission and Login Link */}
          <div className="pt-1">
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-9 sm:h-10 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 border border-emerald-500/30 active:scale-[0.98] transition-all"
            >
              <span>{loading ? 'Submitting Application…' : 'Submit Application'}</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>

            <div className="mt-2 text-center">
              <p className="text-[11px] text-muted-foreground">
                Already registered?{' '}
                <Link to="/login/member" className="text-emerald-400 hover:underline font-semibold">
                  Member Login
                </Link>
              </p>
            </div>
          </div>
        </div>
      </form>
    </PortalAuthLayout>
  );
};
