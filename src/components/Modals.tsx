import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpFromLine,
  Check,
  Flame,
  Gift,
  Home,
  Play,
  RotateCcw,
  Shield,
  ShoppingBag,
  Skull,
  Sparkles,
  Trash2,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { getSpriteBank } from '../game/sprites';
import {
  getUpgradeCost,
  SKIN_DEFINITIONS,
  UPGRADE_DEFINITIONS,
  WEAPON_DEFINITIONS,
  type SkinDefinition,
} from '../game/storage';
import { drawWeaponPreview } from '../game/weaponSprites';
import type {
  GameMode,
  GameSettings,
  HudSnapshot,
  SaveData,
  SkinId,
  UpgradeKey,
  WeaponId,
} from '../game/types';
import { CryogonIcon } from './CryogonIcon';

function ModalBackdrop({
  children,
  onClose,
  crimson = false,
  wide = false,
}: {
  children: React.ReactNode;
  onClose?: () => void;
  crimson?: boolean;
  wide?: boolean;
}) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-slate-950/78 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      <div
        className={`${
          crimson ? 'pixel-panel-crimson' : 'pixel-panel'
        } relative w-full ${wide ? 'max-w-4xl' : 'max-w-2xl'} max-h-[88dvh] flex flex-col overflow-hidden`}
      >
        {children}
      </div>
    </div>
  );
}

