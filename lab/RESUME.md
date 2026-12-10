# Lab: where we paused (10 Dec 2026, 22:45)

Paused for a planned power outage. Everything is committed on `redesign`. Large recordings and screenshots stay on disk only (see `lab/.gitignore`).

## Blind codenames

| Round | Codename | Studio |
|---|---|---|
| 1 | a | Fable |
| 1 | b | Neon |
| 1 | c | Opus |
| 2a | kilo | Neon |
| 2a | lima | Opus |
| 2a | mike | Fable |
| 2b | oscar | lima's studio (Opus) |
| 2b | papa | mike's studio (Fable) |

Kilo's studio builds nothing in 2b but keeps its jury seat.

## Scores so far

Round 1 council: C 7.3, A 7.2, B last. Dawood rejected all three as not Awwwards-worthy.

Round 2a blind jury (weighted, Awwwards rubric):

| Seat | kilo | lima | mike |
|---|---|---|---|
| Neon | 6.9 | 7.7 | 7.4 |
| Motion | 6.7 | 7.5 | 7.3 |
| Dawood | 6.2 | 7.5 | 7.2 |
| Design | 5.9 | 7.5 | 7.2 |
| Usability | 6.7 | 7.1 | 6.6 |
| Average | 6.5 | 7.5 | 7.1 |

## Round 2b state

`lab/r2/BRIEF-2b.md` holds the full-build brief. The direction is lima's "Conversion", plus mike's "Same verbs. Different load." chapter and kilo's hold-to-apply gate.

Both studios had just started when we paused, and both were cancelled. Anything in `src/**/lab/r2/oscar|papa` is a partial first pass.

To resume, send each studio thread a "continue round 2b" message. The previous T3 threads are "Round 2 · studio lima" (to become oscar) and "Round 2 · studio mike" (to become papa).

## After the builds

1. Run `npm run build`, then restart preview on port 4322.
2. Run the blind jury per `lab/r2/JURY.md`: design, motion, usability and Dawood seats, plus Neon.
3. Iterate until every seat scores 8.0 or more with no blocking findings, then show Dawood.

## Servers

Dev runs on 4321 and preview on 4322. Start them detached with `setsid nohup npx astro dev --port 4321 --host 127.0.0.1 &` (same for `astro preview --port 4322`) so they outlive the 2-hour background limit.
