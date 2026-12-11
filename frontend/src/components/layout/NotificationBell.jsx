import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Bell, PackageX } from 'lucide-react';
import useApiData from '../../hooks/useApiData';
import useClickOutside from '../../hooks/useClickOutside';
import { productApi } from '../../api/services';
import { prettyCategory, resolveImageUrl } from '../../utils/formatters';

// Shows low stock products as notifications (the threshold comes from the Settings page)
export default function NotificationBell() {
  const { lowStockAlerts, lowStockThreshold } = useSelector((state) => state.ui.preferences);
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  const { data, loading } = useApiData(
    () => (lowStockAlerts ? productApi.lowStock(lowStockThreshold) : Promise.resolve({ data: [], total: 0 })),
    [lowStockAlerts, lowStockThreshold]
  );

  useClickOutside(wrapperRef, () => setIsOpen(false), isOpen);

  const alertCount = data?.total || 0;

  return (
    <div className="dropdown-wrapper" ref={wrapperRef}>
      <button type="button" className="icon-button bell-button" onClick={() => setIsOpen((open) => !open)} aria-label="Notifications">
        <Bell size={19} />
        {alertCount > 0 && <span className="bell-badge">{alertCount > 99 ? '99+' : alertCount}</span>}
      </button>

      {isOpen && (
        <div className="dropdown-panel notification-panel">
          <div className="dropdown-header">
            <h4>Low stock alerts</h4>
            <span>{lowStockAlerts ? `≤ ${lowStockThreshold} units` : 'Off'}</span>
          </div>

          {!lowStockAlerts && <p className="dropdown-empty">Alerts are turned off. You can turn them on in Settings.</p>}
          {lowStockAlerts && loading && <p className="dropdown-empty">Checking stock…</p>}
          {lowStockAlerts && !loading && data?.data.length === 0 && <p className="dropdown-empty">All products are well stocked 🎉</p>}

          <ul className="notification-list">
            {(data?.data || []).map((item) => (
              <li key={item._id} className="notification-item">
                {item.thumbnail ? <img src={resolveImageUrl(item.thumbnail)} alt="" /> : <span className="notification-fallback"><PackageX size={16} /></span>}
                <div>
                  <p>{item.title}</p>
                  <span>{prettyCategory(item.category)}</span>
                </div>
                <strong className={item.stock === 0 ? 'stock-out' : 'stock-low'}>{item.stock === 0 ? 'Out' : `${item.stock} left`}</strong>
              </li>
            ))}
          </ul>

          {alertCount > 0 && (
            <Link to="/products?stock=low" className="dropdown-footer-link" onClick={() => setIsOpen(false)}>
              View all {alertCount} products
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
