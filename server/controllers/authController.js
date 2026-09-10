import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { logAudit } from '../utils/auditLogger.js';

// Signup as Normal Member (the only self-service registration)
export const signup = async (req, res) => {
  try {
    const { name, email, mobile, linkedin, instagram, whyJoinUs, password, teamId } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'An account with this email address already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const profilePic = req.file ? '/uploads/' + req.file.filename : '';
    const profileComplete = Boolean(profilePic);

    // Build social handles from registration inputs
    const socialHandles = [];
    if (linkedin && linkedin.trim()) {
      const cleanLinkedin = linkedin.trim().startsWith('http') ? linkedin.trim() : `https://${linkedin.trim()}`;
      socialHandles.push({
        platform: 'linkedin',
        url: cleanLinkedin,
        isHidden: false
      });
    }
    if (instagram && instagram.trim()) {
      const rawIg = instagram.trim().replace(/^@/, '');
      const cleanIg = rawIg.startsWith('http') ? rawIg : `https://instagram.com/${rawIg}`;
      socialHandles.push({
        platform: 'instagram',
        url: cleanIg,
        isHidden: false
      });
    }

    const newUser = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      mobile: mobile.trim(),
      linkedin: linkedin ? linkedin.trim() : '',
      instagram: instagram ? instagram.trim() : '',
      socialHandles,
      whyJoinUs: whyJoinUs.trim(),
      role: 'member',
      team: teamId || null,
      teamLeftAt: teamId ? null : new Date(),
      status: 'pending_verification',
      profilePic,
      profileComplete,
      streak: {
        count: 1,
        lastActiveDate: new Date()
      }
    });

    if (teamId) {
      const { Team } = await import('../models/Team.js');
      await Team.findByIdAndUpdate(teamId, { $push: { members: newUser._id } });
    }

    await logAudit({
      actorId: newUser._id,
      actorName: newUser.name,
      role: 'member',
      action: 'MEMBER_SIGNUP',
      targetType: 'User',
      targetId: newUser._id,
      details: { email: newUser.email, hasPhoto: profileComplete },
      req
    });

    return res.status(201).json({
      success: true,
      message: 'Signup successful! Your application has been submitted for admin review.',
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        status: newUser.status,
        profileComplete: newUser.profileComplete,
        socialHandles: newUser.socialHandles,
        streak: newUser.streak
      }
    });
  } catch (err) {
    console.error('[Signup Error]', err);
    return res.status(500).json({ success: false, message: 'Failed to process registration.', error: err.message });
  }
};

// Login Flow 1: Normal Member Login
export const loginMember = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    if (user.status === 'deleted') {
      return res.status(403).json({ success: false, message: 'This account has been permanently removed.' });
    }

    if (user.status === 'pending_verification') {
      return res.status(403).json({
        success: false,
        status: 'pending_verification',
        profileComplete: user.profileComplete,
        message: 'Your account is currently under review by the E-Cell leadership team.'
      });
    }

    // Dynamic streak calculation for this member
    const now = new Date();
    let currentStreak = user.streak?.count || 1;
    const lastActive = user.streak?.lastActiveDate ? new Date(user.streak.lastActiveDate) : null;

    if (lastActive) {
      const msPerDay = 1000 * 60 * 60 * 24;
      const lastDay = Math.floor(lastActive.getTime() / msPerDay);
      const currentDay = Math.floor(now.getTime() / msPerDay);
      const diffDays = currentDay - lastDay;

      if (diffDays === 1) {
        currentStreak += 1;
        user.streak = { count: currentStreak, lastActiveDate: now };
        await user.save();
      } else if (diffDays > 1) {
        currentStreak = 1;
        user.streak = { count: currentStreak, lastActiveDate: now };
        await user.save();
      }
    } else {
      user.streak = { count: 1, lastActiveDate: now };
      await user.save();
    }

    // Sign with Member-specific secret
    const token = jwt.sign(
      { id: user._id, role: 'member', email: user.email, ecellId: user.ecellId },
      process.env.JWT_SECRET_MEMBER || 'ecell_member_secret_default',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    await logAudit({
      actorId: user._id,
      actorName: user.name,
      role: 'member',
      action: 'MEMBER_LOGIN',
      targetType: 'User',
      targetId: user._id,
      req
    });

    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        ecellId: user.ecellId,
        profilePic: user.profilePic,
        profileComplete: user.profileComplete,
        socialHandles: user.socialHandles || [],
        linkedin: user.linkedin || '',
        instagram: user.instagram || '',
        streak: user.streak || { count: 1, lastActiveDate: now }
      }
    });
  } catch (err) {
    console.error('[Member Login Error]', err);
    return res.status(500).json({ success: false, message: 'Member authentication failed.', error: err.message });
  }
};

