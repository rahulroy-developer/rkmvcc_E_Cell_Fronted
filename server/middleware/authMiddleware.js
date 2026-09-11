/**
 * @file authMiddleware.js
 * @description Express middleware for decoding and verifying JWTs.
 * Implements role-based cascading fallback (Member -> Admin -> Super Admin) 
 * to ensure that higher-tier roles can always access lower-tier endpoints.
 */
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

// Verify Member Token
export const requireMemberAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authentication required. No member token provided.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET_MEMBER || 'ecell_member_secret_default');

    if (decoded.role !== 'member') {
      return res.status(403).json({ success: false, message: 'Invalid token namespace for member access.' });
    }

    const user = await User.findById(decoded.id);
    if (!user || user.status === 'deleted') {
      return res.status(401).json({ success: false, message: 'Member account not found or deactivated.' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired member session.', error: err.message });
  }
};

// Verify Admin Token
export const requireAdminAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authentication required. No admin token provided.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET_ADMIN || 'ecell_admin_secret_default');

    if (decoded.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Invalid token namespace for admin access.' });
    }

    const user = await User.findById(decoded.id);
    if (!user || user.role !== 'admin' || user.status === 'deleted' || user.status === 'deactivated') {
      return res.status(403).json({ success: false, message: 'Access denied. Account is not an active Admin.' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired admin session.', error: err.message });
  }
};

// Verify Super Admin Token
export const requireSuperAdminAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authentication required. No super admin token provided.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET_SUPERADMIN || 'ecell_superadmin_secret_default');

    if (decoded.role !== 'superadmin') {
      return res.status(403).json({ success: false, message: 'Invalid token namespace for super admin access.' });
    }

    const user = await User.findById(decoded.id);
    if (!user || user.role !== 'superadmin' || user.status === 'deleted' || user.status === 'deactivated') {
      return res.status(403).json({ success: false, message: 'Access denied. Account is not an active Super Admin.' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired super admin session.', error: err.message });
  }
};

// Allows either Admin or Super Admin token (Super Admins participate in votes/tasks as well)
export const requireAnyAdminAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authentication required. No administrative token provided.' });
    }

    const token = authHeader.split(' ')[1];
    let decoded = null;
    let verifiedRole = null;

    // Try Admin Secret
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET_ADMIN || 'ecell_admin_secret_default');
      if (decoded.role === 'admin') verifiedRole = 'admin';
    } catch {
      // Not admin token, try superadmin
    }

    // Try Super Admin Secret if not verified as admin
    if (!verifiedRole) {
      try {
        decoded = jwt.verify(token, process.env.JWT_SECRET_SUPERADMIN || 'ecell_superadmin_secret_default');
        if (decoded.role === 'superadmin') verifiedRole = 'superadmin';
      } catch {
        // Not superadmin token either
      }
    }

    if (!decoded || !verifiedRole) {
      return res.status(401).json({ success: false, message: 'Invalid or expired administrative credentials.' });
    }

    const user = await User.findById(decoded.id);
    if (!user || (user.role !== 'admin' && user.role !== 'superadmin') || user.status === 'deleted' || user.status === 'deactivated') {
      return res.status(403).json({ success: false, message: 'Administrative privileges revoked or account inactive.' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Authorization verification failed.', error: err.message });
  }
};

// Allows any authenticated user (Member, Admin, Super Admin)
export const requireAnyAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authentication required. No token provided.' });
    }

    const token = authHeader.split(' ')[1];
    let decoded = null;

    // Try Member
    try { decoded = jwt.verify(token, process.env.JWT_SECRET_MEMBER || 'ecell_member_secret_default'); } catch {}
    // Try Admin
    if (!decoded) {
      try { decoded = jwt.verify(token, process.env.JWT_SECRET_ADMIN || 'ecell_admin_secret_default'); } catch {}
    }
    // Try SuperAdmin
    if (!decoded) {
      try { decoded = jwt.verify(token, process.env.JWT_SECRET_SUPERADMIN || 'ecell_superadmin_secret_default'); } catch {}
    }

    if (!decoded) {
      return res.status(401).json({ success: false, message: 'Invalid or expired session.' });
    }

    const user = await User.findById(decoded.id);
    if (!user || user.status === 'deleted' || (user.role !== 'member' && user.status === 'deactivated')) {
      return res.status(403).json({ success: false, message: 'Account not found or inactive.' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Authorization verification failed.', error: err.message });
  }
};
