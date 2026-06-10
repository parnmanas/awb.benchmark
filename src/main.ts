import './style.css';

const app = document.querySelector<HTMLDivElement>('#app');

if (!app) {
  throw new Error('Missing #app root');
}

app.innerHTML = `
  <main class="scene-shell">
    <section class="hud">
      <h1>Benchmark Codex Web3D Scene</h1>
      <div class="hud-grid">
        <div class="metric"><span>Terrain</span><strong>500m x 500m</strong></div>
        <div class="metric"><span>Status</span><strong>Scene loading</strong></div>
      </div>
    </section>
  </main>
`;
