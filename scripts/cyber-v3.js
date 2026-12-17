const { icon } = require("./cyber-icons");
const fs = require("node:fs");

const USER = "Riteshawadhiya9";
const LEET = "Riteshawadhiya08";
const O = "#ff6900";
const W = "#ffffff";
const M = "#bdbdbd";
const B = "#050505";

const esc = s => String(s ?? "")
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");

function txt(x,y,s,size=18,color=W,weight=400) {
  return `<text x="${x}" y="${y}"
    font-family="Arial,sans-serif"
    font-size="${size}" fill="${color}"
    font-weight="${weight}">${esc(s)}</text>`;
}

function panel(x,y,w,h,r=14) {
  return `
  <rect x="${x}" y="${y}" width="${w}" height="${h}"
    rx="${r}" fill="#090909" stroke="#a94a18"/>
  <rect x="${x+1}" y="${y+1}" width="${w-2}" height="${h-2}"
    rx="${r}" fill="none" stroke="${O}"
    stroke-width="1.5" stroke-dasharray="65 2500">
    <animate attributeName="stroke-dashoffset"
      from="0" to="-2565" dur="10s"
      repeatCount="indefinite"/>
  </rect>`;
}

function chip(x,y,label,w) {
  return `
    <rect x="${x}" y="${y}" width="${w}" height="24"
      rx="12" fill="#101010" stroke="#777"/>
    ${txt(x+8,y+16,label,12)}
  `;
}

function save(name,w,h,body) {
  fs.writeFileSync(`assets/${name}.svg`,`
  <svg xmlns="http://www.w3.org/2000/svg"
    width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <defs>
      <filter id="glow">
        <feGaussianBlur stdDeviation="3" result="b"/>
        <feMerge>
          <feMergeNode in="b"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
      <linearGradient id="fire" x2="0" y2="1">
        <stop stop-color="#ffce55"/>
        <stop offset=".5" stop-color="#ff6900"/>
        <stop offset="1" stop-color="#7c1000"/>
      </linearGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="${B}"/>
    ${body}
  </svg>`);
}

function localImage(file,x,y,w,h) {
  const data = fs.readFileSync(`assets/${file}`)
    .toString("base64");
  return `<image x="${x}" y="${y}"
    width="${w}" height="${h}"
    href="data:image/svg+xml;base64,${data}"/>`;
}

async function remoteImage(url,x,y,w,h) {
  const urls = [url];

  if (url.includes("cdn.simpleicons.org")) {
    const slug = url.split("/")[3];

    urls.push(
      `https://cdn.jsdelivr.net/npm/simple-icons@v14/icons/${slug}.svg`
    );
  }

  for (const source of urls) {
    try {
      const res = await fetch(source, {
        signal: AbortSignal.timeout(15000)
      });

      if (!res.ok) continue;

      let svg = await res.text();

      if (!svg.includes("<svg")) continue;

      if (url.includes("simpleicons.org")) {
        svg = svg.replace("<svg", '<svg fill="#ffffff"');
      }

      const data = Buffer.from(svg).toString("base64");

      return `<image x="${x}" y="${y}"
        width="${w}" height="${h}"
        href="data:image/svg+xml;base64,${data}"/>`;

    } catch (error) {
      console.warn("Icon source unavailable:", source);
    }
  }

  return `
    <rect x="${x}" y="${y}"
      width="${w}" height="${h}"
      rx="5" fill="#222" stroke="#ff6900"/>
    <text x="${x+w/2}" y="${y+h/2+4}"
      text-anchor="middle"
      font-size="12" fill="#ff6900">&lt;/&gt;</text>
  `;
}

