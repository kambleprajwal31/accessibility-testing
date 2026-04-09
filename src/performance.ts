export interface CacheOptions {
  maxSize: number;
  ttl: number;
}

export class ResultCache<K, V> {
  private cache: Map<K, { value: V; expiry: number }> = new Map();
  private maxSize: number;
  private ttl: number;

  constructor(options: CacheOptions = { maxSize: 1000, ttl: 300000 }) {
    this.maxSize = options.maxSize;
    this.ttl = options.ttl;
  }

  set(key: K, value: V): void {
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value as K | undefined;
      if (firstKey !== undefined) {
        this.cache.delete(firstKey);
      }
    }

    this.cache.set(key, {
      value,
      expiry: Date.now() + this.ttl
    });
  }

  get(key: K): V | undefined {
    const entry = this.cache.get(key);
    
    if (!entry) {
      return undefined;
    }

    if (Date.now() > entry.expiry) {
      this.cache.delete(key);
      return undefined;
    }

    return entry.value;
  }

  has(key: K): boolean {
    return this.get(key) !== undefined;
  }

  clear(): void {
    this.cache.clear();
  }

  size(): number {
    return this.cache.size;
  }
}

export async function runParallel<T, R>(
  items: T[],
  processor: (item: T) => Promise<R> | R,
  concurrency: number = 5
): Promise<R[]> {
  const results: R[] = [];
  const executing: Promise<void>[] = [];

  for (const item of items) {
    const result = processor(item);
    const promise = Promise.resolve(result).then((r: R) => {
      results.push(r);
    });

    executing.push(promise);

    if (executing.length >= concurrency) {
      await Promise.race(executing);
      executing.splice(0, 1);
    }
  }

  await Promise.all(executing);
  return results;
}

export async function batchProcess<T, R>(
  items: T[],
  processor: (batch: T[]) => Promise<R[]>,
  batchSize: number = 10
): Promise<R[]> {
  const batches: T[][] = [];
  
  for (let i = 0; i < items.length; i += batchSize) {
    batches.push(items.slice(i, i + batchSize));
  }

  const results = await Promise.all(
    batches.map(batch => processor(batch))
  );

  return results.reduce<R[]>((acc, val) => acc.concat(val), []);
}

export const elementCache = new ResultCache<string, boolean>();

