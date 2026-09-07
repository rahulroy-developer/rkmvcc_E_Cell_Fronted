import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  actor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  actorName: {
    type: String,
    default: 'System'
  },
  role: {
    type: String,
    enum: ['member', 'admin', 'superadmin', 'system'],
    default: 'system'
  },
  action: {
    type: String,
    required: true
  },
  targetType: {
    type: String,
    enum: ['User', 'Team', 'Task', 'Notice', 'ApprovalRequest', 'Event', 'System'],
    required: true
  },
  targetId: {
    type: mongoose.Schema.Types.ObjectId,
    required: false
  },
  details: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  ip: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);
