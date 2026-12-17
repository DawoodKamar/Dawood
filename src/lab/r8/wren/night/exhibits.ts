// The six lamps on the far shore, in the order Dawood asked for:
// the things he builds for himself first, freelance work last.
export const exhibits = [
  {
    key: 'run', label: 'Running', title: 'A running coach',
    intro: 'This one changed my life. I got fitter and I lost weight. It reads my Apple Watch and adapts a 28-week plan to what I actually ran.',
    small: 'A local model answers my questions through tool calls and never sees the database. 8,100 lines of Python, 170 tests.',
  },
  {
    key: 'server', label: 'Server', title: 'A server at home',
    intro: 'A few years ago I wouldn’t have imagined running my own server. Now it is my only development machine, and it runs a local model for the things I want to keep private.',
    small: 'Nightly encrypted backups keep three copies. Two are pulled by other machines, so the server can’t alter them. All are restore-tested.',
  },
  {
    key: 'mac', label: 'Mac', title: 'Tools on my Mac',
    intro: 'Five small apps that run fully on the device: dictation, a meeting transcriber that separates speakers, read-aloud, a clipboard manager and an image converter.',
    small: 'I’ve used the dictation every day since July 2026. The speech models are other people’s. My work is the apps around them.',
  },
  {
    key: 'platform', label: 'Platform', title: 'A web platform',
    intro: 'A multi-tenant platform I built and run on Next.js and Postgres, hosted in the EU. It includes an AI voice receptionist that takes table bookings.',
    small: '217 pull requests merged in ten weeks, each through the same gate. Passing tests grew from 707 to 1,628 in four weeks.',
  },
  {
    key: 'phone', label: 'Phone', title: 'A phone agent in French',
    intro: 'It takes restaurant reservations in French. It says it is an AI in its first sentence, reads the booking back, and staff approve by text.',
    small: 'Live models passed 52 of 60 test calls at a median 1.3 seconds a turn. It took ten real calls in a live demo. It has no customers.',
  },
  {
    key: 'sites', label: 'Sites', title: 'Freelance websites',
    intro: 'Three sites I built for others. I also build AI agents and automations for Musubi and for SCG and Sky Group.',
    small: '',
  },
] as const;
export type Exhibit = typeof exhibits[number]['key'];
