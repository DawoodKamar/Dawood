# Lark, round 7

## Design plan before implementation

I opened the original, the r3 front, Kite 1–3 and Juno 2–3 in Chromium at 390 × 844 and 1440 × 900. The ink portrait has warmth, the spoken greeting makes a strong silhouette and the night switch gives a reason to return. Juno’s small openings make the work easy to skim. On the phone I want the reward to appear at the control, wide enough to understand, with a clear route back.

### v1 · Moonrise

Snow #ffffff, ink #162447, pen #244dd4, marigold #ffb72b, midnight #101c46, starlight #d9e6ff. Use Funnel Display with its round joins for the name, Switzer for body copy, and Alexandria for the Arabic name. A blue line draws a small sky around the unaltered graphite portrait. The moon where he looks opens a constellation of things he builds after work. Each star pairs a project with a miniature demonstration. The daytime work is told through a sky of small pages and inset details.

```
phone                         desktop
monogram        links         monogram                         links
  moon / portrait             Dawood                moon / portrait
  Dawood Kamar                Kamar                  orbit
  two short lines             two short lines
  work / after dark           page field             details
  field then details          project sky            story
  sky / writing / form        writing                form
```

### v2 · Right Option

Porcelain #f7f8f9, carbon #23262a, vermilion #dd4318, graphite #454b54, lamp #ffd8a1, frost #e7edf7. Use Schibsted Grotesk on the typewriter line and controls with a simpler Switzer text face. A right Option key is the one he touches every day to dictate. Make it feel pressable with bevels, a painted legend and a real depression. A sample puts words at the cursor without asking for the microphone. Show the day job in layers of real screens and the rest of his keyboard in the dark. No career history.

```
phone                         desktop
photo + name       CV         photo + name                    links
   option key                 large sample text        option key
   typed intro                try another sample       waveform
   switch sample              stacked site layers      proof
   proof + site stack         five keys on a dark keyboard
   project keys + story       selected tool in use
   writing / form             thoughts               contact
```

### v3 · Two windows

White #ffffff, bottle #103e37, lake #c5e5f0, cedar #155348, signal #bc3719, night #0c2f32. Draw the name as an original geometric wordmark. Use Geologica for its signs and text. Two round windows form the two o’s in Dawood. The lake, a portrait, his work and the winter van can change places. An optional short walk follows the actual page without dimming or cropping it. Bigger photographs, an unfolding strip of site pages and a wide dark project viewer below.

```
phone                         desktop
view switch       links       view switch                      links
   Daw( )( )d                    Daw( )( )d
   Kamar                         Kamar           introduction
   short introduction            change view     short tour
   work / overview            site panorama + opening captions
   after hours                dark project view + story
   van / thoughts / form      van             thoughts / form
```

### Check against the brief

A generic night toggle, an unrelated keyboard and a framed landscape could belong to anyone. I moved the moon into the portrait’s sightline, kept only the key used for his dictation app, and made his own name the frame for the photographs. Each control has a visible, ordinary route to the same material. Keep the conversion result in the work details, keep the page count in proportion, make the design system visible and tell the truth about the phone evaluation. Avoid rewriting his drafts or borrowing another studio’s layout.

## What shipped

I’d show Moonrise first. The portrait and crescent fit together at a glance on the phone. Right Option has the most direct invitation to play. Two Windows makes it easiest to walk somebody through what shipped.

### Moonrise, /lab/r7/lark/v1/

The blue orbit and gold moon sit behind and beside the untouched r3 ink portrait. Tap the initials to replay the drawing, or the Arabic name to switch the introduction in place. The exact role stays in English. The crescent and the labelled Side projects link lead to the same night sky. Tap or slide along the five phases of the moon for the Mac apps, a French reservation demo, AI workflows, the platform and freelance work. The arrow keys follow the same arc. The sky opens on Musubi. I switched from a constellation to phases so that a sideways gesture follows the moon’s changing shape and the vertical gesture keeps ordinary page scrolling.

Kite’s pen gave the day screen its pace. Here the line draws the sky, leaving the name readable immediately. The first pass allowed the orbit to show through the translucent portrait. I reserved the silhouette in the artwork behind it and moved the stroke below the face. There is no filter, mask or animation on the portrait. The night transition moves two intact screens edge to edge. This fixed the ghosting I saw with a crossfade.

### Right Option, /lab/r7/lark/v2/

A warm orange Option key presses down and a prepared sample appears beside the cursor. Tap the key or use Enter, Space or physical Right Option. French, Arabic and English run in a loop without reloading or asking for microphone access. The key is a CSS rendering for this page. The sample demonstrates the interaction, without running the native app or recording any audio.

The page marks below take the shape of a waveform. The night keyboard opens on the Mac transcriber. Switch rooms to see two speaker tracks draw together and the actual accuracy range change. The waveform is illustrative. The remaining keys cover the phone agent, AI agents, platform and freelance work. No earlier career material in this version.

### Two Windows, /lab/r7/lark/v3/

The two o’s in the original geometric lettering frame the lake and Dawood. Press either lens or Change view for Squirro, freelance work and the winter van. On a phone a larger photograph or site capture changes with the view. The water is a sharp still, with a short aperture animation on the landscape lens. The portrait stays still.

