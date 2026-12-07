/**
 * Browser-local, cosmetic art style choice. Deliberately outside the save format and the
 * settings object, so it never reaches saves, compatibility hashes or the simulation.
 */
import type { ArtStyle } from '../render/sprites';

export const ART_STYLE_KEY = 'last-spire:art-style';

function defaultStorage(): Storage | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

export function readArtStyle(
  storage: Pick<Storage, 'getItem'> | undefined = defaultStorage(),
): ArtStyle {
  try {
    return storage?.getItem(ART_STYLE_KEY) === 'classic' ? 'classic' : 'sprites';
  } catch {
    return 'sprites';
  }
}

export function writeArtStyle(
  style: ArtStyle,
  storage: Pick<Storage, 'setItem'> | undefined = defaultStorage(),
): void {
  try {
    storage?.setItem(ART_STYLE_KEY, style === 'classic' ? 'classic' : 'sprites');
  } catch {
    // Private windows or blocked storage: the choice lasts for this page only.
  }
}
