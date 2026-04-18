<script>
  export let lines = [];
  export let showChords = true;
</script>

<div class="song-content">
  {#each lines as line}
    {#if line.type === 'blank'}
      <div class="blank"></div>
    {:else if line.type === 'comment'}
      <div class="comment">{line.text}</div>
    {:else if line.type === 'directive' && line.display}
      <div class="directive">{line.label}</div>
    {:else if line.type === 'lyric'}
      {#if showChords && line.chordLine}
        <div class="chords">{line.chordLine}</div>
      {/if}
      <div class="lyrics">{line.text}</div>
    {/if}
  {/each}
</div>

<style>
  .song-content {
    font-family: var(--font-lyrics, 'Courier New', Courier, monospace);
    font-size: var(--fs-lyrics);
    line-height: 1.3;
  }
  .blank {
    height: 0.8em;
  }
  .comment {
    color: var(--text-comment);
    font-style: italic;
    padding: 2px 0;
    white-space: pre-wrap;
  }
  .directive {
    color: var(--text-directive);
    font-weight: 600;
    padding: var(--spacing-xs) 0;
    margin-top: var(--spacing-sm);
    font-size: 0.85em;
    text-transform: capitalize;
  }
  .chords {
    color: var(--text-chord);
    font-weight: 700;
    font-size: var(--fs-chords);
    white-space: pre;
    line-height: 1.5;
    margin-top: 0.4em;
  }
  .lyrics {
    white-space: pre-wrap;
    word-wrap: break-word;
  }
</style>
