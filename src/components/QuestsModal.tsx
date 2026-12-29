import { useEffect, useState } from 'react';
import { Check, Clock, ScrollText, Trophy, X } from 'lucide-react';
import {
  ACHIEVEMENT_DEFINITIONS,
  countClaimableAchievements,
  countClaimableDailyQuests,
  formatCountdown,
  getAchievementProgress,
  getDailyQuestDef,
  isAchievementUnlocked,
  type AchievementDefinition,
} from '../game/quests';
import type { AchievementId, DailyQuestId, SaveData } from '../game/types';
import { CryogonIcon } from './CryogonIcon';

interface QuestsModalProps {
  save: SaveData;
  onClose: () => void;
  onClaimDailyQuest: (id: DailyQuestId) => void;
  onClaimAchievement: (id: AchievementId) => void;
}

function PixelAchievementBadge({
  def,
  unlocked,
}: {
  def: AchievementDefinition;
  unlocked: boolean;
}) {
  const color = unlocked ? def.badgeColor : '#475569';
  const accent = unlocked ? def.badgeAccent : '#64748b';
  const bg = unlocked ? '#0b1428' : '#0f172a';

  return (
    <div
      className="relative w-12 h-12 shrink-0 flex items-center justify-center border-2"
      style={{
        backgroundColor: bg,
        borderColor: unlocked ? def.badgeColor : '#334155',
        boxShadow: unlocked ? `0 0 12px ${def.badgeColor}55` : 'none',
      }}
    >
      <svg
        viewBox="0 0 16 16"
        className="w-8 h-8"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        {def.id === 'first_blood' || def.id === 'cryo_warlord' ? (
          <>
            <rect x="3" y="11" width="2" height="2" fill="#475569" />
            <rect x="5" y="9" width="2" height="2" fill={accent} />
            <rect x="6" y="8" width="2" height="2" fill={color} />
            <rect x="8" y="6" width="2" height="2" fill={color} />
            <rect x="10" y="4" width="2" height="2" fill={accent} />
            <rect x="11" y="3" width="2" height="2" fill="#ffffff" opacity={unlocked ? 0.9 : 0.25} />
            <rect x="11" y="11" width="2" height="2" fill="#475569" />
            <rect x="9" y="9" width="2" height="2" fill={color} />
            <rect x="4" y="4" width="2" height="2" fill={accent} />
            <rect x="3" y="3" width="2" height="2" fill={color} />
          </>
        ) : def.id === 'void_walker' ||
          def.id === 'solar_conqueror' ||
          def.id === 'beyond_infinity' ? (
          <>
            <rect x="7" y="1" width="2" height="3" fill={accent} />
            <rect x="5" y="4" width="6" height="2" fill={color} />
            <rect x="3" y="6" width="10" height="4" fill={color} />
            <rect x="5" y="6" width="6" height="3" fill={accent} />
            <rect x="5" y="10" width="6" height="2" fill={color} />
            <rect x="7" y="12" width="2" height="3" fill={accent} />
          </>
        ) : def.id === 'master_extractor' ? (
          <>
            <rect x="4" y="3" width="8" height="2" fill={accent} />
            <rect x="3" y="5" width="10" height="6" fill={color} />
            <rect x="5" y="6" width="6" height="4" fill={accent} />
            <rect x="6" y="7" width="4" height="2" fill={color} />
            <rect x="4" y="11" width="8" height="2" fill="#92400e" />
          </>
        ) : def.id === 'nightmare_slayer' ? (
          <>
            <rect x="4" y="2" width="2" height="3" fill={accent} />
            <rect x="10" y="2" width="2" height="3" fill={accent} />
            <rect x="3" y="5" width="10" height="6" fill={color} />
            <rect x="5" y="7" width="2" height="2" fill="#020617" />
            <rect x="9" y="7" width="2" height="2" fill="#020617" />
            <rect x="5" y="11" width="6" height="2" fill={accent} />
            <rect x="6" y="13" width="4" height="2" fill={color} />
          </>
        ) : (
          <>
            <rect x="5" y="2" width="6" height="2" fill={accent} />
            <rect x="4" y="4" width="8" height="4" fill={color} />
            <rect x="5" y="5" width="6" height="2" fill={accent} />
            <rect x="3" y="8" width="10" height="4" fill={color} />
            <rect x="6" y="9" width="4" height="3" fill={accent} />
            <rect x="4" y="12" width="3" height="2" fill="#334155" />
            <rect x="9" y="12" width="3" height="2" fill="#334155" />
          </>
        )}
      </svg>
    </div>
  );
}

