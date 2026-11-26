import type { Json } from "@/lib/supabase/database.types";

export type CacheKind = "geo" | "quake";

export type SharedStore = {
  getJson<T>(kind: CacheKind, key: string): Promise<T | null>;
  setJson(kind: CacheKind, key: string, payload: Json, ttlSeconds: number): Promise<void>;
  /** Atomic increment. Returns true if this call is within the max. */
  hitRateLimit(key: string, windowSeconds: number, max: number): Promise<boolean>;
};

export class StoreUnavailableError extends Error {
  constructor(message = "Shared store unavailable") {
    super(message);
    this.name = "StoreUnavailableError";
  }
}

export class MemorySharedStore implements SharedStore {
  private cache = new Map<string, { expires: number; payload: Json }>();
  private windows = new Map<string, { start: number; count: number }>();

  async getJson<T>(kind: CacheKind, key: string): Promise<T | null> {
    const row = this.cache.get(`${kind}:${key}`);
    if (!row || row.expires <= Date.now()) {
      if (row) this.cache.delete(`${kind}:${key}`);
      return null;
    }
    return row.payload as T;
  }

  async setJson(
    kind: CacheKind,
    key: string,
    payload: Json,
    ttlSeconds: number,
  ): Promise<void> {
    this.cache.set(`${kind}:${key}`, {
      payload,
      expires: Date.now() + ttlSeconds * 1000,
    });
  }

  async hitRateLimit(
    key: string,
    windowSeconds: number,
    max: number,
  ): Promise<boolean> {
    const now = Date.now();
    const start = Math.floor(now / (windowSeconds * 1000)) * windowSeconds * 1000;
    const slot = this.windows.get(key);
    if (!slot || slot.start !== start) {
      this.windows.set(key, { start, count: 1 });
      return 1 <= max;
    }
    slot.count += 1;
    return slot.count <= max;
  }

  reset(): void {
    this.cache.clear();
    this.windows.clear();
  }
}

export class DenySharedStore implements SharedStore {
  async getJson<T>(): Promise<T | null> {
    throw new StoreUnavailableError();
  }
  async setJson(): Promise<void> {
    throw new StoreUnavailableError();
  }
  async hitRateLimit(): Promise<boolean> {
    return false;
  }
}

const memory = new MemorySharedStore();

export function getMemorySharedStore(): MemorySharedStore {
  return memory;
}

export function resetMemorySharedStore(): void {
  memory.reset();
}
