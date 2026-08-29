import { useState, useCallback } from 'react';
import { store } from '../data/store';

export function useStoreData() {
  const [, setTick] = useState(0);
  const refresh = useCallback(() => setTick(t => t + 1), []);
  return { data: store, refresh };
}
