// Search Wikimedia Commons for freely licensed photos; print title, size, licence, author, thumb url.
const queries = process.argv.slice(2);
const out = [];
for (const q of queries) {
  const u = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=40&gsrsearch=' + encodeURIComponent(q) +
    '&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=640';
  const r = await fetch(u, { headers: { 'User-Agent': 'photo-research-script/1.0' } });
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch { console.log("skip", q, t.slice(0,40)); await new Promise(r => setTimeout(r, 15000)); continue; }
  await new Promise(r => setTimeout(r, 4000));
  for (const p of Object.values(j.query?.pages ?? {})) {
    const ii = p.imageinfo?.[0]; if (!ii) continue;
    const m = ii.extmetadata ?? {};
    if (ii.width < 2400 || ii.width / ii.height < 1.3) continue;
    out.push({ q, title: p.title, w: ii.width, h: ii.height, lic: m.LicenseShortName?.value, artist: (m.Artist?.value ?? '').replace(/<[^>]+>/g, '').slice(0, 60), thumb: ii.thumburl, url: ii.url, page: ii.descriptionurl });
  }
}
const seen = new Set();
const uniq = out.filter(o => !seen.has(o.title) && seen.add(o.title));
import fs from 'fs';
fs.writeFileSync(new URL('../raw/commons-3.json', import.meta.url), JSON.stringify(uniq, null, 1));
uniq.forEach((o, i) => console.log(i, o.w + 'x' + o.h, o.lic, '|', o.title.slice(0, 90)));
