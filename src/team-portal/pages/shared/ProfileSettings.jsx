import React, { useState, useCallback, useRef } from 'react';
import Cropper from 'react-easy-crop';
import { Camera, Save, User, Lock, Loader2, Image as ImageIcon, X } from 'lucide-react';
import { PortalDashboardLayout } from '../../layouts/PortalDashboardLayout';
import { usePortalAuth } from '../../context/PortalAuthContext';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import api from '../../services/api';

const getCroppedImg = async (imageSrc, pixelCrop) => {
  const image = new Image();
  image.src = imageSrc;
  await new Promise((resolve) => (image.onload = resolve));
  const canvas = document.createElement('canvas');
  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height
  );
  return new Promise((resolve) => {
    canvas.toBlob((file) => {
      resolve(file);
    }, 'image/jpeg');
  });
};

export const ProfileSettings = () => {
  const { activeUser, activeToken, refreshMemberProfile } = usePortalAuth();
  
  const [name, setName] = useState(activeUser?.name || '');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState('');

  // Image Cropping State
  const [imageSrc, setImageSrc] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const fileInputRef = useRef(null);

  const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const reader = new FileReader();
      reader.addEventListener('load', () => setImageSrc(reader.result));
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFeedback('');

    try {
      const formData = new FormData();
      if (name !== activeUser?.name) formData.append('name', name);
      if (password) formData.append('password', password);
      
      if (imageSrc && croppedAreaPixels) {
        const croppedBlob = await getCroppedImg(imageSrc, croppedAreaPixels);
        formData.append('profilePic', croppedBlob, 'profile.jpg');
      }

      if (formData.entries().next().done) {
        setFeedback('No changes to save.');
        setLoading(false);
        return;
      }

      const res = await api.put('/profile', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${activeToken}`
        }
      });

      if (res.data?.success) {
        setFeedback('Profile updated successfully!');
        setPassword('');
        setImageSrc(null); // Clear cropper on success
        if (activeUser?.role === 'member') {
           await refreshMemberProfile();
        }
      }
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  const serverUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
  const currentPic = activeUser?.profilePic && activeUser.profilePic !== '/default-avatar.png'
    ? activeUser.profilePic.startsWith('http') ? activeUser.profilePic : `${serverUrl}${activeUser.profilePic}`
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(activeUser?.name || 'User')}&background=1e293b&color=cbd5e1`;

  return (
    <PortalDashboardLayout role={activeUser?.role || 'member'}>
      <div className="max-w-2xl mx-auto space-y-6 pb-20">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2">
            <User className="w-6 h-6 text-primary" />
            <span>Profile Settings</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Update your personal details, credentials, and profile picture.
          </p>
        </div>

        {feedback && (
          <div className="p-3 rounded-lg bg-primary/10 border border-primary/30 text-primary text-xs font-semibold">
            {feedback}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Avatar</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 flex flex-col items-center sm:items-start sm:flex-row gap-6">
              {!imageSrc && (
                <div className="relative group">
                  <img src={currentPic} alt="Profile" className="w-24 h-24 rounded-full object-cover border-2 border-border" />
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity"
                  >
                    <Camera className="w-6 h-6 text-white" />
                  </div>
                </div>
              )}
              
              <div className="flex-1 w-full space-y-4">
                <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileChange} />
                {!imageSrc ? (
                  <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
                    <ImageIcon className="w-4 h-4 mr-2" />
                    Upload New Picture
                  </Button>
                ) : (
                  <div className="space-y-2">
                    <div className="relative w-full h-64 bg-black rounded-xl overflow-hidden border border-border">
                      <Cropper
                        image={imageSrc}
                        crop={crop}
                        zoom={zoom}
                        aspect={1}
                        cropShape="round"
                        showGrid={false}
                        onCropChange={setCrop}
                        onCropComplete={onCropComplete}
                        onZoomChange={setZoom}
                      />
                      {/* Dismiss button — top-right corner of cropper */}
                      <button
                        type="button"
                        onClick={() => setImageSrc(null)}
                        className="absolute top-2 right-2 z-10 w-7 h-7 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-colors backdrop-blur-sm"
                        title="Cancel crop"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-[10px] text-muted-foreground text-center">Scroll to zoom · Drag to reposition</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Personal Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">Full Name</label>
                <Input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">Email Address</label>
                <Input type="email" value={activeUser?.email} disabled className="opacity-50 cursor-not-allowed" />
                <p className="text-[10px] text-muted-foreground mt-1">Email cannot be changed.</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Security</CardTitle>
            </CardHeader>
            <CardContent>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">New Password (Optional)</label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Leave blank to keep current"
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" disabled={loading} className="w-full sm:w-auto">
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </PortalDashboardLayout>
  );
};
