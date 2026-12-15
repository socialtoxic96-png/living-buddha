# Bodhi Living — Mindful Buddhist Lifestyle Website (v2 with Scroll-Play Video)

A complete, responsive, GitHub Pages-ready website featuring a **scroll-controlled slow-play video background**, Daylight / Monastery Dusk theme toggle, Noble Eightfold Path explorer, guided breathing visualizer, meditation timer with a synthesized Web Audio Tibetan singing bowl, persistent daily mindful checklist, and filterable wisdom library.

## What’s New in v2: Scroll-Controlled Slow-Play Video
* **Scroll Play (Default Mode):** As you scroll down or up the page, the background video smoothly and slowly glides forward or backward in sync with your scroll position using damped `requestAnimationFrame` interpolation (no harsh jumping).
* **Glide Speed Control:** Click **Glide: Ultra Slow** in the hero bar to switch between **Ultra Slow** (dreamy inertia), **Gentle**, and **Responsive** scroll scrubbing.
* **Auto Slow Loop & Ambient Canvas:** Switch anytime between **Scroll Play**, **Auto Slow Loop** (continuous slow-motion playback), or **Ambient Canvas**.
* **Top Progress Hairline:** A subtle golden line at the top edge tracks your scroll-video position.

## Folder Structure

```text
bodhi-living-website/
├── index.html             # Main webpage (entry point for GitHub Pages)
├── css/
│   └── styles.css         # Responsive styling, scroll bar & Daylight / Dusk themes
├── js/
│   └── app.js             # Scroll-controlled video engine, singing bowl & UI logic
├── assets/
│   ├── background.webm    # Built-in seamless looping ambient background video (~628 KB)
│   └── fallback.jpg       # Static poster fallback image
└── README.md              # This setup & deployment guide
```

## How to Use Your Own Background Video

1. Save your video as **MP4 (H.264)**, ideally 8–20 seconds long and under **15 MB**.
2. *(Recommended for buttery-smooth scroll scrubbing)* If you have FFmpeg installed, encode your custom MP4 with frequent keyframes so seeking on scroll is instantaneous:
   ```bash
   ffmpeg -i input.mp4 -c:v libx264 -g 10 -keyint_min 10 -movflags +faststart -an assets/background.mp4
   ```
3. Place the file as **`assets/background.mp4`** — `index.html` automatically prioritizes it over the built-in `background.webm`.
4. You can also test any video from your computer immediately using the **Preview Local Video** button in the hero section.

## Publish Free on GitHub Pages

1. Extract `bodhi-living-website-v2.zip` on your computer.
2. Go to [github.com](https://github.com) and click **+** → **New repository**.
3. Give it a name (e.g., `bodhi-living`), select **Public**, and click **Create repository**.
4. Click **uploading an existing file** (or **Add file → Upload files**).
5. Upload **the contents inside** the `bodhi-living-website` folder (`index.html`, `README.md`, and the `css`, `js`, and `assets` folders) so that `index.html` sits at the repository root.
6. Click **Commit changes**.
7. Open **Settings → Pages**.
8. Under **Branch**, select **`main`** and folder **`/ (root)`**, then click **Save**.
9. Wait 1–2 minutes and refresh the page to open your live site:
   `https://<your-username>.github.io/<your-repo-name>/`
