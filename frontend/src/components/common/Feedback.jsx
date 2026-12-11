import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';

export function Spinner({ size = 18 }) {
  return <span className="spinner" style={{ width: size, height: size }} role="status" aria-label="Loading" />;
}

export function Skeleton({ width = '100%', height = 16, className = '' }) {
  return <span className={`skeleton-block ${className}`} style={{ width, height }} />;
}

export function EmptyState({ title, message, action }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <Inbox size={28} />
      </div>
      <h3>{title}</h3>
      <p>{message}</p>
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="error-state">
      <div className="error-state-icon">
        <AlertTriangle size={26} />
      </div>
      <h3>Could not load data</h3>
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="button button-secondary" onClick={onRetry}>
          <RefreshCw size={16} /> Try again
        </button>
      )}
    </div>
  );
}
