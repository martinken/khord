<script>
  import { onMount } from 'svelte';
  import { getSetlist, updateSetlist, getAllSongs } from '../lib/db.js';
  import { navigation } from '../stores/navigation.js';

  export let setlistId;

  let setlist = null;
  let allSongs = [];
  let songMap = {};
  let showSongPicker = false;
  let pickerSetIndex = 0;
  let editingName = false;
  let editName = '';
  let searchQuery = '';

  onMount(loadData);

  async function loadData() {
    setlist = await getSetlist(setlistId);
    allSongs = await getAllSongs();
    songMap = {};
    for (const s of allSongs) songMap[s.id] = s;
  }

  async function addSet() {
    const name = prompt('Set name:');
    if (name && name.trim()) {
      setlist.sets.push({ name: name.trim(), songIds: [] });
      await updateSetlist(setlistId, { sets: setlist.sets });
      setlist = setlist;
    }
  }

  async function removeSet(idx) {
    if (setlist.sets.length <= 1) return;
    setlist.sets.splice(idx, 1);
    await updateSetlist(setlistId, { sets: setlist.sets });
    setlist = setlist;
  }

  function openSongPicker(setIdx) {
    pickerSetIndex = setIdx;
    searchQuery = '';
    showSongPicker = true;
  }

  async function addSongToSet(songId) {
    setlist.sets[pickerSetIndex].songIds.push(songId);
    await updateSetlist(setlistId, { sets: setlist.sets });
    showSongPicker = false;
    setlist = setlist;
  }

  async function removeSongFromSet(setIdx, songIdx) {
    setlist.sets[setIdx].songIds.splice(songIdx, 1);
    await updateSetlist(setlistId, { sets: setlist.sets });
    setlist = setlist;
  }

  async function moveSong(setIdx, songIdx, dir) {
    const ids = setlist.sets[setIdx].songIds;
    const newIdx = songIdx + dir;
    if (newIdx < 0 || newIdx >= ids.length) return;
    [ids[songIdx], ids[newIdx]] = [ids[newIdx], ids[songIdx]];
    await updateSetlist(setlistId, { sets: setlist.sets });
    setlist = setlist;
  }

  function goToSong(setIdx, songIdx) {
    const songId = setlist.sets[setIdx].songIds[songIdx];
    navigation.goSong(songId, { setlistId, setIndex: setIdx, songIndex: songIdx });
  }

  async function saveSetlistName() {
    if (editName.trim() && editName.trim() !== setlist.name) {
      await updateSetlist(setlistId, { name: editName.trim() });
      setlist.name = editName.trim();
    }
    editingName = false;
  }

  async function renameSet(idx) {
    const name = prompt('Set name:', setlist.sets[idx].name);
    if (name && name.trim()) {
      setlist.sets[idx].name = name.trim();
      await updateSetlist(setlistId, { sets: setlist.sets });
      setlist = setlist;
    }
  }

  $: filteredSongs = allSongs.filter(s =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.artist.toLowerCase().includes(searchQuery.toLowerCase())
  );

  $: setDurations = (setlist?.sets ?? []).map(set => {
    const total = set.songIds.reduce((sum, id) => {
      const song = songMap[id];
      return sum + (song && song.duration ? song.duration : 0);
    }, 0);
    if (total === 0) return null;
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  });
</script>