// Login Flow 2: Admin Login
export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user || user.role !== 'admin') {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    if (user.status === 'deactivated' || user.status === 'deleted') {
      return res.status(403).json({ success: false, message: 'Admin account is currently inactive.' });
    }

    // Sign with Admin-specific secret
    const token = jwt.sign(
      { id: user._id, role: 'admin', email: user.email, ecellId: user.ecellId },
      process.env.JWT_SECRET_ADMIN || 'ecell_admin_secret_default',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    await logAudit({
      actorId: user._id,
      actorName: user.name,
      role: 'admin',
      action: 'ADMIN_LOGIN',
      targetType: 'User',
      targetId: user._id,
      req
    });

    // Auto-heal socialHandles if needed
    if (!user.socialHandles || user.socialHandles.length === 0) {
      const handles = [];
      if (user.linkedin) handles.push({ platform: 'linkedin', url: user.linkedin, isHidden: false });
      if (user.instagram) {
        const rawIg = user.instagram.replace(/^@/, '');
        handles.push({ platform: 'instagram', url: rawIg.startsWith('http') ? rawIg : `https://instagram.com/${rawIg}`, isHidden: false });
      }
      if (handles.length > 0) {
        user.socialHandles = handles;
        await user.save();
      }
    }

    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        ecellId: user.ecellId,
        mobile: user.mobile || '',
        linkedin: user.linkedin || '',
        instagram: user.instagram || '',
        socialHandles: user.socialHandles || [],
        profilePic: user.profilePic,
        profileComplete: user.profileComplete
      }
    });
  } catch (err) {
    console.error('[Admin Login Error]', err);
    return res.status(500).json({ success: false, message: 'Admin authentication failed.', error: err.message });
  }
};

// Login Flow 3: Super Admin Login
export const loginSuperAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user || user.role !== 'superadmin') {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    if (user.status === 'deactivated' || user.status === 'deleted') {
      return res.status(403).json({ success: false, message: 'Super admin account is inactive.' });
    }

    // Auto-heal socialHandles and mobile if needed
    if (!user.socialHandles || user.socialHandles.length === 0) {
      const handles = [];
      const linkedinUrl = user.linkedin || 'https://linkedin.com/in/ecell-rkmvcc';
      const instagramUrl = user.instagram ? (user.instagram.startsWith('http') ? user.instagram : `https://instagram.com/${user.instagram.replace(/^@/, '')}`) : 'https://instagram.com/ecell_rkmvcc';
      
      handles.push({ platform: 'linkedin', url: linkedinUrl, isHidden: false });
      handles.push({ platform: 'instagram', url: instagramUrl, isHidden: false });
      user.socialHandles = handles;
      if (!user.mobile) user.mobile = '+91 9876543210';
      await user.save();
    }

    // Sign with SuperAdmin-specific secret
    const token = jwt.sign(
      { id: user._id, role: 'superadmin', email: user.email, ecellId: user.ecellId },
      process.env.JWT_SECRET_SUPERADMIN || 'ecell_superadmin_secret_default',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    await logAudit({
      actorId: user._id,
      actorName: user.name,
      role: 'superadmin',
      action: 'SUPERADMIN_LOGIN',
      targetType: 'User',
      targetId: user._id,
      req
    });

    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        ecellId: user.ecellId,
        mobile: user.mobile || '+91 9876543210',
        linkedin: user.linkedin || 'https://linkedin.com/in/ecell-rkmvcc',
        instagram: user.instagram || '@ecell_rkmvcc',
        socialHandles: user.socialHandles || [],
        profilePic: user.profilePic,
        profileComplete: user.profileComplete
      }
    });
  } catch (err) {
    console.error('[Super Admin Login Error]', err);
    return res.status(500).json({ success: false, message: 'Super admin authentication failed.', error: err.message });
  }
};

// Post-signup photo upload gate (if skipped at signup)
export const completeProfilePhoto = async (req, res) => {
  try {
    const { email } = req.body;
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please select a profile photo to upload.' });
    }

    const user = await User.findOne({ email: email?.toLowerCase().trim() });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    user.profilePic = '/uploads/' + req.file.filename;
    user.profileComplete = true;
    await user.save();

    // TODO (Cloud Backup): Implement async upload of `req.file.path` to Cloudinary or AWS S3 here
    // e.g., cloudStorage.upload(req.file.path).catch(console.error);

    await logAudit({
      actorId: user._id,
      actorName: user.name,
      role: user.role,
      action: 'COMPLETE_PROFILE_PHOTO',
      targetType: 'User',
      targetId: user._id,
      req
    });

    return res.status(200).json({
      success: true,
      message: 'Profile photo uploaded successfully. Your account remains pending admin verification.',
      profilePic: user.profilePic,
      profileComplete: user.profileComplete
    });
  } catch (err) {
    console.error('[Complete Profile Photo Error]', err);
    return res.status(500).json({ success: false, message: 'Failed to upload profile photo.', error: err.message });
  }
};
