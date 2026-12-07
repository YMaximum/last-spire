/**
 * PixelLab sprite atlas for the current renderer. Presentation only: nothing here reads or
 * writes run state beyond the enemy fields passed in, consumes RNG, or imports game,
 * persistence or UI code. A missing or failed image simply means "draw classic".
 */
import type { Enemy, EnemyKind } from '../model/shared';

export type Facing = 'south' | 'east' | 'north' | 'west';
export type SpriteAnimation = 'walk' | 'idle';
export type ArtStyle = 'sprites' | 'classic';

/** World centre the enemies converge on; mirrors the engine origin without importing it. */
const CX = 500,
  CY = 400;
export const FACINGS: readonly Facing[] = ['south', 'east', 'north', 'west'];
export const SPRITE_ANIMATIONS: readonly SpriteAnimation[] = ['walk', 'idle'];
const DEFAULT_FPS = 8;

export interface ManifestAnimation {
  fps: number;
  frames: Partial<Record<Facing, string[]>>;
}
export interface ManifestSprite {
  id: string;
  kind?: EnemyKind;
  size: [number, number];
  palette?: string[];
  frames?: Partial<Record<Facing, string>>;
  animations?: Partial<Record<SpriteAnimation, ManifestAnimation>>;
}
export interface SpriteManifest {
  schemaVersion: number;
  sprites: ManifestSprite[];
}

/** Dominant axis of movement; when standing still, face the spire. Ties prefer vertical. */
export function facing(e: Pick<Enemy, 'x' | 'y' | 'vx' | 'vy'>): Facing {
  let dx = e.vx,
    dy = e.vy;
  if (!Number.isFinite(dx) || !Number.isFinite(dy) || (dx === 0 && dy === 0)) {
    dx = CX - e.x;
    dy = CY - e.y;
  }
  if (!Number.isFinite(dx) || !Number.isFinite(dy) || (dx === 0 && dy === 0)) return 'south';
  if (Math.abs(dy) >= Math.abs(dx)) return dy >= 0 ? 'south' : 'north';
  return dx > 0 ? 'east' : 'west';
}

/** Looping frame index for a presentation clock; reduced motion holds the first frame. */
export function frameAt(count: number, time: number, fps: number, reducedMotion: boolean): number {
  if (count <= 1 || reducedMotion || !Number.isFinite(time) || !(fps > 0)) return 0;
  return Math.floor(Math.max(0, time) * fps) % count;
}

interface Clip {
  fps: number;
  frames: Partial<Record<Facing, HTMLImageElement[]>>;
}
interface KindFrames {
  walk: Clip;
  idle: Clip;
  still: Partial<Record<Facing, HTMLImageElement>>;
}

export class SpriteAtlas {
  private readonly kinds = new Map<EnemyKind, KindFrames>();

  private entry(kind: EnemyKind): KindFrames {
    let k = this.kinds.get(kind);
    if (!k) {
      k = {
        walk: { fps: DEFAULT_FPS, frames: {} },
        idle: { fps: DEFAULT_FPS, frames: {} },
        still: {},
      };
      this.kinds.set(kind, k);
    }
    return k;
  }

  /** Registers a still (single) frame for one facing. */
  addStill(kind: EnemyKind, dir: Facing, img: HTMLImageElement): void {
    this.entry(kind).still[dir] = img;
  }

  /** Registers one animation frame; called by the loader, and directly by tests. */
  addFrame(
    kind: EnemyKind,
    anim: SpriteAnimation,
    dir: Facing,
    index: number,
    img: HTMLImageElement,
    fps: number,
  ): void {
    const clip = this.entry(kind)[anim];
    clip.fps = fps > 0 ? fps : DEFAULT_FPS;
    (clip.frames[dir] ??= [])[index] = img;
  }

  has(kind: EnemyKind): boolean {
    return this.kinds.has(kind);
  }

  /** The image to draw now, or null to fall back to the classic body. */
  frame(e: Enemy, time: number, reducedMotion: boolean): HTMLImageElement | null {
    const k = this.kinds.get(e.kind);
    if (!k) return null;
    const dir = facing(e);
    const moving = e.stun <= 0 && (e.vx !== 0 || e.vy !== 0);
    const order = moving ? [k.walk, k.idle] : [k.idle, k.walk];
    for (const clip of order) {
      // A clip with a failed frame is skipped whole so the loop never stutters.
      const frames = clip.frames[dir];
      // Array.from turns holes into undefined; .some() alone would skip them.
      if (!frames?.length || Array.from(frames).some((f) => !f)) continue;
      const phase = time + (e.id % 97) * 0.137;
      return frames[frameAt(frames.length, phase, clip.fps, reducedMotion)];
    }
    return k.still[dir] ?? k.still.south ?? null;
  }
}

type ImageLoader = (url: string) => Promise<HTMLImageElement | null>;

function loadImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

/**
 * Fetches `${base}sprites/manifest.json` and preloads every frame. Never rejects: a missing
 * manifest gives an empty atlas, and a failed image is left out (that facing draws classic).
 */
export async function loadSpriteAtlas(
  base: string,
  fetcher: typeof fetch = fetch,
  load: ImageLoader = loadImage,
): Promise<SpriteAtlas> {
  const atlas = new SpriteAtlas();
  let manifest: SpriteManifest;
  try {
    const res = await fetcher(`${base}sprites/manifest.json`);
    if (!res.ok) return atlas;
    manifest = (await res.json()) as SpriteManifest;
  } catch {
    return atlas;
  }
  const url = (path: string) => `${base}sprites/${path}`;
  const jobs: Promise<void>[] = [];
  for (const s of Array.isArray(manifest?.sprites) ? manifest.sprites : []) {
    const kind = s.kind;
    if (!kind) continue;
    for (const dir of FACINGS) {
      const still = s.frames?.[dir];
      if (still)
        jobs.push(load(url(still)).then((img) => void (img && atlas.addStill(kind, dir, img))));
      for (const anim of SPRITE_ANIMATIONS) {
        const clip = s.animations?.[anim];
        (clip?.frames?.[dir] ?? []).forEach((path, i) =>
          jobs.push(
            load(url(path)).then(
              (img) => void (img && atlas.addFrame(kind, anim, dir, i, img, clip!.fps)),
            ),
          ),
        );
      }
    }
  }
  await Promise.all(jobs.map((j) => j.catch(() => undefined)));
  return atlas;
}

/**
 * Draws a sprite body centred on the origin of an already-translated context (the classic
 * enemy painter has moved to the enemy and applied its bob). Pixel-crisp at any scale.
 */
export function drawSpriteBody(
  c: CanvasRenderingContext2D,
  img: CanvasImageSource,
  size: number,
): void {
  const smoothing = c.imageSmoothingEnabled;
  c.imageSmoothingEnabled = false;
  c.drawImage(img, -size / 2, -size / 2, size, size);
  c.imageSmoothingEnabled = smoothing;
}
