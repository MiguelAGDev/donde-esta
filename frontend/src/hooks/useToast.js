import { useContext } from 'react';
import { ToastContext } from '../context/contextos.js';

export function useToast() {
  return useContext(ToastContext);
}
