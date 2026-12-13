// The core of the hero panel: a recorded stream of JSON lines, a tokeniser for the replay, and a parser that
// reads a line before it has finished arriving. No DOM in here, so the page can use it at build time too
// (the final state is rendered on the server; the browser replays the same lines).

/** Tokens a second: the measured speed of the local model on the home server. */
export const RATE = 53;

/** Split a line into small chunks, roughly the size a model emits. */
export function tokenize(line) {
  return line.match(/"[:,]"?|[{}\[\]],?|[A-Za-z]{1,6}|\d{1,3}|\s+|[^\sA-Za-z\d]/g) || [];
}

/**
 * Parse a JSON object that may stop anywhere. Returns what is certain so far:
 * - a string that is still arriving comes back as far as it has got (so titles can type themselves);
 * - a number counts only once the character after it has arrived (so 5.1 never shows as 5);
 * - an array holds only its finished items.
 * `$done` says the object has closed. `$open` names the key still being written.
 */
export function partial(src) {
  let i = 0;
  const n = src.length;
  const ws = () => { while (i < n && src.charCodeAt(i) <= 32) i++; };

  function str() {
    i++;
    let out = '';
    while (i < n) {
      const c = src[i];
      if (c === '"') { i++; return { v: out, done: true }; }
      if (c === '\\') {
        if (i + 1 >= n) break;
        const e = src[i + 1];
        if (e === 'u') {
          if (i + 5 >= n) break;
          out += String.fromCharCode(parseInt(src.slice(i + 2, i + 6), 16));
          i += 6;
        } else {
          out += e === 'n' ? '\n' : e === 't' ? '\t' : e;
          i += 2;
        }
        continue;
      }
      out += c;
      i++;
    }
    return { v: out, done: false };
  }
  function num() {
    const m = /^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(src.slice(i));
    if (!m || i + m[0].length >= n) return { done: false };
    i += m[0].length;
    return { v: Number(m[0]), done: true };
  }
  function word() {
    for (const [w, v] of [['true', true], ['false', false], ['null', null]]) {
      if (src.startsWith(w, i)) { i += w.length; return { v, done: true }; }
    }
    return { done: false };
  }
  function arr() {
    i++;
    const out = [];
    for (;;) {
      ws();
      if (i >= n) return { v: out, done: false };
      if (src[i] === ']') { i++; return { v: out, done: true }; }
      if (src[i] === ',') { i++; continue; }
      const r = val();
      if (!r.done) return { v: out, done: false };
      out.push(r.v);
    }
  }
  function obj() {
    i++;
    const out = {};
    for (;;) {
      ws();
      if (i >= n) return { v: out, done: false };
      if (src[i] === '}') { i++; return { v: out, done: true }; }
      if (src[i] === ',') { i++; continue; }
      if (src[i] !== '"') return { v: out, done: false };
      const k = str();
      if (!k.done) return { v: out, done: false };
      ws();
      if (i >= n || src[i] !== ':') return { v: out, done: false };
      i++;
      ws();
      if (i >= n) { out.$open = k.v; return { v: out, done: false }; }
      const r = val();
      if (r.v !== undefined) out[k.v] = r.v;
      if (!r.done) { out.$open = k.v; return { v: out, done: false }; }
    }
  }
  function val() {
    const c = src[i];
    if (c === '"') return str();
    if (c === '{') return obj();
    if (c === '[') return arr();
    if (c === '-' || (c >= '0' && c <= '9')) return num();
    return word();
  }

  ws();
  if (src[i] !== '{') return null;
  const r = obj();
  return { ...r.v, $done: r.done };
}

/** "2024-Q2" → 2024.375 (the middle of the quarter), so the gaps between readings are true */
export function quarter(label) {
  const m = /^(\d{4})-Q([1-4])$/.exec(label || '');
  return m ? Number(m[1]) + (Number(m[2]) - 0.5) / 4 : NaN;
}

/** Where a reading sits in the plot, in percent of its box. `x` and `y` are the spec's domains. */
export function place(spec, point) {
  const x0 = quarter(spec.x?.[0]);
  const x1 = quarter(spec.x?.[1]);
  const [y0, y1] = spec.y || [0, 1];
  const t = quarter(point[0]);
  const round = (v) => Math.round(v * 100) / 100;
  return {
    left: round(((t - x0) / (x1 - x0 || 1)) * 100),
    top: round((1 - (point[1] - y0) / (y1 - y0 || 1)) * 100),
  };
}
