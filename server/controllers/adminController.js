/**
 * @file adminController.js
 * @description Core business logic for Admin and Super Admin operations.
 * Handles member verification, task assignment, team management, and the
 * 3-Admin Consensus Quorum system for critical governance actions.
 */
import { User } from '../models/User.js';
import { Task } from '../models/Task.js';
import { Notice } from '../models/Notice.js';
import { ApprovalRequest } from '../models/ApprovalRequest.js';
import { Event } from '../models/Event.js';
import { Notification } from '../models/Notification.js';
import { generateEcellId } from '../utils/idGenerator.js';
import { sendEmail, emailTemplates } from '../utils/mailer.js';
import { logAudit } from '../utils/auditLogger.js';
import { createGoogleMeetEvent } from '../config/googleCalendar.js';

// 1. Dashboard Overview Metrics
export const getAdminOverview = async (req, res) => {
  try {
    const totalMembers = await User.countDocuments({ status: { $ne: 'deleted' } });
    const pendingVerification = await User.countDocuments({ status: 'pending_verification' });
    const activeTasks = await Task.countDocuments({ status: { $in: ['pending', 'submitted'] } });
    const pendingApprovals = await ApprovalRequest.countDocuments({ status: 'pending' });
    const publishedNotices = await Notice.countDocuments({ status: 'published' });

    return res.status(200).json({
      success: true,
      metrics: {
        totalMembers,
        pendingVerification,
        activeTasks,
        pendingApprovals,
        publishedNotices
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load metrics.', error: err.message });
  }
};

// 2. Member Roster with Search, Filters & Pagination
export const getAdminMembers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', status, team } = req.query;
    const query = { status: { $ne: 'deleted' } };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { ecellId: { $regex: search, $options: 'i' } }
      ];
    }

    if (status) query.status = status;
    if (team) query.team = team;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await User.countDocuments(query);
    const members = await User.find(query)
      .populate('team', 'name')
      .populate('verifiedBy', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .select('-passwordHash');

    return res.status(200).json({
      success: true,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      members
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load members.', error: err.message });
  }
};

// 3. Verify Member
// Admin reviews member profile + "Why do you want to join us?" essay, then approves them.
export const verifyMember = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (user.status === 'active') {
      return res.status(400).json({ success: false, message: 'User is already verified and active.' });
    }

    // Assign unique E-cell ID if not present
    if (!user.ecellId) {
      user.ecellId = await generateEcellId();
    }

    user.status = 'active';
    user.verifiedBy = req.user._id;
    user.verifiedAt = new Date();
    await user.save();

    // Create in-app notification for the verified member
    await Notification.create({
      user: user._id,
      title: 'Membership Verified! 🚀',
      message: `Your account has been officially verified! Your E-Cell ID is ${user.ecellId}. Your Digital ID Card is now available.`,
      type: 'verification',
      link: '/team-portal/dashboard/member/id-card'
    });

    // Send email notification
    if (user.email) {
      const emailContent = emailTemplates.verificationSuccess(user.name, user.ecellId);
      await sendEmail({ to: user.email, ...emailContent });
    }

    await logAudit({
      actorId: req.user._id,
      actorName: req.user.name,
      role: req.user.role,
      action: 'VERIFY_MEMBER',
      targetType: 'User',
      targetId: user._id,
      details: { ecellId: user.ecellId, memberEmail: user.email },
      req
    });

    return res.status(200).json({
      success: true,
      message: `Member ${user.name} successfully verified with ID ${user.ecellId}.`,
      user: {
        id: user._id,
        name: user.name,
        ecellId: user.ecellId,
        status: user.status,
        verifiedAt: user.verifiedAt
      }
    });
  } catch (err) {
    console.error('[Verify Member Error]', err);
    return res.status(500).json({ success: false, message: 'Failed to verify member.', error: err.message });
  }
};

