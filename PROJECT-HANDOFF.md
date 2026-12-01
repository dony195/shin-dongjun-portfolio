# Portfolio project handoff

This folder contains the current portfolio website source. Open `index.html` to view it. Keep the `assets` folder beside the HTML and JavaScript files.

## Current update

- The Switzerland (`04 SWITZERLAND`) archive now has a 3D coverflow, side-card centering, wheel navigation limited to the carousel, a project detail dialog, and a local-only project editor.
- `intro.js` and `bgm.js` were not changed. The Paris showcase remains initialized by `paris-switzerland.js`; the Switzerland archive runs from `switzerland-archive.js`.
- The local editor appears only on `localhost`, `127.0.0.1`, `file:` pages, or when the URL contains `admin=true`.
- Project fields are saved in browser `localStorage`; uploaded media is stored in that browser's IndexedDB. Those browser-only saves do not travel in this ZIP.
- Use **JSON 내보내기** in the local archive editor to export the project list with uploaded media embedded. Keep that JSON if moving edits to another computer.

## If the chat is not visible on another computer

The ZIP preserves the project and this handoff, but it cannot make a Codex/ChatGPT conversation appear on another device. Open this file and provide the ZIP or this note in a new chat to continue with the current code and requirements. Browser-saved archive edits must be transferred separately using the JSON export.

## Current source files

- `index.html` — page structure and script loading
- `style.css` — site styling; the latest additions are scoped to the Switzerland archive
- `switzerland-archive.js` — 3D carousel, modal, local editor, and JSON export
- `paris-switzerland.js` — Paris showcase initialization
- `intro.js`, `bgm.js` — existing scene navigation and music behavior
