import type { RealtimeChannel } from '@supabase/supabase-js';
import { getSupabaseClient } from './supabase';
import type {
  DuelPerkId,
  MpHitPayload,
  MpMatchResult,
  MpMode,
  MpPhase,
  MpPlayerMeta,
  MpPlayerStatePayload,
  MpSlashPayload,
  SkinId,
  WeaponId,
} from './types';

export const MP_MODE_DEFINITIONS: {
  id: MpMode;
  title: string;
  badge: string;
  description: string;
  winReward: number;
  runnerUpReward: number;
  accent: 'cyan' | 'amber' | 'fuchsia';
}[] = [
  {
    id: 'zone_rush',
    title: 'ZONE RUSH',
    badge: 'ENDLESS RACE',
    description:
      'Run parallel endless zones simultaneously with a live rival Zone & HP tracker. Reach the highest Zone before both fall to win!',
    winReward: 250,
    runnerUpReward: 75,
    accent: 'cyan',
  },
  {
    id: 'bullet_hell',
    title: 'BULLET HELL DODGE',
    badge: 'NO WEAPONS',
    description:
      'Shared arena with spinning lasers and orb waves that speed up every 10 seconds. Movement & Dash only—last Ranger standing wins!',
    winReward: 250,
    runnerUpReward: 60,
    accent: 'amber',
  },
  {
    id: 'duel_1v1',
    title: 'FAIR 1V1 ARENA',
    badge: 'EQUAL STATS',
    description:
      'Symmetrical head-to-head duel with equalized base stats (no upgrade advantage). Pick 1 Tactical Perk before the 5s countdown!',
    winReward: 300,
    runnerUpReward: 75,
    accent: 'fuchsia',
  },
];

export const DUEL_PERK_DEFINITIONS: {
  id: DuelPerkId;
  title: string;
  subtitle: string;
  description: string;
  accent: string;
  borderClass: string;
  bgClass: string;
}[] = [
  {
    id: 'overcharged_blade',
    title: 'Overcharged Blade',
    subtitle: '+25% DMG · Wider Arc',
    description:
      'Boosts plasma slash damage by 25% and expands swing arc width to punish evasive rivals.',
    accent: '#fb923c',
    borderClass: 'border-orange-400',
    bgClass: 'bg-orange-950/75',
  },
  {
    id: 'phase_thrusters',
    title: 'Phase Thrusters',
    subtitle: '-35% Dash CD · Speed Burst',
    description:
      'Cuts Dash cooldown by 35% and grants a brief +40% movement speed burst right after dashing.',
    accent: '#38bdf8',
    borderClass: 'border-cyan-300',
    bgClass: 'bg-sky-950/75',
  },
  {
    id: 'cryo_barrier',
    title: 'Cryo Barrier',
    subtitle: 'Regen Energy Shield',
    description:
      'Starts with a 40 HP regenerative energy shield that blocks the first heavy hit and recharges after 7.5s out of combat.',
    accent: '#c084fc',
    borderClass: 'border-purple-400',
    bgClass: 'bg-purple-950/75',
  },
];

export function getMpModeDef(mode: MpMode) {
  return MP_MODE_DEFINITIONS.find((m) => m.id === mode) ?? MP_MODE_DEFINITIONS[0];
}

export function getDuelPerkDef(perk: DuelPerkId) {
  return DUEL_PERK_DEFINITIONS.find((p) => p.id === perk) ?? DUEL_PERK_DEFINITIONS[0];
}

// Unambiguous 5-letter uppercase room code generator
const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

export function generateRoomCode(): string {
  let code = '';
  for (let i = 0; i < 5; i++) {
    code += ROOM_CODE_ALPHABET[Math.floor(Math.random() * ROOM_CODE_ALPHABET.length)];
  }
  return code;
}

export function sanitizeRoomCode(raw: string): string {
  return raw.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 5);
}

export function createEventId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export interface RoomMetaPayload {
  mode: MpMode;
  phase: MpPhase;
  hostId: string;
  matchId: string;
  seed: number;
  startAt: number;
}

export interface RoomEliminatedPayload {
  matchId: string;
  playerId: string;
  zone: number;
  enemiesDefeated: number;
  survivalTime: number;
  hp: number;
}

