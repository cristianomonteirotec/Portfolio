# Cristiano Monteiro

Portfolio for my game development, mobile applications and multimedia work. [Published website](https://cristianomonteirotec.github.io/Portfolio/)

## Preview

Run `python -m http.server 8765 --bind 127.0.0.1` from this directory, then open [the homepage](http://127.0.0.1:8765/). The site uses relative paths and needs no build step. Use an HTTP server for the external SVG icons and model viewer.

## Updating the site

- The homepage is in `index.html`. The two featured projects have standalone pages in `keep-of-the-damned.html` and `tilt-maze.html`. Shared styles and interactions are in `portfolio.css` and `portfolio.js`. `theme.js` applies the stored light/dark preference before rendering, or uses the visitor’s system setting.
- Write English directly in the markup and add European Portuguese in the corresponding `data-pt` attribute on the text span. Keep each translated span text-only. Check both CV files when updating content.
- The homepage plays a muted version of the original dungeon loop. The poster appears until playback starts. Reduced motion and data saving prevent automatic playback.
- The tower viewer loads `images/tower.glb` from the Godot project. Its mesh reader in `tower.js` expects this particular export. Update the still and check the upgrade toggle if the model changes.
- When real gameplay media, development notes or a playable build are ready, populate the respective hidden section in `keep-of-the-damned.html` and remove its hidden attribute. Include a text alternative for gameplay and controls for video.
- Before release, review desktop and mobile layouts, keyboard navigation, motion preferences, both languages, source links and CV downloads. GitHub Pages serves the root of `main`. Changes on the redesign branch stay separate until approved.