import { User } from '../models/User.js';

export const generateEcellId = async () => {
  const currentYear = new Date().getFullYear();
  const count = await User.countDocuments({ ecellId: { $exists: true, $ne: null } });
  const sequence = String(count + 1).padStart(4, '0');
  const candidate = `EC-${currentYear}-${sequence}`;

  // Check collision just in case
  const exists = await User.findOne({ ecellId: candidate });
  if (exists) {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    return `EC-${currentYear}-${randomSuffix}`;
  }
  return candidate;
};
