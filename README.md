# Aura Music Player

A modern, responsive music player built with **HTML5**, **CSS3**, and **Vanilla JavaScript** (no frameworks).

## Project Structure

```
music-player/
├── index.html          # Semantic HTML structure
├── css/
│   └── styles.css      # Dark theme, glassmorphism, responsive layout
├── js/
│   └── script.js       # Player logic and event handling.
└── README.md
```

## Features

- Play, pause, next, and previous controls
- Progress bar with click-to-seek
- Volume slider with mute toggle
- Playlist with 6 songs (click to play, active highlight)
- Autoplay next song toggle
- **Shuffle** and **repeat** modes (none / all / one)
- **Keyboard shortcuts:**
  - `Space` — Play / Pause
  - `←` — Previous
  - `→` — Next
  - `↑` — Volume up
  - `↓` — Volume down
- **localStorage** persistence for last song, volume, and autoplay preference
- Rotating album art while playing
- Smooth animations on song changes

## Getting Started

Because the player loads audio from external URLs, open it through a local server (not `file://`):

```bash
# Option 1: Python
cd music-player
python -m http.server 8080

# Option 2: Node.js (npx)
npx serve .
```

Then open [http://localhost:8080](http://localhost:8080) in your browser.

## Customization

Edit the `PLAYLIST` array in `js/script.js` to add your own songs. Point `src` to local files in an `assets/` folder or external URLs, and set `cover` to an image path.

## Browser Support

Works in all modern browsers that support HTML5 Audio, CSS `backdrop-filter`, and ES6 JavaScript.
