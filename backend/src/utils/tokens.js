const jwt = require('jsonwebtoken');
const env = require('../config/env');

const createAccessToken = (user) =>
  jwt.sign({ sub: user.id }, env.accessSecret, { expiresIn: env.accessExpires });

// When tokenVersion changes, older refresh tokens become invalid automatically (on logout)
const createRefreshToken = (user) =>
  jwt.sign({ sub: user.id, version: user.tokenVersion }, env.refreshSecret, {
    expiresIn: env.refreshExpires,
  });

const verifyAccessToken = (token) => jwt.verify(token, env.accessSecret);
const verifyRefreshToken = (token) => jwt.verify(token, env.refreshSecret);

module.exports = { createAccessToken, createRefreshToken, verifyAccessToken, verifyRefreshToken };
