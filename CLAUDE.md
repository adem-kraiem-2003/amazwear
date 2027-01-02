# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## graphify

A knowledge graph for the full workspace lives at `../graphify-out/`. Use it before reading source files:
```powershell
cd ..
graphify query "how does CartStore connect to the checkout flow"
graphify explain "PhosphorIcon"
graphify path "lib/api.ts" "CheckoutForm"
```
God nodes (highest impact when changed): `CartStore` (15 edges), `PhosphorIcon` (18).

There are no customer accounts: the storefront has no sign-in and orders are placed as a guest.

## Project Overview

Fashion e-commerce storefront built with Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4, and Zustand. Fetches all product and category data from the Django REST API at `http://localhost:8000` (configurable via `NEXT_PUBLIC_API_URL` in `.env.local`).

## Development Commands

```bash
npm run dev      # Start dev server with Turbopack on :3000
npm run build    # Production build
npm run lint     # ESLint
npm run typecheck # Type-check (tsc --noEmit)
npm test         # Unit tests (node --test; add new files to the list in package.json)
npm run campaign:prompt -- <campaign> <prompt>   # Prompt ready to paste (campaigns/README.md)
npm run campaign:asset -- <campaign> <name> <file> --source … --alt "…"
```

The Django backend must be running on `:8000` for data to load. Pages fall back gracefully when the API is down.

## Architecture

### Routes

| Route | Description |
|-------|-------------|
| `/` | First page: the logo intro, then the RYVO scroll film (`components/film/`): full screen, no site header (`FILM_PATH`) |
| `/home` | Home, right after the film: the plaza (brand), the campaign, products from the API, the plaza again (`HOME_PATH`, where the header logo leads) |
| `/collection` | Catalogue — product listing with search, filter, pagination (`COLLECTION_PATH` in `lib/routes.ts`, used by every shop link); `?category=<slug>` opens it filtered (`collectionPath()`) |
| `/product/[id]` | Product detail |
| `/checkout` | Checkout form |
| `/order-confirmed` | Order received: what happens next, then the order (`ORDER_CONFIRMED_PATH`) |

### Data Layer

`lib/api.ts` is the sole API client — all `fetch()` calls go through it. It reads `NEXT_PUBLIC_API_URL` (default: `http://localhost:8000`). All responses use Next.js ISR (`next: { revalidate: N }`). `lib/types.ts` defines the shared TypeScript types (`Product`, `Category`, `OrderPayload`, `OrderResult`).

### Dual Mobile/Desktop Component Pattern

Every page renders two separate component trees, toggled by Tailwind breakpoint:

```tsx
<div className="block lg:hidden">   {/* mobile */}
  <MobileXxx />
</div>
<div className="hidden lg:block">   {/* desktop */}
  <DesktopXxx />
</div>
```

Components in `components/` are organized by feature (`catalogue/`, `product/`, `checkout/`, `success/`) — each feature has separate `Mobile*` and `Desktop*` files. Never merge them; always create both variants when adding UI.

### Motion

Read `.claude/skills/ryvo-motion-quality/SKILL.md` before changing any movement, and before calling it done.

