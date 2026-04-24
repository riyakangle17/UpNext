import { useState, useEffect, useCallback } from "react";

// ============================================================
// SUPABASE CONFIG
// Credentials are loaded from environment variables.
// Create a .env.local file (see .env.example) for local dev,
// and set these in your Vercel project settings for production.
// ============================================================
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

async function supabase(path, opts = {}) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...opts.headers,
    },
    ...opts,
  });
  if (!r.ok) {
    const e = await r.json().catch(() => ({}));
    throw new Error(e.message || r.statusText);
  }
  return r.status === 204 ? null : r.json();
}

async function sbAuth(path, body) {
  const r = await fetch(`${SUPABASE_URL}/auth/v1/${path}`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_ANON_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error_description || d.msg || "Auth error");
  return d;
}

// ============================================================
// STATIC DATA
// ============================================================
const COMMITTEES = [
  {
    id: "colloquium",
    name: "Colloquium",
    type: "committee",
    category: "Student Council",
    shortDesc: "The Business & Management Cell of NMIMS MPSTME — nurturing entrepreneurship, leadership, and innovative business thinking.",
    tags: ["Finance", "Marketing", "Entrepreneurship"],
    instagram: "https://www.instagram.com/colloquium_mpstme",
    secretary: "Piyush Agarwal",
    joinSecretary: "Poorvi Malhotra / Pramey Shah / Anshika Pattnaik",
    flagshipEvent: "Bizzneeti Challenge",
    clickable: true,
    events: [
      { id: "stockraze", name: "Stockraze 10.0", date: "2024-11-04", description: "Think you can outsmart the market? No luck. Just skill. Just speed. Free entry — limited spots.", tag: "Finance", registrationDeadline: "2024-11-03", registeredCount: 142 },
      { id: "bizzneeti", name: "Bizzneeti Challenge", date: "2025-03-09", description: "Taqneeq × Colloquium — bold ideas meet opportunity. National-level business planning competition with angel investors. Mini Audi, MPSTME.", tag: "Entrepreneurship", registrationDeadline: "2025-03-08", registeredCount: 89 },
      { id: "linkedin", name: "LinkedIn Workshop", date: "2024-09-09", description: "Power-packed speaker session with industry experts + interactive hands-on workshop. Personal branding, profile optimization. Mini Auditorium 3:30 PM.", tag: "Marketing", registrationDeadline: "2024-09-08", registeredCount: 203 },
    ],
  },
  {
    id: "sports",
    name: "Sports Committee",
    type: "committee",
    category: "Student Council",
    shortDesc: "Driving athletic culture at MPSTME — organizing inter-college tournaments, fitness drives, and sports events.",
    tags: ["Sports"],
    instagram: "https://www.instagram.com/sportscommittee.mpstme",
    clickable: false,
    flagshipEvent: "Annual Sports Meet",
    events: [],
  },
  {
    id: "socialimpact",
    name: "Social Impact",
    type: "committee",
    category: "Student Council",
    shortDesc: "Creating positive change through community initiatives, awareness campaigns, and social entrepreneurship projects.",
    tags: ["Social Impact"],
    instagram: "https://www.instagram.com/socialimpact.mpstme",
    clickable: false,
    flagshipEvent: "Impact Summit",
    events: [],
  },
  {
    id: "editorial",
    name: "The Editorial Board",
    type: "committee",
    category: "Student Council",
    shortDesc: "MPSTME's voice — covering campus news, publishing the college magazine, and documenting student achievements.",
    tags: ["Design", "Marketing"],
    instagram: "",
    clickable: false,
    flagshipEvent: "Annual Magazine",
    events: [],
  },
  {
    id: "trc",
    name: "TRC",
    type: "committee",
    category: "Student Council",
    shortDesc: "Technical & Research Cell — powering innovation through hackathons, research symposiums, and technical workshops.",
    tags: ["Tech", "Research"],
    instagram: "https://www.instagram.com/trc.mpstme",
    clickable: false,
    flagshipEvent: "TAQNEEQ",
    events: [
      { id: "taqneeq", name: "TAQNEEQ", date: "2025-03-07", description: "The flagship technical fest of MPSTME. 3 days of innovation, competition, and engineering brilliance.", tag: "Tech", registrationDeadline: "2025-03-06", registeredCount: 310 },
    ],
  },
  {
    id: "cultural",
    name: "Cultural Committee",
    type: "committee",
    category: "Student Council",
    shortDesc: "Celebrating the arts — from dance and drama to music and design, bringing campus culture to life.",
    tags: ["Drama", "Music", "Dance"],
    instagram: "https://www.instagram.com/culturalcommittee_mpstme",
    clickable: false,
    flagshipEvent: "Cultural Night",
    events: [
      { id: "cultnight", name: "Cultural Night", date: "2024-10-30", description: "The biggest cultural extravaganza of the year. Performances by student artists across dance, music, drama, and more.", tag: "Drama", registrationDeadline: "2024-10-29", registeredCount: 450 },
    ],
  },
  // CHAPTERS
  {
    id: "iete",
    name: "IETE-SF",
    type: "chapter",
    category: "Student Chapters",
    subcat: "Tech",
    shortDesc: "Institution of Electronics and Telecommunication Engineers — Student Forum. Technical workshops, paper presentations, and industry connect.",
    tags: ["Tech"],
    instagram: "https://www.instagram.com/iete_mpstme",
    clickable: false,
    flagshipEvent: "IETE Techfest",
    events: [],
  },
  {
    id: "gdg",
    name: "Google Developer Group",
    type: "chapter",
    category: "Student Chapters",
    subcat: "Tech",
    shortDesc: "GDG MPSTME — a community of developers learning and growing with Google technologies. Hackathons, DevFests, and hands-on workshops.",
    tags: ["Tech"],
    instagram: "https://www.instagram.com/gdg.mpstme",
    clickable: false,
    flagshipEvent: "DevFest",
    events: [],
  },
  {
    id: "enactus",
    name: "Enactus",
    type: "chapter",
    category: "Student Chapters",
    subcat: "Social Impact",
    shortDesc: "Using the power of entrepreneurial action to transform lives and shape a better more sustainable world.",
    tags: ["Social Impact", "Entrepreneurship"],
    instagram: "https://www.instagram.com/nmims_mpstme_enactus",
    clickable: false,
    flagshipEvent: "National Exposition",
    events: [],
  },
  {
    id: "chitrarth",
    name: "Chitrarth",
    type: "chapter",
    category: "Student Chapters",
    subcat: "Drama",
    shortDesc: "MPSTME's drama club — bringing stories to life through theatrical performances, monologues, and street plays.",
    tags: ["Drama"],
    instagram: "https://www.instagram.com/mpstme.chitrarth",
    clickable: false,
    flagshipEvent: "Annual Play",
    events: [],
  },
  {
    id: "music",
    name: "Music Committee",
    type: "chapter",
    category: "Student Chapters",
    subcat: "Music",
    shortDesc: "Fueling musical passion at MPSTME — jam sessions, open mics, and campus concerts that resonate.",
    tags: ["Music"],
    instagram: "https://www.instagram.com/mpstme.music",
    clickable: false,
    flagshipEvent: "Open Mic Night",
    events: [],
  },
  {
    id: "4c",
    name: "4C Marketing Cell",
    type: "chapter",
    category: "Student Chapters",
    subcat: "Marketing",
    shortDesc: "The marketing powerhouse of MPSTME — case competitions, brand strategy workshops, and industry immersion programs.",
    tags: ["Marketing"],
    instagram: "https://www.instagram.com/4cnmims",
    clickable: false,
    flagshipEvent: "MarketMind",
    events: [],
  },
  {
    id: "munsoc",
    name: "MUN Society",
    type: "chapter",
    category: "Student Chapters",
    subcat: "Public Speaking",
    shortDesc: "Model United Nations — developing diplomatic skills, global awareness, and oratory through simulated UN conferences.",
    tags: ["Public Speaking"],
    instagram: "https://www.instagram.com/munsoc_mpstme",
    clickable: false,
    flagshipEvent: "MPLMUN",
    events: [],
  },
  {
    id: "atv",
    name: "ATV Racing Team",
    type: "chapter",
    category: "Student Chapters",
    subcat: "Tech",
    shortDesc: "MPSTME's competitive all-terrain vehicle racing team — designing, building, and racing custom ATVs in national competitions.",
    tags: ["Sports", "Tech"],
    instagram: "https://www.instagram.com/mpstme.racingteam",
    clickable: false,
    flagshipEvent: "BAJA SAE",
    events: [],
  },
  {
    id: "findrome",
    name: "Findrome Finance Cell",
    type: "chapter",
    category: "Student Chapters",
    subcat: "Finance",
    shortDesc: "Bridging academia and finance — stock market simulations, trading workshops, and financial literacy drives.",
    tags: ["Finance"],
    instagram: "https://www.instagram.com/findrome_nmims",
    clickable: false,
    flagshipEvent: "FinSummit",
    events: [],
  },
  {
    id: "acm",
    name: "ACM MPSTME",
    type: "chapter",
    category: "Student Chapters",
    subcat: "Tech",
    shortDesc: "Association for Computing Machinery — advancing computing as a science and profession through coding contests, talks, and research.",
    tags: ["Tech", "Research"],
    instagram: "https://www.instagram.com/acm_mpstme",
    clickable: false,
    flagshipEvent: "ICPC Regionals",
    events: [],
  },
  {
    id: "iec",
    name: "IEC",
    type: "chapter",
    category: "Student Chapters",
    subcat: "Entrepreneurship",
    shortDesc: "Innovation & Entrepreneurship Cell — turning ideas into ventures through mentorship, investor meets, and startup bootcamps.",
    tags: ["Entrepreneurship"],
    instagram: "https://www.instagram.com/iec.mpstme",
    clickable: false,
    flagshipEvent: "Startup Conclave",
    events: [],
  },
];

const ALL_EVENTS = COMMITTEES.flatMap(c => (c.events || []).map(e => ({ ...e, committeeName: c.name, committeeId: c.id })));

const FEED_POSTS = [
  { id: "f1", committeeId: "colloquium", type: "event", title: "💸 STOCKRAZE 10.0 is HERE!", description: "Think you can outsmart the market? No luck. Just skill. Just speed. ⚡ Free Entry | 4 Nov | Limited spots!", eventId: "stockraze", datePosted: "2024-10-25", image: null },
  { id: "f2", committeeId: "trc", type: "event", title: "🔬 TAQNEEQ 2025 — Registration Open", description: "MPSTME's flagship technical fest returns. 3 days, 20+ events, 1000+ participants. March 7–10. Are you ready?", eventId: "taqneeq", datePosted: "2025-02-15", image: null },
  { id: "f3", committeeId: "colloquium", type: "event", title: "🚀 Bizzneeti Challenge × Taqneeq", description: "National-level business planning competition. Pitch your idea to angel investors. 9th March | Mini Audi, MPSTME.", eventId: "bizzneeti", datePosted: "2025-02-20", image: null },
  { id: "f4", committeeId: "cultural", type: "event", title: "🎭 Cultural Night 2024", description: "The biggest cultural extravaganza of the year is back! Performances across dance, music, drama. 30 October.", eventId: "cultnight", datePosted: "2024-10-20", image: null },
  { id: "f5", committeeId: "colloquium", type: "event", title: "🎯 LinkedIn Workshop 2025", description: "Level up your LinkedIn! Industry expert speakers + hands-on workshop. 9 Sept | 3:30 PM | Mini Auditorium.", eventId: "linkedin", datePosted: "2024-09-01", image: null },
  { id: "f6", committeeId: "gdg", type: "recruitment", title: "📢 GDG MPSTME — Recruitment Open!", description: "We're looking for passionate developers, designers, and tech enthusiasts. Join the Google Developer Group at MPSTME. Apply now!", eventId: null, datePosted: "2025-07-10", image: null },
  { id: "f7", committeeId: "munsoc", type: "event", title: "🌍 MPLMUN 2025 — Delegate Registration", description: "MPSTME's Model UN conference is back. Register as a delegate and represent nations on global issues. Limited seats.", eventId: null, datePosted: "2025-08-01", image: null },
  { id: "f8", committeeId: "findrome", type: "event", title: "📊 FinSummit 2025 — Finance Conclave", description: "A one-day conclave featuring industry experts, panel discussions on markets, and a live trading simulation.", eventId: null, datePosted: "2025-09-05", image: null },
  { id: "f9", committeeId: "acm", type: "recruitment", title: "💻 ACM MPSTME Recruitment 2025", description: "Passionate about competitive programming, research, or software dev? Join ACM — the world's largest computing society chapter at MPSTME.", eventId: null, datePosted: "2025-07-15", image: null },
  { id: "f10", committeeId: "enactus", type: "update", title: "🏆 Enactus MPSTME at Nationals!", description: "Our team just qualified for the Enactus National Exposition! Huge congratulations to the team. Campus pride! 🎉", eventId: null, datePosted: "2025-06-20", image: null },
  { id: "f11", committeeId: "4c", type: "event", title: "📣 MarketMind Case Competition", description: "4C Marketing Cell presents MarketMind 3.0 — solve real brand challenges and win exciting prizes. Open to all students.", eventId: null, datePosted: "2025-10-01", image: null },
  { id: "f12", committeeId: "iec", type: "event", title: "💡 Startup Conclave 2025", description: "IEC presents its annual Startup Conclave — pitching sessions, VC panel, and startup expo. Network with founders and investors.", eventId: null, datePosted: "2025-11-10", image: null },
];

