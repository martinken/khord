<script>
  import { navigation } from './stores/navigation.js';
  import { settings } from './stores/settings.js';
  import Library from './views/Library.svelte';
  import Setlist from './views/Setlist.svelte';
  import Song from './views/Song.svelte';
  import { onMount } from 'svelte';

  onMount(() => {
    settings.load();
  });
</script>

{#if $navigation.view === 'library'}
  <Library />
{:else if $navigation.view === 'setlist'}
  <Setlist setlistId={$navigation.setlistId} />
{:else if $navigation.view === 'song'}
  <Song
    songId={$navigation.songId}
    setlistId={$navigation.setlistId}
  />
{/if}
