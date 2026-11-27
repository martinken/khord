<script>
  import { createEventDispatcher } from 'svelte';

  export let open = false;
  export let platform = 'other';

  const dispatch = createEventDispatcher();
  const close = () => dispatch('close');
  function handleOverlayClick(event) {
    if (event.target === event.currentTarget) close();
  }
</script>

{#if open}
  <div class="overlay" role="presentation" on:click={handleOverlayClick}>
    <dialog open class="dialog" aria-labelledby="install-khord-title">
      <div class="dialog-header">
        <div>
          <div class="eyebrow">Use Khord like an app</div>
          <h2 id="install-khord-title">Install Khord</h2>
        </div>
        <button type="button" class="close-btn" on:click={close} aria-label="Close installation instructions">×</button>
      </div>

      {#if platform === 'apple-mobile'}
        <ol>
          <li>Open Khord in Safari.</li>
          <li>Tap the <strong>Share</strong> button.</li>
          <li>Choose <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.</li>
        </ol>
        <p class="hint">After installation, open Khord from its Home Screen icon. Future updates can be installed inside Khord—there is no need to delete the app.</p>
      {:else}
        <p>Open your browser menu and choose <strong>Install Khord</strong> or <strong>Add to Home Screen</strong>. The exact wording depends on your browser.</p>
        <p class="hint">Once installed, Khord opens in its own window and remains available offline.</p>
      {/if}

      <button type="button" class="done-btn" on:click={close}>Done</button>
    </dialog>
  </div>
{/if}

<style>
  .overlay {
    position: fixed;
    inset: 0;
    z-index: 2000;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 0, .65);
    padding: var(--spacing-lg);
  }
  .dialog {
    display: flex;
    width: min(100%, 380px);
    flex-direction: column;
    gap: var(--spacing-lg);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--bg-secondary);
    padding: var(--spacing-lg);
  }
  .dialog-header { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--spacing-md); }
  .eyebrow { color: var(--text-secondary); font-size: var(--fs-list-sub); text-transform: uppercase; letter-spacing: .5px; }
  h2 { font-size: var(--fs-list-label); }
  p { line-height: 1.45; }
  ol { display: grid; gap: var(--spacing-sm); padding-left: 1.5rem; line-height: 1.5; }
  .hint { border: 1px solid var(--border); border-radius: var(--radius); background: var(--bg-primary); padding: var(--spacing-md); color: var(--text-secondary); }
  .close-btn { padding: 0 var(--spacing-sm); color: var(--text-secondary); font-size: 24px; }
  .done-btn { background: var(--accent); color: #fff; font-weight: 600; }
</style>