function ModalHeader({
  title,
  subtitle,
  icon,
  rightSlot,
  onClose,
}: {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  rightSlot?: React.ReactNode;
  onClose?: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-sky-400/20 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <div className="shrink-0">{icon}</div>
        <div className="min-w-0">
          <h2 className="font-pixel text-base sm:text-lg text-white tracking-wide truncate">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-sky-200/75 truncate">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {rightSlot}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="pixel-btn min-w-[44px] min-h-[44px] flex items-center justify-center bg-slate-900 border-slate-500/60 text-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
}

// =============== MODE SELECTION POP-UP ===============

export function ModeSelectModal({
  onClose,
  onSelectMode,
  highestZone,
  highestZoneNightmare,
  highestZoneExtraction,
}: {
  onClose: () => void;
  onSelectMode: (mode: GameMode) => void;
  highestZone: number;
  highestZoneNightmare: number;
  highestZoneExtraction: number;
}) {
  return (
    <ModalBackdrop onClose={onClose} wide>
      <ModalHeader
        title="SELECT MODE"
        subtitle="Choose your challenge before deploying"
        icon={<Play className="w-5 h-5 text-cyan-300" />}
        onClose={onClose}
      />

      <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4 modal-scroll">
        {/* Normal Mode */}
        <button
          type="button"
          onClick={() => onSelectMode('normal')}
          className="pixel-btn text-left p-5 bg-sky-950/75 border-cyan-300 flex flex-col justify-between gap-4 min-h-[210px] cursor-pointer group"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <Shield className="w-8 h-8 text-cyan-300" />
              <span className="font-pixel text-[11px] text-cyan-200">1× CRYOGONS</span>
            </div>
            <h3 className="mt-3 font-pixel text-lg text-white">NORMAL MODE</h3>
            <p className="mt-2 text-xs sm:text-sm text-sky-100/85 leading-relaxed">
              Standard tactical difficulty. All collected Cryogons are saved even if you fall.
            </p>
          </div>

          <div className="pt-3 border-t border-cyan-300/25 flex items-center justify-between text-xs font-semibold text-cyan-200">
            <span>Best: {highestZone > 0 ? `Zone ${highestZone}` : '—'}</span>
            <span className="font-pixel text-xs text-white group-hover:translate-x-0.5 transition-transform">
              DEPLOY →
            </span>
          </div>
        </button>

        {/* Nightmare Mode */}
        <button
          type="button"
          onClick={() => onSelectMode('nightmare')}
          className="pixel-btn text-left p-5 bg-rose-950/75 border-rose-400 flex flex-col justify-between gap-4 min-h-[210px] cursor-pointer group"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <Flame className="w-8 h-8 text-rose-400" />
              <span className="font-pixel text-[11px] text-rose-200">2× CRYOGONS</span>
            </div>
            <h3 className="mt-3 font-pixel text-lg text-rose-100">NIGHTMARE</h3>
            <p className="mt-2 text-xs sm:text-sm text-rose-100/85 leading-relaxed">
              Crimson atmosphere and harder enemies. All collected Cryogons are saved even if you fall.
            </p>
          </div>

          <div className="pt-3 border-t border-rose-400/25 flex items-center justify-between text-xs font-semibold text-rose-200">
            <span>
              Best: {highestZoneNightmare > 0 ? `Zone ${highestZoneNightmare}` : '—'}
            </span>
            <span className="font-pixel text-xs text-white group-hover:translate-x-0.5 transition-transform">
              DEPLOY →
            </span>
          </div>
        </button>

        {/* Extraction Mode */}
        <button
          type="button"
          onClick={() => onSelectMode('extraction')}
          className="pixel-btn text-left p-5 bg-amber-950/80 border-amber-400 flex flex-col justify-between gap-4 min-h-[210px] cursor-pointer group"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <ArrowUpFromLine className="w-8 h-8 text-amber-300" />
              <span className="font-pixel text-[11px] text-amber-200">2.5× HIGH RISK</span>
            </div>
            <h3 className="mt-3 font-pixel text-lg text-amber-100">EXTRACTION</h3>
            <p className="mt-2 text-xs sm:text-sm text-amber-100/85 leading-relaxed">
              Mid-hard (+20% enemy stats) with 2.5× Unbanked Cryogons. Extract alive to keep them—die and lose 100%.
            </p>
          </div>

          <div className="pt-3 border-t border-amber-400/25 flex items-center justify-between text-xs font-semibold text-amber-200">
            <span>
              Best: {highestZoneExtraction > 0 ? `Zone ${highestZoneExtraction}` : '—'}
            </span>
            <span className="font-pixel text-xs text-white group-hover:translate-x-0.5 transition-transform">
              DEPLOY →
            </span>
          </div>
        </button>
      </div>
    </ModalBackdrop>
  );
}

// =============== EXTRACTION CHOICE POP-UP ===============

export function ExtractionChoiceModal({
  zone,
  biomeName,
  unbankedCryogons,
  onExtract,
  onPushDeeper,
}: {
  zone: number;
  biomeName: string;
  unbankedCryogons: number;
  onExtract: () => void;
  onPushDeeper: () => void;
}) {
  return (
    <ModalBackdrop>
      <ModalHeader
        title={`ZONE ${zone} CLEARED`}
        subtitle={`${biomeName} · Extraction Window Open`}
        icon={<ArrowUpFromLine className="w-6 h-6 text-amber-300" />}
      />

      <div className="p-5 flex flex-col gap-5">
        <div className="p-4 bg-amber-950/75 border-2 border-amber-400/80 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-amber-200 uppercase tracking-wide">
              Unbanked Cryogons at Risk
            </div>
            <div className="mt-1 text-xs text-amber-100/80">
              Bank 100% now, or push into Zone {zone + 1} for bigger 2.5× drops.
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <CryogonIcon className="w-7 h-7" />
            <span className="font-pixel text-2xl sm:text-3xl text-amber-300 tabular-nums">
              {unbankedCryogons.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={onExtract}
            className="pixel-btn min-h-[68px] px-5 py-3 flex flex-col items-center justify-center bg-emerald-400 border-emerald-100 text-slate-950 cursor-pointer"
          >
            <span className="font-pixel text-sm sm:text-base tracking-wide">
              EXTRACT & CLAIM
            </span>
            <span className="mt-0.5 text-xs font-bold">
              Keep 100% ({unbankedCryogons.toLocaleString()} Cryogons)
            </span>
          </button>

          <button
            type="button"
            onClick={onPushDeeper}
            className="pixel-btn min-h-[68px] px-5 py-3 flex flex-col items-center justify-center bg-amber-500 border-amber-100 text-slate-950 cursor-pointer"
          >
            <span className="font-pixel text-sm sm:text-base tracking-wide">
              PUSH DEEPER
            </span>
            <span className="mt-0.5 text-xs font-bold">
              Risk All · Enter Zone {zone + 1}
            </span>
          </button>
        </div>
      </div>
    </ModalBackdrop>
  );
}

// =============== SKIN PIXEL PREVIEW CANVAS ===============

function SkinPreview({ skin }: { skin: SkinDefinition }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const bank = getSpriteBank();
    const sprite = bank.heroBySkin[skin.id][0];
    ctx.drawImage(sprite, 6, 4, 52, 58);
  }, [skin]);

  return (
    <canvas
      ref={canvasRef}
      width={64}
      height={64}
      className="w-16 h-16 pixel-canvas shrink-0"
    />
  );
}

