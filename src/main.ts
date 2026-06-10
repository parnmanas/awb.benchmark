import './style.css';
import { getSceneTotals, sceneManifest } from './sceneManifest';
import { createBenchmarkScene } from './world';

const app = document.querySelector<HTMLDivElement>('#app');

if (!app) {
  throw new Error('Missing #app root');
}

const totals = getSceneTotals();

app.innerHTML = `
  <main class="scene-shell">
    <div id="scene-root" aria-label="Web3D terrain scene"></div>
    <section class="hud">
      <h1>Benchmark Codex Web3D Scene</h1>
      <div class="hud-grid">
        <div class="metric"><span>Terrain</span><strong>${sceneManifest.terrainMeters.width}m x ${sceneManifest.terrainMeters.depth}m</strong></div>
        <div class="metric"><span>Trees</span><strong>${totals.treeTypes} types / ${totals.treeVariants} variants</strong></div>
        <div class="metric"><span>Rocks</span><strong>${totals.rockTypes} types / ${totals.rockVariants} variants</strong></div>
        <div class="metric"><span>Characters</span><strong>1 dummy / ${totals.monsterTypes} monster types</strong></div>
      </div>
      <p class="hint">Drag to orbit, scroll to zoom, inspect generated Web3D assets across the full terrain.</p>
    </section>
  </main>
`;

const sceneRoot = document.querySelector<HTMLDivElement>('#scene-root');

if (!sceneRoot) {
  throw new Error('Missing #scene-root');
}

createBenchmarkScene(sceneRoot);
