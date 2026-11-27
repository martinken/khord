<script>
  import { createEventDispatcher } from 'svelte';
  import { settings } from '../stores/settings.js';
  import { version } from '../../package.json';

  export let pwaState = {};
  export let onInstall = () => {};
  export let onCheckForUpdate = () => {};
  export let onApplyUpdate = () => {};

  const appVersion = import.meta.env.APP_VERSION ?? version;
  const appBuildId = import.meta.env.APP_BUILD_ID;
  const versionLabel = `v${appVersion}`;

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

  function formatTimestamp(value) { return value ? new Date(value).toLocaleString() : 'Never'; }
  function messageForUpdateState(state) {
    if (state.updateAvailable) return `Version ${state.serverVersion ?? 'new'} is ready to install.`;
    if (state.updateStatus === 'checking') {
      if (state.checkStage === 'checking-server') return 'Contacting the server for version information…';
      if (state.checkStage === 'finding-worker') return 'Finding the iOS update service…';
      if (state.checkStage === 'checking-worker') return 'Asking iOS to download the latest app…';
      if (state.checkStage === 'installing-worker') return 'iOS is preparing the update…';
      return 'Starting the update check…';
    }
    if (state.updateStatus === 'current') return state.warning
      ? `Version ${appVersion} matches the server, but the iOS update service reported: ${state.warning.message}`
      : `Version ${appVersion} is up to date.`;
    if (state.updateStatus === 'offline') return 'This device reports that it is offline. Connect to the internet and try again.';
    if (state.updateStatus === 'unavailable') return `Update checking is unavailable: ${state.error?.message ?? 'service workers are not available.'}`;
    if (state.updateStatus === 'error') {
      const available = state.serverUpdateAvailable && state.serverVersion ? `Version ${state.serverVersion} is available, but iOS could not prepare it. ` : '';
      return `${available}${state.error?.message ?? 'The update check failed for an unknown reason.'}`;
    }
    return `Current version: ${appVersion}`;
  }

  $: updateMessage = messageForUpdateState(pwaState);
  $: updateFailed = ['error', 'offline', 'unavailable'].includes(pwaState.updateStatus);
  $: diagnosticLog = JSON.stringify(pwaState.diagnostics ?? [], null, 2);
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

    <section class="app-section">
      <div class="section-label">Install &amp; Updates</div>
      <div id="update-status" class="update-message" class:error-message={updateFailed} role="status" aria-live="polite">{updateMessage}</div>
      <div class="options">
        {#if !pwaState.installed}
          <button class="option-btn" on:click={() => { dispatch('close'); onInstall(); }}>Install Khord</button>
        {/if}
        {#if pwaState.updateAvailable}
          <button class="option-btn active" on:click={onApplyUpdate}>Update now</button>
        {:else}
          <button class="option-btn" aria-describedby="update-status" disabled={pwaState.updateStatus === 'checking'} on:click={onCheckForUpdate}>
            {pwaState.updateStatus === 'checking' ? 'Checking…' : 'Check for updates'}
          </button>
        {/if}
      </div>
      {#if pwaState.installed}<div class="installed-label">Installed app</div>{/if}
      <div class="checked-label">Last completed check: {formatTimestamp(pwaState.lastCheckedAt)}</div>
      <details class="diagnostics">
        <summary>Update diagnostics</summary>
        <dl>
          <div><dt>Running version</dt><dd>{appVersion}</dd></div>
          <div><dt>Running build</dt><dd><code>{appBuildId}</code></dd></div>
          <div><dt>Server version</dt><dd>{pwaState.serverVersion ?? 'Not received'}</dd></div>
          <div><dt>Server build</dt><dd><code>{pwaState.serverBuildId ?? 'Not received'}</code></dd></div>
          <div><dt>Result</dt><dd>{pwaState.lastCheckResult ?? pwaState.updateStatus ?? 'idle'}</dd></div>
          <div><dt>Stage</dt><dd>{pwaState.checkStage ?? 'idle'}</dd></div>
          <div><dt>Duration</dt><dd>{pwaState.lastCheckDurationMs == null ? 'Not completed' : `${pwaState.lastCheckDurationMs} ms`}</dd></div>
          <div><dt>Worker support</dt><dd>{pwaState.serviceWorkerSupported ? 'Yes' : 'No'}</dd></div>
          <div><dt>Worker registered</dt><dd>{pwaState.serviceWorkerRegistered ? 'Yes' : 'No'}</dd></div>
          <div><dt>Worker script</dt><dd><code>{pwaState.serviceWorkerUrl ?? 'None'}</code></dd></div>
          <div><dt>Worker scope</dt><dd><code>{pwaState.serviceWorkerScope ?? 'None'}</code></dd></div>
          <div><dt>Controller</dt><dd><code>{pwaState.controllerUrl ?? 'None'}</code></dd></div>
          {#if pwaState.error}<div><dt>Error</dt><dd><code>{pwaState.error.code}</code>: {pwaState.error.message}</dd></div>{/if}
          {#if pwaState.warning}<div><dt>Warning</dt><dd><code>{pwaState.warning.code}</code>: {pwaState.warning.message}</dd></div>{/if}
        </dl>
        <details class="diagnostic-log"><summary>Diagnostic event log</summary><pre>{diagnosticLog}</pre></details>
      </details>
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
    max-height: calc(100dvh - 2rem);
    overflow-y: auto;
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
  .app-section {
    border-top: 1px solid var(--border);
    padding-top: var(--spacing-md);
  }
  .update-message {
    color: var(--text-secondary);
    font-size: var(--fs-list-sub);
    line-height: 1.4;
  }
  .error-message { color: var(--danger, #ff6b6b); font-weight: 600; }
  .option-btn:disabled {
    cursor: wait;
    opacity: .6;
  }
  .installed-label, .checked-label {
    color: var(--success);
    font-size: var(--fs-list-sub);
  }
  .diagnostics { border: 1px solid var(--border); border-radius: var(--radius); padding: var(--spacing-sm); color: var(--text-secondary); font-size: 12px; }
  .diagnostics summary { cursor: pointer; font-weight: 600; }
  .diagnostics dl { display: grid; gap: 5px; margin-bottom: 0; }
  .diagnostics dl div { display: grid; grid-template-columns: 92px minmax(0, 1fr); gap: 7px; }
  .diagnostics dt { font-weight: 600; }
  .diagnostics dd { margin: 0; overflow-wrap: anywhere; }
  .diagnostic-log { margin-top: var(--spacing-sm); }
  .diagnostic-log pre { max-height: 160px; overflow: auto; white-space: pre-wrap; font-size: 10px; }
</style>
