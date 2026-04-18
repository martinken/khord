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
    restart() {
      update(s => {
        const startTime = s.isPlaying ? performance.now() : null;
        return { isPlaying: s.isPlaying, elapsed: 0, startTime, pausedAt: 0 };
      });
    },
    stop() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      set({ isPlaying: false, elapsed: 0, startTime: null, pausedAt: 0 });
    },
    seekForward(duration) {
      update(s => {
        const jump = duration * 0.1;
        const newElapsed = Math.min(s.elapsed + jump, duration);
        return {
          ...s,
          elapsed: newElapsed,
          pausedAt: newElapsed,
          startTime: s.isPlaying ? performance.now() : null
        };
      });
    },
    seekBack(duration) {
      update(s => {
        const jump = duration * 0.1;
        const newElapsed = Math.max(s.elapsed - jump, 0);
        return {
          ...s,
          elapsed: newElapsed,
          pausedAt: newElapsed,
          startTime: s.isPlaying ? performance.now() : null
        };
      });
    }
  };
}

export const playback = createPlayback();
