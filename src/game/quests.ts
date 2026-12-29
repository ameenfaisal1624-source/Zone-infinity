import type {
  AchievementId,
  DailyQuestEntry,
  DailyQuestId,
  DailyQuestState,
  SaveData,
} from './types';

export const DAILY_RESET_MS = 24 * 60 * 60 * 1000;

export interface DailyQuestDefinition {
  id: DailyQuestId;
  title: string;
  description: string;
  target: number;
  reward: number;
  accent: 'cyan' | 'rose' | 'amber' | 'purple' | 'emerald';
}

export interface AchievementDefinition {
  id: AchievementId;
  title: string;
  description: string;
  target: number;
  reward: number;
  badgeColor: string;
  badgeAccent: string;
  tier: 'bronze' | 'silver' | 'gold' | 'mythic';
}

export interface RewardToast {
  id: number;
  kind: 'quest' | 'achievement';
  title: string;
  subtitle: string;
  reward: number;
}

export const DAILY_QUEST_POOL: DailyQuestDefinition[] = [
  {
    id: 'crystal_hunter',
    title: 'Crystal Hunter',
    description: 'Collect 150 Cryogons in runs',
    target: 150,
    reward: 100,
    accent: 'cyan',
  },
  {
    id: 'blade_master',
    title: 'Blade Master',
    description: 'Defeat 30 enemies',
    target: 30,
    reward: 120,
    accent: 'rose',
  },
  {
    id: 'risk_taker',
    title: 'Risk Taker',
    description: 'Successfully extract once in Extraction Mode',
    target: 1,
    reward: 200,
    accent: 'amber',
  },
  {
    id: 'zone_pusher',
    title: 'Zone Pusher',
    description: 'Clear 3 Zones in a single run',
    target: 3,
    reward: 150,
    accent: 'purple',
  },
  {
    id: 'close_call',
    title: 'Close Call',
    description: 'Dash 20 times during combat',
    target: 20,
    reward: 80,
    accent: 'emerald',
  },
];

export const ACHIEVEMENT_DEFINITIONS: AchievementDefinition[] = [
  {
    id: 'first_blood',
    title: 'First Blood',
    description: 'Defeat 50 total enemies',
    target: 50,
    reward: 150,
    badgeColor: '#fb7185',
    badgeAccent: '#ffe4e6',
    tier: 'bronze',
  },
  {
    id: 'cryo_warlord',
    title: 'Cryo Warlord',
    description: 'Defeat 500 total enemies',
    target: 500,
    reward: 1000,
    badgeColor: '#38bdf8',
    badgeAccent: '#e0f2fe',
    tier: 'gold',
  },
  {
    id: 'void_walker',
    title: 'Void Walker',
    description: 'Reach Zone 4 — Obsidian Ruins',
    target: 4,
    reward: 300,
    badgeColor: '#c084fc',
    badgeAccent: '#f3e8ff',
    tier: 'silver',
  },
  {
    id: 'solar_conqueror',
    title: 'Solar Conqueror',
    description: 'Reach Zone 7 — Solar Core',
    target: 7,
    reward: 800,
    badgeColor: '#fb923c',
    badgeAccent: '#fef08a',
    tier: 'gold',
  },
  {
    id: 'beyond_infinity',
    title: 'Beyond Infinity',
    description: 'Reach Zone 10 — Infinity Space',
    target: 10,
    reward: 2500,
    badgeColor: '#e879f9',
    badgeAccent: '#fdf4ff',
    tier: 'mythic',
  },
  {
    id: 'master_extractor',
    title: 'Master Extractor',
    description: 'Extract with 500+ unbanked Cryogons in one run',
    target: 500,
    reward: 600,
    badgeColor: '#fbbf24',
    badgeAccent: '#fef9c3',
    tier: 'gold',
  },
  {
    id: 'nightmare_slayer',
    title: 'Nightmare Slayer',
    description: 'Defeat a Zone Guardian Mini-Boss in Nightmare Mode',
    target: 1,
    reward: 1000,
    badgeColor: '#f43f5e',
    badgeAccent: '#fde047',
    tier: 'gold',
  },
  {
    id: 'armory_collector',
    title: 'Armory Collector',
    description: 'Unlock all 4 Cryo-Ranger Suits in the Shop',
    target: 4,
    reward: 3000,
    badgeColor: '#22d3ee',
    badgeAccent: '#fde047',
    tier: 'mythic',
  },
];

