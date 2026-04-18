<script>
  export let message = 'Are you sure?';
  export let confirmText = 'OK';
  export let cancelText = 'Cancel';
  export let onConfirm = () => {};
  export let onCancel = () => {};
</script>

<!-- svelte-ignore a11y-click-events-have-key-events -->
<!-- svelte-ignore a11y-no-static-element-interactions -->
<div class="overlay" on:click={onCancel}>
  <div class="dialog" on:click|stopPropagation>
    <p>{message}</p>
    <div class="actions">
      <button class="cancel" on:click={onCancel}>{cancelText}</button>
      <button class="confirm" on:click={onConfirm}>{confirmText}</button>
    </div>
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
    z-index: 1000;
  }
  .dialog {
    background: var(--bg-secondary);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: var(--spacing-lg);
    max-width: 400px;
    width: 90%;
  }
  p {
    margin-bottom: var(--spacing-lg);
    line-height: 1.4;
  }
  .actions {
    display: flex;
    justify-content: flex-end;
    gap: var(--spacing-sm);
  }
  .cancel {
    background: var(--bg-surface);
  }
  .confirm {
    background: var(--accent);
    color: white;
  }
</style>
