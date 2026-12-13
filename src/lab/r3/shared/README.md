# Shared chrome for /lab/r3/

Owned by oscar. Import it read-only. If you need a change, ask in your `NOTES.md` rather than editing these files.

## What is here

| File | What it does |
| --- | --- |
| `Shell.astro` | The whole page shell: `<html>`, `<head>` (meta, OG, font preloads), the state classes on `<html>`, `<ClientRouter />`, the skip link, the fixed chrome and the door overlay. |
| `tokens.css` | Fonts (Switzer, Newsreader and the stamp face Martian Mono, self-hosted in `public/lab/r3/shared/fonts/`), colour, space and easing tokens, a small reset, the chrome styles and the door's view-transition rules. Imported by `Shell.astro`, so you get it for free. |
| `chrome.js` | Page lifecycle (`onPage`), the door transitions, Back and Escape, scroll restoration, the phone menu. No dependencies. |
| `ExitDoors.astro` | The end of an experience: "Back to Dawood Kamar" and "Next experience". |
| `experiences.ts` | The registry: id, name, row years and room years, length, route, front-page row, ground colour and glimpse image for each experience, and `FRONT`, the front page Back goes to when there was no door. Server-side only. |

## Use it in an experience

```astro
---
import Shell from '../../../lab/r3/shared/Shell.astro';
import ExitDoors from '../../../lab/r3/shared/ExitDoors.astro';
import '../../../lab/r3/hazmat/styles.css';
---
<Shell
  title="Hazardous waste, an experience. Dawood Kamar"
  description="One sentence on what this piece is."
  og="/lab/r3/hazmat/og.jpg"
  page="hazmat"
  experience="hazmat"
  chrome="light"
  ground="#F1F2EE"
  arrival={{ stamp: 'Ontario, 2016–2018', tone: 'warm', grain: 0.6, settle: 0.2 }}
>
  <!-- optional: your own control sits left of the Sound switch, styled with class="r3-btn" -->
  <button slot="controls" class="r3-btn" type="button" aria-pressed="false">Captions</button>

  <main id="main">
    …your beats…
    <p>Your one closing line that bridges to today.</p>
  </main>
  <ExitDoors id="hazmat" />
</Shell>

<script>
  import { onPage, reduced, restoreScroll, arrival } from '../../../lab/r3/shared/chrome.js';
  onPage('hazmat', () => {
    // set things up; return a cleanup that runs before the next page swap
    return () => {};
  });
</script>
```

Paths are relative to your page file; the depth changes with your route (the example is from `src/pages/lab/r3/hazmat/index.astro`).

**Read your length and years from the registry**, never type them: `import { experience } from '…/shared/experiences';` then `experience('hazmat').length` ("about a minute") and `.roomYears` ("2016–2018"). `.years` is the front-page row, which can cover more than your room.

### Shell props

| Prop | Meaning |
| --- | --- |
| `title`, `description` | Required. Every route needs its own. |
| `og` | Path to a 1200×630 image. Defaults to the site card. Each experience should have its own. |
| `page` | Goes on `<body data-page>`. Scope your scripts with `onPage(page, …)`. |
| `experience` | `'chemistry' \| 'hazmat' \| 'workshop'`. Switches the chrome to the fixed Back control and the CV pill. Without it you get the site bar (name, nav, CV pill, phone menu). |
| `chrome` | `'light'` (dark controls, for light pages) or `'dark'` (light controls, for dark pages). |
| `ground` | Your page background colour. It also becomes the colour of the door when someone leaves. |
| `current` | `'cv' \| 'thoughts'` marks the nav. Site pages only. |
| `arrival` | Experiences only. How the past looks when someone arrives: `{ stamp, tone, grain, settle }`. See "The trip" below. |
| `serif` | Preload the Newsreader roman. Only for pages whose first screen is set in it (the old front page, CV, Thoughts, thanks). Off by default. |

Slots: the default slot is the page; `slot="head"` adds tags to `<head>` (extra font preloads); `slot="controls"` adds controls left of the sound switch and the CV pill in experiences.

## The chrome rules (all routes)

