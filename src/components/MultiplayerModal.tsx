import { useState } from 'react';
import {
  Check,
  Copy,
  Crosshair,
  Flame,
  Home,
  LogIn,
  Play,
  RotateCcw,
  Shield,
  Swords,
  Trophy,
  User,
  Users,
  WifiOff,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import {
  DUEL_PERK_DEFINITIONS,
  getDuelPerkDef,
  getMpModeDef,
  MP_MODE_DEFINITIONS,
  sanitizeRoomCode,
} from '../game/multiplayer';
import type {
  DuelPerkId,
  MpMatchResult,
  MpMode,
  MpPlayerMeta,
} from '../game/types';
import { CryogonIcon } from './CryogonIcon';

function MpBackdrop({
  children,
  onClose,
  wide = false,
}: {
  children: React.ReactNode;
  onClose?: () => void;
  wide?: boolean;
}) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      <div
        className={`pixel-panel relative w-full ${wide ? 'max-w-4xl' : 'max-w-2xl'} max-h-[90dvh] flex flex-col overflow-hidden`}
      >
        {children}
      </div>
    </div>
  );
}

function MpHeader({
  title,
  subtitle,
  icon,
  onClose,
}: {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  onClose?: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-sky-400/25 shrink-0">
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
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="pixel-btn min-w-[44px] min-h-[44px] flex items-center justify-center bg-slate-900 border-slate-500/60 text-slate-100 cursor-pointer shrink-0"
        >
          <X className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}

function ModeIcon({ mode, className = 'w-6 h-6' }: { mode: MpMode; className?: string }) {
  if (mode === 'zone_rush') return <Flame className={`${className} text-cyan-300`} />;
  if (mode === 'bullet_hell') return <Crosshair className={`${className} text-amber-300`} />;
  return <Swords className={`${className} text-fuchsia-300`} />;
}

function PerkIcon({ perk, className = 'w-7 h-7' }: { perk: DuelPerkId; className?: string }) {
  if (perk === 'overcharged_blade') return <Zap className={`${className} text-orange-300`} />;
  if (perk === 'phase_thrusters') return <Wind className={`${className} text-cyan-300`} />;
  return <Shield className={`${className} text-purple-300`} />;
}

// =============== 1. SOLO VS MULTIPLAYER CHOICE ===============

export function PlayChoiceModal({
  isLoggedIn,
  isOnline,
  username,
  onClose,
  onSelectSolo,
  onSelectMultiplayer,
  onOpenAuth,
}: {
  isLoggedIn: boolean;
  isOnline: boolean;
  username: string;
  onClose: () => void;
  onSelectSolo: () => void;
  onSelectMultiplayer: () => void;
  onOpenAuth: () => void;
}) {
  const canMultiplayer = isLoggedIn && isOnline;

  return (
    <MpBackdrop onClose={onClose} wide>
      <MpHeader
        title="CHOOSE PLAY MODE"
        subtitle="Play offline solo or challenge a rival live"
        icon={<Play className="w-5 h-5 text-cyan-300" />}
        onClose={onClose}
      />

      <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4 modal-scroll">
        {/* Solo Play */}
        <button
          type="button"
          onClick={onSelectSolo}
          className="pixel-btn text-left p-5 bg-sky-950/75 border-cyan-300 flex flex-col justify-between gap-4 min-h-[210px] cursor-pointer group"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <User className="w-9 h-9 text-cyan-300" />
              <span className="font-pixel text-[10px] text-cyan-200">OFFLINE READY</span>
            </div>
            <h3 className="mt-3 font-pixel text-xl text-white">SOLO PLAY</h3>
            <p className="mt-2 text-xs sm:text-sm text-sky-100/85 leading-relaxed">
              Play Normal, Nightmare (2×), or high-risk Extraction (2.5×). Progress saves locally and syncs when logged in.
            </p>
          </div>
          <div className="pt-3 border-t border-cyan-300/25 flex items-center justify-between text-xs font-semibold text-cyan-200">
            <span>3 Classic Modes</span>
            <span className="font-pixel text-xs text-white group-hover:translate-x-0.5 transition-transform">
              SELECT →
            </span>
          </div>
        </button>

        {/* Multiplayer */}
        <div
          className={`pixel-panel p-5 flex flex-col justify-between gap-4 min-h-[210px] ${
            canMultiplayer
              ? 'bg-fuchsia-950/60 border-fuchsia-400'
              : 'bg-slate-900/85 border-slate-600'
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <Users
                className={`w-9 h-9 ${canMultiplayer ? 'text-fuchsia-300' : 'text-slate-400'}`}
              />
              <span
                className={`font-pixel text-[10px] ${
                  canMultiplayer ? 'text-fuchsia-200' : 'text-amber-300'
                }`}
              >
                {!isOnline ? 'OFFLINE' : !isLoggedIn ? 'LOGIN REQUIRED' : 'REALTIME 1V1'}
              </span>
            </div>
            <h3 className="mt-3 font-pixel text-xl text-white">MULTIPLAYER</h3>
            <p className="mt-2 text-xs sm:text-sm text-slate-200/85 leading-relaxed">
              Create or join a 5-letter Room Code for Zone Rush, Bullet Hell Dodge, or Fair 1v1 Arena.
            </p>
          </div>

          {canMultiplayer ? (
            <button
              type="button"
              onClick={onSelectMultiplayer}
              className="pixel-btn w-full min-h-[50px] px-4 flex items-center justify-between bg-fuchsia-400 border-white text-slate-950 font-pixel text-xs sm:text-sm cursor-pointer"
            >
              <span className="truncate font-ui font-bold text-xs">
                Signed in: {username}
              </span>
              <span>ENTER →</span>
            </button>
          ) : !isOnline ? (
            <div className="px-3.5 py-2.5 bg-slate-950/85 border border-amber-400/50 flex items-center gap-2 text-xs font-semibold text-amber-200">
              <WifiOff className="w-4 h-4 shrink-0" />
              <span>Active internet connection required for Multiplayer.</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="pixel-btn w-full min-h-[50px] px-4 flex items-center justify-center gap-2 bg-cyan-400 border-sky-100 text-slate-950 font-pixel text-xs sm:text-sm cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>LOG IN TO PLAY</span>
            </button>
          )}
        </div>
      </div>
    </MpBackdrop>
  );
}

// =============== 2. MULTIPLAYER HUB (CREATE OR JOIN) ===============

export function MultiplayerHubModal({
  busy,
  error,
  onClose,
  onCreateRoom,
  onJoinRoom,
}: {
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onCreateRoom: (mode: MpMode) => void;
  onJoinRoom: (code: string) => void;
}) {
  const [selectedMode, setSelectedMode] = useState<MpMode>('zone_rush');
  const [joinCode, setJoinCode] = useState('');

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeRoomCode(joinCode);
    if (cleaned.length !== 5) return;
    onJoinRoom(cleaned);
  };

  return (
    <MpBackdrop onClose={onClose} wide>
      <MpHeader
        title="MULTIPLAYER HUB"
        subtitle="Create a 5-letter room or join a friend"
        icon={<Users className="w-5 h-5 text-fuchsia-300" />}
        onClose={onClose}
      />

      <div className="p-5 flex flex-col gap-5 modal-scroll">
        {/* Pick Mode + Create */}
        <div className="flex flex-col gap-3">
          <div className="font-pixel text-xs text-sky-200 tracking-wider">
            1. PICK MODE & CREATE ROOM
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {MP_MODE_DEFINITIONS.map((m) => {
              const active = selectedMode === m.id;
              const border =
                m.accent === 'cyan'
                  ? active
                    ? 'border-cyan-300 bg-sky-950/90'
                    : 'border-slate-700 bg-slate-900/75'
                  : m.accent === 'amber'
                    ? active
                      ? 'border-amber-300 bg-amber-950/85'
                      : 'border-slate-700 bg-slate-900/75'
                    : active
                      ? 'border-fuchsia-300 bg-fuchsia-950/85'
                      : 'border-slate-700 bg-slate-900/75';
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMode(m.id)}
                  className={`pixel-btn text-left p-4 flex flex-col justify-between gap-2.5 cursor-pointer ${border}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <ModeIcon mode={m.id} className="w-6 h-6" />
                      <span className="font-pixel text-[9px] text-slate-200">{m.badge}</span>
                    </div>
                    <h4 className="mt-2 font-pixel text-xs sm:text-sm text-white">
                      {m.title}
                    </h4>
                    <p className="mt-1.5 text-[11px] sm:text-xs text-slate-200/85 leading-snug">
                      {m.description}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] font-semibold text-emerald-300">
                    <span>Win: +{m.winReward} Cryogons</span>
                    {active && <Check className="w-4 h-4 text-white" />}
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() => onCreateRoom(selectedMode)}
            className="pixel-btn min-h-[54px] w-full flex items-center justify-center gap-2 bg-cyan-400 border-sky-100 text-slate-950 font-pixel text-sm sm:text-base cursor-pointer disabled:opacity-50"
          >
            <Play className="w-5 h-5 fill-slate-950" />
            <span>{busy ? 'CREATING ROOM...' : 'CREATE ROOM'}</span>
          </button>
        </div>

        {/* Divider */}
        <div className="border-t border-sky-400/20 pt-4 flex flex-col gap-2.5">
          <div className="font-pixel text-xs text-fuchsia-200 tracking-wider">
            2. OR JOIN WITH ROOM CODE
          </div>
          <form onSubmit={handleJoin} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(sanitizeRoomCode(e.target.value))}
              maxLength={5}
              placeholder="ABCDE"
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              className="flex-1 min-h-[52px] px-4 bg-slate-950 border-2 border-fuchsia-400/60 focus:border-cyan-300 focus:outline-none text-white font-pixel text-lg tracking-[0.25em] text-center uppercase placeholder:text-slate-600"
            />
            <button
              type="submit"
              disabled={busy || joinCode.length !== 5}
              className="pixel-btn min-h-[52px] px-8 bg-fuchsia-400 border-white text-slate-950 font-pixel text-sm cursor-pointer disabled:opacity-45 whitespace-nowrap"
            >
              {busy ? 'JOINING...' : 'JOIN ROOM'}
            </button>
          </form>
        </div>

        {error && (
          <div className="px-4 py-3 bg-rose-950/90 border border-rose-400 text-xs sm:text-sm font-medium text-rose-200">
            {error}
          </div>
        )}
      </div>
    </MpBackdrop>
  );
}

