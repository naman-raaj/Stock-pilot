const express = require('express');
const mongoose = require('mongoose');
const rateLimit = require('express-rate-limit');

const { requireAuth } = require('../middleware/authMiddleware');
const { uploadAvatar } = require('../middleware/uploadAvatar');
const auth = require('../controllers/authController');
const products = require('../controllers/productController');
const dashboard = require('../controllers/dashboardController');
const users = require('../controllers/userController');
const profile = require('../controllers/profileController');
const { checkRemoteStatus } = require('../services/dummyJsonService');

const router = express.Router();

// Rate limit on login to prevent brute force: max 20 attempts per 15 minutes
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many login attempts. Please try again in 15 minutes.' },
});

// Public routes
router.get('/health', async (req, res) => {
  res.json({
    success: true,
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    dummyJson: await checkRemoteStatus(),
    uptimeSeconds: Math.round(process.uptime()),
    time: new Date().toISOString(),
  });
});
router.post('/auth/login', loginLimiter, auth.login);
router.post('/auth/refresh', auth.refresh);

// All routes below this point require sign-in
router.use(requireAuth);

router.post('/auth/logout', auth.logout);
router.get('/auth/me', auth.me);

router.get('/dashboard/summary', dashboard.getDashboardSummary);

// Note: fixed paths must be declared before the /:id routes
router.get('/products', products.listProducts);
router.get('/products/categories', products.listCategories);
router.get('/products/low-stock', products.listLowStock);
router.get('/products/export', products.exportProductsCsv);
router.post('/products/import', products.importProducts);
router.post('/products', products.createProduct);
router.get('/products/:id', products.getProduct);
router.put('/products/:id', products.updateProduct);
router.delete('/products/:id', products.deleteProduct);

router.get('/users', users.getUsers);
router.get('/users/:id', users.getUser);

router.get('/profile', profile.getProfile);
router.put('/profile', profile.updateProfile);
router.put('/profile/preferences', profile.updatePreferences);
router.get('/profile/activity', profile.getActivity);
router.post(
  '/profile/avatar',
  (req, res, next) => uploadAvatar(req, res, (error) => (error ? next(error) : next())),
  profile.uploadProfileAvatar
);

module.exports = router;
