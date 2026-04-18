<script>
  import { onDestroy } from 'svelte';

  export let tempo = null;
  export let isPlaying = false;

  const PUCK_W = 38;
  let trackEl;
  let puckLeft = 0;
  let rafId = null;
  let startTime = null;

  // Restart/stop animation whenever tempo or isPlaying changes
  $: handleState(tempo, isPlaying);

  function handleState(t, playing) {
    if (t && playing) {
      if (!startTime) startTime = performance.now();
      if (!rafId) loop();
    } else {
      stopAnim();
    }
  }

  function stopAnim() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    startTime = null;
    puckLeft = 0;
  }

  function loop() {
    const trackW = trackEl ? trackEl.clientWidth : 300;
    const maxLeft = Math.max(0, trackW - PUCK_W);
    const elapsed = (performance.now() - startTime) / 1000;
    // One full swing (left->right->left) takes 2 beats
    const period = (60 / tempo) * 2;
    const phase = (elapsed % period) / period;
    // Cosine easing: puck decelerates at walls, fastest in the middle
    puckLeft = (0.5 - 0.5 * Math.cos(phase * Math.PI * 2)) * maxLeft;
    rafId = requestAnimationFrame(loop);
  }

  onDestroy(() => {
    if (rafId) cancelAnimationFrame(rafId);
  });
</script>

<div class="metro-wrap" class:disabled={!tempo}>
  <div class="track" bind:this={trackEl}>
    {#if tempo}
      <div class="wall wall-l"></div>
      <div class="wall wall-r"></div>
      <div class="beat-mark" style="left:25%"></div>
      <div class="beat-mark" style="left:50%"></div>
      <div class="beat-mark" style="left:75%"></div>
      <div class="puck" style="left:{puckLeft}px"></div>
    {:else}
      <div class="no-tempo">No tempo</div>
    {/if}
  </div>
</div>

<style>
  .metro-wrap {
    padding: 5px 12px 6px;
  }
  .disabled {
    opacity: 0.35;
  }
  .track {
    position: relative;
    height: 20px;
    background: var(--bg-primary);
    border-radius: 10px;
    border: 1px solid var(--border);
    overflow: hidden;
  }
  .wall {
    position: absolute;
    top: 0; bottom: 0;
    width: 4px;
    background: var(--text-directive);
  }
  .wall-l { left: 0; border-radius: 10px 0 0 10px; }
  .wall-r { right: 0; border-radius: 0 10px 10px 0; }
  .beat-mark {
    position: absolute;
    top: 25%; bottom: 25%;
    width: 1px;
    background: var(--border);
    transform: translateX(-50%);
  }
  .puck {
    position: absolute;
    top: 2px;
    width: 38px;
    height: 16px;
    border-radius: 8px;
    background: var(--accent);
    box-shadow: 0 0 8px rgba(233, 69, 96, 0.6);
  }
  .no-tempo {
    font-size: 11px;
    color: var(--text-secondary);
    text-align: center;
    line-height: 20px;
  }
</style>
