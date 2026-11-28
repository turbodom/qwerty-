// Painted landscape for maps without a hand-painted picture (the procedural "random-*" maps).
// Four seamless terrain textures are laid over each other through soft, slightly ragged masks
// built from the terrain grid, so forests, rocks and lakes blend like one painting instead of
// a grid of tiles. Each tile's centre always shows its own terrain, so the rules stay readable.

export type LandTerrain = "." | "F" | "M" | "W";

export type LandTextures = Record<LandTerrain, CanvasImageSource & { width: number; height: number }>;

/** Mask sub-cells per tile: enough for ragged edges, cheap even on the largest map. */
const SUB = 8;

/** Deterministic 0..1 noise per integer point (no Math.random: the same map always looks the same). */
function hash(x: number, y: number, seed: number): number {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/** Smooth value noise: blobs a few tiles wide that make the edges wander. */
function valueNoise(x: number, y: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi, seed);
  const b = hash(xi + 1, yi, seed);
  const c = hash(xi, yi + 1, seed);
  const d = hash(xi + 1, yi + 1, seed);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

function smoothstep(e0: number, e1: number, v: number): number {
  const t = Math.min(1, Math.max(0, (v - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

function canvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

/**
 * Low-resolution alpha mask of one terrain type: 1 inside, 0 outside, with a soft ragged border
 * that stays within about a third of a tile of the true edge.
 */
function terrainMask(terrain: readonly string[], cols: number, rows: number, ch: LandTerrain, seed: number, grow = 0): HTMLCanvasElement {
  const w = cols * SUB;
  const h = rows * SUB;
  const c = canvas(w, h);
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  const is = (x: number, y: number): number => {
    const cx = Math.min(cols - 1, Math.max(0, x));
    const cy = Math.min(rows - 1, Math.max(0, y));
    return (terrain[cy]?.[cx] ?? ".") === ch ? 1 : 0;
  };
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let sy = 0; sy < h; sy++) {
    // continuous tile coordinates, tile centres at integers
    const ty = (sy + 0.5) / SUB - 0.5;
    const y0 = Math.floor(ty);
    const fy = ty - y0;
    for (let sx = 0; sx < w; sx++) {
      const tx = (sx + 0.5) / SUB - 0.5;
      const x0 = Math.floor(tx);
      const fx = tx - x0;
      const a = is(x0, y0);
      const b = is(x0 + 1, y0);
      const cc = is(x0, y0 + 1);
      const dd = is(x0 + 1, y0 + 1);
      const v = (a * (1 - fx) + b * fx) * (1 - fy) + (cc * (1 - fx) + dd * fx) * fy;
      const n = (valueNoise(tx * 1.7, ty * 1.7, seed) - 0.5) * 0.34 + (hash(sx, sy, seed) - 0.5) * 0.08;
      const al = smoothstep(0.44 - grow, 0.56 - grow, v + n);
      d[(sy * w + sx) * 4 + 3] = Math.round(al * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

/** Soft blobs a couple of tiles wide covering roughly (1 - level) of the map, for ground variety. */
function noiseMask(cols: number, rows: number, seed: number, level: number): HTMLCanvasElement {
  const w = cols * 2;
  const h = rows * 2;
  const c = canvas(w, h);
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  const img = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const v = valueNoise(x / 3.1, y / 3.1, seed) * 0.7 + valueNoise(x / 1.3, y / 1.3, seed + 5) * 0.3;
      img.data[(y * w + x) * 4 + 3] = Math.round(smoothstep(level - 0.08, level + 0.08, v) * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

/** Fills `ctx` with a texture repeated at `tilePx` pixels per texture tile. */
function fillTexture(ctx: CanvasRenderingContext2D, tex: CanvasImageSource & { width: number }, w: number, h: number, texPx: number, angle = 0): void {
  const pat = ctx.createPattern(tex, "repeat");
  if (!pat) return;
  const k = texPx / tex.width;
  const cos = Math.cos(angle) * k;
  const sin = Math.sin(angle) * k;
  pat.setTransform(new DOMMatrix([cos, sin, -sin, cos, 0, 0]));
  ctx.fillStyle = pat;
  ctx.fillRect(0, 0, w, h);
}

/** One terrain layer: the texture cut out by the mask (scaled up smoothly to the output size). */
function layer(mask: HTMLCanvasElement, tex: LandTextures[LandTerrain], w: number, h: number, texPx: number): HTMLCanvasElement {
  const c = canvas(w, h);
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  fillTexture(ctx, tex, w, h, texPx);
  ctx.globalCompositeOperation = "destination-in";
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(mask, 0, 0, w, h);
  return c;
}

/** A mask filled with one colour (for shadows and wet shores). */
function tinted(mask: HTMLCanvasElement, color: string, w: number, h: number): HTMLCanvasElement {
  const c = canvas(w, h);
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(mask, 0, 0, w, h);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
  return c;
}

/**
 * Paints the whole map at `px` pixels per tile. Layers bottom to top: wasteland ground, wet shore,
 * water, then forest and rocks with a soft shadow cast down-right so they read as raised.
 */
export function composeLandscape(terrain: readonly string[], cols: number, rows: number, tex: LandTextures, px: number, seed = 1): HTMLCanvasElement {
  const w = cols * px;
  const h = rows * px;
  const out = canvas(w, h);
  const ctx = out.getContext("2d");
  if (!ctx) return out;
  const texPx = px * 4; // one texture repeat spans four tiles
  fillTexture(ctx, tex["."], w, h, texPx * 1.5);
  // break up the repeat: blobs of the same ground turned and rescaled, then light and dark patches
  const blobs = noiseMask(cols, rows, seed + 7, 0.5);
  const turned = canvas(w, h);
  const tctx = turned.getContext("2d");
  if (tctx) {
    fillTexture(tctx, tex["."], w, h, texPx * 1.1, 0.9);
    tctx.globalCompositeOperation = "destination-in";
    tctx.imageSmoothingEnabled = true;
    tctx.drawImage(blobs, 0, 0, w, h);
    ctx.drawImage(turned, 0, 0);
  }
  ctx.globalAlpha = 0.28;
  ctx.drawImage(tinted(noiseMask(cols, rows, seed + 11, 0.62), "#3d3a1c", w, h), 0, 0);
  ctx.drawImage(tinted(noiseMask(cols, rows, seed + 13, 0.66), "#c9a46a", w, h), 0, 0);
  ctx.globalAlpha = 1;

  // water: a darker wet band around it first, then the water itself
  const water = terrainMask(terrain, cols, rows, "W", seed + 1);
  const shore = terrainMask(terrain, cols, rows, "W", seed + 1, 0.18);
  ctx.globalAlpha = 0.55;
  ctx.drawImage(tinted(shore, "#2a2418", w, h), 0, 0);
  ctx.globalAlpha = 1;
  ctx.drawImage(layer(water, tex.W, w, h, texPx), 0, 0);

  for (const ch of ["F", "M"] as const) {
    const mask = terrainMask(terrain, cols, rows, ch, seed + (ch === "F" ? 2 : 3));
    const off = px * (ch === "M" ? 0.14 : 0.09);
    ctx.globalAlpha = ch === "M" ? 0.5 : 0.42;
    ctx.drawImage(tinted(mask, "#0d0a06", w, h), off, off * 1.3);
    ctx.globalAlpha = 1;
    ctx.drawImage(layer(mask, tex[ch], w, h, texPx), 0, 0);
  }

  // one warm late-afternoon grade over everything so the textures sit in the same light
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, "rgba(255,190,110,0.16)");
  g.addColorStop(1, "rgba(40,30,60,0.18)");
  ctx.globalCompositeOperation = "soft-light";
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = "source-over";
  return out;
}
