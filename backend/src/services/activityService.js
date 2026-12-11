const ActivityLog = require('../models/ActivityLog');

// The main request should not fail even if saving the activity fails
async function logActivity(userId, type, message) {
  try {
    await ActivityLog.create({ user: userId, type, message });
  } catch (error) {
    console.error('Failed to save activity log:', error.message);
  }
}

module.exports = { logActivity };
