<script>
  export let title = '';
  export let artist = '';
  export let tempo = null;
  export let songKey = null;
  export let duration = null;

  function formatDuration(s) {
    if (!s) return '';
    const min = Math.floor(s / 60);
    const sec = s % 60;
    return `${min}:${sec.toString().padStart(2, '0')}`;
  }
</script>

<div class="meta">
  <div class="title">{title}</div>
  {#if artist}<div class="artist">{artist}</div>{/if}
  <div class="badges">
    {#if tempo}<span class="badge">&#9833; {tempo} bpm</span>{/if}
    {#if songKey}<span class="badge">Key: {songKey}</span>{/if}
    {#if duration}<span class="badge">{formatDuration(duration)}</span>{/if}
  </div>
</div>

<style>
  .meta {
    padding: var(--spacing-xs) 0;
  }
  .title {
    font-size: var(--font-heading);
    font-weight: 700;
    line-height: 1.2;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .artist {
    font-size: var(--font-small);
    color: var(--text-secondary);
    margin-top: 2px;
  }
  .badges {
    display: flex;
    gap: var(--spacing-sm);
    margin-top: var(--spacing-xs);
    flex-wrap: wrap;
  }
  .badge {
    font-size: 13px;
    background: var(--bg-surface);
    padding: 2px 8px;
    border-radius: 4px;
    color: var(--text-secondary);
  }
</style>
