import { useCallback, useEffect, useRef, useState } from 'react';
import { off, onValue, ref, set } from 'firebase/database';
import { db } from '@/firebase';
import type { StoreData } from '@/types';
import {
  defaultData,
  hasSeeded,
  initialSeedData,
  markSeeded,
  normalizeData,
  readLegacyLocal,
} from '@/store';

const ROOT = 'barbearia';

export type StoreState = {
  data: StoreData;
  loading: boolean;
  error: string | null;
  /** Replace the whole store (writes to Firebase + updates local). */
  update: (updater: (prev: StoreData) => StoreData) => void;
};

/**
 * Live-synced store backed by Firebase Realtime Database.
 * - On first ever mount, if Firebase is empty we seed it (using legacy
 *   localStorage data if present, otherwise the built-in sample data).
 * - Subscribes to value changes so edits on other devices/tabs appear instantly.
 * - Local `update()` optimistically updates state and writes to Firebase.
 */
export function useStore(): StoreState {
  const [data, setData] = useState<StoreData>(defaultData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const currentRef = useRef<StoreData>(defaultData);

  useEffect(() => {
    const rootRef = ref(db, ROOT);

    const unsub = onValue(
      rootRef,
      (snap) => {
        const val = snap.val();
        if (val === null) {
          // Firebase empty → seed once
          const seed = readLegacyLocal() ?? initialSeedData();
          set(rootRef, seed)
            .then(() => {
              markSeeded();
              const normalized = normalizeData(seed);
              currentRef.current = normalized;
              setData(normalized);
            })
            .catch((e) => setError(failMsg(e)));
        } else {
          if (!hasSeeded()) markSeeded();
          const normalized = normalizeData(val);
          currentRef.current = normalized;
          setData(normalized);
        }
        setLoading(false);
      },
      (e) => {
        setError(failMsg(e));
        setLoading(false);
      },
      { onlyOnce: false },
    );

    return () => off(rootRef, 'value', unsub);
  }, []);

  const update = useCallback((updater: (prev: StoreData) => StoreData) => {
    const next = updater(currentRef.current);
    currentRef.current = next;
    setData(next);
    set(ref(db, ROOT), next).catch((e) => setError(failMsg(e)));
  }, []);

  return { data, loading, error, update };
}

function failMsg(e: unknown): string {
  if (e && typeof e === 'object' && 'message' in e) {
    return `Falha ao sincronizar com o banco. ${(e as { message: string }).message}`;
  }
  return 'Falha ao sincronizar com o banco.';
}
