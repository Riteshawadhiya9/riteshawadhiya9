const paths = {
  user: '<circle cx="12" cy="6" r="4" fill="currentColor"/><path d="M3 22v-4a9 9 0 0 1 18 0v4z" fill="currentColor"/>',

  graduation: '<path d="M2 9l10-5 10 5-10 5z M6 12v6q6 5 12 0v-6 M22 9v9"/>',

  code: '<path d="M8 5L2 12l6 7 M16 5l6 7-6 7 M14 3l-4 18"/>',

  brain: '<path d="M12 5C5-2 0 9 5 12c-5 7 4 13 7 7 3 6 12 0 7-7 5-3 0-14-7-7z M12 5v14 M5 12h3 M16 12h3"/>',

  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',

  trophy: '<path d="M7 3h10v8a5 5 0 0 1-10 0z M7 5H2v3q0 5 5 5 M17 5h5v3q0 5-5 5 M12 16v5 M6 22h12"/>',

  chart: '<path d="M3 22V14h4v8z M10 22V8h4v14z M17 22V2h4v20z" fill="currentColor" stroke="none"/>',

  badge: '<circle cx="12" cy="9" r="7"/><path d="M7 15l-2 8 7-4 7 4-2-8 M9 9l2 2 4-4"/>',

  flame: '<path d="M12 2c2 6 9 8 9 14a9 9 0 0 1-18 0c0-5 4-8 5-11 0 5 3 6 4-3z" fill="currentColor"/>',

  repo: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 2v16 M4 18h16"/>',

  commit: '<circle cx="12" cy="12" r="5"/><path d="M0 12h7 M17 12h7"/>',

  pull: '<circle cx="6" cy="5" r="3"/><circle cx="6" cy="19" r="3"/><circle cx="18" cy="19" r="3"/><path d="M6 8v8 M18 16V8q0-3-6-3"/>',

  issue: '<circle cx="12" cy="12" r="10"/><path d="M12 5v9 M12 17v2"/>',

  leetcode: '<path d="M15 2L5 12l9 9 5-5" stroke="#ffa116" stroke-width="3"/><path d="M15 2l4 4 M5 12h16" stroke="#ffffff" stroke-width="3"/>',

  database: '<ellipse cx="12" cy="5" rx="9" ry="4"/><path d="M3 5v14c0 5 18 5 18 0V5 M3 12c0 5 18 5 18 0"/>',

  link: '<path d="M10 7l3-3a5 5 0 0 1 7 7l-3 3 M14 17l-3 3a5 5 0 0 1-7-7l3-3 M8 16l8-8"/>',

  spark: '<path d="M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/>',

  terminal: '<rect x="2" y="3" width="20" height="18" rx="3"/><path d="M6 8l4 4-4 4 M13 16h5"/>',

  cube: '<path d="M12 2l10 5v10l-10 5-10-5V7z M2 7l10 5 10-5 M12 12v10"/>'
};

function icon(name,x,y,size=24,color="#ff6900") {
  return `<g transform="translate(${x} ${y}) scale(${size/24})"
    color="${color}" stroke="${color}" fill="none"
    stroke-width="1.8" stroke-linecap="round"
    stroke-linejoin="round">
    ${paths[name] || paths.code}
  </g>`;
}

module.exports = { icon };