export const SHOP_SUIT_IDS = [
  'glacier_paladin',
  'void_phantom',
  'solar_core',
  'cosmic_infinity',
] as const;

export function getDailyQuestDef(id: DailyQuestId): DailyQuestDefinition {
  return DAILY_QUEST_POOL.find((q) => q.id === id) ?? DAILY_QUEST_POOL[0];
}

export function getAchievementDef(id: AchievementId): AchievementDefinition {
  return (
    ACHIEVEMENT_DEFINITIONS.find((a) => a.id === id) ?? ACHIEVEMENT_DEFINITIONS[0]
  );
}

export function rollDailyQuests(now = Date.now()): DailyQuestState {
  const pool = [...DAILY_QUEST_POOL];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const picked: DailyQuestEntry[] = pool.slice(0, 3).map((def) => ({
    id: def.id,
    progress: 0,
    claimed: false,
    notified: false,
  }));
  return {
    resetAt: now + DAILY_RESET_MS,
    quests: picked,
  };
}

export function ensureFreshDailyQuests(
  state: DailyQuestState | undefined,
  now = Date.now()
): DailyQuestState {
  if (
    !state ||
    typeof state.resetAt !== 'number' ||
    !Number.isFinite(state.resetAt) ||
    now >= state.resetAt ||
    !Array.isArray(state.quests) ||
    state.quests.length !== 3
  ) {
    return rollDailyQuests(now);
  }
  const validIds = new Set<string>(DAILY_QUEST_POOL.map((q) => q.id));
  const sanitized = state.quests.filter(
    (q): q is DailyQuestEntry => Boolean(q && validIds.has(q.id))
  );
  if (sanitized.length !== 3) {
    return rollDailyQuests(now);
  }
  return {
    resetAt: state.resetAt,
    quests: sanitized.map((q) => ({
      id: q.id,
      progress:
        typeof q.progress === 'number' && Number.isFinite(q.progress)
          ? Math.max(0, Math.floor(q.progress))
          : 0,
      claimed: Boolean(q.claimed),
      notified: Boolean(q.notified),
    })),
  };
}

export function getAchievementProgress(
  save: SaveData,
  def: AchievementDefinition
): number {
  const maxZone = Math.max(
    save.highestZone,
    save.highestZoneNightmare,
    save.highestZoneExtraction
  );
  switch (def.id) {
    case 'first_blood':
    case 'cryo_warlord':
      return Math.min(def.target, save.totalKills);
    case 'void_walker':
    case 'solar_conqueror':
    case 'beyond_infinity':
      return Math.min(def.target, maxZone);
    case 'master_extractor':
      return Math.min(def.target, save.maxExtractedHaul);
    case 'nightmare_slayer':
      return Math.min(def.target, save.nightmareBossKills);
    case 'armory_collector': {
      const owned = SHOP_SUIT_IDS.filter((id) =>
        save.unlockedSkins.includes(id)
      ).length;
      return Math.min(def.target, owned);
    }
  }
}

export function isAchievementUnlocked(
  save: SaveData,
  def: AchievementDefinition
): boolean {
  return getAchievementProgress(save, def) >= def.target;
}

export function countClaimableDailyQuests(save: SaveData): number {
  return save.dailyQuests.quests.filter((q) => {
    const def = getDailyQuestDef(q.id);
    return !q.claimed && q.progress >= def.target;
  }).length;
}

export function countClaimableAchievements(save: SaveData): number {
  return ACHIEVEMENT_DEFINITIONS.filter(
    (def) =>
      isAchievementUnlocked(save, def) &&
      !save.claimedAchievements.includes(def.id)
  ).length;
}

export function hasClaimableRewards(save: SaveData): boolean {
  return (
    countClaimableDailyQuests(save) > 0 ||
    countClaimableAchievements(save) > 0
  );
}

export function formatCountdown(msRemaining: number): string {
  const clamped = Math.max(0, msRemaining);
  const totalSec = Math.floor(clamped / 1000);
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  if (hours > 0) {
    return `${hours}h ${String(minutes).padStart(2, '0')}m`;
  }
  const seconds = totalSec % 60;
  return `${minutes}m ${String(seconds).padStart(2, '0')}s`;
}
