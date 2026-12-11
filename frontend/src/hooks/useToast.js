import { useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { showToast } from '../store/uiSlice';

// const toast = useToast();  toast.success('Saved!');  toast.error('Failed');
export default function useToast() {
  const dispatch = useDispatch();

  return useMemo(
    () => ({
      success: (message) => dispatch(showToast('success', message)),
      error: (message) => dispatch(showToast('error', message)),
      info: (message) => dispatch(showToast('info', message)),
    }),
    [dispatch]
  );
}
