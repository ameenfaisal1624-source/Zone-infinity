import { ArrowUpFromLine, Heart, Home, Pause } from 'lucide-react';
import type { HudSnapshot } from '../game/types';
import { CryogonIcon } from './CryogonIcon';

interface HudProps {
  hud: HudSnapshot;
  onPause: () => void;
  onHome: () => void;
  onExtractHoldChange: (held: boolean) => void;
}

const BANNER_COLORS = {
  cyan: 'border-cyan-300 text-cyan-200 bg-slate-950/88',
  purple: 'border-purple-400 text-purple-200 bg-purple-950/88',
  amber: 'border-amber-400 text-amber-200 bg-orange-950/90',
  magenta: 'border-fuchsia-400 text-fuchsia-200 bg-indigo-950/90',
  crimson: 'border-rose-400 text-rose-200 bg-rose-950/90',
};

export function Hud({ hud, onPause, onHome, onExtractHoldChange }: HudProps) {
  const hpPct = Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100));
  const waveProgressPct =
    hud.enemiesTotal > 0
      ? Math.max(
          0,
          Math.min(100, ((hud.enemiesTotal - hud.enemiesRemaining) / hud.enemiesTotal) * 100)
        )
      : 100;
  const isNightmare = hud.mode === 'nightmare';
  const isExtraction = hud.mode === 'extraction';
  const extractRingCircumference = 2 * Math.PI * 21;

  return (
    <div className="fixed inset-x-0 top-0 z-20 pointer-events-none safe-top safe-left safe-right">
      <div className="flex items-start justify-between gap-2 sm:gap-4 px-2 pt-1">
        {/* Left: HP Bar, Combo & Overcharge */}
        <div className="flex flex-col gap-1.5 min-w-[155px] sm:min-w-[205px]">
          <div
            className={`${
              isNightmare ? 'pixel-panel-crimson' : 'pixel-panel'
            } px-3 py-2 flex flex-col gap-1`}
          >
            <div className="flex items-center justify-between gap-2 text-xs font-bold tabular-nums">
              <span className="flex items-center gap-1.5 text-slate-100">
                <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400 shrink-0" />
                <span>HP</span>
              </span>
              <span className="font-pixel text-[11px] text-white">
                {hud.hp}/{hud.maxHp}
              </span>
            </div>
            <div className="h-3 w-full bg-slate-950 border border-slate-700 overflow-hidden">
              <div
                className={`h-full transition-all duration-100 ${
                  hpPct > 50
                    ? 'bg-gradient-to-r from-cyan-500 to-sky-300'
                    : hpPct > 25
                      ? 'bg-gradient-to-r from-amber-500 to-yellow-300'
                      : 'bg-gradient-to-r from-rose-600 to-rose-400'
                }`}
                style={{ width: `${hpPct}%` }}
              />
            </div>
          </div>

          {hud.comboCount >= 3 && (
            <div className="px-1 font-pixel text-[11px] text-amber-300 drop-shadow-[0_2px_0_rgba(0,0,0,0.9)] tabular-nums">
              {hud.comboCount} HIT COMBO
            </div>
          )}

          {hud.overchargeTimer > 0 && (
            <div className="px-2.5 py-1 bg-amber-950/90 border border-amber-300 font-pixel text-[10px] text-amber-200 tabular-nums self-start shadow-md whitespace-nowrap">
              OVERCHARGE · {hud.overchargeTimer.toFixed(1)}S
            </div>
          )}
        </div>

        {/* Center: Zone Tracker + Biome + Mode Badges */}
        <div className="flex flex-col items-center gap-1 max-w-[340px] flex-1">
          <div
            className={`${
              isNightmare ? 'pixel-panel-crimson' : 'pixel-panel'
            } px-4 py-1.5 flex flex-col items-center w-full max-w-[270px]`}
          >
            <div className="flex items-center gap-2 whitespace-nowrap">
              <span className="font-pixel text-sm sm:text-base text-white tabular-nums">
                ZONE {hud.zone}
              </span>
              <span className="text-slate-500" aria-hidden="true">
                ·
              </span>
              <span
                className={`text-xs sm:text-sm font-semibold truncate ${
                  isNightmare
                    ? 'text-rose-200'
                    : isExtraction
                      ? 'text-amber-200'
                      : 'text-sky-200'
                }`}
              >
                {hud.biomeName}
              </span>
            </div>

            <div className="mt-1 flex items-center gap-2 w-full">
              <span className="font-pixel text-[9px] sm:text-[10px] text-amber-200 tabular-nums whitespace-nowrap">
                W{hud.wave}/{hud.totalWaves}
              </span>
              <div className="h-2 flex-1 bg-slate-950 border border-slate-700/80 overflow-hidden">
                <div
                  className={`h-full transition-all duration-150 ${
                    isNightmare
                      ? 'bg-rose-400'
                      : isExtraction
                        ? 'bg-amber-400'
                        : hud.isInfinite
                          ? 'bg-fuchsia-400'
                          : 'bg-cyan-400'
                  }`}
                  style={{ width: `${waveProgressPct}%` }}
                />
              </div>
              <span className="font-pixel text-[10px] text-slate-200 tabular-nums whitespace-nowrap">
                {hud.enemiesRemaining} LEFT
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-center">
            {hud.isInfinite && (
              <div className="px-2.5 py-0.5 bg-indigo-950/92 border border-fuchsia-400 font-pixel text-[10px] tracking-wide text-fuchsia-200 shadow-md whitespace-nowrap">
                ZONE 10+: INFINITE MODE
              </div>
            )}
            {isNightmare && (
              <div className="px-2.5 py-0.5 bg-rose-950/92 border border-rose-400 font-pixel text-[10px] tracking-wide text-rose-200 shadow-md whitespace-nowrap">
                NIGHTMARE 2×
              </div>
            )}
            {isExtraction && (
              <div className="px-2.5 py-0.5 bg-amber-950/92 border border-amber-400 font-pixel text-[10px] tracking-wide text-amber-200 shadow-md whitespace-nowrap">
                EXTRACTION 2.5×
              </div>
            )}
            {hud.eliteActive && (
              <div className="px-2.5 py-0.5 bg-amber-950/92 border border-amber-400 font-pixel text-[10px] tracking-wide text-amber-200 shadow-md whitespace-nowrap">
                ELITE
              </div>
            )}
          </div>
        </div>

        {/* Right: Cryogons (Unbanked in Extraction!) + Extract Hold + Pause / Home */}
        <div className="flex items-start gap-2 pointer-events-auto">
          <div
            className={`${
              isNightmare
                ? 'pixel-panel-crimson'
                : isExtraction
                  ? 'bg-amber-950/90 border-2 border-amber-400/80 shadow-lg'
                  : 'pixel-panel'
            } px-3 py-2 flex items-center gap-2`}
          >
            <CryogonIcon className="w-5 h-5 shrink-0" />
            <div className="leading-none text-right">
              {isExtraction ? (
                <>
                  <div className="font-pixel text-xs sm:text-sm text-amber-300 tabular-nums">
                    {hud.unbankedCryogons.toLocaleString()}
                  </div>
                  <div className="mt-0.5 text-[10px] font-semibold text-amber-200/85 uppercase tracking-wide whitespace-nowrap">
                    Unbanked
                  </div>
                </>
              ) : (
                <>
                  <div className="font-pixel text-xs sm:text-sm text-cyan-300 tabular-nums">
                    {hud.cryogonsTotal.toLocaleString()}
                  </div>
                  <div className="mt-0.5 text-[10px] font-semibold text-sky-200/80 tabular-nums">
                    +{hud.cryogonsRun.toLocaleString()} run
                  </div>
                </>
              )}
            </div>
          </div>

          {isExtraction && hud.screen === 'PLAYING' && (
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                onExtractHoldChange(true);
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
                onExtractHoldChange(false);
              }}
              onPointerCancel={(e) => {
                e.stopPropagation();
                onExtractHoldChange(false);
              }}
              onLostPointerCapture={() => onExtractHoldChange(false)}
              aria-label="Hold 1.5s to Extract"
              className={`relative min-w-[54px] min-h-[48px] px-2.5 flex items-center justify-center gap-1.5 border-2 font-pixel text-[10px] tracking-wider select-none touch-none cursor-pointer transition-colors ${
                hud.extractHoldProgress > 0
                  ? 'bg-amber-500/85 border-white text-slate-950'
                  : 'bg-amber-950/92 border-amber-400 text-amber-200'
              }`}
              style={{ touchAction: 'none' }}
            >
              <svg
                viewBox="0 0 48 48"
                className="w-7 h-7 -rotate-90 shrink-0 pointer-events-none"
              >
                <circle
                  cx="24"
                  cy="24"
                  r="21"
                  fill="none"
                  stroke="rgba(255,255,255,0.2)"
                  strokeWidth="4"
                />
                {hud.extractHoldProgress > 0 && (
                  <circle
                    cx="24"
                    cy="24"
                    r="21"
                    fill="none"
                    stroke="#fef08a"
                    strokeWidth="4"
                    strokeDasharray={extractRingCircumference}
                    strokeDashoffset={
                      extractRingCircumference * (1 - hud.extractHoldProgress)
                    }
                  />
                )}
              </svg>
              <div className="flex flex-col items-start leading-tight pr-0.5">
                <span className="flex items-center gap-1">
                  <ArrowUpFromLine className="w-3 h-3" />
                  <span>EXTRACT</span>
                </span>
                <span className="text-[8px] font-ui font-bold opacity-85">
                  HOLD 1.5S
                </span>
              </div>
            </button>
          )}

          <button
            type="button"
            onClick={onPause}
            aria-label="Pause Game"
            className="pixel-btn min-w-[48px] min-h-[48px] flex items-center justify-center bg-slate-900/92 border-sky-400/55 text-sky-100 cursor-pointer"
          >
            <Pause className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onHome}
            aria-label="Return Home"
            className="pixel-btn min-w-[48px] min-h-[48px] flex items-center justify-center bg-slate-900/92 border-slate-400/45 text-slate-100 cursor-pointer"
          >
            <Home className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Animated Zone Enter / Clear Banner */}
      {hud.zoneBanner && (
        <div
          key={hud.zoneBanner.id}
          className="mt-10 flex justify-center px-4 pointer-events-none"
        >
          <div
            className={`animate-banner-pop px-6 py-3 border-2 shadow-2xl text-center ${
              BANNER_COLORS[hud.zoneBanner.accent]
            }`}
          >
            <div className="font-pixel text-lg sm:text-2xl tracking-wider">
              {hud.zoneBanner.title}
            </div>
            <div className="mt-0.5 text-xs sm:text-sm font-semibold text-white/90">
              {hud.zoneBanner.subtitle}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
