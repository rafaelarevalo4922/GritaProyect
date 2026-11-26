import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Json } from "@/lib/supabase/database.types";
import {
  DenySharedStore,
  type CacheKind,
  type SharedStore,
  StoreUnavailableError,
} from "./shared";

export class SupabaseSharedStore implements SharedStore {
  constructor(private readonly client: Awaited<ReturnType<typeof createClient>>) {}

  async getJson<T>(kind: CacheKind, key: string): Promise<T | null> {
    const { data, error } = await this.client.rpc("cache_get", {
      p_kind: kind,
      p_key: key,
    });
    if (error) throw new StoreUnavailableError(error.message);
    if (data == null) return null;
    return data as T;
  }

  async setJson(
    kind: CacheKind,
    key: string,
    payload: Json,
    ttlSeconds: number,
  ): Promise<void> {
    const { error } = await this.client.rpc("cache_set", {
      p_kind: kind,
      p_key: key,
      p_payload: payload,
      p_ttl_seconds: ttlSeconds,
    });
    if (error) throw new StoreUnavailableError(error.message);
  }

  async hitRateLimit(
    key: string,
    windowSeconds: number,
    max: number,
  ): Promise<boolean> {
    const { data, error } = await this.client.rpc("hit_rate_limit", {
      p_key: key,
      p_window_seconds: windowSeconds,
      p_max: max,
    });
    if (error) throw new StoreUnavailableError(error.message);
    return Boolean(data);
  }
}

export async function createSupabaseSharedStore(): Promise<SharedStore> {
  try {
    const client = await createClient();
    return new SupabaseSharedStore(client);
  } catch {
    return new DenySharedStore();
  }
}
