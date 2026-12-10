# Six Sides

## The idea

Dawood has had three trades: chemist, truck mechanic, web lead. All three have a hexagon in them. In chemistry it is a benzene ring, in the workshop it is a hex nut, and on the web it is the six steps he puts every piece of work through (spec, architecture, tests, a page check, evaluation sets, a person applies). The site uses that one shape to explain the person, so it reads as a profile of how he thinks and not as a grid of projects. Everything else is plain type, his own numbers, and a clear route to the CV.

## The wow moment

One section, directly under the hero: "Same shape, three trades". As you scroll, a white line drawing of a benzene ring thickens into a steel hex nut, the nut turns half a turn as if being tightened, and a yellow torque stripe is painted across it. Then it flattens back into a hexagon whose six corners light up one by one as the six gates.

Why it fits him: it is his real path, in order, and the torque stripe is the same idea as his CI gates. You mark a thing once it has been checked, so the next person can see the check was done. That yellow mark is the only accent colour on the site.

How it behaves:

- Scrolling is native. The section is tall and the stage is `position: sticky`. Nothing intercepts the wheel or touch.
- The 3D scene (three.js) is loaded only when the section is close to the viewport, and it only renders while the section is on screen.
- With reduced motion, no WebGL or no JavaScript, the same section is a static triptych of three SVG drawings with the same text. That is the default markup. The live version is an upgrade on top of it.

## Type and colour

- **Archivo** (variable, self-hosted). Used condensed and heavy for headlines and numbers, at normal width for labels, buttons and the CV. It has the feel of plate lettering on a truck or a parts label without being a novelty face.
- **Newsreader** (variable, self-hosted) for reading text and for his own description of how he works, set large. A serif keeps the site sounding like a person.
- Colour: zinc white `#edf1ef`, petrol ink `#0b2a33`, steel grey `#53666c` for secondary text, a deep petrol `#071f27` for the stage and footer, and torque-stripe yellow `#ffd21f` for marks, primary buttons and hover states.
- No monospace labels, no uppercase eyebrows, no card grid. Rules and tables carry the structure.

## What else is on the site

- Hero: the three trades as the headline, the portrait in front of the Lake Zurich video (poster first, video only after load and only if motion is allowed), and a four-fact strip so a recruiter gets role, city, languages and proof links at once.
- "How I work": his own description, set large, with three short notes.
- The day job: four short accounts and a before-and-after table with bars drawn to scale.
- Independent projects: a typographic list with one figure each. Outside designers are credited.
- Thoughts: a quiet list. With no posts it shows a deliberate empty state. Drafts are tagged in development.
- Contact: the Netlify form contract from the brief, with white filled fields, visible borders and inline errors.
- CV: prints to two A4 pages, black on white, with link addresses shown.

## Placeholders left on purpose

The CV has three visible `[TODO]` markers where the brief had no facts: the freelance work from 2023 to 2024, the employers and years for the mechanic and chemical technician jobs, and the name and year of the mechanic licence.

## With more time

- Replace the TODO markers with real facts, and add a downloadable PDF of the CV.
- Give the nut a proper chamfered profile and a subtle brushed-steel normal map, and test the stage on low-end Android phones.
- Add real screenshots or short recordings to two or three independent projects, once Dawood picks which ones.
- Draw a matching Open Graph image and favicon from the hexagon.
- Add a French version of the home page, since he works in French.
- Run the production build through Lighthouse and axe and publish the numbers in the footer.
