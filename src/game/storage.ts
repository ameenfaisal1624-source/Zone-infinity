import {
  ACHIEVEMENT_DEFINITIONS,
  ensureFreshDailyQuests,
  rollDailyQuests,
} from './quests';
import type { AchievementId, SaveData, SkinId, UpgradeKey, WeaponId } from './types';

export const SAVE_STORAGE_KEY = 'zone_infinity_save_v1';

export interface UpgradeDefinition {
  key: UpgradeKey;
  name: string;
  description: string;
  maxLevel: number;
  baseCost: number;
  costMultiplier: number;
  valueLabel: (level: number) => string;
}

export interface SkinPerks {
  maxHpMult: number;
  damageMult: number;
  moveSpeedMult: number;
  dashSpeedMult: number;
  magnetMult: number;
  cryogonBonusMult: number;
}

export interface SkinDefinition {
  id: SkinId;
  name: string;
  description: string;
  perkLabel: string;
  cost: number;
  perks: SkinPerks;
  armorDark: string;
  armorMid: string;
  armorLight: string;
  visor: string;
  bladeCore: string;
  bladeEdge: string;
  accent: string;
}

export interface PromoCodeDefinition {
  code: string;
  rewardCryogons: number;
  unlockSkin?: SkinId;
  label: string;
}

export interface WeaponDefinition {
  id: WeaponId;
  name: string;
  tag: string;
  description: string;
  cost: number;
  accent: string;
  edgeColor: string;
  coreColor: string;
}

export const WEAPON_DEFINITIONS: WeaponDefinition[] = [
  {
    id: 'plasma_blade',
    name: 'Cryo Plasma Blade',
    tag: 'STARTER · BALANCED',
    description:
      'Balanced melee energy sword with clean reach, knockback, and a piercing wave finisher.',
    cost: 0,
    accent: '#38bdf8',
    edgeColor: '#38bdf8',
    coreColor: '#e0f2fe',
  },
  {
    id: 'twin_daggers',
    name: 'Twin Frost Daggers',
    tag: '+35% ATK SPD · DASH-STEP',
    description:
      'Rapid-fire dual-dagger combo strikes with +35% attack speed and a crisp forward dash-step on every slash.',
    cost: 1800,
    accent: '#67e8f9',
    edgeColor: '#22d3ee',
    coreColor: '#f0f9ff',
  },
  {
    id: 'scatter_blaster',
    name: 'Void Scatter Blaster',
    tag: 'RANGED · 3-BOLT SPREAD',
    description:
      'Energy shotgun firing a 3-bolt plasma spread so you can blast enemies safely from medium range.',
    cost: 6500,
    accent: '#c084fc',
    edgeColor: '#a855f7',
    coreColor: '#faf5ff',
  },
  {
    id: 'solar_hammer',
    name: 'Solar Gravity Hammer',
    tag: 'HEAVY AOE · STUN SLAM',
    description:
      'Massive warhammer that slams down a glowing shockwave, dealing huge damage and briefly stunning nearby enemies.',
    cost: 22000,
    accent: '#fb923c',
    edgeColor: '#f97316',
    coreColor: '#fef08a',
  },
];

export function getWeaponById(weaponId: WeaponId): WeaponDefinition {
  return WEAPON_DEFINITIONS.find((w) => w.id === weaponId) ?? WEAPON_DEFINITIONS[0];
}

