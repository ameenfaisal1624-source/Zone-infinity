import { Crosshair, Heart, Home, Shield, Swords, Timer } from 'lucide-react';
import { getDuelPerkDef } from '../game/multiplayer';
import type { MpArenaHudSnapshot } from '../game/types';

// Live rival Zone & HP tracker shown at top during Zone Rush
export function ZoneRushRivalBar({
  localName,
  localZone,
  localHp,
  localMaxHp,
  localAlive,
  rivalName,
  rivalZone,
  rivalHp,
  rivalMaxHp,
  rivalAlive,
}: {
  localName: string;
  localZone: number;
  localHp: number;
  localMaxHp: number;
  localAlive: boolean;
  rivalName: string;
  rivalZone: number;
  rivalHp: number;
  rivalMaxHp: number;
  rivalAlive: boolean;
}) {
  const localPct = Math.max(0, Math.min(100, (localHp / Math.max(1, localMaxHp)) * 100));
  const rivalPct = Math.max(0, Math.min(100, (rivalHp / Math.max(1, rivalMaxHp)) * 100));

  return (
    <div className="fixed inset-x-0 top-[76px] sm:top-[84px] z-20 flex justify-center px-3 pointer-events-none">
      <div className="w-full max-w-2xl px-3.5 py-2 bg-slate-950/90 border-2 border-cyan-400/50 shadow-xl grid grid-cols-2 gap-3 sm:gap-5 items-center">
        {/* Local */}
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
            <span className="truncate text-cyan-200">{localName} (You)</span>
            <span className="font-pixel text-[10px] text-white whitespace-nowrap">
              {localAlive ? `Z${localZone}` : `OUT · Z${localZone}`}
            </span>
          </div>
          <div className="mt-1 h-2 bg-slate-900 border border-slate-700 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-sky-300 transition-all duration-150"
              style={{ width: `${localPct}%` }}
            />
          </div>
        </div>

        {/* Rival */}
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
            <span className="truncate text-rose-200">{rivalName}</span>
            <span className="font-pixel text-[10px] text-white whitespace-nowrap">
              {rivalAlive ? `Z${rivalZone}` : `OUT · Z${rivalZone}`}
            </span>
          </div>
          <div className="mt-1 h-2 bg-slate-900 border border-slate-700 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-rose-600 to-rose-400 transition-all duration-150"
              style={{ width: `${rivalPct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// Top HUD for shared-arena Bullet Hell Dodge & Fair 1v1 Arena
export function MpArenaHudOverlay({
  hud,
  localName,
  onLeave,
}: {
  hud: MpArenaHudSnapshot;
  localName: string;
  onLeave: () => void;
}) {
  const isDuel = hud.mode === 'duel_1v1';
  const localPct = Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100));
  const localShieldPct =
    hud.maxShieldHp > 0
      ? Math.max(0, Math.min(100, (hud.shieldHp / hud.maxShieldHp) * 100))
      : 0;
  const rival = hud.rival;
  const rivalPct = rival
    ? Math.max(0, Math.min(100, (rival.hp / Math.max(1, rival.maxHp)) * 100))
    : 100;
  const rivalShieldPct =
    rival && rival.maxShieldHp > 0
      ? Math.max(0, Math.min(100, (rival.shieldHp / rival.maxShieldHp) * 100))
      : 0;

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-20 pointer-events-none safe-top safe-left safe-right">
        <div className="flex items-start justify-between gap-2 sm:gap-4 px-2 pt-1.5">
          {/* Left: Local Player HP + Shield + Perk */}
          <div className="pixel-panel px-3 py-2 min-w-[150px] sm:min-w-[230px] flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2 text-xs font-bold">
              <span className="truncate text-cyan-200">{localName}</span>
              <span className="font-pixel text-[10px] text-white tabular-nums whitespace-nowrap flex items-center gap-1">
                <Heart className="w-3 h-3 text-cyan-300 fill-cyan-300" />
                {hud.hp}/{hud.maxHp}
              </span>
            </div>
            <div className="h-3 bg-slate-950 border border-slate-700 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-sky-300 transition-all duration-100"
                style={{ width: `${localPct}%` }}
              />
            </div>
            {hud.maxShieldHp > 0 && (
              <div className="h-1.5 bg-slate-950 border border-purple-500/50 overflow-hidden">
                <div
                  className="h-full bg-purple-400 transition-all duration-100"
                  style={{ width: `${localShieldPct}%` }}
                />
              </div>
            )}
            {isDuel && hud.perk && (
              <div className="flex items-center gap-1 text-[10px] font-semibold text-cyan-200/90">
                <Shield className="w-3 h-3 shrink-0" />
                <span className="truncate">{getDuelPerkDef(hud.perk).title}</span>
              </div>
            )}
          </div>

          {/* Center: Mode Info & Wave / Timer */}
          <div className="pixel-panel px-4 py-1.5 flex flex-col items-center min-w-[130px] sm:min-w-[190px]">
            <div className="flex items-center gap-1.5 font-pixel text-[11px] sm:text-xs text-white whitespace-nowrap">
              {isDuel ? (
                <>
                  <Swords className="w-3.5 h-3.5 text-fuchsia-300" />
                  <span>FAIR 1V1</span>
                </>
              ) : (
                <>
                  <Crosshair className="w-3.5 h-3.5 text-amber-300" />
                  <span>WAVE {hud.waveTier}</span>
                </>
              )}
            </div>
            <div className="mt-0.5 flex items-center gap-2 text-[11px] font-semibold text-sky-200 tabular-nums whitespace-nowrap">
              <Timer className="w-3 h-3" />
              <span>{hud.survivalTime.toFixed(1)}s</span>
              {!isDuel && (
                <span className="text-amber-300 font-pixel text-[9px]">
                  {hud.speedMult.toFixed(1)}× SPD
                </span>
              )}
            </div>
            {!isDuel && (
              <div className="text-[9px] font-pixel text-rose-300 tracking-wide">
                DASH ONLY · NO WEAPONS
              </div>
            )}
          </div>

          {/* Right: Rival HP + Leave Button */}
          <div className="flex items-start gap-2 pointer-events-auto">
            {rival && (
              <div className="pixel-panel-crimson px-3 py-2 min-w-[130px] sm:min-w-[210px] flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span className="truncate text-rose-200">{rival.username}</span>
                  <span className="font-pixel text-[10px] text-white tabular-nums whitespace-nowrap">
                    {rival.alive ? `${rival.hp}/${rival.maxHp}` : 'KO'}
                  </span>
                </div>
                <div className="h-3 bg-slate-950 border border-slate-700 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-rose-600 to-rose-400 transition-all duration-100"
                    style={{ width: `${rivalPct}%` }}
                  />
                </div>
                {rival.maxShieldHp > 0 && (
                  <div className="h-1.5 bg-slate-950 border border-purple-500/50 overflow-hidden">
                    <div
                      className="h-full bg-purple-400 transition-all duration-100"
                      style={{ width: `${rivalShieldPct}%` }}
                    />
                  </div>
                )}
                {isDuel && rival.perk && (
                  <div className="text-[10px] font-semibold text-rose-200/90 truncate text-right">
                    {getDuelPerkDef(rival.perk).title}
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={onLeave}
              aria-label="Leave Match"
              className="pixel-btn min-w-[46px] min-h-[46px] flex items-center justify-center bg-slate-900/92 border-slate-400/55 text-slate-100 cursor-pointer"
            >
              <Home className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Countdown Banner (5s in Fair 1v1, 3s in Bullet Hell) */}
      {hud.countdown > 0 && (
        <div className="fixed inset-0 z-30 flex items-center justify-center pointer-events-none">
          <div className="pixel-panel px-10 py-6 text-center animate-banner-pop bg-slate-950/88 border-cyan-300">
            <div className="text-xs font-pixel text-sky-200 tracking-widest">
              {isDuel ? 'FAIR 1V1 BEGINS IN' : 'DODGE ARENA BEGINS IN'}
            </div>
            <div className="mt-2 font-pixel text-6xl text-cyan-300 tabular-nums">
              {hud.countdown}
            </div>
          </div>
        </div>
      )}

      {/* Eliminated / Waiting banner if local player fell first */}
      {!hud.alive && (
        <div className="fixed inset-x-0 top-24 z-30 flex justify-center px-4 pointer-events-none">
          <div className="px-5 py-2.5 bg-rose-950/92 border-2 border-rose-400 font-pixel text-xs text-rose-100 shadow-xl">
            ELIMINATED — FINALIZING MATCH...
          </div>
        </div>
      )}
    </>
  );
}
