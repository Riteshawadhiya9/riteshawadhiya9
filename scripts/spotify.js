/** Rotate the 138 selected songs only; reference links are lookup candidates, never rotation entries. */
const fs = require('node:fs');
const path = require('node:path');
const OUT = path.join(__dirname, '..', 'assets', 'spotify.svg');
const tracks = require('./songs.json');
const USER = 'Riteshawadhiya9';
const refs = require('./spotify-reference.json');
const CACHE = path.join(__dirname, 'spotify-metadata.json');
function clean(value, max = 75) { return String(value || '').replace(/[\x00-\x1f\x7f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max); }
function xml(value) { return clean(value, 200).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;'); }
function clip(value, max = 44) { const s = clean(value, 180); return s.length > max ? `${s.slice(0, max - 1)}…` : s; }
function decode(s='') {
  return String(s).replace(/&(#x[0-9a-f]+|#\d+|amp|quot|apos|lt|gt);/gi, (all,k) => {
    if (k[0] === '#') { const n = k[1].toLowerCase() === 'x' ? parseInt(k.slice(2),16) : Number(k.slice(1)); return n >= 0 && n <= 0x10ffff ? String.fromCodePoint(n) : all; }
    return ({amp:'&',quot:'"',apos:"'",lt:'<',gt:'>'})[k.toLowerCase()] || all;
  });
}
function meta(html, key) {
  for (const tag of html.match(/<meta\b[^>]*>/gi) || []) {
    const attrs = Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map(m => [m[1].toLowerCase(),decode(m[2] ?? m[3])]));
    if ((attrs.property || attrs.name) === key) return attrs.content || '';
  }
  return '';
}
async function request(url, accept) {
  const r = await fetch(url, {signal: AbortSignal.timeout(12000), headers:{Accept:accept}});
  if (!r.ok) { const e = Error(`HTTP ${r.status}`); e.status = r.status; throw e; }
  return r;
}
async function optional(fn) { try { return await fn(); } catch(e) { console.warn(e.message); return null; } }
async function oembed(url) { return (await request('https://open.spotify.com/oembed?url='+encodeURIComponent(url),'application/json')).json(); }
async function lookup(id) {
  const url = `https://open.spotify.com/track/${id}`;
  const [o, html] = await Promise.all([optional(()=>oembed(url)),optional(async()=> (await request(url,'text/html')).text())]);
  const page = html || '';
  const titleTag = decode(page.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '');
  const titleMatch = titleTag.match(/^(.*?)\s+-\s+song(?: and lyrics)? by (.*?)\s*\|\s*Spotify/i);
  const desc = meta(page,'og:description');
  const descMatch = desc.match(/^(.*?)\s*·\s*(?:Song|Track)\s*·/i);
  const albumUrl = meta(page,'music:album');
  const albumId = albumUrl.match(/open\.spotify\.com\/album\/([A-Za-z0-9]{22})/)?.[1];
  let album = meta(page,'music:album:name');
  if (!album && albumId) album = (await optional(()=>oembed(`https://open.spotify.com/album/${albumId}`)))?.title || '';
  return {title:o?.title || titleMatch?.[1] || meta(page,'og:title'), artist:titleMatch?.[2] || descMatch?.[1] || '', album, cover:o?.thumbnail_url || meta(page,'og:image'), url};
}
async function coverArt(url) {
  if (!url || !/^https:\/\/(?:i\.scdn\.co|image-cdn-[a-z0-9-]+\.spotifycdn\.com|[a-z0-9-]+\.mzstatic\.com)\//i.test(url)) return '';
  const response = await request(url,'image/*');
  const mime = (response.headers.get('content-type') || '').split(';')[0].toLowerCase();
  if (!['image/jpeg','image/png','image/webp'].includes(mime)) return '';
  const bytes = Buffer.from(await response.arrayBuffer());
  if (!bytes.length || bytes.length > 1000000) return '';
  return `data:${mime};base64,${bytes.toString('base64')}`;
}
function norm(s='') { return String(s).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,''); }
function matches(a,b) { return !!norm(a) && norm(a) === norm(b); }
function artistMatches(a,b) {
  if (!a || !b) return false;
  return a.split(/,| feat\. | & /i).some(x => norm(x).length > 2 && norm(b).includes(norm(x)));
}
async function indexReferences(cache) {
  const limit = process.env.REFERENCE_BATCH === 'all' ? refs.length : 20;
  let processed = 0;
  for (const id of refs) {
    if (cache.reference[id] || processed >= limit) continue;
    try {
      const o = await oembed(`https://open.spotify.com/track/${id}`);
      if (o?.title && !/^Spotify$/i.test(o.title)) cache.reference[id] = {title:o.title, cover:o.thumbnail_url || ''};
      else cache.reference[id] = {unavailable:true};
    } catch(e) {
      if (e.status === 404 || e.status === 410) cache.reference[id] = {unavailable:true};
      else { console.warn('Reference indexing paused:', e.message); break; }
    }
    processed++;
    await new Promise(r=>setTimeout(r,250));
  }
  console.log(`Reference lookup: ${Object.keys(cache.reference).length}/${refs.length}; only ${tracks.length} selected songs rotate.`);
}
async function appleLookup(song) {
  if (!song.artist) return null; // No speculative artist for an ambiguous title.
  for (const country of ['IN','US']) {
    const params = new URLSearchParams({term:`${song.title} ${song.artist.split(',')[0]}`,country,media:'music',entity:'song',limit:'25'});
    const result = await optional(async()=> (await request('https://itunes.apple.com/search?'+params,'application/json')).json());
    const candidates = (result?.results || []).filter(x=>matches(x.trackName,song.title) && artistMatches(song.artist,x.artistName));
    candidates.sort((a,b)=>Number(matches(b.collectionName,song.album))-Number(matches(a.collectionName,song.album)));
    const x = candidates[0];
    if (x) return {title:x.trackName,artist:x.artistName,album:x.collectionName,cover:x.artworkUrl100?.replace('100x100bb','300x300bb'),source:'Apple Music',url:x.trackViewUrl};
  }
  return null;
}
async function resolve(song, cache, index) {
  if (cache.selected[index]?.album && cache.selected[index]?.artist && cache.selected[index]?.cover && cache.selected[index]?.source === 'Spotify') return cache.selected[index];
  const hits = refs.filter(id=>matches(cache.reference[id]?.title,song.title));
  const candidates = [];
  for (const id of hits.slice(0,8)) {
    const data = await optional(()=>lookup(id));
    if (!data) continue;
    if (song.artist && !artistMatches(song.artist,data.artist)) continue;
    candidates.push({...data,cover:data.cover || cache.reference[id].cover,source:'Spotify'});
  }
  // The user's reference playlist order is the tie-break for titles with multiple versions.
  const preferred = candidates.find(x=>matches(x.album,song.album)) || candidates[0];
  if (preferred) {
    const merged = {...preferred,title:preferred.title || song.title,artist:preferred.artist || song.artist,album:preferred.album || song.album};
    if ((!merged.album || !merged.artist || !merged.cover) && merged.artist) {
      const fallback = await appleLookup(merged);
      if (fallback) { merged.artist ||= fallback.artist; merged.album ||= fallback.album; if (!merged.cover) { merged.cover=fallback.cover; merged.source='Spotify / Apple Music'; } }
    }
    cache.selected[index] = merged;
    return merged;
  }
  const saved = cache.selected[index];
  if (saved?.cover && saved?.album && saved?.artist) return saved;
  const fallback = await appleLookup(song);
  if (fallback) { cache.selected[index]=fallback; return fallback; }
  return saved || {...song,source:'Local playlist'};
}
async function main() {
  if (!Array.isArray(tracks) || tracks.length !== 138 || tracks.some(t=>!t.title)) throw Error('Expected 138 selected songs');
  if (!Array.isArray(refs) || refs.some(t=>! /^[a-zA-Z0-9]{22}$/.test(t))) throw Error('Invalid reference IDs');
  const cache = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE,'utf8')) : {reference:{},selected:{}};
  const old = fs.existsSync(OUT) ? fs.readFileSync(OUT,'utf8') : '';
  const previous = old.match(/<!-- selected-playlist-index: (\d+) -->/);
  const index = previous ? (Number(previous[1])+1)%tracks.length : 0;
  const song = tracks[index];
  if (!process.env.PLAYLIST_TEST_JSON) await indexReferences(cache);
  const track = process.env.PLAYLIST_TEST_JSON ? JSON.parse(process.env.PLAYLIST_TEST_JSON) : await resolve(song,cache,index);
  const title = clip(track.title || song.title, 42);
  const artist = clip(track.artist || song.artist || 'Artist awaiting match', 55);
  const album = clip(track.album || song.album || 'Album awaiting match', 58);
  const label = 'PLAYLIST ROTATION';
  const status = `TRACK ${index + 1} / ${tracks.length}`;
  const artwork = process.env.PLAYLIST_TEST_JSON ? (track.artwork || '') : (await optional(()=>coverArt(track.cover)) || '');
  if (!artwork) console.warn('Album cover unavailable; using animated record.');
  if (!process.env.PLAYLIST_TEST_JSON) fs.writeFileSync(CACHE,JSON.stringify(cache,null,2)+'\n');
  const bars = Array.from({ length: 45 }, (_, i) => {
    const h = 10 + ((i * 19 + i * i * 7) % 48);
    const d = (0.5 + (i % 8) * 0.13).toFixed(2);
    const h2 = Math.max(4, 56 - h);
    return `<rect x="${724 + i * 5.25}" y="${136 - h / 2}" width="3.2" height="${h}" rx="1.6" fill="#ff7600"><animate attributeName="height" values="${h};${h2};${h}" dur="${d}s" repeatCount="indefinite"/><animate attributeName="y" values="${136 - h / 2};${136 - h2 / 2};${136 - h / 2}" dur="${d}s" repeatCount="indefinite"/></rect>`;
  }).join('');
  const albumUI = artwork
    ? `<image x="32" y="58" width="128" height="128" preserveAspectRatio="xMidYMid meet" href="${artwork}"/>`
    : `<rect x="32" y="58" width="128" height="128" rx="9" fill="#251004"/><g><animateTransform attributeName="transform" type="rotate" from="0 96 122" to="360 96 122" dur="12s" repeatCount="indefinite"/><circle cx="96" cy="122" r="54" fill="#130d0a" stroke="#f46d0a" stroke-width="2"/><circle cx="96" cy="122" r="26" fill="#b94a00"/><circle cx="96" cy="122" r="7" fill="#0d0d0d"/><path d="M54 76 A59 59 0 0 1 144 88" stroke="#ffa83a" stroke-width="5" stroke-linecap="round" fill="none"/></g>`;
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 235" width="1000" height="235" role="img" aria-label="Playlist rotation: ${xml(title)} by ${xml(artist)}">
<!-- selected-playlist-index: ${index} -->
<title>My playlist — ${xml(title)} by ${xml(artist)}</title>
<defs><linearGradient id="bg" x1="0" x2="1"><stop stop-color="#090909"/><stop offset=".6" stop-color="#15100c"/><stop offset="1" stop-color="#090909"/></linearGradient><filter id="glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<rect x="1" y="1" width="998" height="233" rx="19" fill="url(#bg)" stroke="#ff6a00" stroke-width="2"/>
<rect x="14" y="15" width="9" height="9" rx="4.5" fill="#1ed760"><animate attributeName="opacity" values="1;.3;1" dur="2s" repeatCount="indefinite"/></rect>
<text x="32" y="33" font-family="Arial, sans-serif" font-weight="bold" font-size="23" fill="#fff">Spotify <tspan fill="#ff7a00">// ${xml(label)}</tspan></text>
<text x="966" y="28" text-anchor="end" font-family="Arial,sans-serif" font-size="12" fill="#faaa60">${xml(status)}</text>
<path d="M20 43 H980" stroke="#602a0d" stroke-width="1"/>
${albumUI}
<text x="182" y="80" font-family="Arial,sans-serif" font-size="13" font-weight="bold" letter-spacing="1.7" fill="#ff7900">● ON MY PLAYLIST</text>
<text x="182" y="114" font-family="Arial,sans-serif" font-size="26" font-weight="bold" fill="#fff">${xml(title)}</text>
<text x="182" y="140" font-family="Arial,sans-serif" font-size="16" fill="#dddddd">${xml(artist)}</text>
<text x="182" y="162" font-family="Arial,sans-serif" font-size="14" fill="#a58b77">${xml(album)}</text>
<path d="M182 181 H684" stroke="#4a3727" stroke-width="4" stroke-linecap="round"/>
<path d="M182 181 H360" stroke="#ff7000" stroke-width="4" stroke-linecap="round"><animate attributeName="d" values="M182 181 H220;M182 181 H540;M182 181 H220" dur="12s" repeatCount="indefinite"/></path>
<text x="182" y="206" font-family="Arial,sans-serif" font-size="12" fill="#ffaf61">@${xml(USER)}</text>
<text x="966" y="79" text-anchor="end" font-family="Arial,sans-serif" font-size="14" font-weight="bold" fill="#ff7900">SOUNDWAVE</text>
${bars}
<text x="966" y="202" text-anchor="end" font-family="Arial,sans-serif" font-size="12" fill="#aa967f">AUTO ROTATION • LOCAL PLAYLIST</text>
<path d="M15 220 H90" stroke="#ffaf26" stroke-width="3" filter="url(#glow)" stroke-linecap="round"><animate attributeName="d" values="M15 220 H90;M465 220 H550;M905 220 H985;M15 220 H90" dur="8s" repeatCount="indefinite"/></path>
</svg>`;
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  if (old !== svg) fs.writeFileSync(OUT, svg, 'utf8');
  console.log(`Track ${index + 1}/${tracks.length}: ${title} / ${artist}`);
}
main().catch(e => { console.error(e.message); process.exitCode = 1; });
