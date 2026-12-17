## jury-ad — ranking (all 9 + the two baselines, best first)
| # | Version | Fit to his taste /10 | Craft /10 | Beats kite r6 v1 and v3? | One line |
|---|---|---|---|---|---|
| 1 | r7 kite v3 | 8.0 | 7.5 | **Yes** | It joins his two favourites. The first screen is the ink portrait, the blue pen name, the exact title and the 590 line, with his lake underneath and the name reflected in it. Dragging the sun down shows a real dusk. At night, six lights sit on the far shore, each project has an Audiowide title and a real capture reflected in the water. Weak spots: the day photo is still the soft video frame, and the page below the lake has little imagery. |
| 2 | r7 kite v1 | 7.5 | 7.3 | Narrowly | It's still the calmest first screen. Now it has the title, a dated proof and a crescent at the end of the pen line. The constellation night is new and more visual than r6 v3's text on navy. The day page is still thin: a generic 3D wave of dots with a clip-art document icon, and one capture. On the phone about 100px of white is left at the bottom. |
| 3 | r6 kite v3 (baseline) | 7.5 | 7.0 | — | Audiowide on his lake. The night side was text. |
| 4 | r6 kite v1 (baseline) | 7.5 | 7.0 | — | His face and the pen, then a thin article. |
| 5 | r7 juno v1 | 7.0 | 6.5 | No | It has the best idea of the round: "قمر means moon", so the night side is his name, under tonight's real moon photo, with large real captures. But nothing on the day first screen has craft to match the pen. Alexandria Light reads as a generic geometric face. The day scale is a spreadsheet-like waffle grid, and the draft posts don't link on the build. |
| 6 | r7 lark v1 | 6.5 | 7.0 | No | Its day page shows the most: a ring of 590 marks around a real capture, three annotated captures, and Arabic in a proper typeface (Alexandria). But sticker-style moon, sparkles and an orbit sit around his portrait, which reads as a children's book. The Funnel name is anonymous. |
| 7 | r7 kite v2 | 6.5 | 7.0 | No | The three-language switch works well, right to left included. But a red 3D telephone receiver and a beige keypad gadget for the night side bring back round 5's "product object" problem. |
| 8 | r7 lark v3 | 6.0 | 6.8 | No | It has the sharp bright-sky lake photo and the best-behaved tour. But the heavy green logotype shouts, his face is a 70px circle inside an "o", the colours aren't his, and the van section pulls the story back to the past. |
| 9 | r7 juno v2 | 5.5 | 6.3 | No | The headline types itself in, then the same waffle grid and lines as juno v1. Plain again. |
| 10 | r7 juno v3 | 5.5 | 6.5 | No | Shrinking the homepage into one of 590 pages is a clever scale idea. But the first screen becomes a dashboard (a grid plus filter pills), his face is small, and by default 33 relaunched pages are lit, so the page count leads. |
| 11 | r7 lark v2 | 5.0 | 7.0 | No | A large orange Option key render is the hero, and his face is an avatar. That repeats round 5. |

## Did they do what round 6 asked?
1. **Hybrid structure.** Done well in kite v3, which uses both options at once: v1's day screen above v3's lake. Done in kite v1, but there's still empty white below the fold on the phone. Lark and juno built their own openings, and juno v3's isn't calm.
2. **Pictures on the night side.** Done well in kite v3 (lights on the shore, real captures, reflections) and juno v1 (large captures under a real moon). Done in kite v1, but the captures are small 105px thumbnails on the phone. Lark v1 and v3 are fine. kite v2's keypad is a gimmick. In every version the Mac apps and the platform are still icons or charts, with no real image.
3. **Sunset.** Done in kite v3: a drag shows a visible dusk with stars, and there's a labelled pause. Only half done, because the day lake is still the soft `lake-1540` frame, not a sharp bright still, and the sun is a ringed UI disc. Lark v1 slides one screen across, juno v1 opens from the moon, and kite v1 cuts instantly.
4. **Scale.** "About 590 live pages" is in every first screen. The best picture of it is lark v1's ring around a capture. Kite's wave of dots is abstract and generic, and juno's grid looks like a dashboard. Lark v1 and v3 use annotated real captures. **Missing everywhere:** a strip of real page thumbnails. Juno lights the 33 relaunched pages by default.
5. **Skimmable and expandable.** Done well in kite (question headings, green tint) and juno v1. Kite's tint spills about 12px left of the text column.
6. **Language egg.** Done in kite v1 and v3: the pen writes داوود قمر. Done badly in one respect: the Arabic is a stiff, even-width line that doesn't look handwritten next to the Latin pen, and in kite v1 the crescent overlaps the first letter. Lark v1 has better letterforms but no pen. kite v2 previews each language on touch. French on tap is missing in kite v1 and v3.
7. **Tour.** No tour dims or hides the page anymore. Done best in lark v3: a Back / Next / Exit bar above the whole capture. kite v3's highlight is a hairline on a 346px capture, invisible on a phone. Juno's is fine.
8. **Versions archive.** Done in kite and lark as "Site history", with no studio or model labels. In kite it says "version 59 of 64" but the slider opens on 58, and there are no dates or notes. Juno puts it on the last footer line.
9. **Craft floors.**
   - Tracking is now between 0 and -0.012em everywhere.
   - Drafts render on the build in kite and lark. **In juno they are listed but not linked.**
   - There are no feathered cut-outs. kite v3's day photo is still soft.

## The best page so far, and what would make it the one
**r7 kite v3.** Fixes:
1. **Photo.** Swap `lake-1540.webp` for the sharp bright-sky lake still that lark v3 uses. On the phone, give the sky at least 120px above the shore (it's about 70px now). Make the sun a soft glow, not a ringed disc.
2. **Arabic pen.** Write داوود قمر as real handwriting with varied stroke weight, so it matches the Latin pen. If that can't be done, use lark v1's typeset Alexandria. Check that the Arabic reflection still reads in the water.
3. **Day imagery.** Replace the generic dot wave with lark v1's ring of 590 marks around a real capture. Add its three annotated captures (Home, Neo, Demos), plus a strip of real page thumbnails.
4. **Tour.** Make the highlight readable at 390px: a thick, high-contrast frame, or a zoomed crop that keeps the full capture in view beside it.
5. **Night.** Keep his presence there: the pen signature or a small ink figure on the shore. Get real images for Mac and Platform, such as a dictation screen recording or a release dashboard. Stop the bottom of the exhibit captures being cut off on desktop.
6. **Small grafts.** Use juno v1's "قمر means moon" as the moon's caption, but only if Dawood approves the line. Open Site history on the current version and give each entry a date and one line.

## Would Dawood open it on his phone and feel it is his? almost
kite v3's first screen is his face, his pen and his lake. The night side uses his Audiowide on his lake with his real projects. What still holds it back is craft: the soft photo, the stiff Arabic, and the thin day page below the lake.

I changed no files. My screenshots are in `/tmp/claude-1000/jury-ad-r7/`, and my sessions `jury-ad` and `jury-ad-desk` are closed.

### Critical Files for Implementation
- /home/devood/code/Dawood/lab/r7/kite/NOTES.md
- /home/devood/code/Dawood/lab/r7/lark/NOTES.md
- /home/devood/code/Dawood/lab/r7/juno/NOTES.md
- /home/devood/code/Dawood/lab/r6/jury/RESULT.md
- /home/devood/code/Dawood/lab/r6/FEEDBACK-dawood.md