// ===== Jarvis — Ayush Kaneria Predefined Portfolio Assistant =====
(function (root) {
  'use strict';

  const PORTFOLIO = {
    name: 'Ayush Kaneria',
    location: 'India',
    university: 'SRM University Sonepat',
    degree: 'B.Tech Computer Science and Engineering (started 2026)',
    specialization: 'Data Science & Artificial Intelligence',
    role: 'Developer at Webytes (2026 – Present)',
    webytesHighlights: [
      'Building responsive full-stack web interfaces, design systems, and interactive UI flows',
      'Collaborating with student developers on real-world web engineering and product builds',
      'Turning ideas from an empty screen into thoughtful, production-ready applications'
    ],
    email: 'ayushkaneria2458@gmail.com',
    githubUrl: 'https://github.com/ayushkaneria2458-hub',
    linkedinUrl: 'https://www.linkedin.com/in/ayush-kaneria-02a4403a2/',
    instagramHandle: '@_ayush_kaneria',
    instagramUrl: 'https://www.instagram.com/_ayush_kaneria/',
    xHandle: '@AyushKaneria22',
    xUrl: 'https://x.com/AyushKaneria22',
    projects: {
      skylane: {
        name: 'Skylane',
        status: 'Published',
        focus: 'Frontend Architecture & Booking Flow',
        summary: 'Flight reservation web experience built around clear origin-to-destination search, fare selection, and direct itinerary flow.',
        tags: ['HTML5', 'CSS3', 'JavaScript', 'Responsive UI'],
        liveUrl: 'https://ayushkaneria2458-hub.github.io/Skylane/',
        githubUrl: 'https://github.com/ayushkaneria2458-hub/Skylane'
      },
      paris: {
        name: 'Paris Voyage',
        status: 'Published',
        focus: 'Visual Pacing & Typography',
        summary: 'Single-page scrolling travel website exploring editorial storytelling, expressive typography, and smooth responsive pacing.',
        tags: ['HTML5', 'CSS3', 'Scroll UI', 'Vercel'],
        liveUrl: 'https://paris-voyage.vercel.app/',
        githubUrl: 'https://github.com/ayushkaneria2458-hub/PARIS-VOYAGE-WEBSITE'
      },
      srmgo: {
        name: 'SRM GO',
        status: 'Planned vision',
        focus: 'Product Concept & UI Systems',
        summary: 'Campus transportation concept designed to solve crowded bus-stop confusion with live tracking, stop info, and helpline access.',
        tags: ['Product Design', 'Transit UI', 'GitHub'],
        liveUrl: null,
        githubUrl: 'https://github.com/ayushkaneria2458-hub/SRM-GO'
      }
    },
    skills: {
      languages: ['TypeScript', 'JavaScript', 'Python', 'Java'],
      frontend: ['React', 'Next.js', 'HTML5', 'CSS3', 'Tailwind CSS', 'GSAP', 'Vite'],
      backend: ['Node.js', 'Express', 'FastAPI', 'REST APIs', 'JWT / Auth'],
      ai: ['PyTorch', 'TensorFlow', 'Pandas', 'Scikit-learn', 'Jupyter'],
      tools: ['PostgreSQL', 'MongoDB', 'Docker', 'Git', 'GitHub', 'Figma', 'Linux']
    },
    piano: {
      years: 6,
      range: 'C4–F5 (18 keys)',
      whiteKeys: "A S D F G H J K L ; '",
      blackKeys: 'W E T Y U O P'
    },
    games: {
      orbit: {
        name: 'Orbit Dodge',
        badge: 'Featured',
        hint: 'Move the knife with Mouse or WASD / Arrows · Slice mangoes, dodge bombs.'
      },
      snake: {
        name: 'Apple and Snake',
        badge: 'Classic',
        hint: 'Steer with Arrow keys or WASD · Eat apples to grow.'
      },
      flappy: {
        name: 'Flappy Bird',
        badge: 'Classic',
        hint: 'Click or press Space / Up arrow to flap through the green pipes.'
      },
      blitz: {
        name: 'Target Blitz',
        badge: 'Aim · 30s',
        hint: 'Click targets fast before 30s runs out · Center bullseyes score double.'
      },
      echo: {
        name: 'Echo Sequence',
        badge: 'Piano Memory',
        hint: 'Listen to the piano notes (C4, E4, G4, B4) and repeat the sequence.'
      }
    }
  };

  // Predefined quick questions visitors can tap anytime
  const PREDEFINED_QUESTIONS = [
    { id: 'about', label: 'Where does Ayush study?' },
    { id: 'webytes', label: 'Tell me about Webytes' },
    { id: 'projects', label: 'Show featured projects' },
    { id: 'skills', label: 'What is his tech stack?' },
    { id: 'playground', label: 'Games & Piano' },
    { id: 'contact', label: 'Contact & Email' }
  ];

  const SKILL_INDEX = (() => {
    const map = {};
    const categoryNames = {
      languages: 'Languages',
      frontend: 'Frontend',
      backend: 'Backend & APIs',
      ai: 'AI & Data Science',
      tools: 'Database & Tools'
    };
    const aliases = {
      'typescript': ['typescript', 'ts'],
      'javascript': ['javascript', 'js'],
      'python': ['python'],
      'java': ['java'],
      'react': ['react', 'reactjs', 'react js'],
      'next.js': ['next.js', 'nextjs', 'next js'],
      'html5': ['html', 'html5'],
      'css3': ['css', 'css3'],
      'tailwind css': ['tailwind', 'tailwindcss', 'tailwind css'],
      'gsap': ['gsap', 'greensock'],
      'vite': ['vite'],
      'node.js': ['node', 'nodejs', 'node.js', 'node js'],
      'express': ['express', 'expressjs', 'express js'],
      'fastapi': ['fastapi', 'fast api'],
      'rest apis': ['rest', 'rest api', 'rest apis', 'restful'],
      'jwt / auth': ['jwt', 'auth', 'authentication'],
      'pytorch': ['pytorch'],
      'tensorflow': ['tensorflow'],
      'pandas': ['pandas'],
      'scikit-learn': ['scikit-learn', 'sklearn', 'scikit learn'],
      'jupyter': ['jupyter', 'jupyter notebook'],
      'postgresql': ['postgresql', 'postgres'],
      'mongodb': ['mongodb', 'mongo'],
      'docker': ['docker'],
      'git': ['git'],
      'github': ['github'],
      'figma': ['figma'],
      'linux': ['linux']
    };
    Object.entries(PORTFOLIO.skills).forEach(([catKey, items]) => {
      items.forEach((label) => {
        const key = label.toLowerCase();
        (aliases[key] || [key]).forEach((t) => {
          map[t] = { label, category: categoryNames[catKey] };
        });
      });
    });
    return map;
  })();

  const UNLISTED_TECH = [
    'c++', 'cpp', 'c#', 'csharp', 'rust', 'go', 'golang', 'ruby', 'rails', 'php', 'laravel',
    'swift', 'kotlin', 'flutter', 'dart', 'angular', 'vue', 'vuejs', 'svelte', 'aws', 'azure',
    'gcp', 'kubernetes', 'k8s', 'mysql', 'redis', 'graphql', 'solidity', 'django', 'flask', 'spring'
  ];

  const TYPO_MAP = {
    aiyush: 'ayush',
    aayush: 'ayush',
    kaneriya: 'kaneria',
    portolio: 'portfolio',
    potfolio: 'portfolio',
    webyte: 'webytes',
    skylan: 'skylane',
    pyhton: 'python',
    phyton: 'python',
    javascrpt: 'javascript',
    typescrpt: 'typescript',
    pinao: 'piano',
    univercity: 'university',
    univeristy: 'university',
    projct: 'project',
    projcts: 'projects',
    contct: 'contact',
    githb: 'github',
    linkdin: 'linkedin'
  };

  function normalizeQuery(raw) {
    let s = String(raw || '').toLowerCase().trim();
    s = s.replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
    s = s
      .replace(/\bwhat's\b/g, 'what is')
      .replace(/\bwho's\b/g, 'who is')
      .replace(/\bwhere's\b/g, 'where is')
      .replace(/\bhe's\b/g, 'he is')
      .replace(/\bi'm\b/g, 'i am')
      .replace(/\bdoesn't\b/g, 'does not');
    Object.entries(TYPO_MAP).forEach(([bad, good]) => {
      s = s.replace(new RegExp(`\\b${bad}\\b`, 'g'), good);
    });
    return s.replace(/\s+/g, ' ').trim();
  }

  function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function hasWord(q, term) {
    const escaped = escapeRegExp(term.toLowerCase());
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`).test(q);
  }

  function hasAnyWord(q, terms) {
    return terms.some((t) => hasWord(q, t));
  }

  function formatProjectReply(projKey, q) {
    const p = PORTFOLIO.projects[projKey];
    const asksTech = hasAnyWord(q, ['tech', 'stack', 'framework', 'frameworks', 'language', 'languages', 'tools', 'built with', 'used']);
    const asksLink = hasAnyWord(q, ['link', 'url', 'website', 'live', 'demo', 'github', 'repo', 'repository', 'source']);

    const actions = [];
    if (p.liveUrl) actions.push({ label: 'Live Site ↗', href: p.liveUrl });
    if (p.githubUrl) actions.push({ label: 'GitHub ↗', href: p.githubUrl });
    actions.push({ label: 'All Projects', cmd: 'open-projects' });
    actions.push({ label: 'Go to main menu', cmd: 'show-menu' });

    if (asksTech) {
      return {
        reply: `**${p.name}** (${p.status}) was built with:\n• **Stack:** ${p.tags.join(', ')}\n• **Focus:** ${p.focus}`,
        actions,
        topic: projKey
      };
    }
    if (asksLink) {
      const lines = [`Verified links for **${p.name}** (${p.status}):`];
      if (p.liveUrl) lines.push(`• **Live Site:** ${p.liveUrl}`);
      else lines.push('• **Live Site:** Planned vision concept (GitHub repo linked below)');
      lines.push(`• **GitHub Repo:** ${p.githubUrl}`);
      return { reply: lines.join('\n'), actions, topic: projKey };
    }
    return {
      reply: `**${p.name}** (${p.status}) — ${p.summary}\n\n**Focus:** ${p.focus}\n**Stack:** ${p.tags.join(', ')}`,
      actions,
      topic: projKey
    };
  }

  function getPredefinedById(id) {
    if (id === 'about') {
      return {
        reply: `**${PORTFOLIO.name}** is a Computer Science & Engineering student based in **${PORTFOLIO.location}** at **${PORTFOLIO.university}** (started 2026), specializing in **${PORTFOLIO.specialization}**.\n\nHe is also a **${PORTFOLIO.role}**, building responsive full-stack web interfaces and interactive UI flows.`,
        actions: [
          { label: 'View Timeline & Milestones', cmd: 'jump-about' },
          { label: 'Tell me about Webytes', askId: 'webytes' },
          { label: 'See Tech Stack', askId: 'skills' },
          { label: 'Go to main menu', cmd: 'show-menu' }
        ],
        topic: 'about'
      };
    }
    if (id === 'webytes') {
      return {
        reply: `**${PORTFOLIO.role}**\n• ${PORTFOLIO.webytesHighlights.join('\n• ')}`,
        actions: [
          { label: 'View Timeline', cmd: 'jump-about' },
          { label: 'Show Projects', askId: 'projects' },
          { label: 'Go to main menu', cmd: 'show-menu' }
        ],
        topic: 'about'
      };
    }
    if (id === 'projects') {
      return {
        reply: 'Ayush has **3 featured projects** in the **Projects Window** (`P` in the dock):\n1. **Skylane** (Published) — Flight booking web app\n2. **Paris Voyage** (Published) — Editorial scrolling travel site\n3. **SRM GO** (Planned vision) — Campus bus & transit tracking concept',
        actions: [
          { label: 'Open Projects Window', cmd: 'open-projects' },
          { label: 'Skylane Details', askId: 'skylane' },
          { label: 'Paris Voyage Details', askId: 'paris' },
          { label: 'SRM GO Details', askId: 'srmgo' },
          { label: 'Go to main menu', cmd: 'show-menu' }
        ],
        topic: 'projects'
      };
    }
    if (id === 'skylane' || id === 'paris' || id === 'srmgo') {
      return formatProjectReply(id, '');
    }
    if (id === 'skills') {
      return {
        reply: `Here is **Ayush's Tech Stack (\`INSTALLED_SKILLS.EXE\`)**:\n• **Languages:** ${PORTFOLIO.skills.languages.join(', ')}\n• **Frontend:** ${PORTFOLIO.skills.frontend.join(', ')}\n• **Backend & APIs:** ${PORTFOLIO.skills.backend.join(', ')}\n• **AI & Data Science:** ${PORTFOLIO.skills.ai.join(', ')}\n• **Database & Tools:** ${PORTFOLIO.skills.tools.join(', ')}`,
        actions: [
          { label: 'Jump to Tech Stack', cmd: 'jump-skills' },
          { label: 'Show Projects', askId: 'projects' },
          { label: 'Go to main menu', cmd: 'show-menu' }
        ],
        topic: 'skills'
      };
    }
    if (id === 'playground') {
      return {
        reply: `This portfolio includes two interactive labs:\n• **Beyond the Code (Music):** ${PORTFOLIO.piano.years} years of piano/synthesizer study, featuring an **${PORTFOLIO.piano.range} Acoustic Grand Piano** + ambient **Listen Track** player.\n• **60+ FPS Arcade Hub (\`VI\` dock icon):** Play **Orbit Dodge**, **Apple and Snake**, **Flappy Bird**, **Target Blitz**, and **Echo Sequence** in full screen!`,
        actions: [
          { label: 'Launch Arcade Games', cmd: 'open-games' },
          { label: 'Go to Piano', cmd: 'jump-music' },
          { label: 'Go to main menu', cmd: 'show-menu' }
        ],
        topic: 'games'
      };
    }
    if (id === 'contact') {
      return {
        reply: `You can reach **${PORTFOLIO.name}** directly:\n• **Email:** \`${PORTFOLIO.email}\`\n• **GitHub:** github.com/ayushkaneria2458-hub\n• **LinkedIn:** linkedin.com/in/ayush-kaneria-02a4403a2/\n• **Instagram:** ${PORTFOLIO.instagramHandle} · **X:** ${PORTFOLIO.xHandle}`,
        actions: [
          { label: 'Copy Email', cmd: 'copy-email' },
          { label: 'GitHub ↗', href: PORTFOLIO.githubUrl },
          { label: 'LinkedIn ↗', href: PORTFOLIO.linkedinUrl },
          { label: 'Go to main menu', cmd: 'show-menu' }
        ],
        topic: 'contact'
      };
    }
    return null;
  }

  function resolvePortfolioQuery(rawText, context = {}) {
    const q = normalizeQuery(rawText);
    if (!q) {
      return {
        reply: 'Pick one of the predefined questions below to explore Ayush\'s portfolio!',
        actions: [{ label: 'Show Main Menu', cmd: 'show-menu' }]
      };
    }

    // 1. Follow-up on previous portfolio topic
    if (context && context.lastTopic && /^(?:tell me more|more details|more info|what stack|tech stack|what tech|(?:github|live|demo|website|repo)?\s*links?|github|repo|how to play|controls|open it)\??$/.test(q)) {
      const lt = context.lastTopic;
      if (PORTFOLIO.projects[lt]) return formatProjectReply(lt, q + ' details');
      if (PORTFOLIO.games[lt]) {
        const g = PORTFOLIO.games[lt];
        return {
          reply: `**${g.name}** (${g.badge}) — ${g.hint}`,
          actions: [{ label: 'Launch Arcade Games', cmd: 'open-games' }, { label: 'Main Menu', cmd: 'show-menu' }],
          topic: lt
        };
      }
    }

    // 2. Specific Projects (beats generic tech words!)
    if (hasWord(q, 'skylane') || hasAnyWord(q, ['flight booking', 'airline', 'flight reservation'])) {
      return formatProjectReply('skylane', q);
    }
    if (hasAnyWord(q, ['paris voyage', 'paris-voyage']) || (hasWord(q, 'paris') && hasAnyWord(q, ['project', 'travel', 'website', 'ayush', 'vercel']))) {
      return formatProjectReply('paris', q);
    }
    if (hasAnyWord(q, ['srm go', 'srm-go']) || hasAnyWord(q, ['campus bus', 'bus stop', 'transit'])) {
      return formatProjectReply('srmgo', q);
    }

    // 3. Specific Arcade Games
    if (hasAnyWord(q, ['orbit dodge', 'orbit']) && hasAnyWord(q, ['orbit dodge', 'game', 'play', 'controls', 'mango', 'bomb', 'knife', 'arcade'])) {
      const g = PORTFOLIO.games.orbit;
      return { reply: `**${g.name}** (${g.badge}) — ${g.hint}`, actions: [{ label: 'Launch Arcade Games', cmd: 'open-games' }], topic: 'orbit' };
    }
    if (hasAnyWord(q, ['apple and snake', 'snake game']) || (hasWord(q, 'snake') && hasAnyWord(q, ['game', 'play', 'controls', 'arcade']))) {
      const g = PORTFOLIO.games.snake;
      return { reply: `**${g.name}** (${g.badge}) — ${g.hint}`, actions: [{ label: 'Launch Arcade Games', cmd: 'open-games' }], topic: 'snake' };
    }
    if (hasAnyWord(q, ['flappy bird', 'flappy'])) {
      const g = PORTFOLIO.games.flappy;
      return { reply: `**${g.name}** (${g.badge}) — ${g.hint}`, actions: [{ label: 'Launch Arcade Games', cmd: 'open-games' }], topic: 'flappy' };
    }
    if (hasAnyWord(q, ['target blitz', 'blitz'])) {
      const g = PORTFOLIO.games.blitz;
      return { reply: `**${g.name}** (${g.badge}) — ${g.hint}`, actions: [{ label: 'Launch Arcade Games', cmd: 'open-games' }], topic: 'blitz' };
    }
    if (hasAnyWord(q, ['echo sequence', 'piano memory'])) {
      const g = PORTFOLIO.games.echo;
      return { reply: `**${g.name}** (${g.badge}) — ${g.hint}`, actions: [{ label: 'Launch Arcade Games', cmd: 'open-games' }], topic: 'echo' };
    }

    // 4. Specific Skill Verification ("does ayush know X")
    const asksSkillCheck = /\b(does|do|is|can|has)\s+(?:ayush|he|you)\b/.test(q) || Object.keys(SKILL_INDEX).some((sk) => hasWord(q, sk));
    if (asksSkillCheck) {
      for (const [term, info] of Object.entries(SKILL_INDEX)) {
        if (hasWord(q, term)) {
          return {
            reply: `Yes — **${info.label}** is in Ayush's **${info.category}** toolkit (\`INSTALLED_SKILLS.EXE\`).`,
            actions: [{ label: 'Jump to Tech Stack', cmd: 'jump-skills' }, { label: 'Main Menu', cmd: 'show-menu' }],
            topic: 'skills'
          };
        }
      }
      for (const ut of UNLISTED_TECH) {
        if (hasWord(q, ut)) {
          return {
            reply: `**${ut.toUpperCase()}** is not listed in Ayush's \`INSTALLED_SKILLS.EXE\` stack on this portfolio.\n\nHis listed stack includes **TypeScript, JavaScript, Python, Java, React, Next.js, Node.js, Express, FastAPI, PyTorch, TensorFlow, PostgreSQL, MongoDB, Docker, Git, Figma, Linux**.`,
            actions: [{ label: 'Jump to Tech Stack', cmd: 'jump-skills' }, { label: 'Main Menu', cmd: 'show-menu' }],
            topic: 'skills'
          };
        }
      }
    }

    // 5. Webytes / SRM University / Education / Bio
    if (hasWord(q, 'webytes') || hasAnyWord(q, ['internship', 'work experience', 'job', 'working'])) {
      return getPredefinedById('webytes');
    }
    if (hasAnyWord(q, ['srm', 'sonepat', 'university', 'college', 'degree', 'btech', 'b.tech', 'study', 'studying', 'education', 'specialization', 'data science', 'artificial intelligence', 'timeline', 'milestones', 'location', 'who is ayush', 'who is he', 'about ayush', 'tell me about ayush', 'who built this', 'who made this']) ||
      (hasAnyWord(q, ['ayush', 'kaneria']) && hasAnyWord(q, ['who', 'about', 'bio', 'india']))) {
      return getPredefinedById('about');
    }

    // 6. All Projects
    if (hasAnyWord(q, ['project', 'projects', 'work', 'built', 'apps', 'case'])) {
      return getPredefinedById('projects');
    }

    // 7. Tech Stack / Skills Overview
    if (hasAnyWord(q, ['skill', 'skills', 'tech', 'stack', 'language', 'languages', 'framework', 'frameworks', 'frontend', 'backend', 'ai', 'database', 'tools', 'installed_skills'])) {
      return getPredefinedById('skills');
    }

    // 8. Piano & Music
    if (hasAnyWord(q, ['piano', 'synthesizer', 'synth', 'music', 'lofi', 'sound', 'track', 'beyond the code', 'keys', 'c4', 'f5'])) {
      return {
        reply: `**Beyond the Code (Music):** Ayush has **${PORTFOLIO.piano.years} years** of formal study in piano and synthesizer.\n• **Interactive Piano:** ${PORTFOLIO.piano.range} Acoustic Grand Piano + ambient **Listen Track** player\n• **White keys:** \`${PORTFOLIO.piano.whiteKeys}\`\n• **Black keys:** \`${PORTFOLIO.piano.blackKeys}\``,
        actions: [{ label: 'Go to Piano', cmd: 'jump-music' }, { label: 'Arcade Games', askId: 'playground' }],
        topic: 'piano'
      };
    }

    // 9. Arcade Games Overview
    if (hasAnyWord(q, ['game', 'games', 'arcade', 'play', 'minigames'])) {
      return getPredefinedById('playground');
    }

    // 10. Contact / Email / Socials
    if (hasAnyWord(q, ['email', 'gmail', 'mail'])) {
      return {
        reply: `Ayush Kaneria's email is \`${PORTFOLIO.email}\`.`,
        actions: [{ label: 'Copy Email', cmd: 'copy-email' }, { label: 'All Contact Links', askId: 'contact' }],
        topic: 'contact'
      };
    }
    if (hasAnyWord(q, ['contact', 'hire', 'collaborate', 'reach', 'social', 'linkedin', 'instagram', 'twitter', 'connect', 'resume', 'cv', 'github'])) {
      return getPredefinedById('contact');
    }

    // 11. Pure Greetings / Thanks
    if (/^(hi+|hello+|hey+|hii+|yo|hola|namaste|good morning|good afternoon|good evening)[!.?\s]*$/.test(q)) {
      return {
        reply: 'Hey! Great to meet you. Choose one of the predefined topics below to explore Ayush\'s portfolio!',
        actions: [
          { label: 'Show Main Menu', cmd: 'show-menu' },
          ...PREDEFINED_QUESTIONS.slice(0, 4).map((p) => ({ label: p.label, askId: p.id }))
        ]
      };
    }
    if (/^(thank you|thanks|thx|ty|nice|cool|awesome|great)[!.?\s]*$/.test(q)) {
      return {
        reply: 'You\'re welcome! Feel free to pick another predefined topic below.',
        actions: [{ label: 'Show Main Menu', cmd: 'show-menu' }]
      };
    }

    // 12. Strict Fallback — keep strictly to predefined portfolio questions (no guessing!)
    return {
      reply: 'I\'m tuned specifically for **Ayush Kaneria\'s portfolio**! Tap any predefined question below or open the menu to explore:',
      actions: [
        { label: 'Show Main Menu', cmd: 'show-menu' },
        ...PREDEFINED_QUESTIONS.map((p) => ({ label: p.label, askId: p.id }))
      ]
    };
  }

  const JarvisBrain = {
    PORTFOLIO,
    PREDEFINED_QUESTIONS,
    normalizeQuery,
    hasWord,
    getPredefinedById,
    resolvePortfolioQuery
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = JarvisBrain;
  }
  if (typeof root !== 'undefined') {
    root.JarvisBrain = JarvisBrain;
  }

  if (typeof document === 'undefined') return;

  document.addEventListener('DOMContentLoaded', () => {
    const launcher = document.getElementById('akChatLauncher');
    const widget = document.getElementById('akChatWidget');
    const closeBtn = document.getElementById('akChatCloseBtn');
    const resetBtn = document.getElementById('akChatResetBtn');
    const messagesEl = document.getElementById('akChatMessages');
    const popupEl = document.getElementById('akChatPopup');
    const popupBtn = document.getElementById('akChatPopupBtn');
    const popupTextEl = document.getElementById('akChatPopupText');
    const popupCloseBtn = document.getElementById('akChatPopupClose');

    if (!launcher || !widget || !messagesEl) return;

    let isOpen = false;
    let hasBootedGreeting = false;
    let replyTimer = null;
    let popupDismissed = false;
    let popupCycleTimer = null;
    const chatContext = { lastTopic: null };

    function formatTime() {
      return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    }

    function scrollToBottom() {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function formatRichText(text) {
      return escapeHtml(text)
        .replace(/`([^`]+)`/g, '<code class="ak-inline-code">$1</code>')
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\n/g, '<br>');
    }

    const MENU_OPTIONS = [
      {
        id: 'about',
        label: 'About & Education (SRM / Webytes)',
        icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/></svg>'
      },
      {
        id: 'skills',
        label: 'Tech Stack & AI Skills',
        icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>'
      },
      {
        id: 'projects',
        label: 'Featured Projects (Skylane, Paris Voyage)',
        icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>'
      },
      {
        id: 'playground',
        label: 'Arcade Games & Acoustic Piano',
        icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>'
      },
      {
        id: 'contact',
        label: 'Contact & Social Links',
        icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>'
      }
    ];

    function appendUserMessage(text) {
      const group = document.createElement('div');
      group.className = 'ak-msg-group is-user';
      group.innerHTML = `
        <div class="ak-msg-col">
          <div class="ak-bubble">${escapeHtml(text)}</div>
          <span class="ak-msg-time">You · ${formatTime()}</span>
        </div>
      `;
      messagesEl.appendChild(group);
      scrollToBottom();
    }

    function createActionChip(act) {
      if (act.href) {
        const a = document.createElement('a');
        a.className = 'ak-action-chip';
        a.href = act.href;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = act.label;
        return a;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ak-action-chip';
      btn.textContent = act.label;
      btn.addEventListener('click', () => {
        if (act.askId) {
          appendUserMessage(act.label);
          const matched = getPredefinedById(act.askId);
          if (matched) {
            if (matched.topic) chatContext.lastTopic = matched.topic;
            deliverBotReply(matched.reply, matched.actions);
          }
          return;
        }
        if (act.cmd === 'open-projects') {
          closeChat();
          document.getElementById('dockProjectBtn')?.click();
        } else if (act.cmd === 'open-games') {
          closeChat();
          document.getElementById('dockGamesBtn')?.click();
        } else if (act.cmd === 'jump-about') {
          closeChat();
          document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
        } else if (act.cmd === 'jump-skills') {
          closeChat();
          document.getElementById('skills')?.scrollIntoView({ behavior: 'smooth' });
        } else if (act.cmd === 'jump-music') {
          closeChat();
          document.getElementById('music')?.scrollIntoView({ behavior: 'smooth' });
        } else if (act.cmd === 'copy-email') {
          if (navigator.clipboard) {
            navigator.clipboard.writeText(PORTFOLIO.email).catch(() => { });
          }
          btn.textContent = 'Copied!';
          setTimeout(() => { btn.textContent = act.label; }, 1800);
        } else if (act.cmd === 'show-menu') {
          appendQuickMenu();
        }
      });
      return btn;
    }

    function appendBotMessage(text, actions = []) {
      const group = document.createElement('div');
      group.className = 'ak-msg-group';
      group.innerHTML = `
        <span class="ak-msg-avatar" aria-hidden="true"><img src="./assets/favicon.png?v=8" alt="" class="ak-msg-avatar-img"></span>
        <div class="ak-msg-col">
          <div class="ak-bubble">${formatRichText(text)}</div>
        </div>
      `;
      const col = group.querySelector('.ak-msg-col');
      if (actions.length > 0 && col) {
        const row = document.createElement('div');
        row.className = 'ak-action-row';
        actions.forEach((act) => row.appendChild(createActionChip(act)));
        col.appendChild(row);
      }
      if (col) {
        const tm = document.createElement('span');
        tm.className = 'ak-msg-time';
        tm.textContent = `Jarvis · ${formatTime()}`;
        col.appendChild(tm);
      }
      messagesEl.appendChild(group);
      scrollToBottom();
    }

    function appendQuickMenu() {
      const group = document.createElement('div');
      group.className = 'ak-msg-group';

      const avatar = document.createElement('span');
      avatar.className = 'ak-msg-avatar';
      avatar.setAttribute('aria-hidden', 'true');
      avatar.innerHTML = '<img src="./assets/favicon.png?v=8" alt="" class="ak-msg-avatar-img">';

      const col = document.createElement('div');
      col.className = 'ak-msg-col';

      const card = document.createElement('div');
      card.className = 'ak-menu-card';

      const head = document.createElement('div');
      head.className = 'ak-menu-header';
      head.textContent = 'How can I help you explore?';
      card.appendChild(head);

      MENU_OPTIONS.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ak-menu-row';
        btn.innerHTML = `<span class="ak-menu-icon">${opt.icon}</span><span>${opt.label}</span><span class="ak-menu-chevron" aria-hidden="true">›</span>`;
        btn.addEventListener('click', () => handleOptionSelect(opt));
        card.appendChild(btn);
      });

      const tm = document.createElement('span');
      tm.className = 'ak-msg-time';
      tm.textContent = `Jarvis · ${formatTime()}`;

      col.appendChild(card);
      col.appendChild(tm);
      group.appendChild(avatar);
      group.appendChild(col);
      messagesEl.appendChild(group);
      scrollToBottom();
    }

    function showTyping() {
      const group = document.createElement('div');
      group.className = 'ak-msg-group ak-typing-group';
      group.innerHTML = `
        <span class="ak-msg-avatar" aria-hidden="true"><img src="./assets/favicon.png?v=8" alt="" class="ak-msg-avatar-img"></span>
        <div class="ak-msg-col">
          <div class="ak-bubble"><div class="ak-typing-dots"><span></span><span></span><span></span></div></div>
        </div>
      `;
      messagesEl.appendChild(group);
      scrollToBottom();
      return group;
    }

    function deliverBotReply(text, actions = []) {
      if (replyTimer) clearTimeout(replyTimer);
      const normalizedActions = Array.isArray(actions) ? actions.slice() : [];
      const hasMainMenu = normalizedActions.some((act) => act && act.cmd === 'show-menu');
      if (!hasMainMenu) {
        normalizedActions.push({ label: 'Go to main menu', cmd: 'show-menu' });
      }
      const typingNode = showTyping();
      replyTimer = setTimeout(() => {
        typingNode.remove();
        appendBotMessage(text, normalizedActions);
      }, 280);
    }

    function handleOptionSelect(opt) {
      appendUserMessage(opt.label);
      const matched = getPredefinedById(opt.id);
      if (matched) {
        if (matched.topic) chatContext.lastTopic = matched.topic;
        deliverBotReply(matched.reply, matched.actions);
      }
    }

    function seedWelcome() {
      messagesEl.innerHTML = '';
      chatContext.lastTopic = null;
      appendBotMessage(
        "Hi there! Welcome to **Ayush Kaneria's portfolio**. Pick a topic from the menu or tap any predefined question below:",
        PREDEFINED_QUESTIONS.slice(0, 3).map((p) => ({ label: p.label, askId: p.id }))
      );
      appendQuickMenu();
      hasBootedGreeting = true;
    }

    function hidePopup(permanent = false) {
      if (permanent) popupDismissed = true;
      if (popupCycleTimer) {
        clearInterval(popupCycleTimer);
        popupCycleTimer = null;
      }
      if (popupEl) {
        popupEl.classList.remove('is-shown');
        popupEl.setAttribute('aria-hidden', 'true');
      }
    }

    function startPopupPrompts() {
      if (!popupEl || !popupTextEl || popupDismissed || isOpen) return;
      const prompts = [
        'Hi! 👋',
        'Ask about my work',
        'Explore my projects',
        'See AI & tech skills',
        'Play games or piano'
      ];
      let idx = 0;

      function showWhenReady() {
        if (popupDismissed || isOpen) return;
        if (document.body.classList.contains('is-loading')) {
          setTimeout(showWhenReady, 600);
          return;
        }
        setTimeout(() => {
          if (popupDismissed || isOpen) return;
          popupTextEl.textContent = prompts[0];
          popupEl.classList.add('is-shown');
          popupEl.setAttribute('aria-hidden', 'false');
          popupCycleTimer = setInterval(() => {
            if (popupDismissed || isOpen) return;
            idx = (idx + 1) % prompts.length;
            popupTextEl.textContent = prompts[idx];
          }, 4200);
        }, 1200);
      }

      showWhenReady();
    }

    if (popupBtn) {
      popupBtn.addEventListener('click', () => {
        hidePopup(true);
        openChat();
      });
    }
    if (popupCloseBtn) {
      popupCloseBtn.addEventListener('click', () => hidePopup(true));
    }

    startPopupPrompts();

    function openChat() {
      if (isOpen) return;
      isOpen = true;
      hidePopup(true);
      launcher.classList.add('is-seen');
      launcher.setAttribute('aria-expanded', 'true');
      widget.classList.add('is-open');
      widget.setAttribute('aria-hidden', 'false');
      if (!hasBootedGreeting) seedWelcome();
    }

    function closeChat() {
      if (!isOpen) return;
      isOpen = false;
      launcher.setAttribute('aria-expanded', 'false');
      widget.classList.remove('is-open');
      widget.setAttribute('aria-hidden', 'true');
    }

    launcher.addEventListener('click', () => {
      if (isOpen) closeChat();
      else openChat();
    });

    if (closeBtn) closeBtn.addEventListener('click', closeChat);
    if (resetBtn) resetBtn.addEventListener('click', seedWelcome);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) closeChat();
    });
  });
})(typeof window !== 'undefined' ? window : globalThis);
