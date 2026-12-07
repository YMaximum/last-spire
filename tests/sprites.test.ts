import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';
import { ArenaRenderer } from '../src/render/arena';
import {
  FACINGS,
  SPRITE_ANIMATIONS,
  SpriteAtlas,
  drawSpriteBody,
  facing,
  frameAt,
  loadSpriteAtlas,
  type SpriteManifest,
} from '../src/render/sprites';
import type { Enemy, Settings } from '../src/model/shared';

const ROOT = join(__dirname, '..');
const SPRITES = join(ROOT, 'public', 'sprites');

function enemy(over: Partial<Enemy> = {}): Enemy {
  return {
    id: 7,
    kind: 'swarmer',
    x: 300,
    y: 200,
    hp: 10,
    maxHp: 10,
    speed: 60,
    damage: 1,
    radius: 9,
    armor: 0,
    attackCd: 1,
    burn: 0,
    poison: 0,
    chill: 0,
    mark: 0,
    stun: 0,
    vx: 0,
    vy: 0,
    reward: 1,
    ...over,
  } as Enemy;
}

/** Recording 2D context: every method call and property write, in order. */
function recorder() {
  const calls: string[] = [];
  const target: Record<string, unknown> = { imageSmoothingEnabled: true };
  const c = new Proxy(target, {
    get: (t, name) =>
      name in t
        ? t[name as string]
        : (...args: unknown[]) => {
            calls.push(
              `${String(name)}(${args.map((a) => (typeof a === 'object' ? 'obj' : String(a))).join(',')})`,
            );
          },
    set: (t, name, value) => {
      calls.push(`${String(name)}=${String(value)}`);
      t[name as string] = value;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
  return { c, calls };
}

describe('facing', () => {
  it.each([
    [{ vx: 0, vy: 5 }, 'south'],
    [{ vx: 0, vy: -5 }, 'north'],
    [{ vx: 5, vy: 1 }, 'east'],
    [{ vx: -5, vy: 1 }, 'west'],
    [{ vx: 3, vy: 3 }, 'south'],
    [{ vx: -3, vy: -3 }, 'north'],
  ] as const)('moving %o faces %s', (v, dir) => {
    expect(facing({ x: 100, y: 100, ...v })).toBe(dir);
  });

  it('faces the spire when standing still, and south on the spire itself', () => {
    expect(facing({ x: 900, y: 400, vx: 0, vy: 0 })).toBe('west');
    expect(facing({ x: 100, y: 400, vx: 0, vy: 0 })).toBe('east');
    expect(facing({ x: 500, y: 50, vx: 0, vy: 0 })).toBe('south');
    expect(facing({ x: 500, y: 700, vx: 0, vy: 0 })).toBe('north');
    expect(facing({ x: 500, y: 400, vx: 0, vy: 0 })).toBe('south');
    expect(facing({ x: 100, y: 400, vx: NaN, vy: 0 })).toBe('east');
  });
});

describe('frameAt', () => {
  it('loops at the clip rate', () => {
    expect([0, 0.09, 0.1, 0.75, 0.8, 1.6].map((t) => frameAt(8, t, 10, false))).toEqual([
      0, 0, 1, 7, 0, 0,
    ]);
  });
  it('holds frame 0 for reduced motion, single frames and bad input', () => {
    expect(frameAt(8, 0.55, 10, true)).toBe(0);
    expect(frameAt(1, 3, 10, false)).toBe(0);
    expect(frameAt(8, NaN, 10, false)).toBe(0);
    expect(frameAt(8, 3, 0, false)).toBe(0);
    expect(frameAt(8, -2, 10, false)).toBe(0);
  });
});

describe('SpriteAtlas', () => {
  const img = (name: string) => ({ name }) as unknown as HTMLImageElement;
  function atlas() {
    const a = new SpriteAtlas();
    for (const dir of FACINGS) {
      a.addStill('swarmer', dir, img(`still-${dir}`));
      for (let i = 0; i < 8; i++)
        a.addFrame('swarmer', 'walk', dir, i, img(`walk-${dir}-${i}`), 10);
      for (let i = 0; i < 4; i++) a.addFrame('swarmer', 'idle', dir, i, img(`idle-${dir}-${i}`), 6);
    }
    return a;
  }
  const name = (i: HTMLImageElement | null) => (i as unknown as { name: string } | null)?.name;

  it('walks when moving, idles when still or stunned, and has nothing for other kinds', () => {
    const a = atlas();
    expect(name(a.frame(enemy({ vx: 5, vy: 0 }), 0, true))).toBe('walk-east-0');
    expect(name(a.frame(enemy({ y: 400 }), 0, true))).toBe('idle-east-0');
    expect(name(a.frame(enemy({ vx: 0, vy: 5, stun: 1 }), 0, true))).toBe('idle-south-0');
    expect(a.frame(enemy({ kind: 'armored' }), 0, false)).toBeNull();
  });

  it('desynchronises enemies by id without touching state', () => {
    const a = atlas();
    const e1 = enemy({ id: 1, vx: 0, vy: 5 }),
      e2 = enemy({ id: 2, vx: 0, vy: 5 });
    const before = JSON.stringify([e1, e2]);
    expect(name(a.frame(e1, 1, false))).not.toBe(name(a.frame(e2, 1, false)));
    expect(JSON.stringify([e1, e2])).toBe(before);
  });

  it('skips a clip with a missing frame and falls back to the still', () => {
    const a = new SpriteAtlas();
    a.addFrame('swarmer', 'walk', 'south', 1, img('walk-1'), 10);
    a.addStill('swarmer', 'south', img('still-south'));
    expect(name(a.frame(enemy({ vx: 0, vy: 5 }), 0, false))).toBe('still-south');
    expect(name(a.frame(enemy({ x: 500, y: 100, vx: 5, vy: 0 }), 0, false))).toBe('still-south');
  });
});

describe('loadSpriteAtlas', () => {
  const manifest: SpriteManifest = JSON.parse(readFileSync(join(SPRITES, 'manifest.json'), 'utf8'));
  const okFetch = (async () => ({
    ok: true,
    json: async () => manifest,
  })) as unknown as typeof fetch;

  it('preloads every listed frame from the base path', async () => {
    const urls: string[] = [];
    const atlas = await loadSpriteAtlas(
      '/game/',
      okFetch,
      async (u) => (urls.push(u), { u } as unknown as HTMLImageElement),
    );
    expect(atlas.has('swarmer')).toBe(true);
    expect(urls.every((u) => u.startsWith('/game/sprites/enemies/swarmer/'))).toBe(true);
    expect(urls).toHaveLength(4 + 4 * 8 + 4 * 4);
  });

  it('never rejects: a failed manifest or failed images give classic', async () => {
    const down = (async () => {
      throw new Error('offline');
    }) as unknown as typeof fetch;
    expect((await loadSpriteAtlas('/', down)).has('swarmer')).toBe(false);
    const missing = (async () => ({ ok: false })) as unknown as typeof fetch;
    expect((await loadSpriteAtlas('/', missing)).has('swarmer')).toBe(false);
    const broken = await loadSpriteAtlas('/', okFetch, async () => null);
    expect(broken.frame(enemy(), 0, false)).toBeNull();
  });
});

/** Minimal decoder for the 8-bit RGBA, non-interlaced PNGs PixelLab exports. */
function decodePng(file: string) {
  const b = readFileSync(file);
  const w = b.readUInt32BE(16),
    h = b.readUInt32BE(20);
  expect([b[24], b[25], b[28]], `${file} must be 8-bit RGBA, not interlaced`).toEqual([8, 6, 0]);
  const idat: Buffer[] = [];
  for (let o = 8; o < b.length;) {
    const len = b.readUInt32BE(o),
      type = b.toString('ascii', o + 4, o + 8);
    if (type === 'IDAT') idat.push(b.subarray(o + 8, o + 8 + len));
    o += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idat)),
    stride = w * 4,
    px = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    for (let x = 0; x < stride; x++) {
      const v = raw[y * (stride + 1) + 1 + x],
        a = x >= 4 ? px[y * stride + x - 4] : 0,
        up = y ? px[(y - 1) * stride + x] : 0,
        ul = y && x >= 4 ? px[(y - 1) * stride + x - 4] : 0;
      const p = a + up - ul,
        pa = Math.abs(p - a),
        pb = Math.abs(p - up),
        pc = Math.abs(p - ul);
      const pred = [0, a, up, (a + up) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? up : ul][f];
      px[y * stride + x] = (v + pred) & 255;
    }
  }
  return { w, h, px };
}

describe('public/sprites/manifest.json', () => {
  const manifest: SpriteManifest & {
    sprites: (SpriteManifest['sprites'][number] & { source?: unknown })[];
  } = JSON.parse(readFileSync(join(SPRITES, 'manifest.json'), 'utf8'));
  const files = (s: SpriteManifest['sprites'][number]) => [
    ...Object.values(s.frames ?? {}),
    ...SPRITE_ANIMATIONS.flatMap((a) => Object.values(s.animations?.[a]?.frames ?? {}).flat()),
  ];

  it('is schema v2 and every sprite records its provenance', () => {
    expect(manifest.schemaVersion).toBe(2);
    for (const s of manifest.sprites) {
      expect(s.source, s.id).toBeTruthy();
      for (const a of SPRITE_ANIMATIONS)
        if (s.animations?.[a]) expect(s.animations[a]!.fps, s.id).toBeGreaterThan(0);
    }
  });

  it('lists every PNG on disk, and every listed frame matches its size and palette', () => {
    const listed = new Set(manifest.sprites.flatMap(files));
    const onDisk = (dir: string): string[] =>
      readdirSync(join(SPRITES, dir), { withFileTypes: true }).flatMap((d) =>
        d.isDirectory()
          ? onDisk(join(dir, d.name))
          : d.name.endsWith('.png')
            ? [join(dir, d.name)]
            : [],
      );
    expect(
      onDisk('.')
        .map((p) => p.replace(/\\/g, '/'))
        .sort(),
    ).toEqual([...listed].sort());
    for (const s of manifest.sprites) {
      const palette = new Set(s.palette);
      for (const f of files(s)) {
        expect(existsSync(join(SPRITES, f)), f).toBe(true);
        const { w, h, px } = decodePng(join(SPRITES, f));
        expect([w, h], f).toEqual(s.size);
        for (let i = 0; i < px.length; i += 4) {
          if (px[i + 3] === 0) continue;
          expect(px[i + 3], `${f} has semi-transparent pixels`).toBe(255);
          const hex =
            '#' +
            [px[i], px[i + 1], px[i + 2]].map((v) => v.toString(16).padStart(2, '0')).join('');
          expect(palette.has(hex), `${f} uses off-palette ${hex}`).toBe(true);
        }
      }
    }
  });
});

describe('ArenaRenderer.enemy drawBody hook (shared with frozen legacy modes)', () => {
  type Painter = {
    enemy(c: CanvasRenderingContext2D, e: Enemy, t: number, s: Settings, body?: unknown): void;
  };
  const scene = Object.create(ArenaRenderer.prototype) as Painter & { enemySprite(): unknown };
  scene.enemySprite = () => ({ classic: true });
  const settings = { reducedMotion: false } as Settings;
  const paint = (body?: unknown, e = enemy({ hp: 5, burn: 1, chill: 1 })) => {
    const { c, calls } = recorder();
    scene.enemy(c, e, 1.25, settings, body);
    return calls;
  };

  it('paints classic exactly as before when no hook is given or the hook declines', () => {
    const classic = paint();
    expect(classic.filter((x) => x.startsWith('drawImage'))).toHaveLength(1);
    expect(paint(() => false)).toEqual(classic);
  });

  it('lets the hook replace only the body; shadow, status marks and health bar stay', () => {
    const classic = paint();
    const seen: unknown[] = [];
    const sprite = paint((c: CanvasRenderingContext2D, e: Enemy, size: number) => {
      seen.push(e.kind, size);
      drawSpriteBody(c, { sprite: true } as unknown as CanvasImageSource, size);
      return true;
    });
    expect(seen).toEqual(['swarmer', 9 * 3.2]);
    const strip = (log: string[]) =>
      log.filter((x) => !/^(drawImage|imageSmoothingEnabled)/.test(x));
    expect(strip(sprite)).toEqual(strip(classic));
    expect(sprite).toContain(`drawImage(obj,${-14.4},${-14.4},28.8,28.8)`);
  });

  it('keeps the runner mirror for the classic body only', () => {
    const runner = enemy({ kind: 'runner', x: 800 });
    expect(paint(undefined, runner)).toContain('scale(-1,1)');
    expect(paint(() => true, runner)).not.toContain('scale(-1,1)');
  });
});
