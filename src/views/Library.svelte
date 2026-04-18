<script>
  import { onMount } from 'svelte';
  import { getAllSongs, getAllSetlists, deleteSong, deleteSetlist, addSetlist } from '../lib/db.js';
  import { navigation } from '../stores/navigation.js';
  import FileLoader from '../components/FileLoader.svelte';
  import ConfirmDialog from '../components/ConfirmDialog.svelte';

  let songs = [];
  let setlists = [];
  let fileLoader;
  let confirmState = null;

  onMount(loadData);

  async function loadData() {
    songs = await getAllSongs();
    setlists = await getAllSetlists();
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
  </header>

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
        <button class="add-btn" on:click={handleNewSetlist}>+</button>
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
                <div class="item-sub">{setlist.sets.length} set{setlist.sets.length !== 1 ? 's' : ''}</div>
              </div>
              <button class="delete-btn" on:click|stopPropagation={() => confirmDeleteSetlist(setlist)}>&#10005;</button>
            </div>
          {/each}
        {/if}
      </div>
    </div>
  </div>
</div>

<FileLoader bind:this={fileLoader} on:imported={loadData} />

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
    padding: var(--spacing-md) var(--spacing-lg);
    border-bottom: 1px solid var(--border);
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
    font-size: var(--font-small);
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
    font-size: 17px;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .item-sub {
    font-size: 13px;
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
    font-size: var(--font-small);
  }
</style>
