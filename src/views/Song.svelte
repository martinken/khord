<script>
  import { onMount, onDestroy } from 'svelte';
  import { getSong, getSetlist } from '../lib/db.js';
  import { parseSong } from '../lib/chordpro.js';
  import { navigation } from '../stores/navigation.js';
  import { playback } from '../stores/playback.js';
  import { settings } from '../stores/settings.js';
  import { swipe } from '../lib/swipe.js';
  import Metronome from '../components/Metronome.svelte';
  import SongMeta from '../components/SongMeta.svelte';
  import SongContent from '../components/SongContent.svelte';

  export let songId;
  export let setlistId = null;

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

  function updateScroll(elapsed) {
    if (!scrollContainer || !parsed?.metadata?.duration) return;
    const duration = parsed.metadata.duration;
    if (elapsed >= duration) return;
    const maxScroll = scrollContainer.scrollHeight - scrollContainer.clientHeight;
    if (maxScroll <= 0) return;
    const progress = Math.min(elapsed / duration, 1);
    scrollContainer.scrollTop = progress * maxScroll;
  }

  onMount(async () => {
    await loadSong(songId);
    if (setlistId) {
      setlist = await getSetlist(setlistId);
      buildFlatList();
    }
  });

  onDestroy(() => {
    playback.stop();
  });

  async function loadSong(id) {
    playback.stop();
    song = await getSong(id);
    if (song) {
      parsed = parseSong(song.raw);
    }
    if (scrollContainer) scrollContainer.scrollTop = 0;
    if (setlist) {
      buildFlatList();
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
    if ($playback.isPlaying) {
      playback.pause();
    } else {
      playback.play();
    }
  }

  $: swipeCb = setlist ? { onLeft: goNext, onRight: goPrev } : {};
</script>

{#if song && parsed}
  <div class="song-view">
    <header>
      <button class="back-btn" on:click={() => { playback.stop(); navigation.goBack(); }}>&#8592;</button>
      <div class="header-center">
        <SongMeta
          title={parsed.metadata.title || song.title}
          artist={parsed.metadata.artist || song.artist}
          tempo={parsed.metadata.tempo}
          songKey={parsed.metadata.key}
          duration={parsed.metadata.duration}
        />
      </div>
      <button class="chord-toggle" on:click={() => settings.toggleChords()} title="Toggle chords">
        {$settings.showChords ? '♫' : '♪'}
      </button>
    </header>

    <div class="metronome-bar">
      <Metronome tempo={parsed.metadata.tempo} isPlaying={$playback.isPlaying} />
    </div>

    <div class="controls">
      {#if setlist}
        <button class="nav-btn" on:click={goPrev} disabled={currentFlatIndex <= 0} title="Previous song">&#9664;</button>
      {/if}
      <button on:click={() => playback.seekBack(parsed.metadata.duration || 60)} title="Rewind">&#9194;</button>
      <button on:click={() => playback.restart()} title="Restart">&#9198;</button>
      <button class="play-btn" on:click={togglePlay}>
        {$playback.isPlaying ? '⏸' : '▶'}
      </button>
      <button on:click={() => playback.seekForward(parsed.metadata.duration || 60)} title="Forward">&#9193;</button>
      {#if setlist}
        <button class="nav-btn" on:click={goNext} disabled={currentFlatIndex >= flatSongs.length - 1} title="Next song">&#9654;</button>
      {/if}
      {#if songPosition}
        <span class="position">{songPosition}</span>
      {/if}
    </div>

    <div
      class="scroll-container"
      bind:this={scrollContainer}
      use:swipe={swipeCb}
    >
      <SongContent lines={parsed.lines} showChords={$settings.showChords} />
      <div class="scroll-padding"></div>
    </div>
  </div>
{/if}

<style>
  .song-view {
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  header {
    display: flex;
    align-items: flex-start;
    gap: var(--spacing-sm);
    padding: var(--spacing-sm) var(--spacing-md);
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
  }
  .back-btn {
    color: var(--accent);
    font-size: 22px;
    padding: var(--spacing-xs);
    flex-shrink: 0;
    margin-top: 2px;
  }
  .header-center {
    flex: 1;
    min-width: 0;
  }
  .chord-toggle {
    font-size: 22px;
    flex-shrink: 0;
    padding: var(--spacing-xs);
    margin-top: 2px;
  }
  .metronome-bar {
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
    background: var(--bg-secondary);
  }
  .controls {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--spacing-sm);
    padding: var(--spacing-xs) var(--spacing-md);
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
    background: var(--bg-secondary);
    position: relative;
  }
  .controls button {
    font-size: 18px;
    padding: var(--spacing-xs) var(--spacing-sm);
  }
  .controls button:disabled {
    opacity: 0.25;
  }
  .play-btn {
    font-size: 22px !important;
    background: var(--accent);
    color: white;
    width: 48px;
    height: 48px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 !important;
  }
  .nav-btn {
    color: var(--accent);
  }
  .position {
    position: absolute;
    right: var(--spacing-md);
    font-size: 13px;
    color: var(--text-secondary);
  }
  .scroll-container {
    flex: 1;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    padding: var(--spacing-md) var(--spacing-lg);
  }
  .scroll-padding {
    height: 40vh;
  }
</style>
