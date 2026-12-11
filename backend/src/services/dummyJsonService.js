// The single place that talks to DummyJSON (a free public API).
// Login, users and the source product data come from here.
//
// If DummyJSON cannot be reached (no internet, firewall, proxy problems), every function
// falls back to the bundled offline demo data so the app keeps working.
const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const { fallbackUsers } = require('../data/fallbackUsers');
const { fallbackProducts } = require('../data/fallbackProducts');

const REQUEST_TIMEOUT_MS = 5000;
const OFFLINE_COOLDOWN_MS = 60 * 1000; // after a network failure, skip the remote API for a minute
const responseCache = new Map();
let remoteUnavailableUntil = 0;

// Node's built-in fetch ignores system proxy settings. If HTTPS_PROXY is set we route through it.
function createProxyDispatcher() {
  const proxyUrl =
    process.env.HTTPS_PROXY || process.env.https_proxy || process.env.HTTP_PROXY || process.env.http_proxy;
  if (!proxyUrl) return undefined;

  try {
    const { ProxyAgent } = require('undici');
    console.log('DummyJSON requests will use proxy:', proxyUrl);
    return new ProxyAgent(proxyUrl);
  } catch (error) {
    console.warn('Proxy is configured but the "undici" package is missing. Run: npm install');
    return undefined;
  }
}

const proxyDispatcher = createProxyDispatcher();

function createNetworkError(message) {
  const error = new ApiError(502, message);
  error.networkFailure = true; // lets the fallback logic tell network problems from real API answers
  return error;
}

async function callDummyJson(path, options = {}) {
  if (Date.now() < remoteUnavailableUntil) {
    throw createNetworkError('DummyJSON is currently unreachable (using offline data).');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    return await fetch(`${env.dummyJsonUrl}${path}`, {
      ...options,
      signal: controller.signal,
      ...(proxyDispatcher ? { dispatcher: proxyDispatcher } : {}),
    });
  } catch (error) {
    remoteUnavailableUntil = Date.now() + OFFLINE_COOLDOWN_MS;
    console.warn('DummyJSON is unreachable, switching to offline demo data. Reason:', error.cause || error.message);
    throw createNetworkError('DummyJSON is unreachable right now. Please try again in a moment.');
  } finally {
    clearTimeout(timer);
  }
}

async function getJson(path) {
  const response = await callDummyJson(path);
  if (!response.ok) {
    if (response.status >= 500) throw createNetworkError('DummyJSON is having problems right now.');
    throw new ApiError(response.status === 404 ? 404 : 502, 'Could not load data from DummyJSON');
  }
  return response.json();
}

// Runs the remote call; if the network is the problem, answers from the offline data instead
async function withFallback(remoteCall, fallbackCall) {
  try {
    return await remoteCall();
  } catch (error) {
    if (error.networkFailure) return fallbackCall();
    throw error;
  }
}

// Small in-memory cache so the dashboard does not hit the external API on every load
async function withCache(key, ttlMs, loader) {
  const cached = responseCache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.value;

  const value = await loader();
  responseCache.set(key, { value, expiresAt: Date.now() + ttlMs });
  return value;
}

const toLoginResult = (user, offlineMode) => ({
  id: user.id,
  username: user.username,
  email: user.email,
  firstName: user.firstName,
  lastName: user.lastName,
  gender: user.gender,
  image: user.image,
  offlineMode,
});

async function loginWithDummyJson(username, password) {
  return withFallback(
    async () => {
      const response = await callDummyJson('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, expiresInMins: 30 }),
      });

      if (response.status === 400 || response.status === 401) {
        throw new ApiError(401, 'Incorrect username or password');
      }
      if (response.status >= 500) throw createNetworkError('DummyJSON login is having problems right now.');
      if (!response.ok) throw new ApiError(502, 'The login service is not available right now');

      return { ...(await response.json()), offlineMode: false };
    },
    async () => {
      const user = fallbackUsers.find((item) => item.username === username && item.password === password);
      if (!user) {
        throw new ApiError(
          401,
          'Incorrect username or password. The external login service is offline, so only the demo accounts work (for example emilys / emilyspass).'
        );
      }
      return toLoginResult(user, true);
    }
  );
}

const getUserById = (id) =>
  withFallback(
    () => getJson(`/users/${id}`),
    async () => {
      const user = fallbackUsers.find((item) => item.id === Number(id));
      if (!user) throw new ApiError(404, 'User not found');
      return user;
    }
  );

async function listUsers({ limit, skip, search }) {
  return withFallback(
    () => {
      const query = new URLSearchParams({ limit, skip });
      if (search) {
        query.set('q', search);
        return getJson(`/users/search?${query}`);
      }
      return getJson(`/users?${query}`);
    },
    async () => {
      const term = (search || '').toLowerCase();
      const matches = term
        ? fallbackUsers.filter((user) =>
            `${user.firstName} ${user.lastName} ${user.username} ${user.email}`.toLowerCase().includes(term)
          )
        : fallbackUsers;
      return { users: matches.slice(skip, skip + limit), total: matches.length, skip, limit };
    }
  );
}

const getTotalUsers = () =>
  withCache('users-total', 10 * 60 * 1000, () =>
    withFallback(
      async () => (await getJson('/users?limit=1&select=id')).total,
      async () => fallbackUsers.length
    )
  );

const getAllProducts = () =>
  withFallback(
    () => getJson('/products?limit=0'),
    async () => ({ products: fallbackProducts, total: fallbackProducts.length })
  );

// Used by the health endpoint (Settings page) to show whether the live API is reachable
const checkRemoteStatus = () =>
  withCache('remote-status', 30 * 1000, async () => {
    try {
      await getJson('/users?limit=1&select=id');
      return 'online';
    } catch (error) {
      return error.networkFailure ? 'offline' : 'online';
    }
  });

module.exports = {
  loginWithDummyJson,
  getUserById,
  listUsers,
  getTotalUsers,
  getAllProducts,
  checkRemoteStatus,
};
