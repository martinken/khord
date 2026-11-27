<script>
  import { addSong, updateSong, findSongByTitle } from '../lib/db.js';
  import { parseMetadata } from '../lib/chordpro.js';
  import ConfirmDialog from './ConfirmDialog.svelte';
  import { createEventDispatcher } from 'svelte';

  const dispatch = createEventDispatcher();
  const SONG_FILE_EXTENSION = /\.(chordpro|cho|crd|chopro|txt)$/i;

  let fileInput;
  let pendingDuplicates = [];
  let showConfirm = false;

  export function open() {
    fileInput.click();
  }

  async function handleFiles(e) {
    const selectedFiles = Array.from(e.target.files);
    const songFiles = selectedFiles.filter(file => SONG_FILE_EXTENSION.test(file.name));
    const skippedCount = selectedFiles.length - songFiles.length;

    const newSongs = [];
    const duplicates = [];

    for (const file of songFiles) {
      const raw = await file.text();
      const meta = parseMetadata(raw);
      const title = meta.title || file.name.replace(/\.[^.]+$/, '');
      const existing = await findSongByTitle(title);
      if (existing) {
        duplicates.push({ raw, existingId: existing.id, title });
      } else {
        newSongs.push(raw);
      }
    }

    for (const raw of newSongs) {
      await addSong(raw);
    }
    if (newSongs.length) dispatch('imported');

    if (skippedCount > 0) {
      dispatch('status', `Skipped ${skippedCount} unsupported ${skippedCount === 1 ? 'file' : 'files'}. Select ChordPro or .txt files.`);
    }

    if (duplicates.length > 0) {
      pendingDuplicates = duplicates;
      showConfirm = true;
    }

    fileInput.value = '';
  }

  async function handleOverwrite() {
    for (const { existingId, raw } of pendingDuplicates) {
      await updateSong(existingId, raw);
    }
    pendingDuplicates = [];
    showConfirm = false;
    dispatch('imported');
  }

  function handleCancel() {
    pendingDuplicates = [];
    showConfirm = false;
  }
</script>

<!-- Filter after selection so the iPad picker can show ChordPro files. -->
<input
  bind:this={fileInput}
  type="file"
  multiple
  on:change={handleFiles}
  style="display:none"
/>

{#if showConfirm}
  <ConfirmDialog
    message={pendingDuplicates.length === 1
      ? `Song '${pendingDuplicates[0].title}' already exists. Overwrite?`
      : `${pendingDuplicates.length} songs already exist in the library. Overwrite all duplicates?`}
    confirmText={pendingDuplicates.length === 1 ? 'Overwrite' : 'Overwrite All'}
    onConfirm={handleOverwrite}
    onCancel={handleCancel}
  />
{/if}
