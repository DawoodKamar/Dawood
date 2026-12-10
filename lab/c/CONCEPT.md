# Concept C: Passes the check

## The idea

The site opens with two plain facts: "I run the web at Squirro. I used to fix trucks." Under them sits Lake Zurich, and its water is the only thing on the site that moves on its own. Everything after that reads like a service record. Each claim carries its before and after number, the Neo launch is a spec sheet, the path from chemistry to Head of Web steps down the page, and the way he works is drawn as a pipeline with the gates marked. Writing sits quietly near the end and looks deliberate with zero posts, and the CV is one click from the first screen.

## The wow moment

The lake. On load the photo opens from a thin horizon line while the headline widens along Archivo's width axis. Then the water starts to move: a slow swell, sun glints that twinkle only where the light already hits, and ripple rings wherever the cursor or a finger touches the water. The rings flatten with distance the way real ones do, and the sky and city stay still. One stone drops into the sun path on load so the first-time visitor sees that it responds.

Why it fits him:

- He lives in Zurich. The photo comes from his current site.
- He rebuilt a designer's Figma water effect as a 2 KB WebGL shader for scggroupllc.com. This hero demonstrates the same skill instead of claiming it.
- He cares about page weight. The current site plays a 3.9 MB video. This hero is a 1.1 KB shader (measured at build time and quoted in the caption) on a 41 KB photo, or 19 KB on a phone. The caption states those numbers, because numbers over adjectives is how he talks.

It stays calm. No library, one draw call, it pauses when off screen or in a background tab, and it lowers its own resolution if frames run slow. With reduced motion the visitor gets the still photo and a caption that says so.

There is one quieter echo of his method in the footer: "Check every page of this site" opens every page in the visitor's browser, follows every internal link and anchor, and reports what broke. It is the same gate he runs before a release.

## Type

- **Archivo** (variable, width 62 to 125, weight 100 to 900) for headlines, UI and numbers. It is a grotesque with an industrial, signage feel that suits a former truck mechanic without turning into a stencil costume. Headlines run wide and heavy, UI runs at normal width, data uses tabular figures.
- **Newsreader** for everything you read: a text serif designed for screens. It gives the short first-person sentences a human voice and makes the drafts comfortable to read.
- Both self-hosted as Latin woff2 files (Archivo 90 KB, Newsreader 58 KB; the italic loads only where italics appear). Metric-matched fallbacks keep the layout still while fonts arrive. Measured CLS on the home page is 0.

## Colour

| Token | Hex | Use |
|---|---|---|
| Paper | `#F3F5F6` | Page. A cool haze off the lake, not cream. |
| Ink | `#0E2238` | Text, rules, the "How I work" band and footer. Deep navy, clearly a colour. |
| Cobalt | `#1C5BBF` | The sky in the photo. Links, "after" bars, the current step. |
| Mist | `#E3E9EF` | Panels and the form well, so white fields read as fields. |
| Sun | `#F5BD2E` | Used once in meaning: the Gates step, the evidence numbers, focus on dark. |

Text pairs pass AA: ink on paper 14.7:1, slate on paper 7.0:1, cobalt on paper 5.8:1, field borders 3.5:1 against white.

## Pages

- `/lab/c/` home: hero and lake, Squirro, before and after, how I work, the path, independent projects, thoughts, contact.
- `/lab/c/work/` the full record, with every number.
- `/lab/c/cv/` the CV. Prints to two A4 pages, black on white, links shown.
- `/lab/c/thoughts/` and `/lab/c/thoughts/[id]/` writing. Drafts show in development, marked as drafts. The empty state shows the draft count and points to the rest of the site.
- `/lab/c/thoughts/preview/empty/` development only: the Thoughts page as production will render it with zero published posts. It builds no pages in production.
- `/lab/c/contact/` and `/lab/c/thanks/` the Netlify form and its thank-you page.

## What I would do next with more time

1. Fill the visible placeholders: designer credits for SCG and Sky Group, the photo and illustration credit for Musubi.
2. Add short screen recordings of the Demo Center and the three sites inside the project rows, with permission.
3. A colleague quote for the Squirro section, if Dawood can get one. There is no slot for it yet because the brief has no quote to use.
4. A dusk version of the lake for a dark mode, using the same shader with a different light model.
5. Subset the fonts further to cut around 40% of their weight, and test the shader on a low-end Android phone.
6. Swap the lab paths for real ones when the site moves to the root, including the contact URL printed on the CV.
