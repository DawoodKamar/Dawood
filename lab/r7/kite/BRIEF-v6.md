# Kite v6: Dawood's review of v5

Dawood reviewed v5 on his phone on 14 Dec. His verdict: "this is starting to materialize into something that looks nice... we're getting somewhere, that's interesting but not quite yet." Build **v6** at `/lab/r7/kite/v6/` (code in `src/lab/r7/kite/v6/`, assets in `public/lab/r7/kite/v6/`). Leave v1 to v5 untouched. Register `r7-kite-v6` in `src/lab/versions.ts` the way you registered v5, and save shots with `node lab/tools/version-shots.mjs http://127.0.0.1:4321 r7-kite-v6`.

Facts: `lab/BRIEF.md`, which has new entries marked "Dawood, 14 Dec". Read them first. The rules in that file still apply: sandbox, no installs, no build, no git writes, no AI-model names on the site.

## What to keep

- The first screen: the portrait, the blue pen signature, the title and the lake.
- The sunset. Dragging the sun or tapping "Side projects" to turn the lake to night is the part he likes most. In his words: "very well done."
- The six lights on the far shore as the way into the side projects. The content behind them changes (see below).

## What he asked for, section by section

### 1. The Arabic name: remove it

"Just the Arabic name on its own feels a bit forced and unnatural." Remove the داوود قمر signature toggle, its reflection and the moon line ("قمر means moon"). A whole-site language switch, as in r6 kite v2, might come back later. It is not part of this pass.

### 2. The lake photo: make it sharper

"It's a bit blurry. Is that normal? Is there a way to grab a better shot or recreate it?" The source is `public/bgvd-compressed.mp4`: a 9-second, 1920×1080 handheld phone clip at about 3.5 Mbit/s. The current site uses the same clip, so the softness comes from the source. Get the most out of it:

- Pick the sharpest frames: low motion blur and the fewest compression blocks on the shoreline and the Ferris wheel.
- Align a stack of them and merge it (median or mean) to remove compression noise. The camera is handheld, so align first, for example with ffmpeg `vidstab` or your own phase correlation in sharp.
- Sharpen gently, without halos, and export the phone and desktop sizes.
- Compare before and after at 100% and 200% on the shoreline. Save both crops to `lab/r7/kite/screens/v6/`.
- Use the new still only if it is visibly sharper and still looks like a real photo. Don't upscale with generated detail.
- Say in your notes how much it improved. A truly sharp shot needs Dawood's original file from his phone, and the organiser will ask him for it.

### 3. The web team section: show scale clearly

The goal is right: "emphasize the scale of my responsibilities." The ring of marks with screenshots in the middle doesn't work: "the screenshots in the circle just seem a bit confusing. I don't know what they are. I want to interact with them, but they do nothing."

Replace it with a way to show about 590 live pages that a visitor understands in two seconds. Anything that looks interactive must do something useful when touched, and anything inert must not look touchable. Two possible directions:

- The real site map: a zoomable or scrubbable grid of actual page thumbnails grouped by section, where the Neo pages light up as the site-wide relaunch spreads, rolling out to all pages by 2027.
- One page you can open into the many: tap a page and it unfolds into its section, then into the whole site.

Pick or invent one. Use real screenshots of squirro.com: it is public, and you can capture it with playwright.

### 4. The questions: replace the plus/minus accordion

"The accordion plus or minus, I mean this is the laziest implementation. There's no creativity, nothing at all that jumps out." Keep the idea from r6 juno v2: light, skimmable text, with depth for whoever wants it. Find a reveal that belongs to this site, for example annotations in the blue pen, a margin note that slides out, or something drawn from the lake. Keyboard and screen-reader access still apply.

### 5. The voice: how he works with AI, plus key results

He likes "I decide the architecture and write the spec. I direct AI agents to write most of the code, then I test the work and approve what ships." But "it could be done even better." His reference is how an engineer at xAI writes about working with AI: "responsible, genius, motivational, pushing the boundaries." He most likely means the "Grok Bot for Engineering" guide on grok.com.

Its voice:

- Short declaratives land the point, and longer sentences explain the process.
- The author sets the bar ("results that meet my bar"), and the agents are teammates with jobs.
- Autonomy is earned with gates: "If the review is highly confident and the blast radius is low, the PR is merged automatically. Otherwise, I'll review."
- Mistakes feed the playbook. Limits and costs are said out loud.
- The motivation comes from concrete numbers and practices someone could copy, not adjectives.

Write Dawood's version from his facts: the spec, the gates (tests, a CI check that opens every page, evaluation sets, "the AI proposes, a person applies"), about 20 skills, the weekly audit of about 220 pages, and "I approve what ships". Make it sound confident and responsible, with no hype words and no claims beyond the brief.

Then highlight the key results, clearly and briefly, but not as the hero:

- Conversion from 0.6% to 5.1% of page views (about 8x since he joined), with the work behind it: form above the fold, one goal, a two-step form, constant testing.
- The Demo Center brings in more qualified leads. There is no number, so say it in words.
- The Neo relaunch is going site-wide by 2027.
- About 590 live pages.
- Blog mobile LCP from 6.0s to 2.7s.

### 6. The guided tour becomes a Demo Center section

"The guided tour section is an interesting idea because it is part of something that I built, the Demo Center, that I'm proud of. But here it just looks random. It's demoing things on the website that are just not that interesting."

Turn it into a Demo Center section. Show what it is: interactive guided product demos on sample data, 19 of them on one shared guided-tour system so one fix ships to every demo, and the AI skill that turns a seller's description of a prospect meeting into a tailored, clickable demo. Show why it matters: buyers try the product before they talk to sales, and that brings in more qualified leads. Let the visitor try a small, faithful taste of a guided demo, using real captures from https://www.squirro.com/demo-center, and link to the real thing. Don't invent product claims.

