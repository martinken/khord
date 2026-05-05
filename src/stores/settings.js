import { writable } from 'svelte/store';
import { getSetting, setSetting } from '../lib/db.js';

function createSettings() {
  const { subscribe, set, update } = writable({
    showChords: true,
    fontSize: 'medium',
    colorScheme: 'graphite',
    lyricsFont: 'courier',
    autoStartMetronome: false,
    loaded: false
  });

  return {
    subscribe,
    async load() {
      const showChords = await getSetting('showChords', true);
      const fontSize = await getSetting('fontSize', 'medium');
      const colorScheme = await getSetting('colorScheme', 'graphite');
      const lyricsFont = await getSetting('lyricsFont', 'courier');
      const autoStartMetronome = await getSetting('autoStartMetronome', false);
      set({ showChords, fontSize, colorScheme, lyricsFont, autoStartMetronome, loaded: true });
    },
    async toggleChords() {
      update(s => {
        const newVal = !s.showChords;
        setSetting('showChords', newVal);
        return { ...s, showChords: newVal };
      });
    },
    async setShowChords(val) {
      update(s => {
        setSetting('showChords', val);
        return { ...s, showChords: val };
      });
    },
    async setFontSize(size) {
      update(s => {
        setSetting('fontSize', size);
        return { ...s, fontSize: size };
      });
    },
    async setColorScheme(scheme) {
      update(s => {
        setSetting('colorScheme', scheme);
        return { ...s, colorScheme: scheme };
      });
    },
    async setLyricsFont(font) {
      update(s => {
        setSetting('lyricsFont', font);
        return { ...s, lyricsFont: font };
      });
    },
    async setAutoStartMetronome(val) {
      update(s => {
        setSetting('autoStartMetronome', val);
        return { ...s, autoStartMetronome: val };
      });
    }
  };
}

export const settings = createSettings();
