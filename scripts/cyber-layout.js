
const fs = require("node:fs");

const DIR = "assets";
const ORANGE = "#ff6900";
const WHITE = "#f5f5f5";
const MUTED = "#c2c2c2";
const BG = "#050505";

function escape(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function image(file, x, y, w, h) {
  const data = fs.readFileSync(`${DIR}/${file}`)
    .toString("base64");

  return `<image x="${x}" y="${y}" width="${w}"
    height="${h}"
    href="data:image/svg+xml;base64,${data}"/>`;
}

function text(x, y, value, size = 20,
  color = WHITE, weight = 400) {
  return `<text x="${x}" y="${y}"
    font-family="Arial, sans-serif"
    font-size="${size}" font-weight="${weight}"
    fill="${color}">${escape(value)}</text>`;
}

function panel(x, y, w, h) {
  return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}"
      rx="14" fill="#0a0a0a"
      stroke="#a84613" stroke-width="1.4"/>

    <rect x="${x + 1}" y="${y + 1}"
      width="${w - 2}" height="${h - 2}"
      rx="13" fill="none"
      stroke="${ORANGE}" stroke-width="1.5"
      stroke-dasharray="70 2000">
      <animate attributeName="stroke-dashoffset"
        from="0" to="-2070" dur="9s"
        repeatCount="indefinite"/>
    </rect>`;
}

function heading(label, lineStart = 320) {
  return `
    ${text(25, 33, label, 25, ORANGE, 700)}
    <path d="M${lineStart} 27 H975"
      stroke="#91400d" stroke-width="1.5"/>
    <circle cy="27" r="3" fill="#ff9c35">
      <animate attributeName="cx"
        values="${lineStart};975;${lineStart}"
        dur="7s" repeatCount="indefinite"/>
    </circle>`;
}

function chip(x, y, label, width) {
  return `
    <rect x="${x}" y="${y}" width="${width}"
      height="29" rx="13" fill="#101010"
      stroke="#75401e"/>
    ${text(x + 10, y + 20, label, 13)}
  `;
}

function save(name, width, height, content) {
  fs.writeFileSync(`${DIR}/${name}.svg`, `
<svg xmlns="http://www.w3.org/2000/svg"
  width="${width}" height="${height}"
  viewBox="0 0 ${width} ${height}">
  <defs>
    <filter id="glow">
      <feGaussianBlur stdDeviation="3" result="b"/>
      <feMerge>
        <feMergeNode in="b"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <linearGradient id="metal" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="#4b4b4b"/>
      <stop offset=".4" stop-color="#151515"/>
      <stop offset="1" stop-color="#050505"/>
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="${BG}"/>
  ${content}
</svg>`);
}

// SOCIAL BUTTONS

const socials = [
  ["github", "GitHub", "GH"],
  ["leetcode", "LeetCode", "</>"],
  ["linkedin", "LinkedIn", "in"],
  ["instagram", "Instagram", "◎"],
  ["email", "Email Me", "✉"]
];

for (const [id, label, symbol] of socials) {
  save(`cyber-social-${id}`, 190, 54, `
    ${panel(4, 5, 182, 44)}
    ${text(20, 33, symbol, 19, ORANGE, 700)}
    ${text(58, 33, label, 17, WHITE, 700)}
  `);
}

// ABOUT ME

save("cyber-about-v2", 1000, 185, `
  ${image("cyber-robot.svg", 10, 0, 250, 185)}

  <path d="M278 20 V160"
    stroke="${ORANGE}" stroke-width="2"/>

  ${text(310, 31, "About Me", 28, ORANGE, 700)}

  ${text(310, 62,
    "I'm Ritesh Awadhiya, a final-year B.Tech CSE (AIML)", 18)}

  ${text(310, 86,
    "student and a passionate Full Stack Developer.", 18)}

  ${text(310, 110,
    "I build scalable applications and explore Generative AI,", 18)}

  ${text(310, 134,
    "RAG and Agentic Systems to solve real-world problems.", 18)}

  ${chip(310, 147, "B.Tech CSE (AIML)", 155)}
  ${chip(475, 147, "Full Stack Developer", 165)}
  ${chip(650, 147, "GenAI & RAG", 120)}
  ${chip(780, 147, "Open to Opportunities", 200)}
`);

// SECTION HEADINGS

const headings = [
  ["projects", "Featured Projects", 270],
  ["stack", "Tech Stack", 185],
  ["analytics", "GitHub Analytics", 265],
  ["leetcode", "LeetCode - Coding Arena", 350],
  ["spotify", "Spotify - Developer Soundtrack", 435],
  ["contributions", "Contribution Universe", 325]
];

for (const [id, label, start] of headings) {
  save(`cyber-heading-${id}`, 1000, 45,
    heading(label, start));
}

// FEATURED PROJECTS

const projects = [
  {
    id: "ventureos",
    number: "01",
    title: "VentureOS",
    lines: [
      "A startup ecosystem connecting",
      "founders, investors, mentors",
      "and talent."
    ],
    stack: "Next.js  •  TypeScript  •  Supabase",
    status: "PRIVATE / IN DEVELOPMENT"
  },
  {
    id: "cortexai",
    number: "02",
    title: "CortexAI",
    lines: [
      "AI-powered learning workspace",
      "with notes, flashcards, quizzes",
      "and smart revision."
    ],
    stack: "Next.js  •  MongoDB  •  GenAI",
    status: "PRIVATE / IN DEVELOPMENT"
  },
  {
    id: "gaming",
    number: "03",
    title: "3D Gaming Website",
    lines: [
      "An immersive gaming website",
      "with cinematic visuals and",
      "interactive effects."
    ],
    stack: "React  •  Vite  •  Tailwind",
    status: "LIVE DEMO AVAILABLE"
  }
];

for (const p of projects) {
  save(`cyber-project-${p.id}`, 320, 290, `
    ${panel(3, 3, 314, 284)}
    ${image(`cyber-${p.id}.svg`, 10, 10, 300, 150)}

    ${text(15, 180, p.number + ".", 18, ORANGE, 700)}
    ${text(48, 180, p.title, 18, WHITE, 700)}

    ${p.lines.map((line, i) =>
      text(15, 204 + i * 17, line, 14, MUTED)
    ).join("")}

    ${text(15, 263, p.stack, 12, WHITE, 700)}
    ${text(15, 280, p.status, 10, ORANGE, 700)}
  `);
}

// CONTRIBUTION PANEL LABELS

save("cyber-graph-label", 600, 45,
  text(15, 30, "3D Contribution Graph", 23, ORANGE, 700));

save("cyber-snake-label", 400, 45,
  text(15, 30, "Contribution Snake", 23, ORANGE, 700));

// ANIMATED METALLIC FOOTER

save("cyber-footer-v2", 1000, 135, `
  <path d="M0 5 L75 60 H215 L260 100
    H740 L785 60 H925 L1000 5
    V65 L940 105 H800 L765 130
    H235 L200 105 H60 L0 65 Z"
    fill="url(#metal)" stroke="#54270c"/>

  <path d="M0 15 L75 75 H215 L260 115
    H740 L785 75 H925 L1000 15"
    fill="none" stroke="#ff6900"
    stroke-width="3" filter="url(#glow)"/>

  <path d="M0 15 L75 75 H215 L260 115
    H740 L785 75 H925 L1000 15"
    fill="none" stroke="#ffcc78"
    stroke-width="4" stroke-dasharray="100 1500">
    <animate attributeName="stroke-dashoffset"
      from="0" to="-1600" dur="5s"
      repeatCount="indefinite"/>
  </path>

  <text x="500" y="40" text-anchor="middle"
    font-family="Arial,sans-serif" font-size="23"
    font-style="italic" fill="white">
    Build
    <tspan fill="#ff6900"> • </tspan>
    Learn
    <tspan fill="#ff6900"> • </tspan>
    Ship
    <tspan fill="#ff6900"> • </tspan>
    Repeat
  </text>
`);

console.log("Cyber layout assets generated successfully.");
