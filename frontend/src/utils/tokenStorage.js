
const SESSION_KEY = 'pd-session';

const readFrom = (storage) => {
  try {
    const raw = storage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
};

export const loadSession = () => readFrom(localStorage) || readFrom(sessionStorage);

export const saveSession = (session, remember) => {
  clearSession();
  const target = remember ? localStorage : sessionStorage;
  target.setItem(SESSION_KEY, JSON.stringify(session));
};

export const updateSession = (changes) => {
  const storage = readFrom(localStorage) ? localStorage : sessionStorage;
  const current = readFrom(storage);
  if (!current) return;
  storage.setItem(SESSION_KEY, JSON.stringify({ ...current, ...changes }));
};

export const clearSession = () => {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
};
