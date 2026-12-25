# Changelog

## Unreleased

- Project translated to English: interface, metadata, documentation and code identifiers.
- Files renamed: `js/sunflower.js`, `img/sunflower-full.png` and `img/sunflower-head.png`.
- Open Graph and Twitter metadata completed.

## 2.0.1 · 2026-12-24

- Actions updated to Node 24 (checkout v7, configure-pages v6, upload-pages-artifact v5, deploy-pages v5).
- GitHub Pages workflow renewed: publishes only the site files, checks local links, supports manual runs, skips documentation-only changes and cancels queued deployments.
- Code without comments; the explanation of measurements, sizes and structure moves to the README.

## 2.0.0 · 2026-12-24

Full rewrite with a responsive design.

- Scene adapts to any screen: phone in portrait and landscape, tablet and desktop. Uses the real visible mobile height (`dvh`) and safe areas.
- The spinning head is placed with percentages measured on the images and lines up with the one on the stem at any size.
- The plant sways from the base of the stem; the head speeds up and slows down smoothly in the wind direction.
- Sky with a sun and clouds; grassy ground.
- Keyboard control (← →, Space, Enter) in addition to touch and click, and a usage hint.
- Respects the system "reduce motion" setting and limits simultaneous effects.
- Reorganized code; effects with the Web Animations API.

## 1.0.0

First version: sunflower with an animated entrance, spinning head and an autumn breeze on click.