// 4. Request Member Action (Deactivation, Reactivation, Deletion)
// Requires 3-Admin consensus.
// Spec: Admin initiates removal -> Member auto-deactivated immediately -> 3 approvals needed for deletion or reactivation
export const requestMemberAction = async (req, res) => {
  try {
    const { userId, actionType, reason } = req.body;

    if (!['deactivate_member', 'reactivate_member', 'delete_member'].includes(actionType)) {
      return res.status(400).json({ success: false, message: 'Invalid action type.' });
    }

    const targetUser = await User.findById(userId);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'Target user not found.' });
    }

    const isSuperAdmin = req.user.role === 'superadmin';

    if (targetUser.role === 'superadmin' && !isSuperAdmin) {
      return res.status(403).json({ success: false, message: 'Permission denied: Admins cannot take action against a Super Admin.' });
    }

    // Super Admin Unilateral Override: Executes immediately without requiring 3-admin consensus
    if (isSuperAdmin) {
      if (actionType === 'deactivate_member') {
        targetUser.status = 'deactivated';
      } else if (actionType === 'reactivate_member') {
        targetUser.status = 'active';
      } else if (actionType === 'delete_member') {
        targetUser.status = 'deleted';
      }
      await targetUser.save();

      await logAudit({
        actorId: req.user._id,
        actorName: req.user.name,
        role: req.user.role,
        action: `SUPER_ADMIN_OVERRIDE_${actionType.toUpperCase()}`,
        targetType: 'User',
        targetId: targetUser._id,
        details: { targetUserId: targetUser._id, reason, status: targetUser.status },
        req
      });

      return res.status(200).json({
        success: true,
        executed: true,
        message: `Action executed immediately via Super Admin authority. Member status updated to ${targetUser.status}.`,
        user: {
          id: targetUser._id,
          name: targetUser.name,
          status: targetUser.status
        }
      });
    }

    // Regular Admin workflow: Auto-deactivate immediately if deactivation or deletion is initiated
    if (actionType === 'deactivate_member' || actionType === 'delete_member') {
      targetUser.status = 'deactivated';
      await targetUser.save();
    }

    // Create ApprovalRequest
    const approvalRequest = await ApprovalRequest.create({
      actionType,
      targetId: targetUser._id,
      targetModel: 'User',
      requestedBy: req.user._id,
      approvals: [], // Creator cannot approve own request (Self-approval restriction)
      reason: reason || `Request to ${actionType.replace('_', ' ')} for ${targetUser.name}`,
      metadata: {
        memberName: targetUser.name,
        memberEmail: targetUser.email,
        ecellId: targetUser.ecellId
      }
    });

    await logAudit({
      actorId: req.user._id,
      actorName: req.user.name,
      role: req.user.role,
      action: `INITIATE_${actionType.toUpperCase()}`,
      targetType: 'ApprovalRequest',
      targetId: approvalRequest._id,
      details: { targetUserId: targetUser._id, reason },
      req
    });

    return res.status(201).json({
      success: true,
      message: `Approval request created for ${actionType.replace('_', ' ')}. 3 admin approvals are required to finalize.`,
      approvalRequest
    });
  } catch (err) {
    console.error('[Request Member Action Error]', err);
    return res.status(500).json({ success: false, message: 'Failed to initiate member action request.', error: err.message });
  }
};

// 5. Create & Assign Tasks
export const createTask = async (req, res) => {
  try {
    const { title, description, assignedTo, teamId, dueDate } = req.body;

    let finalAssignedTo = assignedTo || [];

    if (teamId) {
      const { Team } = await import('../models/Team.js');
      const team = await Team.findById(teamId).populate('members');
      if (!team) {
        return res.status(404).json({ success: false, message: 'Team not found.' });
      }
      const memberIds = team.members.map(m => m._id.toString());
      finalAssignedTo = [...new Set([...finalAssignedTo, ...memberIds])];
    }

    const task = await Task.create({
      title: title.trim(),
      description: description || '',
      assignedTo: finalAssignedTo,
      team: teamId || null,
      createdBy: req.user._id,
      dueDate: new Date(dueDate),
      status: 'pending'
    });

    const assignedUsers = await User.find({ _id: { $in: finalAssignedTo } });
    for (const member of assignedUsers) {
      await Notification.create({
        user: member._id,
        title: 'New Task Assigned 📋',
        message: `You were assigned: "${task.title}". Due date: ${new Date(task.dueDate).toLocaleDateString()}.`,
        type: 'task',
        link: '/team-portal/dashboard/member/tasks'
      });

      if (member.email) {
        await sendEmail({
          to: member.email,
          ...emailTemplates.taskAssigned(member.name, task.title, task.dueDate)
        });
      }
    }

    await logAudit({
      actorId: req.user._id,
      actorName: req.user.name,
      role: req.user.role,
      action: 'CREATE_TASK',
      targetType: 'Task',
      targetId: task._id,
      details: { title: task.title, assignedCount: finalAssignedTo.length },
      req
    });

    return res.status(201).json({ success: true, message: 'Task created and assigned successfully.', task });
  } catch (err) {
    console.error('[Create Task Error]', err);
    return res.status(500).json({ success: false, message: 'Failed to create task.', error: err.message });
  }
};