export const UPGRADE_DEFINITIONS: UpgradeDefinition[] = [
  {
    key: 'maxHp',
    name: 'Cryo Plating',
    description: 'Increases maximum armor health.',
    maxLevel: 12,
    baseCost: 200,
    costMultiplier: 1.6,
    valueLabel: (lvl) => `${100 + lvl * 20} HP`,
  },
  {
    key: 'bladeDmg',
    name: 'Plasma Blade',
    description: 'Boosts slash and shockwave damage.',
    maxLevel: 12,
    baseCost: 200,
    costMultiplier: 1.6,
    valueLabel: (lvl) => `${26 + lvl * 8} DMG`,
  },
  {
    key: 'moveSpeed',
    name: 'Thruster Move Speed',
    description: 'Increases movement speed in the arena.',
    maxLevel: 10,
    baseCost: 200,
    costMultiplier: 1.6,
    valueLabel: (lvl) => `+${lvl * 6}% SPD`,
  },
  {
    key: 'dashCd',
    name: 'Phase Capacitor',
    description: 'Reduces dash recharge cooldown.',
    maxLevel: 10,
    baseCost: 200,
    costMultiplier: 1.6,
    valueLabel: (lvl) => `${Math.max(0.45, 1.35 - lvl * 0.09).toFixed(2)}s CD`,
  },
  {
    key: 'magnet',
    name: 'Cryogon Magnet Range',
    description: 'Pulls nearby Cryogons from further away.',
    maxLevel: 10,
    baseCost: 200,
    costMultiplier: 1.6,
    valueLabel: (lvl) => `${95 + lvl * 32}px RNG`,
  },
  {
    key: 'critChance',
    name: 'Frost Core Edge',
    description: 'Chance to land 1.75x critical slashes.',
    maxLevel: 10,
    baseCost: 200,
    costMultiplier: 1.6,
    valueLabel: (lvl) => `${10 + lvl * 6}% CRIT`,
  },
];

export const SKIN_DEFINITIONS: SkinDefinition[] = [
  {
    id: 'cryo',
    name: 'Cryo-Ranger',
    description: 'Standard dark slate armor with glowing cyan visor and ice-blue blade.',
    perkLabel: 'Standard Issue (No Bonus)',
    cost: 0,
    perks: {
      maxHpMult: 1,
      damageMult: 1,
      moveSpeedMult: 1,
      dashSpeedMult: 1,
      magnetMult: 1,
      cryogonBonusMult: 1,
    },
    armorDark: '#1e293b',
    armorMid: '#334155',
    armorLight: '#64748b',
    visor: '#22d3ee',
    bladeCore: '#e0f2fe',
    bladeEdge: '#38bdf8',
    accent: '#38bdf8',
  },
  {
    id: 'glacier_paladin',
    name: 'Glacier Paladin',
    description: 'Reinforced frosted steel plate forged in the Glacier Outpost.',
    perkLabel: '+10% Max HP',
    cost: 2000,
    perks: {
      maxHpMult: 1.1,
      damageMult: 1,
      moveSpeedMult: 1,
      dashSpeedMult: 1,
      magnetMult: 1,
      cryogonBonusMult: 1,
    },
    armorDark: '#0f2f47',
    armorMid: '#1d5678',
    armorLight: '#67b7dc',
    visor: '#7dd3fc',
    bladeCore: '#f0f9ff',
    bladeEdge: '#22d3ee',
    accent: '#38bdf8',
  },
  {
    id: 'void_phantom',
    name: 'Void Phantom',
    description: 'Lightweight obsidian phase-weave tuned for swift dashes.',
    perkLabel: '+15% Move & Dash Speed',
    cost: 8000,
    perks: {
      maxHpMult: 1,
      damageMult: 1,
      moveSpeedMult: 1.15,
      dashSpeedMult: 1.15,
      magnetMult: 1,
      cryogonBonusMult: 1,
    },
    armorDark: '#1b102d',
    armorMid: '#3b1e63',
    armorLight: '#7c3aed',
    visor: '#d8b4fe',
    bladeCore: '#faf5ff',
    bladeEdge: '#a855f7',
    accent: '#c084fc',
  },
  {
    id: 'solar_core',
    name: 'Solar Core',
    description: 'Superheated volcanic armor channeling molten blade energy.',
    perkLabel: '+20% Plasma Blade Damage',
    cost: 25000,
    perks: {
      maxHpMult: 1,
      damageMult: 1.2,
      moveSpeedMult: 1,
      dashSpeedMult: 1,
      magnetMult: 1,
      cryogonBonusMult: 1,
    },
    armorDark: '#3b180c',
    armorMid: '#7c2d12',
    armorLight: '#d97706',
    visor: '#fde047',
    bladeCore: '#fef9c3',
    bladeEdge: '#f97316',
    accent: '#f59e0b',
  },
  {
    id: 'cosmic_infinity',
    name: 'Cosmic Infinity',
    description: 'Apex astral exosuit infused with endless nebula energy.',
    perkLabel: '+25% All Stats & +15% Bonus Cryogon Drops',
    cost: 85000,
    perks: {
      maxHpMult: 1.25,
      damageMult: 1.25,
      moveSpeedMult: 1.25,
      dashSpeedMult: 1.25,
      magnetMult: 1.25,
      cryogonBonusMult: 1.15,
    },
    armorDark: '#0f1035',
    armorMid: '#312e81',
    armorLight: '#c026d3',
    visor: '#67e8f9',
    bladeCore: '#fdf4ff',
    bladeEdge: '#e879f9',
    accent: '#e879f9',
  },
];

