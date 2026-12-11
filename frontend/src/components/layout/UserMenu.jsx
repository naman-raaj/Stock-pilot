import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ChevronDown, LogOut, Settings, UserCircle } from 'lucide-react';
import Avatar from '../common/Avatar';
import useClickOutside from '../../hooks/useClickOutside';
import useToast from '../../hooks/useToast';
import { logoutUser } from '../../store/authSlice';

export default function UserMenu() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  useClickOutside(wrapperRef, () => setIsOpen(false), isOpen);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    toast.info('You have been signed out');
    navigate('/login', { replace: true });
  };

  return (
    <div className="dropdown-wrapper" ref={wrapperRef}>
      <button type="button" className="user-menu-button" onClick={() => setIsOpen((open) => !open)}>
        <Avatar src={user?.avatar} name={user?.fullName} size={34} />
        <span className="user-menu-text">
          <strong>{user?.firstName}</strong>
          <small>{user?.role}</small>
        </span>
        <ChevronDown size={16} className={`user-menu-chevron ${isOpen ? 'user-menu-chevron-open' : ''}`} />
      </button>

      {isOpen && (
        <div className="dropdown-panel user-menu-panel">
          <div className="user-menu-summary">
            <strong>{user?.fullName}</strong>
            <span>{user?.email}</span>
          </div>
          <Link to="/profile" className="dropdown-item" onClick={() => setIsOpen(false)}>
            <UserCircle size={17} /> My profile
          </Link>
          <Link to="/settings" className="dropdown-item" onClick={() => setIsOpen(false)}>
            <Settings size={17} /> Settings
          </Link>
          <button type="button" className="dropdown-item dropdown-item-danger" onClick={handleLogout}>
            <LogOut size={17} /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}
