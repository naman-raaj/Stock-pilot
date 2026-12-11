import { createSlice, nanoid } from '@reduxjs/toolkit';
import { loadSession } from '../utils/tokenStorage';

const getInitialTheme = () => {
  try {
    const saved = localStorage.getItem('pd-theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch (error) {
    // If localStorage is blocked, fall back to the system theme
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

export const defaultPreferences = {
  density: 'comfortable',
  pageSize: 10,
  sidebarCollapsed: false,
  reduceMotion: false,
  lowStockAlerts: true,
  lowStockThreshold: 10,
};

// Read from the stored session so saved preferences are available immediately, even after a page refresh
const savedPreferences = { ...defaultPreferences, ...(loadSession()?.user?.preferences || {}) };

const initialState = {
  theme: getInitialTheme(),
  sidebarCollapsed: savedPreferences.sidebarCollapsed,
  mobileMenuOpen: false,
  commandPaletteOpen: false,
  preferences: savedPreferences,
  toasts: [],
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleTheme(state) {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
    },
    toggleSidebar(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    setMobileMenu(state, action) {
      state.mobileMenuOpen = action.payload;
    },
    setCommandPalette(state, action) {
      state.commandPaletteOpen = action.payload;
    },
    // Applies the user's saved preferences (from MongoDB) to the UI
    applyPreferences(state, action) {
      state.preferences = { ...defaultPreferences, ...action.payload };
      state.sidebarCollapsed = state.preferences.sidebarCollapsed;
    },
    showToast: {
      reducer(state, action) {
        state.toasts.push(action.payload);
      },
      prepare(type, message) {
        return { payload: { id: nanoid(), type, message } };
      },
    },
    dismissToast(state, action) {
      state.toasts = state.toasts.filter((toast) => toast.id !== action.payload);
    },
  },
});

export const {
  toggleTheme,
  toggleSidebar,
  setMobileMenu,
  setCommandPalette,
  applyPreferences,
  showToast,
  dismissToast,
} = uiSlice.actions;
export default uiSlice.reducer;