// 6. View All Tasks & Submissions
export const getAdminTasks = async (req, res) => {
  try {
    const tasks = await Task.find()
      .populate('assignedTo', 'name email profilePic')
      .populate('createdBy', 'name')
      .populate('submission.submittedBy', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, count: tasks.length, tasks });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load tasks.', error: err.message });
  }
};

// 7. Approve / Reject Task Submission
export const reviewTaskSubmission = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { status } = req.body; // 'approved' or 'rejected'

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be approved or rejected.' });
    }

    const task = await Task.findById(taskId).populate('assignedTo');
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

    task.status = status;
    await task.save();

    // Notify assigned members
    for (const member of task.assignedTo) {
      await Notification.create({
        user: member._id,
        title: `Task Submission ${status === 'approved' ? 'Approved ✅' : 'Needs Revision ⚠️'}`,
        message: `Your submission for task "${task.title}" has been marked as ${status}.`,
        type: 'task',
        link: '/team-portal/dashboard/member/tasks'
      });
    }

    return res.status(200).json({ success: true, message: `Task submission ${status}.`, task });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to review submission.', error: err.message });
  }
};

// 8. Draft Notice & Request 3-Admin Approval
export const createNotice = async (req, res) => {
  try {
    const { title, body } = req.body;
    const attachment = req.file ? req.file.path : '';

    const isSuperAdmin = req.user.role === 'superadmin';

    const notice = await Notice.create({
      title: title.trim(),
      body: body.trim(),
      attachment,
      createdBy: req.user._id,
      status: isSuperAdmin ? 'published' : 'pending_approval',
      approvals: isSuperAdmin ? [req.user._id] : []
    });

    if (isSuperAdmin) {
      await logAudit({
        actorId: req.user._id,
        actorName: req.user.name,
        role: req.user.role,
        action: 'SUPER_ADMIN_PUBLISH_NOTICE',
        targetType: 'Notice',
        targetId: notice._id,
        details: { title: notice.title },
        req
      });

      return res.status(201).json({
        success: true,
        message: 'Notice published instantly via Super Admin override.',
        notice
      });
    }

    // Create 3-Admin Approval Request
    const approvalRequest = await ApprovalRequest.create({
      actionType: 'publish_notice',
      targetId: notice._id,
      targetModel: 'Notice',
      requestedBy: req.user._id,
      approvals: [], // Creator cannot approve own request
      reason: `Publish Notice: "${notice.title}"`,
      metadata: { noticeTitle: notice.title }
    });

    await logAudit({
      actorId: req.user._id,
      actorName: req.user.name,
      role: req.user.role,
      action: 'DRAFT_NOTICE_AND_REQUEST_APPROVAL',
      targetType: 'Notice',
      targetId: notice._id,
      details: { approvalRequestId: approvalRequest._id, title: notice.title },
      req
    });

    return res.status(201).json({
      success: true,
      message: 'Notice drafted! It has been submitted for 3-admin approval before publishing.',
      notice,
      approvalRequest
    });
  } catch (err) {
    console.error('[Create Notice Error]', err);
    return res.status(500).json({ success: false, message: 'Failed to create notice.', error: err.message });
  }
};

// 9. View All Notices
export const getAdminNotices = async (req, res) => {
  try {
    const notices = await Notice.find()
      .populate('createdBy', 'name email role')
      .populate('approvals', 'name role')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, count: notices.length, notices });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load notices.', error: err.message });
  }
};

// 10. View Approval Requests (Consensus Desk)
export const getApprovalRequests = async (req, res) => {
  try {
    const requests = await ApprovalRequest.find()
      .populate('requestedBy', 'name email role')
      .populate('approvals', 'name role')
      .populate('rejections', 'name role')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, count: requests.length, requests });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load approval requests.', error: err.message });
  }
};

