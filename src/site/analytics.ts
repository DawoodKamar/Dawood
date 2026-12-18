// Usage analytics: PostHog EU, cookieless. No cookies, no local or session storage, so no consent banner.
// PostHog counts unique visitors with a server-side hash that changes every day.
// It loads only on the real domain, after the page is idle, so it never competes with the first screen.
//
// Opt your own browser out: open any page with ?ph=off (undo with ?ph=on). That flag is the only thing stored.
// PostHog's heatmap toolbar still works in an opted-out browser; it loads PostHog without recording.
//
// Events, besides $pageview, $pageleave (with scroll depth), autocaptured clicks, web vitals and errors:
//   world_switched  {to: 'night'|'day'}    the sun / moon switch on the front page
//   project_viewed  {project}              a side project light on the night side
//   section_seen    {section}              a front page section came into view (once per page view)
//   contact_started                        first focus in the contact form
//   contact_submitted                      the contact form was sent (no field values)

// The project key is public by design: it can only send events, not read them.
const KEY = import.meta.env.PUBLIC_POSTHOG_KEY || 'phc_tZzUqNqVhMqzCp8hbHaiNcK4FjAX7zqXkV48syrNB9qs';
const HOSTS = /^(www\.)?dawoodkamar\.com$/;
const OPT_OUT = 'analytics-off';

type Props = Record<string, string | number | boolean>;
type Client = { capture: (event: string, props?: Props) => void };

let client: Client | undefined;
const queue: [string, Props | undefined][] = [];
let lastPath = '';
let boundBody: HTMLElement | null = null;

function optedOut() {
  try {
    const flag = new URLSearchParams(location.search).get('ph');
    if (flag === 'off') localStorage.setItem(OPT_OUT, '1');
    if (flag === 'on') localStorage.removeItem(OPT_OUT);
    return localStorage.getItem(OPT_OUT) === '1';
  } catch {
    return false;
  }
}

export function track(event: string, props?: Props) {
  if (client) client.capture(event, props);
  else if (queue.length < 100) queue.push([event, props]);
}

function pageview() {
  const path = location.pathname + location.search;
  if (path === lastPath) return;
  lastPath = path;
  track('$pageview');
}

// Which front page sections a visitor reached. Named by id, or by their heading's id.
function watchSections() {
  const sections = [...document.querySelectorAll<HTMLElement>('main section[id], main section[aria-labelledby]')];
  if (!sections.length || !('IntersectionObserver' in window)) return;
  const seen = new Set<string>();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target as HTMLElement;
      const name = el.id || el.getAttribute('aria-labelledby') || '';
      observer.unobserve(el);
      if (!name || seen.has(name) || el.closest('[hidden]')) continue;
      seen.add(name);
      track('section_seen', { section: name });
    }
  }, { threshold: 0.35 });
  sections.forEach(s => observer.observe(s));
}

function watchContact() {
  const form = document.querySelector<HTMLFormElement>('form[name="contact"]');
  if (!form) return;
  form.addEventListener('focusin', () => track('contact_started'), { once: true });
  form.addEventListener('submit', () => track('contact_submitted'));
}

function bindPage() {
  if (boundBody === document.body) return;
  boundBody = document.body;
  pageview();
  watchSections();
  watchContact();
}

async function load(silent = false) {
  const { default: posthog } = await import('posthog-js');
  posthog.init(KEY, {
    api_host: 'https://eu.i.posthog.com',
    ui_host: 'https://eu.posthog.com',
    defaults: '2026-08-30',
    cookieless_mode: 'always',
    person_profiles: 'identified_only',
    capture_pageview: false, // bindPage sends it, so the front page's ?project= history steps don't count as pages
    capture_pageleave: true,
    capture_heatmaps: true,
    capture_dead_clicks: true,
    capture_exceptions: true,
    capture_performance: { web_vitals: true, network_timing: false },
    disable_session_recording: true,
    disable_surveys: true,
    disable_web_experiments: true,
    request_batching: false, // send each event at once: a short visit still counts if it ends before a batch would
    opt_out_capturing_by_default: silent,
  });
  if (silent) return;
  client = posthog;
  for (const [event, props] of queue.splice(0)) posthog.capture(event, props);
}

function whenLoaded(run: () => void) {
  const go = () => ('requestIdleCallback' in window ? requestIdleCallback(run, { timeout: 1500 }) : setTimeout(run, 800));
  if (document.readyState === 'complete') go();
  else addEventListener('load', go, { once: true });
}

export function startAnalytics() {
  if (!KEY || !HOSTS.test(location.hostname)) return;
  // PostHog's heatmap viewer opens the site with #__posthog=… (the toolbar) or shows it in a frame.
  // Load PostHog for it even in an opted-out browser, but record nothing: that visitor is the site owner.
  const viewer = location.hash.includes('__posthog') || window.top !== window;
  if (optedOut() || viewer) {
    if (viewer) whenLoaded(() => load(true));
    return;
  }
  bindPage();
  // The rooms navigate without reloading (Astro's ClientRouter)
  document.addEventListener('astro:page-load', bindPage);
  document.addEventListener('kite:world', e => {
    track('world_switched', { to: (e as CustomEvent<{ night: boolean }>).detail?.night ? 'night' : 'day' });
  });
  document.addEventListener('kite:project', e => {
    const project = (e as CustomEvent<{ key?: string }>).detail?.key;
    if (project) track('project_viewed', { project });
  });
  whenLoaded(() => load());
}