export interface MultiplayerHandlers {
  onStatusChange?: (status: 'connecting' | 'connected' | 'closed' | 'error', detail?: string) => void;
  onPlayersChange?: (players: MpPlayerMeta[]) => void;
  onRoomMeta?: (meta: RoomMetaPayload) => void;
  onMatchStart?: (payload: {
    matchId: string;
    mode: MpMode;
    seed: number;
    startAt: number;
    hostId: string;
    guestId: string;
  }) => void;
  onMatchRematch?: (payload: { hostId: string; mode: MpMode }) => void;
  onPlayerState?: (state: MpPlayerStatePayload) => void;
  onSlash?: (slash: MpSlashPayload) => void;
  onHit?: (hit: MpHitPayload) => void;
  onEliminated?: (payload: RoomEliminatedPayload) => void;
  onMatchResult?: (result: MpMatchResult) => void;
  onPerkUpdate?: (payload: { userId: string; perk: DuelPerkId | null; ready: boolean }) => void;
}

export interface JoinRoomOptions {
  code: string;
  userId: string;
  username: string;
  skinId: SkinId;
  weaponId: WeaponId;
  isHost: boolean;
  initialMode: MpMode;
  handlers: MultiplayerHandlers;
}

export class ZoneMultiplayerSession {
  public readonly code: string;
  public readonly userId: string;
  public readonly username: string;
  public readonly skinId: SkinId;
  public readonly weaponId: WeaponId;
  public isHost: boolean;

  private channel: RealtimeChannel | null = null;
  private handlers: MultiplayerHandlers;
  private players: MpPlayerMeta[] = [];
  private currentMode: MpMode;
  private currentPhase: MpPhase = 'lobby';
  private matchId = '';
  private seed = 1;
  private startAt = 0;
  private localPerk: DuelPerkId | null = null;
  private localReady = false;
  private joinedAt = Date.now();
  private seenIds = new Set<string>();
  private closed = false;

  constructor(opts: JoinRoomOptions) {
    this.code = sanitizeRoomCode(opts.code);
    this.userId = opts.userId;
    this.username = opts.username;
    this.skinId = opts.skinId;
    this.weaponId = opts.weaponId;
    this.isHost = opts.isHost;
    this.currentMode = opts.initialMode;
    this.handlers = opts.handlers;
  }

  public setHandlers(handlers: MultiplayerHandlers): void {
    this.handlers = handlers;
  }

  public getPlayers(): MpPlayerMeta[] {
    return this.players;
  }

  private rememberId(id: string): boolean {
    if (this.seenIds.has(id)) return false;
    this.seenIds.add(id);
    if (this.seenIds.size > 400) {
      const first = this.seenIds.values().next().value;
      if (first) this.seenIds.delete(first);
    }
    return true;
  }

