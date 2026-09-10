import QRCode from 'qrcode';
import { User } from '../models/User.js';
import { Task } from '../models/Task.js';
import { Event } from '../models/Event.js';
import { Notification } from '../models/Notification.js';
import { logAudit } from '../utils/auditLogger.js';

// Get current member profile
export const getMemberProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('team', 'name description')
      .populate('verifiedBy', 'name role')
      .select('-passwordHash');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Dynamic streak calculation for this member
    const now = new Date();
    let currentStreak = user.streak?.count || 1;
    const lastActive = user.streak?.lastActiveDate ? new Date(user.streak.lastActiveDate) : null;

    if (lastActive) {
      const msPerDay = 1000 * 60 * 60 * 24;
      const lastDay = Math.floor(lastActive.getTime() / msPerDay);
      const currentDay = Math.floor(now.getTime() / msPerDay);
      const diffDays = currentDay - lastDay;

      if (diffDays === 1) {
        currentStreak += 1;
        user.streak = { count: currentStreak, lastActiveDate: now };
        await user.save();
      } else if (diffDays > 1) {
        currentStreak = 1;
        user.streak = { count: currentStreak, lastActiveDate: now };
        await user.save();
      }
    } else {
      user.streak = { count: 1, lastActiveDate: now };
      await user.save();
    }

    return res.status(200).json({ success: true, user });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch profile.', error: err.message });
  }
};

// Get Digital ID Card Data + Scannable QR Code
export const getDigitalIdCard = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('team', 'name');

    if (!user.ecellId || user.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'Digital ID Card is only available for active, verified members.'
      });
    }

    const clientOrigin = process.env.CLIENT_URL || `${req.protocol}://${req.get('host')}`;
    const verificationUrl = `${clientOrigin}/verify/${user.ecellId}`;
    const portalLoginUrl = `${clientOrigin}/team-portal/login/member`;

    // Generate QR Code data URL encoding the verification URL
    const qrCodeDataUrl = await QRCode.toDataURL(verificationUrl, {
      margin: 1,
      width: 280,
      color: {
        dark: '#0f172a',
        light: '#ffffff'
      }
    });

    // Populate social handles from DB
    let handles = user.socialHandles || [];
    if (handles.length === 0) {
      if (user.linkedin) {
        handles.push({
          platform: 'linkedin',
          url: user.linkedin.startsWith('http') ? user.linkedin : `https://${user.linkedin}`,
          isHidden: false
        });
      }
      if (user.instagram) {
        const rawIg = user.instagram.replace(/^@/, '');
        handles.push({
          platform: 'instagram',
          url: rawIg.startsWith('http') ? rawIg : `https://instagram.com/${rawIg}`,
          isHidden: false
        });
      }
    }

    return res.status(200).json({
      success: true,
      card: {
        front: {
          name: user.name,
          pic: user.profilePic || '/default-avatar.png',
          ecellId: user.ecellId,
          email: user.email,
          contactNo: user.mobile,
          team: user.team ? user.team.name : 'Executive Core',
          role: user.role === 'superadmin' ? 'Super Admin' : user.role === 'admin' ? 'Admin' : 'Normal Member',
          socialHandles: handles,
          instagram: user.instagram || (handles.find(h => h.platform === 'instagram')?.url) || '',
          linkedin: user.linkedin || (handles.find(h => h.platform === 'linkedin')?.url) || '',
          website: 'rkmvcc.ac.in'
        },
        back: {
          verificationUrl,
          qrCodeDataUrl,
          portalLoginUrl
        }
      }
    });
  } catch (err) {
    console.error('[Digital ID Card Error]', err);
    return res.status(500).json({ success: false, message: 'Failed to generate ID card.', error: err.message });
  }
};

// View Assigned Tasks
export const getMemberTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user._id })
      .populate('createdBy', 'name email')
      .sort({ dueDate: 1 });

    return res.status(200).json({ success: true, count: tasks.length, tasks });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load tasks.', error: err.message });
  }
};

// Submit Task Work
export const submitTaskWork = async (req, res) => {
  try {
    if (req.user.status === 'deactivated') {
      return res.status(403).json({
        success: false,
        message: 'Your account is deactivated. Deactivated members cannot submit task work.'
      });
    }

    const { taskId } = req.params;
    const { link, notes } = req.body;
    const filePath = req.file ? req.file.path : '';

    const task = await Task.findOne({ _id: taskId, assignedTo: req.user._id });
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found or not assigned to you.' });
    }

    task.submission = {
      link: link || task.submission?.link || '',
      file: filePath || task.submission?.file || '',
      notes: notes || task.submission?.notes || '',
      submittedBy: req.user._id,
      submittedAt: new Date()
    };
    task.status = 'submitted';
    await task.save();

    // Notify task creator (admin)
    await Notification.create({
      user: task.createdBy,
      title: 'Task Submission Received',
      message: `${req.user.name} has submitted work for task: "${task.title}".`,
      type: 'task',
      link: `/team-portal/dashboard/admin/tasks`
    });

    await logAudit({
      actorId: req.user._id,
      actorName: req.user.name,
      role: 'member',
      action: 'SUBMIT_TASK_WORK',
      targetType: 'Task',
      targetId: task._id,
      details: { taskTitle: task.title, hasLink: Boolean(link), hasFile: Boolean(filePath) },
      req
    });

    return res.status(200).json({
      success: true,
      message: 'Task submission sent successfully!',
      task
    });
  } catch (err) {
    console.error('[Submit Task Error]', err);
    return res.status(500).json({ success: false, message: 'Failed to submit task.', error: err.message });
  }
};

// View Meetings & Google Meet links
export const getMemberMeetings = async (req, res) => {
  try {
    const meetings = await Event.find({
      $or: [{ attendees: req.user._id }, { attendees: { $size: 0 } }]
    })
      .populate('createdBy', 'name')
      .sort({ dateTime: 1 });

    return res.status(200).json({ success: true, count: meetings.length, meetings });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load meetings.', error: err.message });
  }
};

// In-app Notifications
export const getMemberNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);

    const unreadCount = await Notification.countDocuments({ user: req.user._id, read: false });

    return res.status(200).json({ success: true, unreadCount, notifications });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load notifications.', error: err.message });
  }
};

// Mark Notification as Read
export const markNotificationRead = async (req, res) => {
  try {
    const { id } = req.params;
    await Notification.findOneAndUpdate({ _id: id, user: req.user._id }, { read: true });
    return res.status(200).json({ success: true, message: 'Marked as read.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update notification.', error: err.message });
  }
};

// Mark All Notifications as Read
export const markAllNotificationsRead = async (req, res) => {
  try {
    await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
    return res.status(200).json({ success: true, message: 'All notifications marked as read.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update notifications.', error: err.message });
  }
};