- **Tokens** in `styles/globals.css`: `duration-press|quick|move|panel` (120, 180, 260, 350ms) and `ease-out-expo|in-out-expo|drawer|cut`. The film and the intro keep their own timings.
- **One gesture**: an edge at 36°, the logo's slant (`cut-slab`, `cut-fill`, `cut-choice`, `PhotoCut`, `.cut-reveal`). A skewed slab needs an overhang of 0.3633 × its height on each side. Everything else is `Drawer`, `Fold`, `Accordion`, `SwapLabel`, `RollingNumber` or `PhotoZoom`: reuse them.
- **CSS first**: transform and opacity. framer-motion belongs to `components/film/` only (`bundle-guards.test.mjs` checks it).
- **Page changes** (`styles/page-transitions.css`, React's `<ViewTransition>`): a card's photo travels to the product page, and the film is cut away. The page itself is never captured, because the browser ignores taps on what it animates. A photo inside a `<ViewTransition>` needs an `onLoad`, or React holds the next page until it is decoded (`product-image.test.mjs`). The dev server does not prefetch: judge page changes on a production build.
- **Waiting for a page**: `instrumentation-client.ts` sets `html[data-page-change]` and a bar shows after 150ms. There is no `loading.tsx` on purpose: React keeps a waiting screen for at least 300ms, and it stops the photo from travelling.
- **What only the browser knows** (the bag, the last order) goes through `useHydrated()`. The server sends the rest of the page, forms included, and a form keeps what was typed before React took over (`CheckoutForm`).
- **Never**: `<style jsx>` (the app has no style registry, so its rules are missing from the server's HTML), `scroll-behavior: smooth` on the page (Back would glide: use `lib/scroll.ts`), a delay before showing content that is ready.

### Home page (the plaza)

`app/home/page.tsx` is brand first. Three sources, never mixed: `brand/brand.ts` (permanent words), `campaigns/` (everything seasonal, see `campaigns/README.md`) and the API (products). The page must still be recognisable with `NEXT_PUBLIC_CAMPAIGN=none`: check it when you change it.

- **The idea**: the logo is a place. Its letters are walls, its star is a sundial at the latitude of Tunisia, and the shadows show the real hour in Tunis (`lib/sun.ts`). From 18:00 to 6:00 the whole scene is in negative. "36°" and "Cut at 36°." are the brand's; "Black. White. Nothing in between." belongs to the campaign.
- **Words**: the two lines above are the only slogans. Every other sentence is a fact, said the way the owner writes the Instagram captions. No metaphor, no mirrored pair, no sentence about the brand itself.
- **The door**: the descent ends in the campaign's picture. `door.ts` gives it a place in the side of the blade and the last shot of the camera (`atTheDoor`). On the way there the 3D draws it on the wall with the same camera (`door-picture.ts` takes the still, or the clip's first frame; `renderer.ts` hangs it). The page's own copy waits below the screen and takes over at `AT_THE_DOOR`, where both show the same pixels, and the clip starts then. Do not move the real picture over the canvas while scrolling: Chrome repaints it on every frame. Without a campaign the descent ends in the shade.
- **Definition** (`detail.ts`, tested): on a slow card the 3D draws fewer points while it moves and all of them at rest. Resizing the canvas stalls such a card, so the definition changes seldom.
- **The looks** (`CampaignLooks`): once the clip of the door is over, a swipe shows the same person in another colour, behind an edge at 36° and the end of a wall. The browser does the gesture: an empty row that scrolls sideways lies over the picture, and `looks-stage.ts` reads `scrollLeft` to cut the layers. `look-store.ts` tells the words and the link which colour is on screen. The words are the negative of what is under them (`mix-blend-mode: difference`), so that the edge cuts them too. Today's looks are generated pictures, not photos (`campaigns/README.md`, `scripts/looks/README.md`).
- **Up close** (`CampaignDetails`): one photo of a whole garment and a camera that the scroll takes to its details. `camera.ts` is the maths (stops, and the zoom path of van Wijk and Nuij), `close-up.ts` moves the page, `CloseUpStage` is the only client component. The name and the price of the garment come from the API. In `still`, the garments are shown whole beside their words.
- **First paint without WebGL**: `PlazaPlan` is an SVG in the server's HTML, at the exact place where the 3D view starts (`plaza.test.mjs` compares the two). `use-plaza.ts` loads the renderer when the browser is idle and fades it in.
- **No 3D library**: `renderer.ts` is raw WebGL2, `glb.ts` reads the Blender file and `shaders.ts` computes the shadows. One canvas is moved between the first and the last screen (`stage.ts`), and it draws only when something changes.
- **Drawn in a worker**: `painter.ts` hands the canvas to `plaza-worker.ts`, because opening the graphics card alone can freeze a page for a tenth of a second. The page only computes the camera and the light. No `OffscreenCanvas` (Safari 16): `still`.
- **Live or still**: `plaza-boot.ts` sets `html[data-plaza]` before first paint. `still` (reduced motion, Save-Data, 2G, no WebGL2 in a worker or a lost graphics card) shows the same words and drawings in a normal page, without a sticky scene. `?plaza=still` and `?hour=21` force a state.
- **Header**: `HeaderStage` sets `html[data-stage]` (`shop`, `picture`, `bare`) from the `[data-immersive]` part under the header, the innermost first, and `html[data-ground]` over a dark part of the campaign. `home.css` does the rest. One logo is on screen, and it alone carries the name `ryvo-logo` that a logo travels to from the page before.
- **3D files** come from Blender: `scripts/plaza/README.md`.

### Order confirmation (the star)

`components/order-moment/` is the shop's one long movement, about 2.4s. It plays only once `createOrder` has succeeded, from `CheckoutForm` (checkout page and direct order on a product page): the star that breathes in the button while the order is sent rides the black of the button, thinned to a thread, to the middle of the screen, opens, becomes the logo and lands on the header.

- **Order of events**: the form gets the focus, `prepareOrderMoment()` fetches the animation and the next page is prefetched. The answer arrives, `coverPageFrom(button)` covers the page in 240ms and the route changes behind the veil. The logo lands on `[data-header-logo]`, the southern thread on `[data-order-thread]`, and `success.css` uncovers the page in reading order. `useOrderMoment` holds the phase (`idle`, `gather`, `land`, `done`).
- **Never in the way**: with reduced motion, a missing chunk, a part that is not where it should be or an error in the animation (`AnimationGuard`), the confirmation simply opens. A tap or a key plays the rest four times as fast, Back cancels it, and it gives up after 8s.
- **Sharp and smooth**: `departure.ts` computes every start value before the first render and puts each part of the logo on a whole pixel, because the browser rounds each layer on its own and the letters would drift away from the star. One animation per property on an element. Browsers ignore `animation-timing-function: var(...)` inside `@keyframes`: set the curve where the animation is called.
- **Sending twice is safe**: `isSending` blocks a second press at once, and a retry carries the same `orderKey`.

Tests: `components/order-moment/departure.test.mjs`, `lib/flight.test.mjs`, `lib/order.test.mjs`.

### Brand Intro (RYVO)

`components/intro/` is an isolated one-time intro to the film, mounted by `app/layout.tsx` (`<BrandIntro />` plus an inline `<head>` script). The script (`intro-boot.ts`) sets `html[data-intro]` to `play` or `skip` before first paint: it plays on `/` only (`INTRO_PATHS`), before the film, once per browser session (`sessionStorage` key `ryvo-intro-seen`), never under `prefers-reduced-motion`, and `?intro=1` forces a replay. The animation is pure CSS (`intro.css`, compositor properties only). `intro-controller.ts` only starts the exit (at 1.6s once `<HomeReady />` from `app/page.tsx` has set `html[data-home-ready]`, at the latest 2.0s, or on any user input) and removes the overlay; a CSS failsafe fades it at 3.2s even if JS never loads. The logo geometry in `ryvo-logo-data.ts` is generated from `public/brand/ryvo-logo.svg` (traced from a raster reference); replace both if an official vector is supplied. Tests: `node --test components/intro/`.

### Film (RYVO "36°")

`app/page.tsx` is a full-screen scroll film with no site header (`DesktopFilm` / `MobileFilm`, both wrapping `FilmScene`). Native scrolling only: a tall section (330vh desktop, 300svh mobile) holds a sticky full-viewport stage; scroll progress goes through a framer-motion spring (`useSpring`, critically damped) so a wheel notch glides, and that one smoothed value drives the canvas, the captions and the closing card. The canvas (`FilmCanvas`, `frame-store.ts`: blobs for every frame, only 13 frames decoded at a time, 9 ahead of the scroll direction and 3 behind, at most 4 decodes in flight, 8 s fetch timeout with retry) draws a pre-rendered image sequence and only cross-fades two frames while moving; the spring is the only smoothing, do not add a second one. The film shows one garment, the Arches Hoodie turning from back to front. Captions (a white label), the progress rail, "Skip film" and the closing card (the page colour cut across the last frame at 36°, then the real SVG logo from `components/intro/ryvo-logo-data.ts`, then "Shop the collection" and "Enter the site") are HTML driven by `useTransform`; the button opens the collection, "Enter the site" and "Skip film" go to the home page (`AFTER_FILM_HREF`). Timings, caption cues and the logo's place live in `film-manifest.ts`; pure maths in `film-math.ts`.

`film-boot.ts` runs before first paint (inline script in `app/layout.tsx`, so the choice survives client navigations back to `/`) and sets `html[data-film]`: `scrub` (the film) or `static` (reduced motion, Save-Data or 2G). `?film=1` forces the film. `static` shows `FilmStill` (one frame, the logo, "Shop the collection", "Enter the site", "Play the film"); if the opening frames fail or nothing arrives within 12 s the film falls back to `static`. The intro plays first; a swipe skips it instead of scrolling the film underneath. Breakpoints in JS and `<source media>` use `64rem` (Tailwind's `lg`), never px.

Frames are generated, not hand-made: `python scripts/film/build_film.py --v1-wide … --v1-tall …` (ffmpeg + numpy + Pillow; a second scene is optional, `--v2-wide`/`--v2-tall`, joined by a dip to black) grades the masters black and white (a second scene keeps the red of the hoodie sleeve) and writes `public/media/film/{desktop,mobile}/f_###.webp` (1280×720 and 720×1280, 24 fps) plus the generated `components/film/film-frames.ts`. Set `NEXT_PUBLIC_FILM_BASE_URL` to serve the frames from a CDN instead of `/media/film`; `next.config.ts` serves `/media/film/*` as immutable (URLs carry `?v=<hash>`). Tests: `node --test components/film/` (`scripts/load-ts.mjs` transpiles a module and its relative imports; `@/` aliases are not supported in tested modules).

### Global Layout

`app/layout.tsx` reads the categories once and hands them to every menu (`CategoriesProvider`; `shopLinks()` in `lib/routes.ts`). On `/collection`, `AddressWatch` tells `useAddressCategory` that only the query changed. It renders `<Drawers />` globally after `{children}`. `Drawers` renders both the cart drawer and the menu drawer, controlled by Zustand state. Mobile/desktop page-level CSS (`styles/mobile.css`, `styles/desktop.css`) is imported directly in each page file, not in the root layout.

### State Management

`stores/cart-store.ts` (Zustand) holds:
- `cartItems: CartItem[]` — cart line items; item identity is the composite key `(id, color, size)`
- `cartOpen / menuOpen` — drawer visibility flags
- `lastAdded` — the line the open bag points at

The lines are kept in `localStorage` (`ryvo-cart`); damaged ones are dropped when they are read (`restoreCartItems`).

### Styling System

Tailwind v4 with `@theme inline` tokens defined in `styles/globals.css`:
- **Colors**: Material Design 3 role names (`--color-primary`, `--color-surface-container`, etc.)
- **Typography**: `font-body-md`, `text-display-lg`, `text-display-lg-mobile` etc. — used as Tailwind utility classes
- **Spacing**: `px-margin-mobile` for consistent horizontal padding on mobile
- **Font**: Inter only; icons via `<PhosphorIcon>` (Phosphor Icons, `components/shared/PhosphorIcon.tsx`)

Use design tokens (`bg-surface`, `text-on-surface`, `font-body-md`) rather than raw Tailwind color/size utilities.
