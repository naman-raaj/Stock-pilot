import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Moon, Sun } from 'lucide-react';
import { toggleTheme } from '../../store/uiSlice';

// Updates <html data-theme="..."> when the theme changes; all CSS variables switch from it
export function useApplyTheme() {
  const theme = useSelector((state) => state.ui.theme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('pd-theme', theme);
    } catch (error) {
      // Storage may be unavailable in private mode; that is fine
    }
  }, [theme]);
}

export default function ThemeToggle() {
  const dispatch = useDispatch();
  const theme = useSelector((state) => state.ui.theme);
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      className={`theme-toggle ${isDark ? 'theme-toggle-dark' : ''}`}
      onClick={() => dispatch(toggleTheme())}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Light mode' : 'Dark mode'}
    >
      <Sun size={18} className="theme-icon theme-icon-sun" />
      <Moon size={18} className="theme-icon theme-icon-moon" />
    </button>
  );
}