function WeaponPreview({ weaponId }: { weaponId: WeaponId }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawWeaponPreview(ctx, weaponId, canvas.width, canvas.height);
  }, [weaponId]);

  return (
    <canvas
      ref={canvasRef}
      width={72}
      height={72}
      className="w-16 h-16 pixel-canvas shrink-0"
    />
  );
}

// =============== SHOP MODAL ===============

export function ShopModal({
  save,
  onClose,
  onBuyUpgrade,
  onBuyOrEquipSkin,
  onBuyOrEquipWeapon,
}: {
  save: SaveData;
  onClose: () => void;
  onBuyUpgrade: (key: UpgradeKey) => void;
  onBuyOrEquipSkin: (skinId: SkinId) => void;
  onBuyOrEquipWeapon: (weaponId: WeaponId) => void;
}) {
  const [tab, setTab] = useState<'upgrades' | 'skins' | 'weapons'>('upgrades');

  return (
    <ModalBackdrop onClose={onClose}>
      <ModalHeader
        title="CRYOGON SHOP"
        subtitle="Upgrades, suits, and weapons save automatically"
        icon={<ShoppingBag className="w-5 h-5 text-cyan-300" />}
        rightSlot={
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-950/90 border border-cyan-400/40">
            <CryogonIcon className="w-5 h-5" />
            <span className="font-pixel text-sm text-cyan-300 tabular-nums">
              {save.cryogons.toLocaleString()}
            </span>
          </div>
        }
        onClose={onClose}
      />

      {/* Interactive Tabs */}
      <div className="flex flex-wrap items-center gap-2 px-5 pt-3 pb-2 shrink-0">
        <button
          type="button"
          onClick={() => setTab('upgrades')}
          className={`pixel-btn min-h-[44px] px-4 py-2 text-sm font-semibold cursor-pointer ${
            tab === 'upgrades'
              ? 'bg-cyan-400 border-white text-slate-950'
              : 'bg-slate-900 border-slate-600 text-slate-200'
          }`}
        >
          Upgrades
        </button>
        <button
          type="button"
          onClick={() => setTab('skins')}
          className={`pixel-btn min-h-[44px] px-4 py-2 text-sm font-semibold cursor-pointer ${
            tab === 'skins'
              ? 'bg-fuchsia-400 border-white text-slate-950'
              : 'bg-slate-900 border-slate-600 text-slate-200'
          }`}
        >
          Armor Suits
        </button>
        <button
          type="button"
          onClick={() => setTab('weapons')}
          className={`pixel-btn min-h-[44px] px-4 py-2 text-sm font-semibold cursor-pointer ${
            tab === 'weapons'
              ? 'bg-amber-400 border-white text-slate-950'
              : 'bg-slate-900 border-slate-600 text-slate-200'
          }`}
        >
          Weapons
        </button>
      </div>

      <div className="p-5 pt-2 modal-scroll">
        {tab === 'upgrades' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {UPGRADE_DEFINITIONS.map((def) => {
              const level = save.upgrades[def.key];
              const isMax = level >= def.maxLevel;
              const cost = getUpgradeCost(def, level, save.highestZone);
              const canAfford = save.cryogons >= cost && !isMax;

              return (
                <div
                  key={def.key}
                  className="p-4 bg-slate-900/85 border border-sky-400/30 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-semibold text-base text-white">
                        {def.name}
                      </h3>
                      <span className="font-pixel text-[11px] text-cyan-300 tabular-nums whitespace-nowrap">
                        LV {level}/{def.maxLevel}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-300">
                      {def.description}
                    </p>
                    <div className="mt-2.5 flex items-center gap-1">
                      {Array.from({ length: def.maxLevel }).map((_, idx) => (
                        <div
                          key={idx}
                          className={`h-2 flex-1 ${
                            idx < level ? 'bg-cyan-400' : 'bg-slate-800'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="mt-1.5 text-xs font-semibold text-sky-200 tabular-nums">
                      {def.valueLabel(level)}
                      {!isMax && (
                        <span className="text-emerald-300">
                          {' '}
                          → {def.valueLabel(level + 1)}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onBuyUpgrade(def.key)}
                    className={`pixel-btn w-full min-h-[44px] px-4 py-2 flex items-center justify-center gap-2 text-sm font-bold cursor-pointer ${
                      isMax
                        ? 'bg-emerald-950 border-emerald-500/60 text-emerald-300'
                        : canAfford
                          ? 'bg-cyan-400 border-sky-100 text-slate-950'
                          : 'bg-slate-800 border-slate-600 text-slate-300'
                    }`}
                  >
                    {isMax ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>MAXED</span>
                      </>
                    ) : (
                      <>
                        <CryogonIcon className="w-4 h-4" />
                        <span className="font-pixel text-xs tabular-nums">
                          {cost.toLocaleString()}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        ) : tab === 'skins' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {SKIN_DEFINITIONS.map((skin) => {
              const unlocked = save.unlockedSkins.includes(skin.id);
              const selected = save.selectedSkin === skin.id;
              const canAfford = save.cryogons >= skin.cost;

              return (
                <div
                  key={skin.id}
                  className={`p-4 border flex flex-col justify-between gap-3 ${
                    selected
                      ? 'bg-slate-800/90 border-cyan-300'
                      : 'bg-slate-900/85 border-slate-600/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-slate-950/90 border border-slate-700 p-1">
                      <SkinPreview skin={skin} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-base text-white">
                        {skin.name}
                      </h3>
                      <div
                        className="mt-0.5 text-xs font-semibold"
                        style={{ color: skin.accent }}
                      >
                        {skin.perkLabel}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-300 leading-snug">
                        {skin.description}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!unlocked && !canAfford}
                    onClick={() => onBuyOrEquipSkin(skin.id)}
                    className={`pixel-btn w-full min-h-[44px] px-4 py-2 flex items-center justify-center gap-2 text-sm font-bold cursor-pointer ${
                      selected
                        ? 'bg-emerald-500 border-emerald-200 text-slate-950'
                        : unlocked
                          ? 'bg-sky-500 border-sky-200 text-slate-950'
                          : canAfford
                            ? 'bg-fuchsia-400 border-white text-slate-950'
                            : 'bg-slate-800 border-slate-600 text-slate-300'
                    }`}
                  >
                    {selected ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Equipped</span>
                      </>
                    ) : unlocked ? (
                      <span>Equip</span>
                    ) : (
                      <>
                        <CryogonIcon className="w-4 h-4" />
                        <span className="font-pixel text-xs tabular-nums">
                          {skin.cost.toLocaleString()}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {WEAPON_DEFINITIONS.map((weapon) => {
              const unlocked = save.unlockedWeapons.includes(weapon.id);
              const selected = save.selectedWeapon === weapon.id;
              const canAfford = save.cryogons >= weapon.cost;

              return (
                <div
                  key={weapon.id}
                  className={`p-4 border flex flex-col justify-between gap-3 ${
                    selected
                      ? 'bg-slate-800/90 border-amber-300'
                      : 'bg-slate-900/85 border-slate-600/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-slate-950/90 border border-slate-700 p-1">
                      <WeaponPreview weaponId={weapon.id} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-base text-white">
                        {weapon.name}
                      </h3>
                      <div
                        className="mt-0.5 text-[11px] font-pixel tracking-wide"
                        style={{ color: weapon.accent }}
                      >
                        {weapon.tag}
                      </div>
                      <p className="mt-1 text-xs text-slate-300 leading-snug">
                        {weapon.description}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!unlocked && !canAfford}
                    onClick={() => onBuyOrEquipWeapon(weapon.id)}
                    className={`pixel-btn w-full min-h-[44px] px-4 py-2 flex items-center justify-center gap-2 text-sm font-bold cursor-pointer ${
                      selected
                        ? 'bg-emerald-500 border-emerald-200 text-slate-950'
                        : unlocked
                          ? 'bg-sky-500 border-sky-200 text-slate-950'
                          : canAfford
                            ? 'bg-amber-400 border-white text-slate-950'
                            : 'bg-slate-800 border-slate-600 text-slate-300'
                    }`}
                  >
                    {selected ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Equipped</span>
                      </>
                    ) : unlocked ? (
                      <span>Equip</span>
                    ) : (
                      <>
                        <CryogonIcon className="w-4 h-4" />
                        <span className="font-pixel text-xs tabular-nums">
                          {weapon.cost.toLocaleString()}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ModalBackdrop>
  );
}

// =============== CODES MODAL ===============

export function CodesModal({
  onClose,
  onRedeemCode,
  redeemedCount,
}: {
  onClose: () => void;
  onRedeemCode: (code: string) => { ok: boolean; message: string };
  redeemedCount: number;
}) {
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const res = onRedeemCode(input);
    setFeedback(res);
    if (res.ok) setInput('');
  };

  return (
    <ModalBackdrop onClose={onClose}>
      <ModalHeader
        title="REDEEM CODES"
        subtitle="Enter a reward code to claim bonus Cryogons"
        icon={<Gift className="w-5 h-5 text-purple-300" />}
        onClose={onClose}
      />

      <div className="p-5 flex flex-col gap-4 modal-scroll">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value.toUpperCase())}
            placeholder="ENTER CODE"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            className="flex-1 min-h-[52px] px-4 bg-slate-950 border-2 border-purple-400/50 text-white font-pixel text-sm tracking-widest placeholder:text-slate-500 focus:outline-none focus:border-cyan-300"
          />
          <button
            type="submit"
            className="pixel-btn min-h-[52px] px-7 bg-purple-400 border-purple-100 text-slate-950 font-pixel text-sm tracking-wider cursor-pointer whitespace-nowrap"
          >
            Redeem
          </button>
        </form>

        {feedback && (
          <div
            className={`px-4 py-3 border text-sm font-semibold flex items-center gap-2 ${
              feedback.ok
                ? 'bg-emerald-950/80 border-emerald-400 text-emerald-200'
                : 'bg-rose-950/80 border-rose-400 text-rose-200'
            }`}
          >
            {feedback.ok ? (
              <Sparkles className="w-4 h-4 shrink-0" />
            ) : (
              <X className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        <div className="pt-2 border-t border-slate-700/70 text-xs text-slate-300 space-y-1.5">
          <div className="font-semibold text-sky-200">
            Active starter codes ({redeemedCount} redeemed):
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 font-pixel text-[11px] text-purple-200">
            <span>ZONEINFINITY</span>
            <span>CRYO100</span>
            <span>FROSTBLADE</span>
            <span>AURORA</span>
          </div>
        </div>
      </div>
    </ModalBackdrop>
  );
}

// =============== SETTINGS MODAL ===============

export function SettingsModal({
  settings,
  onClose,
  onUpdateSettings,
  onResetSave,
}: {
  settings: GameSettings;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onResetSave: () => void;
}) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <ModalBackdrop onClose={onClose}>
      <ModalHeader
        title="SETTINGS"
        subtitle="Customize iPad touch controls and audio"
        icon={
          settings.sfxEnabled ? (
            <Volume2 className="w-5 h-5 text-cyan-300" />
          ) : (
            <VolumeX className="w-5 h-5 text-slate-400" />
          )
        }
        onClose={onClose}
      />

      <div className="p-5 space-y-4 modal-scroll">
        <SettingToggle
          label="Sound Effects"
          description="Synthesized retro combat and Cryogon pickup SFX."
          checked={settings.sfxEnabled}
          onToggle={() => onUpdateSettings({ sfxEnabled: !settings.sfxEnabled })}
        />
        <SettingToggle
          label="Screen Shake"
          description="Punchy impact shake on critical hits and defeats."
          checked={settings.screenShake}
          onToggle={() => onUpdateSettings({ screenShake: !settings.screenShake })}
        />
        <SettingToggle
          label="Floating Damage Numbers"
          description="Display hit and critical numbers above enemies."
          checked={settings.damageNumbers}
          onToggle={() =>
            onUpdateSettings({ damageNumbers: !settings.damageNumbers })
          }
        />
        <SettingToggle
          label="Swap Joystick & Buttons"
          description="Place movement joystick on the bottom-right side."
          checked={settings.swapControls}
          onToggle={() =>
            onUpdateSettings({ swapControls: !settings.swapControls })
          }
        />

        {/* Button Size */}
        <div className="flex items-center justify-between gap-4 py-2 border-t border-slate-700/60">
          <div>
            <div className="font-semibold text-sm text-white">Touch Control Size</div>
            <div className="text-xs text-slate-400">
              Larger buttons for relaxed iPad grip.
            </div>
          </div>
          <div className="flex items-center gap-2">
            {(['normal', 'large'] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => onUpdateSettings({ controlScale: sz })}
                className={`pixel-btn min-h-[44px] px-4 py-1.5 text-xs font-semibold capitalize cursor-pointer ${
                  settings.controlScale === sz
                    ? 'bg-cyan-400 border-white text-slate-950'
                    : 'bg-slate-900 border-slate-600 text-slate-200'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>

        {/* Opacity Slider */}
        <div className="py-2 border-t border-slate-700/60">
          <div className="flex items-center justify-between text-sm font-semibold text-white mb-2">
            <span>Touch Control Opacity</span>
            <span className="font-pixel text-xs text-cyan-300 tabular-nums">
              {Math.round(settings.joystickOpacity * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0.4}
            max={1}
            step={0.05}
            value={settings.joystickOpacity}
            onChange={(e) =>
              onUpdateSettings({ joystickOpacity: parseFloat(e.target.value) })
            }
            className="w-full h-3 accent-cyan-400 cursor-pointer"
          />
        </div>

        {/* Reset Save Data */}
        <div className="pt-3 border-t border-rose-500/30 flex items-center justify-between gap-4">
          <div>
            <div className="font-semibold text-sm text-rose-200">Reset Saved Data</div>
            <div className="text-xs text-slate-400">
              Clears Cryogons, upgrades, skins, and Highest Zone.
            </div>
          </div>
          {confirmReset ? (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="pixel-btn min-h-[44px] px-3 bg-slate-800 border-slate-500 text-slate-200 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetSave();
                  setConfirmReset(false);
                }}
                className="pixel-btn min-h-[44px] px-3 bg-rose-500 border-rose-200 text-white text-xs font-semibold cursor-pointer"
              >
                Confirm
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="pixel-btn min-h-[44px] px-4 flex items-center gap-2 bg-rose-950 border-rose-500/60 text-rose-200 text-xs font-semibold cursor-pointer shrink-0"
            >
              <Trash2 className="w-4 h-4" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </ModalBackdrop>
  );
}

function SettingToggle({
  label,
  description,
  checked,
  onToggle,
}: {
  label: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <div className="font-semibold text-sm text-white">{label}</div>
        <div className="text-xs text-slate-400">{description}</div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className={`pixel-btn min-w-[78px] min-h-[44px] px-3 text-xs font-pixel cursor-pointer shrink-0 ${
          checked
            ? 'bg-cyan-400 border-white text-slate-950'
            : 'bg-slate-900 border-slate-600 text-slate-400'
        }`}
      >
        {checked ? 'ON' : 'OFF'}
      </button>
    </div>
  );
}

// =============== PAUSE MODAL ===============

export function PauseModal({
  zone,
  biomeName,
  mode,
  unbankedCryogons,
  sfxEnabled,
  onResume,
  onRestart,
  onToggleSfx,
  onHome,
}: {
  zone: number;
  biomeName: string;
  mode: GameMode;
  unbankedCryogons: number;
  sfxEnabled: boolean;
  onResume: () => void;
  onRestart: () => void;
  onToggleSfx: () => void;
  onHome: () => void;
}) {
  const isExtraction = mode === 'extraction';

  return (
    <ModalBackdrop onClose={onResume}>
      <ModalHeader
        title="PAUSED"
        subtitle={`Zone ${zone} · ${biomeName}`}
        icon={<Play className="w-5 h-5 text-cyan-300" />}
        onClose={onResume}
      />

      <div className="p-5 flex flex-col gap-3">
        <button
          type="button"
          onClick={onResume}
          className="pixel-btn min-h-[54px] w-full flex items-center justify-center gap-2 bg-cyan-400 border-sky-100 text-slate-950 font-pixel text-base cursor-pointer"
        >
          <Play className="w-5 h-5 fill-slate-950" />
          <span>Resume</span>
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={onRestart}
            className="pixel-btn min-h-[50px] flex items-center justify-center gap-2 bg-slate-900 border-sky-400/50 text-sky-100 text-sm font-semibold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restart</span>
          </button>

          <button
            type="button"
            onClick={onToggleSfx}
            className="pixel-btn min-h-[50px] flex items-center justify-center gap-2 bg-slate-900 border-slate-500/50 text-slate-100 text-sm font-semibold cursor-pointer"
          >
            {sfxEnabled ? (
              <Volume2 className="w-4 h-4 text-cyan-300" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-400" />
            )}
            <span>{sfxEnabled ? 'Sound On' : 'Muted'}</span>
          </button>

          <button
            type="button"
            onClick={onHome}
            className="pixel-btn min-h-[50px] flex items-center justify-center gap-2 bg-slate-900 border-rose-400/50 text-rose-100 text-sm font-semibold cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Home</span>
          </button>
        </div>
        <p
          className={`text-center text-xs pt-1 ${
            isExtraction ? 'text-amber-300 font-semibold' : 'text-slate-400'
          }`}
        >
          {isExtraction
            ? `Hold the top-right Extract button for 1.5s or clear the Zone to bank your ${unbankedCryogons.toLocaleString()} Unbanked Cryogons.`
            : 'All earned Cryogons are already saved to this device.'}
        </p>
      </div>
    </ModalBackdrop>
  );
}

// =============== GAME OVER SUMMARY MODAL ===============

export function GameOverModal({
  hud,
  onPlayAgain,
  onOpenShop,
  onHome,
}: {
  hud: HudSnapshot;
  onPlayAgain: () => void;
  onOpenShop: () => void;
  onHome: () => void;
}) {
  const isNightmare = hud.mode === 'nightmare';
  const isExtraction = hud.mode === 'extraction';

  return (
    <ModalBackdrop crimson={isNightmare || isExtraction}>
      <ModalHeader
        title={isExtraction ? 'EXTRACTION FAILED' : 'RUN COMPLETE'}
        subtitle={
          isExtraction
            ? 'Extraction 2.5× · Unbanked Cryogons Lost'
            : `${isNightmare ? 'Nightmare 2×' : 'Normal 1×'} · Progress Saved Automatically`
        }
        icon={<Skull className="w-6 h-6 text-rose-400" />}
      />

      <div className="p-5 flex flex-col gap-5 modal-scroll">
        {hud.newRecord && (
          <div className="px-4 py-2.5 bg-amber-950/80 border border-amber-300 flex items-center justify-center gap-2 text-amber-200 font-pixel text-xs sm:text-sm">
            <Trophy className="w-4 h-4 text-amber-300" />
            <span>NEW HIGHEST ZONE RECORD</span>
          </div>
        )}

        {/* Summary Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="p-3.5 bg-slate-950/80 border border-slate-700/80">
            <div className="text-xs font-semibold text-slate-400">Zone Reached</div>
            <div className="mt-1 font-pixel text-2xl text-white tabular-nums">
              {hud.zone}
            </div>
            <div className="text-xs text-sky-200/80 truncate">{hud.biomeName}</div>
          </div>

          <div className="p-3.5 bg-slate-950/80 border border-slate-700/80">
            <div className="text-xs font-semibold text-slate-400">
              {isExtraction ? 'Unbanked Lost' : 'Cryogons Earned'}
            </div>
            <div
              className={`mt-1 flex items-center gap-1.5 font-pixel text-2xl tabular-nums ${
                isExtraction ? 'text-rose-400' : 'text-cyan-300'
              }`}
            >
              <CryogonIcon className="w-5 h-5 shrink-0" />
              <span>
                {isExtraction
                  ? `-${hud.unbankedCryogons.toLocaleString()}`
                  : hud.cryogonsRun.toLocaleString()}
              </span>
            </div>
            <div className="text-[11px] text-slate-400 tabular-nums">
              {isExtraction
                ? '0 banked from this run'
                : `${hud.cryogonsDropsRun} drops · ${hud.cryogonsBonusRun} bonus`}
            </div>
          </div>

          <div className="p-3.5 bg-slate-950/80 border border-slate-700/80 col-span-2 sm:col-span-1">
            <div className="text-xs font-semibold text-slate-400">Enemies Defeated</div>
            <div className="mt-1 font-pixel text-2xl text-amber-300 tabular-nums">
              {hud.enemiesDefeatedRun.toLocaleString()}
            </div>
            <div className="text-xs text-slate-400 tabular-nums">
              Safe Bank: {hud.cryogonsTotal.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onPlayAgain}
            className={`pixel-btn flex-1 min-h-[54px] flex items-center justify-center gap-2 font-pixel text-sm sm:text-base cursor-pointer ${
              isNightmare
                ? 'bg-rose-400 border-rose-100 text-slate-950'
                : isExtraction
                  ? 'bg-amber-400 border-amber-100 text-slate-950'
                  : 'bg-cyan-400 border-sky-100 text-slate-950'
            }`}
          >
            <RotateCcw className="w-5 h-5" />
            <span>Play Again</span>
          </button>

          <button
            type="button"
            onClick={onOpenShop}
            className="pixel-btn min-h-[54px] px-6 flex items-center justify-center gap-2 bg-slate-900 border-cyan-400/55 text-cyan-200 font-semibold text-sm cursor-pointer"
          >
            <ShoppingBag className="w-5 h-5" />
            <span>Shop</span>
          </button>

          <button
            type="button"
            onClick={onHome}
            className="pixel-btn min-h-[54px] px-6 flex items-center justify-center gap-2 bg-slate-900 border-slate-500/60 text-slate-100 font-semibold text-sm cursor-pointer"
          >
            <Home className="w-5 h-5" />
            <span>Home</span>
          </button>
        </div>
      </div>
    </ModalBackdrop>
  );
}
