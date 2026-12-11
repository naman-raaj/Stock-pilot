import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="not-found-page">
      <span className="not-found-icon"><Compass size={40} /></span>
      <h1>404</h1>
      <h2>This page does not exist</h2>
      <p>The link may be incorrect, or the page may have been removed.</p>
      <Link to="/" className="button button-primary">Back to dashboard</Link>
    </div>
  );
}
