const SUPABASE_URL = 'https://zrlxfkbymrwvzlcuvnde.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_-n-Ihq47bRSkTjZQBejFJg_FMZx4VWK';

import type { SupabaseClient, User } from '@supabase/supabase-js';
import { sanitizeSaveData } from './storage';
import type { SaveData } from './types';

export const SYNTHETIC_EMAIL_DOMAIN = '@zoneinfinity.game';
export const PLAYER_SAVES_TABLE = 'player_saves';

declare global {
  interface Window {
    supabase?: {
      createClient: (
        url: string,
        key: string,
        options?: {
          auth?: {
            persistSession?: boolean;
            autoRefreshToken?: boolean;
          };
        }
      ) => SupabaseClient;
    };
  }
}

let cachedClient: SupabaseClient | null = null;

/**
 * Lazily creates the Supabase client from the @supabase/supabase-js browser CDN
 * script loaded in index.html. Returns null cleanly when offline or before the
 * CDN script has finished loading.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (cachedClient) return cachedClient;
  if (typeof window === 'undefined' || !window.supabase?.createClient) {
    return null;
  }
  cachedClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  });
  return cachedClient;
}

export interface ResolvedAuthIdentity {
  email: string;
  displayUsername: string;
  isEmail: boolean;
}

/**
 * Resolves the "Username or Email" input for Supabase Auth:
 * - If the input contains '@', pass it directly as the email and derive the
 *   display username from the text before '@'.
 * - If there is no '@', append '@zoneinfinity.game' behind the scenes so
 *   username-only accounts work seamlessly.
 */
export function resolveAuthIdentity(
  rawInput: string
): { ok: true; identity: ResolvedAuthIdentity } | { ok: false; error: string } {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, error: 'Please enter a username or email address.' };
  }

  if (trimmed.includes('@')) {
    const atIdx = trimmed.indexOf('@');
    const localPart = trimmed.slice(0, atIdx).trim();
    const domainPart = trimmed.slice(atIdx + 1).trim();
    if (!localPart || !domainPart || !domainPart.includes('.') || /\s/.test(trimmed)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    return {
      ok: true,
      identity: {
        email: trimmed.toLowerCase(),
        displayUsername: localPart,
        isEmail: true,
      },
    };
  }

  if (trimmed.length < 3) {
    return { ok: false, error: 'Username must be at least 3 characters.' };
  }
  if (!/^[a-zA-Z0-9._-]+$/.test(trimmed)) {
    return {
      ok: false,
      error: 'Username can only contain letters, numbers, dots, underscores, or hyphens.',
    };
  }

  return {
    ok: true,
    identity: {
      email: `${trimmed.toLowerCase()}${SYNTHETIC_EMAIL_DOMAIN}`,
      displayUsername: trimmed,
      isEmail: false,
    },
  };
}

export function getDisplayUsernameFromUser(user: User | null): string {
  if (!user) return '';
  const metaName = user.user_metadata?.username;
  if (typeof metaName === 'string' && metaName.trim().length > 0) {
    return metaName.trim();
  }
  const email = user.email ?? '';
  if (email.includes('@')) {
    return email.slice(0, email.indexOf('@'));
  }
  return 'Ranger';
}

export async function checkSupabaseConnection(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return false;
  }
  try {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 4500);
    const res = await fetch(`${SUPABASE_URL}/auth/v1/health`, {
      method: 'GET',
      headers: { apikey: SUPABASE_ANON_KEY },
      signal: controller.signal,
    });
    window.clearTimeout(timeoutId);
    const contentType = res.headers.get('content-type') ?? '';
    return res.ok || (res.status < 500 && contentType.includes('json'));
  } catch {
    return false;
  }
}

export interface CloudSaveResult {
  ok: boolean;
  save: SaveData | null;
  offline?: boolean;
  error?: string;
}

export async function loadCloudSave(userId: string): Promise<CloudSaveResult> {
  const client = getSupabaseClient();
  if (!client || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    return { ok: false, save: null, offline: true };
  }
  try {
    const { data, error } = await client
      .from(PLAYER_SAVES_TABLE)
      .select('save_data, updated_at')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      return { ok: false, save: null, error: error.message };
    }
    if (!data || !data.save_data) {
      return { ok: true, save: null };
    }
    return {
      ok: true,
      save: sanitizeSaveData(data.save_data as Partial<SaveData>),
    };
  } catch {
    return { ok: false, save: null, offline: true };
  }
}

export async function upsertCloudSave(
  userId: string,
  username: string,
  saveData: SaveData
): Promise<{ ok: boolean; offline?: boolean; error?: string }> {
  const client = getSupabaseClient();
  if (!client || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    return { ok: false, offline: true };
  }
  try {
    const { error } = await client.from(PLAYER_SAVES_TABLE).upsert(
      {
        user_id: userId,
        username,
        save_data: saveData,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    );
    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  } catch {
    return { ok: false, offline: true };
  }
}
