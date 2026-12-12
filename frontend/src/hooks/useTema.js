import { useContext } from 'react';
import { TemaContext } from '../context/contextos.js';

export function useTema() {
  return useContext(TemaContext);
}
