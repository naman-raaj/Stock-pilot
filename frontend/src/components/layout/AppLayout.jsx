import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import CommandPalette from './CommandPalette';
import { applyPreferences, setCommandPalette, setMobileMenu } from '../../store/uiSlice';

// Common frame for signed-in pages: sidebar + topbar + the page content (Outlet)
export default function AppLayout() {
  const dispatch = useDispatch();
  const location = useLocation();
  const savedPreferences = useSelector((state) => state.auth.user?.preferences);
  const { sidebarCollapsed, commandPaletteOpen, preferences } = useSelector((state) => state.ui);

  // After sign-in, apply the user's preferences saved in MongoDB to the UI
  useEffect(() => {
    if (savedPreferences) dispatch(applyPreferences(savedPreferences));
  }, [dispatch, savedPreferences]);

  // Disable all animations when the "Reduce motion" setting is on
  useEffect(() => {
    document.documentElement.dataset.motion = preferences.reduceMotion ? 'reduced' : 'full';
  }, [preferences.reduceMotion]);

  // On route change, close the mobile menu and scroll to the top
  useEffect(() => {
    dispatch(setMobileMenu(false));
    window.scrollTo({ top: 0 });
  }, [dispatch, location.pathname]);

  // Open search with Ctrl/Cmd + K
  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        dispatch(setCommandPalette(true));
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [dispatch]);

  return (
    <div className={`app-shell density-${preferences.density} ${sidebarCollapsed ? 'app-shell-collapsed' : ''}`}>
      <Sidebar />
      <div className="app-main">
        <Topbar />
        <main className="page-container" key={location.pathname}>
          <Outlet />
        </main>
      </div>
      {commandPaletteOpen && <CommandPalette />}
    </div>
  );
}
