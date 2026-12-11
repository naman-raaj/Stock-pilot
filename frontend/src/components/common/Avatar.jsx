import { useState } from 'react';
import { getInitials, resolveImageUrl } from '../../utils/formatters';

// Show the name's initials when there is no image or it fails to load
export default function Avatar({ src, name, size = 40, className = '' }) {
  const [hasFailed, setHasFailed] = useState(false);
  const imageUrl = resolveImageUrl(src);

  return (
    <span className={`avatar ${className}`} style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {imageUrl && !hasFailed ? (
        <img src={imageUrl} alt={name || 'avatar'} onError={() => setHasFailed(true)} />
      ) : (
        <span>{getInitials(name) || '?'}</span>
      )}
    </span>
  );
}