// =============== 3. ROOM LOBBY ===============

export function MultiplayerLobbyModal({
  roomCode,
  mode,
  isHost,
  players,
  localUserId,
  onSelectMode,
  onStartMatch,
  onLeave,
}: {
  roomCode: string;
  mode: MpMode;
  isHost: boolean;
  players: MpPlayerMeta[];
  localUserId: string;
  onSelectMode: (mode: MpMode) => void;
  onStartMatch: () => void;
  onLeave: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const modeDef = getMpModeDef(mode);
  const hasOpponent = players.length >= 2;

  const handleCopy = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(roomCode).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <MpBackdrop wide>
      <MpHeader
        title="ROOM LOBBY"
        subtitle={
          isHost
            ? 'Share the 5-letter code with your rival'
            : 'Waiting for host to launch the match'
        }
        icon={<ModeIcon mode={mode} className="w-6 h-6" />}
        onClose={onLeave}
      />

      <div className="p-5 flex flex-col gap-5 modal-scroll">
        {/* Big Room Code Banner */}
        <div className="p-4 bg-slate-950/90 border-2 border-cyan-400/60 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <div className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
              5-Letter Room Code
            </div>
            <div className="mt-1 font-pixel text-3xl sm:text-4xl text-cyan-300 tracking-[0.22em]">
              {roomCode}
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="pixel-btn min-h-[48px] px-5 flex items-center gap-2 bg-slate-900 border-cyan-300/70 text-cyan-100 font-pixel text-xs cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'COPIED!' : 'COPY CODE'}</span>
          </button>
        </div>

        {/* Mode Selector (editable by Host, visible to Guest) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {MP_MODE_DEFINITIONS.map((m) => {
            const active = m.id === mode;
            return (
              <button
                key={m.id}
                type="button"
                disabled={!isHost}
                onClick={() => isHost && onSelectMode(m.id)}
                className={`pixel-btn p-3 text-left flex items-center gap-2.5 ${
                  active
                    ? 'bg-sky-950/90 border-cyan-300 text-white'
                    : 'bg-slate-900/75 border-slate-700 text-slate-300'
                } ${isHost ? 'cursor-pointer' : 'cursor-default opacity-90'}`}
              >
                <ModeIcon mode={m.id} className="w-5 h-5 shrink-0" />
                <div className="min-w-0">
                  <div className="font-pixel text-[10px] sm:text-xs truncate">{m.title}</div>
                  <div className="text-[10px] text-slate-300/80 truncate">{m.badge}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active mode note */}
        <div className="px-4 py-2.5 bg-slate-900/80 border border-slate-700 text-xs text-sky-100/90">
          <span className="font-bold text-white">{modeDef.title}: </span>
          {modeDef.description}
        </div>

        {/* Players List */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[0, 1].map((slot) => {
            const p = players[slot];
            return (
              <div
                key={slot}
                className={`p-4 border-2 flex items-center justify-between gap-3 ${
                  p
                    ? p.userId === localUserId
                      ? 'bg-sky-950/75 border-cyan-400/75'
                      : 'bg-rose-950/65 border-rose-400/75'
                    : 'bg-slate-950/60 border-dashed border-slate-600'
                }`}
              >
                {p ? (
                  <>
                    <div className="min-w-0">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                        {p.isHost ? 'Host' : 'Challenger'}{' '}
                        {p.userId === localUserId ? '· You' : ''}
                      </div>
                      <div className="mt-0.5 font-pixel text-sm text-white truncate">
                        {p.username}
                      </div>
                    </div>
                    <span className="font-pixel text-[10px] px-2 py-1 bg-emerald-950 border border-emerald-400 text-emerald-300 shrink-0">
                      READY
                    </span>
                  </>
                ) : (
                  <div className="text-xs sm:text-sm text-slate-400 font-medium animate-pulse">
                    Waiting for player 2 to join...
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          {isHost ? (
            <button
              type="button"
              disabled={!hasOpponent}
              onClick={onStartMatch}
              className="pixel-btn flex-1 min-h-[56px] flex items-center justify-center gap-2 bg-cyan-400 border-sky-100 text-slate-950 font-pixel text-sm sm:text-base cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Play className="w-5 h-5 fill-slate-950" />
              <span>
                {hasOpponent
                  ? mode === 'duel_1v1'
                    ? 'PICK PERKS & START'
                    : 'START MATCH'
                  : 'WAITING FOR RIVAL (1/2)'}
              </span>
            </button>
          ) : (
            <div className="flex-1 min-h-[56px] px-4 bg-slate-900/90 border border-sky-400/40 flex items-center justify-center text-xs sm:text-sm font-semibold text-sky-200 animate-pulse">
              Connected! Waiting for Host to start...
            </div>
          )}

          <button
            type="button"
            onClick={onLeave}
            className="pixel-btn min-h-[56px] px-6 bg-slate-900 border-rose-400/55 text-rose-100 font-pixel text-xs cursor-pointer"
          >
            LEAVE ROOM
          </button>
        </div>
      </div>
    </MpBackdrop>
  );
}

// =============== 4. FAIR 1V1 TACTICAL PERK SELECT ===============

export function DuelPerkModal({
  selectedPerk,
  rivalUsername,
  rivalReady,
  rivalPerk,
  isHost,
  onPickPerk,
  onConfirmCountdown,
  onLeave,
}: {
  selectedPerk: DuelPerkId | null;
  rivalUsername: string;
  rivalReady: boolean;
  rivalPerk: DuelPerkId | null;
  isHost: boolean;
  onPickPerk: (perk: DuelPerkId) => void;
  onConfirmCountdown: () => void;
  onLeave: () => void;
}) {
  const bothReady = Boolean(selectedPerk && rivalReady);

  return (
    <MpBackdrop wide>
      <MpHeader
        title="FAIR 1V1 — CHOOSE PERK"
        subtitle="Equalized base stats! Pick 1 Tactical Perk before the 5s countdown"
        icon={<Swords className="w-6 h-6 text-fuchsia-300" />}
        onClose={onLeave}
      />

      <div className="p-5 flex flex-col gap-4 modal-scroll">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {DUEL_PERK_DEFINITIONS.map((p) => {
            const active = selectedPerk === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onPickPerk(p.id)}
                className={`pixel-btn text-left p-5 flex flex-col justify-between gap-3 cursor-pointer ${p.bgClass} ${
                  active ? `${p.borderClass} ring-2 ring-white` : 'border-slate-600/70 opacity-85'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <PerkIcon perk={p.id} />
                    {active && (
                      <span className="font-pixel text-[10px] px-2 py-0.5 bg-white text-slate-950">
                        LOCKED
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 font-pixel text-sm sm:text-base text-white">
                    {p.title}
                  </h3>
                  <div className="mt-1 text-xs font-bold" style={{ color: p.accent }}>
                    {p.subtitle}
                  </div>
                  <p className="mt-2 text-xs text-slate-200/90 leading-relaxed">
                    {p.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Status Bar */}
        <div className="p-3.5 bg-slate-950/90 border border-slate-700 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="font-semibold text-cyan-200">
            You:{' '}
            <span className="text-white">
              {selectedPerk ? getDuelPerkDef(selectedPerk).title : 'Choosing...'}
            </span>
          </div>
          <div className="font-semibold text-rose-200">
            {rivalUsername}:{' '}
            <span className="text-white">
              {rivalReady && rivalPerk
                ? `LOCKED (${getDuelPerkDef(rivalPerk).title})`
                : 'Choosing...'}
            </span>
          </div>
        </div>

        {isHost ? (
          <button
            type="button"
            disabled={!bothReady}
            onClick={onConfirmCountdown}
            className="pixel-btn min-h-[56px] w-full flex items-center justify-center gap-2 bg-fuchsia-400 border-white text-slate-950 font-pixel text-sm sm:text-base cursor-pointer disabled:opacity-45"
          >
            <Swords className="w-5 h-5" />
            <span>
              {bothReady
                ? 'START 5-SECOND COUNTDOWN'
                : 'WAITING FOR BOTH PLAYERS TO PICK...'}
            </span>
          </button>
        ) : (
          <div className="min-h-[52px] px-4 bg-slate-900 border border-fuchsia-400/50 flex items-center justify-center text-xs sm:text-sm font-semibold text-fuchsia-200">
            {bothReady
              ? 'Both players locked in! Host starting countdown...'
              : 'Pick your Tactical Perk above to lock in!'}
          </div>
        )}
      </div>
    </MpBackdrop>
  );
}

// =============== 5. MULTIPLAYER MATCH RESULT MODAL ===============

export function MultiplayerResultModal({
  result,
  localUserId,
  onRematch,
  onLeave,
}: {
  result: MpMatchResult;
  localUserId: string;
  onRematch: () => void;
  onLeave: () => void;
}) {
  const isDraw = result.winnerId === null;
  const isWinner = result.winnerId === localUserId;
  const earned = isDraw
    ? result.rewardRunnerUp
    : isWinner
      ? result.rewardWinner
      : result.rewardRunnerUp;
  const modeDef = getMpModeDef(result.mode);

  return (
    <MpBackdrop wide>
      <MpHeader
        title={isDraw ? 'DRAW!' : isWinner ? 'VICTORY!' : 'DEFEAT'}
        subtitle={`${modeDef.title} · ${result.reason}`}
        icon={
          <Trophy
            className={`w-6 h-6 ${
              isWinner ? 'text-amber-300' : isDraw ? 'text-cyan-300' : 'text-rose-400'
            }`}
          />
        }
      />

      <div className="p-5 flex flex-col gap-5 modal-scroll">
        {/* Reward Banner */}
        <div
          className={`p-4 border-2 flex items-center justify-between gap-4 ${
            isWinner
              ? 'bg-amber-950/75 border-amber-300'
              : 'bg-slate-900/90 border-sky-400/50'
          }`}
        >
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-300">
              {isWinner ? 'Winner Bonus Cryogons' : 'Match Participation Reward'}
            </div>
            <div className="mt-0.5 text-xs text-slate-300/85">
              Saved automatically to your Cryogon bank.
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <CryogonIcon className="w-7 h-7" />
            <span className="font-pixel text-2xl sm:text-3xl text-cyan-300 tabular-nums">
              +{earned.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Player Comparison */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {result.stats.map((st) => {
            const won = result.winnerId === st.userId;
            return (
              <div
                key={st.userId}
                className={`p-4 border-2 flex flex-col gap-2 ${
                  won
                    ? 'bg-emerald-950/60 border-emerald-400'
                    : 'bg-slate-950/80 border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-pixel text-sm text-white truncate">
                    {st.username} {st.userId === localUserId ? '(You)' : ''}
                  </span>
                  {won && (
                    <span className="font-pixel text-[10px] text-amber-300">WINNER</span>
                  )}
                </div>

                {result.mode === 'zone_rush' && (
                  <div className="text-xs text-sky-100/90 flex justify-between">
                    <span>Zone Reached:</span>
                    <span className="font-pixel text-cyan-300">ZONE {st.zone}</span>
                  </div>
                )}
                {result.mode === 'zone_rush' && (
                  <div className="text-xs text-slate-300 flex justify-between">
                    <span>Enemies Defeated:</span>
                    <span className="font-semibold tabular-nums">{st.enemiesDefeated}</span>
                  </div>
                )}
                {result.mode === 'bullet_hell' && (
                  <div className="text-xs text-amber-200 flex justify-between">
                    <span>Survival Time:</span>
                    <span className="font-pixel text-amber-300 tabular-nums">
                      {st.survivalTime.toFixed(1)}s
                    </span>
                  </div>
                )}
                {result.mode === 'duel_1v1' && (
                  <>
                    <div className="text-xs text-slate-200 flex justify-between">
                      <span>Final HP:</span>
                      <span className="font-pixel text-emerald-300 tabular-nums">
                        {Math.max(0, Math.round(st.hp))}
                      </span>
                    </div>
                    {st.perk && (
                      <div className="text-xs text-fuchsia-200 flex justify-between">
                        <span>Tactical Perk:</span>
                        <span className="font-semibold">
                          {getDuelPerkDef(st.perk).title}
                        </span>
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onRematch}
            className="pixel-btn flex-1 min-h-[54px] flex items-center justify-center gap-2 bg-cyan-400 border-sky-100 text-slate-950 font-pixel text-sm cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            <span>BACK TO LOBBY</span>
          </button>
          <button
            type="button"
            onClick={onLeave}
            className="pixel-btn min-h-[54px] px-6 flex items-center justify-center gap-2 bg-slate-900 border-slate-500 text-slate-100 font-pixel text-xs cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>HOME</span>
          </button>
        </div>
      </div>
    </MpBackdrop>
  );
}
