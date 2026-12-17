/**
 * Free Spotify listening card via the public ListenBrainz endpoints.
 * Usage: node scripts/spotify.js
 * No API key, Spotify Premium, or npm dependencies are required.
 */
const fs = require('node:fs');
const path = require('node:path');

const USER = process.env.LISTENBRAINZ_USER || 'Ritesh_spotify';
const OUT = path.join(__dirname, '..', 'assets', 'spotify.svg');
const BASE = `https://api.listenbrainz.org/1/user/${encodeURIComponent(USER)}`;

function clean(value, max = 75) {
  return String(value || '').replace(/[\x00-\x1f\x7f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}
function xml(value) {
  return clean(value, 200).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}
function clip(value, max = 44) {
  const s = clean(value, 180);
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}
async function getJSON(url) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(12000),
    headers: { 'User-Agent': 'Ritesh-Cyber-GitHub-Profile/1.0 (public listen card)', Accept: 'application/json' }
  });
  if (!response.ok) throw new Error(`ListenBrainz HTTP ${response.status}`);
  return response.json();
}
async function coverArt(mbid) {
  if (!/^[0-9a-f-]{36}$/i.test(mbid || '')) return '';
  try {
    const response = await fetch(`https://coverartarchive.org/release/${mbid}/front-250`, {
      signal: AbortSignal.timeout(8000),
      headers: { 'User-Agent': 'Ritesh-Cyber-GitHub-Profile/1.0 (personal noncommercial card)' }
    });
    if (!response.ok) return '';
    const mime = (response.headers.get('content-type') || '').split(';')[0].toLowerCase();
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(mime)) return '';
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length > 550000) return '';
    return `data:${mime};base64,${bytes.toString('base64')}`;
  } catch (error) {
    console.log('Album art unavailable, falling back to animated record:', error.message);
    return '';
  }
}