const QUEST_ACCENT_BAR: Record<string, string> = {
  cyan: 'bg-cyan-400',
  rose: 'bg-rose-400',
  amber: 'bg-amber-400',
  purple: 'bg-purple-400',
  emerald: 'bg-emerald-400',
};

export function QuestsModal({
  save,
  onClose,
  onClaimDailyQuest,
  onClaimAchievement,
}: QuestsModalProps) {
  const [tab, setTab] = useState<'daily' | 'achievements'>('daily');
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const claimableDaily = countClaimableDailyQuests(save);
  const claimableAch = countClaimableAchievements(save);
  const unlockedAchCount = ACHIEVEMENT_DEFINITIONS.filter((def) =>
    isAchievementUnlocked(save, def)
  ).length;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 sm:p-6 bg-slate-950/75 backdrop-blur-sm">
      <div className="pixel-panel w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b-2 border-sky-400/30 bg-slate-950/50">
          <div className="flex items-center gap-3">
            <ScrollText className="w-6 h-6 text-amber-300 shrink-0" />
            <div>
              <h2 className="font-pixel text-lg sm:text-xl text-sky-100">
                Quests &amp; Achievements
              </h2>
              <p className="text-xs text-slate-300">
                Complete daily missions and lifetime milestones for bonus Cryogons
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3 py-1.5 bg-slate-900 border border-cyan-400/45 flex items-center gap-2">
              <CryogonIcon className="w-4 h-4 shrink-0" />
              <span className="font-pixel text-sm text-cyan-300 tabular-nums">
                {save.cryogons.toLocaleString()}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close quests"
              className="pixel-btn min-w-[44px] min-h-[44px] flex items-center justify-center bg-slate-800 border-slate-500 text-slate-200 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 px-5 pt-4 pb-2">
          <button
            type="button"
            onClick={() => setTab('daily')}
            className={`relative pixel-btn min-h-[46px] px-5 py-2 flex items-center gap-2 text-sm font-semibold cursor-pointer ${
              tab === 'daily'
                ? 'bg-cyan-400 border-sky-100 text-slate-950'
                : 'bg-slate-900 border-slate-600 text-slate-200'
            }`}
          >
            <Clock className="w-4 h-4 shrink-0" />
            <span className="whitespace-nowrap">Daily Quests</span>
            {claimableDaily > 0 && (
              <span className="ml-1 min-w-[20px] h-5 px-1.5 inline-flex items-center justify-center bg-amber-400 text-slate-950 font-pixel text-[10px]">
                {claimableDaily}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setTab('achievements')}
            className={`relative pixel-btn min-h-[46px] px-5 py-2 flex items-center gap-2 text-sm font-semibold cursor-pointer ${
              tab === 'achievements'
                ? 'bg-amber-400 border-amber-100 text-slate-950'
                : 'bg-slate-900 border-slate-600 text-slate-200'
            }`}
          >
            <Trophy className="w-4 h-4 shrink-0" />
            <span className="whitespace-nowrap">
              Achievements ({unlockedAchCount}/{ACHIEVEMENT_DEFINITIONS.length})
            </span>
            {claimableAch > 0 && (
              <span className="ml-1 min-w-[20px] h-5 px-1.5 inline-flex items-center justify-center bg-emerald-400 text-slate-950 font-pixel text-[10px]">
                {claimableAch}
              </span>
            )}
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="modal-scroll flex-1 overflow-y-auto px-5 py-3">
          {tab === 'daily' ? (
            <div className="flex flex-col gap-3 pb-3">
              <div className="flex items-center justify-between px-3.5 py-2 bg-slate-950/60 border border-sky-400/25 text-xs text-sky-200/90">
                <span>3 fresh quests picked every 24 hours</span>
                <span className="font-pixel text-[11px] text-amber-300 tabular-nums">
                  Resets in {formatCountdown(save.dailyQuests.resetAt - now)}
                </span>
              </div>

              {save.dailyQuests.quests.map((entry) => {
                const def = getDailyQuestDef(entry.id);
                const progress = Math.min(def.target, entry.progress);
                const pct = Math.min(100, Math.round((progress / def.target) * 100));
                const complete = progress >= def.target;
                const barClass = QUEST_ACCENT_BAR[def.accent] ?? 'bg-cyan-400';

                return (
                  <div
                    key={entry.id}
                    className={`p-4 border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      entry.claimed
                        ? 'bg-slate-900/50 border-slate-700/70 opacity-75'
                        : complete
                          ? 'bg-emerald-950/35 border-emerald-400/80'
                          : 'bg-slate-900/85 border-slate-700'
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-pixel text-sm sm:text-base text-white">
                          {def.title}
                        </h3>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-950/80 border border-cyan-400/35 font-pixel text-[10px] text-cyan-300 tabular-nums">
                          <CryogonIcon className="w-3 h-3" />+{def.reward.toLocaleString()}
                        </span>
                      </div>
                      <p className="mt-1 text-xs sm:text-sm text-slate-300">
                        {def.description}
                      </p>

                      {/* Progress Bar */}
                      <div className="mt-2.5 flex items-center gap-3">
                        <div className="flex-1 h-3 bg-slate-950 border border-slate-700 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-200 ${
                              entry.claimed || complete ? 'bg-emerald-400' : barClass
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="font-pixel text-[11px] text-slate-200 tabular-nums shrink-0">
                          {progress.toLocaleString()} / {def.target.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {entry.claimed ? (
                        <div className="min-w-[116px] min-h-[46px] px-4 flex items-center justify-center gap-1.5 bg-slate-800/80 border-2 border-slate-600 text-slate-300 font-pixel text-xs">
                          <Check className="w-4 h-4 text-emerald-400" />
                          <span>Claimed</span>
                        </div>
                      ) : complete ? (
                        <button
                          type="button"
                          onClick={() => onClaimDailyQuest(entry.id)}
                          className="pixel-btn min-w-[116px] min-h-[46px] px-4 flex items-center justify-center gap-1.5 bg-emerald-400 border-emerald-100 text-slate-950 font-pixel text-xs cursor-pointer"
                        >
                          <CryogonIcon className="w-3.5 h-3.5" />
                          <span>Claim</span>
                        </button>
                      ) : (
                        <div className="min-w-[116px] min-h-[46px] px-4 flex items-center justify-center bg-slate-950/60 border-2 border-slate-700 text-slate-400 font-pixel text-[11px]">
                          In Progress
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-3">
              {ACHIEVEMENT_DEFINITIONS.map((def) => {
                const progress = getAchievementProgress(save, def);
                const pct = Math.min(100, Math.round((progress / def.target) * 100));
                const unlocked = progress >= def.target;
                const claimed = save.claimedAchievements.includes(def.id);

                return (
                  <div
                    key={def.id}
                    className={`p-3.5 border-2 flex flex-col gap-3 ${
                      claimed
                        ? 'bg-slate-900/55 border-slate-700/80 opacity-80'
                        : unlocked
                          ? 'bg-amber-950/35 border-amber-400/85'
                          : 'bg-slate-900/85 border-slate-700'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <PixelAchievementBadge def={def} unlocked={unlocked} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-pixel text-xs sm:text-sm text-white truncate">
                            {def.title}
                          </h3>
                          <span className="inline-flex items-center gap-1 font-pixel text-[10px] text-cyan-300 tabular-nums shrink-0">
                            <CryogonIcon className="w-3 h-3" />+
                            {def.reward.toLocaleString()}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-300 leading-snug">
                          {def.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 mt-auto">
                      <div className="flex-1 flex items-center gap-2 min-w-0">
                        <div className="flex-1 h-2.5 bg-slate-950 border border-slate-700 overflow-hidden">
                          <div
                            className="h-full transition-all duration-200"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: unlocked ? def.badgeColor : '#64748b',
                            }}
                          />
                        </div>
                        <span className="font-pixel text-[10px] text-slate-200 tabular-nums shrink-0">
                          {progress.toLocaleString()} / {def.target.toLocaleString()}
                        </span>
                      </div>

                      {claimed ? (
                        <span className="min-w-[84px] min-h-[38px] px-2.5 inline-flex items-center justify-center gap-1 bg-slate-800 border border-slate-600 font-pixel text-[10px] text-emerald-300 shrink-0">
                          <Check className="w-3.5 h-3.5" />
                          <span>Done</span>
                        </span>
                      ) : unlocked ? (
                        <button
                          type="button"
                          onClick={() => onClaimAchievement(def.id)}
                          className="pixel-btn min-w-[84px] min-h-[38px] px-3 inline-flex items-center justify-center gap-1 bg-amber-400 border-amber-100 text-slate-950 font-pixel text-[10px] cursor-pointer shrink-0"
                        >
                          <span>Claim</span>
                        </button>
                      ) : (
                        <span className="min-w-[84px] min-h-[38px] px-2.5 inline-flex items-center justify-center bg-slate-950/60 border border-slate-700 font-pixel text-[10px] text-slate-400 shrink-0">
                          Locked
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
