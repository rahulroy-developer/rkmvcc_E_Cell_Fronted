import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { logAudit } from '../utils/auditLogger.js';

// Signup as Normal Member (the only self-service registration)
export const signup = async (req, res) => {
  try {
    const { name, email, mobile, linkedin, instagram, whyJoinUs, password } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'An account with this email address already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const profilePic = req.file ? '/uploads/' + req.file.filename : '';
    const profileComplete = Boolean(profilePic);

    // TODO (Cloud Backup): Implement async upload of `req.file.path` to Cloudinary or AWS S3 here
    // e.g., cloudStorage.upload(req.file.path).catch(console.error);

    const newUser = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      mobile: mobile.trim(),
      linkedin: linkedin.trim(),
      instagram: instagram.trim(),
      whyJoinUs: whyJoinUs.trim(),
      role: 'member',
      status: 'pending_verification',
      profilePic,
      profileComplete
    });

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
        profileComplete: newUser.profileComplete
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
        profileComplete: user.profileComplete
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
        profilePic: user.profilePic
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
        profilePic: user.profilePic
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
