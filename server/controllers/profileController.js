import { User } from '../models/User.js';
import bcrypt from 'bcryptjs';

// Get Current User Profile (any authenticated role)
export const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('team', 'name description')
      .select('-passwordHash');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Auto-heal socialHandles if empty but legacy fields exist
    if (!user.socialHandles || user.socialHandles.length === 0) {
      const handles = [];
      if (user.linkedin) {
        handles.push({
          platform: 'linkedin',
          url: user.linkedin.startsWith('http') ? user.linkedin : `https://${user.linkedin}`,
          isHidden: false
        });
      }
      if (user.instagram) {
        const rawIg = user.instagram.replace(/^@/, '');
        handles.push({
          platform: 'instagram',
          url: rawIg.startsWith('http') ? rawIg : `https://instagram.com/${rawIg}`,
          isHidden: false
        });
      }
      if (handles.length > 0) {
        user.socialHandles = handles;
        await user.save();
      }
    }

    return res.status(200).json({ success: true, user });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch profile.', error: err.message });
  }
};

// Update Profile & Theme Settings
export const updateProfile = async (req, res) => {
  try {
    const { name, password, themePreference, socialHandles } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (name) {
      user.name = name.trim();
    }

    if (themePreference && ['light', 'dark', 'monochrome', 'negative'].includes(themePreference)) {
      user.themePreference = themePreference;
    }

    if (socialHandles) {
      try {
        const parsedHandles = JSON.parse(socialHandles);
        if (Array.isArray(parsedHandles)) {
          user.socialHandles = parsedHandles;
        }
      } catch (e) {
        console.error('Failed to parse socialHandles', e);
      }
    }

    if (password && password.length >= 6) {
      const salt = await bcrypt.genSalt(10);
      user.passwordHash = await bcrypt.hash(password, salt);
    }

    if (req.file) {
      user.profilePic = '/uploads/' + req.file.filename;
      user.profileComplete = true;
      // TODO (Cloud Backup): Implement async upload of `req.file.path` to Cloudinary or AWS S3 here
      // e.g., cloudStorage.upload(req.file.path).catch(console.error);
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        themePreference: user.themePreference,
        profilePic: user.profilePic,
        socialHandles: user.socialHandles
      }
    });
  } catch (err) {
    console.error('[Update Profile Error]', err);
    return res.status(500).json({ success: false, message: 'Failed to update profile.', error: err.message });
  }
};

import QRCode from 'qrcode';

export const getDigitalIdCard = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('team', 'name');

    // Super Admins are supreme and implicitly verified. Auto-heal their profile if needed.
    if (user.role === 'superadmin') {
      let updated = false;
      if (!user.ecellId) { user.ecellId = 'EC-SUPER-001'; updated = true; }
      if (user.status !== 'active') { user.status = 'active'; updated = true; }
      if (updated) await user.save();
    } else {
      // Normal Members and Admins must pass the standard verification checks
      if (!user.ecellId || (user.status !== 'active' && user.status !== 'verified')) {
        return res.status(400).json({
          success: false,
          message: 'Digital ID Card is only available for active, verified members.'
        });
      }
    }

    const clientOrigin = process.env.CLIENT_URL || `${req.protocol}://${req.get('host')}`;
    const verificationUrl = `${clientOrigin}/verify/${user.ecellId}`;
    const portalLoginUrl = `${clientOrigin}/team-portal/login/${user.role}`;

    // Generate QR Code data URL encoding the verification URL
    const qrCodeDataUrl = await QRCode.toDataURL(verificationUrl, {
      margin: 1,
      width: 280,
      color: {
        dark: '#0f172a',
        light: '#ffffff'
      }
    });

    // Populate social handles from DB
    let handles = user.socialHandles || [];
    if (handles.length === 0) {
      if (user.linkedin) {
        handles.push({
          platform: 'linkedin',
          url: user.linkedin.startsWith('http') ? user.linkedin : `https://${user.linkedin}`,
          isHidden: false
        });
      }
      if (user.instagram) {
        const rawIg = user.instagram.replace(/^@/, '');
        handles.push({
          platform: 'instagram',
          url: rawIg.startsWith('http') ? rawIg : `https://instagram.com/${rawIg}`,
          isHidden: false
        });
      }
    }

    return res.status(200).json({
      success: true,
      card: {
        front: {
          name: user.name,
          pic: user.profilePic || '/default-avatar.png',
          ecellId: user.ecellId,
          email: user.email,
          contactNo: user.mobile,
          team: user.team ? user.team.name : 'Executive Core',
          role: user.role === 'superadmin' ? 'Super Admin' : user.role === 'admin' ? 'Admin' : 'Normal Member',
          socialHandles: handles,
          instagram: user.instagram || (handles.find(h => h.platform === 'instagram')?.url) || '',
          linkedin: user.linkedin || (handles.find(h => h.platform === 'linkedin')?.url) || '',
          website: 'rkmvcc.ac.in'
        },
        back: {
          verificationUrl,
          qrCodeDataUrl,
          portalLoginUrl
        }
      }
    });
  } catch (err) {
    console.error('[Digital ID Card Error]', err);
    return res.status(500).json({ success: false, message: 'Failed to generate ID card.', error: err.message });
  }
};

import { Notification } from '../models/Notification.js';

// In-app Notifications
export const getMyNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);

    const unreadCount = await Notification.countDocuments({ user: req.user._id, read: false });

    return res.status(200).json({ success: true, unreadCount, notifications });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load notifications.', error: err.message });
  }
};

// Mark Notification as Read
export const markNotificationRead = async (req, res) => {
  try {
    const { id } = req.params;
    await Notification.findOneAndUpdate({ _id: id, user: req.user._id }, { read: true });
    return res.status(200).json({ success: true, message: 'Marked as read.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update notification.', error: err.message });
  }
};

// Mark All Notifications as Read
export const markAllNotificationsRead = async (req, res) => {
  try {
    await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
    return res.status(200).json({ success: true, message: 'All notifications marked as read.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update notifications.', error: err.message });
  }
};

// Delete All Notifications
export const deleteAllNotifications = async (req, res) => {
  try {
    await Notification.deleteMany({ user: req.user._id });
    return res.status(200).json({ success: true, message: 'All notifications cleared.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to clear notifications.', error: err.message });
  }
};
