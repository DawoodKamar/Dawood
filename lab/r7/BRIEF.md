# Round 7: hybrid, with Easter eggs worth finding

Start with `lab/r6/BRIEF.md`. Its goal, facts, rules, floors and "habits that made earlier versions look alike" all still apply. This file changes only the direction and the sandbox.

Then read Dawood's own verdict on round 6, `lab/r6/FEEDBACK-dawood.md`. Open the versions he liked, on a phone and a desktop:
- kite v1 at http://127.0.0.1:4321/lab/r6/kite/v1/;
- kite v3 at `/lab/r6/kite/v3/`, especially the night mode;
- kite v2 at `/lab/r6/kite/v2/`;
- juno v2 at `/lab/r6/juno/v2/`;
- juno v3 at `/lab/r6/juno/v3/`.

All of the code is in `src/pages/lab/r6/` and `src/lab/r6/`. Take anything that works.

`lab/BRIEF.md` has three new facts (14 Dec):
- the Neo relaunch is going site-wide, by 2027;
- his AI agents and automations for side projects, including Musubi and SCG/Sky Group;
- his name in Arabic, داوود قمر.

## The direction
Round 6 went "too far into the simplistic". Dawood wants a **hybrid**: a calm, simple first viewport with a signature moment, like kite v1's, and a page underneath that has more to it. It should be visual, show the scale of what he runs, and have layers you can discover.

- **The first viewport:** simple, with one signature moment. Kite v1's blue-pen name and kite v2's "Hello." are the two he is torn between. Make your own, at that level.
- **Scale:** he runs about 590 live pages of squirro.com, the demos and the design system, and the Neo relaunch is going site-wide. Make that scale felt and visual, not a number in a box.
- **Skimmable text with depth:** keep the text light and easy to skim. Anyone curious can expand a line to learn more (juno v2's idea). The details should feel like a reward, not homework.
- **Side projects as a second world:** kite v3's night mode was "very, very creative... not explored before". Push this further and make it more visual and more interesting to find. The side projects deserve real presence:
  - the AI agents and automations, including for Musubi and Sky;
  - the multi-tenant platform;
  - the Mac apps;
  - the French phone agent;
  - the freelance sites.
- **Easter eggs, layered and professional:** candidates are the night mode, a guided tour you can switch on, the language switch, the versions archive, and anything better you think of. A tour must never hide the page or lose the visitor. It stays oriented, shows its exit, and frames something wide enough to understand.
- **Results:** still in proportion. One strong proof among several, never the hero.

## Sandbox and versions
- **Where you may write:** only in `src/pages/lab/r7/<code>/`, `src/lab/r7/<code>/`, `public/lab/r7/<code>/` and `lab/r7/<code>/`, plus appending to `src/lab/versions.ts`. You may reuse anything under r6 by importing or copying it, but never edit another studio's files.
- **Your versions:** build each one at `/lab/r7/<code>/vN/`. Register it with the round label your task gives you, and an angle that names the Easter egg. Capture it with `node lab/tools/version-shots.mjs http://127.0.0.1:4321 <id>`.
- **Your notes:** write NOTES.md in `lab/r7/<code>/`.

## Done means
- **Checked:** you have looked at each version yourself, on a phone and a desktop, in motion. Every Easter egg has been tried by touch and by keyboard, and you have fixed what fails.
- **Compared:** you have held each version against kite v1 and v3, and made sure it is better than both.
- **The test:** Dawood opens it on his phone, thinks "this is me", and keeps finding things.
