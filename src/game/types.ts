export type GameScreen =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'PAUSED'
  | 'EXTRACTION_CHOICE'
  | 'GAME_OVER';

export type GameMode = 'normal' | 'nightmare' | 'extraction';

export type BiomeId = 'glacier' | 'obsidian' | 'solar' | 'infinity';

export type SkinId =
  | 'cryo'
  | 'glacier_paladin'
  | 'void_phantom'
  | 'solar_core'
  | 'cosmic_infinity';

export type WeaponId =
  | 'plasma_blade'
  | 'twin_daggers'
  | 'scatter_blaster'
  | 'solar_hammer';

export type UpgradeKey =
  | 'maxHp'
  | 'bladeDmg'
  | 'moveSpeed'
  | 'dashCd'
  | 'magnet'
  | 'critChance';

export interface UpgradeLevels {
  maxHp: number;
  bladeDmg: number;
  moveSpeed: number;
  dashCd: number;
  magnet: number;
  critChance: number;
}

export interface GameSettings {
  sfxEnabled: boolean;
  screenShake: boolean;
  damageNumbers: boolean;
  joystickOpacity: number;
  swapControls: boolean;
  controlScale: 'normal' | 'large';
}

export type DailyQuestId =
  | 'crystal_hunter'
  | 'blade_master'
  | 'risk_taker'
  | 'zone_pusher'
  | 'close_call';

export type AchievementId =
  | 'first_blood'
  | 'cryo_warlord'
  | 'void_walker'
  | 'solar_conqueror'
  | 'beyond_infinity'
  | 'master_extractor'
  | 'nightmare_slayer'
  | 'armory_collector';

export interface DailyQuestEntry {
  id: DailyQuestId;
  progress: number;
  claimed: boolean;
  notified: boolean;
}

export interface DailyQuestState {
  resetAt: number;
  quests: DailyQuestEntry[];
}

export interface SaveData {
  version: number;
  cryogons: number;
  highestZone: number;
  highestZoneNightmare: number;
  highestZoneExtraction: number;
  totalKills: number;
  totalRuns: number;
  maxExtractedHaul: number;
  nightmareBossKills: number;
  dailyQuests: DailyQuestState;
  claimedAchievements: AchievementId[];
  notifiedAchievements: AchievementId[];
  upgrades: UpgradeLevels;
  selectedSkin: SkinId;
  unlockedSkins: SkinId[];
  selectedWeapon: WeaponId;
  unlockedWeapons: WeaponId[];
  redeemedCodes: string[];
  settings: GameSettings;
}

export interface BiomeDefinition {
  id: BiomeId;
  name: string;
  zoneLabel: string;
  bgVoid: string;
  borderColor: string;
  ambientTint: string;
  particleColor: string;
  particleAlt: string;
  accentColor: string;
  accentGlow: string;
  obstacleLabel: string;
}

export interface HudSnapshot {
  screen: GameScreen;
  mode: GameMode;
  zone: number;
  biomeId: BiomeId;
  biomeName: string;
  isInfinite: boolean;
  hp: number;
  maxHp: number;
  wave: number;
  totalWaves: number;
  enemiesRemaining: number;
  enemiesTotal: number;
  enemiesDefeatedRun: number;
  cryogonsTotal: number;
  cryogonsRun: number;
  cryogonsDropsRun: number;
  cryogonsBonusRun: number;
  unbankedCryogons: number;
  extractHoldProgress: number;
  dashCooldownRatio: number; // 0 = ready, 1 = full cooldown
  dashReady: boolean;
  comboCount: number;
  highestZone: number;
  highestZoneNightmare: number;
  highestZoneExtraction: number;
  newRecord: boolean;
  zoneBanner: {
    title: string;
    subtitle: string;
    accent: 'cyan' | 'purple' | 'amber' | 'magenta' | 'crimson';
    id: number;
  } | null;
  eliteActive: boolean;
  overchargeTimer: number;
}

export interface EnemyArchetype {
  id: 'frost_slime' | 'void_phantom' | 'solar_sentinel' | 'astral_drone';
  name: string;
  baseHp: number;
  baseSpeed: number;
  baseDamage: number;
  baseDrop: number;
  radius: number;
  attackType: 'lunge' | 'void_orb' | 'solar_bolt' | 'astral_laser';
  attackRange: number;
  attackCooldown: number;
}

// =============== MULTIPLAYER TYPES ===============

export type MpMode = 'zone_rush' | 'bullet_hell' | 'duel_1v1';

export type DuelPerkId = 'overcharged_blade' | 'phase_thrusters' | 'cryo_barrier';

export type MpPhase =
  | 'idle'
  | 'lobby'
  | 'perk_select'
  | 'countdown'
  | 'playing'
  | 'results';

export interface MpPlayerMeta {
  userId: string;
  username: string;
  skinId: SkinId;
  weaponId: WeaponId;
  isHost: boolean;
  perk: DuelPerkId | null;
  ready: boolean;
  joinedAt: number;
}

export interface MpPlayerStatePayload {
  userId: string;
  username: string;
  skinId: SkinId;
  weaponId: WeaponId;
  matchId: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: number;
  aimAngle: number;
  moving: boolean;
  dashing: boolean;
  hp: number;
  maxHp: number;
  shieldHp: number;
  maxShieldHp: number;
  alive: boolean;
  zone: number;
  enemiesDefeated: number;
  survivalTime: number;
  perk: DuelPerkId | null;
  dashBurstActive?: boolean;
  ts: number;
}

export interface MpSlashPayload {
  id: string;
  matchId: string;
  fromId: string;
  weaponId: WeaponId;
  x: number;
  y: number;
  angle: number;
  arc: number;
  radius: number;
  comboStep: number;
  damage: number;
  color: string;
  coreColor: string;
}

export interface MpHitPayload {
  eventId: string;
  matchId: string;
  attackerId: string;
  targetId: string;
  damage: number;
  shieldAbsorbed: number;
  remainingHp: number;
  remainingShield: number;
  knockX: number;
  knockY: number;
}

export interface MpMatchResult {
  matchId: string;
  mode: MpMode;
  winnerId: string | null; // null = draw
  winnerName: string;
  reason: string;
  rewardWinner: number;
  rewardRunnerUp: number;
  stats: {
    userId: string;
    username: string;
    zone: number;
    enemiesDefeated: number;
    survivalTime: number;
    hp: number;
    perk: DuelPerkId | null;
  }[];
}

export interface MpArenaHudSnapshot {
  mode: 'bullet_hell' | 'duel_1v1';
  hp: number;
  maxHp: number;
  shieldHp: number;
  maxShieldHp: number;
  dashCooldownRatio: number;
  dashReady: boolean;
  survivalTime: number;
  waveTier: number;
  speedMult: number;
  alive: boolean;
  perk: DuelPerkId | null;
  rival: {
    username: string;
    hp: number;
    maxHp: number;
    shieldHp: number;
    maxShieldHp: number;
    alive: boolean;
    survivalTime: number;
    perk: DuelPerkId | null;
  } | null;
  countdown: number; // >0 before active fight
}

