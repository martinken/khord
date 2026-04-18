import { writable } from 'svelte/store';

function createPlayback() {
  const { subscribe, set, update } = writable({
    isPlaying: false,
    elapsed: 0,
    startTime: null,
    pausedAt: 0
  });

  let rafId = null;

  function tick() {
    update(s => {
      if (!s.isPlaying || !s.startTime) return s;
      return { ...s, elapsed: (performance.now() - s.startTime) / 1000 + s.pausedAt };
    });
    rafId = requestAnimationFrame(tick);
  }

  return {
    subscribe,
    play() {
      update(s => {
        if (s.isPlaying) return s;
        return { ...s, isPlaying: true, startTime: performance.now(), pausedAt: s.elapsed };
      });
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(tick);
    },
    pause() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      update(s => ({ ...s, isPlaying: false, startTime: null, pausedAt: s.elapsed }));
    },
    stop() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      set({ isPlaying: false, elapsed: 0, startTime: null, pausedAt: 0 });
    },
    seekTo(time) {
      update(s => ({
        ...s,
        elapsed: time,
        pausedAt: time,
        startTime: s.isPlaying ? performance.now() : null
      }));
    }
  };
}

export const playback = createPlayback();
