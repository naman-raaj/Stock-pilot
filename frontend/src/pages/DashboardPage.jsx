import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { AlertTriangle, ArrowRight, Boxes, DollarSign, Layers, Package, RefreshCw, Star, Users } from 'lucide-react';
import StatCard from '../components/dashboard/StatCard';
import { CategoryDonut, PriceRangeBars, StockByCategoryBars } from '../components/dashboard/DashboardCharts';
import { EmptyState, ErrorState, Skeleton } from '../components/common/Feedback';
import useApiData from '../hooks/useApiData';
import { dashboardApi } from '../api/services';
import {
  formatCompactNumber, formatCurrency, formatNumber, getGreeting, prettyCategory, resolveImageUrl, timeAgo,
} from '../utils/formatters';

function ProductMiniList({ items, renderRight }) {
  return (
    <ul className="mini-product-list">
      {items.map((item) => (
        <li key={item._id} className="mini-product-item">
          {item.thumbnail ? (
            <img src={resolveImageUrl(item.thumbnail)} alt="" loading="lazy" />
          ) : (
            <span className="mini-product-fallback"><Package size={18} /></span>
          )}
          <div className="mini-product-text">
            <p>{item.title}</p>
            <span>{prettyCategory(item.category)}</span>
          </div>
          {renderRight(item)}
        </li>
      ))}
    </ul>
  );
}

function DashboardSkeleton() {
  return (
    <div className="dashboard-page">
      <Skeleton width="280px" height={32} />
      <div className="stat-grid">
        {[1, 2, 3, 4, 5, 6].map((key) => (
          <Skeleton key={key} height={104} className="skeleton-card" />
        ))}
      </div>
      <div className="dashboard-grid">
        <Skeleton height={320} className="skeleton-card" />
        <Skeleton height={320} className="skeleton-card" />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const user = useSelector((state) => state.auth.user);
  const lowStockThreshold = useSelector((state) => state.ui.preferences.lowStockThreshold);
  const { data, loading, error, reload } = useApiData(() => dashboardApi.getSummary(lowStockThreshold), [lowStockThreshold]);

  if (loading && !data) return <DashboardSkeleton />;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;

  const { stats, categories, priceRanges, topRated, recentProducts, lowStockItems, recentActivity } = data.data;

  if (stats.totalProducts === 0) {
    return (
      <EmptyState
        title="No products yet"
        message="Import products from DummyJSON on the Settings page, or add a new product on the Products page."
        action={<Link to="/settings" className="button button-primary">Go to Settings</Link>}
      />
    );
  }

  return (
    <div className="dashboard-page">
      <section className="dashboard-hero">
        <div>
          <h2>
            {getGreeting()}, {user?.firstName} 👋
          </h2>
          <p>Here is today's snapshot of your inventory.</p>
        </div>
        {/* <button type="button" className="button button-secondary" onClick={reload} disabled={loading}>
          <RefreshCw size={16} className={loading ? 'icon-spinning' : ''} /> Refresh
        </button> */}
      </section>

      <section className="stat-grid">
        <StatCard icon={Package} label="Total products" value={formatNumber(stats.totalProducts)} note={`${stats.categoriesCount} categories`} tone="primary" delay={0} />
        <StatCard icon={DollarSign} label="Inventory value" value={`$${formatCompactNumber(stats.inventoryValue)}`} note={`Avg price ${formatCurrency(stats.avgPrice)}`} tone="success" delay={60} />
        <StatCard icon={Star} label="Average rating" value={`${stats.avgRating} / 5`} note="Across all products" tone="warning" delay={120} />
        <StatCard icon={AlertTriangle} label="Low stock" value={formatNumber(stats.lowStock)} note={`${stats.outOfStock} out of stock`} tone="danger" delay={180} />
        <StatCard icon={Layers} label="Categories" value={formatNumber(stats.categoriesCount)} note="Active in catalogue" tone="info" delay={240} />
        <StatCard icon={Users} label="Team members" value={stats.totalUsers === null ? '-' : formatNumber(stats.totalUsers)} note="From DummyJSON users" tone="violet" delay={300} />
      </section>

      <section className="dashboard-grid">
        <article className="panel-card">
          <header className="panel-header">
            <div>
              <h3>Products by category</h3>
              <p>Distribution across the catalogue</p>
            </div>
          </header>
          <CategoryDonut categories={categories} />
        </article>

        <article className="panel-card">
          <header className="panel-header">
            <div>
              <h3>Price distribution</h3>
              <p>How many products fall in each price range</p>
            </div>
          </header>
          <PriceRangeBars priceRanges={priceRanges} />
        </article>
      </section>

      <section className="dashboard-grid">
        <article className="panel-card">
          <header className="panel-header">
            <div>
              <h3>Stock by category</h3>
              <p>Top categories by units available</p>
            </div>
          </header>
          <StockByCategoryBars categories={categories} />
        </article>

        <article className="panel-card">
          <header className="panel-header">
            <div>
              <h3>Needs restocking</h3>
              <p>Stock ≤ {lowStockThreshold} units</p>
            </div>
            <Link to="/products?stock=low" className="panel-link">
              View all <ArrowRight size={15} />
            </Link>
          </header>
          {lowStockItems.length === 0 ? (
            <p className="panel-empty">All products are well stocked 🎉</p>
          ) : (
            <ProductMiniList
              items={lowStockItems}
              renderRight={(item) => (
                <span className={`status-pill ${item.stock === 0 ? 'status-pill-danger' : 'status-pill-warning'}`}>
                  {item.stock === 0 ? 'Out of stock' : `${item.stock} left`}
                </span>
              )}
            />
          )}
        </article>
      </section>

      <section className="dashboard-grid dashboard-grid-three">
        <article className="panel-card">
          <header className="panel-header">
            <div>
              <h3>Top rated</h3>
              <p>Customer favourites</p>
            </div>
          </header>
          <ProductMiniList
            items={topRated}
            renderRight={(item) => (
              <span className="rating-chip">
                <Star size={13} /> {item.rating.toFixed(1)}
              </span>
            )}
          />
        </article>

        <article className="panel-card">
          <header className="panel-header">
            <div>
              <h3>Recently added</h3>
              <p>Latest products</p>
            </div>
            <Link to="/products" className="panel-link">
              Open <ArrowRight size={15} />
            </Link>
          </header>
          <ProductMiniList items={recentProducts} renderRight={(item) => <strong className="mini-product-price">{formatCurrency(item.price)}</strong>} />
        </article>

        <article className="panel-card">
          <header className="panel-header">
            <div>
              <h3>Your activity</h3>
              <p>Your recent actions</p>
            </div>
          </header>
          {recentActivity.length === 0 ? (
            <p className="panel-empty">No activity yet</p>
          ) : (
            <ul className="activity-list">
              {recentActivity.map((item) => (
                <li key={item._id} className="activity-item">
                  <span className="activity-dot" />
                  <div>
                    <p>{item.message}</p>
                    <small>{timeAgo(item.createdAt)}</small>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>

      <p className="dashboard-footnote">
        <Boxes size={14} /> Data is served from MongoDB, and products are imported from the DummyJSON API.
      </p>
    </div>
  );
}