- **CV pill:** fixed, top right, on every route. Don't cover it.
- **Back control:** fixed, top left, in every experience: "Back to Dawood Kamar". It returns to the row the visitor came from on the front page **they left from** (the trip record remembers that page, and "Next experience" carries it forward), with the scroll position restored. If that front page is the previous history entry it steps back; otherwise it goes to `<that front page>#row-<id>`. With no trip (a shared link, a reload in a new tab) it goes to `FRONT` (`/lab/r3/front/xray/`). On phones the row Back, Sound and CV is set at 13px so it fits at 390px; below 380px the visible label shortens to "Dawood Kamar" (the accessible name stays "Back to Dawood Kamar"). Keep your own controls in the `controls` slot to one short button on phones.
- **Escape** does the same as Back. If your experience uses Escape for something of its own (closing a panel), handle it on `document` or an element and call `e.preventDefault()`; the chrome listens on `window` and skips events that are already handled. Escape is ignored inside inputs, textareas and open dialogs.
- **Keep the top 72px of the screen free of controls of your own**, left and right, so nothing collides with the chrome. Art can run underneath it.
- **The top scrim:** once the page has scrolled 24px, a scrim sits behind the pills on every route, so text never shows through them: solid for the first 40px, then fading down with a light blur below that. It uses `--scrim`, which defaults to your `ground`. If a section changes the background colour, set `--scrim` on `<body>` as it comes under the top of the screen, or set it to `transparent` for blur only. End screens still need `padding-top: var(--bar)` or more, so a headline never starts under the pills.
- **The pills follow the band:** Back, Sound, your `controls` and the CV pill take their background from `--scrim` (84%), so they sit on the colour behind them. While `--scrim` is set on `<body>`, the chrome measures it and sets `body[data-band="dark"|"light"]`: on a dark band the pills get light ink and the CV pill turns light, on a light band the reverse. The "Esc" hint takes the pill's ink, so it holds 4.5:1 on every ground, orange included. Nothing to do on your side beyond setting `--scrim`. The pill colours are variables (`--pill-ink`, `--pill-bg`, `--pill-line`, `--cv-bg`, `--cv-ink`, `--cv-hover`) if you need to override one in a band of your own.
- `<html>` gets `js`, `rm` (prefers-reduced-motion), `fine` (mouse or trackpad) and `no-gl` (the browser has no WebGL2; no test context is made, because that stalls the door. A scene whose own context fails handles it itself) on load and again after every ClientRouter swap, plus `r3-scrolled` once the page has moved. Add your own classes in your own `astro:after-swap` handler.
- **Phone menu** (site pages): while it is open, everything behind it is `inert`, so focus stays in the panel.
- **Fonts:** the shell preloads Switzer everywhere, and the Newsreader roman only on pages that pass `serif`. Experiences preload only Switzer: preload what your own first screen uses through `slot="head"` with `crossorigin="anonymous"` (for example `/lab/r3/shared/fonts/newsreader-var.woff2`, or the italic if it is above the fold). Don't preload anything that first appears further down. On a ClientRouter swap the chrome drops any preload whose file the browser has already fetched, so soft navigation never warns about unused preloads.

## Lifecycle helpers in `chrome.js`

- `onPage(name, init)`: runs `init()` when `<body data-page="name">` is shown, on a full load or after a ClientRouter swap. If `init` returns a function, it runs before the next swap. Kill your ScrollTriggers, Lenis, WebGL loops, timers and listeners there.
- `reduced()`: `true` when the visitor prefers reduced motion. Your experience needs a complete reduced-motion version.
- `restoreScroll(scrollTo?)`: call it after you add pins or anything else that changes the page height in `init`. On back/forward and reload it goes back to the saved position, and with a `#hash` it goes to that element. Pass your own scroller if you use Lenis: `restoreScroll((y) => lenis.scrollTo(y, { immediate: true, force: true }))`.
- `arrival()`: `'door'` if the visitor came through a door, `'back'` if a door closed into this page, otherwise `''`.
- `sound`: the shared sound switch (see "The trip").
- `navigationType()`: `'load'`, `'push'`, `'replace'` or `'traverse'`.
- Events on `document`: `r3:door-reveal` when your title starts to set in, in the split's last frames (about 450 to 650ms after the click), and `r3:door-revealed` when it has set (400ms later; the title is fully set by about 0.9 to 1s after the click). Start heavy work (WebGL, particles) on `r3:door-revealed`. On a door arrival your first screen must already be in its final place: no opening animation of your hero.

