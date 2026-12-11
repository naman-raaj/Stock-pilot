import { NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Boxes, ChevronsLeft, ChevronsRight, LayoutDashboard, Package, Settings, UserCircle, Users, X } from 'lucide-react';
import { setMobileMenu, toggleSidebar } from '../../store/uiSlice';

const navigationLinks = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/products', label: 'Products', icon: Package },
  { to: '/users', label: 'Users', icon: Users },
  { to: '/profile', label: 'My Profile', icon: UserCircle },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  const dispatch = useDispatch();
  const { sidebarCollapsed, mobileMenuOpen } = useSelector((state) => state.ui);

  const closeMobileMenu = () => dispatch(setMobileMenu(false));

  return (
    <>
      <div className={`sidebar-overlay ${mobileMenuOpen ? 'sidebar-overlay-visible' : ''}`} onClick={closeMobileMenu} />

      <aside className={`sidebar ${sidebarCollapsed ? 'sidebar-collapsed' : ''} ${mobileMenuOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <span className="brand-logo">
            <Boxes size={20} />
          </span>
          <span className="brand-name">
            Stock<span>Pilot</span>
          </span>
          <button type="button" className="icon-button sidebar-close-button" onClick={closeMobileMenu} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <p className="sidebar-section-title">Menu</p>
          {navigationLinks.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              title={label}
              onClick={closeMobileMenu}
              className={({ isActive }) => `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`}
            >
              <Icon size={19} />
              <span className="sidebar-link-label">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-tip">
            <p>Quick search</p>
            <span>
              Press <kbd>Ctrl</kbd> + <kbd>K</kbd>
            </span>
          </div>
          <button type="button" className="sidebar-collapse-button" onClick={() => dispatch(toggleSidebar())}>
            {sidebarCollapsed ? <ChevronsRight size={18} /> : <ChevronsLeft size={18} />}
            <span className="sidebar-link-label">Collapse</span>
          </button>
        </div>
      </aside>
    </>
  );
}
