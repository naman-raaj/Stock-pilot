const fs = require('fs');
const path = require('path');
const multer = require('multer');
const ApiError = require('../utils/ApiError');

const avatarFolder = path.join(__dirname, '..', '..', 'uploads', 'avatars');
fs.mkdirSync(avatarFolder, { recursive: true });

const allowedTypes = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, avatarFolder),
  filename: (req, file, cb) => cb(null, `${req.user.id}-${Date.now()}${allowedTypes[file.mimetype]}`),
});

const uploadAvatar = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!allowedTypes[file.mimetype]) {
      return cb(new ApiError(415, 'Only JPG, PNG or WEBP images are allowed'));
    }
    cb(null, true);
  },
}).single('avatar');

module.exports = { uploadAvatar, avatarFolder };
