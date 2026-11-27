<script>
  import { onMount, onDestroy } from 'svelte';
  import { getSong, getSetlist } from '../lib/db.js';
  import { parseSong } from '../lib/chordpro.js';
  import { navigation } from '../stores/navigation.js';
  import { playback } from '../stores/playback.js';
  import { settings } from '../stores/settings.js';
  import { swipe } from '../lib/swipe.js';
  import Metronome from '../components/Metronome.svelte';
  import SongContent from '../components/SongContent.svelte';
  import SettingsDialog from '../components/SettingsDialog.svelte';

  export let songId;
  export let setlistId = null;
  export let pwaState = {};
  export let onInstall = () => {};
  export let onCheckForUpdate = () => {};
  export let onApplyUpdate = () => {};

  let song = null;
  let parsed = null;
  let setlist = null;
  let scrollContainer;
  let flatSongs = [];
  let currentFlatIndex = -1;
  let songPosition = '';

  $: if (parsed && scrollContainer && $playback.isPlaying && parsed.metadata.duration) {
    updateScroll($playback.elapsed);
  }

  const USER_SCROLL_TIMEOUT = 1000;
  let autoScrollTarget = -1;
  let userScrollTimeout = null;

  function updateScroll(elapsed) {
    if (!scrollContainer || !parsed?.metadata?.duration) return;
    if (userScrollTimeout !== null) return;
    
    const { scrollHeight, clientHeight } = scrollContainer;
    const maxScroll = scrollHeight - clientHeight;
    if (maxScroll <= 0) return;
    
    const progress = Math.min(elapsed / parsed.metadata.duration, 1);
    const centered = progress * scrollHeight - clientHeight / 2;
    const newTop = Math.max(0, Math.min(centered, maxScroll));
    
    if (Math.abs(newTop - scrollContainer.scrollTop) > 0.5) {
      autoScrollTarget = newTop;
      scrollContainer.scrollTop = newTop;
    }
  }

  function handleScroll() {
    if (!scrollContainer || !parsed?.metadata?.duration) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainer;
    
    // Ignore the scroll event if it was triggered programmatically
    if (autoScrollTarget !== -1 && Math.abs(autoScrollTarget - scrollTop) <= 1) {
      autoScrollTarget = -1;
      return;
    }
    
    if (scrollHeight <= clientHeight) return;
    
    // Temporarily pause auto-scrolling when user manually scrolls
    clearTimeout(userScrollTimeout);
    userScrollTimeout = setTimeout(() => {
      userScrollTimeout = null;
    }, USER_SCROLL_TIMEOUT);
    
    let progress = (scrollTop + clientHeight / 2) / scrollHeight;
    if (scrollTop === 0) progress = 0;
    playback.seekTo(Math.max(0, Math.min(progress, 1)) * parsed.metadata.duration);
  }

  function resetScrollSyncState() {
    autoScrollTarget = -1;
    if (userScrollTimeout !== null) {
      clearTimeout(userScrollTimeout);
      userScrollTimeout = null;
    }
  }

  onMount(async () => {
    await loadSong(songId);
    if (setlistId) {
      setlist = await getSetlist(setlistId);
      buildFlatList();
    }
  });

  onDestroy(() => {
    resetScrollSyncState();
    playback.stop();
  });

  async function loadSong(id) {
    resetScrollSyncState();
    playback.stop();
    metronomePaused = false;
    song = await getSong(id);
    if (song) {
      parsed = parseSong(song.raw);
    }
    if (scrollContainer) scrollContainer.scrollTop = 0;
    if (setlist) {
      buildFlatList();
    }
    if ($settings.autoStartMetronome) {
      playback.play();
    }
  }

  function buildFlatList() {
    if (!setlist) return;
    flatSongs = [];
    for (let si = 0; si < setlist.sets.length; si++) {
      for (let soi = 0; soi < setlist.sets[si].songIds.length; soi++) {
        flatSongs.push({ setIdx: si, songIdx: soi, songId: setlist.sets[si].songIds[soi] });
      }
    }
    currentFlatIndex = flatSongs.findIndex(f => f.songId === songId);
    songPosition = currentFlatIndex >= 0 ? `${currentFlatIndex + 1} of ${flatSongs.length}` : '';
  }

  async function goNext() {
    if (currentFlatIndex < flatSongs.length - 1) {
      currentFlatIndex++;
      const next = flatSongs[currentFlatIndex];
      songId = next.songId;
      navigation.updateSongPosition(next.setIdx, next.songIdx, next.songId);
      await loadSong(next.songId);
      songPosition = `${currentFlatIndex + 1} of ${flatSongs.length}`;
    }
  }

  async function goPrev() {
    if (currentFlatIndex > 0) {
      currentFlatIndex--;
      const prev = flatSongs[currentFlatIndex];
      songId = prev.songId;
      navigation.updateSongPosition(prev.setIdx, prev.songIdx, prev.songId);
      await loadSong(prev.songId);
      songPosition = `${currentFlatIndex + 1} of ${flatSongs.length}`;
    }
  }

  function togglePlay() {
    if (metronomeIsPlaying) {
      metronomePaused = true;
      playback.pause();
    } else {
      metronomePaused = false;
      playback.play();
    }
  }

  $: swipeCb = setlist ? { onLeft: goNext, onRight: goPrev } : {};

  let metronomePaused = false;
  $: metronomeIsPlaying = $playback.isPlaying && !metronomePaused;

  let showSettings = false;
