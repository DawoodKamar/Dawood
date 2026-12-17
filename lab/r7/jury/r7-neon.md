# Neon: round 7 ranking (summary; the full text is in its T3 thread "Jury · Neon · round 7")

Ranking (fit to his taste / craft):
1. r7 kite v3 9.6/9.3, beats both baselines
2. r7 kite v1 9.2/9.1, beats both
3. r6 kite v3 (baseline) 9.0/8.8
4. lark v1 8.8/9.0
5. juno v1 8.9/8.1
6. kite v2 8.7/8.9
7. r6 kite v1 (baseline)
8. lark v3 7.9/8.7
9. juno v2 7.8/8.0
10. lark v2 7.5/8.8
11. juno v3 7.2/7.9

**Best:** r7 kite v3, "Lower the sun". Would Dawood feel it's his: yes.

Fixes:
1. **Platform bar chart.** A CSS specificity bug in `src/lab/r7/kite/Experiment.astro:94-95` draws 707 and 1,628 as the same full-width bar.
2. **Arabic signature.** Make the tap-to-write داوود قمر discoverable (graft lark v1's toggle cue), and tighten the ر tail.
3. **Mac exhibit.** `?project=mac` falls back to Musubi because the key is `apps`. Enrich the exhibit with lark v2's two-room transcriber comparison.
4. **Neo tour and day answers.** Dim the tour's surround to about 60% (as juno v1 does). Grow the day answers from 3 to 5, with the inline highlight on reveal.
5. **Sunset frames.** Remove the occasional 33 ms desktop frames during the sunset.
6. **Optional.** The juno v1 Swiss-time line, or the قمر = moon note.

**Juno fails on production:** drafts aren't clickable, inline links are 19–22px, and the archive links to the internal /lab/versions/ with its build-off labels. juno v1 also has dark-on-navy text at night.
