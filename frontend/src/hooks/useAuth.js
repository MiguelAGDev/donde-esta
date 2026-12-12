import { useContext } from 'react';
import { AuthContext } from '../context/contextos.js';

export function useAuth() {
  return useContext(AuthContext);
}
