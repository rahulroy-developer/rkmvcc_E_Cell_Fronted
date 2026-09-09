import React, { useState, useCallback, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Cropper from 'react-easy-crop';
import { Camera, Save, User, Loader2, Image as ImageIcon, X, Pen, ArrowLeft, LogOut, Key, Globe, Link2, Plus, Trash2, Edit2 } from 'lucide-react';
import { FaGithub, FaLinkedin, FaInstagram, FaTwitter, FaFacebook } from 'react-icons/fa';
import { PortalDashboardLayout } from '../../layouts/PortalDashboardLayout';
import { usePortalAuth } from '../../context/PortalAuthContext';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import api, { getServerUrl } from '../../services/api';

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
  const navigate = useNavigate();
  const { activeUser, activeToken, refreshMemberProfile, updateActiveUser, logout } = usePortalAuth();
  
  const [name, setName] = useState(activeUser?.name || '/');
  const [socialHandles, setSocialHandles] = useState(activeUser?.socialHandles || []);

  // On mount, fetch live full profile from GET /profile (works for all roles: member, admin, superadmin)
  React.useEffect(() => {
    const fetchLiveProfile = async () => {
      try {
        const res = await api.get('/profile');
        if (res.data?.success && res.data.user) {
          updateActiveUser?.(res.data.user);
          setName(res.data.user.name || '/');
          let handles = res.data.user.socialHandles || [];
          if (handles.length === 0) {
            if (res.data.user.linkedin) {
              handles.push({ platform: 'linkedin', url: res.data.user.linkedin, isHidden: false });
            }
            if (res.data.user.instagram) {
              handles.push({ platform: 'instagram', url: res.data.user.instagram, isHidden: false });
            }
          }
          setSocialHandles(handles);
        }
      } catch (err) {
        console.warn('Failed to fetch full user profile:', err);
      }
    };
    fetchLiveProfile();
  }, []);

  // Sync state whenever activeUser changes/loads
  React.useEffect(() => {
    if (activeUser) {
      setName(activeUser.name || '/');
      let handles = activeUser.socialHandles || [];
      if (handles.length === 0) {
        if (activeUser.linkedin) {
          handles = [...handles, { platform: 'linkedin', url: activeUser.linkedin, isHidden: false }];
        }
        if (activeUser.instagram) {
          handles = [...handles, { platform: 'instagram', url: activeUser.instagram, isHidden: false }];
        }
      }
      setSocialHandles(handles);
    }
  }, [activeUser]);
  
  const [password, setPassword] = useState('/');
  const [oldPassword, setOldPassword] = useState('/');
  
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState('/');

  // Password Modal State
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [modalOldPassword, setModalOldPassword] = useState('/');
  const [modalNewPassword, setModalNewPassword] = useState('/');
  const [modalConfirmPassword, setModalConfirmPassword] = useState('/');
  const [passwordError, setPasswordError] = useState('/');

  // Image Cropping State
  const [imageSrc, setImageSrc] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const fileInputRef = useRef(null);

  // Social Modal State
  const [socialModalOpen, setSocialModalOpen] = useState(false);
  const [editingSocialIndex, setEditingSocialIndex] = useState(null);
  const [socialForm, setSocialForm] = useState({ platform: 'linkedin', url: '/', isHidden: false });

  const PLATFORMS = [
    { id: 'github', label: 'GitHub', icon: FaGithub },
    { id: 'linkedin', label: 'LinkedIn', icon: FaLinkedin },
    { id: 'instagram', label: 'Instagram', icon: FaInstagram },
    { id: 'twitter', label: 'Twitter', icon: FaTwitter },
    { id: 'facebook', label: 'Facebook', icon: FaFacebook },
    { id: 'website', label: 'Website', icon: Globe },
    { id: 'other', label: 'Other', icon: Link2 }
  ];

  const getPlatformIcon = (id) => {
    const plat = PLATFORMS.find(p => p.id === id);
    return plat ? plat.icon : Link2;
  };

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

  const handlePasswordModalSubmit = () => {
    if (modalNewPassword !== modalConfirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }
    if (modalNewPassword.length > 0 && modalNewPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters.');
      return;
    }
    setPasswordError('/');
    setPassword(modalNewPassword);
    setOldPassword(modalOldPassword);
    setPasswordModalOpen(false);
    setFeedback('Password staged for change. Click Save Changes to apply.');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFeedback('/');

    try {
      const formData = new FormData();
      if (name !== activeUser?.name) formData.append('name', name);
      formData.append('socialHandles', JSON.stringify(socialHandles));
      
      if (password) {
        formData.append('password', password);
        if (oldPassword) formData.append('oldPassword', oldPassword);
      }
      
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
        setPassword('/');
        setOldPassword('/');
        setModalOldPassword('/');
        setModalNewPassword('/');
        setModalConfirmPassword('/');
        setImageSrc(null); // Clear cropper on success
        if (res.data?.user) {
          updateActiveUser?.(res.data.user);
        }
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

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSaveSocial = () => {
    if (!socialForm.url) return;
    if (editingSocialIndex !== null) {
      const updated = [...socialHandles];
      updated[editingSocialIndex] = socialForm;
      setSocialHandles(updated);
    } else {
      setSocialHandles([...socialHandles, socialForm]);
    }
    setSocialModalOpen(false);
    setEditingSocialIndex(null);
  };

  const removeSocialHandle = (idx) => {
    setSocialHandles(socialHandles.filter((_, i) => i !== idx));
  };

  const serverUrl = getServerUrl();
  const currentPic = activeUser?.profilePic && activeUser.profilePic !== '/default-avatar.png'
    ? activeUser.profilePic.startsWith('http') ? activeUser.profilePic : `${serverUrl}${activeUser.profilePic}`
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(activeUser?.name || 'User')}&background=1e293b&color=cbd5e1`;

  return (
    <PortalDashboardLayout role={activeUser?.role || 'member'}>
      <div className="max-w-xl mx-auto space-y-6 relative">
        <div className="flex items-center">
          <button onClick={() => navigate(-1)} className="p-1.5 hover:bg-secondary rounded-full transition-colors flex items-center gap-1 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm font-medium pr-2">Back</span>
          </button>
        </div>

        {feedback && (
          <div className="p-3 rounded-lg bg-primary/10 border border-primary/30 text-primary text-xs font-semibold">
            {feedback}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left Column: Avatar & Basic Info */}
            <div className="space-y-4">
              <Card className="border-none shadow-none bg-transparent">
                <CardContent className="px-0 space-y-4 flex flex-col items-center sm:items-start sm:flex-row gap-4 pt-2">
                  {!imageSrc && (
                    <div className="relative self-center sm:self-start shrink-0">
                      <img src={currentPic} alt="Profile" className="w-16 h-16 rounded-full object-cover border-2 border-border shadow-sm" />
                      <button 
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="absolute bottom-0 right-0 p-1.5 bg-primary text-primary-foreground rounded-full shadow-md hover:scale-105 transition-transform"
                      >
                        <Pen className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                  
                  <div className="flex-1 w-full">
                    <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileChange} />
                    {imageSrc && (
                      <div className="space-y-2">
                        <div className="relative w-full h-40 bg-black rounded-xl overflow-hidden border border-border shadow-sm">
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
                          <button
                            type="button"
                            onClick={() => setImageSrc(null)}
                            className="absolute top-2 right-2 z-10 p-1.5 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-colors backdrop-blur-sm"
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

              <Card className="border-none shadow-none bg-transparent">
                <CardContent className="px-0 space-y-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-muted-foreground mb-1">Full Name</label>
                    <Input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" className="h-9 text-xs" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-muted-foreground mb-1">Email Address</label>
                    <Input type="email" value={activeUser?.email} disabled className="opacity-50 cursor-not-allowed h-9 text-xs" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-muted-foreground mb-1">Mobile Number</label>
                    <Input type="text" value={activeUser?.mobile || 'Not provided'} disabled className="opacity-50 cursor-not-allowed h-9 text-xs" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column: Socials & Password */}
            <div className="space-y-4">
              <Card className="border-none shadow-none bg-transparent">
                <CardContent className="px-0">
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-[11px] font-semibold text-muted-foreground">Social Handles</label>
                    <button 
                      type="button" 
                      onClick={() => {
                        setEditingSocialIndex(null);
                        setSocialForm({ platform: 'linkedin', url: '/', isHidden: false });
                        setSocialModalOpen(true);
                      }}
                      className="text-[10px] flex items-center gap-1 text-primary hover:underline font-semibold"
                    >
                      <Plus className="w-3 h-3" /> Add New
                    </button>
                  </div>
                  <div className="space-y-2">
                    {socialHandles.length === 0 ? (
                      <div className="text-[10px] text-muted-foreground p-3 rounded-lg border border-dashed border-border text-center bg-secondary/30">
                        No social handles added yet.
                      </div>
                    ) : (
                      socialHandles.map((handle, idx) => {
                        const Icon = getPlatformIcon(handle.platform);
                        return (
                          <div key={idx} className={`flex items-center justify-between p-2.5 rounded-xl border border-border transition-colors ${handle.isHidden ? 'bg-secondary/50 opacity-60' : 'bg-card'}`}>
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              <div className="p-1.5 rounded-lg bg-secondary text-foreground shrink-0"><Icon className="w-4 h-4" /></div>
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold truncate text-foreground">{PLATFORMS.find(p => p.id === handle.platform)?.label}</p>
                                <p className="text-[10px] text-muted-foreground truncate">{handle.url}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0 ml-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingSocialIndex(idx);
                                  setSocialForm(handle);
                                  setSocialModalOpen(true);
                                }}
                                className="p-1.5 rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
                              >
                                <Edit2 className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeSocialHandle(idx)}
                                className="p-1.5 rounded-lg text-destructive/70 hover:bg-destructive/10 hover:text-destructive transition-colors"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        )
                      })
                    )}
                  </div>
                </CardContent>
              </Card>

              <div className="pt-2 border-t border-border mt-4">
                <Button type="button" variant="outline" className="w-full flex items-center gap-2 h-9 text-xs" onClick={() => setPasswordModalOpen(true)}>
                  <Key className="w-3.5 h-3.5" /> Change Password
                </Button>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-4 mt-4 border-t border-border">
            <button 
              type="button"
              onClick={handleLogout} 
              className="w-full sm:w-auto flex items-center justify-center gap-1.5 text-[11px] text-destructive bg-destructive/10 hover:bg-destructive/20 px-4 py-2 rounded-xl transition-colors font-semibold active:scale-95"
            >
              <LogOut className="w-3.5 h-3.5" /> Log Out
            </button>
            <Button type="submit" disabled={loading} className="w-full sm:w-auto h-9 px-6 rounded-xl font-semibold text-xs active:scale-95">
              {loading ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <Save className="w-3.5 h-3.5 mr-1.5" />}
              Save Changes
            </Button>
          </div>
        </form>

        {/* Password Change Modal */}
        {passwordModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setPasswordModalOpen(false)} />
            <div className="relative bg-card w-full max-w-sm rounded-2xl border border-border shadow-2xl p-6 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold">Change Password</h3>
                <button onClick={() => setPasswordModalOpen(false)} className="p-1.5 hover:bg-accent rounded-full text-muted-foreground">
                  <X className="w-4 h-4" />
                </button>
              </div>
              
              {passwordError && (
                <div className="mb-4 p-2 rounded bg-destructive/10 text-destructive text-[11px] font-semibold">
                  {passwordError}
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Old Password</label>
                  <Input 
                    type="password" 
                    value={modalOldPassword} 
                    onChange={(e) => setModalOldPassword(e.target.value)} 
                    placeholder="Enter current password" 
                  />
                  <div className="mt-1 text-right">
                    <Link to="/forgot-password" target="_blank" className="text-[10px] text-primary hover:underline font-semibold">
                      Forgot password?
                    </Link>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">New Password</label>
                  <Input 
                    type="password" 
                    value={modalNewPassword} 
                    onChange={(e) => setModalNewPassword(e.target.value)} 
                    placeholder="Enter new password" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Retype New Password</label>
                  <Input 
                    type="password" 
                    value={modalConfirmPassword} 
                    onChange={(e) => setModalConfirmPassword(e.target.value)} 
                    placeholder="Confirm new password" 
                  />
                </div>
                <div className="pt-2">
                  <Button type="button" onClick={handlePasswordModalSubmit} className="w-full">
                    Confirm Change
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Social Handles Modal */}
        {socialModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSocialModalOpen(false)} />
            <div className="relative bg-card w-full max-w-sm rounded-2xl border border-border shadow-2xl p-6 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold">{editingSocialIndex !== null ? 'Edit Handle' : 'Add Handle'}</h3>
                <button onClick={() => setSocialModalOpen(false)} className="p-1.5 hover:bg-accent rounded-full text-muted-foreground">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Platform</label>
                  <select 
                    value={socialForm.platform}
                    onChange={(e) => setSocialForm({ ...socialForm, platform: e.target.value })}
                    className="w-full flex h-11 w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {PLATFORMS.map(p => (
                      <option key={p.id} value={p.id} className="bg-background text-foreground">{p.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Profile URL / Username</label>
                  <Input 
                    type="text" 
                    value={socialForm.url}
                    onChange={(e) => setSocialForm({ ...socialForm, url: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <input 
                    type="checkbox" 
                    id="hideProfile" 
                    checked={socialForm.isHidden}
                    onChange={(e) => setSocialForm({ ...socialForm, isHidden: e.target.checked })}
                    className="rounded border-input text-primary focus:ring-primary w-4 h-4 accent-primary"
                  />
                  <label htmlFor="hideProfile" className="text-xs text-muted-foreground cursor-pointer select-none">
                    Do not show on Public Profile / ID Card
                  </label>
                </div>
                <div className="pt-2">
                  <Button type="button" onClick={handleSaveSocial} disabled={!socialForm.url} className="w-full h-10 rounded-xl font-semibold">
                    Save Handle
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </PortalDashboardLayout>
  );
};

