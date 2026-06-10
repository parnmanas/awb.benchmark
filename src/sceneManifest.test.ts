import { describe, expect, it } from 'vitest';
import { getSceneTotals, sceneManifest } from './sceneManifest';

describe('scene manifest', () => {
  it('matches the requested benchmark asset coverage', () => {
    expect(sceneManifest.terrainMeters).toEqual({ width: 500, depth: 500 });
    expect(getSceneTotals()).toEqual({
      treeTypes: 3,
      treeVariants: 9,
      rockTypes: 5,
      rockVariants: 10,
      characterTypes: 1,
      monsterTypes: 5,
      monsterVariants: 10,
    });
  });

  it('keeps every procedural variant uniquely identifiable', () => {
    const variantIds = [
      ...Object.values(sceneManifest.trees).flat(),
      ...Object.values(sceneManifest.rocks).flat(),
      ...sceneManifest.characters.dummy,
      ...Object.values(sceneManifest.monsters).flat(),
    ].map((variant) => variant.id);

    expect(new Set(variantIds).size).toBe(variantIds.length);
  });
});
