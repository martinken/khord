# khord

A progressive web application for displaying ChordPro song files with a visual metronome. Designed for iPad (portrait mode) and installable to the home screen for offline use.

## Features

### Song Library
- Store and manage a library of ChordPro (`.chordpro`) files
- Songs are sorted alphabetically by title
- Add songs by loading a ChordPro file; if a song with the same title already exists you will be prompted to overwrite or cancel
- Delete songs from the library

### Setlists
- Create multiple named setlists from songs in your library
- Each setlist contains one or more named **sets**, each set holding an ordered list of songs
- Songs can appear in multiple setlists
- Import a setlist from plain text: the first line is the setlist name, subsequent lines that match a library song title are added to the current set, and unmatched lines start a new set

### Song View
- Displays song content parsed from ChordPro format
- Song metadata shown in the header: title, artist, tempo, key, and duration
- Chords can be shown above lyrics (default) or hidden entirely — useful for drummers who only need lyrics
- Lines beginning with `*` are shown as comments in a distinct color
- ChordPro section directives (e.g. `{start_of_verse}`, `{soc}`) are displayed with a label in a distinct color; `end_of_*` directives are hidden
- Swipe left/right to navigate to the next/previous song in a setlist

### Playback & Scrolling
- **Play/Pause** button starts and pauses the metronome and auto-scroll
- Song content auto-scrolls from top to bottom over the song's duration (`{duration:}` supports both `3:25` and `207` second formats)
- Manually scrolling during playback updates the playback position; auto-scroll resumes automatically after you stop
- Scrolling stops at the end of the song's duration; the metronome continues until you pause or navigate away
- Previous/Next buttons navigate between songs in the current setlist

### Metronome
- Visual metronome: a puck animates between two bounding walls so you can predict the beat from its position and velocity
- If no `{tempo:}` directive is present the metronome is hidden/greyed out

## Views

| View | Description |
|------|-------------|
| **Library** | Two-column layout listing all setlists and all songs |
| **Setlist** | Shows the sets and songs within a selected setlist |
| **Song** | Full-screen song display with header metadata, metronome, and scrolling content |

## Screenshots

### Library View
![Library View](assets/KhordLibrary.jpg)

### Setlist View
![Setlist View](assets/KhordSetList.jpg)

### Song View
![Song View](assets/KhordSong.jpg)

### Settings Dialog
![Settings Dialog](assets/KhordSettings.jpg)

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) 18+

### Install & Run

```bash
npm install
npm run dev
```

The development server uses HTTPS on port `5203` and listens on the local network. The production preview server uses HTTPS on port `5204`:

```bash
npm run build
npm run preview
```

Allow Node/Vite through Windows Firewall on private networks if another device cannot connect. Open the LAN HTTPS address printed by Vite in Safari or another supported browser.

### Local HTTPS certificates

Khord uses the same certificate layout as the other local PWAs. If `certs/khord-cert.pem` and `certs/khord-key.pem` exist, Vite uses them; otherwise it falls back to a basic self-signed development certificate. The certificate and private key are ignored by Git and must never be committed.

One-time setup in PowerShell:

```powershell
mkcert -install
New-Item -ItemType Directory -Force certs
mkcert -cert-file certs/khord-cert.pem -key-file certs/khord-key.pem localhost 127.0.0.1 ::1 <computer-name> <lan-ip>
```

Replace `<computer-name>` and `<lan-ip>` with the values shown by `hostname` and `ipconfig`. If mkcert is installed through Chocolatey but is not on PATH, use `C:\ProgramData\chocolatey\bin\mkcert.exe`. The iPad or iPhone also needs the mkcert root CA installed and enabled in **Settings → General → VPN & Device Management** and **Settings → General → About → Certificate Trust Settings**.

These certificates are for local development only. Production hosting must use a normally trusted HTTPS certificate; never distribute or reuse the development private key.

### Build for Production

```bash
npm run build
npm run preview
```

### Install and update the app

The built app is a PWA. On iPad or iPhone, open Khord in Safari and use **Share → Add to Home Screen**. On supported desktop and Android browsers, use the displayed **Install Khord** prompt or the browser menu.

Khord checks for updates when it starts, returns to the foreground, reconnects to the internet, and once an hour while open. When an update is ready, choose **Update now**. You can also use **Settings → Install & Updates → Check for updates**. There is no need to delete and reinstall the Home Screen app.

## Tech Stack

- [Svelte 4](https://svelte.dev/)
- [Vite](https://vitejs.dev/) + [vite-plugin-pwa](https://vite-pwa-org.netlify.app/)
- [Dexie.js](https://dexie.org/) (IndexedDB wrapper)

## ChordPro Format Notes

khord supports a subset of the [ChordPro](https://www.chordpro.org/) format:

- Metadata directives: `{title:}`, `{t:}`, `{subtitle:}` / `{st:}` (artist), `{tempo:}`, `{duration:}`, `{key:}`
- Section directives: `{start_of_verse}` / `{sov}`, `{start_of_chorus}` / `{soc}`, `{start_of_bridge}` / `{sob}`, and others
- Inline chords: `[Chord]` syntax inside lyric lines
- Comment lines beginning with `*`

## License

MIT © Kenneth Morris Martin — see [LICENSE](LICENSE)
