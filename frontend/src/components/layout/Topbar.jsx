import { useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Menu, Search } from 'lucide-react';
import ThemeToggle from '../common/ThemeToggle';
import NotificationBell from './NotificationBell';
import UserMenu from './UserMenu';
import { setCommandPalette, setMobileMenu } from '../../store/uiSlice';

const pageTitles = {
  '/': 'Dashboard',
  '/products': 'Products',
  '/users': 'Users',
  '/profile': 'My Profile',
  '/settings': 'Settings',
};

export default function Topbar() {
  const dispatch = useDispatch();
  const { pathname } = useLocation();

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button type="button" className="icon-button topbar-menu-button" onClick={() => dispatch(setMobileMenu(true))} aria-label="Open menu">
          <Menu size={20} />
        </button>
        <h1 className="topbar-title">{pageTitles[pathname] || 'Dashboard'}</h1>
      </div>

      <button type="button" className="topbar-search" onClick={() => dispatch(setCommandPalette(true))}>
        <Search size={17} />
        <span>Search products or jump to a page…</span>
        <kbd>Ctrl K</kbd>
      </button>

      <div className="topbar-right">
        <button type="button" className="icon-button topbar-search-icon" onClick={() => dispatch(setCommandPalette(true))} aria-label="Search">
          <Search size={19} />
        </button>
        <ThemeToggle />
        <NotificationBell />
        <UserMenu />
      </div>
    </header>
  );
}