## The trip: the present tears open

Going through a door takes the visitor back to where Dawood was at that point in his life. Coming back returns them to the present. The chrome does this for you, under the 1.2s budget, and never blocks input.

**Going in (a door on a front page, or "Next experience"):**
1. **0 to 120ms, the freeze.** The window's photograph is laid exactly over the window, untinted (the chrome copies the window's `<img>` by the box it is painted in, so the page's own crop, offsets and scale hold), and two horizontal slices of it step sideways at about 25fps (the same tear as the front page's windows). The door link and its row get `data-door-state="opening"`. A low swell plays if sound is on.
2. **About 120 to 500ms, the split (340ms).** The present page splits along the window's centre line: the top clips upward, the bottom clips downward, ease-in-out, each edge a hard 1px ink line. Behind it, standing still, is your first screen. This is the browser's own view transition: the old page is one captured picture (`view-transition-name: r3-page`, set by `html[data-r3-trip]`) whose clip opens; your page is live underneath. The split waits, frozen, until the room's own scripts have run and its first picture and preloaded fonts are in memory, so the room is complete when it shows.
3. **About 450 to 950ms, the arrival.** 90ms before the split is fully open your title starts to set in (see below), the place stamp appears bottom left and `r3:door-reveal` fires; `r3:door-revealed` follows once the title has set.

**Coming back (Back, Escape, or the browser's or phone's own Back to a page that holds the row):** your page stays as it is while the present closes in from the top and the bottom onto the row's window centre line (360ms), a 1px ink hairline holds (150ms), then the window refills from that line with its glimpse (260ms) while the hairline draws in to the window's width and goes. "Today, Switzerland" appears, two high notes play if sound is on, keyboard focus lands on the row's door and the row gets `r3:door-closing` / `r3:door-closed`. Only that row moves. While it closes the row carries `data-door-state="closing"`.

**Reduced motion, and browsers without view transitions:** a calm crossfade through the room's ground, both ways. The stamp and focus behave the same.

**Your first screen through a door:** it must stand complete and still from the first frame, in its final layout: no flood, no drop-in, no zoom from the window's framing (the tear starts from the window exactly as framed, and your hero is simply where it lives). Mark your title with `data-door-title` (one element, or each line with `style="--set-i:1"` and so on for a 60ms stagger). The chrome hides it while the present splits (`html[data-r3-arrive="hold"]`) and sets it in from its baseline over 320ms (`html[data-r3-arrive="set"]`). Everything else on your first screen shows at once.

**The stamp** is the front page's stamp face: Martian Mono caps, 12px (13px on phones), on a square ink block (`#0D0F13`, text `#F6F6F3`; inverted on `chrome="dark"`). It comes on in two hard steps, shows for about 3 seconds, and leaves at once on the first 80px of scroll, when another door opens, and on every page swap. It is skipped when the page loads already scrolled past 80px.

**Back and "Next experience":** Back steps back through history only when the previous entry is the front page row the visitor left from. After "Next experience" (room to room) it navigates to the original front page's row instead, so it never returns to the previous room.

**Declare your arrival look** with the `arrival` prop on `Shell`:

| Field | Meaning | Default |
| --- | --- | --- |
| `stamp` | A true place and time, shown on arrival for about 3 seconds. `'Toronto, 2009–2014'`, `'Ontario, 2016'`, `'Canada, 2018–2023'`. Use an en dash for ranges. Leave out what isn't known. | none |
| `tone` | Colour temperature of the past: `'warm'` (tungsten, late afternoon), `'cold'` (winter daylight), `'faded'` (an old print), or any CSS colour. | `'faded'` |
| `grain` | Film grain strength on arrival, 0 to 1. | `0.6` |
| `settle` | How much of the tint and grain stays after the trip, 0 to 1 (the kept grain is `grain × settle`, the kept tint `0.5 × settle`). A little keeps the time travel alive in the room: `settle: 0.2` with `grain: 0.6` keeps 0.12 grain and a 0.1 tint. Stay at or under 0.15 kept grain, and check your text contrast with it on. | `0` |