const INTERESTS = ["Tech","Social Impact","Drama","Sports","Finance","Music","Design","Marketing","Entrepreneurship","Public Speaking","Research","Gaming","Dance"];

const BRANCHES = {
  BTech: ["Artificial Intelligence","Civil Engineering","Computer Engineering","CSBS","CSE (AI)","CSE (Cyber Security)","CSE (Data Science)","Data Science","EXTC","IT","Mechanical","Mechatronics"],
  "MBA Tech": ["Computer Engineering","IT","Data Science","AI"],
  BTI: ["Computer Engineering","Mechanical Engineering","Data Science"],
};

const FAKE_STUDENTS = [
  { id: "s1", name: "Arjun Mehta", sapid: "60001234", degree: "BTech", branch: "Computer Engineering", year: "3", interests: ["Tech","Gaming"] },
  { id: "s2", name: "Priya Sharma", sapid: "60005678", degree: "BTech", branch: "AI", year: "2", interests: ["Tech","Dance","Design"] },
  { id: "s3", name: "Riya Patel", sapid: "60009012", degree: "MBA Tech", branch: "Data Science", year: "1", interests: ["Finance","Entrepreneurship"] },
  { id: "s4", name: "Siddharth Nair", sapid: "60003456", degree: "BTech", branch: "EXTC", year: "4", interests: ["Music","Drama"] },
  { id: "s5", name: "Ananya Joshi", sapid: "60007890", degree: "BTech", branch: "CSE (Data Science)", year: "2", interests: ["Research","Public Speaking"] },
];

// ============================================================
// STYLES
// ============================================================
const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
:root{
  --bg:#000;--surface:#111;--surface2:#1a1a1a;--surface3:#222;
  --purple:#7B1FA2;--purple-bright:#8E24AA;--purple-light:#9C27B0;
  --purple-glow:rgba(123,31,162,0.35);
  --text:#fff;--text2:#B0B0B0;--text3:#666;
  --green:#4CAF50;--amber:#FFC107;--red:#FF4D4D;
  --border:rgba(255,255,255,0.07);
  --radius:14px;--radius-sm:8px;
  font-family:'DM Sans',sans-serif;
}
body{background:var(--bg);color:var(--text);min-height:100vh;overflow-x:hidden;}
input,select,textarea,button{font-family:inherit;}
button{cursor:pointer;border:none;outline:none;}
input,select{outline:none;}
::-webkit-scrollbar{width:4px;height:4px;}
::-webkit-scrollbar-track{background:transparent;}
::-webkit-scrollbar-thumb{background:var(--purple);border-radius:2px;}

/* LAYOUT */
.app{display:flex;flex-direction:column;min-height:100vh;max-width:430px;margin:0 auto;position:relative;background:var(--bg);}
.topbar{position:fixed;top:0;left:50%;transform:translateX(-50%);width:100%;max-width:430px;z-index:100;background:rgba(0,0,0,0.92);backdrop-filter:blur(16px);border-bottom:1px solid var(--border);padding:12px 16px;display:flex;align-items:center;gap:10px;}
.page{padding:70px 0 80px;min-height:100vh;}
.bottomnav{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:430px;z-index:100;background:rgba(0,0,0,0.95);backdrop-filter:blur(20px);border-top:1px solid var(--border);display:flex;justify-content:space-around;align-items:center;padding:8px 0 max(8px,env(safe-area-inset-bottom));}
.navbtn{display:flex;flex-direction:column;align-items:center;gap:2px;padding:5px 8px;border-radius:12px;background:transparent;color:var(--text3);font-size:9px;font-weight:500;transition:all .2s;flex:1;position:relative;}
.navbtn.active{color:var(--purple-light);}
.navbtn svg{width:22px;height:22px;transition:transform .2s;}
.navbtn.active svg{filter:drop-shadow(0 0 8px var(--purple));transform:translateY(-1px);}
.navbtn.active::after{content:'';position:absolute;bottom:2px;left:50%;transform:translateX(-50%);width:4px;height:4px;border-radius:50%;background:var(--purple-light);box-shadow:0 0 6px var(--purple);}

/* SEARCH BAR */
.searchbar{flex:1;display:flex;align-items:center;background:var(--surface2);border-radius:10px;padding:7px 12px;gap:8px;border:1px solid var(--border);}
.searchbar input{background:transparent;border:none;color:var(--text);font-size:14px;flex:1;width:100%;}
.searchbar input::placeholder{color:var(--text3);}
.searchbar svg{color:var(--text3);flex-shrink:0;}
.topbar-actions{display:flex;gap:8px;align-items:center;flex-shrink:0;}
.icon-btn{background:var(--surface2);border:1px solid var(--border);border-radius:10px;padding:8px;color:var(--text2);display:flex;align-items:center;justify-content:center;transition:all .2s;position:relative;}
.icon-btn:hover,.icon-btn:active{background:var(--surface3);color:var(--text);}
.badge{position:absolute;top:-4px;right:-4px;background:var(--red);color:#fff;font-size:9px;font-weight:700;border-radius:50%;width:16px;height:16px;display:flex;align-items:center;justify-content:center;}

/* CARDS */
.card{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:16px;transition:all .2s;}
.card:hover{border-color:rgba(123,31,162,0.3);box-shadow:0 4px 24px var(--purple-glow);}
.card-grid{display:grid;gap:12px;padding:16px;}

/* FEED */
.feed-post{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:16px;margin-bottom:12px;border-left:3px solid var(--border);transition:border-color .2s,box-shadow .2s;}
.feed-post:hover{box-shadow:0 2px 16px rgba(0,0,0,0.3);}
.feed-post.type-event{border-left-color:var(--purple);}
.feed-post.type-recruitment{border-left-color:var(--green);}
.feed-post.type-update{border-left-color:var(--amber);}
.post-header{display:flex;align-items:center;gap:10px;margin-bottom:12px;}
.post-avatar{width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,var(--purple),var(--purple-light));display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;flex-shrink:0;}
.post-meta{flex:1;}
.post-committee{font-size:12px;font-weight:600;color:var(--purple-light);}
.post-date{font-size:11px;color:var(--text3);}
.post-type-badge{font-size:10px;padding:3px 8px;border-radius:20px;font-weight:600;}
.badge-event{background:rgba(123,31,162,0.2);color:var(--purple-light);}
.badge-recruitment{background:rgba(76,175,80,0.15);color:var(--green);}
.badge-update{background:rgba(255,193,7,0.15);color:var(--amber);}
.post-title{font-size:15px;font-weight:600;margin-bottom:6px;font-family:'Space Grotesk',sans-serif;}
.post-desc{font-size:13px;color:var(--text2);line-height:1.5;}
.post-actions{display:flex;align-items:center;gap:8px;margin-top:12px;}
.closing-soon{background:rgba(255,77,77,0.15);color:var(--red);font-size:10px;font-weight:700;padding:3px 8px;border-radius:20px;border:1px solid rgba(255,77,77,0.3);}
.friend-attending{font-size:11px;color:var(--text3);display:flex;align-items:center;gap-4px;}