### 7. Type, form and everything below the fold: less generic

"The fonts and even the form and everything else just feels a bit generic, not that interesting, not that creative, boring. Let's create a little bit more and make it still feel premium."

Before you build, write a token plan in your notes: 4–6 colours, type roles and a wireframe for each section. Name the defaults you are avoiding. Reconsider Switzer and Audiowide. Audiowide on the exhibit titles reads as a gimmick next to the pen. Find a pairing with character that suits a calm, premium page next to a hand-drawn signature, and self-host it.

The contact form should feel designed and specific to this site. Fields must still look like fields: a visible fill or boundary. Keep the Netlify contract exactly as written in `lab/BRIEF.md`. Every section should feel like the same hand drew it, not like a template under a good hero.

### 8. The night side: lead with the range of his interests

"We lead with Musubi. It might be a bit confusing for somebody." He wants the night side to show "the wide range of my interests... building things that are interesting, that I find practical, that solve problems for me."

Suggested order:

1. **The running app.** "This has changed my life in terms of getting more fit, losing weight." It is missing from v5 and he is proud of it. Facts: Apple Watch data, a 28-week adaptive plan, a local model answering questions through tool calls without seeing the database.
2. **The home server and local LLM.** It is his only development machine, reached over a private network. Nightly encrypted backups keep three copies, two pulled by other machines so the server can't alter them, all restore-tested. A local LLM runs a 35B model at about 53 tokens a second on a 12 GB laptop GPU, for things he wants to keep private and local. "Something that I wouldn't imagine doing."
3. **The productivity apps on his Mac.** Dictation, meeting transcriber, read-aloud, clipboard manager and image converter, all running on the device.
4. **The platform.** "The platform is nice. You can talk about the scale of that one": 217 pull requests in ten weeks, each through the CI gate, and passing tests from 707 to 1,628 in four weeks.
5. **The French phone agent.**
6. **Freelance websites.** Highlight them, but **remove every date**, including "Three sites in 2026" and launch dates.

Mention the AI agents and automations for Musubi and SCG/Sky Group inside the freelance stop, not as the lead.

**The dictation demo.** "When I click the button on the screen, nothing really happens. Is there something supposed to happen? It's not clear what the purpose of that interaction is." Either make it an obvious, satisfying demo (press and hold, and words appear as if dictated, clearly labelled as a demo) or remove the button. Apply the same test to every control in the night exhibits: if it looks pressable, pressing it must show something.

### 9. Optional: "How I got here"

He noticed the portals to his past careers (the chemistry lab, hazardous waste and truck rooms from r3) are gone. "Is that on purpose?... It could be a tab where we can do more about me... how I got here... Let's not completely give up on it, but let's not force it either."

Offer one quiet, on-page way to see the path: chemistry degree, hazardous-waste field work, truck mechanic (mainly 2018–2020), then building the work-order app (mainly 2020–2024), then Squirro. It could be a short expandable chapter or a small link row. The rooms still exist at `/lab/r3/chemistry/`, `/lab/r3/hazmat/` and `/lab/r3/workshop/` (see `src/lab/r3/shared/experiences.ts`), and you may link to them. Keep it optional and small, and don't make it a second hero.

## 10. Added later by Dawood: leadership, strategy and go-to-market (high priority)

"One piece that's missing from the story is just the leadership and expertise. As I am part of the marketing team and strategy and go-to-market, I am involved in a lot of decisions of how to market Squirro, how to go to market, how to build product-led growth... the approach and strategy. And this I feel like it's not really talked about a lot. There's a lot of focus on the web part, which sure is part of my job, but another big part of it is also how we communicate Squirro, how the messaging should be, campaigns. This might be a weakness of all of them... it is a messaging that I want to put out there, as my next role could be more that type of work versus technical."

What this means for the page:
- The day side has to read as a **marketing, growth and go-to-market leader who also builds**, not mainly as a web developer. His title, Website & Product-Led Growth Lead, already says this. The page should prove it.
- Give strategy, messaging and campaigns at least equal weight with the web build. It probably needs its own section near the top, and it should change the opening line under his name.
- The AI and technical craft stays, as evidence of how he executes. It is not the headline.
- Use only facts from `lab/BRIEF.md` (see the "leadership and go-to-market" entry). Show the thinking behind decisions he was involved in. For example, Squirro moved from many goals to one ("Book a Demo"), from claims to proof and self-serve, and from a monthly campaign bar to the Demo Center as the main button. Never invent internal strategy, campaign names or numbers.
- Write in his voice: someone who makes decisions about how a product is positioned and sold, and can explain why.

Dawood, a few minutes later: "I talked a lot with sales, sales enablement, product, product decisions, direction with the PLG product. I wear many hats." The leadership story is cross-functional: marketing, sales, sales enablement and product. See the "many hats" line in `lab/BRIEF.md`. Don't use the word "startup".

## Standing rules (unchanged)

- Never animate, warp or cover his face. The ink portrait stays as it is.
- Real scenes must look photographic.
- Copy is first person and plain, with no em dashes and none of the banned words in `lab/BRIEF.md`.
- His title is exactly "Website & Product-Led Growth Lead". Never name a city as where he lives.
- Keep the phone fit you proved in v5 (390×664, 375×667, 360×640) and the reduced-motion version.

## Definition of done

Build it, run it, look at it on a phone and on a desktop, and fix what you see. Repeat until you would show it yourself. Then hand back:

- `lab/r7/kite/NOTES.md`: a v6 section with the token plan, what changed for each of the nine points above, and the lake before/after.
- Screens in `lab/r7/kite/screens/v6/`.
- The archive entry and shots.
- A short final report: what changed, known gaps, and what you want the organiser to check.
