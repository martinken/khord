const METADATA_DIRECTIVES = {
  't': 'title', 'title': 'title',
  'st': 'artist', 'subtitle': 'artist',
  'tempo': 'tempo',
  'duration': 'duration',
  'key': 'key'
};

const HIDE_DIRECTIVES = new Set([
  'end_of_verse', 'eov',
  'end_of_chorus', 'eoc',
  'end_of_bridge', 'eob',
  'end_of_tab', 'eot',
  'end_of_grid', 'eog'
]);

const DIRECTIVE_LABELS = {
  'start_of_verse': 'Verse',
  'sov': 'Verse',
  'start_of_chorus': 'Chorus',
  'soc': 'Chorus',
  'start_of_bridge': 'Bridge',
  'sob': 'Bridge',
  'start_of_tab': 'Tab',
  'sot': 'Tab',
  'start_of_grid': 'Grid',
  'sog': 'Grid',
  'chorus': 'Chorus'
};

function parseDuration(val) {
  if (val == null) return null;
  const s = String(val).trim();
  if (s.includes(':')) {
    const parts = s.split(':');
    return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
  }
  const n = parseInt(s, 10);
  return isNaN(n) ? null : n;
}

function parseDirectiveLine(line) {
  const trimmed = line.trim();
  if (!trimmed.startsWith('{') || !trimmed.endsWith('}')) return null;
  const inner = trimmed.slice(1, -1).trim();
  const colonIdx = inner.indexOf(':');
  if (colonIdx === -1) {
    return { name: inner.toLowerCase().trim(), value: null };
  }
  const name = inner.slice(0, colonIdx).toLowerCase().trim();
  const value = inner.slice(colonIdx + 1).trim();
  return { name, value };
}

function parseLyricLine(line) {
  const chords = [];
  let text = '';
  let i = 0;

  while (i < line.length) {
    if (line[i] === '[') {
      const close = line.indexOf(']', i);
      if (close !== -1) {
        chords.push({ pos: text.length, name: line.slice(i + 1, close) });
        i = close + 1;
        continue;
      }
    }
    text += line[i];
    i++;
  }

  let chordLine = null;
  if (chords.length > 0) {
    if (chords[0].pos === 0 && text.startsWith(' ')) {
      text = text.slice(1);
      for (const c of chords) if (c.pos > 0) c.pos -= 1;
    }
    chordLine = '';
    for (const c of chords) {
      if (c.pos > chordLine.length) {
        chordLine += ' '.repeat(c.pos - chordLine.length);
      } else if (chordLine.length > 0) {
        chordLine += ' ';
      }
      chordLine += c.name;
    }
  }

  return { text, chordLine };
}

export function parseMetadata(raw) {
  const meta = { title: null, artist: null, tempo: null, duration: null, key: null };
  const lines = raw.split(/\r?\n/);
  for (const line of lines) {
    const dir = parseDirectiveLine(line);
    if (!dir) continue;
    const field = METADATA_DIRECTIVES[dir.name];
    if (!field) continue;
    if (field === 'tempo') {
      meta.tempo = parseInt(dir.value, 10) || null;
    } else if (field === 'duration') {
      meta.duration = parseDuration(dir.value);
    } else {
      meta[field] = dir.value;
    }
  }
  return meta;
}

export function parseSong(raw) {
  const metadata = parseMetadata(raw);
  const lines = raw.split(/\r?\n/);
  const parsed = [];

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed === '') {
      parsed.push({ type: 'blank' });
      continue;
    }

    const dir = parseDirectiveLine(trimmed);
    if (dir) {
      if (METADATA_DIRECTIVES[dir.name]) continue;
      if (HIDE_DIRECTIVES.has(dir.name)) continue;

      const label = DIRECTIVE_LABELS[dir.name] || dir.name;
      const displayLabel = dir.value ? `${label}: ${dir.value}` : label;
      parsed.push({ type: 'directive', label: displayLabel, display: true });
      continue;
    }

    if (trimmed.startsWith('*')) {
      let text = trimmed.slice(1).trim();
      if (text.endsWith('*')) text = text.slice(0, -1).trim();
      parsed.push({ type: 'comment', text });
      continue;
    }

    if (trimmed.startsWith('-')) {
      parsed.push({ type: 'comment', text: trimmed.slice(1).trim() });
      continue;
    }

    const result = parseLyricLine(line);
    parsed.push({ type: 'lyric', text: result.text, chordLine: result.chordLine });
  }

  return { metadata, lines: parsed };
}
