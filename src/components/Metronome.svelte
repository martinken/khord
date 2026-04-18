<script>
  import { onDestroy } from 'svelte';

  export let tempo = null;
  export let isPlaying = false;

  let activeBeat = -1;
  let rafId = null;
  let startTime = 0;

  $: if (isPlaying && tempo) {
    start();
  } else {
    stop();
  }

  function start() {
    startTime = performance.now();
    activeBeat = 0;
    if (rafId) cancelAnimationFrame(rafId);
    tick();
  }

  function stop() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    activeBeat = -1;
  }

  function tick() {
    const elapsed = (performance.now() - startTime) / 1000;
    const beatDuration = 60 / tempo;
    activeBeat = Math.floor(elapsed / beatDuration) % 4;
    rafId = requestAnimationFrame(tick);
  }

  onDestroy(() => {
    if (rafId) cancelAnimationFrame(rafId);
  });
</script>

<div class="metronome" class:disabled={!tempo}>
  {#if tempo}
    <div class="beats">
      {#each [0, 1, 2, 3] as beat}
        <div
          class="dot"
          class:active={activeBeat === beat}
          class:downbeat={beat === 0 && activeBeat === 0}
        ></div>
      {/each}
    </div>
    <span class="tempo-label">{tempo}</span>
  {:else}
    <span class="no-tempo">No tempo</span>
  {/if}
</div>

<style>
  .metronome {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--spacing-sm);
    padding: var(--spacing-xs) var(--spacing-sm);
    min-height: 36px;
  }
  .disabled {
    opacity: 0.3;
  }
  .beats {
    display: flex;
    gap: 14px;
    align-items: center;
  }
  .dot {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: var(--text-secondary);
    opacity: 0.25;
    transition: all 0.06s ease;
  }
  .dot.active {
    background: var(--accent);
    opacity: 1;
    transform: scale(1.3);
  }
  .dot.downbeat {
    background: var(--accent-hover);
    transform: scale(1.5);
  }
  .tempo-label {
    font-size: 12px;
    color: var(--text-secondary);
    min-width: 30px;
  }
  .no-tempo {
    font-size: 13px;
    color: var(--text-secondary);
  }
</style>
