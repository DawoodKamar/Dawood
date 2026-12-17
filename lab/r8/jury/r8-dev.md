## Dev: ranking (kite v6, juno v1, wren v1, plus kite v5 as baseline; best first)

I scored only on engineering and facts.

| # | Version | Fit to his taste /10 | Craft /10 | Beats v5? | One line |
|---|---|---|---|---|---|
| 1 | kite v6 | 7 | 7.5 | Yes | Fewest factual slips, and state, history and double taps are solid. But it weighs 1.4 MB on a phone and publishes the two draft posts. |
| 2 | juno v1 | 7.5 | 7 | Yes, after fixes | The best go-to-market story and the best demo taste. But Back after sunset leaves the site, a tap on the sun does nothing, and the share image is a 1×1 pixel. |
| 3 | wren v1 | 7 | 7.5 | Only after fixes | The real-page wall is the strongest scale idea. But two draft links are broken, the result is worded as "demo request" (it was form submissions), and the wall shows a Bank of England case study. |
| 4 | kite v5 (baseline) | 6 | 7 | n/a | Plus/minus accordion and the Arabic name, which he asked to remove. |

**Checks that passed on all three:**
- No console errors or page errors on day or night, at 360×640, 390×844 and 1440×900.
- No horizontal scroll.
- No scroll jank: frame gaps p95 17 ms and no long tasks, even with the CPU slowed 4×.
- Reduced motion works.
- No em dashes. Banned-word hits come only from Squirro URL slugs in wren's page data and from the Squirro demo's own caption in juno.
- None shows freelance dates or the Arabic name.

**Phone load, cold, no cache:**

| Version | Transfer | Largest paint element |
|---|---|---|
| kite v5 | 844 KB | portrait, 64 ms |
| kite v6 | 1,435 KB | lake photo |
| juno | 1,267 KB | `lake-day-3000.webp`, plus `lake-night-3000.webp` |
| wren | 783 KB | lake photo |

- kite v6 loads four below-the-fold demo images with `loading="eager"`.
- juno's lake uses `sizes="(max-aspect-ratio: 3/2) 180vw"`, so a 3× phone downloads the 3000 px day and night images.

## His ten points

1. **Arabic name.** All three removed it (0 matches for داوود or "means moon" in the built pages). No version misses.
2. **Lake.** All three replaced his own video with a Wikimedia photo. That goes past "sharpen the clip", so he must approve the swap.
   - Best: wren. It names the author, links both the source and CC BY-SA 3.0, and states the share-alike terms.
   - kite links CC BY 4.0 and keeps his clip available at `?photo=stack`.
   - Miss: juno. Its credit says "CC BY-SA 4.0" with no link to the licence, and nothing says its darkened night version carries the same licence.
3. **Scale.**
   - Best: wren. It shows 496 real page tiles from the public sitemap, and a pressed tile lifts out with "Open on squirro.com".
   - Miss: juno. Its section counts add up to 590 only through an invented group, "Resources and landing pages 94". Juno's own notes say the sitemap has 496 pages.
   - kite's stack of sheets is honest but abstract.
4. **Accordion.**
   - Best: juno. The pen notes use `aria-expanded` and `aria-controls`, close on Escape, and sit in the margin on desktop.
   - None of the three uses plus/minus. My test pressed every visible control, and each one changed the page.
5. **Voice and key results.**
   - Best: juno, for the gated, "limits said out loud" voice. It still overstates with "A change to the website passes through nine roles before it reaches me" (the brief only says he also built that workflow).
   - wren's "In short" block is the clearest list of results. Its main number is mislabelled ("of page views end in a demo request").
   - kite has the most accurate figures, and its chart is to scale on both axes.
6. **Demo Center.**
   - Best: juno, with six real captures you press through, then "Open the real Demo Center".
   - Miss: kite. It rebuilt chapter two of the Neo tour in HTML ("Lea Vogel", "Tue 29 Dec") instead of using captures, so the text must be checked against the tour.
7. **Type and form.** All three keep the Netlify contract exactly:
   - `name="contact" method="POST" data-netlify="true" netlify-honeypot="bot-field"`
   - a hidden `form-name=contact` field
   - a hidden `bot-field`
   - fields named `name`, `email` and `message`
   - `action` pointing at a thank-you page in its own folder, and every thank-you page returns 200

   kite also has a harmless `data-astro-reload` on the form. All fonts are self-hosted with licence files or notes.
8. **Night side.** All three put the running app first, in his order.
   - Dictation works on a 2-second touch hold in all three.
   - Best tap handling: wren, which answers a short tap with "That was a tap. Press and hold."
   - Miss: juno. Its sun has a grab cursor and an arrow hint, but a tap does nothing: side stays day and `--t` stays 0.000. Only a drag works. On kite and wren a tap on the sun starts the sunset.
