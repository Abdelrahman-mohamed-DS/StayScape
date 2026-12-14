# StayScape — Premium Stays & Experiences
Front-end only (HTML5 / CSS3 / vanilla JavaScript). No build step, no frameworks.

## Run
Open `index.html` in a browser (or VS Code Live Server). Internet is needed for fonts and photos.

## Pages
Landing (`index.html`) · Explore · Stay Details · Booking · My Trips (bookings / favorites / profile) · **Log in** · **Register**.
Light / Dark theme toggle in the navbar. Auth is simulated with localStorage (passwords are never kept in the session).

## Structure
`css/` styles · `js/pages` page logic · `js/services` data layer (mock, API-ready) · `js/components` shared header/footer · `docs/` architecture + requirements.

## Status / known gaps (be honest in the demo)
- **Landing page vs Figma:** NOT yet pixel-matched. The Figma file was not available when this was built.
  To finish it: open the Figma frame, then (1) set `--frame-w` / `--frame-h` in `css/style.css` to the frame size,
  (2) copy colors, fonts, font sizes, spacing, radii, shadows from Inspect/Dev Mode into the `:root` tokens and `.hero/.sbar/.card/.dc/.ft/.cta` rules,
  (3) give every image the exact Width x Height of the Figma image it replaces, (4) repeat for the dark frame under `[data-theme=dark]`.
- Data is mock data persisted in localStorage; no backend.
