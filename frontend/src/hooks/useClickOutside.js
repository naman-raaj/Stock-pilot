import { useEffect } from 'react';

// Runs the handler when the user clicks outside the dropdown or presses Escape
export default function useClickOutside(ref, handler, isActive = true) {
  useEffect(() => {
    if (!isActive) return undefined;

    const handleClick = (event) => {
      if (ref.current && !ref.current.contains(event.target)) handler();
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') handler();
    };

    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [ref, handler, isActive]);
}