export const PROMO_CODES: PromoCodeDefinition[] = [
  {
    code: 'ZONEINFINITY',
    rewardCryogons: 250,
    label: '250 Cryogons launch bonus',
  },
  {
    code: 'CRYO100',
    rewardCryogons: 100,
    label: '100 Cryogons cache',
  },
  {
    code: 'FROSTBLADE',
    rewardCryogons: 150,
    label: '150 Cryogons blade grant',
  },
  {
    code: 'NIGHTMARE2X',
    rewardCryogons: 300,
    label: '300 Cryogons challenger reward',
  },
  {
    code: 'AURORA',
    rewardCryogons: 125,
    label: '125 Cryogons starter bonus',
  },
];

export function getUpgradeCost(
  _def: UpgradeDefinition,
  upgradeLevel: number,
  highestZone: number
): number {
  const effectiveZone = Math.max(1, highestZone);
  return Math.round(200 * Math.pow(1.6, upgradeLevel) * (1 + (effectiveZone - 1) * 0.08));
}

export function getSkinById(skinId: SkinId): SkinDefinition {
  return SKIN_DEFINITIONS.find((s) => s.id === skinId) ?? SKIN_DEFINITIONS[0];
}

export function createDefaultSave(): SaveData {
  return {
    version: 1,
    cryogons: 0,
    highestZone: 0,
    highestZoneNightmare: 0,
    highestZoneExtraction: 0,
    totalKills: 0,
    totalRuns: 0,
    maxExtractedHaul: 0,
    nightmareBossKills: 0,
    dailyQuests: rollDailyQuests(),
    claimedAchievements: [],
    notifiedAchievements: [],
    upgrades: {
      maxHp: 0,
      bladeDmg: 0,
      moveSpeed: 0,
      dashCd: 0,
      magnet: 0,
      critChance: 0,
    },
    selectedSkin: 'cryo',
    unlockedSkins: ['cryo'],
    selectedWeapon: 'plasma_blade',
    unlockedWeapons: ['plasma_blade'],
    redeemedCodes: [],
    settings: {
      sfxEnabled: true,
      screenShake: true,
      damageNumbers: true,
      joystickOpacity: 0.78,
      swapControls: false,
      controlScale: 'normal',
    },
  };
}

