import type { WeaponId } from './types';

export interface HeldWeaponDrawOptions {
  weaponId: WeaponId;
  bladeEdge: string;
  bladeCore: string;
  attacking: boolean;
  comboStep: number;
  bob: number;
  time: number;
}

/**
 * Draws the Cryo-Ranger's equipped pixel-art weapon inside their local facing space
 * (centered at the hero origin, facing +X). Shared across solo canvas, multiplayer
 * arena canvas, and Shop previews.
 */
export function drawHeldWeapon(
  ctx: CanvasRenderingContext2D,
  opts: HeldWeaponDrawOptions
): void {
  const { weaponId, bladeEdge, bladeCore, attacking, comboStep, bob, time } = opts;

  if (weaponId === 'twin_daggers') {
    // Off-hand trailing frost dagger
    const offAng = attacking
      ? comboStep % 2 === 1
        ? -0.7
        : 2.35
      : 2.55 + Math.sin(time * 4.2) * 0.09;
    ctx.save();
    ctx.translate(-10, 6 + bob);
    ctx.rotate(offAng);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-3, -2, 7, 5);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(4, -3, 14, 5);
    ctx.fillStyle = '#f0f9ff';
    ctx.fillRect(5, -1, 11, 2);
    ctx.restore();

    // Main-hand rapid frost dagger
    const mainAng = attacking
      ? -0.85 + (comboStep % 2 === 0 ? 1.85 : -0.45)
      : 0.2 + Math.sin(time * 4.2 + 1) * 0.09;
    ctx.save();
    ctx.translate(14, 5 + bob);
    ctx.rotate(mainAng);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-3, -2, 7, 5);
    ctx.fillStyle = '#67e8f9';
    ctx.fillRect(4, -3, 16, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(6, -1, 12, 2);
    ctx.restore();
    return;
  }

  if (weaponId === 'scatter_blaster') {
    const recoil = attacking ? -5 : 0;
    const gunAng = attacking ? -0.18 : 0.08 + Math.sin(time * 2.8) * 0.04;
    ctx.save();
    ctx.translate(11 + recoil, 5 + bob);
    ctx.rotate(gunAng);
    // Chunky obsidian shotgun body
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-4, -5, 22, 11);
    ctx.fillStyle = '#3b1e63';
    ctx.fillRect(-2, -4, 18, 8);
    // Energy cell chamber
    ctx.fillStyle = '#c084fc';
    ctx.fillRect(4, -2, 8, 4);
    ctx.fillStyle = '#faf5ff';
    ctx.fillRect(6, -1, 4, 2);
    // Wide scatter muzzle triple barrel
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(16, -6, 8, 12);
    ctx.fillStyle = attacking ? '#fef08a' : '#e879f9';
    ctx.fillRect(22, -5, 3, 2);
    ctx.fillRect(22, -1, 4, 2);
    ctx.fillRect(22, 3, 3, 2);
    ctx.restore();
    return;
  }

  if (weaponId === 'solar_hammer') {
    const swingAng = attacking ? 1.05 : -0.45 + Math.sin(time * 2.4) * 0.06;
    ctx.save();
    ctx.translate(10, 4 + bob);
    ctx.rotate(swingAng);
    // Long reinforced shaft
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(-8, -2, 32, 5);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-6, -1, 28, 3);
    // Heavy molten gravity hammer head
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(17, -11, 16, 23);
    ctx.fillStyle = '#c2410c';
    ctx.fillRect(19, -9, 12, 19);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(21, -7, 8, 15);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(23, -3, 4, 7);
    ctx.restore();
    return;
  }

  // Default: Cryo Plasma Blade
  const bladeAng = attacking
    ? -0.95 + (comboStep % 2 === 0 ? 1.9 : -0.5)
    : 0.35 + Math.sin(time * 3) * 0.08;
  ctx.save();
  ctx.translate(14, 4 + bob);
  ctx.rotate(bladeAng);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-3, -2, 10, 6);
  ctx.fillStyle = bladeEdge;
  ctx.fillRect(6, -3, 24, 6);
  ctx.fillStyle = bladeCore;
  ctx.fillRect(8, -1, 19, 2);
  ctx.restore();
}

/**
 * Draws a standalone zoomed pixel-art weapon icon onto a small Shop preview canvas.
 */
export function drawWeaponPreview(
  ctx: CanvasRenderingContext2D,
  weaponId: WeaponId,
  width: number,
  height: number
): void {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, width, height);

  ctx.save();
  ctx.translate(width / 2, height / 2);

  if (weaponId === 'twin_daggers') {
    ctx.scale(1.65, 1.65);
    ctx.save();
    ctx.translate(-8, 6);
    ctx.rotate(-0.9);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-3, -2, 7, 5);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(4, -3, 14, 5);
    ctx.fillStyle = '#f0f9ff';
    ctx.fillRect(5, -1, 11, 2);
    ctx.restore();

    ctx.save();
    ctx.translate(3, 8);
    ctx.rotate(-0.55);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-3, -2, 7, 5);
    ctx.fillStyle = '#67e8f9';
    ctx.fillRect(4, -3, 15, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(6, -1, 11, 2);
    ctx.restore();
  } else if (weaponId === 'scatter_blaster') {
    ctx.scale(1.75, 1.75);
    ctx.rotate(-0.22);
    ctx.translate(-10, -1);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-2, -5, 22, 11);
    ctx.fillStyle = '#3b1e63';
    ctx.fillRect(0, -4, 18, 8);
    ctx.fillStyle = '#c084fc';
    ctx.fillRect(5, -2, 8, 4);
    ctx.fillStyle = '#faf5ff';
    ctx.fillRect(7, -1, 4, 2);
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(16, -6, 8, 12);
    ctx.fillStyle = '#e879f9';
    ctx.fillRect(22, -5, 3, 2);
    ctx.fillRect(22, -1, 4, 2);
    ctx.fillRect(22, 3, 3, 2);
  } else if (weaponId === 'solar_hammer') {
    ctx.scale(1.5, 1.5);
    ctx.rotate(-0.6);
    ctx.translate(-10, 0);
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(-8, -2, 32, 5);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-6, -1, 28, 3);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(17, -11, 16, 23);
    ctx.fillStyle = '#c2410c';
    ctx.fillRect(19, -9, 12, 19);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(21, -7, 8, 15);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(23, -3, 4, 7);
  } else {
    ctx.scale(1.7, 1.7);
    ctx.rotate(-0.7);
    ctx.translate(-11, 0);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-3, -2, 10, 6);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(6, -3, 24, 6);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(8, -1, 19, 2);
  }

  ctx.restore();
}