{#if setlist}
  <div class="setlist-view">
    <header>
      <button class="back-btn" on:click={() => navigation.goBack()}>&#8592; Back</button>
      {#if editingName}
        <input
          class="name-input"
          bind:value={editName}
          on:blur={saveSetlistName}
          on:keydown={(e) => e.key === 'Enter' && saveSetlistName()}
        />
      {:else}
        <!-- svelte-ignore a11y-click-events-have-key-events -->
        <!-- svelte-ignore a11y-no-noninteractive-element-interactions -->
        <h1 on:click={() => { editName = setlist.name; editingName = true; }}>{setlist.name}</h1>
      {/if}
    </header>

    <div class="sets-container">
      {#each setlist.sets as set, setIdx}
        <div class="set">
          <div class="set-header">
            <div class="set-title-group">
              <!-- svelte-ignore a11y-click-events-have-key-events -->
              <!-- svelte-ignore a11y-no-noninteractive-element-interactions -->
              <h2 on:click={() => renameSet(setIdx)}>{set.name}</h2>
              {#if setDurations[setIdx]}<span class="set-duration">{setDurations[setIdx]}</span>{/if}
            </div>
            <div class="set-actions">
              <button class="small-btn" on:click={() => openSongPicker(setIdx)}>+ Song</button>
              {#if setlist.sets.length > 1}
                <button class="small-btn danger" on:click={() => removeSet(setIdx)}>&#10005;</button>
              {/if}
            </div>
          </div>
          {#if set.songIds.length === 0}
            <div class="empty">Add songs to this set</div>
          {:else}
            {#each set.songIds as songId, songIdx}
              {#if songMap[songId]}
                <!-- svelte-ignore a11y-click-events-have-key-events -->
                <!-- svelte-ignore a11y-no-static-element-interactions -->
                <div class="song-row" on:click={() => goToSong(setIdx, songIdx)}>
                  <span class="song-num">{songIdx + 1}</span>
                  <div class="song-info">
                    <div class="song-title">{songMap[songId].title}</div>
                    {#if songMap[songId].artist}<div class="song-artist">{songMap[songId].artist}</div>{/if}
                  </div>
                  <div class="song-actions">
                    <button class="move-btn" on:click|stopPropagation={() => moveSong(setIdx, songIdx, -1)} disabled={songIdx === 0}>&#9650;</button>
                    <button class="move-btn" on:click|stopPropagation={() => moveSong(setIdx, songIdx, 1)} disabled={songIdx === set.songIds.length - 1}>&#9660;</button>
                    <button class="move-btn remove" on:click|stopPropagation={() => removeSongFromSet(setIdx, songIdx)}>&#10005;</button>
                  </div>
                </div>
              {/if}
            {/each}
          {/if}
        </div>
      {/each}

      <button class="add-set-btn" on:click={addSet}>+ Add Set</button>
    </div>
  </div>

  {#if showSongPicker}
    <!-- svelte-ignore a11y-click-events-have-key-events -->
    <!-- svelte-ignore a11y-no-static-element-interactions -->
    <div class="picker-overlay" on:click={() => showSongPicker = false}>
      <div class="picker" on:click|stopPropagation>
        <h3>Add Song</h3>
        <div class="picker-search">
          <input type="text" placeholder="Search songs..." bind:value={searchQuery} />
        </div>
        <div class="picker-list">
          {#each filteredSongs as song}
            <!-- svelte-ignore a11y-click-events-have-key-events -->
            <!-- svelte-ignore a11y-no-static-element-interactions -->
            <div class="picker-item" on:click={() => addSongToSet(song.id)}>
              <div class="picker-title">{song.title}</div>
              {#if song.artist}<div class="picker-artist">{song.artist}</div>{/if}
            </div>
          {/each}
          {#if filteredSongs.length === 0}
            <div class="empty">No songs found</div>
          {/if}
        </div>
        <button class="cancel-btn" on:click={() => showSongPicker = false}>Cancel</button>
      </div>
    </div>
  {/if}
{/if}

<style>
  .setlist-view {
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  header {
    display: flex;
    align-items: center;
    gap: var(--spacing-md);
    padding: var(--spacing-md) var(--spacing-lg);
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
  }
  .back-btn {
    color: var(--accent);
    font-size: var(--font-small);
    padding: var(--spacing-xs) 0;
    white-space: nowrap;
  }
  h1 {
    font-size: var(--font-heading);
    font-weight: 700;
    cursor: pointer;
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .name-input {
    flex: 1;
    font-size: var(--font-heading);
    font-weight: 700;
  }
  .sets-container {
    flex: 1;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    padding: var(--spacing-md);
  }
  .set {
    background: var(--bg-secondary);
    border-radius: var(--radius);
    margin-bottom: var(--spacing-md);
    overflow: hidden;
  }
  .set-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: var(--spacing-sm) var(--spacing-md);
    background: var(--bg-surface);
  }
  .set-title-group {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    min-width: 0;
  }
  .set-header h2 {
    font-size: var(--fs-list-label);
    font-weight: 600;
    cursor: pointer;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .set-duration {
    font-size: var(--fs-list-label);
    color: var(--text-secondary);
    margin-left: var(--spacing-sm);
    font-variant-numeric: tabular-nums;
  }
  .set-actions {
    display: flex;
    gap: var(--spacing-xs);
  }
  .small-btn {
    font-size: var(--fs-list-sub);
    padding: 4px 10px;
    background: var(--bg-hover);
    border-radius: 4px;
  }
  .small-btn.danger {
    color: var(--danger);
  }
  .song-row {
    display: flex;
    align-items: center;
    padding: var(--spacing-sm) var(--spacing-md);
    border-top: 1px solid var(--border);
    cursor: pointer;
  }
  .song-row:active {
    background: var(--bg-hover);
  }
  .song-num {
    width: 28px;
    font-size: var(--fs-list-sub);
    color: var(--text-secondary);
    flex-shrink: 0;
  }
  .song-info {
    flex: 1;
    min-width: 0;
  }
  .song-title {
    font-size: var(--fs-list-title);
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .song-artist {
    font-size: var(--fs-list-sub);
    color: var(--text-secondary);
  }
  .song-actions {
    display: flex;
    gap: 2px;
    flex-shrink: 0;
  }
  .move-btn {
    width: 28px;
    height: 28px;
    font-size: 12px;
    color: var(--text-secondary);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    border-radius: 4px;
  }
  .move-btn:disabled {
    opacity: 0.2;
  }
  .move-btn.remove {
    color: var(--danger);
  }
  .add-set-btn {
    width: 100%;
    padding: var(--spacing-md);
    background: var(--bg-secondary);
    border-radius: var(--radius);
    color: var(--accent);
    font-weight: 600;
    text-align: center;
  }
  .empty {
    padding: var(--spacing-md);
    text-align: center;
    color: var(--text-secondary);
    font-size: var(--fs-list-label);
  }

  /* Song picker */
  .picker-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
  }
  .picker {
    background: var(--bg-secondary);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    width: 90%;
    max-width: 500px;
    max-height: 70vh;
    display: flex;
    flex-direction: column;
  }
  .picker h3 {
    padding: var(--spacing-md);
    border-bottom: 1px solid var(--border);
    font-size: var(--fs-list-title);
  }
  .picker-search {
    padding: var(--spacing-sm) var(--spacing-md);
    border-bottom: 1px solid var(--border);
  }
  .picker-search input {
    width: 100%;
  }
  .picker-list {
    flex: 1;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
  }
  .picker-item {
    padding: var(--spacing-sm) var(--spacing-md);
    border-bottom: 1px solid var(--border);
    cursor: pointer;
  }
  .picker-item:active {
    background: var(--bg-hover);
  }
  .picker-title {
    font-size: var(--fs-list-title);
  }
  .picker-artist {
    font-size: var(--fs-list-sub);
    color: var(--text-secondary);
  }
  .cancel-btn {
    padding: var(--spacing-md);
    color: var(--accent);
    text-align: center;
    border-top: 1px solid var(--border);
    font-weight: 600;
  }
</style>