function aboutMe() {
  const old = fs.readFileSync(
    "assets/cyber-about-v2.svg", "utf8"
  );

  const robot = old.match(/<image\b[\s\S]*?(?:\/>|<\/image>)/)?.[0];

  if (!robot) {
    throw new Error("Existing robot image not found");
  }

  function badge(x,w,label,symbol) {
    return `
      <rect x="${x}" y="151"
        width="${w}" height="31" rx="10"
        fill="#101010" stroke="#a94a18"/>
      ${icon(symbol,x+7,157,19)}
      ${txt(x+31,171,label,12,W)}
    `;
  }

  save("v3-about",1000,195,`
    ${robot}

    <path d="M278 20V177"
      stroke="${O}" stroke-width="2"/>

    ${icon("user",302,9,27)}

    <text x="340" y="32"
      font-family="Arial" font-size="29"
      font-weight="bold" fill="white">
      About <tspan fill="${O}">Me</tspan>
    </text>

    ${txt(302,62,
      "I'm Ritesh Awadhiya, a final-year B.Tech CSE (AIML)",20)}
    ${txt(302,87,
      "student and a passionate Full Stack Developer.",20)}
    ${txt(302,112,
      "I build scalable applications and explore Generative AI,",20)}
    ${txt(302,137,
      "RAG and Agentic Systems to solve real-world problems.",20)}

    ${badge(302,160,"B.Tech CSE (AIML)","graduation")}
    ${badge(470,166,"Full Stack Developer","code")}
    ${badge(644,132,"GenAI & RAG","brain")}
    ${badge(784,207,"Open to Opportunities","target")}
  `);
}
// SECTION HEADINGS

const headings = [
  ["projects","Featured","Projects",250],
  ["stack","Tech","Stack",180],
  ["analytics","GitHub","Analytics",250],
  ["leetcode","LeetCode —","Coding Arena",330],
  ["graph","3D Contribution","Graph",300],
  ["snake","Animated Contribution","Snake",360]
];

for (const [id,a,b,start] of headings) {
  save(`v3-heading-${id}`,1000,44,`
    <text x="15" y="29" font-size="24"
      font-weight="bold" font-family="Arial" fill="white">
      ${a} <tspan fill="${O}">${b}</tspan>
    </text>
    <path d="M${start} 23 H985"
      stroke="${O}" stroke-width="1"/>
    <circle cy="23" r="3" fill="#ffb75c"
      filter="url(#glow)">
      <animate attributeName="cx"
        values="${start};985;${start}"
        dur="6s" repeatCount="indefinite"/>
    </circle>
  `);
}

// SOCIAL BUTTONS

async function socials() {
  const items = [
    ["github","GitHub","github"],
    ["leetcode","LeetCode","leetcode"],
    ["linkedin","LinkedIn",null],
    ["instagram","Instagram","instagram"],
    ["email","Email Me",null]
  ];

  for (const [id,label,logo] of items) {
    let icon;

    if (logo) {
      icon = await remoteImage(
        `https://cdn.simpleicons.org/${logo}/FFFFFF`,
        19,15,23,23
      );
    } else if (id === "linkedin") {
      icon = `<rect x="19" y="15" width="23"
        height="23" rx="3" fill="white"/>
        ${txt(22,34,"in",19,B,700)}`;
    } else {
      icon = `<rect x="19" y="18" width="25"
        height="18" rx="2" fill="none" stroke="${O}"
        stroke-width="2"/>
        <path d="M19 18 L31.5 28 L44 18"
          fill="none" stroke="${O}" stroke-width="2"/>`;
    }

    save(`v3-social-${id}`,190,54,`
      ${panel(3,4,184,46,11)}
      ${icon}
      ${txt(55,33,label,18,W,700)}
    `);
  }
}

// FEATURED PROJECTS

