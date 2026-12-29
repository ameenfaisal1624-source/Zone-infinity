import { useRef, useState } from 'react';
import { Swords, Wind } from 'lucide-react';

interface TouchControlsProps {
  dashCooldownRatio: number;
  dashReady: boolean;
  opacity: number;
  swapControls: boolean;
  controlScale: 'normal' | 'large';
  disableAttack?: boolean;
  onJoystickChange: (x: number, y: number) => void;
  onAttackChange: (held: boolean) => void;
  onDash: () => void;
}

export function TouchControls({
  dashCooldownRatio,
  dashReady,
  opacity,
  swapControls,
  controlScale,
  disableAttack = false,
  onJoystickChange,
  onAttackChange,
  onDash,
}: TouchControlsProps) {
  const isLarge = controlScale === 'large';
  const baseRadius = isLarge ? 68 : 58;
  const knobRadius = isLarge ? 28 : 24;

  // Virtual joystick multi-touch state
  const joyPointerId = useRef<number | null>(null);
  const joyOrigin = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [joyActive, setJoyActive] = useState(false);
  const [joyOffset, setJoyOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Action buttons multi-touch state
  const attackPointerId = useRef<number | null>(null);
  const [attackPressed, setAttackPressed] = useState(false);
  const [dashPressed, setDashPressed] = useState(false);

  const handleJoyDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerId.current !== null) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    joyPointerId.current = e.pointerId;

    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    joyOrigin.current = { x: centerX, y: centerY };
    setJoyActive(true);
    updateJoyPosition(e.clientX, e.clientY);
  };

  const handleJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== joyPointerId.current) return;
    e.stopPropagation();
    updateJoyPosition(e.clientX, e.clientY);
  };

  const handleJoyUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== joyPointerId.current) return;
    e.stopPropagation();
    joyPointerId.current = null;
    setJoyActive(false);
    setJoyOffset({ x: 0, y: 0 });
    onJoystickChange(0, 0);
  };

  const updateJoyPosition = (clientX: number, clientY: number) => {
    const dx = clientX - joyOrigin.current.x;
    const dy = clientY - joyOrigin.current.y;
    const dist = Math.hypot(dx, dy);
    const maxDist = baseRadius - knobRadius * 0.35;
    const clamped = Math.min(maxDist, dist);
    const angle = Math.atan2(dy, dx);
    const ox = dist > 0 ? Math.cos(angle) * clamped : 0;
    const oy = dist > 0 ? Math.sin(angle) * clamped : 0;
    setJoyOffset({ x: ox, y: oy });

    const norm = maxDist > 0 ? clamped / maxDist : 0;
    const deadzone = 0.08;
    if (norm < deadzone) {
      onJoystickChange(0, 0);
    } else {
      onJoystickChange(Math.cos(angle) * norm, Math.sin(angle) * norm);
    }
  };

  const handleAttackDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    attackPointerId.current = e.pointerId;
    setAttackPressed(true);
    onAttackChange(true);
  };

  const handleAttackUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerId !== attackPointerId.current) return;
    e.stopPropagation();
    attackPointerId.current = null;
    setAttackPressed(false);
    onAttackChange(false);
  };

  const handleDashDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setDashPressed(true);
    onDash();
  };

  const handleDashUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setDashPressed(false);
  };

  const joystickSideClass = swapControls ? 'right-5 sm:right-8' : 'left-5 sm:left-8';
  const buttonsSideClass = swapControls ? 'left-5 sm:left-8' : 'right-5 sm:right-8';

  const attackSize = isLarge ? 104 : 92;
  const dashSize = isLarge ? 84 : 74;
  const ringCircumference = 2 * Math.PI * 34;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-20 pointer-events-none safe-bottom"
      style={{ opacity }}
    >
      {/* Multi-Touch Virtual Joystick */}
      <div
        className={`fixed bottom-5 sm:bottom-8 ${joystickSideClass} pointer-events-auto flex items-center justify-center touch-none`}
        style={{
          width: baseRadius * 2 + 28,
          height: baseRadius * 2 + 28,
          touchAction: 'none',
        }}
        onPointerDown={handleJoyDown}
        onPointerMove={handleJoyMove}
        onPointerUp={handleJoyUp}
        onPointerCancel={handleJoyUp}
        onLostPointerCapture={handleJoyUp}
        aria-label="Movement Joystick"
      >
        {/* Outer Ring */}
        <div
          className={`relative rounded-full border-2 flex items-center justify-center transition-colors ${
            joyActive
              ? 'border-cyan-300 bg-slate-900/55'
              : 'border-sky-300/55 bg-slate-950/38'
          }`}
          style={{
            width: baseRadius * 2,
            height: baseRadius * 2,
            boxShadow: joyActive
              ? '0 0 22px rgba(56, 189, 248, 0.35), inset 0 0 18px rgba(14, 165, 233, 0.2)'
              : 'inset 0 0 14px rgba(15, 23, 42, 0.6)',
          }}
        >
          {/* Subtle Directional Ticks */}
          <div className="absolute top-2.5 w-2 h-2 rotate-45 border-t-2 border-l-2 border-sky-200/40" />
          <div className="absolute bottom-2.5 w-2 h-2 rotate-45 border-b-2 border-r-2 border-sky-200/40" />
          <div className="absolute left-2.5 w-2 h-2 rotate-45 border-b-2 border-l-2 border-sky-200/40" />
          <div className="absolute right-2.5 w-2 h-2 rotate-45 border-t-2 border-r-2 border-sky-200/40" />

          {/* Draggable Thumb Knob */}
          <div
            className={`rounded-full border-2 transition-colors ${
              joyActive
                ? 'bg-cyan-300/85 border-white shadow-[0_0_16px_rgba(103,232,249,0.75)]'
                : 'bg-sky-400/55 border-sky-100/80'
            }`}
            style={{
              width: knobRadius * 2,
              height: knobRadius * 2,
              transform: `translate3d(${joyOffset.x}px, ${joyOffset.y}px, 0)`,
            }}
          />
        </div>
      </div>

      {/* Multi-Touch Action Buttons: Dash & Attack */}
      <div
        className={`fixed bottom-5 sm:bottom-8 ${buttonsSideClass} flex items-end gap-4 sm:gap-5 pointer-events-auto`}
      >
        {/* Dash Button with radial cooldown sweep */}
        <button
          type="button"
          onPointerDown={handleDashDown}
          onPointerUp={handleDashUp}
          onPointerCancel={handleDashUp}
          onLostPointerCapture={handleDashUp}
          aria-label="Dash"
          className={`relative rounded-full flex flex-col items-center justify-center border-2 select-none touch-none transition-transform cursor-pointer ${
            dashReady
              ? dashPressed
                ? 'bg-amber-400/80 border-white scale-92'
                : 'bg-slate-900/72 border-amber-300/85 active:scale-92'
              : 'bg-slate-950/75 border-slate-600/70'
          }`}
          style={{
            width: dashSize,
            height: dashSize,
            touchAction: 'none',
            boxShadow: dashReady
              ? '0 0 18px rgba(251, 191, 36, 0.35)'
              : 'none',
          }}
        >
          <svg
            viewBox="0 0 80 80"
            className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
          >
            <circle
              cx="40"
              cy="40"
              r="34"
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="4"
            />
            {!dashReady && (
              <circle
                cx="40"
                cy="40"
                r="34"
                fill="none"
                stroke="#fbbf24"
                strokeWidth="4"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringCircumference * (1 - dashCooldownRatio)}
              />
            )}
          </svg>
          <Wind
            className={`w-7 h-7 ${dashReady ? 'text-amber-200' : 'text-slate-500'}`}
          />
          <span
            className={`mt-0.5 font-pixel text-[9px] tracking-wider ${
              dashReady ? 'text-amber-100' : 'text-slate-500'
            }`}
          >
            DASH
          </span>
        </button>

        {/* Large Primary Attack Button (hidden when weapons disabled, e.g. Bullet Hell Dodge) */}
        {!disableAttack && (
          <button
            type="button"
            onPointerDown={handleAttackDown}
            onPointerUp={handleAttackUp}
            onPointerCancel={handleAttackUp}
            onLostPointerCapture={handleAttackUp}
            aria-label="Attack"
            className={`relative rounded-full flex flex-col items-center justify-center border-2 select-none touch-none transition-transform cursor-pointer ${
              attackPressed
                ? 'bg-cyan-400/88 border-white scale-92 shadow-[0_0_28px_rgba(103,232,249,0.75)]'
                : 'bg-cyan-500/42 border-cyan-200/90 shadow-[0_0_20px_rgba(56,189,248,0.4)]'
            }`}
            style={{
              width: attackSize,
              height: attackSize,
              touchAction: 'none',
            }}
          >
            <Swords className="w-9 h-9 text-white drop-shadow-[0_2px_0_rgba(8,47,73,0.9)]" />
            <span className="mt-1 font-pixel text-[10px] tracking-wider text-white drop-shadow-[0_1px_0_rgba(8,47,73,0.9)]">
              ATK
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
