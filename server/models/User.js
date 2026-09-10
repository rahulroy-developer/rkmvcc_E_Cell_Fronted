import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    passwordHash: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: ['member', 'admin', 'superadmin'],
      default: 'member'
    },
    status: {
      type: String,
      enum: ['pending_verification', 'active', 'deactivated', 'deleted'],
      default: 'pending_verification'
    },
    ecellId: {
      type: String,
      unique: true,
      sparse: true
    },
    profilePic: {
      type: String,
      default: ''
    },
    profileComplete: {
      type: Boolean,
      default: false
    },
    themePreference: {
      type: String,
      enum: ['light', 'dark', 'monochrome', 'negative'],
      default: 'light'
    },
    mobile: {
      type: String,
      required: true,
      trim: true
    },
    socialHandles: [
      {
        platform: {
          type: String,
          enum: ['github', 'linkedin', 'instagram', 'twitter', 'facebook', 'website', 'other'],
          required: true
        },
        url: {
          type: String,
          required: true
        },
        isHidden: {
          type: Boolean,
          default: false
        }
      }
    ],
    linkedin: {
      type: String,
      trim: true,
      default: ''
    },
    instagram: {
      type: String,
      trim: true,
      default: ''
    },
    streak: {
      count: {
        type: Number,
        default: 1
      },
      lastActiveDate: {
        type: Date,
        default: Date.now
      }
    },
    whyJoinUs: {
      type: String,
      required: true
    },
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team'
    },
    teamLeftAt: {
      type: Date
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    verifiedAt: {
      type: Date
    }
  },
  { timestamps: true }
);

// Method to verify password
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.passwordHash);
};

export const User = mongoose.model('User', userSchema);