function projects() {
  const data = [
    {
      id:"ventureos", n:"01", name:"VentureOS",
      lines:[
        "A startup ecosystem connecting",
        "founders, investors, mentors",
        "and talent."
      ],
      tags:[
        ["Next.js",61],["TypeScript",85],
        ["Supabase",76],["RAG",43]
      ],
      status:"PRIVATE / IN DEVELOPMENT"
    },
    {
      id:"cortexai", n:"02", name:"CortexAI",
      lines:[
        "AI-powered learning workspace",
        "with smart notes, flashcards,",
        "quizzes and revision."
      ],
      tags:[
        ["Next.js",61],["Node.js",66],
        ["MongoDB",80],["GenAI",58]
      ],
      status:"PRIVATE / IN DEVELOPMENT"
    },
    {
      id:"gaming", n:"03", name:"3D Gaming Website",
      lines:[
        "An immersive gaming website",
        "with cinematic UI and",
        "interactive 3D elements."
      ],
      tags:[
        ["Three.js",68],["React",54],
        ["Tailwind",72],["WebGL",65]
      ],
      status:"LIVE DEMO AVAILABLE"
    }
  ];

  for (const p of data) {
    let x=14;
    let tags="";

    for (const [label,width] of p.tags) {
      tags+=chip(x,244,label,width);
      x+=width+5;
    }

    save(`v3-project-${p.id}`,320,300,`
      ${panel(2,2,316,296)}
      ${localImage(`cyber-${p.id}.svg`,8,8,304,146)}

      ${txt(14,178,p.n+".",19,O,700)}
      ${txt(48,178,p.name,18,W,700)}

      <path d="M287 166 H302 V181 M302 166 L287 181"
        fill="none" stroke="${O}" stroke-width="2"/>

      ${p.lines.map((l,i)=>
        txt(14,200+i*17,l,14,M)
      ).join("")}

      ${tags}

      <rect x="14" y="275" width="215" height="16"
        rx="8" fill="#552400"/>
      ${txt(23,287,p.status,10,"#ffb36b",700)}
    `);
  }
}

// TECH STACK WITH INDIVIDUAL BOXES

async function techStack() {
  const rows = [
    [
      ["java","Java"],
      ["python","Python"],
      ["ts","TypeScript"],
      ["react","React"],
      ["nextjs","Next.js"],
      ["nodejs","Node.js"],
      ["express","Express"],
      ["mongodb","MongoDB"],
      ["supabase","Supabase"],
      ["git","Git"]
    ],
    [
      [null,"LangChain","link"],
      [null,"LangSmith","terminal"],
      [null,"RAG","database"],
      [null,"GenAI","brain"],
      ["tailwind","Tailwind"],
      ["mysql","MySQL"],
      ["docker","Docker"],
      ["postman","Postman"],
      ["github","GitHub"],
      ["vscode","VS Code"]
    ]
  ];

  let body = "";

  for (let row=0; row<rows.length; row++) {
    const y = row === 0 ? 5 : 140;

    for (let i=0;i<rows[row].length;i++) {
      const [id,label,symbol] = rows[row][i];
      const x = i*100+8;

      const logo = id
        ? await remoteImage(
            `https://skillicons.dev/icons?i=${id}&theme=dark`,
            x+19,y+9,46,46
          )
        : icon(symbol,x+23,y+12,38);

      body += `
        <rect x="${x}" y="${y}"
          width="84" height="65" rx="10"
          fill="#090909" stroke="#75401e"/>

        ${logo}

        <text x="${x+42}" y="${y+84}"
          text-anchor="middle"
          font-family="Arial" font-size="14"
          fill="white">${label}</text>
      `;
    }
  }

  body += `
    ${txt(12,123,"AI, Frameworks & Tools",19,O,700)}
    <path d="M245 117H985"
      stroke="${O}" stroke-width="1"/>
  `;

  save("v3-tech-stack",1000,240,body);
}

// FETCH REAL GITHUB DATA

