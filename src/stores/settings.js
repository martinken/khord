import { writable } from 'svelte/store';
import { getSetting, setSetting } from '../lib/db.js';

function createSettings() {
  const { subscribe, set, update } = writable({
    showChords: true,
    loaded: false
  });

  return {
    subscribe,
    async load() {
      const showChords = await getSetting('showChords', true);
      set({ showChords, loaded: true });
    },
    async toggleChords() {
      update(s => {
        const newVal = !s.showChords;
        setSetting('showChords', newVal);
        return { ...s, showChords: newVal };
      });
    }
  };
}

export const settings = createSettings();
