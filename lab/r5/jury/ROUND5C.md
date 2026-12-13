# Jury: round 5, third pass

Same jury, same anchors, same scale. Re-read your own files in this folder first: your baseline (`ad.md`, `dev.md`, `ux.md` or `neon.md`), your round 5b verdict (`r5b-ad.md`, `r5b-dev.md`, `r5b-ux.md` or `r5b-neon.md`) and `ROUND5B-RESULT.md`. **Re-visit one anchor Site of the Day live** before scoring.

In round 5b, all four of you voted lyra v8 and sol v5 Site of the Day, but by thin margins. Both studios have made a hardening pass on the combined findings. The new candidates (built preview server):
- **lyra v9**: http://127.0.0.1:4322/lab/r5/lyra/v9/ (previous: /lab/r5/lyra/v8/). Notes: lab/r5/lyra/NOTES.md
- **sol v7**: http://127.0.0.1:4322/lab/r5/sol/v7/ (cream; previous: /lab/r5/sol/v5/, and v6 is the canary version). Notes: lab/r5/sol/NOTES.md, lab/r5/sol/v7/REVIEW.md

The shared rooms (/lab/r3/) changed too. Entering a room no longer makes a throwaway WebGL context during the swap, and Chemistry releases its context after the door closes. Re-measure the doors.

Check each of your round 5b findings: fixed, partly fixed, not fixed, or made worse. Then judge both fresh. **Also say whether the new version is better than the one before it (v9 vs v8, v7 vs v5).** A regression matters as much as a fix. Phone first (390×844, touch, finger drag), then desktop, then one door in and back. Read-only. Never mention which AI model you are. Rules and context: `lab/r5/jury/BRIEF.md`; facts: `lab/BRIEF.md`.

Be as strict as before: **would this win Site of the Day today, and by a safe margin?**

## Answer
```
## <Seat> — anchor re-check
<anchor, score today>

## <Seat> — previous findings
### lyra v9
1. <finding> — fixed | partly | not fixed | worse — <evidence>
### sol v7
...

## <Seat> — scores
| Candidate | D | U | Cr | Co | Weighted | Verdict SOTD / HM / none | Better than previous? |
(include lyra v8 and sol v5 rows from your 5b verdict for comparison)

## What still stops a safe SOTD (per candidate, ranked; mark blocking-for-SOTD)

## Final call: which page should be Dawood's front page, and is it SOTD-worthy now, by a safe margin? yes | no
```