async function gql(query, variables) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST", headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, "Content-Type": "application/json", "User-Agent": "Cyber-Profile" },
    body: JSON.stringify({query, variables}), signal: AbortSignal.timeout(30000)
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(JSON.stringify(json.errors || json));
  return json.data;
}
async function githubData() {
  const {user} = await gql(`query($login:String!){user(login:$login){createdAt pullRequests{totalCount} issues{totalCount} contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`, {login:USER});
  const nodes=[]; let cursor=null, page;
  do {
    const data=await gql(`query($login:String!,$cursor:String){user(login:$login){repositories(first:50,after:$cursor,ownerAffiliations:[OWNER]){totalCount pageInfo{hasNextPage endCursor} nodes{id languages(first:100){edges{size node{name color}} pageInfo{hasNextPage endCursor}}}}}}`,{login:USER,cursor});
    page=data.user.repositories;
    for(const repo of page.nodes){
      while(repo.languages.pageInfo.hasNextPage){
        const d=await gql(`query($id:ID!,$cursor:String){node(id:$id){... on Repository{languages(first:100,after:$cursor){edges{size node{name color}} pageInfo{hasNextPage endCursor}}}}}`,{id:repo.id,cursor:repo.languages.pageInfo.endCursor});
        repo.languages.edges.push(...d.node.languages.edges); repo.languages.pageInfo=d.node.languages.pageInfo;
      }
      nodes.push(repo);
    }
    cursor=page.pageInfo.endCursor;
  } while(page.pageInfo.hasNextPage);
  user.repositories={nodes,totalCount:page.totalCount};
  let commits=0, contributions=0; const now=new Date();
  for(let year=new Date(user.createdAt).getUTCFullYear();year<=now.getUTCFullYear();year++){
    const from=new Date(Math.max(Date.parse(user.createdAt),Date.UTC(year,0,1))).toISOString();
    const to=new Date(Math.min(now.getTime(),Date.UTC(year+1,0,1)-1)).toISOString();
    const d=await gql(`query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){contributionsCollection(from:$from,to:$to){totalCommitContributions contributionCalendar{totalContributions}}}}`,{login:USER,from,to});
    commits+=d.user.contributionsCollection.totalCommitContributions;
    contributions+=d.user.contributionsCollection.contributionCalendar.totalContributions;
  }
  user.totals={commits,contributions,prs:user.pullRequests.totalCount,issues:user.issues.totalCount}; return user;
}

// GITHUB ANALYTICS

