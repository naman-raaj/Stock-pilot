import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { ArrowRight, LayoutDashboard, Package, Search, Settings, UserCircle, Users } from 'lucide-react';
import useDebounce from '../../hooks/useDebounce';
import { productApi } from '../../api/services';
import { setCommandPalette } from '../../store/uiSlice';
import { formatCurrency, prettyCategory } from '../../utils/formatters';

const pageShortcuts = [
  { label: 'Go to Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'Go to Products', path: '/products', icon: Package },
  { label: 'Go to Users', path: '/users', icon: Users },
  { label: 'Go to My Profile', path: '/profile', icon: UserCircle },
  { label: 'Go to Settings', path: '/settings', icon: Settings },
];

// Global search opened with Ctrl + K: finds both pages and products
export default function CommandPalette() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [query, setQuery] = useState('');
  const [productResults, setProductResults] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const debouncedQuery = useDebounce(query, 300);

  const close = () => dispatch(setCommandPalette(false));

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (debouncedQuery.trim().length < 2) {
      setProductResults([]);
      return undefined;
    }
    let isCurrent = true;
    productApi
      .list({ search: debouncedQuery.trim(), limit: 5 })
      .then((response) => isCurrent && setProductResults(response.data))
      .catch(() => isCurrent && setProductResults([]));
    return () => {
      isCurrent = false;
    };
  }, [debouncedQuery]);

  const items = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const pages = pageShortcuts
      .filter((page) => !normalized || page.label.toLowerCase().includes(normalized))
      .map((page) => ({ key: page.path, title: page.label, hint: 'Page', icon: page.icon, path: page.path }));

    const products = productResults.map((product) => ({
      key: product._id,
      title: product.title,
      hint: `${prettyCategory(product.category)} · ${formatCurrency(product.price)}`,
      icon: Package,
      path: `/products?search=${encodeURIComponent(product.title)}`,
    }));

    return [...pages, ...products];
  }, [query, productResults]);

  useEffect(() => setActiveIndex(0), [items.length]);

  const openItem = (item) => {
    close();
    navigate(item.path);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') close();
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, items.length - 1));
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    }
    if (event.key === 'Enter' && items[activeIndex]) openItem(items[activeIndex]);
  };

  return (
    <div className="palette-backdrop" onMouseDown={(event) => event.target === event.currentTarget && close()}>
      <div className="palette-panel" role="dialog" aria-label="Search">
        <div className="palette-input-row">
          <Search size={19} />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a product name or page…"
          />
          <kbd>Esc</kbd>
        </div>

        <ul className="palette-results">
          {items.length === 0 && <li className="palette-empty">No results found. Try a different keyword.</li>}
          {items.map((item, index) => (
            <li key={item.key}>
              <button
                type="button"
                className={`palette-item ${index === activeIndex ? 'palette-item-active' : ''}`}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => openItem(item)}
              >
                <span className="palette-item-icon"><item.icon size={17} /></span>
                <span className="palette-item-text">
                  <strong>{item.title}</strong>
                  <small>{item.hint}</small>
                </span>
                <ArrowRight size={15} className="palette-item-arrow" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
