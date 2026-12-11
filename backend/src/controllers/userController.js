const asyncHandler = require('../utils/asyncHandler');
const { toPositiveInt } = require('../utils/helpers');
const { listUsers, getUserById } = require('../services/dummyJsonService');

// GET /api/users?page=1&limit=12&search=john
// This data comes from DummyJSON's live /users endpoint (proxied through the backend)
const getUsers = asyncHandler(async (req, res) => {
  const page = toPositiveInt(req.query.page, 1);
  const limit = toPositiveInt(req.query.limit, 12, 50);
  const search = String(req.query.search || '').trim();

  const data = await listUsers({ limit, skip: (page - 1) * limit, search });

  res.json({
    success: true,
    data: data.users,
    pagination: { page, limit, total: data.total, totalPages: Math.max(1, Math.ceil(data.total / limit)) },
  });
});

// GET /api/users/:id
const getUser = asyncHandler(async (req, res) => {
  const user = await getUserById(req.params.id);
  res.json({ success: true, data: user });
});

module.exports = { getUsers, getUser };
