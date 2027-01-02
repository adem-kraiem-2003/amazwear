---
name: ryvo-motion-quality
description: Rules and checks for any change to movement in the RYVO storefront - the intro, the scroll film, the plaza's 3D descent, the door, page changes, reveals, hover and press. Use before adding or changing an animation, a transition, a camera point or a scroll-linked effect, and before saying such a change is done.
---

# RYVO motion quality

## Keep

- One gesture: an edge at 36°, the logo's slant. Reuse `cut-slab`, `cut-fill`, `cut-choice`, `.cut-reveal`.
- Timings come from the tokens in `styles/globals.css`. The film and the intro keep their own.
- CSS and the browser's View Transitions first. framer-motion stays in `components/film/`. No new animation library
  without a measured gain.
- Movement says what changed. If it says nothing, remove it rather than tune it.

## Rules learned on this shop

1. **Words enter after what moves behind them has stopped.** One smoothed value drives the camera and the words, so the
   order holds at any scroll speed. Check the ink under the words on real pixels, at every width.
2. **The camera stops only where it is meant to.** `camera.ts` is a monotone curve; `plaza.test.mjs` lists the rests.
3. **Nothing of the page moves over the WebGL canvas.** Chrome repaints it on every frame. Draw it in the scene, as the
   door is, and let the page's copy take over once it fills the screen (`AT_THE_DOOR`), with the same pixels.
4. **A canvas resize stalls a small card** (30 to 110 ms on Intel UHD). `detail.ts` changes definition seldom.
   Drawing in a side framebuffer to avoid the resize was tried: slower, because of the extra copies.
5. **One logo on screen.** The name `ryvo-logo` goes to the logo that can be seen. A hidden header logo gives an empty
   picture, and `:not(:only-child)` on `::view-transition-*` targets nothing in Chrome 159.
6. **Text before its sentence, out together.** A title or a number comes in first, its sentence just after; they leave
   at once and faster than they came.
7. **Every press answers the same way**, on the film as on the home page.

## Before saying it is done

1. `npx tsc --noEmit -p .`, `npm run lint`, `npm test`, `npm run build`. A pure rule gets its test first.
2. Production build, not the dev server (it does not prefetch and its timings mean nothing).
3. Widths 375, 390, 430, 768, 1024, 1280, 1440, 1920 and a phone on its side; day (`?hour=15`) and night (`?hour=21`);
   `?plaza=still`; the system's reduced motion; the keyboard; `NEXT_PUBLIC_CAMPAIGN=none`.
4. Timing before and after, same machine, same gesture: frame interval p50/p95/p99, share over 33 and 50 ms, on the
   integrated card and on the dedicated one. Lighthouse apart: it does not measure smoothness.
5. Look at the pictures. A number that got better while the page got uglier is a loss: undo it.

The measuring tools are in the workspace, outside this repository: `docs/motion-refinement/outils/`.

## Traps when measuring

- A headless scroll gesture needs `gestureSourceType: "mouse"`, also on a phone profile.
- The descent is smoothed: wait about 1.5 s after a jump before reading the page.
- A paused video shows its new frame after `seeked`, not at it: wait for `requestVideoFrameCallback`.
- One run is noise. The integrated card varies by about 15 % from one pass to the next.