The stamp also shows on a direct load or a reload, without the trip. The kept look is drawn by fixed layers above your page (`.r3-tint`, `.r3-grain`, z-index 95), set at once when the room swaps in, so it stands still behind the split. They're hidden when not in use. Keep your page-load work light: the split waits for it. Chemistry creates its WebGL water only after `r3:door-revealed`, with the CSS ground standing in.

**Sound** is one switch for the whole site: a pill labelled "Sound" in the experience chrome, with `aria-pressed` for its state (pressed, it fills and its bars move). Off by default, remembered for the session. Import `sound` from `chrome.js`: `sound.on` tells you the state, `sound.context` is the shared `AudioContext` (null while sound is off), and a `r3:sound` event fires on `document` with `detail.on` when it changes. Never make sound while `sound.on` is false.

## The door (the contract for front pages)

- A door is a link with `data-door="<id>"`, `data-door-img`, `data-door-ground` and `data-door-tone`, inside an element with `data-door-row` and an `id` (`row-<id>`). `data-door-through` is no longer read.
- **The window** is the element marked `data-door-glimpse` (inside the link or the row). The tear copies its picture from the first `<img>` inside it, by that image's painted box (`getBoundingClientRect`, so CSS transforms, offsets like xray's off-centre framing, and scale all count) and its `object-fit` / `object-position`. With no `<img>` it uses the window's own `background-image`, then `data-door-img` centred. The split runs along the window's vertical centre. The window should have no visible border of its own outside that box.
- **`data-door-state`** on the link and the row: `"opening"` from the click until the page swaps (style the link filled, as on hover, and keep the window in its open look), `"closing"` on the row while the present closes and the window refills. The chrome hides the window itself during the close with an inline `clip-path` and refills it from its centre line; don't animate the window's own look during `r3:door-closing`, so it refills straight into its tinted rest state.
- After a return, the door the visitor lands on carries `data-landed` until it loses focus, so the row shows its rest look instead of replaying its open state.
- Hovering, focusing or touching a door's row prefetches the room, so the freeze is rarely held for the network.
- Glimpse images are 3:4 and at least 900×1200, and show the room's world, not a still life. The registry uses `public/lab/r3/<id>/glimpse.webp` as soon as that file exists (hazmat, workshop); chemistry's lives in `public/lab/r3/shared/doors/`. The old front page draws the hazmat leaf to the exact placard geometry of `hazmat/glimpse.webp` (the `LEAF` map in `src/pages/lab/r3/index.astro`), so a new hazmat glimpse needs a refit there. The trucks beacon is anchored on the dome in `workshop/glimpse.webp` (44.2%, 16.1%).
- Rooms: make your first screen start on your registry `ground`; it is the colour of the reduced-motion crossfade.

## Tokens you can use

Colour: `--ground #F1F2EE`, `--surface #FFF`, `--ink #15181F`, `--ink-2 #4F5561`, `--ink-3 #646A76` (4.8:1, 13px and up only), `--line`, `--line-2`.
Type: `--serif` (Newsreader, with a real optical-size axis: `font-optical-sizing: auto` is on by default), `--sans` (Switzer, 100 to 900, tabular figures by default) and `--r3-mono` (Martian Mono, the stamp face; width 75% to 112.5%).
Space: `--m` (page margin), `--gutter`, `--col` (one of 12 columns), `--bar` (72px, 64px on phones).
Easing: `--ease-out`, `--ease-in-out`, `--ease-quiet`.

You may add your own display face inside your experience for its art direction. Put the files in your own `public/` folder and preload them through `slot="head"`. The chrome itself stays in Switzer.

## Jury fixes that the chrome already covers

The state classes are re-applied after each swap, Escape, Back and the browser's Back work, scroll is restored, the controls have visible text labels, the phone menu is `inert` when closed and makes the page behind it `inert` when open, the top scrim keeps text from showing through the pills, and nothing is gated at first paint. Everything else in `lab/r2/BRIEF-2b.md` under "Fixes the jury requires" is yours: frame budget, DPR cap of 2, unpinning below 768px, text sizes, CSS backgrounds under any canvas, and so on.
