# Round 4 · Ember’s ranking

**Build on [Yankee](http://127.0.0.1:4321/lab/r4/yankee/).** It gives a reader who never touches the portrait a complete hiring pitch. For someone who does, the small patch of mechanic’s clothing explains what the glass does. When the van’s beacon grows into the workshop, the visitor already knows how to get back.

## Scores

All scores are out of ten. I weighted Hire 50%, Story 25% and Craft 25% because the first 30 seconds matter most. Overall is rounded to one decimal. The scores compare the fronts as seen. The release blockers below apply even to the winner.

| Rank | Front | Hire | Story | Craft | Overall | One idea worth taking |
| ---: | --- | ---: | ---: | ---: | ---: | --- |
| 1 | [Yankee](http://127.0.0.1:4321/lab/r4/yankee/) | 9.0 | 9.4 | 9.2 | **9.2** | Give the portrait and the room openings the same lens. |
| 2 | [Atlas](http://127.0.0.1:4321/lab/r4/atlas/) | 9.2 | 9.1 | 8.6 | **9.0** | End each earlier chapter with a habit Dawood still uses. |
| 3 | [Zulu](http://127.0.0.1:4321/lab/r4/zulu/) | 8.8 | 9.3 | 8.7 | **8.9** | End the release checklist with “My approval” in ink. |
| 4 | [Rogue](http://127.0.0.1:4321/lab/r4/rogue/) | 9.4 | 7.4 | 8.9 | **8.8** | Let visitors count the result themselves by flattening the pins into a grid. |
| 5 | [Nova](http://127.0.0.1:4321/lab/r4/nova/) | 8.6 | 8.3 | 9.3 | **8.7** | Bring the trees in the portrait back at road level as the workshop comes into view. |
| 6 | [Ember](http://127.0.0.1:4321/lab/r4/ember/) | 8.6 | 8.4 | 8.7 | **8.6** | Move the typographic weight from the AI proposal to the person approving it. |
| 7 | [Relic](http://127.0.0.1:4321/lab/r4/relic/) | 8.6 | 7.8 | 8.5 | **8.4** | Make the giant Return key respond to the physical key and take me straight to the evidence. |
| 8 | [Xray](http://127.0.0.1:4321/lab/r3/front/xray/) | 8.1 | 7.4 | 8.0 | **7.9** | Pin the changes to the conversion curve and stop at the last public reading. |

## What decided the order

**Yankee** puts a quarter under each rate, defines the conversion and leaves room for Dawood’s face and approval responsibility even at 390. I could hold the lens over his face and change chapters without losing the pitch. The headline undersells how much of the website he owns.

**Atlas** makes the best case for his engineering judgement in the opening. “One fix updates 19 tours” says an enormous amount in five words. I could step from trucks into the van and return to Today with focus back on the ruler. But going back one year marker hides the entire hiring pitch. The first screen also leaves “conversion” undefined.

**Zulu** has the best line in the round, “Knowing what to check is still the job.” The signed work order makes that connection tangible. On the phone I had to look back up from the dated choices to inspect the changed screenshot. The flip, stamp and tear add a beat too many on repeat visits.

**Rogue** would get my first engineering interview. The quarter buttons took me from 51 to 6 to 24 submissions per thousand, and the phone evaluation shows the eight misses. The demo proves his skill immediately. At the doors the pins become a texture, and I learn much less about how those jobs changed his practice.

**Nova** makes the strongest visual cut in the round when the trees become a winter road. The portrait still works on a narrow phone. The promise to scroll back in time gets confusing when the evidence advances from 2024 to 2026. The three large scenes then occupy a lot of the route to Contact.

**Ember** gets the site, demos, denominator and dates across quickly. The O opening in TORQUE is a satisfying payoff. Without the caption, SPEC to TORQUE is a stretch, especially on a phone where the second word barely rests before the trip. No face and no inspectable capture make the proof feel more distant.

**Relic** makes the controls feel physical. I pressed Enter on desktop and tapped the key on the phone. The shelf works beautifully in two columns. Until I got there, the switch told me more about keyboards than about Dawood. The September capture also leaves the four-to-fourteen link change outside the visible crop.

**Xray** still has an excellent chart. But “I build where buyers find and try the product” made me work harder to identify the deliverable. On the phone the quick portrait change loses its chapter stamp, and the narrow strip makes comparing two whole pages difficult.

## Fix before shipping

- **Xray and Relic** label 2015–2018 “Hazardous waste.” The [facts brief](/home/devood/code/Dawood/lab/BRIEF.md:30) puts the earlier environmental role at Covanta and the hazardous-waste transport role at Aevitas from September 2016. Both rooms say 2016–2018. Use those years on the doors, or call the longer span “Environmental field work.”
- **Xray** calls the three rooms “Three jobs before the web.” Chemistry was a degree, and the mechanic years overlapped with shipping software. “Three chapters I still draw on” is accurate. Its phone evaluation also needs “per turn” after the 1.3-second median so it cannot read as a whole-call time.
- **Every route except Ember** opened Chemistry at 418 px wide in a 390 px reduced-motion viewport. The CV control ended at x = 398 and the dye spilled past the flask. This includes Relic’s local room. Apply the [static dye sizing fix](/home/devood/code/Dawood/src/pages/lab/r4/ember/chemistry/index.astro:7) to the common room and verify the local copy. Ember measured 390 px with the CV control ending at x = 370.

I found no other blocking claim in the copy I checked. Rogue’s per-thousand figures are equivalent rates. The [dated evidence](/home/devood/code/Dawood/lab/r3/research/squirro-wayback/EVIDENCE.md) supports showing the newer form and Demo Center as later work. The last public conversion figure is Q3 2025. Keep those December 2026 captures visibly separate from the explanation of the lift.

## The version I’d ship

Keep Yankee’s portrait, quarter labels, glass doors and quiet phone layout. Use Ember’s “I build the site and demos buyers use to try Squirro.” Give the Demo Center the Atlas line about one fix updating 19 tours. Put one short habit under each lens, starting with “I still check the work against the spec.” Keep the outage and CI response together. That gives the reader one interaction to learn and a reason to remember the person who built it.

## Check performed

I used all eight fronts in Chromium at 1440 × 900 and touch-emulated 390 × 844. I inspected the opening, scrolled, used each signature control or scroll sequence, opened the truck workshop and returned with Escape on desktop and the room’s Back control on phone. All 16 returns restored door focus and scroll within one pixel. I also tried Atlas’s top ruler entry at both sizes and opened Chemistry from every front with reduced motion at 390. I checked the form markup, CV and Thoughts links. Live delivery and physical phone performance were outside this review.
