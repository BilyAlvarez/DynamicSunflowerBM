# Dynamic Sunflower

Animated sunflower built with HTML, CSS and JavaScript, no dependencies. Tap one side of the screen and an autumn breeze blows toward that side.

## Features

- Animated entrance: the ground grows, the plant rises and the head appears.
- The head spins nonstop; with the wind it speeds up in the direction of the gust and slowly returns to its pace.
- The plant sways from the base of the stem.
- Wind lines and particles toward the tapped side; autumn leaves falling on both sides.
- Sky with a sun and drifting clouds.
- Responsive on any screen: phone in portrait and landscape, tablet and desktop. Sizes are based on the available side, use the real mobile viewport height (`dvh`) and respect safe areas (notch, bottom bar).
- Touch, click or keyboard control (← →, Space, Enter).
- Respects the system "reduce motion" setting.

## Checks

With Node.js 24 and Google Chrome installed, run `npm ci` and `npm test`.
Pull requests to main and pushes to main run the same syntax and browser checks.
Playwright Core is used only for testing and is excluded from the Pages deployment.

## Structure

```text
index.html          scene (sky, ground, plant, effects layer)
css/main.css        layout, sizes and entrance animations
js/sunflower.js     wind, head spin, particles and leaves (Web Animations API)
img/                sunflower-full.png and sunflower-head.png (500×500, transparent background)
.github/            CI and GitHub Pages deployment
CHANGELOG.md        version history
```

### How the head fits

The spinning head is placed over the one on the stem using percentages measured on the images (500 × 500 px, transparent background), so it lines up at any screen size:

| Image | Measurement |
|---|---|
| `sunflower-full.png` | head centered at (249.5, 161), 219 px diameter; stem base at y = 467 (93.4 %) |
| `sunflower-head.png` | flower centered at (249.5, 241), 331 px diameter |

In `css/main.css`, `.head` takes 68.9 % of the plant (`left: 15.5%`, `top: -1%`) and spins around `49.9% 48.2%`. The plant sways from `50% 93.4%`, the base of the stem.

### Sizes

- `--plant-size`: side of the plant box, `min(135vw, 72dvh, 860px)`. The drawing takes 59 % of the image width, so in portrait the box can be wider than the screen without cropping the sunflower.
- `--ground-height`: ground height, `clamp(56px, 13dvh, 170px)`.
- Phone in landscape (height ≤ 500 px): bigger plant and less ground.

### Code

- `js/sunflower.js`: a single `Sunflower` class. `gust()` coordinates the plant sway, the head speed change (`playbackRate`, negative to reverse the direction) and the effects. Each effect is animated with the Web Animations API and removed when it ends, with a cap of 160 at once.
- The scene entrance (ground, plant, head) is CSS; the spin starts when the head animation ends.

## Run locally

```bash
npx serve -l 3000 .
```

Open http://localhost:3000. To view it on a phone on the same Wi-Fi network, use the computer's IP: `http://<pc-ip>:3000`.

## Deployment

Live site: https://bilyalvarez.github.io/DynamicSunflowerBM/

The `.github/workflows/deploy.yml` workflow publishes to GitHub Pages on every push to `main` that touches the site (documentation-only changes do not deploy). It can also be run manually from **Actions → Pages → Run workflow**.

What it does:

1. Copies only `index.html`, `css/`, `js/` and `img/` into `_site/`.
2. Checks that every local file linked from `index.html` exists.
3. Uploads and publishes the site.

One-time setup: **Settings → Pages → Build and deployment → Source: GitHub Actions**. On a private repository, GitHub Pages requires a paid plan (Pro, Team or Enterprise); on the free plan the repository must be public.

All site paths are relative, so it works the same under `/DynamicSunflowerBM/` or on a custom domain.

## Credits

Developed by BMAS-DEV
