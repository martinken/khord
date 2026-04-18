import Dexie from 'dexie';
import { parseMetadata } from './chordpro.js';

export const db = new Dexie('khord');

db.version(1).stores({
  songs: '++id, title',
  setlists: '++id, name',
  settings: 'key'
});

// Songs

export async function addSong(raw) {
  const meta = parseMetadata(raw);
  return db.songs.add({
    title: meta.title || 'Untitled',
    artist: meta.artist || '',
    tempo: meta.tempo,
    duration: meta.duration,
    key: meta.key,
    raw,
    createdAt: new Date(),
    updatedAt: new Date()
  });
}

export async function updateSong(id, raw) {
  const meta = parseMetadata(raw);
  return db.songs.update(id, {
    title: meta.title || 'Untitled',
    artist: meta.artist || '',
    tempo: meta.tempo,
    duration: meta.duration,
    key: meta.key,
    raw,
    updatedAt: new Date()
  });
}

export async function deleteSong(id) {
  const setlists = await db.setlists.toArray();
  for (const setlist of setlists) {
    let changed = false;
    for (const set of setlist.sets) {
      const idx = set.songIds.indexOf(id);
      if (idx !== -1) {
        set.songIds.splice(idx, 1);
        changed = true;
      }
    }
    if (changed) {
      await db.setlists.update(setlist.id, { sets: setlist.sets });
    }
  }
  return db.songs.delete(id);
}

export async function getAllSongs() {
  return db.songs.orderBy('title').toArray();
}

export async function getSong(id) {
  return db.songs.get(id);
}

export async function findSongByTitle(title) {
  return db.songs.where('title').equalsIgnoreCase(title).first();
}

// Setlists

export async function addSetlist(name) {
  return db.setlists.add({
    name,
    sets: [{ name: 'Set 1', songIds: [] }],
    createdAt: new Date(),
    updatedAt: new Date()
  });
}

export async function updateSetlist(id, data) {
  return db.setlists.update(id, { ...data, updatedAt: new Date() });
}

export async function deleteSetlist(id) {
  return db.setlists.delete(id);
}

export async function getSetlist(id) {
  return db.setlists.get(id);
}

export async function getAllSetlists() {
  return db.setlists.orderBy('name').toArray();
}

// Settings

export async function getSetting(key, defaultValue = null) {
  const row = await db.settings.get(key);
  return row ? row.value : defaultValue;
}

export async function setSetting(key, value) {
  return db.settings.put({ key, value });
}
