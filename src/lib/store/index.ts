import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  DenySharedStore,
  getMemorySharedStore,
  type SharedStore,
} from "./shared";

export type { SharedStore } from "./shared";
export {
  DenySharedStore,
  MemorySharedStore,
  StoreUnavailableError,
  getMemorySharedStore,
  resetMemorySharedStore,
} from "./shared";

/**
 * Production: Supabase RPCs. Local/tests without credentials: in-process memory.
 * If Supabase is configured but the client cannot be created, deny (fail closed).
 */
export async function getSharedStore(): Promise<SharedStore> {
  if (!isSupabaseConfigured()) {
    return getMemorySharedStore();
  }
  try {
    const { createSupabaseSharedStore } = await import("./supabase-store");
    return await createSupabaseSharedStore();
  } catch {
    return new DenySharedStore();
  }
}
