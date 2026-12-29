import { sound } from './audio';
import { createEventId } from './multiplayer';
import { getSpriteBank, type SpriteBank } from './sprites';
import { getSkinById, getWeaponById } from './storage';
import { drawHeldWeapon } from './weaponSprites';
import type {
  DuelPerkId,
  MpArenaHudSnapshot,
  MpHitPayload,
  MpPlayerStatePayload,
  MpSlashPayload,
  SkinId,
  WeaponId,
} from './types';

const TILE_PX = 64;
const ARENA_COLS = 18;
const ARENA_ROWS = 11;
const ARENA_W = ARENA_COLS * TILE_PX; // 1152
const ARENA_H = ARENA_ROWS * TILE_PX; // 704

// Fair equalized base stats (so Shop upgrades don't affect multiplayer!)
const BH_MAX_HP = 100;
const BH_MOVE_SPEED = 250;
const BH_DASH_SPEED = 700;
const BH_DASH_DURATION = 0.17;
const BH_DASH_CD = 1.05;

const DUEL_MAX_HP = 150;
const DUEL_BASE_DMG = 22;
const DUEL_MOVE_SPEED = 255;
const DUEL_DASH_SPEED = 720;
const DUEL_DASH_DURATION = 0.16;
const DUEL_DASH_CD = 1.15;
const DUEL_CRYO_SHIELD_MAX = 40;
const DUEL_CRYO_REGEN_DELAY = 7.5;
const DUEL_CRYO_REGEN_RATE = 14; // hp/sec

interface SymPillar {
  x: number;
  y: number;
  radius: number;
}

interface BulletOrb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  coreColor: string;
  damage: number;
  life: number;
  maxLife: number;
}

interface LaserBeam {
  angle: number;
  angularSpeed: number;
  length: number;
  width: number;
  state: 'warn' | 'active';
  timer: number;
  warnDuration: number;
  activeDuration: number;
  color: string;
}

interface SlashVisual {
  x: number;
  y: number;
  angle: number;
  radius: number;
  arc: number;
  life: number;
  maxLife: number;
  comboStep: number;
  color: string;
  coreColor: string;
}

interface Afterimage {
  x: number;
  y: number;
  facing: number;
  skinId: SkinId;
  life: number;
  maxLife: number;
  frame: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

interface StarPoint {
  x: number;
  y: number;
  size: number;
  phase: number;
  speed: number;
  color: string;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface MpArenaConfig {
  mode: 'bullet_hell' | 'duel_1v1';
  matchId: string;
  seed: number;
  startAt: number; // epoch ms when active combat starts (after countdown)
  localUserId: string;
  localUsername: string;
  localSkinId: SkinId;
  localWeaponId: WeaponId;
  localIsHost: boolean;
  localPerk: DuelPerkId | null;
  rivalUserId: string;
  rivalUsername: string;
  rivalSkinId: SkinId;
  rivalWeaponId: WeaponId;
  rivalPerk: DuelPerkId | null;
}

export interface MpArenaCallbacks {
  onHudUpdate: (snapshot: MpArenaHudSnapshot) => void;
  onEmitState: (state: MpPlayerStatePayload) => void;
  onEmitSlash: (slash: MpSlashPayload) => void;
  onEmitHit: (hit: MpHitPayload) => void;
  onLocalEliminated: (survivalTime: number, finalHp: number) => void;
}

export class MpArenaEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private sprites: SpriteBank;
  private config: MpArenaConfig;
  private callbacks: MpArenaCallbacks;
  private screenShakeEnabled: () => boolean;

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private elapsedTime = 0;
  private hudEmitTimer = 0;
  private stateEmitTimer = 0;
  private matchClock = 0; // seconds since startAt
  private matchEnded = false;

  private viewW = 1024;
  private viewH = 768;
  private dpr = 1;
  private renderScale = 1;
  private shakeMag = 0;
  private shakeTimer = 0;

  private stars: StarPoint[] = [];
  private floorGrid: number[][] = [];
  private pillars: SymPillar[] = [];

  // Deterministic Bullet Hell hazard state
  private rng: () => number;
  private orbWaveTimer = 0;
  private laserWaveTimer = 0;
  private spiralAngle = 0;
  private orbs: BulletOrb[] = [];
  private lasers: LaserBeam[] = [];
  private lastWaveTier = 1;

  // Effects
  private slashes: SlashVisual[] = [];
  private afterimages: Afterimage[] = [];
  private particles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];

  // Inputs
  private joyX = 0;
  private joyY = 0;
  private keyVecX = 0;
  private keyVecY = 0;
  private keys = new Set<string>();
  private attackHeld = false;
  private pointerAimAngle: number | null = null;

  // Local player
  private local = {
    x: ARENA_W / 2,
    y: ARENA_H / 2,
    vx: 0,
    vy: 0,
    radius: 17,
    facing: 1,
    aimAngle: 0,
    hp: 150,
    maxHp: 150,
    shieldHp: 0,
    maxShieldHp: 0,
    shieldRegenDelayTimer: 0,
    moving: false,
    animTime: 0,
    invulnTimer: 0,
    hitFlash: 0,
    dashTimer: 0,
    dashCooldown: 0,
    dashCooldownMax: 1.15,
    dashBurstTimer: 0,
    dashVx: 0,
    dashVy: 0,
    afterimageTimer: 0,
    attackTimer: 0,
    comboStep: 0,
    alive: true,
    survivalTime: 0,
  };

  // Remote rival (smoothly interpolated)
  private rival = {
    x: ARENA_W / 2,
    y: ARENA_H / 2,
    targetX: ARENA_W / 2,
    targetY: ARENA_H / 2,
    vx: 0,
    vy: 0,
    facing: -1,
    aimAngle: Math.PI,
    hp: 150,
    maxHp: 150,
    shieldHp: 0,
    maxShieldHp: 0,
    moving: false,
    dashing: false,
    animTime: 0,
    hitFlash: 0,
    afterimageTimer: 0,
    alive: true,
    survivalTime: 0,
    skinId: 'cryo' as SkinId,
    weaponId: 'plasma_blade' as WeaponId,
    username: 'Rival',
    perk: null as DuelPerkId | null,
    dashBurstActive: false,
    seen: false,
  };

  private processedSlashIds = new Set<string>();