function analytics(user) {
  const c=user.contributionsCollection;
  const weeks=c.contributionCalendar.weeks;
  const days=weeks.flatMap(w=>w.contributionDays);

  let streak=0;
  let i=days.length-1;

  if(days[i]?.contributionCount===0) i--;

  while(i>=0 && days[i].contributionCount>0) {
    streak++;
    i--;
  }

  let longestStreak = 0;
  let runningStreak = 0;
  for (const day of days) {
    runningStreak = day.contributionCount > 0 ? runningStreak + 1 : 0;
    longestStreak = Math.max(longestStreak, runningStreak);
  }

  const lang={};

  for(const repo of user.repositories.nodes) {
    for(const edge of repo.languages.edges) {
      const name=edge.node.name;
      if(!lang[name]) lang[name]={size:0,color:edge.node.color};
      lang[name].size+=edge.size;
    }
  }

  const sorted=Object.entries(lang)
    .sort((a,b)=>b[1].size-a[1].size);

  const total=sorted.reduce((s,v)=>s+v[1].size,0);

  const top=sorted;
  const H=Math.max(245, 85+top.length*22);
  const statsStart=70;
  const statsGap=(H-100)/4;
  const heatY=Math.round((H-245)/2)+132;
  let donut="",legend="",offset=0;
  const circumference=2*Math.PI*40;

  top.forEach(([name,v],i)=>{
    const percent=total?v.size/total:0;
    const length=percent*circumference;

    donut+=`<circle cx="735" cy="${H/2}" r="40"
      fill="none" stroke="${v.color||O}"
      stroke-width="19"
      stroke-dasharray="${length} ${circumference}"
      stroke-dashoffset="${-offset}"
      transform="rotate(-90 735 ${H/2})"/>`;

    legend+=`
      <circle cx="800" cy="${72+i*22}" r="4"
        fill="${v.color||O}"/>
      ${txt(812,77+i*22,name,11)}
      ${txt(946,77+i*22,
        (percent*100).toFixed(2)+"%",12)}
    `;

    offset+=length;
  });

  const heatColors = ["#202020", "#542100", "#a53b00", "#e85a00", "#ff8500"];
  let heatmap = "";
  weeks.slice(-15).forEach((week,x)=>{
    week.contributionDays.forEach(d=>{
      const y = new Date(d.date+"T00:00:00Z").getUTCDay();
      const color = heatColors[Math.min(d.contributionCount,4)];
      heatmap += `<rect x="${359+x*19}" y="${heatY+y*12}"
        width="15" height="9" rx="2" fill="${color}">
        <title>${esc(d.date)}: ${d.contributionCount} contributions</title>
      </rect>`;
    });
  });

  const stats=[
    ["Total Repositories",user.repositories.totalCount,"repo"],
    ["Commit Contributions",user.totals.commits,"commit"],
    ["Total Contributions",user.totals.contributions,"commit"],
    ["Total Pull Requests",user.totals.prs,"pull"],
    ["Total Issues",user.totals.issues,"issue"]
  ];

  save("v3-analytics",1000,H,`
    ${panel(3,3,320,H-6)}
    ${panel(340,3,320,H-6)}
    ${panel(677,3,320,H-6)}

    ${icon("repo",18,12,23)} ${txt(49,32,"GitHub Stats",23,W,700)}
    ${stats.map(([label,value,symbol],i)=>`
      ${icon(symbol,18,statsStart-15+i*statsGap,16)}
      ${txt(42,statsStart+i*statsGap,label,14,M)}
      <text x="303" y="${statsStart+i*statsGap}"
        text-anchor="end" font-family="Arial"
        font-size="17" font-weight="bold" fill="white">
        ${value.toLocaleString("en-US")}
      </text>
    `).join("")}

    <g>
      ${icon("flame",354,12,23)}
      <animate attributeName="opacity" values="1;.55;1"
        dur="1.4s" repeatCount="indefinite"/>
    </g>
    <g filter="url(#glow)" opacity=".45">
      ${icon("flame",354,12,23)}
      <animate attributeName="opacity" values=".15;.65;.15"
        dur="1.4s" repeatCount="indefinite"/>
    </g>
    ${txt(385,32,"Streak",23,W,700)}

    <rect x="354" y="46" width="140" height="76" rx="10"
      fill="#19110c" stroke="#71340c"/>
    <rect x="506" y="46" width="140" height="76" rx="10"
      fill="#19110c" stroke="#71340c"/>
    <g font-family="Arial,sans-serif" text-anchor="middle">
      <text x="424" y="65" font-size="13" fill="${M}">Current Streak</text>
      <text x="424" y="96" font-size="25" font-weight="bold" fill="${O}">${streak} Days</text>
      <text x="576" y="65" font-size="13" fill="${M}">Longest Streak</text>
      <text x="576" y="96" font-size="25" font-weight="bold" fill="#ffad42">${longestStreak} Days</text>
      <text x="576" y="113" font-size="10" fill="${M}">Past year</text>
    </g>
    ${heatmap}
    ${txt(359,heatY+99,"Last 15 weeks",11,M)}
    ${txt(539,heatY+99,"Less",10,M)}
    ${heatColors.map((color,i)=>`<rect x="${565+i*11}" y="${heatY+90}"
      width="9" height="9" rx="2" fill="${color}"/>`).join("")}
    ${txt(623,heatY+99,"More",10,M)}

    ${icon("code",692,12,23)} ${txt(724,32,"Top Languages",22,W,700)}
    ${donut}
    ${legend}
    ${txt(694,H-12,"Accessible repository languages",11,M)}
  `);
}

// LEETCODE HORIZONTAL DASHBOARD

async function leetcode() {
  const query=`
    query($username:String!) {
      matchedUser(username:$username) {
        submitStats {
          acSubmissionNum {
            difficulty count
          }
        }
        badges { id }
      }
      userContestRanking(username:$username) {
        rating
      }
    }`;

  const res=await fetch("https://leetcode.com/graphql/",{
    method:"POST",
    headers:{
      "Content-Type":"application/json",
      "User-Agent":"Mozilla/5.0",
      Referer:"https://leetcode.com/"
    },
    body:JSON.stringify({
      query,
      variables:{username:LEET}
    })
  });

  if(!res.ok) throw new Error("LeetCode unavailable");

  const json=await res.json();
  const u=json.data?.matchedUser;

  if(!u) throw new Error("LeetCode data unavailable");

  const solved=u.submitStats.acSubmissionNum
    .find(x=>x.difficulty==="All")?.count;

  const rating=json.data.userContestRanking?.rating;

  save("v3-leetcode",1000,110,`
    ${panel(3,3,994,104)}
    ${icon("leetcode",20,32,43)} ${txt(75,66,"LeetCode",25,W,700)}

    <path d="M220 20 V90 M475 20 V90 M735 20 V90"
      stroke="#444"/>

    ${icon("chart",235,35,35)} ${txt(280,39,"Problems Solved",16,M)}
    ${txt(280,75,solved??"N/A",32,O,700)}

    ${icon("trophy",490,35,35)} ${txt(535,39,"Contest Rating",16,M)}
    ${txt(535,75,rating?Math.round(rating):"Unrated",
      29,O,700)}

    ${icon("badge",750,35,35)} ${txt(795,39,"Badges",16,M)}
    ${txt(795,75,u.badges?.length??"N/A",32,O,700)}

    <path d="M900 80 L914 65 L930 72
      L946 48 L960 53 L980 29"
      fill="none" stroke="${O}" stroke-width="3"
      filter="url(#glow)">
      <animate attributeName="opacity"
        values=".4;1;.4" dur="3s"
        repeatCount="indefinite"/>
    </path>
  `);
}