async function main() {
  let track = null;
  let playing = false;
  const errors = [];

  if (process.env.LB_MOCK_JSON) {
    const mock = JSON.parse(process.env.LB_MOCK_JSON);
    track = mock.track;
    playing = !!mock.playing;
  } else {
    try {
      const now = await getJSON(`${BASE}/playing-now`);
      const entries = now?.payload?.listens;
      if (Array.isArray(entries) && entries.length > 0) {
        track = entries[0];
        playing = true;
      }
    } catch (error) { errors.push(`Playing now: ${error.message}`); }

    if (!track) {
      try {
        const latest = await getJSON(`${BASE}/listens?count=1`);
        const entries = latest?.payload?.listens;
        if (Array.isArray(entries) && entries.length > 0) track = entries[0];
      } catch (error) { errors.push(`Recent track: ${error.message}`); }
    }
  }
  errors.forEach(console.warn);
  // If both endpoints fail, retain the last valid generated card instead of losing data.
  if (!track && errors.length === 2 && fs.existsSync(OUT)) {
    console.log('Both APIs unavailable: keeping existing card.');
    return;
  }
  const meta = track?.track_metadata || {};
  const extra = meta.additional_info || {};
  const title = clip(meta.track_name || 'Nothing playing yet', 46);
  const artist = clip(meta.artist_name || 'Start playing music on Spotify', 55);
  const album = clip(meta.release_name || 'Your coding soundtrack', 58);
  const label = playing ? 'NOW PLAYING' : track ? 'RECENTLY PLAYED' : 'AWAITING FIRST LISTEN';
  const status = playing ? 'LIVE LISTEN' : track ? 'LATEST SYNCED TRACK' : 'CONNECT SPOTIFY TO LISTENBRAINZ';
  const url = /^https:\/\/open\.spotify\.com\/track\/[a-zA-Z0-9]+$/.test(extra.spotify_id || '')
    ? extra.spotify_id : `https://listenbrainz.org/user/${encodeURIComponent(USER)}/`;
  const artwork = await coverArt(meta?.mbid_mapping?.caa_release_mbid);

  const bars = Array.from({ length: 45 }, (_, i) => {
    const h = 10 + ((i * 19 + i * i * 7) % 48);
    const d = (0.5 + (i % 8) * 0.13).toFixed(2);
    return `<rect x="${724 + i * 5.25}" y="${136 - h / 2}" width="3.2" height="${h}" rx="1.6" fill="#ff7600"><animate attributeName="height" values="${h};${Math.max(4, 56 - h)};${h}" dur="${d}s" repeatCount="indefinite"/><animate attributeName="y" values="${136 - h / 2};${136 - (56 - h) / 2};${136 - h / 2}" dur="${d}s" repeatCount="indefinite"/></rect>`;
  }).join('');
  const albumUI = artwork
    ? `<image x="32" y="58" width="128" height="128" preserveAspectRatio="xMidYMid slice" href="${artwork}"/>`
    : `<rect x="32" y="58" width="128" height="128" rx="9" fill="#251004"/><circle cx="96" cy="122" r="54" fill="#130d0a" stroke="#f46d0a" stroke-width="2"><animateTransform attributeName="transform" type="rotate" from="0 96 122" to="360 96 122" dur="12s" repeatCount="indefinite"/></circle><circle cx="96" cy="122" r="26" fill="#b94a00"/><circle cx="96" cy="122" r="7" fill="#0d0d0d"/><path d="M54 76 A59 59 0 0 1 144 88" stroke="#ffa83a" stroke-width="5" stroke-linecap="round" fill="none"/>`;
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 235" width="1000" height="235" role="img" aria-label="Music card: ${xml(title)} by ${xml(artist)}">
<title>Spotify via ListenBrainz — ${xml(title)} by ${xml(artist)}</title>
<defs><linearGradient id="bg" x1="0" x2="1"><stop stop-color="#090909"/><stop offset=".6" stop-color="#15100c"/><stop offset="1" stop-color="#090909"/></linearGradient><filter id="glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<rect x="1" y="1" width="998" height="233" rx="19" fill="url(#bg)" stroke="#ff6a00" stroke-width="2"/>
<rect x="14" y="15" width="9" height="9" rx="4.5" fill="#1ed760"><animate attributeName="opacity" values="1;.3;1" dur="2s" repeatCount="indefinite"/></rect>
<text x="32" y="33" font-family="Arial, sans-serif" font-weight="bold" font-size="23" fill="#fff">Spotify <tspan fill="#ff7a00">// ${xml(label)}</tspan></text>
<text x="966" y="28" text-anchor="end" font-family="Arial,sans-serif" font-size="12" fill="#faaa60">${xml(status)}</text>
<path d="M20 43 H980" stroke="#602a0d" stroke-width="1"/>
${albumUI}
<text x="182" y="80" font-family="Arial,sans-serif" font-size="13" font-weight="bold" letter-spacing="1.7" fill="#ff7900">${xml(playing ? '● LIVE NOW' : '● LAST TRACK')}</text>
<text x="182" y="114" font-family="Arial,sans-serif" font-size="26" font-weight="bold" fill="#fff">${xml(title)}</text>
<text x="182" y="140" font-family="Arial,sans-serif" font-size="16" fill="#dddddd">${xml(artist)}</text>
<text x="182" y="162" font-family="Arial,sans-serif" font-size="14" fill="#a58b77">${xml(album)}</text>
<path d="M182 181 H684" stroke="#4a3727" stroke-width="4" stroke-linecap="round"/>
<path d="M182 181 H360" stroke="#ff7000" stroke-width="4" stroke-linecap="round"><animate attributeName="d" values="M182 181 H220;M182 181 H540;M182 181 H220" dur="12s" repeatCount="indefinite"/></path>
<text x="182" y="206" font-family="Arial,sans-serif" font-size="12" fill="#ffaf61">@${xml(USER)}</text>
<text x="966" y="79" text-anchor="end" font-family="Arial,sans-serif" font-size="14" font-weight="bold" fill="#ff7900">SOUNDWAVE</text>
${bars}
<text x="966" y="202" text-anchor="end" font-family="Arial,sans-serif" font-size="12" fill="#aa967f">SPOTIFY DATA • LISTENBRAINZ</text>
<path d="M15 220 H90" stroke="#ffaf26" stroke-width="3" filter="url(#glow)" stroke-linecap="round"><animate attributeName="d" values="M15 220 H90;M465 220 H550;M905 220 H985;M15 220 H90" dur="8s" repeatCount="indefinite"/></path>
<!-- Card image is decorative. Open the current track from this link: ${xml(url)} -->
</svg>`;
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  if (!fs.existsSync(OUT) || fs.readFileSync(OUT, 'utf8') !== svg) {
    fs.writeFileSync(OUT, svg, 'utf8');
    console.log(`Updated card: ${label} — ${title} / ${artist}`);
  } else {
    console.log('No new listening information.');
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
