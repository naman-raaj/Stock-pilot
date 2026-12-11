const fs = require('fs');
const path = require('path');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const ActivityLog = require('../models/ActivityLog');
const { avatarFolder } = require('../middleware/uploadAvatar');
const { validateProfileBody, validatePreferencesBody } = require('../validators/profileValidator');
const { logActivity } = require('../services/activityService');

const UPLOADED_AVATAR_PREFIX = '/uploads/avatars/';

// GET /api/profile
const getProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user.toPublic() });
});

// PUT /api/profile
const updateProfile = asyncHandler(async (req, res) => {
  const updates = validateProfileBody(req.body);
  Object.assign(req.user, updates);
  await req.user.save();

  await logActivity(req.user.id, 'profile_updated', 'Updated profile details');
  res.json({ success: true, data: req.user.toPublic() });
});

// PUT /api/profile/preferences  (the Settings page saves here)
const updatePreferences = asyncHandler(async (req, res) => {
  const updates = validatePreferencesBody(req.body);
  Object.entries(updates).forEach(([key, value]) => {
    req.user.preferences[key] = value;
  });
  await req.user.save();

  await logActivity(req.user.id, 'settings_updated', 'Updated settings preferences');
  res.json({ success: true, data: req.user.toPublic() });
});

// POST /api/profile/avatar  (multipart/form-data, field name: avatar)
const uploadProfileAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No image selected');

  const previousAvatar = req.user.avatar;
  req.user.avatar = `${UPLOADED_AVATAR_PREFIX}${req.file.filename}`;
  await req.user.save();

  // Remove the previously uploaded image from disk (leave external DummyJSON images alone)
  if (previousAvatar && previousAvatar.startsWith(UPLOADED_AVATAR_PREFIX)) {
    fs.unlink(path.join(avatarFolder, path.basename(previousAvatar)), () => {});
  }

  await logActivity(req.user.id, 'avatar_updated', 'Updated profile photo');
  res.json({ success: true, data: req.user.toPublic() });
});

// GET /api/profile/activity
const getActivity = asyncHandler(async (req, res) => {
  const items = await ActivityLog.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(20).lean();
  res.json({ success: true, data: items });
});

module.exports = { getProfile, updateProfile, updatePreferences, uploadProfileAvatar, getActivity };
