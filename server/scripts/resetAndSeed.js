import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { User } from '../models/User.js';

// If models like Notice, Task, Meeting are imported they can also be cleanly deleted if needed,
// but mongoose.connection.db.dropDatabase() will wipe everything cleanly.

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ecell_portal';

const seedData = [
  {
    name: 'Lead Super Admin',
    email: 'superadmin@ecell.org',
    passwordRaw: 'SuperAdmin@2026',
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
    profileComplete: true,
    streak: { count: 1, lastActiveDate: new Date() }
  },
  {
    name: 'Priya Sharma',
    email: 'priya.admin@ecell.org',
    passwordRaw: 'Password@123',
    role: 'admin',
    status: 'active',
    ecellId: 'EC-ADMIN-001',
    mobile: '+91 9876543211',
    linkedin: 'https://linkedin.com/in/priya-sharma',
    instagram: '@priya_ecell',
    socialHandles: [
      { platform: 'linkedin', url: 'https://linkedin.com/in/priya-sharma', isHidden: false },
      { platform: 'instagram', url: 'https://instagram.com/priya_ecell', isHidden: false }
    ],
    whyJoinUs: 'E-Cell Operations & Outreach Lead',
    profileComplete: true,
    streak: { count: 1, lastActiveDate: new Date() }
  },
  {
    name: 'Rohan Das',
    email: 'rohan.admin@ecell.org',
    passwordRaw: 'Password@123',
    role: 'admin',
    status: 'active',
    ecellId: 'EC-ADMIN-002',
    mobile: '+91 9876543212',
    linkedin: 'https://linkedin.com/in/rohan-das',
    instagram: '@rohan_ecell',
    socialHandles: [
      { platform: 'linkedin', url: 'https://linkedin.com/in/rohan-das', isHidden: false },
      { platform: 'instagram', url: 'https://instagram.com/rohan_ecell', isHidden: false }
    ],
    whyJoinUs: 'E-Cell Events & Logistics Lead',
    profileComplete: true,
    streak: { count: 1, lastActiveDate: new Date() }
  },
  {
    name: 'Kabir Sen',
    email: 'kabir.admin@ecell.org',
    passwordRaw: 'Password@123',
    role: 'admin',
    status: 'active',
    ecellId: 'EC-ADMIN-003',
    mobile: '+91 9876543213',
    linkedin: 'https://linkedin.com/in/kabir-sen',
    instagram: '@kabir_ecell',
    socialHandles: [
      { platform: 'linkedin', url: 'https://linkedin.com/in/kabir-sen', isHidden: false },
      { platform: 'instagram', url: 'https://instagram.com/kabir_ecell', isHidden: false }
    ],
    whyJoinUs: 'E-Cell Tech & Design Lead',
    profileComplete: true,
    streak: { count: 1, lastActiveDate: new Date() }
  },
  {
    name: 'Aritra Mukherjee',
    email: 'aritra@rkmvcc.ac.in',
    passwordRaw: 'Password@123',
    role: 'member',
    status: 'active',
    ecellId: 'EC-2026-0001',
    mobile: '+91 9876543214',
    linkedin: 'https://linkedin.com/in/aritra-mukherjee',
    instagram: '@aritra_m',
    socialHandles: [
      { platform: 'linkedin', url: 'https://linkedin.com/in/aritra-mukherjee', isHidden: false },
      { platform: 'instagram', url: 'https://instagram.com/aritra_m', isHidden: false }
    ],
    whyJoinUs: 'Passionate student founder and entrepreneur',
    profileComplete: true,
    streak: { count: 1, lastActiveDate: new Date() }
  }
];

const resetAndSeed = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('Connected.');

    console.log('WARNING: Dropping database to ensure clean slate...');
    await mongoose.connection.db.dropDatabase();
    console.log('Database dropped successfully.');

    console.log('Seeding initial 5 users...');

    for (const userData of seedData) {
      const { passwordRaw, ...userFields } = userData;
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(passwordRaw, salt);

      await User.create({
        ...userFields,
        passwordHash
      });
      console.log(`✅ Seeded User: ${userFields.email} [${userFields.role}]`);
    }

    console.log('\n=============================================');
    console.log('Database reset and seed completed successfully!');
    console.log('Total seeded users:', seedData.length);
    console.log('=============================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Failed to reset and seed database:', error);
    process.exit(1);
  }
};

resetAndSeed();
