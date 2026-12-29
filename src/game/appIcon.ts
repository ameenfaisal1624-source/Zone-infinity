/**
 * Programmatically renders a crisp 512x512 pixel-art app icon on an offscreen
 * HTML5 canvas featuring the Cryo-Ranger's glowing cyan visor helmet and
 * crossed ice-plasma blades on a dark cosmic starfield background, then
 * injects it into <link rel="apple-touch-icon"> and <link rel="icon">.
 */
export function injectPixelAppIcon(): void {
  try {
    const size = 512;
    const grid = 32;

    const small = document.createElement('canvas');
    small.width = grid;
    small.height = grid;
    const g = small.getContext('2d');
    if (!g) return;
    g.imageSmoothingEnabled = false;

    const px = (x: number, y: number, w: number, h: number, color: string) => {
      g.fillStyle = color;
      g.fillRect(x, y, w, h);
    };

    // 1. Dark cosmic backdrop
    px(0, 0, grid, grid, '#050b18');
    px(1, 1, grid - 2, grid - 2, '#081226');
    px(2, 2, grid - 4, grid - 4, '#0b1833');

    // Subtle diagonal cosmic nebula tint bands
    for (let y = 2; y < grid - 2; y++) {
      for (let x = 2; x < grid - 2; x++) {
        const d = Math.hypot(x - 16, y - 16);
        if (d < 10) {
          px(x, y, 1, 1, d < 6 ? '#123055' : '#0f2445');
        } else if (x + y < 18 && (x * 7 + y * 13) % 11 === 0) {
          px(x, y, 1, 1, '#1e1b4b');
        } else if (x + y > 44 && (x * 5 + y * 17) % 13 === 0) {
          px(x, y, 1, 1, '#31124f');
        }
      }
    }

    // Starfield pixels
    const stars: Array<[number, number, string]> = [
      [4, 4, '#f0f9ff'],
      [8, 3, '#7dd3fc'],
      [25, 4, '#e0f2fe'],
      [27, 8, '#f0abfc'],
      [5, 11, '#bae6fd'],
      [28, 15, '#67e8f9'],
      [4, 21, '#f0abfc'],
      [27, 23, '#e0f2fe'],
      [6, 27, '#7dd3fc'],
      [24, 28, '#bae6fd'],
      [14, 3, '#ffffff'],
      [19, 28, '#67e8f9'],
    ];
    for (const [sx, sy, col] of stars) {
      px(sx, sy, 1, 1, col);
    }

    // Crisp outer beveled cyan pixel border frame
    px(1, 1, grid - 2, 1, '#38bdf8');
    px(1, grid - 2, grid - 2, 1, '#0284c7');
    px(1, 1, 1, grid - 2, '#38bdf8');
    px(grid - 2, 1, 1, grid - 2, '#0284c7');
    px(1, 1, 2, 1, '#bae6fd');
    px(1, 1, 1, 2, '#bae6fd');

    // 2. Crossed Ice-Plasma Blades (behind helmet)
    for (let i = 0; i < 20; i++) {
      // Blade A: bottom-left -> top-right
      const ax = 6 + i;
      const ay = 25 - i;
      if (i < 4) {
        // Dark hilt
        px(ax, ay, 2, 2, '#334155');
        px(ax, ay + 1, 1, 1, '#0f172a');
      } else if (i === 4) {
        // Crossguard
        px(ax - 1, ay - 1, 3, 3, '#64748b');
        px(ax, ay, 1, 1, '#cbd5e1');
      } else {
        // Glowing plasma blade
        px(ax - 1, ay, 3, 2, '#0284c7');
        px(ax, ay - 1, 2, 3, '#38bdf8');
        px(ax, ay, 1, 1, '#f0f9ff');
      }

      // Blade B: bottom-right -> top-left
      const bx = 24 - i;
      const by = 25 - i;
      if (i < 4) {
        px(bx, by, 2, 2, '#334155');
        px(bx + 1, by + 1, 1, 1, '#0f172a');
      } else if (i === 4) {
        px(bx - 1, by - 1, 3, 3, '#64748b');
        px(bx, by, 1, 1, '#cbd5e1');
      } else {
        px(bx - 1, by, 3, 2, '#0284c7');
        px(bx, by - 1, 2, 3, '#38bdf8');
        px(bx, by, 1, 1, '#f0f9ff');
      }
    }

    // 3. Cryo-Ranger Helmet (foreground center, dark slate armor + glowing cyan visor)
    const helmetRows = [
      '......######......',
      '....##MMMMMM##....',
      '...#MMLLLLLLMM#...',
      '..#MLLWWWWWWLLM#..',
      '..#MLDDDDDDDDLM#..',
      '.#MDDMMMMMMMMDDM#.',
      '.#MD#VVVVVVVV#DM#.',
      '.#MD#VKKKKKKV#DM#.',
      '.#MD#VCCVVCCV#DM#.',
      '.#MD#VVVVVVVV#DM#.',
      '.#MDD########DDM#.',
      '..#MDMMLLLLMMDM#..',
      '..#MDM#DDDD#MDM#..',
      '...#DD#DMMB#DD#...',
      '....##DD##DD##....',
      '......######......',
    ];

    const pal: Record<string, string> = {
      '#': '#020617',
      D: '#1e293b',
      M: '#334155',
      L: '#64748b',
      B: '#0f172a',
      W: '#cbd5e1',
      V: '#06b6d4',
      C: '#22d3ee',
      K: '#ecfeff',
    };

    const startX = 7;
    const startY = 8;
    for (let y = 0; y < helmetRows.length; y++) {
      const row = helmetRows[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === '.' || !pal[ch]) continue;
        px(startX + x, startY + y, 1, 1, pal[ch]);
      }
    }

    // Subtle visor glow pixels hugging helmet edges
    px(11, 14, 1, 1, '#0ea5e9');
    px(20, 14, 1, 1, '#0ea5e9');
    px(11, 17, 1, 1, '#0284c7');
    px(20, 17, 1, 1, '#0284c7');

    // Upscale cleanly to crisp 512x512 PNG
    const out = document.createElement('canvas');
    out.width = size;
    out.height = size;
    const ctx = out.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(small, 0, 0, grid, grid, 0, 0, size, size);

    const dataUrl = out.toDataURL('image/png');
    upsertLink('apple-touch-icon', dataUrl, '512x512');
    upsertLink('icon', dataUrl, '512x512', 'image/png');
  } catch {
    // Gracefully skip if canvas data URL export is unavailable
  }
}

function upsertLink(
  rel: string,
  href: string,
  sizes?: string,
  type?: string
): void {
  let link = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!link) {
    link = document.createElement('link');
    link.rel = rel;
    document.head.appendChild(link);
  }
  link.href = href;
  if (sizes) link.sizes = sizes;
  if (type) link.type = type;
}
