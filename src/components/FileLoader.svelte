<script>
  import { addSong, updateSong, findSongByTitle } from '../lib/db.js';
  import { parseMetadata } from '../lib/chordpro.js';
  import ConfirmDialog from './ConfirmDialog.svelte';
  import { createEventDispatcher } from 'svelte';

  const dispatch = createEventDispatcher();

  let fileInput;
  let pendingFile = null;
  let duplicateSong = null;
  let showConfirm = false;

  export function open() {
    fileInput.click();
  }

  async function handleFiles(e) {
    const files = e.target.files;
    if (!files.length) return;
    for (const file of files) {
      await processFile(file);
    }
    fileInput.value = '';
  }

  async function processFile(file) {
    const raw = await file.text();
    const meta = parseMetadata(raw);
    const title = meta.title || file.name.replace(/\.[^.]+$/, '');

    const existing = await findSongByTitle(title);
    if (existing) {
      pendingFile = { raw, existingId: existing.id };
      duplicateSong = title;
      showConfirm = true;
    } else {
      await addSong(raw);
      dispatch('imported');
    }
  }

  async function handleOverwrite() {
    if (pendingFile) {
      await updateSong(pendingFile.existingId, pendingFile.raw);
      pendingFile = null;
      showConfirm = false;
      dispatch('imported');
    }
  }

  function handleCancel() {
    pendingFile = null;
    showConfirm = false;
  }
</script>

<input
  bind:this={fileInput}
  type="file"
  accept=".chordpro,.cho,.crd,.chopro,.txt"
  multiple
  on:change={handleFiles}
  style="display:none"
/>

{#if showConfirm}
  <ConfirmDialog
    message="Song '{duplicateSong}' already exists. Overwrite?"
    confirmText="Overwrite"
    onConfirm={handleOverwrite}
    onCancel={handleCancel}
  />
{/if}
