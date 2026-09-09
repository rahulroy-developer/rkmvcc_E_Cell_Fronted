import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import bcrypt from 'bcryptjs';

import { connectDB } from './config/db.js';
import { initCronJobs } from './jobs/cronJobs.js';
import { User } from './models/User.js';

import authRoutes from './routes/authRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import memberRoutes from './routes/memberRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import superAdminRoutes from './routes/superAdminRoutes.js';
import profileRoutes from './routes/profileRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB();

// Middlewares
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));
// Dynamic CORS to permit local network devices (smartphones, tablets)
app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser requests or any localhost / local network IP or dev mode
    if (
      !origin ||
      /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)(:\d+)?$/.test(origin) ||
      (process.env.CLIENT_URL && origin === process.env.CLIENT_URL) ||
      process.env.NODE_ENV !== 'production'
    ) {
      return callback(null, true);
    }
    return callback(new Error('Blocked by CORS policy'));
  },
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Mount API Routes
app.use('/api/public', publicRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/member', memberRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/superadmin', superAdminRoutes);
app.use('/api/profile', profileRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'healthy', timestamp: new Date() });
});

// Seed Initial Super Admin if none exists
const seedInitialSuperAdmin = async () => {
  try {
    const superAdminCount = await User.countDocuments({ role: 'superadmin' });
    if (superAdminCount === 0) {
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash('SuperAdmin@2026', salt);
      await User.create({
        name: 'Lead Super Admin',
        email: 'superadmin@ecell.org',
        passwordHash,
        role: 'superadmin',
        status: 'active',
        ecellId: 'EC-SUPER-001',
        mobile: '+91 9876543210',
        linkedin: 'https://linkedin.com/in/ecell-rkmvcc',
        instagram: '@ecell_rkmvcc',
        socialHandles: [
          { platform: 'linkedin', url: 'https://linkedin.com/in/ecell-rkmvcc', isHidden: false },
          { platform: 'instagram', url: 'https://instagram.com/ecell_rkmvcc', isHidden: false }
        ],
        whyJoinUs: 'Founding administrator of ECell RKMVCC Portal',
        profileComplete: true
      });
      console.log('----------------------------------------------------');
      console.log('[Seed] Default Super Admin created:');
      console.log('       Email:    superadmin@ecell.org');
      console.log('       Password: SuperAdmin@2026');
      console.log('----------------------------------------------------');
    } else {
      // Auto-heal existing superadmin if socialHandles is missing
      const existingSuperAdmin = await User.findOne({ role: 'superadmin' });
      if (existingSuperAdmin && (!existingSuperAdmin.socialHandles || existingSuperAdmin.socialHandles.length === 0)) {
        existingSuperAdmin.socialHandles = [
          { platform: 'linkedin', url: existingSuperAdmin.linkedin || 'https://linkedin.com/in/ecell-rkmvcc', isHidden: false },
          { platform: 'instagram', url: existingSuperAdmin.instagram ? (existingSuperAdmin.instagram.startsWith('http') ? existingSuperAdmin.instagram : `https://instagram.com/${existingSuperAdmin.instagram.replace(/^@/, '')}`) : 'https://instagram.com/ecell_rkmvcc', isHidden: false }
        ];
        if (!existingSuperAdmin.mobile) {
          existingSuperAdmin.mobile = '+91 9876543210';
        }
        await existingSuperAdmin.save();
        console.log('[Seed] Super Admin social handles backfilled successfully.');
      }
    }
  } catch (err) {
    console.warn('[Seed Warning] Could not check/seed super admin:', err.message);
  }
};

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Global Server Error]', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// Start Server
app.listen(PORT, '0.0.0.0', async () => {
  console.log(`🚀 E-Cell Server running on port ${PORT} (0.0.0.0) in ${process.env.NODE_ENV || 'development'} mode`);
  await seedInitialSuperAdmin();
  initCronJobs();
});