// 11. Vote on Approval Request (3-Admin Consensus Engine)
// - Rule 1: Requires 3 distinct approvals to auto-execute.
// - Rule 2: Duplicate-vote prevention (admin cannot approve twice).
// - Rule 3: Self-approval restriction (requester cannot approve own request).
// - Rule 4: Super Admin votes are supreme (unilateral bypass for both approve and reject).
export const voteOnApprovalRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { vote } = req.body; // 'approve' or 'reject'

    if (!['approve', 'reject'].includes(vote)) {
      return res.status(400).json({ success: false, message: 'Vote must be either "approve" or "reject".' });
    }

    const request = await ApprovalRequest.findById(id).populate('requestedBy');
    if (!request) {
      return res.status(404).json({ success: false, message: 'Approval request not found.' });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `This request is already resolved with status: ${request.status}.`
      });
    }

    // Check Self-Approval Restriction
    if (request.requestedBy._id.toString() === req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Self-approval is forbidden. You cannot vote on an approval request that you created.'
      });
    }

    const hasApproved = request.approvals.some(adminId => adminId.toString() === req.user._id.toString());
    const hasRejected = request.rejections.some(adminId => adminId.toString() === req.user._id.toString());

    if (hasApproved || hasRejected) {
      return res.status(400).json({
        success: false,
        message: 'Duplicate-vote prevention: You have already cast your vote on this request.'
      });
    }

    if (vote === 'approve') {
      request.approvals.push(req.user._id);
    } else {
      request.rejections.push(req.user._id);
    }

    let executed = false;
    const isSuperAdminApprove = vote === 'approve' && req.user.role === 'superadmin';
    const isSuperAdminReject = vote === 'reject' && req.user.role === 'superadmin';

    // Check if threshold of 3 approvals reached, or if Super Admin approved
    if (request.approvals.length >= 3 || isSuperAdminApprove) {
      request.status = 'approved';
      request.executedAt = new Date();
      executed = true;

      // Auto-execute the action
      if (request.actionType === 'publish_notice') {
        const notice = await Notice.findById(request.targetId);
        if (notice) {
          notice.status = 'published';
          notice.publishedAt = new Date();
          notice.approvals = request.approvals;
          await notice.save();
        }
      } else if (request.actionType === 'deactivate_member') {
        await User.findByIdAndUpdate(request.targetId, { status: 'deactivated' });
      } else if (request.actionType === 'reactivate_member') {
        await User.findByIdAndUpdate(request.targetId, { status: 'active' });
      } else if (request.actionType === 'delete_member') {
        // Soft delete: retains data for records and audit
        await User.findByIdAndUpdate(request.targetId, { status: 'deleted' });
      }

      // Notify requester
      await Notification.create({
        user: request.requestedBy._id,
        title: 'Approval Request Approved & Executed! 🎉',
        message: `Your request (${request.actionType.replace('_', ' ')}) was approved and executed.`,
        type: 'approval'
      });
    } else if (request.rejections.length >= 3 || isSuperAdminReject) {
      request.status = 'rejected';
      request.executedAt = new Date();

      if (request.actionType === 'publish_notice') {
        await Notice.findByIdAndUpdate(request.targetId, { status: 'rejected' });
      }

      await Notification.create({
        user: request.requestedBy._id,
        title: 'Approval Request Rejected',
        message: `Your request (${request.actionType.replace('_', ' ')}) was rejected by admin consensus.`,
        type: 'approval'
      });
    }

    await request.save();

    await logAudit({
      actorId: req.user._id,
      actorName: req.user.name,
      role: req.user.role,
      action: `VOTE_${vote.toUpperCase()}_APPROVAL_REQUEST`,
      targetType: 'ApprovalRequest',
      targetId: request._id,
      details: {
        actionType: request.actionType,
        totalApprovals: request.approvals.length,
        isExecuted: executed
      },
      req
    });

    return res.status(200).json({
      success: true,
      message: `Vote recorded (${vote}). Approvals: ${request.approvals.length}/3. Status: ${request.status}.`,
      request
    });
  } catch (err) {
    console.error('[Vote on Approval Request Error]', err);
    return res.status(500).json({ success: false, message: 'Failed to cast approval vote.', error: err.message });
  }
};

