<script>
  import { onDestroy, onMount } from 'svelte';
  import { registerSW } from 'virtual:pwa-register';
  import { navigation } from './stores/navigation.js';
  import { settings } from './stores/settings.js';
  import Library from './views/Library.svelte';
  import Setlist from './views/Setlist.svelte';
  import Song from './views/Song.svelte';
  import PwaInstallDialog from './components/PwaInstallDialog.svelte';
  import { createPwaService } from './services/pwa-service.js';

  const pwaService = createPwaService({
    registerSW,
    appName: 'Khord',
    appVersion: import.meta.env.APP_VERSION,
    appBuildId: import.meta.env.APP_BUILD_ID
  });
  let updatePromptDismissed = false;
  let installPromptDismissed = false;
  let installInstructionsOpen = false;
  let installInstructionPlatform = 'other';

  onMount(() => {
    settings.load();
    pwaService.start({
      onUpdateReady() { updatePromptDismissed = false; }
    });
  });

  onDestroy(() => pwaService.stop());

  async function installApp() {
    const result = await pwaService.install();
    if (result.status === 'instructions') {
      installInstructionPlatform = result.platform;
      installInstructionsOpen = true;
    } else if (result.status === 'dismissed') {
      installPromptDismissed = true;
    }
  }

  async function checkForUpdates() {
    await pwaService.checkForUpdate({ force: true });
  }

  async function updateApp() {
    await pwaService.applyUpdate();
  }

  $: document.documentElement.dataset.fontSize = $settings.fontSize ?? 'medium';
  $: document.documentElement.dataset.scheme = $settings.colorScheme ?? 'graphite';
  $: document.documentElement.dataset.lyricsFont = $settings.lyricsFont ?? 'courier';
</script>

{#if $navigation.view === 'library'}
  <Library
    pwaState={$pwaService}
    onInstall={installApp}
    onCheckForUpdate={checkForUpdates}
    onApplyUpdate={updateApp}
  />
{:else if $navigation.view === 'setlist'}
  <Setlist setlistId={$navigation.setlistId} />
{:else if $navigation.view === 'song'}
  <Song
    songId={$navigation.songId}
    setlistId={$navigation.setlistId}
    pwaState={$pwaService}
    onInstall={installApp}
    onCheckForUpdate={checkForUpdates}
    onApplyUpdate={updateApp}
  />
{/if}

<PwaInstallDialog bind:open={installInstructionsOpen} platform={installInstructionPlatform} />

{#if $pwaService.updateAvailable && !updatePromptDismissed}
  <aside class="pwa-prompt" role="status">
    <span>A Khord update is ready.</span>
    <button class="primary" on:click={updateApp}>Update now</button>
    <button class="ghost" on:click={() => (updatePromptDismissed = true)}>Later</button>
  </aside>
{:else if !$pwaService.installed && !installPromptDismissed}
  <aside class="pwa-prompt" role="status">
    <span>Install Khord for quick access and offline use.</span>
    <button class="primary" on:click={installApp}>Install Khord</button>
    <button class="ghost" on:click={() => (installPromptDismissed = true)}>Not now</button>
  </aside>
{/if}

<style>
  .pwa-prompt {
    position: fixed;
    z-index: 70;
    right: 1rem;
    bottom: 1rem;
    display: flex;
    align-items: center;
    gap: .6rem;
    border: 1px solid var(--accent);
    border-radius: 16px;
    background: var(--bg-secondary);
    padding: .7rem;
    box-shadow: 0 8px 24px rgba(0, 0, 0, .28);
  }

  .pwa-prompt .primary {
    background: var(--accent);
    color: #fff;
  }

  .pwa-prompt .ghost {
    color: var(--text-secondary);
  }

  @media (max-width: 720px) {
    .pwa-prompt {
      left: 1rem;
      right: 1rem;
      bottom: calc(1rem + env(safe-area-inset-bottom));
      flex-wrap: wrap;
    }

    .pwa-prompt span { flex: 1 0 100%; }
  }
</style>
