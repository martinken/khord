<script>
  import { createEventDispatcher } from 'svelte';
  import { settings } from '../stores/settings.js';
  import { version } from '../../package.json';

  const versionLabel = `v${version}`;

  const dispatch = createEventDispatcher();
  const sizes = ['small', 'medium', 'large'];
  const schemes = [
    { id: 'graphite', label: 'Graphite' },
    { id: 'nordic',   label: 'Nordic'   },
    { id: 'linen',    label: 'Linen'    },
  ];
  const fonts = [
    { id: 'courier',   label: 'Courier',   stack: "'Courier New', monospace" },
    { id: 'georgia',   label: 'Georgia',   stack: 'Georgia, serif' },
    { id: 'palatino',  label: 'Palatino',  stack: "'Palatino Linotype', Palatino, serif" },
    { id: 'verdana',   label: 'Verdana',   stack: 'Verdana, Geneva, sans-serif' },
    { id: 'trebuchet', label: 'Trebuchet', stack: "'Trebuchet MS', sans-serif" },
    { id: 'arial',     label: 'Arial',     stack: 'Arial, Helvetica, sans-serif' },
  ];
</script>

<!-- svelte-ignore a11y-click-events-have-key-events -->
<!-- svelte-ignore a11y-no-static-element-interactions -->
<div class="overlay" on:click={() => dispatch('close')}>
  <div class="dialog" on:click|stopPropagation>
    <div class="dialog-header">
      <h2>Settings</h2>
      <span class="version-label">{versionLabel}</span>
    </div>

    <section>
      <div class="section-label">Font Size</div>
      <div class="options">
        {#each sizes as size}
          <button
            class="option-btn"
            class:active={$settings.fontSize === size}
            on:click={() => settings.setFontSize(size)}
          >{size.charAt(0).toUpperCase() + size.slice(1)}</button>
        {/each}
      </div>
    </section>

    <section>
      <div class="section-label">Chords</div>
      <div class="options">
        <button class="option-btn" class:active={$settings.showChords} on:click={() => settings.setShowChords(true)}>Show</button>
        <button class="option-btn" class:active={!$settings.showChords} on:click={() => settings.setShowChords(false)}>Hide</button>
      </div>
    </section>

    <section>
      <div class="section-label">Theme</div>
      <div class="options">
        {#each schemes as scheme}
          <button
            class="option-btn"
            class:active={$settings.colorScheme === scheme.id}
            on:click={() => settings.setColorScheme(scheme.id)}
          >{scheme.label}</button>
        {/each}
      </div>
    </section>

    <section>
      <div class="section-label">Lyrics Font</div>
      <div class="font-grid">
        {#each fonts as font}
          <button
            class="font-btn"
            class:active={$settings.lyricsFont === font.id}
            style="font-family: {font.stack}"
            on:click={() => settings.setLyricsFont(font.id)}
          >{font.label}</button>
        {/each}
      </div>
    </section>

    <section>
      <div class="section-label">Auto Start Metronome</div>
      <div class="options">
        <button class="option-btn" class:active={$settings.autoStartMetronome} on:click={() => settings.setAutoStartMetronome(true)}>On</button>
        <button class="option-btn" class:active={!$settings.autoStartMetronome} on:click={() => settings.setAutoStartMetronome(false)}>Off</button>
      </div>
    </section>

    <button class="done-btn" on:click={() => dispatch('close')}>Done</button>
  </div>
</div>

<style>
  .overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.65);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 2000;
  }
  .dialog {
    background: var(--bg-secondary);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    width: 90%;
    max-width: 360px;
    padding: var(--spacing-lg);
    display: flex;
    flex-direction: column;
    gap: var(--spacing-lg);
  }
  .dialog-header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
  }
  h2 {
    font-size: var(--fs-list-label);
    font-weight: 700;
  }
  .version-label {
    font-size: 10px;
    color: var(--text-secondary);
    opacity: 0.55;
    font-variant-numeric: tabular-nums;
  }
  section {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-sm);
  }
  .section-label {
    font-size: var(--fs-list-sub);
    color: var(--text-secondary);
    text-transform: uppercase;
    letter-spacing: 0.5px;
    font-weight: 600;
  }
  .options {
    display: flex;
    gap: var(--spacing-sm);
  }
  .option-btn {
    flex: 1;
    padding: var(--spacing-sm) var(--spacing-md);
    background: var(--bg-hover);
    border-radius: var(--radius);
    font-size: var(--fs-list-sub);
    color: var(--text-secondary);
    font-weight: 500;
  }
  .option-btn.active {
    background: var(--accent);
    color: white;
    font-weight: 600;
  }
  .done-btn {
    padding: var(--spacing-md);
    background: var(--bg-surface);
    border-radius: var(--radius);
    color: var(--text-primary);
    font-weight: 600;
    font-size: var(--fs-list-sub);
    text-align: center;
  }
  .font-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--spacing-sm);
  }
  .font-btn {
    padding: var(--spacing-sm) var(--spacing-md);
    background: var(--bg-hover);
    border-radius: var(--radius);
    font-size: 15px;
    color: var(--text-secondary);
    font-weight: 500;
    text-align: center;
  }
  .font-btn.active {
    background: var(--accent);
    color: white;
    font-weight: 600;
  }
</style>
