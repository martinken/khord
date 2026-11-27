<script>
  import { onMount } from 'svelte';
  import { getAllSongs, getAllSetlists, deleteSong, deleteSetlist, addSetlist, exportDatabase, importDatabase } from '../lib/db.js';
  import { navigation } from '../stores/navigation.js';
  import FileLoader from '../components/FileLoader.svelte';
  import ConfirmDialog from '../components/ConfirmDialog.svelte';
  import ImportSetlistModal from '../components/ImportSetlistModal.svelte';
  import SettingsDialog from '../components/SettingsDialog.svelte';

  export let pwaState = {};
  export let onInstall = () => {};
  export let onCheckForUpdate = () => {};
  export let onApplyUpdate = () => {};

  let songs = [];
  let setlists = [];
  let fileLoader;
  let confirmState = null;
  let showImport = false;
  let showSettings = false;
  let dbImportInput;
  let statusMsg = '';
  let statusTimer;

  function showStatus(msg) {
    statusMsg = msg;
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => { statusMsg = ''; }, 3500);
  }

  async function handleExport() {
    const data = await exportDatabase();
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const date = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `khord-backup-${date}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleDbImport(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      const { songsAdded, songsUpdated, setlistsAdded } = await importDatabase(data);
      await loadData();
      showStatus(`Imported: ${songsAdded} new song${songsAdded !== 1 ? 's' : ''}, ${songsUpdated} updated, ${setlistsAdded} setlist${setlistsAdded !== 1 ? 's' : ''}`);
    } catch (err) {
      showStatus(`Import failed: ${err.message}`);
    }
  }

  onMount(loadData);

  async function loadData() {
    songs = await getAllSongs();
    setlists = await getAllSetlists();
  }

  $: songMap = Object.fromEntries(songs.map(s => [s.id, s]));

  function formatDuration(secs) {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function setlistTotalDuration(sl) {
    const total = sl.sets.flatMap(set => set.songIds).reduce((sum, id) => {
      const song = songMap[id];
      return sum + (song && song.duration ? song.duration : 0);
    }, 0);
    return total > 0 ? formatDuration(total) : null;
  }

  function handleSongClick(song) {
    navigation.goSong(song.id);
  }

  function handleSetlistClick(setlist) {
    navigation.goSetlist(setlist.id);
  }

  function confirmDeleteSong(song) {
    confirmState = {
      message: `Delete "${song.title}"?`,
      onConfirm: async () => {
        await deleteSong(song.id);
        confirmState = null;
        await loadData();
      }
    };
  }

  function confirmDeleteSetlist(setlist) {
    confirmState = {
      message: `Delete setlist "${setlist.name}"?`,
      onConfirm: async () => {
        await deleteSetlist(setlist.id);
        confirmState = null;
        await loadData();
      }
    };
  }

  async function handleNewSetlist() {
    const name = prompt('Setlist name:');
    if (name && name.trim()) {
      await addSetlist(name.trim());
      await loadData();
    }
  }
</script>

<div class="library">
  <header>
    <h1>&#9835; Khord</h1>
    <div class="header-actions">
      <button class="hdr-btn" on:click={handleExport} title="Export database">&#8681; Export</button>
      <button class="hdr-btn" on:click={() => dbImportInput.click()} title="Import database">&#8679; Import</button>
      <button class="hdr-btn settings-btn" on:click={() => showSettings = true} title="Settings">&#9881;</button>
      <input type="file" accept=".json" bind:this={dbImportInput} on:change={handleDbImport} style="display:none">
    </div>
  </header>
  {#if statusMsg}
    <div class="status-bar">{statusMsg}</div>
  {/if}

  <div class="columns">
    <div class="column">
      <div class="column-header">
        <h2>Songs ({songs.length})</h2>
        <button class="add-btn" on:click={() => fileLoader.open()}>+</button>
      </div>
      <div class="list">
        {#if songs.length === 0}
          <div class="empty">Import your first song</div>
        {:else}
          {#each songs as song}
            <!-- svelte-ignore a11y-click-events-have-key-events -->
            <!-- svelte-ignore a11y-no-static-element-interactions -->
            <div class="list-item" on:click={() => handleSongClick(song)}>
              <div class="item-info">
                <div class="item-title">{song.title}</div>
                {#if song.artist}<div class="item-sub">{song.artist}</div>{/if}
              </div>
              <button class="delete-btn" on:click|stopPropagation={() => confirmDeleteSong(song)}>&#10005;</button>
            </div>
          {/each}
        {/if}
      </div>
    </div>

    <div class="column">
      <div class="column-header">
        <h2>Setlists ({setlists.length})</h2>
        <div class="header-actions">
          <button class="import-btn" on:click={() => showImport = true} title="Import setlist">&#8627;</button>
          <button class="add-btn" on:click={handleNewSetlist}>+</button>
        </div>
      </div>
      <div class="list">
        {#if setlists.length === 0}
          <div class="empty">Create your first setlist</div>
        {:else}
          {#each setlists as setlist}
            <!-- svelte-ignore a11y-click-events-have-key-events -->
            <!-- svelte-ignore a11y-no-static-element-interactions -->
            <div class="list-item" on:click={() => handleSetlistClick(setlist)}>
              <div class="item-info">
                <div class="item-title">{setlist.name}</div>
                <div class="item-sub">
                  {setlist.sets.length} set{setlist.sets.length !== 1 ? 's' : ''}{#if setlistTotalDuration(setlist)} · {setlistTotalDuration(setlist)}{/if}
                </div>
              </div>
              <button class="delete-btn" on:click|stopPropagation={() => confirmDeleteSetlist(setlist)}>&#10005;</button>
            </div>
          {/each}
        {/if}
      </div>
    </div>
  </div>
</div>

<FileLoader bind:this={fileLoader} on:imported={loadData} on:status={(e) => showStatus(e.detail)} />

{#if showSettings}
  <SettingsDialog
    pwaState={pwaState}
    onInstall={onInstall}
    onCheckForUpdate={onCheckForUpdate}
    onApplyUpdate={onApplyUpdate}
    on:close={() => showSettings = false}
  />
{/if}

{#if showImport}
  <ImportSetlistModal
    on:imported={async () => { showImport = false; await loadData(); }}
    on:close={() => showImport = false}
  />
{/if}

{#if confirmState}
  <ConfirmDialog
    message={confirmState.message}
    confirmText="Delete"
    onConfirm={confirmState.onConfirm}
    onCancel={() => confirmState = null}
  />
{/if}

<style>
  .library {
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--spacing-md) var(--spacing-lg);
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
  }
  .header-actions {
    display: flex;
    gap: var(--spacing-sm);
  }
  .hdr-btn {
    font-size: 13px;
    color: var(--accent);
    padding: 6px 10px;
    border: 1px solid var(--accent);
    border-radius: 6px;
  }
  .settings-btn {
    font-size: 18px;
    padding: 3px 8px;
  }
  .status-bar {
    font-size: 13px;
    color: var(--text-primary);
    background: var(--bg-secondary);
    border-bottom: 1px solid var(--border);
    padding: 6px var(--spacing-lg);
    flex-shrink: 0;
  }
  h1 {
    font-size: var(--font-title);
    font-weight: 700;
  }
  .columns {
    flex: 1;
    display: flex;
    gap: 1px;
    background: var(--border);
    overflow: hidden;
  }
  .column {
    flex: 1;
    background: var(--bg-primary);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .column-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: var(--spacing-sm) var(--spacing-md);
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
  }
  h2 {
    font-size: var(--fs-list-label);
    font-weight: 600;
    color: var(--text-secondary);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .add-btn {
    width: 36px;
    height: 36px;
    background: var(--accent);
    color: white;
    font-size: 22px;
    font-weight: 700;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    line-height: 1;
  }
  .header-actions {
    display: flex;
    align-items: center;
    gap: var(--spacing-xs);
  }
  .import-btn {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    border: 1.5px solid var(--accent);
    color: var(--accent);
    font-size: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
  }
  .list {
    flex: 1;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
  }
  .list-item {
    display: flex;
    align-items: center;
    padding: var(--spacing-sm) var(--spacing-md);
    border-bottom: 1px solid var(--border);
    cursor: pointer;
  }
  .list-item:active {
    background: var(--bg-hover);
  }
  .item-info {
    flex: 1;
    min-width: 0;
  }
  .item-title {
    font-size: var(--fs-list-title);
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .item-sub {
    font-size: var(--fs-list-sub);
    color: var(--text-secondary);
    margin-top: 1px;
  }
  .delete-btn {
    width: 32px;
    height: 32px;
    font-size: 14px;
    color: var(--text-secondary);
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    border-radius: 50%;
  }
  .delete-btn:active {
    color: var(--danger);
    background: rgba(239, 83, 80, 0.15);
  }
  .empty {
    padding: var(--spacing-xl);
    text-align: center;
    color: var(--text-secondary);
    font-size: var(--fs-list-label);
  }
</style>
