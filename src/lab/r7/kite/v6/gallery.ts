export const exhibits = [
  {
    key:'run', label:'Run', title:'My running app',
    intro:'I built a marathon training app that reads my Apple Watch data. It helped me get fitter and lose weight.',
    credit:'My plan adapts over 28 weeks. I can ask a local model about my runs. It calls tools I wrote and never sees the database.',
  },
  {
    key:'server', label:'Server', title:'My home server',
    intro:'A few years ago I couldn’t imagine running my own language model. Now I do, for things I want to keep private.',
    credit:'My server is the only machine I develop on. I reach it over a private network. A 35B model runs at about 53 tokens a second on a 12 GB laptop GPU.',
  },
  {
    key:'mac', label:'Mac', title:'Five tools for my Mac',
    intro:'I hold a key, speak and let go. The words land wherever I’m typing. I’ve used it every day since July 2026.',
    credit:'I also built a meeting transcriber, a read-aloud app, a clipboard manager and an image converter. All five run on my Mac.',
  },
  {
    key:'platform', label:'Platform', title:'One platform',
    intro:'I built and run a multi-tenant platform. Its AI voice receptionist takes table bookings. The data stays in the EU.',
    credit:'In ten weeks, 217 pull requests went through the same checks. Types, lint, tests, a build, then a browser opening every page.',
  },
  {
    key:'phone', label:'Phone', title:'A table in French',
    intro:'I built a phone agent that takes reservations in French. It says it’s an AI in the first sentence, reads back the booking and asks staff to approve by text.',
    credit:'I tested it independently. It isn’t taking calls for a restaurant.',
  },
  {
    key:'sites', label:'Sites', title:'Freelance websites',
    intro:'I build websites, AI agents and automations for Musubi and SCG/Sky Group.',
    credit:'',
  },
] as const;
export type Exhibit = typeof exhibits[number]['key'];

export const freelance = [
  {id:'musubi', label:'Musubi', story:'I built a bilingual booking site for two Montréal locations. Others made the photos and illustrations.'},
  {id:'sky', label:'Sky Group', story:'I brought seven company sites together in about 50 pages. I worked with an outside designer.'},
  {id:'scg', label:'SCG', story:'I built from an outside designer’s file and cut the first homepage visit from 11.6 MB to 0.8 MB.'},
] as const;
