const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { validateLoginBody } = require('../validators/authValidator');
const { loginWithDummyJson, getUserById } = require('../services/dummyJsonService');
const { createAccessToken, createRefreshToken, verifyRefreshToken } = require('../utils/tokens');
const { logActivity } = require('../services/activityService');

const buildSession = (user) => ({
  user: user.toPublic(),
  accessToken: createAccessToken(user),
  refreshToken: createRefreshToken(user),
});

// POST /api/auth/login
// Step 1: verify credentials with DummyJSON  Step 2: save/update the user in MongoDB  Step 3: issue our own JWT
const login = asyncHandler(async (req, res) => {
  const { username, password } = validateLoginBody(req.body);

  const remoteLogin = await loginWithDummyJson(username, password);

  // One more call for extra profile details (phone, company, role); login still works if it fails
  let remoteProfile = {};
  try {
    remoteProfile = await getUserById(remoteLogin.id);
  } catch (error) {
    remoteProfile = {};
  }

  // Fields the user can edit later are only set the first time ($setOnInsert)
  const user = await User.findOneAndUpdate(
    { externalId: remoteLogin.id },
    {
      $set: {
        username: remoteLogin.username,
        email: remoteLogin.email,
        role: remoteProfile.role || 'user',
        lastLoginAt: new Date(),
      },
      $setOnInsert: {
        firstName: remoteLogin.firstName,
        lastName: remoteLogin.lastName,
        gender: remoteLogin.gender,
        avatar: remoteLogin.image,
        phone: remoteProfile.phone || '',
        company: remoteProfile.company?.name || '',
        location: remoteProfile.address ? `${remoteProfile.address.city}, ${remoteProfile.address.country}` : '',
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await logActivity(user.id, 'login', 'Signed in to the dashboard');

  // offlineMode tells the frontend that the demo data was used because DummyJSON was unreachable
  res.json({ success: true, data: { ...buildSession(user), offlineMode: Boolean(remoteLogin.offlineMode) } });
});

// POST /api/auth/refresh
const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) throw new ApiError(400, 'Refresh token is missing');

  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (error) {
    throw new ApiError(401, 'Your session has expired, please sign in again');
  }

  const user = await User.findById(payload.sub);
  if (!user || user.tokenVersion !== payload.version) {
    throw new ApiError(401, 'Your session is no longer valid, please sign in again');
  }

  res.json({ success: true, data: buildSession(user) });
});

// POST /api/auth/logout
const logout = asyncHandler(async (req, res) => {
  req.user.tokenVersion += 1; // all older refresh tokens become invalid
  await req.user.save();
  res.json({ success: true, message: 'Signed out successfully' });
});

// GET /api/auth/me
const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user.toPublic() });
});

module.exports = { login, refresh, logout, me };
