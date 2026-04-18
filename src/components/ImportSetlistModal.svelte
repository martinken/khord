<script>
  import { createEventDispatcher } from 'svelte';
  import { getAllSongs, addSetlist, updateSetlist } from '../lib/db.js';
  import { parseSetlistText, countMatched } from '../lib/importSetlist.js';

  const dispatch = createEventDispatcher();

  let text = '';
  let preview = null;
  let previewError = '';
  let importing = false;

  async function handlePreview() {
    previewError = '';
    preview = null;
    const songs = await getAllSongs();
    if (songs.length === 0) {
      previewError = 'No songs in library — import some songs first.';
      return;
    }
    const result = parseSetlistText(text, songs);
    if (!result) {
      previewError = 'Could not parse input. Make sure the first line is the setlist name.';
      return;
    }
    preview = result;
  }

  async function handleImport() {
    if (!preview || countMatched(preview) === 0) return;
    importing = true;
    try {
      const id = await addSetlist(preview.name);
      // Build sets with only matched songIds
      const sets = preview.sets
        .filter(s => s.songs.some(x => x.matched))
        .map(s => ({
          name: s.name,
          songIds: s.songs.filter(x => x.matched).map(x => x.id)
        }));
      await updateSetlist(id, { sets });
      dispatch('imported');
      close();
    } finally {
      importing = false;
    }
  }

  function close() {
    text = '';
    preview = null;
    previewError = '';
    dispatch('close');
  }
</script>

<!-- svelte-ignore a11y-click-events-have-key-events -->
<!-- svelte-ignore a11y-no-static-element-interactions -->
<div class="overlay" on:click|self={close}>
  <div class="modal">
    <div class="modal-header">
      <h2>Import Setlist</h2>
      <button class="close-btn" on:click={close}>&#10005;</button>
    </div>

    {#if !preview}
      <p class="hint">
        Paste a plain-text setlist below.<br>
        <strong>Line 1</strong> = setlist name &nbsp;·&nbsp;
        <strong>Unmatched lines</strong> = set names &nbsp;·&nbsp;
        <strong>Song lines</strong> = song titles (matched by title)
      </p>
      <textarea
        class="paste-area"
        placeholder="Party Setlist&#10;Set 1&#10;Come And Get Your Love&#10;Rock This Town&#10;&#10;Set 2&#10;Do You Love Me"
        bind:value={text}
        rows="12"
        spellcheck="false"
        autocorrect="off"
        autocapitalize="off"
      ></textarea>
      {#if previewError}
        <div class="error">{previewError}</div>
      {/if}
      <div class="modal-footer">
        <button class="btn-secondary" on:click={close}>Cancel</button>
        <button class="btn-primary" on:click={handlePreview} disabled={!text.trim()}>Preview</button>
      </div>
    {:else}
      <div class="preview-name">"{preview.name}"</div>
      <div class="preview-scroll">
        {#each preview.sets as set}
          <div class="preview-set">
            <div class="preview-set-name">{set.name}</div>
            {#each set.songs as song}
              <div class="preview-song" class:unmatched={!song.matched}>
                {#if song.matched}
                  <span class="match-icon">&#10003;</span>
                {:else}
                  <span class="miss-icon">&#9888;</span>
                {/if}
                {song.title}
                {#if song.matched && song.inputTitle && song.inputTitle.toLowerCase() !== song.title.toLowerCase()}
                  <span class="fuzzy-label">matched from "{song.inputTitle}"</span>
                {/if}
                {#if !song.matched}<span class="miss-label">not in library — will be skipped</span>{/if}
              </div>
            {/each}
          </div>
        {/each}
      </div>
      <div class="preview-summary">
        {countMatched(preview)} song{countMatched(preview) !== 1 ? 's' : ''} matched
      </div>
      <div class="modal-footer">
        <button class="btn-secondary" on:click={() => { preview = null; }}>&#8592; Edit</button>
        <button
          class="btn-primary"
          on:click={handleImport}
          disabled={importing || countMatched(preview) === 0}
        >
          {importing ? 'Importing…' : 'Import'}
        </button>
      </div>
    {/if}
  </div>
</div>

<style>
  .overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 100;
    padding: var(--spacing-md);
  }
  .modal {
    background: var(--bg-secondary);
    border-radius: 12px;
    width: 100%;
    max-width: 480px;
    max-height: 85vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border: 1px solid var(--border);
  }
  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--spacing-md) var(--spacing-lg);
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
  }
  h2 {
    font-size: 18px;
    font-weight: 700;
  }
  .close-btn {
    font-size: 16px;
    color: var(--text-secondary);
    padding: 4px 8px;
  }
  .hint {
    font-size: 13px;
    color: var(--text-secondary);
    line-height: 1.6;
    padding: var(--spacing-sm) var(--spacing-lg);
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
  }
  .paste-area {
    flex: 1;
    margin: var(--spacing-md) var(--spacing-lg) 0;
    background: var(--bg-primary);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: var(--spacing-sm) var(--spacing-md);
    color: var(--text-primary);
    font-family: monospace;
    font-size: 14px;
    line-height: 1.6;
    resize: none;
    outline: none;
  }
  .paste-area:focus {
    border-color: var(--accent);
  }
  .error {
    margin: var(--spacing-xs) var(--spacing-lg) 0;
    font-size: 13px;
    color: var(--text-comment);
  }
  .preview-name {
    font-size: 16px;
    font-weight: 700;
    padding: var(--spacing-sm) var(--spacing-lg);
    flex-shrink: 0;
  }
  .preview-scroll {
    flex: 1;
    overflow-y: auto;
    padding: 0 var(--spacing-lg) var(--spacing-sm);
  }
  .preview-set {
    margin-bottom: var(--spacing-md);
  }
  .preview-set-name {
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: var(--text-secondary);
    margin-bottom: 4px;
  }
  .preview-song {
    display: flex;
    align-items: baseline;
    gap: 6px;
    font-size: 15px;
    padding: 3px 0;
  }
  .preview-song.unmatched {
    opacity: 0.55;
  }
  .match-icon {
    color: var(--text-directive);
    font-size: 13px;
    flex-shrink: 0;
  }
  .miss-icon {
    color: var(--text-comment);
    font-size: 13px;
    flex-shrink: 0;
  }
  .miss-label {
    font-size: 11px;
    color: var(--text-comment);
    margin-left: 4px;
  }
  .fuzzy-label {
    font-size: 11px;
    color: var(--text-secondary);
    font-style: italic;
    margin-left: 4px;
  }
  .preview-summary {
    font-size: 13px;
    color: var(--text-secondary);
    padding: var(--spacing-xs) var(--spacing-lg);
    flex-shrink: 0;
  }
  .modal-footer {
    display: flex;
    justify-content: flex-end;
    gap: var(--spacing-sm);
    padding: var(--spacing-md) var(--spacing-lg);
    border-top: 1px solid var(--border);
    flex-shrink: 0;
  }
  .btn-primary {
    background: var(--accent);
    color: white;
    padding: 10px 22px;
    border-radius: 8px;
    font-size: 15px;
    font-weight: 600;
  }
  .btn-primary:disabled {
    opacity: 0.4;
  }
  .btn-secondary {
    color: var(--accent);
    padding: 10px 16px;
    font-size: 15px;
  }
</style>
