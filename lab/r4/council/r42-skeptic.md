# Skeptic: ember, round 2. Score 9/10, blocking no. Ready: yes.
All four round 1 findings fixed (name static, past hint on first screen, both words at rest, local chemistry route gone).
New:
1. [should] The hover morph (type.js:10–110) now shows nothing new since both words print at rest, and it hides the today word while playing. The room photo in the O is hidden at rest (ember.css:161), so touch readers never see it. Fix: delete the morph, show the photo in the O at rest, start the aperture from the resting O.
2. [should] Doors.astro:145,159–163: the "Shipping software since 2018 / I built my service van's work-order system" block is a fourth truck row. Fold it into the SPEC row's bridge line.
3. [nit] type.js:123–135: the weight-swap on the slogan ends where CSS starts. Optional cut.
4. [nit] ember.css:241: phone contact min-height adds ~210px of empty scroll.
