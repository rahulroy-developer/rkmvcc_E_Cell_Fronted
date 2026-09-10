import { User } from '../models/User.js';
import { Notice } from '../models/Notice.js';
import mongoose from 'mongoose';

// 1. GET /api/public/team
// Returns verified/active members with complete profiles who belong to teams.
// Strictly exposes only public fields: name, photo, role, team, linkedin, instagram.
export const getPublicTeam = async (req, res) => {
  try {
    const members = await User.find({
      status: 'active',
      profileComplete: true,
      role: { $in: ['member', 'admin', 'superadmin'] }
    })
      .populate('team', 'name description')
      .select('name profilePic role team linkedin instagram ecellId')
      .lean();

    const formatted = members.map(m => ({
      id: m._id,
      ecellId: m.ecellId,
      name: m.name,
      photo: m.profilePic || '/default-avatar.png',
      role: m.role === 'superadmin' ? 'Super Admin' : m.role === 'admin' ? 'Core Admin' : 'Member',
      team: m.team ? m.team.name : 'General Core',
      linkedin: m.linkedin || '',
      instagram: m.instagram || ''
    }));

    return res.status(200).json({
      success: true,
      count: formatted.length,
      data: formatted
    });
  } catch (err) {
    console.error('[Public Team API Error]', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch team roster.', error: err.message });
  }
};

// 2. GET /api/public/notices
// Returns only published notices (passed 3-admin consensus)
export const getPublicNotices = async (req, res) => {
  try {
    const notices = await Notice.find({ status: 'published' })
      .sort({ publishedAt: -1, createdAt: -1 })
      .populate('createdBy', 'name role')
      .select('title body attachment publishedAt createdAt createdBy')
      .lean();

    const formatted = notices.map(n => ({
      id: n._id,
      title: n.title,
      body: n.body,
      attachment: n.attachment || null,
      publishedAt: n.publishedAt || n.createdAt,
      postedBy: n.createdBy ? n.createdBy.name : 'E-Cell Administration'
    }));

    return res.status(200).json({
      success: true,
      count: formatted.length,
      data: formatted
    });
  } catch (err) {
    console.error('[Public Notices API Error]', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch published notices.', error: err.message });
  }
};

// 3. GET /api/public/verify/:memberId
// Resolves the QR code scanned from the member's digital ID card.
// Public, read-only proof of authenticity.
export const getPublicMemberVerification = async (req, res) => {
  try {
    const { memberId } = req.params;

    let query;
    if (mongoose.Types.ObjectId.isValid(memberId)) {
      query = { $or: [{ _id: memberId }, { ecellId: memberId }] };
    } else {
      query = { ecellId: memberId };
    }

    const member = await User.findOne(query)
      .populate('team', 'name')
      .select('name profilePic role status ecellId team verifiedAt createdAt')
      .lean();

    if (!member || member.status === 'deleted') {
      return res.status(404).json({
        success: false,
        verified: false,
        message: 'No active E-Cell member found matching this ID.'
      });
    }

    return res.status(200).json({
      success: true,
      verified: member.status === 'active',
      status: member.status,
      member: {
        name: member.name,
        photo: member.profilePic || '/default-avatar.png',
        ecellId: member.ecellId,
        role: member.role === 'superadmin' ? 'Super Admin' : member.role === 'admin' ? 'Core Admin' : 'Member',
        team: member.team ? member.team.name : 'E-Cell Core',
        memberSince: member.verifiedAt || member.createdAt
      }
    });
  } catch (err) {
    console.error('[Public Member Verification Error]', err);
    return res.status(500).json({ success: false, message: 'Verification lookup failed.', error: err.message });
  }
};

// 4. GET /api/public/teams-list
// Returns a simple list of teams for signup dropdown
export const getPublicTeamsList = async (req, res) => {
  try {
    const { Team } = await import('../models/Team.js');
    const teams = await Team.find().select('name description').lean();
    return res.status(200).json({ success: true, data: teams });
  } catch (err) {
    console.error('[Public Teams List API Error]', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch teams list.', error: err.message });
  }
};