  public async connect(): Promise<{ ok: boolean; error?: string }> {
    const client = getSupabaseClient();
    if (!client) {
      return {
        ok: false,
        error:
          'Supabase browser CDN script has not loaded. Check your internet connection or ad-blockers.',
      };
    }

    this.handlers.onStatusChange?.('connecting');
    const channelName = `zone_infinity_room_${this.code}`;
    const channel = client.channel(channelName, {
      config: {
        broadcast: { self: false, ack: false },
        presence: { key: this.userId },
      },
    });
    this.channel = channel;

    const rebuildPlayers = () => {
      const state = channel.presenceState<Record<string, unknown>>();
      const list: MpPlayerMeta[] = [];
      for (const [key, entries] of Object.entries(state)) {
        if (!Array.isArray(entries) || entries.length === 0) continue;
        // Take latest presence record per userId for idempotency
        const latest = entries[entries.length - 1] ?? {};
        list.push({
          userId: typeof latest.userId === 'string' ? latest.userId : key,
          username: typeof latest.username === 'string' ? latest.username : 'Ranger',
          skinId: (typeof latest.skinId === 'string' ? latest.skinId : 'cryo') as SkinId,
          weaponId: (typeof latest.weaponId === 'string' ? latest.weaponId : 'plasma_blade') as WeaponId,
          isHost: Boolean(latest.isHost),
          perk: (latest.perk as DuelPerkId | null) ?? null,
          ready: Boolean(latest.ready),
          joinedAt: typeof latest.joinedAt === 'number' ? latest.joinedAt : 0,
        });
      }
      list.sort((a, b) => (a.isHost === b.isHost ? a.joinedAt - b.joinedAt : a.isHost ? -1 : 1));
      this.players = list;
      this.handlers.onPlayersChange?.(list);
    };

    channel.on('presence', { event: 'sync' }, () => {
      if (this.closed) return;
      rebuildPlayers();
      // Host broadcasts current room meta whenever someone joins/syncs
      if (this.isHost) {
        this.broadcastRoomMeta();
      }
    });

    channel.on('broadcast', { event: 'room:meta' }, ({ payload }) => {
      if (this.closed || !payload) return;
      const meta = payload as RoomMetaPayload;
      if (!this.isHost) {
        this.currentMode = meta.mode;
        this.currentPhase = meta.phase;
        this.matchId = meta.matchId;
        this.seed = meta.seed;
        this.startAt = meta.startAt;
      }
      this.handlers.onRoomMeta?.(meta);
    });

    channel.on('broadcast', { event: 'player:perk' }, ({ payload }) => {
      if (this.closed || !payload) return;
      const p = payload as { userId: string; perk: DuelPerkId | null; ready: boolean };
      this.handlers.onPerkUpdate?.(p);
    });

    channel.on('broadcast', { event: 'match:start' }, ({ payload }) => {
      if (this.closed || !payload) return;
      const p = payload as {
        matchId: string;
        mode: MpMode;
        seed: number;
        startAt: number;
        hostId: string;
        guestId: string;
      };
      if (!this.rememberId(`start_${p.matchId}`)) return;
      this.matchId = p.matchId;
      this.currentMode = p.mode;
      this.seed = p.seed;
      this.startAt = p.startAt;
      this.handlers.onMatchStart?.(p);
    });

    channel.on('broadcast', { event: 'match:rematch' }, ({ payload }) => {
      if (this.closed || !payload) return;
      this.handlers.onMatchRematch?.(payload as { hostId: string; mode: MpMode });
    });

    channel.on('broadcast', { event: 'player:state' }, ({ payload }) => {
      if (this.closed || !payload) return;
      this.handlers.onPlayerState?.(payload as MpPlayerStatePayload);
    });

    channel.on('broadcast', { event: 'combat:slash' }, ({ payload }) => {
      if (this.closed || !payload) return;
      const s = payload as MpSlashPayload;
      if (!this.rememberId(s.id)) return;
      this.handlers.onSlash?.(s);
    });

    channel.on('broadcast', { event: 'combat:hit' }, ({ payload }) => {
      if (this.closed || !payload) return;
      const h = payload as MpHitPayload;
      if (!this.rememberId(h.eventId)) return;
      this.handlers.onHit?.(h);
    });

    channel.on('broadcast', { event: 'player:eliminated' }, ({ payload }) => {
      if (this.closed || !payload) return;
      const el = payload as RoomEliminatedPayload;
      if (!this.rememberId(`elim_${el.matchId}_${el.playerId}`)) return;
      this.handlers.onEliminated?.(el);
    });

    channel.on('broadcast', { event: 'match:result' }, ({ payload }) => {
      if (this.closed || !payload) return;
      const res = payload as MpMatchResult;
      if (!this.rememberId(`res_${res.matchId}`)) return;
      this.handlers.onMatchResult?.(res);
    });

    return await new Promise<{ ok: boolean; error?: string }>((resolve) => {
      let settled = false;
      const timeoutId = window.setTimeout(() => {
        if (!settled) {
          settled = true;
          this.handlers.onStatusChange?.('error', 'Connection to room timed out.');
          resolve({ ok: false, error: 'Connection to Supabase Realtime timed out.' });
        }
      }, 9000);

      channel.subscribe(async (status, err) => {
        if (this.closed) {
          window.clearTimeout(timeoutId);
          if (!settled) {
            settled = true;
            resolve({ ok: false, error: 'Room closed.' });
          }
          return;
        }

        if (status === 'SUBSCRIBED') {
          try {
            await this.trackPresence();
            // Wait briefly for initial presence sync to check room capacity when joining
            if (!this.isHost) {
              window.setTimeout(() => {
                const others = this.players.filter((p) => p.userId !== this.userId);
                if (others.length >= 2) {
                  this.close();
                  if (!settled) {
                    settled = true;
                    window.clearTimeout(timeoutId);
                    resolve({ ok: false, error: 'That room is already full (2/2 players).' });
                  }
                  return;
                }
                if (!settled) {
                  settled = true;
                  window.clearTimeout(timeoutId);
                  this.handlers.onStatusChange?.('connected');
                  resolve({ ok: true });
                }
              }, 260);
            } else {
              window.clearTimeout(timeoutId);
              if (!settled) {
                settled = true;
                this.handlers.onStatusChange?.('connected');
                this.broadcastRoomMeta();
                resolve({ ok: true });
              }
            }
          } catch (trackErr) {
            window.clearTimeout(timeoutId);
            const msg = trackErr instanceof Error ? trackErr.message : String(trackErr);
            if (!settled) {
              settled = true;
              this.handlers.onStatusChange?.('error', msg);
              resolve({ ok: false, error: msg });
            }
          }
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          window.clearTimeout(timeoutId);
          const msg = err?.message || `Realtime error: ${status}`;
          if (!settled) {
            settled = true;
            this.handlers.onStatusChange?.('error', msg);
            resolve({ ok: false, error: msg });
          }
        } else if (status === 'CLOSED') {
          this.handlers.onStatusChange?.('closed');
        }
      });
    });
  }