export function sanitizeSaveData(parsed: Partial<SaveData> | null | undefined): SaveData {
  const defaults = createDefaultSave();
  if (!parsed || typeof parsed !== 'object') return defaults;

  const rawUnlocked = Array.isArray(parsed.unlockedSkins)
    ? parsed.unlockedSkins.filter(
        (id): id is SkinId =>
          typeof id === 'string' && SKIN_DEFINITIONS.some((s) => s.id === id)
      )
    : [];
  const unlockedSkins: SkinId[] = Array.from(new Set<SkinId>(['cryo', ...rawUnlocked]));
  const selectedSkin: SkinId =
    parsed.selectedSkin && unlockedSkins.includes(parsed.selectedSkin)
      ? parsed.selectedSkin
      : 'cryo';

  const rawUnlockedWeapons = Array.isArray(parsed.unlockedWeapons)
    ? parsed.unlockedWeapons.filter(
        (id): id is WeaponId =>
          typeof id === 'string' && WEAPON_DEFINITIONS.some((w) => w.id === id)
      )
    : [];
  const unlockedWeapons: WeaponId[] = Array.from(
    new Set<WeaponId>(['plasma_blade', ...rawUnlockedWeapons])
  );
  const selectedWeapon: WeaponId =
    parsed.selectedWeapon && unlockedWeapons.includes(parsed.selectedWeapon)
      ? parsed.selectedWeapon
      : 'plasma_blade';

  return {
    version: 1,
    cryogons:
      typeof parsed.cryogons === 'number' && Number.isFinite(parsed.cryogons)
        ? Math.max(0, Math.floor(parsed.cryogons))
        : 0,
    highestZone:
      typeof parsed.highestZone === 'number' && Number.isFinite(parsed.highestZone)
        ? Math.max(0, Math.floor(parsed.highestZone))
        : 0,
    highestZoneNightmare:
      typeof parsed.highestZoneNightmare === 'number' &&
      Number.isFinite(parsed.highestZoneNightmare)
        ? Math.max(0, Math.floor(parsed.highestZoneNightmare))
        : 0,
    highestZoneExtraction:
      typeof parsed.highestZoneExtraction === 'number' &&
      Number.isFinite(parsed.highestZoneExtraction)
        ? Math.max(0, Math.floor(parsed.highestZoneExtraction))
        : 0,
    totalKills:
      typeof parsed.totalKills === 'number' && Number.isFinite(parsed.totalKills)
        ? Math.max(0, Math.floor(parsed.totalKills))
        : 0,
    totalRuns:
      typeof parsed.totalRuns === 'number' && Number.isFinite(parsed.totalRuns)
        ? Math.max(0, Math.floor(parsed.totalRuns))
        : 0,
    maxExtractedHaul:
      typeof parsed.maxExtractedHaul === 'number' &&
      Number.isFinite(parsed.maxExtractedHaul)
        ? Math.max(0, Math.floor(parsed.maxExtractedHaul))
        : 0,
    nightmareBossKills:
      typeof parsed.nightmareBossKills === 'number' &&
      Number.isFinite(parsed.nightmareBossKills)
        ? Math.max(0, Math.floor(parsed.nightmareBossKills))
        : 0,
    dailyQuests: ensureFreshDailyQuests(parsed.dailyQuests),
    claimedAchievements: Array.isArray(parsed.claimedAchievements)
      ? parsed.claimedAchievements.filter(
          (id): id is AchievementId =>
            typeof id === 'string' && ACHIEVEMENT_DEFINITIONS.some((a) => a.id === id)
        )
      : [],
    notifiedAchievements: Array.isArray(parsed.notifiedAchievements)
      ? parsed.notifiedAchievements.filter(
          (id): id is AchievementId =>
            typeof id === 'string' && ACHIEVEMENT_DEFINITIONS.some((a) => a.id === id)
        )
      : [],
    upgrades: {
      maxHp: clampInt(parsed.upgrades?.maxHp, 0, 12),
      bladeDmg: clampInt(parsed.upgrades?.bladeDmg, 0, 12),
      moveSpeed: clampInt(parsed.upgrades?.moveSpeed, 0, 10),
      dashCd: clampInt(parsed.upgrades?.dashCd, 0, 10),
      magnet: clampInt(parsed.upgrades?.magnet, 0, 10),
      critChance: clampInt(parsed.upgrades?.critChance, 0, 10),
    },
    selectedSkin,
    unlockedSkins,
    selectedWeapon,
    unlockedWeapons,
    redeemedCodes: Array.isArray(parsed.redeemedCodes)
      ? parsed.redeemedCodes.filter((c): c is string => typeof c === 'string')
      : [],
    settings: {
      sfxEnabled:
        typeof parsed.settings?.sfxEnabled === 'boolean'
          ? parsed.settings.sfxEnabled
          : defaults.settings.sfxEnabled,
      screenShake:
        typeof parsed.settings?.screenShake === 'boolean'
          ? parsed.settings.screenShake
          : defaults.settings.screenShake,
      damageNumbers:
        typeof parsed.settings?.damageNumbers === 'boolean'
          ? parsed.settings.damageNumbers
          : defaults.settings.damageNumbers,
      joystickOpacity:
        typeof parsed.settings?.joystickOpacity === 'number'
          ? Math.min(1, Math.max(0.35, parsed.settings.joystickOpacity))
          : defaults.settings.joystickOpacity,
      swapControls:
        typeof parsed.settings?.swapControls === 'boolean'
          ? parsed.settings.swapControls
          : defaults.settings.swapControls,
      controlScale: parsed.settings?.controlScale === 'large' ? 'large' : 'normal',
    },
  };
}

export function loadSaveData(): SaveData {
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return createDefaultSave();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return sanitizeSaveData(parsed);
  } catch {
    return createDefaultSave();
  }
}

export function saveSaveData(data: SaveData): void {
  try {
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota / private mode failures silently
  }
}

function clampInt(val: unknown, min: number, max: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, Math.floor(val)));
}
