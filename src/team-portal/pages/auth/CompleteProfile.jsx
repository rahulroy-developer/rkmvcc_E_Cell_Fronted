import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Camera, Upload, ArrowRight, AlertCircle } from 'lucide-react';
import { PortalAuthLayout } from '../../layouts/PortalAuthLayout';
import { Button } from '../../components/ui/Button';
import { usePortalAuth } from '../../context/PortalAuthContext';
import api from '../../services/api';

export const CompleteProfile = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { memberUser, refreshMemberProfile } = usePortalAuth();
  const email = location.state?.email || memberUser?.email || '';

  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!photoFile) {
      setError('Please select an official portrait photo to complete your profile.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const data = new FormData();
      data.append('email', email);
      data.append('pic', photoFile);

      const res = await api.post('/auth/complete-profile', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data?.success) {
        await refreshMemberProfile();
        navigate('/team-portal/pending-verification', { state: { email } });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload photo. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PortalAuthLayout
      title="Complete Your Profile"
      subtitle="An official portrait photograph is mandatory for your digital ID card and roster verification."
      role="member"
    >
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 text-center">
        <div className="p-6 rounded-2xl bg-background border border-border flex flex-col items-center">
          <div className="relative group cursor-pointer">
            <div className="w-32 h-32 rounded-2xl border-2 border-dashed border-border hover:border-emerald-500 overflow-hidden bg-card flex items-center justify-center transition-colors">
              {photoPreview ? (
                <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <div className="text-center p-3">
                  <Camera className="w-8 h-8 mx-auto text-muted-foreground group-hover:text-emerald-400 transition-colors" />
                  <span className="text-xs text-muted-foreground block mt-2 font-medium">Click to select photo</span>
                </div>
              )}
            </div>
            <input
              type="file"
              required
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoChange}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
          </div>

          <div className="mt-4 text-xs text-muted-foreground max-w-xs leading-relaxed">
            Please provide a clear front-facing portrait. This will appear on your official Digital ID card and public verification badge.
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={loading || !photoFile}
          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 border border-emerald-500/30"
        >
          <Upload className="w-4 h-4" />
          <span>{loading ? 'Saving Profile…' : 'Upload & Submit for Verification'}</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </form>
    </PortalAuthLayout>
  );
};
