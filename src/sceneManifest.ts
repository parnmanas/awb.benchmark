export type TreeKind = 'pine' | 'willow' | 'bamboo';
export type RockKind = 'granite_spire' | 'basalt_block' | 'moss_boulder' | 'slate_slab' | 'river_stone';
export type MonsterKind =
  | 'raider'
  | 'armored_brute'
  | 'crawler'
  | 'horned_beast'
  | 'wisp';

export interface VariantSpec {
  id: string;
  scale: number;
  tint: string;
}

export interface SceneManifest {
  terrainMeters: {
    width: number;
    depth: number;
  };
  trees: Record<TreeKind, VariantSpec[]>;
  rocks: Record<RockKind, VariantSpec[]>;
  characters: {
    dummy: VariantSpec[];
  };
  monsters: Record<MonsterKind, VariantSpec[]>;
}

export const sceneManifest: SceneManifest = {
  terrainMeters: {
    width: 500,
    depth: 500,
  },
  trees: {
    pine: [
      { id: 'pine_tall_dark', scale: 1.15, tint: '#274d2d' },
      { id: 'pine_wide_blue', scale: 0.95, tint: '#315a45' },
      { id: 'pine_young_light', scale: 0.72, tint: '#3f6d38' },
    ],
    willow: [
      { id: 'willow_low_gold', scale: 0.9, tint: '#6f7a3f' },
      { id: 'willow_full_green', scale: 1.1, tint: '#4f6f36' },
      { id: 'willow_bent_olive', scale: 1.0, tint: '#697a4a' },
    ],
    bamboo: [
      { id: 'bamboo_sparse', scale: 0.9, tint: '#4c8a44' },
      { id: 'bamboo_dense', scale: 1.08, tint: '#5a9e4f' },
      { id: 'bamboo_young', scale: 0.76, tint: '#72aa54' },
    ],
  },
  rocks: {
    granite_spire: [
      { id: 'granite_spire_small', scale: 0.7, tint: '#8d9089' },
      { id: 'granite_spire_large', scale: 1.25, tint: '#747873' },
    ],
    basalt_block: [
      { id: 'basalt_block_flat', scale: 0.85, tint: '#50545a' },
      { id: 'basalt_block_heavy', scale: 1.35, tint: '#3f454b' },
    ],
    moss_boulder: [
      { id: 'moss_boulder_round', scale: 1.0, tint: '#686f58' },
      { id: 'moss_boulder_split', scale: 1.2, tint: '#5f684e' },
    ],
    slate_slab: [
      { id: 'slate_slab_low', scale: 0.8, tint: '#5c6470' },
      { id: 'slate_slab_tilted', scale: 1.15, tint: '#4d5661' },
    ],
    river_stone: [
      { id: 'river_stone_pebble', scale: 0.6, tint: '#9a9688' },
      { id: 'river_stone_cluster', scale: 1.05, tint: '#837f73' },
    ],
  },
  characters: {
    dummy: [{ id: 'dummy_explorer', scale: 1, tint: '#4d87b8' }],
  },
  monsters: {
    raider: [
      { id: 'raider_scout', scale: 0.95, tint: '#9b5342' },
      { id: 'raider_elite', scale: 1.12, tint: '#744236' },
    ],
    armored_brute: [
      { id: 'brute_guard', scale: 1.25, tint: '#75606a' },
      { id: 'brute_champion', scale: 1.45, tint: '#5c5261' },
    ],
    crawler: [
      { id: 'crawler_low', scale: 0.85, tint: '#7f4e78' },
      { id: 'crawler_long', scale: 1.1, tint: '#674064' },
    ],
    horned_beast: [
      { id: 'horned_beast_brown', scale: 1.1, tint: '#77503b' },
      { id: 'horned_beast_black', scale: 1.3, tint: '#463b35' },
    ],
    wisp: [
      { id: 'wisp_blue', scale: 0.75, tint: '#6fc2e8' },
      { id: 'wisp_green', scale: 0.9, tint: '#84d1a0' },
    ],
  },
};

export function getSceneTotals(manifest: SceneManifest = sceneManifest) {
  return {
    treeTypes: Object.keys(manifest.trees).length,
    treeVariants: Object.values(manifest.trees).flat().length,
    rockTypes: Object.keys(manifest.rocks).length,
    rockVariants: Object.values(manifest.rocks).flat().length,
    characterTypes: Object.keys(manifest.characters).length,
    monsterTypes: Object.keys(manifest.monsters).length,
    monsterVariants: Object.values(manifest.monsters).flat().length,
  };
}
