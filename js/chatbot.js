// ===== Ayush Kaneria Portfolio Assistant Chatbot =====
(function () {
  document.addEventListener('DOMContentLoaded', () => {
    const launcher = document.getElementById('akChatLauncher');
    const widget = document.getElementById('akChatWidget');
    const closeBtn = document.getElementById('akChatCloseBtn');
    const resetBtn = document.getElementById('akChatResetBtn');
    const messagesEl = document.getElementById('akChatMessages');
    const formEl = document.getElementById('akChatForm');
    const inputEl = document.getElementById('akChatInput');
    const popupEl = document.getElementById('akChatPopup');
    const popupBtn = document.getElementById('akChatPopupBtn');
    const popupTextEl = document.getElementById('akChatPopupText');
    const popupCloseBtn = document.getElementById('akChatPopupClose');

    if (!launcher || !widget || !messagesEl || !formEl || !inputEl) return;

    let isOpen = false;
    let hasBootedGreeting = false;
    let replyTimer = null;
    let popupDismissed = false;
    let popupCycleTimer = null;

    function formatTime() {
      return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    }

    function scrollToBottom() {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function escapeHtml(str) {
      return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function formatRichText(text) {
      return escapeHtml(text)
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
            navigator.clipboard.writeText('ayushkaneria2458@gmail.com').catch(() => { });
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

    // Comprehensive Portfolio Knowledge Responses
    const KNOWLEDGE = [
      {
        id: 'skylane',
        keywords: ['skylane', 'flight', 'booking', 'airline', 'travel app'],
        reply: '**Skylane** (Published) is a flight reservation web experience built around clear origin-to-destination search, fare selection, and a direct itinerary flow.\n\nStack: **HTML5, CSS3, JavaScript, Responsive UI**.',
        actions: [
          { label: 'Live Site ↗', href: 'https://ayushkaneria2458-hub.github.io/Skylane/' },
          { label: 'GitHub ↗', href: 'https://github.com/ayushkaneria2458-hub/Skylane' },
          { label: 'All Projects', cmd: 'open-projects' }
        ]
      },
      {
        id: 'paris',
        keywords: ['paris', 'voyage', 'editorial', 'vercel'],
        reply: '**Paris Voyage** (Published) is a single-page scrolling travel website exploring editorial storytelling, expressive typography, and smooth responsive pacing.\n\nStack: **HTML5, CSS3, Scroll UI, Vercel**.',
        actions: [
          { label: 'Live Site ↗', href: 'https://paris-voyage.vercel.app/' },
          { label: 'GitHub ↗', href: 'https://github.com/ayushkaneria2458-hub/PARIS-VOYAGE-WEBSITE' },
          { label: 'All Projects', cmd: 'open-projects' }
        ]
      },
      {
        id: 'srmgo',
        keywords: ['srm go', 'srm-go', 'bus', 'transit', 'campus bus'],
        reply: '**SRM GO** (Planned Vision) is a campus transportation UI concept built to solve crowded bus-stop confusion with live tracking, stop info, and helpline access.',
        actions: [
          { label: 'GitHub Repo ↗', href: 'https://github.com/ayushkaneria2458-hub/SRM-GO' },
          { label: 'Open Projects', cmd: 'open-projects' }
        ]
      },
      {
        id: 'projects',
        keywords: ['project', 'projects', 'work', 'built', 'portfolio work', 'apps', 'case'],
        reply: 'Ayush has shipped 3 key projects featured in the **Projects Window** (`P` in the dock):\n1. **Skylane** — Published flight booking web app\n2. **Paris Voyage** — Editorial scrolling travel experience\n3. **SRM GO** — Campus transit tracking & stop UI concept',
        actions: [
          { label: 'Open Projects Window', cmd: 'open-projects' },
          { label: 'Skylane Live ↗', href: 'https://ayushkaneria2458-hub.github.io/Skylane/' },
          { label: 'Paris Voyage ↗', href: 'https://paris-voyage.vercel.app/' }
        ]
      },
      {
        id: 'about',
        keywords: ['about', 'who is', 'ayush', 'srm', 'university', 'college', 'education', 'degree', 'btech', 'b.tech', 'webytes', 'developer', 'timeline', 'journey', 'story'],
        reply: '**Ayush Kaneria** is a Computer Science & Engineering student at **SRM University Sonepat** (started 2026), specializing in **Data Science & Artificial Intelligence**.\n\nHe is also a **Developer at Webytes (2026 – Present)**, building full-stack web interfaces, design systems, and collaborative student engineering products.',
        actions: [
          { label: 'View Timeline & Milestones', cmd: 'jump-about' },
          { label: 'See Skills', cmd: 'jump-skills' }
        ]
      },
      {
        id: 'skills',
        keywords: ['skill', 'skills', 'tech', 'stack', 'language', 'languages', 'framework', 'tool', 'tools', 'react', 'next', 'python', 'javascript', 'typescript', 'java', 'node', 'pytorch', 'tensorflow', 'docker', 'figma', 'linux', 'html', 'css', 'tailwind', 'ai', 'data science', 'backend', 'frontend'],
        reply: 'Here is **Ayush\'s Tech Stack (`INSTALLED_SKILLS.EXE`)**:\n• **Languages:** TypeScript, JavaScript, Python, Java\n• **Frontend:** React, Next.js, HTML5, CSS3, Tailwind CSS, GSAP, Vite\n• **Backend & APIs:** Node.js, Express, FastAPI, REST APIs, JWT / Auth\n• **AI & Data Science:** PyTorch, TensorFlow, Pandas, Scikit-learn, Jupyter\n• **Database & Tools:** PostgreSQL, MongoDB, Docker, Git, Figma, Linux',
        actions: [
          { label: 'Jump to Tech Stack', cmd: 'jump-skills' }
        ]
      },
      {
        id: 'playground',
        keywords: ['game', 'games', 'arcade', 'flappy', 'snake', 'orbit', 'blitz', 'echo', 'piano', 'music', 'synth', 'lofi', 'sound', 'track', 'play'],
        reply: 'This portfolio includes two interactive labs:\n• **Beyond the Code (Music):** Six years of piano/synthesizer study, featuring an **18-key Lo-Fi Acoustic Piano** (`C4–F5`) + ambient track player.\n• **60+ FPS Arcade Hub (`VI` dock icon):** Play **Orbit Dodge**, **Apple and Snake**, **Flappy Bird**, **Target Blitz**, and **Echo Sequence** in full screen!',
        actions: [
          { label: 'Launch Arcade Games', cmd: 'open-games' },
          { label: 'Go to Piano', cmd: 'jump-music' }
        ]
      },
      {
        id: 'contact',
        keywords: ['contact', 'email', 'mail', 'hire', 'reach', 'social', 'github', 'linkedin', 'instagram', 'twitter', 'x.com', 'connect'],
        reply: 'You can reach **Ayush Kaneria** directly:\n• **Email:** `ayushkaneria2458@gmail.com`\n• **GitHub:** github.com/ayushkaneria2458-hub\n• **LinkedIn:** linkedin.com/in/ayush-kaneria-02a4403a2/\n• **Instagram:** @_ayush_kaneria · **X:** @AyushKaneria22',
        actions: [
          { label: 'Copy Email', cmd: 'copy-email' },
          { label: 'GitHub ↗', href: 'https://github.com/ayushkaneria2458-hub' },
          { label: 'LinkedIn ↗', href: 'https://www.linkedin.com/in/ayush-kaneria-02a4403a2/' }
        ]
      },
      {
        id: 'greeting',
        keywords: ['hi', 'hello', 'hey', 'hii', 'yo', 'namaste', 'hola', 'good morning', 'good evening'],
        reply: 'Hey! Great to meet you. I can walk you through Ayush\'s **projects**, **SRM & Webytes journey**, **AI/Full-stack skills**, **Lo-Fi piano & arcade games**, or **contact details**. Pick an option below or ask anything!',
        actions: [
          { label: 'Show Menu', cmd: 'show-menu' }
        ]
      }
    ];

    function findResponse(rawText) {
      const q = rawText.toLowerCase().trim();
      let bestItem = null;
      let bestScore = 0;

      KNOWLEDGE.forEach((item) => {
        let score = 0;
        item.keywords.forEach((kw) => {
          if (q.includes(kw)) {
            score += kw.includes(' ') ? kw.length * 2 : kw.length;
          }
        });
        if (score > bestScore) {
          bestScore = score;
          bestItem = item;
        }
      });

      if (bestItem && bestScore > 0) return bestItem;

      return {
        reply: 'I\'m Ayush\'s portfolio guide! I can tell you about his **projects** (Skylane, Paris Voyage, SRM GO), **Webytes & SRM University timeline**, **tech stack**, **piano & games**, or **contact links**. Which would you like to check out?',
        actions: [
          { label: 'Open Menu', cmd: 'show-menu' },
          { label: 'View Projects', cmd: 'open-projects' },
          { label: 'Contact Info', cmd: 'copy-email' }
        ]
      };
    }

    function deliverBotReply(text, actions) {
      if (replyTimer) clearTimeout(replyTimer);
      const typingNode = showTyping();
      replyTimer = setTimeout(() => {
        typingNode.remove();
        appendBotMessage(text, actions);
      }, 360);
    }

    function handleOptionSelect(opt) {
      appendUserMessage(opt.label);
      const matched = KNOWLEDGE.find((k) => k.id === opt.id);
      if (matched) {
        deliverBotReply(matched.reply, matched.actions);
      }
    }

    function seedWelcome() {
      messagesEl.innerHTML = '';
      appendBotMessage("Hi there! Welcome to Ayush Kaneria's portfolio. I'm here to walk you through his work, skills, education, and interactive builds.");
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
      setTimeout(() => inputEl.focus(), 140);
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

    formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = inputEl.value.trim();
      if (!text) return;
      inputEl.value = '';
      appendUserMessage(text);
      const res = findResponse(text);
      deliverBotReply(res.reply, res.actions);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) closeChat();
    });
  });
})();
