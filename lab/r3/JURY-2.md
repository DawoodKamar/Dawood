# Jury brief, round 3, second pass

Follow `lab/r3/JURY.md` for the request, how to look, the rules and the scoring. This file only changes what you judge and the answer format.

Since the first pass, the studios worked through a merged fix list, `lab/r3/FIXES-1.md`. Read it so you know what was asked and decided, including:
- the SCG card and the independent-project sub-facts are off the front page;
- the trucks story;
- the JotForm wording;
- lengths now come from the registry.

The first-pass verdicts are in `lab/r3/jury/`. Don't anchor on them; judge what is there now.

## What to judge (production build, port 4322)

| Piece | URL |
|---|---|
| Front page | http://127.0.0.1:4322/lab/r3/ |
| Chemistry | http://127.0.0.1:4322/lab/r3/chemistry/ |
| Hazardous waste | http://127.0.0.1:4322/lab/r3/hazmat/ |
| Truck room (the jury's pick from round one) | http://127.0.0.1:4322/lab/r3/workshop/ |
| Supporting | `/lab/r3/cv/`, `/lab/r3/thoughts/`, `/lab/r3/thanks/` |

All three doors on the front page now work. Ignore `/lab/r3/workshop/tango/`; it's retired and nothing links to it.

## Answer format

```
## <Seat>
Summary: one paragraph through your lens.

### Front page
Scores: Design N · Usability N · Creativity N · Content N · Weighted N.N
Blocking: yes | no
1. [blocking | should | nit] <where> — <what happens> — <fix>

### Chemistry
(same)

### Hazmat
(same)

### Truck room
(same)

### Door transition and shared chrome
Findings as above.

### What still stands between each piece under 8.0 and an 8
```