</script>

{#if song && parsed}
  <div class="song-view">
    <div class="c-header">
      <div class="c-row1">
        <button class="back-btn" on:click={() => { playback.stop(); navigation.goBack(); }}>&#8592;</button>
        <div class="c-meta">
          <div class="c-title">{parsed.metadata.title || song.title}</div>
          <div class="c-sub">
            {#if parsed.metadata.artist || song.artist}<span>{parsed.metadata.artist || song.artist}</span>{/if}
            {#if parsed.metadata.tempo}<span class="c-badge">&#9833;&nbsp;{parsed.metadata.tempo}</span>{/if}
            {#if parsed.metadata.duration}<span class="c-badge">{Math.floor(parsed.metadata.duration / 60)}:{String(parsed.metadata.duration % 60).padStart(2, '0')}</span>{/if}
            {#if parsed.metadata.key}<span class="c-badge">{parsed.metadata.key}</span>{/if}
            {#if songPosition}<span class="c-pos">{songPosition}</span>{/if}
          </div>
        </div>
        <div class="c-controls">
          {#if setlist}<button class="ctl-nav" on:click={goPrev} disabled={currentFlatIndex <= 0}>&#9664;</button>{/if}
          <button class="ctl play-btn" on:click={togglePlay}>{metronomeIsPlaying ? '⏸\uFE0E' : '▶\uFE0E'}</button>
          {#if setlist}<button class="ctl-nav" on:click={goNext} disabled={currentFlatIndex >= flatSongs.length - 1}>&#9654;</button>{/if}
          <button class="ctl settings-btn" on:click={() => showSettings = true} title="Settings">&#9881;</button>
        </div>
      </div>
      <Metronome tempo={parsed.metadata.tempo} isPlaying={metronomeIsPlaying} />
    </div>

    <div
      class="scroll-container"
      bind:this={scrollContainer}
      use:swipe={swipeCb}
      on:scroll={handleScroll}
    >
      <SongContent lines={parsed.lines} showChords={$settings.showChords} />
      <div class="scroll-padding"></div>
    </div>
  </div>
{/if}

{#if showSettings}
  <SettingsDialog
    {pwaState}
    {onInstall}
    {onCheckForUpdate}
    {onApplyUpdate}
    on:close={() => showSettings = false}
  />
{/if}

<style>
  .song-view {
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  /* ── Design C unified header ── */
  .c-header {
    background: var(--bg-secondary);
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
  }
  .c-row1 {
    display: flex;
    align-items: center;
    gap: var(--spacing-xs);
    padding: 6px var(--spacing-sm) 4px;
  }
  .back-btn {
    color: var(--accent);
    font-size: 22px;
    padding: 4px 6px;
    flex-shrink: 0;
  }
  .c-meta {
    flex: 1;
    min-width: 0;
  }
  .c-title {
    font-size: var(--fs-song-title);
    font-weight: 700;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    line-height: 1.2;
  }
  .c-sub {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: var(--fs-song-meta);
    color: var(--text-secondary);
    margin-top: 2px;
    flex-wrap: nowrap;
    overflow: hidden;
  }
  .c-badge {
    background: var(--bg-surface);
    padding: 1px 6px;
    border-radius: 4px;
    font-size: var(--fs-song-badge);
    white-space: nowrap;
    flex-shrink: 0;
  }
  .c-pos {
    margin-left: auto;
    font-size: var(--fs-song-badge);
    color: var(--text-secondary);
    opacity: 0.6;
    flex-shrink: 0;
  }
  .c-controls {
    display: flex;
    align-items: center;
    gap: 2px;
    flex-shrink: 0;
  }
  .ctl {
    font-size: 16px;
    padding: 4px 5px;
    color: var(--text-primary);
  }
  .ctl:disabled {
    opacity: 0.25;
  }
  .ctl-nav {
    font-size: 14px;
    padding: 4px 5px;
    color: var(--accent);
  }
  .ctl-nav:disabled {
    opacity: 0.25;
  }
  .play-btn {
    font-size: 17px;
    background: var(--accent);
    color: white;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    margin: 0 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
  }
  .settings-btn {
    font-size: 18px;
    color: var(--text-secondary);
    padding: 4px 5px;
  }

  .scroll-container {
    flex: 1;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    padding: var(--spacing-md) var(--spacing-lg);
  }
  .scroll-padding {
    height: 2em;
  }
</style>