/* BUTTONS */
.btn-primary{background:linear-gradient(135deg,#6A1B9A,#9C27B0);color:#fff;padding:9px 18px;border-radius:10px;font-size:13px;font-weight:600;transition:all .2s;border:none;}
.btn-primary:hover{opacity:0.9;box-shadow:0 4px 16px var(--purple-glow);}
.btn-primary:active{transform:scale(0.97);}
.btn-primary.registered{background:var(--surface3);color:var(--green);border:1px solid rgba(76,175,80,0.3);}
.btn-secondary{background:transparent;color:var(--purple-light);padding:9px 18px;border-radius:10px;font-size:13px;font-weight:600;border:1px solid rgba(123,31,162,0.4);transition:all .2s;}
.btn-secondary:hover{background:rgba(123,31,162,0.1);}
.btn-ghost{background:transparent;color:var(--text2);padding:8px;border-radius:8px;font-size:13px;transition:all .2s;border:1px solid transparent;}
.btn-ghost:hover{background:var(--surface2);}
.bell-btn{background:transparent;border:none;padding:6px;color:var(--text3);transition:all .2s;}
.bell-btn.active{color:var(--amber);}

/* COMMITTEE HERO VARIANTS */
.committee-hero.chapters-hero{background:linear-gradient(135deg,rgba(21,101,192,0.25),rgba(30,30,30,0.8));border-color:rgba(21,101,192,0.22);}
.committee-hero.chapters-hero::before{background:rgba(21,101,192,0.25);}
.chapters-icon{background:linear-gradient(135deg,#1565C0,#42A5F5) !important;}
.rec-chip-row{display:flex;gap:6px;overflow-x:auto;padding:0 16px 12px;scrollbar-width:none;}
.rec-chip-row::-webkit-scrollbar{display:none;}
.rec-chip{padding:6px 14px;border-radius:20px;font-size:12px;font-weight:600;background:rgba(123,31,162,0.18);color:var(--purple-light);border:1px solid rgba(123,31,162,0.35);white-space:nowrap;cursor:default;}
.rec-chip.match{background:rgba(123,31,162,0.3);border-color:rgba(156,39,176,0.6);}
.section-header{padding:0 16px 12px;font-size:11px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:1.5px;}
.committee-hero{background:linear-gradient(135deg,rgba(106,27,154,0.3),rgba(30,30,30,0.8));border:1px solid rgba(123,31,162,0.25);border-radius:var(--radius);padding:20px;margin:0 16px 12px;position:relative;overflow:hidden;}
.committee-hero::before{content:'';position:absolute;top:-30px;right:-30px;width:100px;height:100px;background:var(--purple-glow);border-radius:50%;filter:blur(30px);}
.committee-logo-area{display:flex;align-items:center;gap:14px;margin-bottom:12px;}
.committee-icon{width:52px;height:52px;border-radius:14px;background:linear-gradient(135deg,var(--purple),var(--purple-light));display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0;}
.committee-name{font-size:20px;font-weight:700;font-family:'Space Grotesk',sans-serif;}
.committee-subtitle{font-size:12px;color:var(--text2);}
.comm-card{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:14px;margin:0 16px 10px;}
.comm-card-header{display:flex;align-items:center;gap:10px;margin-bottom:8px;}
.comm-icon{width:40px;height:40px;border-radius:10px;background:linear-gradient(135deg,rgba(123,31,162,0.4),rgba(156,39,176,0.2));display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0;}
.comm-name{font-size:14px;font-weight:600;font-family:'Space Grotesk',sans-serif;}
.comm-type{font-size:10px;color:var(--text3);}
.comm-desc{font-size:12px;color:var(--text2);line-height:1.5;margin-bottom:10px;}
.comm-footer{display:flex;align-items:center;justify-content:space-between;}
.flagship-tag{font-size:10px;color:var(--purple-light);background:rgba(123,31,162,0.15);padding:3px 8px;border-radius:20px;}
.tags-row{display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px;}
.tag{font-size:10px;padding:3px 8px;border-radius:20px;background:var(--surface3);color:var(--text2);}
.join-btn{font-size:11px;padding:5px 12px;border-radius:8px;}
.join-btn.joined{background:rgba(76,175,80,0.15);color:var(--green);border:1px solid rgba(76,175,80,0.3);}
.insta-link{display:flex;align-items:center;gap:4px;color:var(--text3);font-size:11px;text-decoration:none;transition:color .2s;}
.insta-link:hover{color:var(--purple-light);}

/* PROFILE */
.profile-header{background:linear-gradient(180deg,rgba(106,27,154,0.25),transparent);padding:20px 16px;text-align:center;}
.profile-avatar{width:80px;height:80px;border-radius:24px;background:linear-gradient(135deg,var(--purple),#E040FB);display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:700;margin:0 auto 12px;border:2px solid rgba(123,31,162,0.4);}
.profile-name{font-size:20px;font-weight:700;font-family:'Space Grotesk',sans-serif;}
.profile-detail{font-size:13px;color:var(--text2);margin-top:2px;}
.profile-section{padding:16px;}
.profile-section-title{font-size:11px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:1.5px;margin-bottom:10px;}
.profile-item{background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:12px 14px;margin-bottom:8px;font-size:13px;}
.profile-item-name{font-weight:600;}
.profile-item-sub{font-size:11px;color:var(--text3);margin-top:2px;}
.stat-row{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:16px;}
.stat-box{background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:12px;text-align:center;}
.stat-num{font-size:20px;font-weight:700;color:var(--purple-light);}
.stat-label{font-size:10px;color:var(--text3);margin-top:2px;}

/* CALENDAR */
.calendar-wrap{padding:0 16px;}
.cal-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;}
.cal-title{font-size:18px;font-weight:700;font-family:'Space Grotesk',sans-serif;}
.cal-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;margin-bottom:16px;}
.cal-day-label{text-align:center;font-size:10px;color:var(--text3);padding:4px 0;font-weight:600;}
.cal-day{aspect-ratio:1;display:flex;align-items:center;justify-content:center;border-radius:8px;font-size:12px;font-weight:500;color:var(--text2);cursor:default;position:relative;}
.cal-day.today{background:var(--purple);color:#fff;font-weight:700;}
.cal-day.has-event{color:var(--text);}
.cal-day.has-event::after{content:'';position:absolute;bottom:3px;left:50%;transform:translateX(-50%);width:4px;height:4px;border-radius:50%;background:var(--purple-light);}
.cal-day.empty{opacity:0;}
.event-list-item{background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:12px 14px;margin-bottom:8px;display:flex;gap:12px;}
.event-date-box{background:rgba(123,31,162,0.2);border-radius:8px;padding:6px 10px;text-align:center;min-width:44px;flex-shrink:0;}
.event-date-day{font-size:18px;font-weight:700;color:var(--purple-light);line-height:1;}
.event-date-month{font-size:9px;color:var(--text3);text-transform:uppercase;}
.event-details{flex:1;}
.event-name{font-size:13px;font-weight:600;}
.event-committee{font-size:11px;color:var(--text3);margin-top:2px;}

/* AUTH */
.auth-wrap{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:radial-gradient(ellipse at top,rgba(106,27,154,0.2) 0%,transparent 60%),var(--bg);}
.auth-logo{margin-bottom:32px;text-align:center;}
.auth-logo-text{font-size:36px;font-weight:700;font-family:'Space Grotesk',sans-serif;background:linear-gradient(135deg,#fff,var(--purple-light));-webkit-background-clip:text;-webkit-text-fill-color:transparent;}
.auth-logo-sub{font-size:13px;color:var(--text3);margin-top:4px;}
.auth-card{background:var(--surface);border:1px solid var(--border);border-radius:18px;padding:24px;width:100%;max-width:360px;}
.auth-title{font-size:20px;font-weight:700;font-family:'Space Grotesk',sans-serif;margin-bottom:4px;}
.auth-sub{font-size:13px;color:var(--text2);margin-bottom:20px;}
.form-group{margin-bottom:14px;}
.form-label{font-size:12px;font-weight:600;color:var(--text2);margin-bottom:6px;display:block;}
.form-input{width:100%;background:var(--surface2);border:1px solid var(--border);border-radius:10px;padding:11px 14px;color:var(--text);font-size:14px;transition:border-color .2s;}
.form-input:focus{border-color:var(--purple);}
.form-input::placeholder{color:var(--text3);}
.form-select{appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%23666' viewBox='0 0 16 16'%3E%3Cpath d='M7.247 11.14 2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center;}
.form-select option{background:#1a1a1a;}
.error-msg{color:var(--red);font-size:12px;margin-top:8px;}

/* CHIPS */
.chips-wrap{display:flex;flex-wrap:wrap;gap:8px;}
.chip{padding:7px 14px;border-radius:20px;font-size:13px;font-weight:500;background:var(--surface2);color:var(--text2);border:1px solid var(--border);cursor:pointer;transition:all .2s;}
.chip.selected{background:rgba(123,31,162,0.25);color:var(--purple-light);border-color:rgba(123,31,162,0.5);}

/* STEP INDICATOR */
.steps{display:flex;gap:8px;margin-bottom:20px;}
.step-dot{height:4px;border-radius:2px;background:var(--surface3);transition:all .3s;flex:1;}
.step-dot.active{background:var(--purple-light);}
.step-dot.done{background:var(--purple);}

/* MODAL/SHEET */
.sheet-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.7);z-index:200;display:flex;align-items:flex-end;justify-content:center;}
.sheet{background:var(--surface);border-radius:20px 20px 0 0;width:100%;max-width:430px;max-height:90vh;overflow-y:auto;padding:20px;}
.sheet-handle{width:36px;height:4px;background:var(--surface3);border-radius:2px;margin:0 auto 16px;}

/* COLLOQUIUM DETAIL */
.event-detail-card{background:var(--surface2);border-radius:12px;padding:14px;margin-bottom:10px;}
.event-detail-title{font-size:14px;font-weight:600;margin-bottom:4px;}
.event-detail-desc{font-size:12px;color:var(--text2);line-height:1.5;}
.event-detail-meta{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;}
.meta-tag{font-size:10px;padding:3px 8px;border-radius:20px;background:rgba(123,31,162,0.15);color:var(--purple-light);}

/* NOTIFICATIONS PANEL */
.notif-item{display:flex;gap:10px;padding:12px 0;border-bottom:1px solid var(--border);}
.notif-icon{width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0;}
.notif-body{flex:1;}
.notif-title{font-size:13px;font-weight:500;}
.notif-sub{font-size:11px;color:var(--text3);margin-top:2px;}

/* EDIT PROFILE */
.edit-section{background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:14px;margin-bottom:12px;}
.edit-section-title{font-size:11px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:1px;margin-bottom:10px;}

/* ATTENDANCE */
.attend-bar{height:4px;border-radius:2px;background:var(--surface3);margin:8px 0;overflow:hidden;}
.attend-bar-fill-old{height:100%;border-radius:2px;transition:width .3s;}
.attend-pct{font-size:20px;font-weight:700;}

/* ATTENDANCE */
.attend-page{padding:12px 16px 24px;}
.attend-summary{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:20px;}
.attend-summary-box{background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:12px 10px;text-align:center;}
.attend-summary-num{font-size:22px;font-weight:700;font-family:'Space Grotesk',sans-serif;}
.attend-summary-label{font-size:10px;color:var(--text3);margin-top:2px;}
.attend-card{background:var(--surface);border-radius:14px;padding:16px;margin-bottom:12px;border-left:4px solid var(--border);transition:border-color .3s;}
.attend-card.green{border-left-color:var(--green);}
.attend-card.yellow{border-left-color:var(--amber);}
.attend-card.red{border-left-color:var(--red);}
.attend-card-top{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:12px;gap:8px;}
.attend-subject-name{font-size:15px;font-weight:700;font-family:'Space Grotesk',sans-serif;line-height:1.2;}
.attend-subject-meta{font-size:11px;color:var(--text3);margin-top:3px;}
.attend-pct-badge{padding:5px 12px;border-radius:20px;font-size:14px;font-weight:800;font-family:'Space Grotesk',sans-serif;flex-shrink:0;}
.attend-pct-badge.green{background:rgba(76,175,80,0.15);color:var(--green);}
.attend-pct-badge.yellow{background:rgba(255,193,7,0.15);color:var(--amber);}
.attend-pct-badge.red{background:rgba(255,77,77,0.15);color:var(--red);}
.attend-bar-wrap{margin-bottom:12px;}
.attend-bar-track{height:5px;background:var(--surface3);border-radius:3px;overflow:hidden;position:relative;}
.attend-bar-fill{height:100%;border-radius:3px;transition:width .4s cubic-bezier(0.4,0,0.2,1);}
.attend-bar-fill.green{background:linear-gradient(90deg,#2E7D32,var(--green));}
.attend-bar-fill.yellow{background:linear-gradient(90deg,#F57F17,var(--amber));}
.attend-bar-fill.red{background:linear-gradient(90deg,#B71C1C,var(--red));}
.attend-bar-threshold{position:absolute;top:-2px;height:9px;width:2px;background:#fff;opacity:0.3;border-radius:1px;}
.attend-stats-row{display:flex;gap:12px;margin-bottom:14px;flex-wrap:wrap;}
.attend-stat{font-size:11px;color:var(--text3);}
.attend-stat span{color:var(--text);font-weight:600;}
.attend-can-miss{display:inline-flex;align-items:center;gap:5px;background:rgba(76,175,80,0.1);border:1px solid rgba(76,175,80,0.2);color:var(--green);border-radius:20px;padding:4px 10px;font-size:11px;font-weight:600;}
.attend-danger{display:inline-flex;align-items:center;gap:5px;background:rgba(255,77,77,0.1);border:1px solid rgba(255,77,77,0.2);color:var(--red);border-radius:20px;padding:4px 10px;font-size:11px;font-weight:600;}
.attend-controls{display:flex;align-items:center;gap:10px;margin-top:4px;}
.attend-ctrl-btn{width:38px;height:38px;border-radius:10px;border:1px solid var(--border);background:var(--surface2);color:var(--text);display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:600;cursor:pointer;transition:all .15s;flex-shrink:0;}
.attend-ctrl-btn:active{transform:scale(0.92);}
.attend-ctrl-btn.plus{border-color:rgba(76,175,80,0.4);color:var(--green);}
.attend-ctrl-btn.plus:hover{background:rgba(76,175,80,0.12);}
.attend-ctrl-btn.minus{border-color:rgba(255,77,77,0.35);color:var(--red);}
.attend-ctrl-btn.minus:hover{background:rgba(255,77,77,0.1);}
.attend-classes-count{flex:1;text-align:center;}
.attend-classes-big{font-size:22px;font-weight:700;font-family:'Space Grotesk',sans-serif;}
.attend-classes-sub{font-size:10px;color:var(--text3);}
.attend-delete-btn{width:32px;height:32px;border-radius:8px;background:transparent;border:1px solid rgba(255,77,77,0.2);color:rgba(255,77,77,0.5);display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all .2s;margin-left:auto;}
.attend-delete-btn:hover{background:rgba(255,77,77,0.1);color:var(--red);border-color:rgba(255,77,77,0.5);}
.add-subject-card{background:var(--surface);border:1px dashed rgba(123,31,162,0.3);border-radius:14px;padding:16px;margin-bottom:16px;}
.add-subject-title{font-size:14px;font-weight:700;margin-bottom:12px;font-family:'Space Grotesk',sans-serif;color:var(--purple-light);}
.add-subject-row{display:flex;gap:8px;align-items:flex-end;}
.hours-hint{font-size:11px;color:var(--text3);margin-top:5px;}
.attend-empty{text-align:center;padding:36px 20px;color:var(--text3);}
.attend-empty-icon{font-size:40px;margin-bottom:12px;}
.attend-empty-text{font-size:14px;line-height:1.5;}
.empty{text-align:center;padding:40px 20px;color:var(--text3);}
.empty svg{margin:0 auto 12px;display:block;opacity:0.3;}

/* FOLLOW */
.follow-btn{font-size:11px;padding:5px 12px;border-radius:8px;background:rgba(123,31,162,0.15);color:var(--purple-light);border:1px solid rgba(123,31,162,0.3);}
.follow-btn.following{background:var(--surface3);color:var(--text2);border-color:var(--border);}

/* SEARCH RESULTS */
.search-result{background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:12px 14px;margin-bottom:8px;}
.search-result-name{font-size:14px;font-weight:600;}
.search-result-sub{font-size:12px;color:var(--text2);margin-top:2px;}
.search-result-flagship{font-size:11px;color:var(--purple-light);margin-top:6px;}

/* PWA */
@media(max-width:430px){.app{max-width:100%;}}

/* GAMIFICATION */
.xp-pill{display:flex;align-items:center;gap:5px;background:rgba(255,193,7,0.12);border:1px solid rgba(255,193,7,0.3);border-radius:20px;padding:5px 10px;font-size:12px;font-weight:700;color:var(--amber);cursor:pointer;transition:all .2s;white-space:nowrap;}
.xp-pill:hover{background:rgba(255,193,7,0.2);}
.xp-pill svg{color:var(--amber);}

@keyframes toastIn{from{opacity:0;transform:translateX(-50%) translateY(20px);}to{opacity:1;transform:translateX(-50%) translateY(0);}}
@keyframes toastOut{from{opacity:1;transform:translateX(-50%) translateY(0);}to{opacity:0;transform:translateX(-50%) translateY(-12px);}}
.xp-toast{position:fixed;bottom:90px;left:50%;transform:translateX(-50%);background:rgba(20,20,20,0.96);border:1px solid rgba(255,193,7,0.35);border-radius:24px;padding:10px 18px;display:flex;align-items:center;gap:10px;z-index:500;box-shadow:0 8px 32px rgba(0,0,0,0.5),0 0 16px rgba(255,193,7,0.12);animation:toastIn .3s ease,toastOut .4s ease 2.1s forwards;white-space:nowrap;max-width:90vw;}
.xp-toast-icon{font-size:18px;}
.xp-toast-text{font-size:13px;font-weight:500;color:var(--text);}
.xp-toast-amount{font-size:13px;font-weight:800;color:var(--amber);background:rgba(255,193,7,0.12);padding:2px 8px;border-radius:12px;}

.level-badge-avatar{position:absolute;bottom:-4px;right:-4px;width:22px;height:22px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:11px;border:2px solid var(--bg);}

.xp-bar-section{background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:12px 14px;margin-bottom:12px;}
.xp-track{height:6px;background:var(--surface3);border-radius:3px;overflow:hidden;margin-top:4px;}
.xp-fill{height:100%;border-radius:3px;transition:width .6s cubic-bezier(0.4,0,0.2,1);}

.badges-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;}
.badge-item{background:var(--surface2);border:1px solid var(--border);border-radius:12px;padding:10px 8px;text-align:center;transition:all .2s;}
.badge-item.earned{border-color:rgba(255,193,7,0.3);background:rgba(255,193,7,0.05);}
.badge-item.earned:hover{border-color:rgba(255,193,7,0.5);box-shadow:0 2px 12px rgba(255,193,7,0.1);}
.badge-item.locked{opacity:0.45;}
.badge-emoji{font-size:22px;margin-bottom:5px;}
.badge-name{font-size:10px;font-weight:700;color:var(--text);margin-bottom:2px;line-height:1.2;}
.badge-desc{font-size:9px;color:var(--text3);line-height:1.3;}
`;

// ============================================================
// UTILS
// ============================================================
function getInitials(name = "") {
  return name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function isClosingSoon(deadline) {
  if (!deadline) return false;
  const diff = new Date(deadline) - new Date();
  return diff > 0 && diff < 2 * 24 * 60 * 60 * 1000;
}

function getCommitteeById(id) {
  return COMMITTEES.find(c => c.id === id);
}

// ============================================================
// GAMIFICATION CONFIG
// ============================================================
const LEVELS = [
  { level: 1, title: "Newcomer",     min: 0,    max: 199,  color: "#9E9E9E", emoji: "🌱" },
  { level: 2, title: "Explorer",     min: 200,  max: 499,  color: "#4CAF50", emoji: "🔍" },
  { level: 3, title: "Regular",      min: 500,  max: 999,  color: "#2196F3", emoji: "⚡" },
  { level: 4, title: "Campus Star",  min: 1000, max: 1999, color: "#FF9800", emoji: "🌟" },
  { level: 5, title: "Legend",       min: 2000, max: 9999, color: "#E040FB", emoji: "👑" },
];

const XP_REWARDS = {
  register_event:     { xp: 50,  label: "Registered for event",   icon: "🎟" },
  join_committee:     { xp: 100, label: "Joined a committee",      icon: "🏛" },
  set_reminder:       { xp: 10,  label: "Set a reminder",          icon: "🔔" },
  follow_someone:     { xp: 15,  label: "Followed someone",        icon: "🤝" },
  add_subject:        { xp: 25,  label: "Added a subject",         icon: "📚" },
  complete_profile:   { xp: 75,  label: "Completed your profile",  icon: "✨" },
};

const BADGE_DEFS = [
  { id: "first_event",    emoji: "🎟",  name: "First Timer",      desc: "Register for your first event",          check: (s) => s.events >= 1 },
  { id: "three_events",   emoji: "🔥",  name: "Event Enthusiast", desc: "Register for 3 or more events",          check: (s) => s.events >= 3 },
  { id: "five_events",    emoji: "🎯",  name: "Event Hunter",     desc: "Register for 5 or more events",          check: (s) => s.events >= 5 },
  { id: "first_committee",emoji: "🏛",  name: "Club Member",      desc: "Join your first committee",               check: (s) => s.committees >= 1 },
  { id: "three_committees",emoji:"🌐",  name: "All-Rounder",      desc: "Join 3 or more committees",               check: (s) => s.committees >= 3 },
  { id: "first_reminder", emoji: "🔔",  name: "Heads Up",         desc: "Set your first reminder",                check: (s) => s.reminders >= 1 },
  { id: "connector",      emoji: "🤝",  name: "Connector",        desc: "Follow 3 or more people",                check: (s) => s.following >= 3 },
  { id: "scholar",        emoji: "📚",  name: "Scholar",          desc: "Add 3 or more subjects",                 check: (s) => s.subjects >= 3 },
  { id: "campus_star",    emoji: "🌟",  name: "Campus Star",      desc: "Reach 1000 XP",                          check: (s) => s.xp >= 1000 },
  { id: "legend",         emoji: "👑",  name: "Legend",           desc: "Reach 2000 XP",                          check: (s) => s.xp >= 2000 },
];

function getLevel(xp) {
  return LEVELS.slice().reverse().find(l => xp >= l.min) || LEVELS[0];
}
function getNextLevel(xp) {
  return LEVELS.find(l => l.min > xp) || null;
}
function getEarnedBadges(stats) {
  return BADGE_DEFS.filter(b => b.check(stats));
}


const Icons = {
  Bell: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
  Search: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  User: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  Home: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  Grid: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,
  Cal: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  Instagram: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>,
  Check: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  X: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  ChevLeft: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>,
  ChevRight: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>,
  Edit: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  UserPlus: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>,
  Trophy: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="8 21 12 17 16 21"/><line x1="12" y1="17" x2="12" y2="11"/><path d="M7 4H4a2 2 0 0 0-2 2v1a6 6 0 0 0 6 6 6 6 0 0 0 6-6V6a2 2 0 0 0-2-2h-3"/><path d="M17 4h3a2 2 0 0 1 2 2v1a6 6 0 0 1-6 6"/></svg>,
  Book: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>,
  ClipBoard: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/></svg>,
  Trash: () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>,
  Plus: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Minus: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Star: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
};

// ============================================================
// MAIN APP
// ============================================================
export default function App() {
  const [session, setSession] = useState(() => {
    try { return JSON.parse(localStorage.getItem("upnext_session") || "null"); } catch { return null; }
  });
  const [profile, setProfile] = useState(() => {
    try { return JSON.parse(localStorage.getItem("upnext_profile") || "null"); } catch { return null; }
  });
  const [registeredEvents, setRegisteredEvents] = useState(() => {
    try { return JSON.parse(localStorage.getItem("upnext_events") || "[]"); } catch { return []; }
  });
  const [reminders, setReminders] = useState(() => {
    try { return JSON.parse(localStorage.getItem("upnext_reminders") || "[]"); } catch { return []; }
  });
  const [joinedCommittees, setJoinedCommittees] = useState(() => {
    try { return JSON.parse(localStorage.getItem("upnext_committees") || "[]"); } catch { return []; }
  });
  const [following, setFollowing] = useState(() => {
    try { return JSON.parse(localStorage.getItem("upnext_following") || "[]"); } catch { return []; }
  });
  const [subjects, setSubjects] = useState(() => {
    try { return JSON.parse(localStorage.getItem("upnext_subjects") || "[]"); } catch { return []; }
  });
  const [xp, setXp] = useState(() => {
    try { return parseInt(localStorage.getItem("upnext_xp") || "0"); } catch { return 0; }
  });
  const [xpToast, setXpToast] = useState(null); // { id, label, amount, icon }
  const [earnedSet, setEarnedSet] = useState(() => {
    try { return JSON.parse(localStorage.getItem("upnext_earned_badges") || "[]"); } catch { return []; }
  });
  const [tab, setTab] = useState("feed");
  const [searchQuery, setSearchQuery] = useState("");
  const [showNotif, setShowNotif] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [selectedCommittee, setSelectedCommittee] = useState(null);
  const [calMonth, setCalMonth] = useState(new Date());

  const save = useCallback((key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }, []);

  const awardXP = useCallback((type) => {
    const reward = XP_REWARDS[type];
    if (!reward) return;
    setXp(prev => {
      const next = prev + reward.xp;
      localStorage.setItem("upnext_xp", String(next));
      return next;
    });
    const toastId = Date.now();
    setXpToast({ id: toastId, label: reward.label, amount: reward.xp, icon: reward.icon });
    setTimeout(() => setXpToast(t => t?.id === toastId ? null : t), 2500);
  }, []);

  const registerEvent = (eventId) => {
    if (registeredEvents.includes(eventId)) return;
    const next = [...registeredEvents, eventId];
    setRegisteredEvents(next); save("upnext_events", next);
    awardXP("register_event");
  };
  const toggleReminder = (eventId) => {
    const adding = !reminders.includes(eventId);
    const next = adding ? [...reminders, eventId] : reminders.filter(r => r !== eventId);
    setReminders(next); save("upnext_reminders", next);
    if (adding) awardXP("set_reminder");
  };
  const toggleJoin = (cid) => {
    const adding = !joinedCommittees.includes(cid);
    const next = adding ? [...joinedCommittees, cid] : joinedCommittees.filter(c => c !== cid);
    setJoinedCommittees(next); save("upnext_committees", next);
    if (adding) awardXP("join_committee");
  };
  const toggleFollow = (uid) => {
    const adding = !following.includes(uid);
    const next = adding ? [...following, uid] : following.filter(f => f !== uid);
    setFollowing(next); save("upnext_following", next);
    if (adding) awardXP("follow_someone");
  };
  const saveSubjects = (next) => {
    const wasLess = next.length > subjects.length;
    setSubjects(next); save("upnext_subjects", next);
    if (wasLess) awardXP("add_subject");
  };

  const handleLogout = () => {
    setSession(null); setProfile(null);
    localStorage.removeItem("upnext_session");
    localStorage.removeItem("upnext_profile");
  };

  const handleLogin = (sess, prof) => {
    setSession(sess); setProfile(prof);
    save("upnext_session", sess);
    save("upnext_profile", prof);
  };

  if (!session || !profile) {
    return <AuthFlow onLogin={handleLogin} />;
  }

  const notifCount = reminders.length + registeredEvents.length;

  // Check for newly unlocked badges
  useEffect(() => {
    const stats = { events: registeredEvents.length, committees: joinedCommittees.length, reminders: reminders.length, following: following.length, subjects: subjects.length, xp };
    const newBadges = getEarnedBadges(stats).map(b => b.id).filter(id => !earnedSet.includes(id));
    if (newBadges.length > 0) {
      const updated = [...earnedSet, ...newBadges];
      setEarnedSet(updated);
      save("upnext_earned_badges", updated);
      const badge = BADGE_DEFS.find(b => b.id === newBadges[0]);
      if (badge) {
        const toastId = Date.now() + 1;
        setXpToast({ id: toastId, label: `Badge unlocked: ${badge.name}`, amount: null, icon: badge.emoji });
        setTimeout(() => setXpToast(t => t?.id === toastId ? null : t), 3000);
      }
    }
  }, [registeredEvents, joinedCommittees, reminders, following, subjects, xp]);

  const ctx = { profile, setProfile, registeredEvents, reminders, joinedCommittees, following, registerEvent, toggleReminder, toggleJoin, toggleFollow, handleLogout, save, subjects, saveSubjects, xp, awardXP, earnedSet };

  return (
    <>
      <style>{css}</style>
      <div className="app">
        {/* TOP BAR */}
        <div className="topbar">
          <div className="icon-btn" onClick={() => setShowNotif(true)} style={{ cursor: "pointer" }}>
            <Icons.Bell />
            {notifCount > 0 && <span className="badge">{notifCount}</span>}
          </div>
          <div className="searchbar">
            <Icons.Search />
            <input
              placeholder={tab === "committees" ? "Search committees..." : "Search events, committees..."}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
            <div className="xp-pill" onClick={() => setShowProfile(true)} style={{ cursor: "pointer" }}>
              <Icons.Star />
              <span>{xp} XP</span>
            </div>
            <div className="icon-btn" onClick={() => setShowProfile(true)} style={{ cursor: "pointer" }}>
              <div style={{ width: 22, height: 22, borderRadius: 6, background: "linear-gradient(135deg,#6A1B9A,#E040FB)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, color: "#fff" }}>
                {getInitials(profile.name)}
              </div>
            </div>
          </div>
        </div>

        {/* XP TOAST */}
        {xpToast && (
          <div className="xp-toast" key={xpToast.id}>
            <span className="xp-toast-icon">{xpToast.icon}</span>
            <span className="xp-toast-text">{xpToast.label}</span>
            {xpToast.amount && <span className="xp-toast-amount">+{xpToast.amount} XP</span>}
          </div>
        )}

        {/* PAGES */}
        <div className="page">
          {tab === "feed" && <FeedPage ctx={ctx} searchQuery={searchQuery} />}
          {tab === "committees" && <CommitteesPage ctx={ctx} searchQuery={searchQuery} selected={selectedCommittee} setSelected={setSelectedCommittee} />}
          {tab === "calendar" && <CalendarPage ctx={ctx} calMonth={calMonth} setCalMonth={setCalMonth} />}
          {tab === "social" && <SocialPage ctx={ctx} following={following} toggleFollow={toggleFollow} />}
          {tab === "attendance" && <AttendancePage ctx={ctx} />}
        </div>

        {/* BOTTOM NAV */}
        <div className="bottomnav">
          <button className={`navbtn ${tab === "feed" ? "active" : ""}`} onClick={() => setTab("feed")}>
            <Icons.Home /><span>Feed</span>
          </button>
          <button className={`navbtn ${tab === "committees" ? "active" : ""}`} onClick={() => { setTab("committees"); setSelectedCommittee(null); }}>
            <Icons.Grid /><span>Clubs</span>
          </button>
          <button className={`navbtn ${tab === "calendar" ? "active" : ""}`} onClick={() => setTab("calendar")}>
            <Icons.Cal /><span>Calendar</span>
          </button>
          <button className={`navbtn ${tab === "attendance" ? "active" : ""}`} onClick={() => setTab("attendance")}>
            <Icons.ClipBoard /><span>Attend</span>
          </button>
          <button className={`navbtn ${tab === "social" ? "active" : ""}`} onClick={() => setTab("social")}>
            <Icons.UserPlus /><span>Connect</span>
          </button>
        </div>

        {/* NOTIFICATIONS SHEET */}
        {showNotif && (
          <div className="sheet-overlay" onClick={() => setShowNotif(false)}>
            <div className="sheet" onClick={e => e.stopPropagation()}>
              <div className="sheet-handle" />
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <span style={{ fontSize: 17, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif" }}>Notifications</span>
                <button className="btn-ghost" onClick={() => setShowNotif(false)}><Icons.X /></button>
              </div>
              {registeredEvents.length === 0 && reminders.length === 0 ? (
                <div className="empty"><p style={{ fontSize: 14 }}>No notifications yet.<br />Register for events to get started.</p></div>
              ) : (
                <>
                  {registeredEvents.map(eid => {
                    const ev = ALL_EVENTS.find(e => e.id === eid);
                    if (!ev) return null;
                    return (
                      <div key={eid} className="notif-item">
                        <div className="notif-icon" style={{ background: "rgba(76,175,80,0.15)" }}>🎟️</div>
                        <div className="notif-body">
                          <div className="notif-title">Registered: {ev.name}</div>
                          <div className="notif-sub">{ev.committeeName} · {formatDate(ev.date)}</div>
                        </div>
                      </div>
                    );
                  })}
                  {reminders.map(eid => {
                    const ev = ALL_EVENTS.find(e => e.id === eid);
                    if (!ev) return null;
                    return (
                      <div key={"r" + eid} className="notif-item">
                        <div className="notif-icon" style={{ background: "rgba(255,193,7,0.15)" }}>🔔</div>
                        <div className="notif-body">
                          <div className="notif-title">Reminder: {ev.name}</div>
                          <div className="notif-sub">{ev.committeeName} · {formatDate(ev.date)}</div>
                        </div>
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          </div>
        )}

        {/* PROFILE SHEET */}
        {showProfile && (
          <ProfileSheet ctx={ctx} onClose={() => setShowProfile(false)} onEdit={() => { setShowProfile(false); setShowEditProfile(true); }} joinedCommittees={joinedCommittees} registeredEvents={registeredEvents} />
        )}

        {/* EDIT PROFILE SHEET */}
        {showEditProfile && (
          <EditProfileSheet ctx={ctx} onClose={() => setShowEditProfile(false)} />
        )}
      </div>
    </>
  );
}

// ============================================================
// AUTH FLOW
// ============================================================
function AuthFlow({ onLogin }) {
  const [mode, setMode] = useState("landing"); // landing | login | signup
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: "", sapid: "", degree: "", branch: "", year: "", semester: "", interests: [], collegeEmail: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleLogin = async () => {
    setError(""); setLoading(true);
    if (!form.collegeEmail.endsWith("@nmims.in")) { setError("Use your college email (xyz@nmims.in)"); setLoading(false); return; }
    try {
      const d = await sbAuth("token?grant_type=password", { email: form.collegeEmail, password: form.password });
      const prof = JSON.parse(localStorage.getItem(`upnext_prof_${form.collegeEmail}`) || "null") || { name: form.collegeEmail.split("@")[0], sapid: "", degree: "BTech", branch: "Computer Engineering", year: "2", interests: [], collegeEmail: form.collegeEmail };
      onLogin(d, prof);
    } catch (e) {
      // Fallback: allow local login if supabase fails
      const prof = JSON.parse(localStorage.getItem(`upnext_prof_${form.collegeEmail}`) || "null");
      if (prof) { onLogin({ access_token: "local_" + Date.now(), email: form.collegeEmail }, prof); }
      else { setError("Invalid credentials or account not found. Sign up first."); }
    }
    setLoading(false);
  };

  const handleSignup = async () => {
    setError(""); setLoading(true);
    const email = form.collegeEmail || `${form.sapid.toLowerCase()}@nmims.in`;
    if (!email.endsWith("@nmims.in")) { setError("College email must end with @nmims.in"); setLoading(false); return; }
    try {
      await sbAuth("signup", { email, password: form.password || form.sapid });
    } catch (e) { /* might already exist or offline, proceed */ }
    const prof = { name: form.name, sapid: form.sapid, degree: form.degree, branch: form.branch, year: form.year, semester: form.semester, interests: form.interests, collegeEmail: email };
    localStorage.setItem(`upnext_prof_${email}`, JSON.stringify(prof));
    onLogin({ access_token: "local_" + Date.now(), email }, prof);
    setLoading(false);
  };

  if (mode === "landing") return (
    <>
      <style>{css}</style>
      <div className="auth-wrap" style={{ gap: 0 }}>
        <div className="auth-logo">
          <div className="auth-logo-text">UpNext</div>
          <div className="auth-logo-sub">Campus Committee & Event Platform</div>
        </div>
        <div style={{ width: "100%", maxWidth: 360, display: "flex", flexDirection: "column", gap: 12 }}>
          <button className="btn-primary" style={{ width: "100%", padding: "14px", fontSize: 15, borderRadius: 12 }} onClick={() => setMode("login")}>Log In</button>
          <button className="btn-secondary" style={{ width: "100%", padding: "14px", fontSize: 15, borderRadius: 12 }} onClick={() => setMode("signup")}>Sign Up</button>
        </div>
        <p style={{ marginTop: 32, fontSize: 12, color: "var(--text3)" }}>
          <span style={{ cursor: "pointer", textDecoration: "underline" }}>Register your committee</span>
        </p>
      </div>
    </>
  );

  if (mode === "login") return (
    <>
      <style>{css}</style>
      <div className="auth-wrap">
        <div className="auth-logo">
          <div className="auth-logo-text">UpNext</div>
        </div>
        <div className="auth-card">
          <button className="btn-ghost" style={{ marginBottom: 8, display: "flex", alignItems: "center", gap: 4, color: "var(--text3)", fontSize: 13 }} onClick={() => setMode("landing")}>
            <Icons.ChevLeft /> Back
          </button>
          <div className="auth-title">Welcome back</div>
          <div className="auth-sub">Log in with your NMIMS college email</div>
          <div className="form-group">
            <label className="form-label">College Email</label>
            <input className="form-input" placeholder="yourname@nmims.in" value={form.collegeEmail} onChange={e => set("collegeEmail", e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Password / SAP ID</label>
            <input className="form-input" type="password" placeholder="Password" value={form.password} onChange={e => set("password", e.target.value)} />
          </div>
          {error && <div className="error-msg">{error}</div>}
          <button className="btn-primary" style={{ width: "100%", padding: 13, marginTop: 8, fontSize: 14 }} onClick={handleLogin} disabled={loading}>
            {loading ? "Logging in..." : "Log In"}
          </button>
          <p style={{ textAlign: "center", fontSize: 12, color: "var(--text3)", marginTop: 14 }}>
            Don't have an account? <span style={{ color: "var(--purple-light)", cursor: "pointer" }} onClick={() => setMode("signup")}>Sign Up</span>
          </p>
        </div>
      </div>
    </>
  );

  // SIGNUP STEPS
  const canNext = () => {
    if (step === 1) return form.name.trim() && form.sapid.trim();
    if (step === 2) return form.degree && form.branch;
    if (step === 3) return form.year;
    if (step === 4) return form.interests.length > 0;
    return true;
  };

  return (
    <>
      <style>{css}</style>
      <div className="auth-wrap" style={{ justifyContent: "flex-start", paddingTop: 40 }}>
        <div className="auth-logo">
          <div className="auth-logo-text">UpNext</div>
          <div className="auth-logo-sub">Create your campus profile</div>
        </div>
        <div className="auth-card" style={{ maxWidth: 380 }}>
          <button className="btn-ghost" style={{ marginBottom: 8, display: "flex", alignItems: "center", gap: 4, color: "var(--text3)", fontSize: 13 }} onClick={() => step === 1 ? setMode("landing") : setStep(s => s - 1)}>
            <Icons.ChevLeft /> {step === 1 ? "Back" : "Previous"}
          </button>
          <div className="steps">
            {[1,2,3,4,5].map(i => (
              <div key={i} className={`step-dot ${i === step ? "active" : i < step ? "done" : ""}`} />
            ))}
          </div>

          {step === 1 && (
            <>
              <div className="auth-title">Basic Info</div>
              <div className="auth-sub">Let's get to know you</div>
              <div className="form-group"><label className="form-label">Full Name</label><input className="form-input" placeholder="Arjun Mehta" value={form.name} onChange={e => set("name", e.target.value)} /></div>
              <div className="form-group"><label className="form-label">SAP ID</label><input className="form-input" placeholder="60001234" value={form.sapid} onChange={e => set("sapid", e.target.value)} /></div>
              <div className="form-group"><label className="form-label">College Email</label><input className="form-input" placeholder="yourname@nmims.in" value={form.collegeEmail} onChange={e => set("collegeEmail", e.target.value)} /></div>
              <div className="form-group"><label className="form-label">Password</label><input className="form-input" type="password" placeholder="Create a password" value={form.password} onChange={e => set("password", e.target.value)} /></div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="auth-title">Academic Details</div>
              <div className="auth-sub">Your degree and branch</div>
              <div className="form-group">
                <label className="form-label">Degree</label>
                <select className="form-input form-select" value={form.degree} onChange={e => { set("degree", e.target.value); set("branch", ""); }}>
                  <option value="">Select degree</option>
                  {Object.keys(BRANCHES).map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
              {form.degree && (
                <div className="form-group">
                  <label className="form-label">Branch</label>
                  <select className="form-input form-select" value={form.branch} onChange={e => set("branch", e.target.value)}>
                    <option value="">Select branch</option>
                    {BRANCHES[form.degree].map(b => <option key={b}>{b}</option>)}
                  </select>
                </div>
              )}
            </>
          )}

          {step === 3 && (
            <>
              <div className="auth-title">Year & Semester</div>
              <div className="auth-sub">Your current academic year</div>
              <div className="form-group">
                <label className="form-label">Year</label>
                <div style={{ display: "flex", gap: 8 }}>
                  {["1","2","3","4","5"].map(y => (
                    <button key={y} onClick={() => { set("year", y); set("semester", ""); }}
                      style={{ flex: 1, padding: "10px 0", borderRadius: 10, background: form.year === y ? "var(--purple)" : "var(--surface2)", color: form.year === y ? "#fff" : "var(--text2)", border: `1px solid ${form.year === y ? "var(--purple)" : "var(--border)"}`, fontWeight: 600 }}>
                      {y}
                    </button>
                  ))}
                </div>
              </div>
              {form.year && (
                <div className="form-group">
                  <label className="form-label">Semester</label>
                  <div style={{ display: "flex", gap: 8 }}>
                    {["1","2"].map(s => {
                      const sem = (parseInt(form.year) - 1) * 2 + parseInt(s);
                      return (
                        <button key={s} onClick={() => set("semester", String(sem))}
                          style={{ flex: 1, padding: "10px 0", borderRadius: 10, background: form.semester === String(sem) ? "var(--purple)" : "var(--surface2)", color: form.semester === String(sem) ? "#fff" : "var(--text2)", border: `1px solid ${form.semester === String(sem) ? "var(--purple)" : "var(--border)"}`, fontWeight: 600 }}>
                          Sem {sem}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}

          {step === 4 && (
            <>
              <div className="auth-title">Your Interests</div>
              <div className="auth-sub">Select all that apply — we'll personalise your feed</div>
              <div className="chips-wrap" style={{ marginTop: 12, maxHeight: 220, overflowY: "auto" }}>
                {INTERESTS.map(i => (
                  <button key={i} className={`chip ${form.interests.includes(i) ? "selected" : ""}`}
                    onClick={() => {
                      const next = form.interests.includes(i) ? form.interests.filter(x => x !== i) : [...form.interests, i];
                      set("interests", next);
                    }}>{i}</button>
                ))}
              </div>
            </>
          )}

          {step === 5 && (
            <>
              <div className="auth-title">You're all set! 🎉</div>
              <div className="auth-sub">Review your profile before joining</div>
              <div style={{ background: "var(--surface2)", borderRadius: 12, padding: 14, marginTop: 12, fontSize: 13 }}>
                <div style={{ marginBottom: 6 }}><span style={{ color: "var(--text3)" }}>Name: </span>{form.name}</div>
                <div style={{ marginBottom: 6 }}><span style={{ color: "var(--text3)" }}>SAP ID: </span>{form.sapid}</div>
                <div style={{ marginBottom: 6 }}><span style={{ color: "var(--text3)" }}>Degree: </span>{form.degree} · {form.branch}</div>
                <div style={{ marginBottom: 6 }}><span style={{ color: "var(--text3)" }}>Year: </span>{form.year} (Sem {form.semester})</div>
                <div><span style={{ color: "var(--text3)" }}>Interests: </span>{form.interests.join(", ")}</div>
              </div>
            </>
          )}

          {error && <div className="error-msg">{error}</div>}
          <button className="btn-primary" style={{ width: "100%", padding: 13, marginTop: 16, fontSize: 14 }}
            onClick={() => step < 5 ? canNext() && setStep(s => s + 1) : handleSignup()}
            disabled={loading || (step < 5 && !canNext())}>
            {loading ? "Creating account..." : step === 5 ? "Create Account" : "Continue →"}
          </button>
          {step === 1 && <p style={{ textAlign: "center", fontSize: 12, color: "var(--text3)", marginTop: 14 }}>
            Already have an account? <span style={{ color: "var(--purple-light)", cursor: "pointer" }} onClick={() => setMode("login")}>Log In</span>
          </p>}
        </div>
      </div>
    </>
  );
}

// ============================================================
// FEED PAGE
// ============================================================
function FeedPage({ ctx, searchQuery }) {
  const { profile, registeredEvents, reminders, registerEvent, toggleReminder, following } = ctx;

  const recommended = COMMITTEES.filter(c => c.tags.some(t => profile.interests?.includes(t))).map(c => c.id);

  const filtered = FEED_POSTS.filter(p => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    const c = getCommitteeById(p.committeeId);
    return p.title.toLowerCase().includes(q) || (c?.name || "").toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
  });

  return (
    <div style={{ padding: "0 16px" }}>
      {/* Recommended banner */}
      {recommended.length > 0 && !searchQuery && (
        <div style={{ margin: "12px 0 8px", padding: "10px 14px", background: "linear-gradient(135deg,rgba(106,27,154,0.2),rgba(30,30,30,0.6))", borderRadius: 12, border: "1px solid rgba(123,31,162,0.2)", fontSize: 12, color: "var(--text2)", display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 16 }}>✨</span>
          <span>Showing personalised content based on your interests: <span style={{ color: "var(--purple-light)" }}>{profile.interests?.slice(0,3).join(", ")}</span></span>
        </div>
      )}
      {!searchQuery && <div style={{ padding: "14px 0 4px", fontSize: 11, fontWeight: 700, color: "var(--text3)", letterSpacing: "1.5px", textTransform: "uppercase" }}>Latest Updates</div>}
      {filtered.map(post => {
        const committee = getCommitteeById(post.committeeId);
        const event = post.eventId ? ALL_EVENTS.find(e => e.id === post.eventId) : null;
        const isRegistered = post.eventId && registeredEvents.includes(post.eventId);
        const hasReminder = post.eventId && reminders.includes(post.eventId);
        const closing = event ? isClosingSoon(event.registrationDeadline) : false;
        const isRecommended = recommended.includes(post.committeeId);
        const friendsAttending = FAKE_STUDENTS.filter(s => following.includes(s.id) && registeredEvents.includes(post.eventId));

        return (
          <div key={post.id} className={`feed-post type-${post.type}`} style={isRecommended ? { borderColor: "rgba(123,31,162,0.25)" } : {}}>
            <div className="post-header">
              <div className="post-avatar">{committee?.name?.[0] || "U"}</div>
              <div className="post-meta">
                <div className="post-committee">{committee?.name}</div>
                <div className="post-date">{formatDate(post.datePosted)}</div>
              </div>
              <span className={`post-type-badge badge-${post.type}`}>
                {post.type === "event" ? "🎟 Event" : post.type === "recruitment" ? "📢 Recruit" : "📣 Update"}
              </span>
            </div>
            <div className="post-title">{post.title}</div>
            <div className="post-desc">{post.description}</div>
            {event && (
              <div style={{ marginTop: 10, fontSize: 12, color: "var(--text3)", display: "flex", gap: 12, flexWrap: "wrap" }}>
                <span>📅 {formatDate(event.date)}</span>
                <span>👥 {event.registeredCount + (isRegistered ? 1 : 0)} registered</span>
                {event.registrationDeadline && <span>⏰ Deadline: {formatDate(event.registrationDeadline)}</span>}
              </div>
            )}
            {friendsAttending.length > 0 && (
              <div style={{ marginTop: 8, fontSize: 11, color: "var(--purple-light)" }}>
                👥 {friendsAttending.map(f => f.name.split(" ")[0]).join(", ")} {friendsAttending.length === 1 ? "is" : "are"} attending
              </div>
            )}
            <div className="post-actions">
              {post.type === "event" && post.eventId && (
                <button className={`btn-primary ${isRegistered ? "registered" : ""}`} style={{ fontSize: 12, padding: "7px 14px" }}
                  onClick={() => !isRegistered && registerEvent(post.eventId)}>
                  {isRegistered ? <><Icons.Check /> Registered</> : "Register"}
                </button>
              )}
              {closing && <span className="closing-soon">🔴 Closing Soon</span>}
              {post.eventId && (
                <button className={`bell-btn ${hasReminder ? "active" : ""}`} onClick={() => toggleReminder(post.eventId)} title="Set Reminder">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill={hasReminder ? "var(--amber)" : "none"} stroke={hasReminder ? "var(--amber)" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                </button>
              )}
              {isRecommended && <span style={{ marginLeft: "auto", fontSize: 10, color: "var(--purple-light)", opacity: 0.7 }}>✨ For you</span>}
            </div>
          </div>
        );
      })}
      {filtered.length === 0 && <div className="empty"><p>No posts found for "{searchQuery}"</p></div>}
    </div>
  );
}

// ============================================================
// COMMITTEES PAGE
// ============================================================
function CommitteesPage({ ctx, searchQuery, selected, setSelected }) {
  const { joinedCommittees, toggleJoin, profile } = ctx;

  if (selected) {
    return <CommitteeDetail committee={selected} ctx={ctx} onBack={() => setSelected(null)} />;
  }

  const studentCouncil = COMMITTEES.filter(c => c.category === "Student Council");
  const chapters = COMMITTEES.filter(c => c.category === "Student Chapters");
  const SUBCATS = ["Tech","Social Impact","Drama","Sports","Finance","Music","Design","Marketing","Entrepreneurship","Public Speaking","Research","Gaming","Dance"];

  const filterComm = (list) => searchQuery
    ? list.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())))
    : list;

  const recommended = COMMITTEES.filter(c => c.tags.some(t => profile.interests?.includes(t)));
  const allFiltered = filterComm([...studentCouncil, ...chapters]);

  return (
    <div>
      {/* RECOMMENDED CHIPS */}
      {!searchQuery && recommended.length > 0 && (
        <div style={{ paddingTop: 12 }}>
          <div style={{ padding: "0 16px 6px", fontSize: 11, fontWeight: 700, color: "var(--text3)", letterSpacing: "1.5px", textTransform: "uppercase" }}>Recommended for you</div>
          <div className="rec-chip-row">
            {recommended.map(c => (
              <span key={c.id} className={`rec-chip ${c.tags.some(t => profile.interests?.includes(t)) ? "match" : ""}`}>
                ✨ {c.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* STUDENT COUNCIL HERO */}
      <div style={{ padding: searchQuery ? "12px 16px 0" : "0 16px 0" }}>
        {!searchQuery && (
          <div className="committee-hero">
            <div className="committee-logo-area">
              <div className="committee-icon">🏛️</div>
              <div>
                <div className="committee-name">Student Council</div>
                <div className="committee-subtitle">NMIMS MPSTME · 6 Bodies</div>
              </div>
            </div>
            <div style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6, marginBottom: 10 }}>
              The governing student body of NMIMS MPSTME — representing, empowering, and connecting the student community through committees spanning tech, culture, sports, finance, and social impact.
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {["Finance","Drama","Tech","Sports","Social Impact"].map(t => (
                <span key={t} className="tag" style={{ fontSize: 10 }}>{t}</span>
              ))}
            </div>
          </div>
        )}
      </div>

      {!searchQuery && <div className="section-header" style={{ paddingTop: 4 }}>Student Council</div>}
      {filterComm(studentCouncil).map(c => (
        <CommCard key={c.id} committee={c} joined={joinedCommittees.includes(c.id)} onJoin={() => toggleJoin(c.id)}
          onClick={c.clickable ? () => setSelected(c) : null} />
      ))}

      {/* STUDENT CHAPTERS HERO */}
      {!searchQuery && (
        <div style={{ padding: "8px 16px 0" }}>
          <div className="committee-hero chapters-hero">
            <div className="committee-logo-area">
              <div className="committee-icon chapters-icon">🎓</div>
              <div>
                <div className="committee-name">Student Chapters</div>
                <div className="committee-subtitle">NMIMS MPSTME · 10 Chapters</div>
              </div>
            </div>
            <div style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6, marginBottom: 10 }}>
              Official student chapters of national and international organisations — from Google Developer Groups and ACM to Enactus and MUN Society. Each chapter connects you to a global network.
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {["Tech","Finance","Drama","Public Speaking","Entrepreneurship"].map(t => (
                <span key={t} className="tag" style={{ fontSize: 10 }}>{t}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      {!searchQuery && <div className="section-header" style={{ paddingTop: 4 }}>Student Chapters</div>}

      {filterComm(chapters).length > 0 && (
        <>
          {SUBCATS.map(subcat => {
            const group = filterComm(chapters).filter(c => c.subcat === subcat);
            if (group.length === 0) return null;
            return (
              <div key={subcat}>
                {!searchQuery && (
                  <div style={{ padding: "6px 16px 4px", display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ height: 1, background: "var(--border)", flex: 1 }} />
                    <span style={{ fontSize: 10, fontWeight: 700, color: "var(--text3)", letterSpacing: 1 }}>{subcat.toUpperCase()}</span>
                    <div style={{ height: 1, background: "var(--border)", flex: 1 }} />
                  </div>
                )}
                {group.map(c => (
                  <CommCard key={c.id} committee={c} joined={joinedCommittees.includes(c.id)} onJoin={() => toggleJoin(c.id)} onClick={null} />
                ))}
              </div>
            );
          })}
          {/* Render any chapters with no subcat match at the bottom */}
          {filterComm(chapters).filter(c => !SUBCATS.includes(c.subcat)).map(c => (
            <CommCard key={c.id} committee={c} joined={joinedCommittees.includes(c.id)} onJoin={() => toggleJoin(c.id)} onClick={null} />
          ))}
        </>
      )}

      {allFiltered.length === 0 && (
        <div className="empty"><p>No committees found for "{searchQuery}"</p></div>
      )}
    </div>
  );
}

function CommCard({ committee: c, joined, onJoin, onClick }) {
  return (
    <div className="comm-card" style={onClick ? { cursor: "pointer" } : {}}>
      <div className="comm-card-header">
        <div className="comm-icon">{c.name[0]}</div>
        <div style={{ flex: 1 }}>
          <div className="comm-name" onClick={onClick || undefined}>{c.name}</div>
          <div className="comm-type">{c.type === "committee" ? "Student Council" : "Student Chapter"}</div>
        </div>
        <button className={`btn-secondary join-btn ${joined ? "joined" : ""}`} onClick={(e) => { e.stopPropagation(); onJoin(); }}>
          {joined ? <><Icons.Check /> Joined</> : "Join"}
        </button>
      </div>
      <div className="comm-desc">{c.shortDesc}</div>
      <div className="tags-row">{c.tags.map(t => <span key={t} className="tag">{t}</span>)}</div>
      <div className="comm-footer">
        <span className="flagship-tag">⭐ {c.flagshipEvent}</span>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {c.instagram && (
            <a href={c.instagram} target="_blank" rel="noreferrer" className="insta-link" onClick={e => e.stopPropagation()}>
              <Icons.Instagram /> Instagram
            </a>
          )}
          {onClick && <button className="btn-secondary" style={{ fontSize: 11, padding: "4px 10px" }} onClick={onClick}>View →</button>}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// COLLOQUIUM DETAIL PAGE
// ============================================================
function CommitteeDetail({ committee: c, ctx, onBack }) {
  const { registeredEvents, registerEvent, reminders, toggleReminder } = ctx;
  return (
    <div>
      <div style={{ padding: "12px 16px 0", display: "flex", alignItems: "center", gap: 10 }}>
        <button className="btn-ghost" onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 4, color: "var(--text2)" }}>
          <Icons.ChevLeft /> Back
        </button>
      </div>
      <div style={{ padding: "0 16px" }}>
        <div className="committee-hero" style={{ marginLeft: 0, marginRight: 0, marginTop: 8 }}>
          <div className="committee-logo-area">
            <div className="committee-icon" style={{ fontSize: 22 }}>🏛️</div>
            <div>
              <div className="committee-name">{c.name}</div>
              <div className="committee-subtitle">The Business & Management Cell · NMIMS MPSTME</div>
            </div>
          </div>
          <div style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.5, marginBottom: 12 }}>{c.shortDesc}</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontSize: 12, color: "var(--text2)" }}>🎓 Secretary: <span style={{ color: "var(--text)" }}>{c.secretary}</span></span>
          </div>
          <div style={{ fontSize: 11, color: "var(--text3)", marginTop: 4 }}>Joint Sec: {c.joinSecretary}</div>
          {c.instagram && (
            <a href={c.instagram} target="_blank" rel="noreferrer" className="insta-link" style={{ marginTop: 10, display: "inline-flex" }}>
              <Icons.Instagram /> @colloquium_mpstme
            </a>
          )}
        </div>

        <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text3)", letterSpacing: 1.5, textTransform: "uppercase", margin: "16px 0 8px" }}>Events</div>
        {c.events.map(ev => {
          const isRegistered = registeredEvents.includes(ev.id);
          const hasReminder = reminders.includes(ev.id);
          const closing = isClosingSoon(ev.registrationDeadline);
          return (
            <div key={ev.id} className="event-detail-card">
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8, marginBottom: 6 }}>
                <div className="event-detail-title">{ev.name}</div>
                {closing && <span className="closing-soon">🔴 Closing Soon</span>}
              </div>
              <div className="event-detail-desc">{ev.description}</div>
              <div className="event-detail-meta">
                <span className="meta-tag">📅 {formatDate(ev.date)}</span>
                <span className="meta-tag">👥 {ev.registeredCount} registered</span>
                <span className="meta-tag">🏷 {ev.tag}</span>
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 10, alignItems: "center" }}>
                <button className={`btn-primary ${isRegistered ? "registered" : ""}`} style={{ fontSize: 12, padding: "7px 14px" }}
                  onClick={() => !isRegistered && registerEvent(ev.id)}>
                  {isRegistered ? <><Icons.Check /> Registered</> : "Register"}
                </button>
                <button className={`bell-btn ${hasReminder ? "active" : ""}`} onClick={() => toggleReminder(ev.id)}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill={hasReminder ? "var(--amber)" : "none"} stroke={hasReminder ? "var(--amber)" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================
// CALENDAR PAGE
// ============================================================
function CalendarPage({ ctx, calMonth, setCalMonth }) {
  const { registeredEvents, reminders } = ctx;
  const year = calMonth.getFullYear();
  const month = calMonth.getMonth();
  const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const DAYS = ["Su","Mo","Tu","We","Th","Fr","Sa"];

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();

  const eventsByDate = {};
  ALL_EVENTS.forEach(ev => {
    const d = new Date(ev.date);
    if (d.getFullYear() === year && d.getMonth() === month) {
      const day = d.getDate();
      if (!eventsByDate[day]) eventsByDate[day] = [];
      eventsByDate[day].push(ev);
    }
  });

  const upcomingEvents = ALL_EVENTS
    .filter(ev => registeredEvents.includes(ev.id) || reminders.includes(ev.id))
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  return (
    <div style={{ padding: "12px 0" }}>
      <div className="calendar-wrap">
        <div className="cal-header">
          <button className="btn-ghost" onClick={() => setCalMonth(new Date(year, month - 1))}><Icons.ChevLeft /></button>
          <div className="cal-title">{MONTHS[month]} {year}</div>
          <button className="btn-ghost" onClick={() => setCalMonth(new Date(year, month + 1))}><Icons.ChevRight /></button>
        </div>
        <div className="cal-grid">
          {DAYS.map(d => <div key={d} className="cal-day-label">{d}</div>)}
          {Array.from({ length: firstDay }).map((_, i) => <div key={"e" + i} className="cal-day empty" />)}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const isToday = today.getFullYear() === year && today.getMonth() === month && today.getDate() === day;
            const hasEvent = !!eventsByDate[day];
            return (
              <div key={day} className={`cal-day ${isToday ? "today" : ""} ${hasEvent ? "has-event" : ""}`}>
                {day}
              </div>
            );
          })}
        </div>

        <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text3)", letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 10 }}>
          {month === calMonth.getMonth() ? `Events in ${MONTHS[month]}` : "All Events"}
        </div>
        {Object.entries(eventsByDate).sort((a,b) => a[0]-b[0]).map(([day, evs]) =>
          evs.map(ev => (
            <div key={ev.id} className="event-list-item">
              <div className="event-date-box">
                <div className="event-date-day">{day}</div>
                <div className="event-date-month">{MONTHS[month].slice(0,3)}</div>
              </div>
              <div className="event-details">
                <div className="event-name">{ev.name}</div>
                <div className="event-committee">{ev.committeeName}</div>
                {registeredEvents.includes(ev.id) && <span style={{ fontSize: 10, color: "var(--green)" }}>✓ Registered</span>}
                {reminders.includes(ev.id) && !registeredEvents.includes(ev.id) && <span style={{ fontSize: 10, color: "var(--amber)" }}>🔔 Reminder set</span>}
              </div>
            </div>
          ))
        )}

        {Object.keys(eventsByDate).length === 0 && (
          <div className="empty"><p style={{ fontSize: 13 }}>No events this month</p></div>
        )}

        {upcomingEvents.length > 0 && (
          <>
            <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text3)", letterSpacing: 1.5, textTransform: "uppercase", margin: "20px 0 10px" }}>My Events & Reminders</div>
            {upcomingEvents.map(ev => (
              <div key={"my" + ev.id} className="event-list-item">
                <div className="event-date-box">
                  <div className="event-date-day">{new Date(ev.date).getDate()}</div>
                  <div className="event-date-month">{MONTHS[new Date(ev.date).getMonth()].slice(0,3)}</div>
                </div>
                <div className="event-details">
                  <div className="event-name">{ev.name}</div>
                  <div className="event-committee">{ev.committeeName}</div>
                  {registeredEvents.includes(ev.id) && <span style={{ fontSize: 10, color: "var(--green)" }}>✓ Registered</span>}
                  {reminders.includes(ev.id) && <span style={{ fontSize: 10, color: "var(--amber)", marginLeft: 6 }}>🔔 Reminder</span>}
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

// ============================================================
// SOCIAL PAGE
// ============================================================
function SocialPage({ ctx, following, toggleFollow }) {
  const { registeredEvents } = ctx;
  return (
    <div style={{ padding: "12px 16px" }}>
      <div style={{ fontSize: 18, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif", marginBottom: 4 }}>Connect</div>
      <div style={{ fontSize: 13, color: "var(--text2)", marginBottom: 16 }}>See who's attending events from your campus</div>
      {FAKE_STUDENTS.map(s => {
        const isFollowing = following.includes(s.id);
        const sharedEvents = ALL_EVENTS.filter(e => registeredEvents.includes(e.id) && s.interests.some(i => e.tag === i));
        return (
          <div key={s.id} className="card" style={{ marginBottom: 10, display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: "linear-gradient(135deg,#6A1B9A,#E040FB)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 700, color: "#fff", flexShrink: 0 }}>
              {getInitials(s.name)}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{s.name}</div>
              <div style={{ fontSize: 11, color: "var(--text3)" }}>{s.degree} · {s.branch} · Year {s.year}</div>
              <div style={{ fontSize: 11, color: "var(--purple-light)", marginTop: 2 }}>
                {s.interests.slice(0, 3).join(", ")}
              </div>
              {sharedEvents.length > 0 && (
                <div style={{ fontSize: 10, color: "var(--text3)", marginTop: 3 }}>
                  🎟 {sharedEvents[0].name} {sharedEvents.length > 1 ? `+${sharedEvents.length - 1} more` : ""}
                </div>
              )}
            </div>
            <button className={`follow-btn ${isFollowing ? "following" : ""}`} onClick={() => toggleFollow(s.id)}>
              {isFollowing ? "Following" : "+ Follow"}
            </button>
          </div>
        );
      })}
    </div>
  );
}

// ============================================================
// PROFILE SHEET
// ============================================================
function ProfileSheet({ ctx, onClose, onEdit, joinedCommittees, registeredEvents }) {
  const { profile, handleLogout, xp, earnedSet } = ctx;
  const joined = COMMITTEES.filter(c => joinedCommittees.includes(c.id));
  const regEvents = ALL_EVENTS.filter(e => registeredEvents.includes(e.id));
  const level = getLevel(xp);
  const nextLevel = getNextLevel(xp);
  const xpIntoLevel = xp - level.min;
  const xpNeeded = nextLevel ? nextLevel.min - level.min : 1;
  const xpPct = Math.min(100, Math.round((xpIntoLevel / xpNeeded) * 100));
  const stats = { events: registeredEvents.length, committees: joinedCommittees.length, reminders: ctx.reminders.length, following: ctx.following.length, subjects: ctx.subjects.length, xp };
  const allBadges = BADGE_DEFS.map(b => ({ ...b, earned: getEarnedBadges(stats).some(e => e.id === b.id) }));

  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div className="sheet" style={{ maxHeight: "92vh" }} onClick={e => e.stopPropagation()}>
        <div className="sheet-handle" />
        <div className="profile-header">
          <div style={{ position: "relative", display: "inline-block", marginBottom: 12 }}>
            <div className="profile-avatar">{getInitials(profile.name)}</div>
            <div className="level-badge-avatar" style={{ background: level.color }}>{level.emoji}</div>
          </div>
          <div className="profile-name">{profile.name}</div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "rgba(123,31,162,0.15)", border: "1px solid rgba(123,31,162,0.3)", borderRadius: 20, padding: "4px 12px", marginTop: 6 }}>
            <span style={{ fontSize: 13 }}>{level.emoji}</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: level.color }}>{level.title}</span>
            <span style={{ fontSize: 11, color: "var(--text3)" }}>Lv.{level.level}</span>
          </div>
          <div className="profile-detail" style={{ marginTop: 8 }}>{profile.degree} · {profile.branch}</div>
          <div className="profile-detail" style={{ marginTop: 2 }}>Year {profile.year} {profile.semester ? `· Sem ${profile.semester}` : ""}</div>
          {profile.collegeEmail && <div className="profile-detail" style={{ marginTop: 2, color: "var(--purple-light)", fontSize: 12 }}>{profile.collegeEmail}</div>}
          {profile.sapid && <div className="profile-detail" style={{ fontSize: 11, color: "var(--text3)", marginTop: 2 }}>SAP: {profile.sapid}</div>}
        </div>

        <div style={{ padding: "0 4px" }}>
          {/* XP BAR */}
          <div className="xp-bar-section">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text)" }}>
                <Icons.Star /> <span style={{ color: "var(--amber)", marginLeft: 4 }}>{xp} XP</span>
              </span>
              {nextLevel
                ? <span style={{ fontSize: 11, color: "var(--text3)" }}>{nextLevel.min - xp} XP to {nextLevel.emoji} {nextLevel.title}</span>
                : <span style={{ fontSize: 11, color: level.color }}>Max level reached! 👑</span>}
            </div>
            <div className="xp-track">
              <div className="xp-fill" style={{ width: `${xpPct}%`, background: level.color }} />
            </div>
          </div>

          <div className="stat-row">
            <div className="stat-box"><div className="stat-num">{joined.length}</div><div className="stat-label">Committees</div></div>
            <div className="stat-box"><div className="stat-num">{regEvents.length}</div><div className="stat-label">Events</div></div>
            <div className="stat-box"><div className="stat-num">{allBadges.filter(b => b.earned).length}</div><div className="stat-label">Badges</div></div>
          </div>

          {/* BADGES */}
          <div className="profile-section" style={{ padding: "0 0 14px" }}>
            <div className="profile-section-title">Badges</div>
            <div className="badges-grid">
              {allBadges.map(b => (
                <div key={b.id} className={`badge-item ${b.earned ? "earned" : "locked"}`} title={b.desc}>
                  <div className="badge-emoji">{b.earned ? b.emoji : "🔒"}</div>
                  <div className="badge-name">{b.name}</div>
                  <div className="badge-desc">{b.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* XP BREAKDOWN */}
          <div className="profile-section" style={{ padding: "0 0 14px" }}>
            <div className="profile-section-title">How to earn XP</div>
            {Object.entries(XP_REWARDS).map(([key, r]) => (
              <div key={key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid var(--border)" }}>
                <span style={{ fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}>
                  <span>{r.icon}</span><span style={{ color: "var(--text2)" }}>{r.label}</span>
                </span>
                <span style={{ fontSize: 12, fontWeight: 700, color: "var(--amber)" }}>+{r.xp} XP</span>
              </div>
            ))}
          </div>

          {profile.interests?.length > 0 && (
            <div className="profile-section" style={{ padding: "0 0 12px" }}>
              <div className="profile-section-title">Interests</div>
              <div className="chips-wrap">
                {profile.interests.map(i => <span key={i} className="chip selected" style={{ cursor: "default", fontSize: 12 }}>{i}</span>)}
              </div>
            </div>
          )}

          <div className="profile-section" style={{ padding: "0 0 12px" }}>
            <div className="profile-section-title">Joined Committees</div>
            {joined.length === 0 ? <div style={{ fontSize: 13, color: "var(--text3)" }}>No committees joined yet. Explore the Committees tab!</div> : joined.map(c => (
              <div key={c.id} className="profile-item">
                <div className="profile-item-name">{c.name}</div>
                <div className="profile-item-sub">{c.type === "committee" ? "Student Council" : "Student Chapter"} · {c.tags[0]}</div>
              </div>
            ))}
          </div>

          <div className="profile-section" style={{ padding: "0 0 16px" }}>
            <div className="profile-section-title">Registered Events</div>
            {regEvents.length === 0 ? <div style={{ fontSize: 13, color: "var(--text3)" }}>No events registered yet. Check the Feed!</div> : regEvents.map(e => (
              <div key={e.id} className="profile-item">
                <div className="profile-item-name">{e.name}</div>
                <div className="profile-item-sub">{e.committeeName} · {formatDate(e.date)}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: 8, paddingBottom: 8 }}>
            <button className="btn-secondary" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }} onClick={onEdit}>
              <Icons.Edit /> Edit Profile
            </button>
            <button className="btn-ghost" style={{ flex: 1, border: "1px solid rgba(255,77,77,0.3)", color: "var(--red)" }} onClick={handleLogout}>
              Log Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// EDIT PROFILE SHEET
// ============================================================
function EditProfileSheet({ ctx, onClose }) {
  const { profile, setProfile, save } = ctx;
  const [form, setForm] = useState({ ...profile });
  const [saved, setSaved] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = () => {
    const updated = { ...profile, ...form };
    setProfile(updated);
    save("upnext_profile", updated);
    if (updated.collegeEmail) localStorage.setItem(`upnext_prof_${updated.collegeEmail}`, JSON.stringify(updated));
    setSaved(true);
    setTimeout(() => { setSaved(false); onClose(); }, 1000);
  };

  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div className="sheet" style={{ maxHeight: "92vh" }} onClick={e => e.stopPropagation()}>
        <div className="sheet-handle" />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <span style={{ fontSize: 17, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif" }}>Edit Profile</span>
          <button className="btn-ghost" onClick={onClose}><Icons.X /></button>
        </div>

        <div className="edit-section">
          <div className="edit-section-title">Personal Info</div>
          <div className="form-group"><label className="form-label">Full Name</label><input className="form-input" value={form.name || ""} onChange={e => set("name", e.target.value)} /></div>
          <div className="form-group"><label className="form-label">SAP ID</label><input className="form-input" value={form.sapid || ""} onChange={e => set("sapid", e.target.value)} /></div>
          <div className="form-group">
            <label className="form-label">College Email</label>
            <input className="form-input" placeholder="yourname@nmims.in" value={form.collegeEmail || ""} onChange={e => set("collegeEmail", e.target.value)} />
            {form.collegeEmail && !form.collegeEmail.endsWith("@nmims.in") && <div style={{ fontSize: 11, color: "var(--red)", marginTop: 4 }}>Must end with @nmims.in</div>}
          </div>
        </div>

        <div className="edit-section">
          <div className="edit-section-title">Academic Details</div>
          <div className="form-group">
            <label className="form-label">Degree</label>
            <select className="form-input form-select" value={form.degree || ""} onChange={e => { set("degree", e.target.value); set("branch", ""); }}>
              {Object.keys(BRANCHES).map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          {form.degree && (
            <div className="form-group">
              <label className="form-label">Branch</label>
              <select className="form-input form-select" value={form.branch || ""} onChange={e => set("branch", e.target.value)}>
                {BRANCHES[form.degree]?.map(b => <option key={b}>{b}</option>)}
              </select>
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Year</label>
            <div style={{ display: "flex", gap: 6 }}>
              {["1","2","3","4","5"].map(y => (
                <button key={y} onClick={() => set("year", y)}
                  style={{ flex: 1, padding: "8px 0", borderRadius: 8, background: form.year === y ? "var(--purple)" : "var(--surface2)", color: form.year === y ? "#fff" : "var(--text2)", border: `1px solid ${form.year === y ? "var(--purple)" : "var(--border)"}`, fontWeight: 600, fontSize: 13 }}>
                  {y}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="edit-section">
          <div className="edit-section-title">Interests</div>
          <div className="chips-wrap">
            {INTERESTS.map(i => (
              <button key={i} className={`chip ${(form.interests || []).includes(i) ? "selected" : ""}`}
                onClick={() => {
                  const curr = form.interests || [];
                  set("interests", curr.includes(i) ? curr.filter(x => x !== i) : [...curr, i]);
                }}>{i}</button>
            ))}
          </div>
        </div>

        <button className="btn-primary" style={{ width: "100%", padding: 13, marginTop: 8, fontSize: 14, position: "relative", overflow: "hidden" }} onClick={handleSave}>
          {saved ? (
            <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
              <Icons.Check /> Saved successfully!
            </span>
          ) : "Save Changes"}
        </button>
      </div>
    </div>
  );
}

// ============================================================
// ATTENDANCE PAGE
// ============================================================
function AttendancePage({ ctx }) {
  const { subjects, saveSubjects } = ctx;
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newHours, setNewHours] = useState("");

  const withStats = subjects.map(s => {
    const totalClasses = s.hoursPerWeek * 15;
    const required = Math.ceil(totalClasses * 0.8);
    const attended = s.attended;
    const pct = totalClasses > 0 ? Math.round((attended / totalClasses) * 100) : 0;
    const canMiss = attended - required;
    const needToAttend = required - attended;
    const color = pct >= 85 ? "green" : pct >= 80 ? "yellow" : "red";
    return { ...s, totalClasses, required, pct, canMiss, needToAttend, color };
  });

  const safe = withStats.filter(s => s.color === "green").length;
  const warn = withStats.filter(s => s.color === "yellow").length;
  const danger = withStats.filter(s => s.color === "red").length;

  const addSubject = () => {
    const name = newName.trim();
    const h = parseFloat(newHours);
    if (!name || !h || h <= 0) return;
    const totalClasses = h * 15;
    const next = [...subjects, {
      id: Date.now().toString(),
      name,
      hoursPerWeek: h,
      attended: Math.round(totalClasses),
    }];
    saveSubjects(next);
    setNewName(""); setNewHours(""); setShowAdd(false);
  };

  const adjust = (id, delta) => {
    const next = subjects.map(s => {
      if (s.id !== id) return s;
      const total = s.hoursPerWeek * 15;
      const newVal = Math.min(total, Math.max(0, s.attended + delta));
      return { ...s, attended: newVal };
    });
    saveSubjects(next);
  };

  const remove = (id) => saveSubjects(subjects.filter(s => s.id !== id));

  return (
    <div className="attend-page">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700, fontFamily: "'Space Grotesk',sans-serif" }}>Attendance</div>
          <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 2 }}>80% mandatory · 15-week semester</div>
        </div>
        <button className="btn-primary" style={{ fontSize: 12, padding: "8px 14px", display: "flex", alignItems: "center", gap: 6 }}
          onClick={() => setShowAdd(v => !v)}>
          <Icons.Plus /> Add Subject
        </button>
      </div>

      {subjects.length > 0 && (
        <div className="attend-summary">
          <div className="attend-summary-box">
            <div className="attend-summary-num" style={{ color: "var(--green)" }}>{safe}</div>
            <div className="attend-summary-label">Safe</div>
          </div>
          <div className="attend-summary-box">
            <div className="attend-summary-num" style={{ color: "var(--amber)" }}>{warn}</div>
            <div className="attend-summary-label">Watch out</div>
          </div>
          <div className="attend-summary-box">
            <div className="attend-summary-num" style={{ color: "var(--red)" }}>{danger}</div>
            <div className="attend-summary-label">Danger</div>
          </div>
        </div>
      )}

      {showAdd && (
        <div className="add-subject-card">
          <div className="add-subject-title">New Subject</div>
          <div className="form-group" style={{ marginBottom: 10 }}>
            <label className="form-label">Subject Name</label>
            <input className="form-input" placeholder="e.g. Data Structures" value={newName}
              onChange={e => setNewName(e.target.value)} onKeyDown={e => e.key === "Enter" && addSubject()} />
          </div>
          <div className="form-group">
            <label className="form-label">Hours per Week</label>
            <input className="form-input" type="number" placeholder="e.g. 4" min="1" max="20" value={newHours}
              onChange={e => setNewHours(e.target.value)} onKeyDown={e => e.key === "Enter" && addSubject()} />
            {newHours && parseFloat(newHours) > 0 && (
              <div className="hours-hint">
                Total: <strong>{Math.round(parseFloat(newHours) * 15)}</strong> classes · Required (80%): <strong>{Math.ceil(parseFloat(newHours) * 15 * 0.8)}</strong> classes
              </div>
            )}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
            <button className="btn-primary" style={{ flex: 1, fontSize: 13, padding: "10px" }} onClick={addSubject}>Add Subject</button>
            <button className="btn-secondary" style={{ fontSize: 13, padding: "10px 16px" }}
              onClick={() => { setShowAdd(false); setNewName(""); setNewHours(""); }}>Cancel</button>
          </div>
        </div>
      )}

      {subjects.length === 0 && !showAdd && (
        <div className="attend-empty">
          <div className="attend-empty-icon">📋</div>
          <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8, fontFamily: "'Space Grotesk',sans-serif" }}>No subjects added yet</div>
          <div className="attend-empty-text">Add your subjects and weekly hours. We'll calculate your 80% mandatory threshold and track it for you.</div>
          <button className="btn-primary" style={{ marginTop: 16, fontSize: 13, padding: "10px 20px", display: "inline-flex", alignItems: "center", gap: 6 }}
            onClick={() => setShowAdd(true)}>
            <Icons.Plus /> Add Your First Subject
          </button>
        </div>
      )}

      {withStats.map(s => (
        <SubjectCard key={s.id} subject={s} onAdd={() => adjust(s.id, +1)} onMinus={() => adjust(s.id, -1)} onRemove={() => remove(s.id)} />
      ))}
    </div>
  );
}

function SubjectCard({ subject: s, onAdd, onMinus, onRemove }) {
  return (
    <div className={`attend-card ${s.color}`}>
      <div className="attend-card-top">
        <div style={{ flex: 1 }}>
          <div className="attend-subject-name">{s.name}</div>
          <div className="attend-subject-meta">{s.hoursPerWeek} hrs/wk · {s.totalClasses} total · {s.required} required</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div className={`attend-pct-badge ${s.color}`}>{s.pct}%</div>
          <button className="attend-delete-btn" onClick={onRemove} title="Remove subject">
            <Icons.Trash />
          </button>
        </div>
      </div>

      <div className="attend-bar-wrap">
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "var(--text3)", marginBottom: 4 }}>
          <span>0%</span>
          <span style={{ color: "rgba(255,255,255,0.25)", fontWeight: 600 }}>│ 80% min │</span>
          <span>100%</span>
        </div>
        <div className="attend-bar-track">
          <div className={`attend-bar-fill ${s.color}`} style={{ width: `${Math.min(100, s.pct)}%` }} />
          <div className="attend-bar-threshold" style={{ left: "80%" }} />
        </div>
      </div>

      <div className="attend-stats-row">
        <div className="attend-stat">Attended <span>{s.attended}</span></div>
        <div className="attend-stat">Missed <span>{s.totalClasses - s.attended}</span></div>
        <div className="attend-stat">Total <span>{s.totalClasses}</span></div>
      </div>

      <div style={{ marginBottom: 14 }}>
        {s.canMiss > 0
          ? <span className="attend-can-miss">✓ Can miss {s.canMiss} more class{s.canMiss !== 1 ? "es" : ""}</span>
          : s.color === "red"
          ? <span className="attend-danger">⚠ Need {Math.abs(s.needToAttend)} more to reach 80%</span>
          : null}
      </div>

      <div className="attend-controls">
        <button className="attend-ctrl-btn minus" onClick={onMinus} disabled={s.attended <= 0}>
          <Icons.Minus />
        </button>
        <div className="attend-classes-count">
          <div className="attend-classes-big">{s.attended}</div>
          <div className="attend-classes-sub">attended</div>
        </div>
        <button className="attend-ctrl-btn plus" onClick={onAdd} disabled={s.attended >= s.totalClasses}>
          <Icons.Plus />
        </button>
      </div>
    </div>
  );
}
