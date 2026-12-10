type Entry<T> = { value: Promise<T>; expires: number };

const store = new Map<string, Entry<unknown>>();

export function cached<T>(
  key: string,
  ttlMs: number,
  fetcher: () => Promise<T>,
): Promise<T> {
  const hit = store.get(key) as Entry<T> | undefined;
  if (hit && hit.expires > Date.now()) return hit.value;

  const value = fetcher();
  store.set(key, { value, expires: Date.now() + ttlMs });

  value.catch(() => {
    if (store.get(key)?.value === value) store.delete(key);
  });

  return value;
}

export function clearCache(): void {
  store.clear();
}
