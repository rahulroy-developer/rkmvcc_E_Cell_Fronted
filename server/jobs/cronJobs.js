import cron from 'node-cron';
import { ApprovalRequest } from '../models/ApprovalRequest.js';
import { Notification } from '../models/Notification.js';
import { Event } from '../models/Event.js';
import { logAudit } from '../utils/auditLogger.js';
import { sendEmail, emailTemplates } from '../utils/mailer.js';

export const initCronJobs = () => {
  console.log('[Cron] Initializing scheduled jobs...');

  // 1. Approval Request Expiry Check — Runs every hour
  cron.schedule('0 * * * *', async () => {
    try {
      const now = new Date();
      const expiredRequests = await ApprovalRequest.find({
        status: 'pending',
        expiresAt: { $lte: now }
      }).populate('requestedBy');

      for (const req of expiredRequests) {
        req.status = 'expired';
        await req.save();

        // Notify requester
        if (req.requestedBy) {
          await Notification.create({
            user: req.requestedBy._id,
            title: 'Approval Request Expired',
            message: `Your request (${req.actionType.replace('_', ' ')}) has expired after 7 days without reaching 3 admin approvals.`,
            type: 'approval'
          });

          if (req.requestedBy.email) {
            await sendEmail({
              to: req.requestedBy.email,
              subject: 'Approval Request Expired — E-Cell Portal',
              text: `Your approval request of type "${req.actionType}" has expired because it did not receive 3 admin approvals within 7 days.`
            });
          }
        }

        await logAudit({
          action: 'EXPIRE_APPROVAL_REQUEST',
          targetType: 'ApprovalRequest',
          targetId: req._id,
          details: { actionType: req.actionType, expiresAt: req.expiresAt }
        });
      }

      if (expiredRequests.length > 0) {
        console.log(`[Cron] Auto-expired ${expiredRequests.length} stale approval request(s).`);
      }
    } catch (err) {
      console.error('[Cron Error] Approval expiry check failed:', err.message);
    }
  });

  // 2. Upcoming Meeting Reminders — Runs every 15 minutes
  cron.schedule('*/15 * * * *', async () => {
    try {
      const now = new Date();
      const windowStart = new Date(now.getTime() + 10 * 60 * 1000); // 10 mins from now
      const windowEnd = new Date(now.getTime() + 25 * 60 * 1000); // 25 mins from now

      const upcomingMeetings = await Event.find({
        dateTime: { $gte: windowStart, $lte: windowEnd }
      }).populate('attendees');

      for (const meeting of upcomingMeetings) {
        for (const attendee of meeting.attendees) {
          // Check if notification already sent to avoid duplicate spam
          const exists = await Notification.findOne({
            user: attendee._id,
            type: 'meeting',
            link: meeting.meetLink,
            createdAt: { $gte: new Date(now.getTime() - 30 * 60 * 1000) }
          });

          if (!exists) {
            await Notification.create({
              user: attendee._id,
              title: `Upcoming Meeting: ${meeting.title}`,
              message: `Your meeting starts at ${new Date(meeting.dateTime).toLocaleTimeString()}. Join using Google Meet.`,
              type: 'meeting',
              link: meeting.meetLink
            });

            if (attendee.email) {
              await sendEmail({
                to: attendee.email,
                ...emailTemplates.meetingInvite(attendee.name, meeting.title, meeting.dateTime, meeting.meetLink)
              });
            }
          }
        }
      }
    } catch (err) {
      console.error('[Cron Error] Meeting reminder sweep failed:', err.message);
    }
  });

  // 3. Auto-deactivate users without a team for 1 week — Runs daily at midnight
  cron.schedule('0 0 * * *', async () => {
    try {
      const { User } = await import('../models/User.js');
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const usersToDeactivate = await User.find({
        team: null,
        teamLeftAt: { $lte: sevenDaysAgo },
        status: { $in: ['active', 'pending_verification'] }
      });

      for (const user of usersToDeactivate) {
        user.status = 'deactivated';
        await user.save();

        await Notification.create({
          user: user._id,
          title: 'Account Automatically Deactivated',
          message: 'Your account was deactivated because you have not been part of a team for 1 week.',
          type: 'system'
        });

        if (user.email) {
          await sendEmail({
            to: user.email,
            subject: 'Account Deactivated — E-Cell Portal',
            text: 'Your account on the E-Cell Portal has been automatically deactivated because you have not been assigned to any team for 1 week. Please contact an admin if you believe this is a mistake.'
          });
        }

        await logAudit({
          action: 'AUTO_DEACTIVATE_USER',
          targetType: 'User',
          targetId: user._id,
          details: { email: user.email, teamLeftAt: user.teamLeftAt }
        });
      }

      if (usersToDeactivate.length > 0) {
        console.log(`[Cron] Auto-deactivated ${usersToDeactivate.length} users due to 1-week team absence.`);
      }
    } catch (err) {
      console.error('[Cron Error] Auto-deactivation job failed:', err.message);
    }
  });
};