  private async trackPresence(): Promise<void> {
    if (!this.channel || this.closed) return;
    await this.channel.track({
      userId: this.userId,
      username: this.username,
      skinId: this.skinId,
      weaponId: this.weaponId,
      isHost: this.isHost,
      perk: this.localPerk,
      ready: this.localReady,
      joinedAt: this.joinedAt,
    });
  }

  public setMode(mode: MpMode): void {
    if (!this.isHost) return;
    this.currentMode = mode;
    this.broadcastRoomMeta();
  }

  public setPhase(phase: MpPhase): void {
    if (!this.isHost) return;
    this.currentPhase = phase;
    this.broadcastRoomMeta();
  }

  public async updatePerk(perk: DuelPerkId | null, ready: boolean): Promise<void> {
    this.localPerk = perk;
    this.localReady = ready;
    this.send('player:perk', { userId: this.userId, perk, ready });
    await this.trackPresence().catch(() => {});
  }

  public broadcastRoomMeta(): void {
    const payload: RoomMetaPayload = {
      mode: this.currentMode,
      phase: this.currentPhase,
      hostId: this.userId,
      matchId: this.matchId,
      seed: this.seed,
      startAt: this.startAt,
    };
    this.send('room:meta', payload);
  }

  public broadcastMatchStart(mode: MpMode, countdownMs: number): {
    matchId: string;
    mode: MpMode;
    seed: number;
    startAt: number;
    hostId: string;
    guestId: string;
  } {
    const guest = this.players.find((p) => p.userId !== this.userId);
    const matchId = createEventId('match');
    const seed = Math.floor(Math.random() * 1_000_000_000);
    const startAt = Date.now() + countdownMs;
    this.matchId = matchId;
    this.currentMode = mode;
    this.seed = seed;
    this.startAt = startAt;
    const payload = {
      matchId,
      mode,
      seed,
      startAt,
      hostId: this.userId,
      guestId: guest?.userId ?? '',
    };
    this.rememberId(`start_${matchId}`);
    this.send('match:start', payload);
    this.broadcastRoomMeta();
    return payload;
  }

  public broadcastRematch(): void {
    this.send('match:rematch', { hostId: this.userId, mode: this.currentMode });
  }

  public sendPlayerState(state: MpPlayerStatePayload): void {
    this.send('player:state', state);
  }

  public sendSlash(slash: MpSlashPayload): void {
    this.rememberId(slash.id);
    this.send('combat:slash', slash);
  }

  public sendHit(hit: MpHitPayload): void {
    this.rememberId(hit.eventId);
    this.send('combat:hit', hit);
  }

  public sendEliminated(payload: RoomEliminatedPayload): void {
    this.rememberId(`elim_${payload.matchId}_${payload.playerId}`);
    this.send('player:eliminated', payload);
  }

  public sendMatchResult(result: MpMatchResult): void {
    this.rememberId(`res_${result.matchId}`);
    this.send('match:result', result);
  }

  private send(event: string, payload: unknown): void {
    if (!this.channel || this.closed) return;
    void this.channel.send({
      type: 'broadcast',
      event,
      payload,
    });
  }

  public close(): void {
    if (this.closed) return;
    this.closed = true;
    const ch = this.channel;
    this.channel = null;
    if (ch) {
      const client = getSupabaseClient();
      if (client) {
        void client.removeChannel(ch);
      } else {
        void ch.unsubscribe();
      }
    }
  }
}