  constructor(
    canvas: HTMLCanvasElement,
    config: MpArenaConfig,
    callbacks: MpArenaCallbacks,
    screenShakeEnabled: () => boolean
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D context for multiplayer arena');
    }
    this.ctx = ctx;
    this.sprites = getSpriteBank();
    this.config = config;
    this.callbacks = callbacks;
    this.screenShakeEnabled = screenShakeEnabled;
    this.rng = mulberry32(config.seed);

    this.initStars();
    this.buildArena();
    this.initPlayers();
    this.handleResize();
  }

  private initStars(): void {
    this.stars = [];
    const palette = ['#e0f2fe', '#a5f3fc', '#fde68a', '#f5d0fe', '#94a3b8'];
    for (let i = 0; i < 85; i++) {
      this.stars.push({
        x: Math.random(),
        y: Math.random(),
        size: Math.random() < 0.25 ? 3 : 2,
        phase: Math.random() * Math.PI * 2,
        speed: 1.2 + Math.random() * 2.4,
        color: palette[i % palette.length],
      });
    }
  }

  private buildArena(): void {
    const rGen = mulberry32(this.config.seed ^ 0x5f3759df);
    this.floorGrid = [];
    for (let r = 0; r < ARENA_ROWS; r++) {
      const row: number[] = [];
      for (let c = 0; c < ARENA_COLS; c++) {
        row.push(Math.floor(rGen() * 4));
      }
      this.floorGrid.push(row);
    }

    if (this.config.mode === 'duel_1v1') {
      // Perfectly symmetrical cover pillars for fair tactical 1v1
      this.pillars = [
        { x: ARENA_W * 0.3, y: ARENA_H * 0.3, radius: 26 },
        { x: ARENA_W * 0.7, y: ARENA_H * 0.3, radius: 26 },
        { x: ARENA_W * 0.3, y: ARENA_H * 0.7, radius: 26 },
        { x: ARENA_W * 0.7, y: ARENA_H * 0.7, radius: 26 },
      ];
    } else {
      // Open shared Bullet Hell Dodge arena (central emitter hub visual only)
      this.pillars = [];
    }
  }

  private initPlayers(): void {
    const isDuel = this.config.mode === 'duel_1v1';
    const isHost = this.config.localIsHost;

    const hostSpawnX = isDuel ? ARENA_W * 0.18 : ARENA_W * 0.36;
    const guestSpawnX = isDuel ? ARENA_W * 0.82 : ARENA_W * 0.64;
    const spawnY = ARENA_H * 0.5;

    const localPerk = isDuel ? this.config.localPerk : null;
    const maxHp = isDuel ? DUEL_MAX_HP : BH_MAX_HP;
    const dashCdMax = isDuel
      ? localPerk === 'phase_thrusters'
        ? DUEL_DASH_CD * 0.65
        : DUEL_DASH_CD
      : BH_DASH_CD;
    const shieldMax = isDuel && localPerk === 'cryo_barrier' ? DUEL_CRYO_SHIELD_MAX : 0;

    this.local = {
      x: isHost ? hostSpawnX : guestSpawnX,
      y: spawnY,
      vx: 0,
      vy: 0,
      radius: 17,
      facing: isHost ? 1 : -1,
      aimAngle: isHost ? 0 : Math.PI,
      hp: maxHp,
      maxHp,
      shieldHp: shieldMax,
      maxShieldHp: shieldMax,
      shieldRegenDelayTimer: 0,
      moving: false,
      animTime: 0,
      invulnTimer: 0,
      hitFlash: 0,
      dashTimer: 0,
      dashCooldown: 0,
      dashCooldownMax: dashCdMax,
      dashBurstTimer: 0,
      dashVx: 0,
      dashVy: 0,
      afterimageTimer: 0,
      attackTimer: 0,
      comboStep: 0,
      alive: true,
      survivalTime: 0,
    };

    const rivalPerk = isDuel ? this.config.rivalPerk : null;
    const rivalShieldMax = isDuel && rivalPerk === 'cryo_barrier' ? DUEL_CRYO_SHIELD_MAX : 0;

    this.rival = {
      x: isHost ? guestSpawnX : hostSpawnX,
      y: spawnY,
      targetX: isHost ? guestSpawnX : hostSpawnX,
      targetY: spawnY,
      vx: 0,
      vy: 0,
      facing: isHost ? -1 : 1,
      aimAngle: isHost ? Math.PI : 0,
      hp: maxHp,
      maxHp,
      shieldHp: rivalShieldMax,
      maxShieldHp: rivalShieldMax,
      moving: false,
      dashing: false,
      animTime: 0,
      hitFlash: 0,
      afterimageTimer: 0,
      alive: true,
      survivalTime: 0,
      skinId: this.config.rivalSkinId,
      weaponId: this.config.rivalWeaponId,
      username: this.config.rivalUsername,
      perk: rivalPerk,
      dashBurstActive: false,
      seen: false,
    };

    // Start first Bullet Hell hazards quickly once countdown finishes
    this.orbWaveTimer = 0.65;
    this.laserWaveTimer = 1.6;
    this.lastWaveTier = 1;
  }

  public startLoop(): void {
    this.lastTimestamp = performance.now();
    const tick = (ts: number) => {
      const rawDt = (ts - this.lastTimestamp) / 1000;
      this.lastTimestamp = ts;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));

      this.update(dt);
      this.render();
      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
    this.emitHud();
  }

  public destroy(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.clearInputs();
  }

  public markMatchEnded(): void {
    this.matchEnded = true;
    this.clearInputs();
  }

  public handleResize(): void {
    const parent = this.canvas.parentElement;
    this.viewW = parent ? parent.clientWidth : window.innerWidth;
    this.viewH = parent ? parent.clientHeight : window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.floor(this.viewW * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(this.viewH * this.dpr));
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = false;

    const padX = this.viewW < 760 ? 28 : 84;
    const padY = this.viewH < 640 ? 110 : 148;
    const scaleX = (this.viewW - padX) / ARENA_W;
    const scaleY = (this.viewH - padY) / ARENA_H;
    this.renderScale = Math.max(0.45, Math.min(1.42, Math.min(scaleX, scaleY)));
  }

  // Controls
  public setJoystickInput(x: number, y: number): void {
    this.joyX = x;
    this.joyY = y;
    if (Math.hypot(x, y) > 0.15) {
      this.local.aimAngle = Math.atan2(y, x);
      this.local.facing = x >= 0 ? 1 : -1;
    }
  }

  public setAttackHeld(held: boolean): void {
    if (this.config.mode === 'bullet_hell') return; // Weapons disabled!
    this.attackHeld = held;
    if (held) {
      this.trySlash();
    }
  }

  public triggerDash(): void {
    if (!this.local.alive || this.matchEnded) return;
    if (Date.now() < this.config.startAt) return;
    if (this.local.dashCooldown > 0 || this.local.dashTimer > 0) return;

    const { mx, my } = this.getMoveVector();
    let dirX = mx;
    let dirY = my;
    if (Math.hypot(dirX, dirY) < 0.08) {
      dirX = Math.cos(this.local.aimAngle);
      dirY = Math.sin(this.local.aimAngle);
    } else {
      const len = Math.hypot(dirX, dirY);
      dirX /= len;
      dirY /= len;
    }

    const isDuel = this.config.mode === 'duel_1v1';
    const speed = isDuel ? DUEL_DASH_SPEED : BH_DASH_SPEED;
    this.local.dashTimer = isDuel ? DUEL_DASH_DURATION : BH_DASH_DURATION;
    this.local.dashCooldown = this.local.dashCooldownMax;
    this.local.dashVx = dirX * speed;
    this.local.dashVy = dirY * speed;
    this.local.invulnTimer = Math.max(this.local.invulnTimer, this.local.dashTimer + 0.08);
    if (isDuel && this.config.localPerk === 'phase_thrusters') {
      this.local.dashBurstTimer = 0.65;
    }
    this.local.facing = dirX >= 0 ? 1 : -1;
    sound.playDash();
    this.spawnBurst(this.local.x, this.local.y, '#7dd3fc', 9, 170);
  }

  public setKeyDown(code: string): void {
    if (this.keys.has(code)) return;
    this.keys.add(code);
    this.recomputeKeyVec();
    if (code === 'Space' || code === 'KeyJ') {
      if (this.config.mode === 'duel_1v1') {
        this.attackHeld = true;
        this.trySlash();
      }
    } else if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyK') {
      this.triggerDash();
    }
  }

  public setKeyUp(code: string): void {
    this.keys.delete(code);
    this.recomputeKeyVec();
    if (code === 'Space' || code === 'KeyJ') {
      this.attackHeld = false;
    }
  }

  public clearInputs(): void {
    this.keys.clear();
    this.keyVecX = 0;
    this.keyVecY = 0;
    this.joyX = 0;
    this.joyY = 0;
    this.attackHeld = false;
  }

  private recomputeKeyVec(): void {
    let x = 0;
    let y = 0;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) x -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) x += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) y -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) y += 1;
    if (x !== 0 && y !== 0) {
      const inv = 1 / Math.SQRT2;
      x *= inv;
      y *= inv;
    }
    this.keyVecX = x;
    this.keyVecY = y;
  }

  public setPointerAim(clientX: number, clientY: number | null): void {
    if (clientY === null) {
      this.pointerAimAngle = null;
      return;
    }
    const worldX = (clientX - this.viewW / 2) / this.renderScale + ARENA_W / 2;
    const worldY = (clientY - this.viewH / 2) / this.renderScale + ARENA_H / 2;
    this.pointerAimAngle = Math.atan2(worldY - this.local.y, worldX - this.local.x);
  }

  private getMoveVector(): { mx: number; my: number } {
    let mx = this.joyX !== 0 || this.joyY !== 0 ? this.joyX : this.keyVecX;
    let my = this.joyX !== 0 || this.joyY !== 0 ? this.joyY : this.keyVecY;
    const mag = Math.hypot(mx, my);
    if (mag > 1) {
      mx /= mag;
      my /= mag;
    }
    return { mx, my };
  }

  // Incoming network events
  public applyRemoteState(state: MpPlayerStatePayload): void {
    if (state.matchId !== this.config.matchId) return;
    if (state.userId === this.config.localUserId) return;
    this.rival.seen = true;
    this.rival.targetX = state.x;
    this.rival.targetY = state.y;
    if (Math.hypot(this.rival.x - state.x, this.rival.y - state.y) > 220) {
      this.rival.x = state.x;
      this.rival.y = state.y;
    }
    this.rival.vx = state.vx;
    this.rival.vy = state.vy;
    this.rival.facing = state.facing;
    this.rival.aimAngle = state.aimAngle;
    this.rival.moving = state.moving;
    this.rival.dashing = state.dashing;
    this.rival.hp = state.hp;
    this.rival.maxHp = state.maxHp;
    this.rival.shieldHp = state.shieldHp;
    this.rival.maxShieldHp = state.maxShieldHp;
    this.rival.alive = state.alive;
    this.rival.survivalTime = state.survivalTime;
    this.rival.skinId = state.skinId;
    this.rival.weaponId = state.weaponId ?? 'plasma_blade';
    this.rival.username = state.username;
    this.rival.perk = state.perk;
    this.rival.dashBurstActive = Boolean(state.dashBurstActive);
  }

  public applyRemoteSlash(slash: MpSlashPayload): void {
    if (slash.matchId !== this.config.matchId) return;
    if (slash.fromId === this.config.localUserId) return;
    if (this.processedSlashIds.has(slash.id)) return;
    this.processedSlashIds.add(slash.id);

    this.slashes.push({
      x: slash.x,
      y: slash.y,
      angle: slash.angle,
      radius: slash.radius,
      arc: slash.arc,
      life: 0.19,
      maxLife: 0.19,
      comboStep: slash.comboStep,
      color: slash.color,
      coreColor: slash.coreColor,
    });
    if (slash.weaponId === 'twin_daggers') {
      sound.playDaggerSlash(slash.comboStep);
    } else if (slash.weaponId === 'scatter_blaster') {
      sound.playBlasterShot();
    } else if (slash.weaponId === 'solar_hammer') {
      sound.playHammerSlam();
    } else {
      sound.playSlash(slash.comboStep);
    }

    // Target-side authoritative hit check (fair & crisp for dodging!)
    if (this.config.mode !== 'duel_1v1' || !this.local.alive || this.matchEnded) return;
    if (this.local.invulnTimer > 0) return;

    const dx = this.local.x - slash.x;
    const dy = this.local.y - slash.y;
    const dist = Math.hypot(dx, dy);
    if (dist > slash.radius + this.local.radius + 6) return;

    // Line-of-sight blocked by symmetrical cover pillar?
    if (this.isBlockedByPillar(slash.x, slash.y, this.local.x, this.local.y)) return;

    const angleToTarget = Math.atan2(dy, dx);
    let diff = angleToTarget - slash.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    if (Math.abs(diff) > slash.arc / 2 + 0.22) return;

    this.applyDamageToLocal(slash.damage, slash.x, slash.y, slash.fromId, slash.id);
  }

  public applyRemoteHit(hit: MpHitPayload): void {
    if (hit.matchId !== this.config.matchId) return;
    if (hit.targetId === this.config.localUserId) return;
    // Feedback when our slash landed on the rival!
    this.rival.hp = hit.remainingHp;
    this.rival.shieldHp = hit.remainingShield;
    this.rival.hitFlash = 0.16;
    if (hit.shieldAbsorbed > 0 && hit.damage <= 0) {
      sound.playShieldBlock();
      this.spawnBurst(this.rival.x, this.rival.y, '#c084fc', 12, 180);
      this.floatingTexts.push({
        x: this.rival.x,
        y: this.rival.y - 34,
        vy: -56,
        text: `BLOCKED ${hit.shieldAbsorbed}`,
        color: '#e9d5ff',
        life: 0.72,
        maxLife: 0.72,
        scale: 1,
      });
    } else {
      sound.playHit(hit.damage >= 26);
      this.spawnBurst(this.rival.x, this.rival.y, '#fb923c', 12, 200);
      this.floatingTexts.push({
        x: this.rival.x,
        y: this.rival.y - 34,
        vy: -60,
        text: `-${hit.damage}`,
        color: hit.damage >= 26 ? '#fde047' : '#ffffff',
        life: 0.68,
        maxLife: 0.68,
        scale: hit.damage >= 26 ? 1.15 : 1,
      });
    }
    this.addShake(5, 0.1);
  }

  private trySlash(): void {
    if (this.config.mode !== 'duel_1v1' || !this.local.alive || this.matchEnded) return;
    if (Date.now() < this.config.startAt) return;
    if (this.local.attackTimer > 0) return;

    const isOvercharged = this.config.localPerk === 'overcharged_blade';
    const weapon = getWeaponById(this.config.localWeaponId);
    const dmg = isOvercharged ? Math.round(DUEL_BASE_DMG * 1.25) : DUEL_BASE_DMG;
    const radius = isOvercharged ? 98 : 82;
    const arc = isOvercharged ? 2.15 : 1.55;

    let angle = this.local.aimAngle;
    if (this.pointerAimAngle !== null && this.joyX === 0 && this.joyY === 0) {
      angle = this.pointerAimAngle;
    } else if (this.rival.alive && this.rival.seen) {
      // Gentle facing toward rival if neutral stick/keyboard
      const { mx, my } = this.getMoveVector();
      if (Math.hypot(mx, my) < 0.08) {
        angle = Math.atan2(this.rival.y - this.local.y, this.rival.x - this.local.x);
      }
    }

    this.local.aimAngle = angle;
    this.local.facing = Math.cos(angle) >= 0 ? 1 : -1;
    this.local.attackTimer = 0.28;
    const step = this.local.comboStep;
    this.local.comboStep = (step + 1) % 3;

    const slash: MpSlashPayload = {
      id: createEventId('sl'),
      matchId: this.config.matchId,
      fromId: this.config.localUserId,
      weaponId: this.config.localWeaponId,
      x: this.local.x,
      y: this.local.y,
      angle,
      arc,
      radius,
      comboStep: step,
      damage: dmg,
      color: isOvercharged ? '#fb923c' : weapon.edgeColor,
      coreColor: isOvercharged ? '#fef08a' : weapon.coreColor,
    };

    this.slashes.push({
      x: slash.x,
      y: slash.y,
      angle: slash.angle,
      radius: slash.radius,
      arc: slash.arc,
      life: 0.19,
      maxLife: 0.19,
      comboStep: slash.comboStep,
      color: slash.color,
      coreColor: slash.coreColor,
    });
    if (this.config.localWeaponId === 'twin_daggers') {
      sound.playDaggerSlash(step);
    } else if (this.config.localWeaponId === 'scatter_blaster') {
      sound.playBlasterShot();
    } else if (this.config.localWeaponId === 'solar_hammer') {
      sound.playHammerSlam();
    } else {
      sound.playSlash(step);
    }
    this.callbacks.onEmitSlash(slash);
  }

  private applyDamageToLocal(
    rawAmount: number,
    srcX: number,
    srcY: number,
    attackerId?: string,
    slashId?: string
  ): void {
    if (!this.local.alive || this.matchEnded) return;
    if (this.local.invulnTimer > 0) return;

    let remaining = rawAmount;
    let shieldAbsorbed = 0;

    if (this.local.shieldHp > 0) {
      shieldAbsorbed = Math.min(this.local.shieldHp, remaining);
      this.local.shieldHp -= shieldAbsorbed;
      remaining -= shieldAbsorbed;
    }

    this.local.shieldRegenDelayTimer = DUEL_CRYO_REGEN_DELAY;
    this.local.hp = Math.max(0, this.local.hp - remaining);
    this.local.invulnTimer = this.config.mode === 'bullet_hell' ? 0.55 : 0.28;
    this.local.hitFlash = 0.2;

    const ang = Math.atan2(this.local.y - srcY, this.local.x - srcX);
    const knockX = Math.cos(ang) * 200;
    const knockY = Math.sin(ang) * 200;
    this.local.vx += knockX * 0.5;
    this.local.vy += knockY * 0.5;

    if (shieldAbsorbed > 0 && remaining <= 0) {
      sound.playShieldBlock();
      this.spawnBurst(this.local.x, this.local.y, '#c084fc', 12, 180);
      this.floatingTexts.push({
        x: this.local.x,
        y: this.local.y - 34,
        vy: -56,
        text: `SHIELD ${shieldAbsorbed}`,
        color: '#e9d5ff',
        life: 0.72,
        maxLife: 0.72,
        scale: 1,
      });
    } else {
      sound.playPlayerHurt();
      this.spawnBurst(this.local.x, this.local.y, '#fb7185', 14, 210);
      this.floatingTexts.push({
        x: this.local.x,
        y: this.local.y - 34,
        vy: -60,
        text: `-${remaining}`,
        color: '#fda4af',
        life: 0.68,
        maxLife: 0.68,
        scale: 1.1,
      });
    }
    this.addShake(7, 0.14);

    if (attackerId) {
      this.callbacks.onEmitHit({
        eventId: slashId ? `hit_${slashId}` : createEventId('hit'),
        matchId: this.config.matchId,
        attackerId,
        targetId: this.config.localUserId,
        damage: remaining,
        shieldAbsorbed,
        remainingHp: this.local.hp,
        remainingShield: this.local.shieldHp,
        knockX,
        knockY,
      });
    }

    if (this.local.hp <= 0) {
      this.local.alive = false;
      this.spawnBurst(this.local.x, this.local.y, '#38bdf8', 26, 260);
      this.emitStateNow();
      this.callbacks.onLocalEliminated(this.local.survivalTime, 0);
    }
  }

  private isBlockedByPillar(x1: number, y1: number, x2: number, y2: number): boolean {
    for (const pil of this.pillars) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const lenSq = dx * dx + dy * dy;
      if (lenSq < 1) continue;
      let t = ((pil.x - x1) * dx + (pil.y - y1) * dy) / lenSq;
      t = Math.max(0, Math.min(1, t));
      const px = x1 + t * dx;
      const py = y1 + t * dy;
      if (Math.hypot(pil.x - px, pil.y - py) < pil.radius - 4) {
        return true;
      }
    }
    return false;
  }

  private addShake(mag: number, duration: number): void {
    if (!this.screenShakeEnabled()) return;
    if (mag > this.shakeMag) {
      this.shakeMag = mag;
      this.shakeTimer = duration;
    }
  }

  private spawnBurst(
    x: number,
    y: number,
    color: string,
    count: number,
    speed: number
  ): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = speed * (0.35 + Math.random() * 0.75);
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 3 + Math.random() * 4,
        color,
        life: 0.25 + Math.random() * 0.28,
        maxLife: 0.53,
      });
    }
  }

  private update(dt: number): void {
    this.elapsedTime += dt;
    if (this.shakeTimer > 0) {
      this.shakeTimer -= dt;
      if (this.shakeTimer <= 0) this.shakeMag = 0;
    }

    const countdownMs = this.config.startAt - Date.now();
    const isActive = countdownMs <= 0 && !this.matchEnded;

    if (isActive) {
      this.matchClock = Math.max(0, (Date.now() - this.config.startAt) / 1000);
      if (this.local.alive) {
        this.local.survivalTime = this.matchClock;
      }
      this.updateLocalPlayer(dt);
      if (this.config.mode === 'bullet_hell') {
        this.updateBulletHellHazards(dt);
      }
    } else if (this.local.alive) {
      // Gently decay timers during countdown
      this.local.animTime += dt * 0.5;
    }

    // Smooth remote rival interpolation
    this.rival.x += (this.rival.targetX - this.rival.x) * Math.min(1, dt * 14);
    this.rival.y += (this.rival.targetY - this.rival.y) * Math.min(1, dt * 14);
    if (this.rival.moving || this.rival.dashing) this.rival.animTime += dt;
    if (this.rival.hitFlash > 0) this.rival.hitFlash = Math.max(0, this.rival.hitFlash - dt);
    if (this.rival.dashing) {
      this.rival.afterimageTimer -= dt;
      if (this.rival.afterimageTimer <= 0) {
        this.rival.afterimageTimer = 0.04;
        this.afterimages.push({
          x: this.rival.x,
          y: this.rival.y,
          facing: this.rival.facing,
          skinId: this.rival.skinId,
          life: 0.22,
          maxLife: 0.22,
          frame: 1,
        });
      }
    }

    this.updateEffects(dt);

    // Emit network state ~18Hz
    this.stateEmitTimer -= dt;
    if (this.stateEmitTimer <= 0) {
      this.stateEmitTimer = 0.055;
      this.emitStateNow();
    }

    // Emit HUD ~20Hz
    this.hudEmitTimer -= dt;
    if (this.hudEmitTimer <= 0) {
      this.hudEmitTimer = 0.05;
      this.emitHud();
    }
  }

  private updateLocalPlayer(dt: number): void {
    const p = this.local;
    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    if (p.hitFlash > 0) p.hitFlash = Math.max(0, p.hitFlash - dt);
    if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    if (p.dashBurstTimer > 0) p.dashBurstTimer = Math.max(0, p.dashBurstTimer - dt);
    if (p.attackTimer > 0) p.attackTimer = Math.max(0, p.attackTimer - dt);

    if (!p.alive) return;

    // Regenerative Cryo Barrier (Fair 1v1)
    if (p.maxShieldHp > 0 && p.shieldHp < p.maxShieldHp) {
      if (p.shieldRegenDelayTimer > 0) {
        p.shieldRegenDelayTimer -= dt;
      } else {
        p.shieldHp = Math.min(p.maxShieldHp, p.shieldHp + DUEL_CRYO_REGEN_RATE * dt);
      }
    }

    if (p.dashTimer > 0) {
      p.dashTimer -= dt;
      p.x += p.dashVx * dt;
      p.y += p.dashVy * dt;
      p.afterimageTimer -= dt;
      if (p.afterimageTimer <= 0) {
        p.afterimageTimer = 0.036;
        this.afterimages.push({
          x: p.x,
          y: p.y,
          facing: p.facing,
          skinId: this.config.localSkinId,
          life: 0.22,
          maxLife: 0.22,
          frame: 1,
        });
      }
    } else {
      const { mx, my } = this.getMoveVector();
      const baseSpeed = this.config.mode === 'duel_1v1' ? DUEL_MOVE_SPEED : BH_MOVE_SPEED;
      const speedMult = p.dashBurstTimer > 0 ? 1.4 : 1;
      const speed = baseSpeed * speedMult;
      p.vx = mx * speed + p.vx * Math.max(0, 1 - dt * 10) * 0.25;
      p.vy = my * speed + p.vy * Math.max(0, 1 - dt * 10) * 0.25;
      p.x += (mx * speed + p.vx * 0.15) * dt;
      p.y += (my * speed + p.vy * 0.15) * dt;
      p.moving = Math.hypot(mx, my) > 0.08;
      if (p.moving) {
        p.animTime += dt;
        p.aimAngle = Math.atan2(my, mx);
        p.facing = mx >= 0 ? 1 : -1;
      }
    }

    // Clamp to arena & pillars
    const pad = 28 + p.radius;
    p.x = Math.max(pad, Math.min(ARENA_W - pad, p.x));
    p.y = Math.max(pad, Math.min(ARENA_H - pad, p.y));
    for (const pil of this.pillars) {
      const dx = p.x - pil.x;
      const dy = p.y - pil.y;
      const dist = Math.hypot(dx, dy);
      const minD = pil.radius + p.radius;
      if (dist < minD && dist > 0.01) {
        const push = minD - dist;
        p.x += (dx / dist) * push;
        p.y += (dy / dist) * push;
      }
    }

    if (this.config.mode === 'duel_1v1' && this.attackHeld && p.attackTimer <= 0) {
      this.trySlash();
    }
  }

  private updateBulletHellHazards(dt: number): void {
    const waveTier = Math.floor(this.matchClock / 10) + 1;
    const speedMult = 1 + (waveTier - 1) * 0.2;

    if (waveTier > this.lastWaveTier) {
      this.lastWaveTier = waveTier;
      this.floatingTexts.push({
        x: ARENA_W / 2,
        y: ARENA_H / 2 - 40,
        vy: -38,
        text: `SPEED UP! WAVE ${waveTier}`,
        color: '#fde047',
        life: 1.4,
        maxLife: 1.4,
        scale: 1.35,
      });
      sound.playOvercharge();
    }

    // Spawn spinning lasers from the center emitter
    this.laserWaveTimer -= dt;
    if (this.laserWaveTimer <= 0) {
      const baseCd = Math.max(2.6, 5.2 - (waveTier - 1) * 0.45);
      this.laserWaveTimer = baseCd;
      const beamCount = Math.min(6, 2 + Math.floor((waveTier + 1) / 2));
      const baseAngle = this.rng() * Math.PI * 2;
      const dir = this.rng() < 0.5 ? 1 : -1;
      const angularSpeed = dir * (0.42 + (waveTier - 1) * 0.14);
      for (let i = 0; i < beamCount; i++) {
        this.lasers.push({
          angle: baseAngle + (i * Math.PI * 2) / beamCount,
          angularSpeed,
          length: 620,
          width: 14,
          state: 'warn',
          timer: 0,
          warnDuration: Math.max(0.55, 0.85 - waveTier * 0.04),
          activeDuration: 2.3 + Math.min(1.1, waveTier * 0.15),
          color: waveTier >= 4 ? '#f43f5e' : '#fbbf24',
        });
      }
    }

    // Spawn spiraling / sweeping energy orb waves
    this.orbWaveTimer -= dt;
    if (this.orbWaveTimer <= 0) {
      const interval = Math.max(0.28, 0.72 - (waveTier - 1) * 0.075);
      this.orbWaveTimer = interval;
      const arms = Math.min(7, 3 + Math.floor(waveTier / 2));
      const speed = (165 + (waveTier - 1) * 32) * (1 + (this.rng() - 0.5) * 0.06);
      this.spiralAngle += 0.34 + (waveTier - 1) * 0.06;

      for (let i = 0; i < arms; i++) {
        const a = this.spiralAngle + (i * Math.PI * 2) / arms;
        this.orbs.push({
          x: ARENA_W / 2 + Math.cos(a) * 26,
          y: ARENA_H / 2 + Math.sin(a) * 26,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          radius: 9,
          color: i % 2 === 0 ? '#f43f5e' : '#a855f7',
          coreColor: '#fff1f2',
          damage: 25,
          life: 6,
          maxLife: 6,
        });
      }

      // Bonus aimed edge shots starting Wave 2
      if (waveTier >= 2 && Math.floor(this.matchClock * 2) % 3 === 0) {
        const side = Math.floor(this.rng() * 4);
        let ox = ARENA_W / 2;
        let oy = 24;
        if (side === 0) {
          ox = 120 + this.rng() * (ARENA_W - 240);
          oy = 26;
        } else if (side === 1) {
          ox = 120 + this.rng() * (ARENA_W - 240);
          oy = ARENA_H - 26;
        } else if (side === 2) {
          ox = 26;
          oy = 90 + this.rng() * (ARENA_H - 180);
        } else {
          ox = ARENA_W - 26;
          oy = 90 + this.rng() * (ARENA_H - 180);
        }
        const a = Math.atan2(ARENA_H / 2 - oy, ARENA_W / 2 - ox) + (this.rng() - 0.5) * 0.6;
        const spd = 220 * speedMult;
        this.orbs.push({
          x: ox,
          y: oy,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          radius: 10,
          color: '#38bdf8',
          coreColor: '#e0f2fe',
          damage: 25,
          life: 5,
          maxLife: 5,
        });
      }
    }

    // Update lasers & check local collision
    const cx = ARENA_W / 2;
    const cy = ARENA_H / 2;
    for (let i = this.lasers.length - 1; i >= 0; i--) {
      const l = this.lasers[i];
      l.timer += dt;
      if (l.state === 'warn') {
        if (l.timer >= l.warnDuration) {
          l.state = 'active';
          l.timer = 0;
        }
      } else {
        l.angle += l.angularSpeed * dt;
        if (this.local.alive && this.local.invulnTimer <= 0) {
          const ex = cx + Math.cos(l.angle) * l.length;
          const ey = cy + Math.sin(l.angle) * l.length;
          const dist = pointToSegmentDist(this.local.x, this.local.y, cx, cy, ex, ey);
          if (dist < this.local.radius + l.width * 0.42) {
            this.applyDamageToLocal(25, cx, cy);
          }
        }
        if (l.timer >= l.activeDuration) {
          this.lasers.splice(i, 1);
        }
      }
    }

    // Update orbs & check local collision
    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const o = this.orbs[i];
      o.x += o.vx * dt;
      o.y += o.vy * dt;
      o.life -= dt;
      if (o.life <= 0 || o.x < -30 || o.x > ARENA_W + 30 || o.y < -30 || o.y > ARENA_H + 30) {
        this.orbs.splice(i, 1);
        continue;
      }
      if (this.local.alive && this.local.invulnTimer <= 0) {
        if (Math.hypot(o.x - this.local.x, o.y - this.local.y) < o.radius + this.local.radius - 3) {
          this.applyDamageToLocal(o.damage, o.x, o.y);
          this.orbs.splice(i, 1);
        }
      }
    }
  }

  private updateEffects(dt: number): void {
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      this.slashes[i].life -= dt;
      if (this.slashes[i].life <= 0) this.slashes.splice(i, 1);
    }
    for (let i = this.afterimages.length - 1; i >= 0; i--) {
      this.afterimages[i].life -= dt;
      if (this.afterimages[i].life <= 0) this.afterimages.splice(i, 1);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.92;
      pt.vy *= 0.92;
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.vy *= 0.93;
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
  }

  private emitStateNow(): void {
    this.callbacks.onEmitState({
      userId: this.config.localUserId,
      username: this.config.localUsername,
      skinId: this.config.localSkinId,
      weaponId: this.config.localWeaponId,
      matchId: this.config.matchId,
      x: Math.round(this.local.x),
      y: Math.round(this.local.y),
      vx: Math.round(this.local.vx),
      vy: Math.round(this.local.vy),
      facing: this.local.facing,
      aimAngle: Number(this.local.aimAngle.toFixed(2)),
      moving: this.local.moving,
      dashing: this.local.dashTimer > 0,
      hp: Math.round(this.local.hp),
      maxHp: this.local.maxHp,
      shieldHp: Math.round(this.local.shieldHp),
      maxShieldHp: this.local.maxShieldHp,
      alive: this.local.alive,
      zone: 1,
      enemiesDefeated: 0,
      survivalTime: Number(this.local.survivalTime.toFixed(2)),
      perk: this.config.localPerk,
      dashBurstActive: this.local.dashBurstTimer > 0,
      ts: Date.now(),
    });
  }

  private emitHud(): void {
    const countdownMs = Math.max(0, this.config.startAt - Date.now());
    const waveTier = Math.floor(this.matchClock / 10) + 1;
    this.callbacks.onHudUpdate({
      mode: this.config.mode,
      hp: Math.ceil(this.local.hp),
      maxHp: this.local.maxHp,
      shieldHp: Math.round(this.local.shieldHp),
      maxShieldHp: this.local.maxShieldHp,
      dashCooldownRatio: Math.max(
        0,
        Math.min(1, 1 - this.local.dashCooldown / this.local.dashCooldownMax)
      ),
      dashReady: this.local.dashCooldown <= 0.01,
      survivalTime: this.local.survivalTime,
      waveTier,
      speedMult: 1 + (waveTier - 1) * 0.2,
      alive: this.local.alive,
      perk: this.config.localPerk,
      rival: {
        username: this.rival.username,
        hp: Math.ceil(this.rival.hp),
        maxHp: this.rival.maxHp,
        shieldHp: Math.round(this.rival.shieldHp),
        maxShieldHp: this.rival.maxShieldHp,
        alive: this.rival.alive,
        survivalTime: this.rival.survivalTime,
        perk: this.rival.perk,
      },
      countdown: countdownMs > 0 ? Math.ceil(countdownMs / 1000) : 0,
    });
  }

  // =============== RENDERING ===============

  private render(): void {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;

    const isDuel = this.config.mode === 'duel_1v1';
    ctx.fillStyle = isDuel ? '#0c0820' : '#080a16';
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    // Starfield backdrop
    for (const s of this.stars) {
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(this.elapsedTime * s.speed + s.phase));
      ctx.globalAlpha = tw * 0.8;
      ctx.fillStyle = s.color;
      ctx.fillRect(Math.floor(s.x * this.viewW), Math.floor(s.y * this.viewH), s.size, s.size);
    }
    ctx.globalAlpha = 1;

    const sx = this.shakeTimer > 0 ? (Math.random() - 0.5) * this.shakeMag * 2 : 0;
    const sy = this.shakeTimer > 0 ? (Math.random() - 0.5) * this.shakeMag * 2 : 0;

    ctx.save();
    ctx.translate(Math.round(this.viewW / 2 + sx), Math.round(this.viewH / 2 + sy));
    ctx.scale(this.renderScale, this.renderScale);
    ctx.translate(-ARENA_W / 2, -ARENA_H / 2);

    this.renderArenaFloor(ctx, isDuel);
    this.renderPillars(ctx);

    if (!isDuel) {
      this.renderCenterEmitter(ctx);
      this.renderLasers(ctx);
    }

    this.renderAfterimages(ctx);

    // Draw both players sorted by Y
    const drawOrder =
      this.local.y <= this.rival.y
        ? (['local', 'rival'] as const)
        : (['rival', 'local'] as const);
    for (const who of drawOrder) {
      if (who === 'local') {
        if (this.local.alive) {
          this.drawRanger(
            ctx,
            this.local.x,
            this.local.y,
            this.local.facing,
            this.local.moving || this.local.dashTimer > 0,
            this.local.animTime,
            this.local.invulnTimer > 0 && this.local.dashTimer <= 0,
            this.local.hitFlash > 0,
            this.config.localSkinId,
            this.config.localWeaponId,
            this.config.localUsername,
            '#22d3ee',
            this.local.shieldHp,
            this.local.attackTimer > 0,
            this.local.comboStep,
            this.local.dashBurstTimer > 0
          );
        }
      } else {
        if (this.rival.alive) {
          this.drawRanger(
            ctx,
            this.rival.x,
            this.rival.y,
            this.rival.facing,
            this.rival.moving || this.rival.dashing,
            this.rival.animTime,
            false,
            this.rival.hitFlash > 0,
            this.rival.skinId,
            this.rival.weaponId,
            this.rival.username,
            '#fb7185',
            this.rival.shieldHp,
            false,
            0,
            this.rival.dashBurstActive
          );
        }
      }
    }

    this.renderOrbs(ctx);
    this.renderSlashes(ctx);
    this.renderParticles(ctx);
    this.renderFloatingTexts(ctx);

    ctx.restore();
  }

  private renderArenaFloor(ctx: CanvasRenderingContext2D, isDuel: boolean): void {
    const biomeId = isDuel ? 'obsidian' : 'infinity';
    const tiles = this.sprites.floors[biomeId];

    ctx.fillStyle = 'rgba(0,0,0,0.46)';
    ctx.fillRect(10, 14, ARENA_W, ARENA_H + 14);

    ctx.fillStyle = isDuel ? '#a855f7' : '#f59e0b';
    ctx.fillRect(-10, -10, ARENA_W + 20, ARENA_H + 20);
    ctx.fillStyle = '#090f1d';
    ctx.fillRect(-5, -5, ARENA_W + 10, ARENA_H + 10);

    for (let r = 0; r < ARENA_ROWS; r++) {
      for (let c = 0; c < ARENA_COLS; c++) {
        const idx = this.floorGrid[r]?.[c] ?? 0;
        ctx.drawImage(tiles[idx], c * TILE_PX, r * TILE_PX, TILE_PX, TILE_PX);
      }
    }

    // Symmetrical center dividing line in 1v1
    ctx.strokeStyle = isDuel ? 'rgba(192,132,252,0.35)' : 'rgba(251,191,36,0.3)';
    ctx.lineWidth = 4;
    if (isDuel) {
      ctx.beginPath();
      ctx.setLineDash([12, 10]);
      ctx.moveTo(ARENA_W / 2, 24);
      ctx.lineTo(ARENA_W / 2, ARENA_H - 24);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.strokeRect(20, 20, ARENA_W - 40, ARENA_H - 40);
  }

  private renderPillars(ctx: CanvasRenderingContext2D): void {
    const sprite = this.sprites.obstacles.obsidian;
    for (const pil of this.pillars) {
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.ellipse(pil.x, pil.y + 18, pil.radius + 4, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      const size = pil.radius * 2.3;
      ctx.drawImage(sprite, pil.x - size / 2, pil.y - size / 2 - 6, size, size);
    }
  }

  private renderCenterEmitter(ctx: CanvasRenderingContext2D): void {
    const cx = ARENA_W / 2;
    const cy = ARENA_H / 2;
    const pulse = 0.7 + 0.3 * Math.sin(this.elapsedTime * 7);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = `rgba(244,63,94,${pulse})`;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff1f2';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private renderLasers(ctx: CanvasRenderingContext2D): void {
    const cx = ARENA_W / 2;
    const cy = ARENA_H / 2;
    for (const l of this.lasers) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(l.angle);
      if (l.state === 'warn') {
        const flash = 0.4 + 0.6 * Math.abs(Math.sin(this.elapsedTime * 22));
        ctx.strokeStyle = `rgba(251,191,36,${flash})`;
        ctx.lineWidth = 3;
        ctx.setLineDash([14, 10]);
        ctx.beginPath();
        ctx.moveTo(26, 0);
        ctx.lineTo(l.length, 0);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        ctx.fillStyle = l.color;
        ctx.globalAlpha = 0.9;
        ctx.fillRect(24, -l.width / 2, l.length, l.width);
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 1;
        ctx.fillRect(24, -l.width / 4, l.length, l.width / 2);
      }
      ctx.restore();
    }
  }

  private renderOrbs(ctx: CanvasRenderingContext2D): void {
    for (const o of this.orbs) {
      ctx.fillStyle = o.color;
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.radius + 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = o.coreColor;
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.radius * 0.52, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawRanger(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    facing: number,
    moving: boolean,
    animTime: number,
    blink: boolean,
    hitFlash: boolean,
    skinId: SkinId,
    weaponId: WeaponId,
    label: string,
    ringColor: string,
    shieldHp: number,
    slashing: boolean,
    comboStep: number,
    dashBurst: boolean
  ): void {
    const skin = getSkinById(skinId);
    const frames = this.sprites.heroBySkin[skinId] ?? this.sprites.heroBySkin.cryo;
    const frameIdx = moving ? Math.floor(animTime * 9) % 2 : 0;
    const sprite = frames[frameIdx];

    if (blink && Math.floor(this.elapsedTime * 18) % 2 === 0) {
      ctx.globalAlpha = 0.52;
    }

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(x, y + 20, 18, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Team/Identity glow ring
    ctx.strokeStyle = dashBurst ? '#67e8f9' : ringColor;
    ctx.lineWidth = dashBurst ? 3.5 : 2.5;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.ellipse(x, y + 19, dashBurst ? 28 : 23, 11, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(facing, 1);

    const w = 54;
    const h = 60;
    const bob = moving ? Math.sin(animTime * 18) * 2.5 : Math.sin(this.elapsedTime * 3.5) * 1.2;
    ctx.drawImage(sprite, -w / 2, -h / 2 - 4 + bob, w, h);

    // Draw equipped pixel-art weapon ONLY in Fair 1v1 Arena (disabled in Bullet Hell Dodge!)
    if (this.config.mode === 'duel_1v1') {
      drawHeldWeapon(ctx, {
        weaponId,
        bladeEdge: skin.bladeEdge,
        bladeCore: skin.bladeCore,
        attacking: slashing,
        comboStep,
        bob,
        time: this.elapsedTime,
      });
    }

    if (hitFlash) {
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.fillRect(-w / 2, -h / 2 - 4, w, h);
    }
    ctx.restore();

    // Cryo Barrier energy shield dome
    if (shieldHp > 0) {
      ctx.save();
      ctx.strokeStyle = '#c084fc';
      ctx.fillStyle = 'rgba(192,132,252,0.16)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y - 2, 31, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Floating nameplate
    ctx.save();
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    const textW = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(2,6,23,0.72)';
    ctx.fillRect(x - textW / 2 - 6, y - 54, textW + 12, 17);
    ctx.fillStyle = ringColor;
    ctx.fillText(label, x, y - 41);
    ctx.restore();

    ctx.globalAlpha = 1;
  }

  private renderAfterimages(ctx: CanvasRenderingContext2D): void {
    for (const a of this.afterimages) {
      const ratio = a.life / a.maxLife;
      const frames = this.sprites.heroBySkin[a.skinId] ?? this.sprites.heroBySkin.cryo;
      ctx.save();
      ctx.globalAlpha = ratio * 0.42;
      ctx.translate(Math.round(a.x), Math.round(a.y));
      ctx.scale(a.facing, 1);
      ctx.drawImage(frames[a.frame % frames.length], -27, -34, 54, 60);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  private renderSlashes(ctx: CanvasRenderingContext2D): void {
    for (const s of this.slashes) {
      const t = 1 - s.life / s.maxLife;
      const alpha = Math.max(0, 1 - t);
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 18 * (1 - t * 0.5);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, s.radius, -s.arc / 2, s.arc / 2);
      ctx.stroke();

      ctx.strokeStyle = s.coreColor;
      ctx.lineWidth = 7 * (1 - t * 0.5);
      ctx.beginPath();
      ctx.arc(0, 0, s.radius, -s.arc / 2 + 0.08, s.arc / 2 - 0.08);
      ctx.stroke();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  private renderParticles(ctx: CanvasRenderingContext2D): void {
    for (const pt of this.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;
  }

  private renderFloatingTexts(ctx: CanvasRenderingContext2D): void {
    ctx.textAlign = 'center';
    for (const ft of this.floatingTexts) {
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = `bold ${Math.round(14 * ft.scale)}px "Press Start 2P", monospace`;
      ctx.fillStyle = '#020617';
      ctx.fillText(ft.text, ft.x + 2, ft.y + 2);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;
  }
}

function pointToSegmentDist(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-6) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}