9. **How I got here.** All three link the chemistry, hazmat and workshop rooms (all return 200) and keep it small. wren and kite get the 2018–20 and 2020–24 split right. juno merges it into one "2018 to 2024" row but says the same thing.
10. **Leadership and go-to-market.**
    - Best: juno, with "Three calls on how Squirro sells" and the opening line "what it says, and what it asks a buyer to do. Then I build it."
    - kite gives it the first section under the hero.
    - wren overreaches. "The website is half of my job. The other half is deciding … who it is for" and "Most weeks I'm in conversations with…" are both not in the brief.

**State and gestures:**
- `?view=night` (kite, wren) and `?side=night` (juno) all survive a reload and coming back from the CV page.
- kite and wren add a history entry when the sunset runs, so Back returns to day.
- juno replaces the history entry instead, so Back after sunset leaves the page. Tested: versions page → juno → sunset → Back lands on `/lab/versions/`.
- A second tap mid-sunset is ignored safely in all three, and the transition always ends in night.

## Fact and risk check

**kite v6**
- Publishes both draft posts as pages in the production build (`/lab/r7/kite/v6/thoughts/meeting-room-microphone/` returns 200). The brief filters drafts out in production.
- "put testimonials beside the form": the evidence file shows logos and testimonials with the form, and later testimonials *below* the form.
- "One summer I finally built five of them": the draft says the first two weeks of July. That's acceptable, but he should confirm it.
- Footer shows "You're reading version 67 of 69", which exposes the lab archive.

**juno v1**
- Invented group: "Resources and landing pages, 94 pages".
- The other section counts (102, 183, 77, 74, 33, 27) and "76 episode pages" are not in the brief.
- "Agent catalog 33" sits next to "the 14 agent pages", which is confusing.
- Implies cause: "Messaging has a new reader" ties the 14-page rewrite to the 8.2→10.8% rise. The brief lists them as separate facts.
- "8 fields → 1" as a headline: the evidence file says the total is still 6 to 8 fields.
- "The Demo Center is the product-led growth half of my job": not in the brief.
- "Freelance work, built with outside designers" includes Musubi, which had no outside designer in the brief.
- Criticism of the employer's earlier site:
  - "Four doors is a way of not deciding."
  - "Our 2024 hero … Nothing on the screen let them check." The "before" shot here is December 2024, which is his own redesign.
- "If you are hiring for marketing, growth or go-to-market…" reads as job-hunting, which the brief rules out.
- The og:image `og-default.png` is a 69-byte 1×1 PNG.
- No `noindex`, unlike the other two.

**wren v1**
- "share of page views that ended in a demo request" (said twice): the brief says page-view-to-*submission*.
- "The new look reaches every page by 2027" and "By 2027 the Neo relaunch reaches every page": the brief says *expected*.
- "half of my job", "who it is for", "Most weeks": not in the brief.
- "It was a go-to-market decision first and a React build second": not in the brief.
- "I want to know about the other eight": made-up sentiment.
- "Small, and used at home" (family apps): not in the brief.
- Customer naming: the page wall includes `/how-the-bank-of-england-is-driving-innovation-with-squirro` (shot: `/tmp/claude-1000/jury-dev-r8/wren-tile-boe.png`) and `/squirro-blog/standard-chartered-banks-future-fit-tech-strategy`. The brief says don't name Squirro customers.
- "gained customer logos, named testimonials and analyst recognition beside the form": the "Today" capture (`proof-after-1440.webp`) shows bullets, not logos.
- Broken links: both Thoughts items link to `/lab/r3/thoughts/<draft>/`, which returns 404 in the build.
- At 390×664 the line under his name sits on top of the church towers (`/tmp/claude-1000/jury-dev-r8/wren-390-first.png`).

**All three**
- He must confirm the switch from his own lake video to a stranger's photo of the lake.
- He must also confirm showing Gartner bar text (juno) and live Squirro captures, which show integration logos and a presenter thumbnail.

## The one to take forward

**kite v6.** Fixes:
1. Load the demo images in `Demo.astro` and `Scale.astro` lazily, and shrink the 120 KB serif font, so a cold phone load is back under 900 KB (now 1,435 KB).
2. Stop publishing drafts: filter `draft` in production in `PostList.astro` and `thoughts/[slug].astro`.
3. Change "put testimonials beside the form" to "with logos and testimonials".
4. Remove or hide the "version 67 of 69" site-history control from the public build.
5. Either swap the rebuilt whiteboard demo for real captures, as juno did, or check every line against the public Neo tour.
6. Get Dawood's OK on the Commons lake photo, or default back to `?photo=stack`.

**Grafts:**
- From juno: the pen-note markup and its opening line, and the six-capture demo strip. Leave behind the 94-page group, the "8 fields → 1" headline and the hiring line.
- From wren: the real-page wall, without the customer case-study pages, and its "That was a tap" feedback.

## Would Dawood open it on his phone and feel it is his? almost