Tour my work goes to the same three captures that are available through ordinary scrolling. Back, Next and Exit sit above the whole image. The page stays readable, captions stay underneath, and Escape also exits. The final Write to me step moves focus to the name field. Side projects starts on the freelance sites. Below that, the van opens onto the change from mostly mechanical work in 2018–2020 to mostly software in 2020–2024. The van images are the existing r3 reconstructions.

## What changed after the jury

- All three first screens carry the exact title, about 590 live pages and a dated proof. The Swiss location and role are separate from any city.
- The work uses three actual captures with small annotations and five short expandable questions. The Neo design is still rolling out. The conversion result is inside the form answer.
- The maps use 590 marks and highlight 220 for the weekly audit. Both counts are approximate. The positions are illustrative and do not identify individual pages. All three patterns use the same source counts.
- The night chapters are sections of the same page. Daylight returns to the introduction, and a normal scroll goes to Thoughts. Changing projects keeps the choices in place. Actual captures are available for Musubi, SCG and Sky Group. I used the reported evaluations and release checks for the software without supplied screenshots.
- Site history reads the shared version list. It shows the current position, browses available phone captures, links to each route and restores focus on close. The public text omits internal labels.
- The lab pages load all blog entries and generate both draft routes unconditionally, including in static output. Each article identifies drafts. The original Markdown, including its unfinished parts, is unchanged. The shared CV and the workshop are linked without edits.

## Review and remaining choices

Compared with Kite v1, each opening now gives a hiring manager the job title and a proof without needing to scroll. Moonrise keeps the strongest link to the ink portrait. Right Option puts more weight on a tool than the other two. Two Windows makes the portrait smallest, with the larger lake photograph on phones. Compared with Kite v3, the second chapter in all three versions combines real site captures, visible project choices and explanations a reader can open in place. A visitor can reach all this through the ordinary page without finding the shortcut.

I’d check whether people notice the crescent before the second moon link in Moonrise. For Right Option, the next useful material would be a real recording of the native tool in use. For Two Windows, I’d ask whether the in-place tour makes the relationship between the launch page and the demos clearer. The current version keeps the whole picture at every stop.

## Checks

- Inspected the originals, the reference pages and all three Lark versions in Chromium on a 390 × 844 touch viewport and a 1440 × 900 desktop viewport. Reviewed intermediate animation frames as well as the final screens.
- Ran the touch and keyboard interactions at normal and reduced motion for all three versions. The checks exercise the introductory controls, page maps, three captures, five answers, five project choices, room comparison, freelance sites, site history, both articles, form validation and the thank-you route. Two Windows also covers tour navigation, exit, focus handoff and the van. The final matrix covers 12 runs and 604 activations. No page or console errors in the passing runs. A separate Tab walk verified all 130 default keyboard stops in order, with visible focus.
- The Moonrise checks also cover touch and mouse drags in both directions. At 360, 390 and 430 pixels I tried four quick reversals, tapped another phase immediately and scrolled vertically through the control. I handled touch release explicitly after Chromium suppressed the click that followed a flick.
- Checked 37 widths between 360 and 1920 pixels, plus expanded answers, project panels and introduction variants at six widths. No horizontal overflow or sub-44-pixel controls detected. TypeScript passed a targeted no-emit check. Both article routes, the CV and the workshop returned 200.
- In a separate 390 × 844 run at 3× density, switching in and out of the side projects gave a 95th-percentile frame time of 16.7–16.8 ms. The longest observed frame was 33.4 ms. These are headless Chromium timings. No physical device was used.
- Shared development-server reloads interrupted an early test and one full capture. I repeated them and inspected the saved images. The automated contact test intercepted the POST in the browser and redirected locally. No message was sent. The production build and a live Netlify delivery remain with the organiser.

Run `node lab/r7/lark/verify.mjs` for interaction checks or `node lab/r7/lark/widths.mjs` for responsive checks against the existing server. The interaction runner accepts an individual edition such as `v2`. The shared capture tool produced the six first screens and three full phone views. Extra interaction captures live in [screens](screens/).

| Version | Phone | Desktop | Full phone | Second world |
| --- | --- | --- | --- | --- |
| Moonrise | [390](../../../public/lab/versions/shots/r7-lark-v1-390.webp) | [1440](../../../public/lab/versions/shots/r7-lark-v1-1440.webp) | [Full](../../../public/lab/versions/shots/r7-lark-v1-390-full.webp) | [Moon phases](screens/v1-390-night.webp) |
| Right Option | [390](../../../public/lab/versions/shots/r7-lark-v2-390.webp) | [1440](../../../public/lab/versions/shots/r7-lark-v2-1440.webp) | [Full](../../../public/lab/versions/shots/r7-lark-v2-390-full.webp) | [Keyboard](screens/v2-390-night.webp) |
| Two Windows | [390](../../../public/lab/versions/shots/r7-lark-v3-390.webp) | [1440](../../../public/lab/versions/shots/r7-lark-v3-1440.webp) | [Full](../../../public/lab/versions/shots/r7-lark-v3-390-full.webp) | [Projects](screens/v3-390-night.webp) |
