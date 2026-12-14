/**
 * Loads data when a screen comes into view, and again every time you come back
 * to it. That's how a list picks up changes you made on another screen, without
 * a state-management library.
 *
 *   const { data, reload } = useFocusQuery((db) => listItems(db));
 */

import { useFocusEffect } from 'expo-router';
import { type SQLiteDatabase, useSQLiteContext } from 'expo-sqlite';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';

export function useFocusQuery<T>(load: (db: SQLiteDatabase) => Promise<T>) {
  const db = useSQLiteContext();
  const [data, setData] = useState<T | undefined>(undefined);
  const [error, setError] = useState<Error | null>(null);

  // Keep the latest `load` without making the effect re-run on every render.
  const loadRef = useRef(load);
  useLayoutEffect(() => {
    loadRef.current = load;
  });

  const reload = useCallback(async () => {
    try {
      setData(await loadRef.current(db));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)));
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  return { data, error, reload, loading: data === undefined && error === null };
}
