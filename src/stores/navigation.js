import { writable } from 'svelte/store';

function createNavigation() {
  const { subscribe, set, update } = writable({
    view: 'library',
    songId: null,
    setlistId: null,
    setIndex: null,
    songIndex: null,
    history: []
  });

  return {
    subscribe,
    goLibrary() {
      set({
        view: 'library',
        songId: null,
        setlistId: null,
        setIndex: null,
        songIndex: null,
        history: []
      });
    },
    goSetlist(setlistId) {
      set({
        view: 'setlist',
        setlistId,
        songId: null,
        setIndex: null,
        songIndex: null,
        history: [{ view: 'library' }]
      });
    },
    goSong(songId, setlistContext = null) {
      update(s => {
        const hist = s.view === 'setlist'
          ? [{ view: 'library' }, { view: 'setlist', setlistId: s.setlistId }]
          : [{ view: 'library' }];
        return {
          view: 'song',
          songId,
          setlistId: setlistContext?.setlistId || null,
          setIndex: setlistContext?.setIndex ?? null,
          songIndex: setlistContext?.songIndex ?? null,
          history: hist
        };
      });
    },
    goBack() {
      update(s => {
        if (s.history.length === 0) {
          return { view: 'library', songId: null, setlistId: null, setIndex: null, songIndex: null, history: [] };
        }
        const prev = s.history[s.history.length - 1];
        const history = s.history.slice(0, -1);
        return {
          view: prev.view,
          songId: prev.songId || null,
          setlistId: prev.setlistId || null,
          setIndex: prev.setIndex ?? null,
          songIndex: prev.songIndex ?? null,
          history
        };
      });
    },
    updateSongPosition(setIndex, songIndex, songId) {
      update(s => ({ ...s, setIndex, songIndex, songId }));
    }
  };
}

export const navigation = createNavigation();