// FULL WIDTH ORANGE ISOMETRIC 3D GRAPH

function graph(user) {
  const calendar=user.contributionsCollection
    .contributionCalendar;

  let buildings="";

  const weeks=calendar.weeks.slice(-53);

  for(let row=6;row>=0;row--) {
    for(let col=0;col<weeks.length;col++) {

      const day=weeks[col].contributionDays.find(d=>new Date(d.date+"T00:00:00Z").getUTCDay()===row);
      if(!day) continue;

      const count=day.contributionCount;

      const x=65+col*15.7+row*7;
      const y=242-row*12;

      const h=count
        ? Math.min(76,5+Math.sqrt(count)*10)
        : 2;

      const top=y-h;

      const front=count?"url(#glass)":"#171717";
      const side=count?"#451000":"#0d0d0d";
      const roof=count?"#ff7800":"#242424";
      const stroke=count?"#ff8b28":"#454545";

      buildings+=`
        <g>
          <polygon
            points="${x},${top} ${x+12},${top+4}
            ${x+12},${y+4} ${x},${y}"
            fill="${front}" stroke="${stroke}"
            stroke-width=".6"/>

          <polygon
            points="${x+12},${top+4} ${x+19},${top-2}
            ${x+19},${y-2} ${x+12},${y+4}"
            fill="${side}" stroke="${stroke}"
            stroke-width=".6"/>

          <polygon
            points="${x},${top} ${x+7},${top-6}
            ${x+19},${top-2} ${x+12},${top+4}"
            fill="${roof}" stroke="${stroke}"
            stroke-width=".7"
            ${count?"filter='url(#glow)'":""}>
            ${count?`
              <animate attributeName="opacity"
                values=".6;1;.6"
                dur="${3+(col%5)}s"
                repeatCount="indefinite"/>
            `:""}
          </polygon>
        </g>`;
    }
  }

  save("v3-3d-graph",1000,285,`
    <defs><linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ff6900" stop-opacity=".8"/><stop offset="1" stop-color="#260600"/></linearGradient></defs>
    ${panel(3,3,994,279)}

    ${icon("cube",20,13,28)} ${txt(58,35,"3D Contribution Graph",24,W,700)}
    ${txt(25,60,"GitHub activity — last year",14,M)}

    ${buildings}

    ${txt(25,266,
      calendar.totalContributions+
      " contributions in the last year",16,O,700)}
  `);
}

// RUN EVERYTHING

async function main() {
  fs.mkdirSync("assets",{recursive:true});

  await socials();
  projects();
  aboutMe();
  await techStack();

  const user=await githubData();
  analytics(user);
  graph(user);

  try {
    await leetcode();
  } catch(e) {
    console.warn(e.message);

    if(!fs.existsSync("assets/v3-leetcode.svg")) {
      save("v3-leetcode",1000,110,`
        ${panel(3,3,994,104)}
        ${txt(25,48,"LeetCode — Coding Arena",24,O,700)}
        ${txt(25,80,"Stats temporarily unavailable",18,M)}
      `);
    }
  }

  console.log("Cyber V3 generated successfully.");
}

main().catch(e=>{
  console.error(e);
  process.exit(1);
});
