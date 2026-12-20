# Flappy Mass — Telugu Edition

A mobile-friendly Flappy Bird-style browser game built with HTML, CSS and Canvas JavaScript. It is ready to deploy as a static site on Vercel.

## Run locally

Open `index.html` in a browser, or run a local static server from this folder.

## Deploy to Vercel

1. Upload this folder to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import that repository.
3. Keep Framework Preset as **Other**. Leave Build Command and Output Directory empty (or use `.` as the output directory if prompted).
4. Click **Deploy**.

## Included assets

- `player-face.webp`: player character
- `obstacle-1.webp` through `obstacle-5.webp`: rotating image obstacles
- `restart-thumbnail.webp`: game overlay thumbnail
- `flap-tap.mp3`: uploaded tap/flap sound
- `game-over.mp3`: uploaded game-over sound

The best score is stored in the browser using local storage. Sound starts after the first user interaction, as required by modern browsers.
