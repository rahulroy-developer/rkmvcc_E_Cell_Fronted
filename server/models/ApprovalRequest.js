import mongoose from 'mongoose';

const approvalRequestSchema = new mongoose.Schema(
  {
    actionType: {
      type: String,
      enum: ['publish_notice', 'deactivate_member', 'reactivate_member', 'delete_member'],
      required: true
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      refPath: 'targetModel'
    },
    targetModel: {
      type: String,
      required: true,
      enum: ['Notice', 'User']
    },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    approvals: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    rejections: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'expired'],
      default: 'pending'
    },
    reason: {
      type: String,
      default: ''
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from creation
    },
    executedAt: {
      type: Date
    }
  },
  { timestamps: true }
);

export const ApprovalRequest = mongoose.model('ApprovalRequest', approvalRequestSchema);
