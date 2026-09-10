import { User } from '../models/User.js';
import { Team } from '../models/Team.js';
import { AuditLog } from '../models/AuditLog.js';
import { Notification } from '../models/Notification.js';
import { logAudit } from '../utils/auditLogger.js';

// 1. Promote Normal Member to Admin (or Demote Admin to Member)
export const updateMemberRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body; // 'admin' or 'member'

    if (!['member', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid target role. Allowed: "member" or "admin".' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (user.role === 'superadmin') {
      return res.status(403).json({ success: false, message: 'Cannot modify role of a Super Admin.' });
    }

    const oldRole = user.role;
    user.role = role;
    await user.save();

    await Notification.create({
      user: user._id,
      title: `Role Updated to ${role.toUpperCase()} 🎖️`,
      message: `A Super Admin has updated your role to ${role}. Your permissions have changed accordingly.`,
      type: 'system'
    });

    await logAudit({
      actorId: req.user._id,
      actorName: req.user.name,
      role: 'superadmin',
      action: `ROLE_CHANGE_${oldRole.toUpperCase()}_TO_${role.toUpperCase()}`,
      targetType: 'User',
      targetId: user._id,
      details: { previousRole: oldRole, newRole: role, targetEmail: user.email },
      req
    });

    return res.status(200).json({
      success: true,
      message: `User ${user.name} role successfully updated to ${role}.`,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    console.error('[Role Update Error]', err);
    return res.status(500).json({ success: false, message: 'Failed to update member role.', error: err.message });
  }
};

// 2. Create Team
// STRICT RULE: A team cannot be created without at least 1 Admin assigned to it.
export const createTeam = async (req, res) => {
  try {
    const { name, description, admins = [], members = [] } = req.body;

    if (!Array.isArray(admins) || admins.length < 1) {
      return res.status(400).json({
        success: false,
        message: 'A team cannot be created without at least 1 Admin assigned to it.'
      });
    }

    // Auto-inject all Super Admins into the team
    const superAdmins = await User.find({ role: 'superadmin' }).select('_id');
    const superAdminIds = superAdmins.map(sa => sa._id.toString());
    
    // Merge super admins into admins array uniquely
    const uniqueAdmins = [...new Set([...admins, ...superAdminIds])];

    // Verify all designated admins exist and hold admin/superadmin role
    const adminUsers = await User.find({ _id: { $in: uniqueAdmins } });
    if (adminUsers.length !== uniqueAdmins.length) {
      return res.status(400).json({ success: false, message: 'One or more designated admins were not found.' });
    }

    const nonAdminFound = adminUsers.some(u => u.role !== 'admin' && u.role !== 'superadmin');
    if (nonAdminFound) {
      return res.status(400).json({
        success: false,
        message: 'All users assigned as team admins must hold an Admin or Super Admin role.'
      });
    }

    const standardAdminCount = adminUsers.filter(u => u.role === 'admin').length;
    if (standardAdminCount > 3) {
      return res.status(400).json({ success: false, message: 'A team can have a maximum of 3 standard admins.' });
    }

    const existingTeam = await Team.findOne({ name: name.trim() });
    if (existingTeam) {
      return res.status(400).json({ success: false, message: 'A team with this name already exists.' });
    }

    const team = await Team.create({
      name: name.trim(),
      description: description || '',
      admins: uniqueAdmins,
      members
    });

    // Update members and admins' team reference
    const allUserIds = [...new Set([...uniqueAdmins, ...members])];
    await User.updateMany({ _id: { $in: allUserIds } }, { team: team._id });

    await logAudit({
      actorId: req.user._id,
      actorName: req.user.name,
      role: 'superadmin',
      action: 'CREATE_TEAM',
      targetType: 'Team',
      targetId: team._id,
      details: { teamName: team.name, adminCount: admins.length, memberCount: members.length },
      req
    });

    return res.status(201).json({
      success: true,
      message: `Team "${team.name}" created successfully with ${admins.length} admin(s).`,
      team
    });
  } catch (err) {
    console.error('[Create Team Error]', err);
    return res.status(500).json({ success: false, message: 'Failed to create team.', error: err.message });
  }
};

// 3. Update Team (Assign/reassign admins and members)
export const updateTeam = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { name, description, admins, members } = req.body;

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found.' });
    }

    if (admins !== undefined) {
      if (!Array.isArray(admins)) {
        return res.status(400).json({ success: false, message: 'Admins must be an array.' });
      }

      // Auto-inject all Super Admins into the team
      const superAdmins = await User.find({ role: 'superadmin' }).select('_id');
      const superAdminIds = superAdmins.map(sa => sa._id.toString());
      
      const uniqueAdmins = [...new Set([...admins, ...superAdminIds])];

      const adminUsers = await User.find({ _id: { $in: uniqueAdmins } });
      if (adminUsers.length !== uniqueAdmins.length) {
        return res.status(400).json({ success: false, message: 'One or more designated admins were not found.' });
      }

      const nonAdminFound = adminUsers.some(u => u.role !== 'admin' && u.role !== 'superadmin');
      if (nonAdminFound) {
        return res.status(400).json({
          success: false,
          message: 'All users assigned as team admins must hold an Admin or Super Admin role.'
        });
      }

      const standardAdminCount = adminUsers.filter(u => u.role === 'admin').length;
      if (standardAdminCount > 3) {
        return res.status(400).json({ success: false, message: 'A team can have a maximum of 3 standard admins.' });
      }

      team.admins = uniqueAdmins;
    }

    if (name) team.name = name.trim();
    if (description !== undefined) team.description = description;
    if (members !== undefined) team.members = members;

    await team.save();

    // Re-link users' team field
    const allUserIds = [...new Set([...(team.admins || []), ...(team.members || [])])];
    await User.updateMany({ _id: { $in: allUserIds } }, { team: team._id });

    await logAudit({
      actorId: req.user._id,
      actorName: req.user.name,
      role: 'superadmin',
      action: 'UPDATE_TEAM',
      targetType: 'Team',
      targetId: team._id,
      details: { teamName: team.name },
      req
    });

    return res.status(200).json({ success: true, message: 'Team updated successfully.', team });
  } catch (err) {
    console.error('[Update Team Error]', err);
    return res.status(500).json({ success: false, message: 'Failed to update team.', error: err.message });
  }
};

// 4. List All Teams
export const getTeams = async (req, res) => {
  try {
    const teams = await Team.find()
      .populate('admins', 'name email role profilePic')
      .populate('members', 'name email role profilePic status ecellId')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, count: teams.length, teams });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load teams.', error: err.message });
  }
};

// 5. System Audit Logs Viewer
export const getAuditLogs = async (req, res) => {
  try {
    const { page = 1, limit = 20, action, role } = req.query;
    const query = {};

    if (action) query.action = { $regex: action, $options: 'i' };
    if (role) query.role = role;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await AuditLog.countDocuments(query);
    const logs = await AuditLog.find(query)
      .populate('actor', 'name email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    return res.status(200).json({
      success: true,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      logs
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch audit logs.', error: err.message });
  }
};
