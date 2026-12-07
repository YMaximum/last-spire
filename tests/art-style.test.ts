// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ART_STYLE_KEY, readArtStyle, writeArtStyle } from '../src/ui/art-style';

afterEach(() => localStorage.clear());

describe('art style preference', () => {
  it('defaults to Sprites and round-trips through localStorage', () => {
    expect(readArtStyle()).toBe('sprites');
    writeArtStyle('classic');
    expect(localStorage.getItem(ART_STYLE_KEY)).toBe('classic');
    expect(readArtStyle()).toBe('classic');
    writeArtStyle('sprites');
    expect(readArtStyle()).toBe('sprites');
  });

  it('treats unknown stored values as Sprites', () => {
    localStorage.setItem(ART_STYLE_KEY, '<img onerror=alert(1)>');
    expect(readArtStyle()).toBe('sprites');
  });

  it('survives blocked storage without throwing', () => {
    const blocked = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(readArtStyle(blocked)).toBe('sprites');
    expect(() => writeArtStyle('classic', blocked)).not.toThrow();
    expect(readArtStyle(undefined)).toBe('sprites');
  });
});

describe('presentation boundary', () => {
  const src = (p: string) => readFileSync(join(__dirname, '..', p), 'utf8');

  it('keeps the simulation and saves unaware of sprites and the art style', () => {
    const dirs = ['src/game', 'src/persistence', 'src/model', 'src/legacy'];
    const files = (dir: string): string[] =>
      readdirSync(join(__dirname, '..', dir), { withFileTypes: true }).flatMap((d) =>
        d.isDirectory()
          ? files(join(dir, d.name))
          : d.name.endsWith('.ts')
            ? [join(dir, d.name)]
            : [],
      );
    for (const f of dirs.flatMap(files)) {
      const text = src(f);
      expect(text, f).not.toMatch(/render\/sprites|ui\/art-style|artStyle|art-style/);
    }
  });

  it('sprite code imports no game, persistence or UI modules', () => {
    const imports = [...src('src/render/sprites.ts').matchAll(/from '([^']+)'/g)].map((m) => m[1]);
    expect(imports).toEqual(['../model/shared']);
    expect(src('src/render/sprites.ts')).toMatch(
      /import type \{[^}]+\} from '\.\.\/model\/shared'/,
    );
  });
});
