import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { dismissToast } from '../../store/uiSlice';

const toastIcons = {
  success: <CheckCircle2 size={20} />,
  error: <XCircle size={20} />,
  info: <Info size={20} />,
};

function ToastItem({ toast }) {
  const dispatch = useDispatch();

  useEffect(() => {
    const timer = setTimeout(() => dispatch(dismissToast(toast.id)), 4000);
    return () => clearTimeout(timer);
  }, [dispatch, toast.id]);

  return (
    <div className={`toast-item toast-${toast.type}`} role="status">
      <span className="toast-icon">{toastIcons[toast.type]}</span>
      <p>{toast.message}</p>
      <button type="button" className="toast-close" onClick={() => dispatch(dismissToast(toast.id))} aria-label="Dismiss">
        <X size={16} />
      </button>
    </div>
  );
}

export default function Toaster() {
  const toasts = useSelector((state) => state.ui.toasts);

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
}