// 12. Schedule Meeting with Google Calendar / Meet
export const scheduleMeeting = async (req, res) => {
  try {
    const { title, description, dateTime, durationMinutes = 60, attendees = [], teamId } = req.body;

    const attendeeUsers = await User.find({ _id: { $in: attendees } });
    const attendeeEmails = attendeeUsers.map(u => u.email);

    // Call Google Calendar Integration
    const { eventId, meetLink } = await createGoogleMeetEvent({
      title,
      description,
      startTime: dateTime,
      durationMinutes,
      attendeeEmails
    });

    const event = await Event.create({
      title: title.trim(),
      description: description || '',
      dateTime: new Date(dateTime),
      durationMinutes,
      googleCalendarEventId: eventId,
      meetLink,
      createdBy: req.user._id,
      attendees,
      team: teamId || null
    });

    // Notify attendees
    for (const attendee of attendeeUsers) {
      await Notification.create({
        user: attendee._id,
        title: `Meeting Scheduled: ${event.title}`,
        message: `Session scheduled for ${new Date(event.dateTime).toLocaleString()}. Google Meet link ready.`,
        type: 'meeting',
        link: event.meetLink
      });

      if (attendee.email) {
        await sendEmail({
          to: attendee.email,
          ...emailTemplates.meetingInvite(attendee.name, event.title, event.dateTime, event.meetLink)
        });
      }
    }

    await logAudit({
      actorId: req.user._id,
      actorName: req.user.name,
      role: req.user.role,
      action: 'SCHEDULE_MEETING',
      targetType: 'Event',
      targetId: event._id,
      details: { title: event.title, meetLink: event.meetLink, attendeesCount: attendees.length },
      req
    });

    return res.status(201).json({
      success: true,
      message: 'Meeting scheduled successfully with Google Meet link!',
      event
    });
  } catch (err) {
    console.error('[Schedule Meeting Error]', err);
    return res.status(500).json({ success: false, message: 'Failed to schedule meeting.', error: err.message });
  }
};

// 13. Admin View Managed Teams
export const getAdminTeams = async (req, res) => {
  try {
    const isSuperAdmin = req.user.role === 'superadmin';
    const { Team } = await import('../models/Team.js');
    
    // Super Admins can see all teams, normal Admins see only teams they manage
    const query = isSuperAdmin ? {} : { admins: req.user._id };
    
    const teams = await Team.find(query)
      .populate('admins', 'name email role profilePic')
      .populate('members', 'name email role profilePic status ecellId')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, count: teams.length, teams });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load teams.', error: err.message });
  }
};

// 14. Admin Update Team Members (Add/Kick)
export const adminUpdateTeam = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { members } = req.body;

    const { Team } = await import('../models/Team.js');
    const team = await Team.findById(teamId);
    
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found.' });
    }

    const isSuperAdmin = req.user.role === 'superadmin';
    const isTeamAdmin = team.admins.some(adminId => adminId.toString() === req.user._id.toString());
    
    if (!isSuperAdmin && !isTeamAdmin) {
      return res.status(403).json({ success: false, message: 'You are not authorized to manage this team.' });
    }

    if (members !== undefined) {
      const currentMembers = team.members.map(m => m.toString());
      const newMembers = members.map(m => m.toString());
      const kickedMembers = currentMembers.filter(m => !newMembers.includes(m));

      team.members = members;
      await team.save();

      // Update team to null and set teamLeftAt for kicked members
      if (kickedMembers.length > 0) {
        await User.updateMany(
          { _id: { $in: kickedMembers } },
          { team: null, teamLeftAt: new Date() }
        );
      }
      
      // Link the team reference for remaining/added members
      await User.updateMany({ _id: { $in: members } }, { team: team._id });
    }

    await logAudit({
      actorId: req.user._id,
      actorName: req.user.name,
      role: req.user.role,
      action: 'ADMIN_UPDATE_TEAM_MEMBERS',
      targetType: 'Team',
      targetId: team._id,
      details: { teamName: team.name },
      req
    });

    return res.status(200).json({ success: true, message: 'Team members updated successfully.', team });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update team.', error: err.message });
  }
};
