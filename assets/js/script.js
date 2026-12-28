(() => {
  // -------- mobile nav toggle --------
  const toggle = document.getElementById('navToggle');
  const nav = document.getElementById('nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      nav.classList.toggle('is-open');
    });
    // close on outside click
    document.addEventListener('click', (e) => {
      if (!nav.contains(e.target) && !toggle.contains(e.target)) {
        nav.classList.remove('is-open');
      }
    });
  }

  // -------- fade-in on scroll --------
  const targets = document.querySelectorAll('.fade-in');
  if ('IntersectionObserver' in window && targets.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    targets.forEach((el) => io.observe(el));
  } else {
    targets.forEach((el) => el.classList.add('is-visible'));
  }

  // -------- motion setting: saved choice first, then the OS setting --------
  const MOTION_KEY = 'yui2024-motion';
  let savedMotion = null;
  try { savedMotion = localStorage.getItem(MOTION_KEY); } catch {}
  let motion = savedMotion
    ? savedMotion === 'on'
    : !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.toggle('motion-off', !motion);

  // -------- equalizer bars --------
  const eq = document.getElementById('eq');
  if (eq) {
    const colors = ['var(--pink)', 'var(--cyan)', 'var(--yellow)', 'var(--mint)', 'var(--purple)'];
    const count = window.innerWidth < 520 ? 18 : 28;
    for (let i = 0; i < count; i++) {
      const bar = document.createElement('span');
      const envelope = Math.sin((i + 0.5) / count * Math.PI);
      bar.style.height = Math.round(25 + envelope * 55 + Math.random() * 20) + '%';
      bar.style.background = colors[i % colors.length];
      bar.style.animationDuration = (0.55 + Math.random() * 0.8).toFixed(2) + 's';
      bar.style.animationDelay = (-Math.random() * 1.2).toFixed(2) + 's';
      eq.appendChild(bar);
    }
  }

  // -------- terminal typewriter --------
  const tw = document.querySelector('[data-typewriter]');
  let typed = false;
  const runTypewriter = () => {
    if (!tw || typed) return;
    typed = true;
    tw.style.minHeight = tw.offsetHeight + 'px';

    const walker = document.createTreeWalker(tw, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      if (walker.currentNode.textContent.length) nodes.push(walker.currentNode);
    }
    const texts = nodes.map((n) => n.textContent);
    nodes.forEach((n) => { n.textContent = ''; });

    const endCursor = tw.querySelector('.brand-underscore');
    if (endCursor) endCursor.style.visibility = 'hidden';

    const caret = document.createElement('span');
    caret.className = 'tw-caret';
    caret.setAttribute('aria-hidden', 'true');

    let ni = 0;
    let ci = 0;
    const step = () => {
      if (ni >= nodes.length) {
        caret.remove();
        if (endCursor) endCursor.style.visibility = '';
        return;
      }
      const node = nodes[ni];
      const ch = texts[ni][ci];
      node.textContent += ch;
      node.parentNode.insertBefore(caret, node.nextSibling);
      ci++;
      if (ci >= texts[ni].length) { ni++; ci = 0; }
      setTimeout(step, ch === '\n' ? 140 : 16);
    };
    setTimeout(step, 500);
  };

  // -------- lite youtube: thumbnail first, player on click --------
  document.querySelectorAll('.yt-lite[data-yt]').forEach((btn) => {
    const id = btn.dataset.yt;
    btn.style.backgroundImage = `url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)`;
    btn.addEventListener('click', () => {
      const box = document.createElement('div');
      box.className = 'yt-lite';
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
      iframe.title = btn.dataset.title || 'YouTube video';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allowFullscreen = true;
      box.appendChild(iframe);
      box.stopVideo = () => box.replaceWith(btn);
      btn.replaceWith(box);
      iframe.focus();
    });
  });

  // -------- singer tabs --------
  const tabs = [...document.querySelectorAll('.singer-tab')];
  if (tabs.length) {
    const panels = [...document.querySelectorAll('.singer')];
    const section = document.querySelector('.singers-section');
    const selectSinger = (id) => {
      section.dataset.singer = id;
      tabs.forEach((tab) => {
        const on = tab.dataset.singer === id;
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
      });
      panels.forEach((panel) => {
        panel.hidden = panel.id !== id;
        if (panel.hidden) panel.querySelector('div.yt-lite')?.stopVideo();
      });
    };
    const fromHash = () => {
      const id = location.hash.slice(1);
      return panels.some((p) => p.id === id) ? id : panels[0].id;
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => {
        selectSinger(tab.dataset.singer);
        history.replaceState(null, '', '#' + tab.dataset.singer);
      });
      tab.addEventListener('keydown', (e) => {
        const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!move) return;
        e.preventDefault();
        const next = tabs[(i + move + tabs.length) % tabs.length];
        next.focus();
        next.click();
      });
    });
    window.addEventListener('hashchange', () => selectSinger(fromHash()));
    selectSinger(fromHash());
  }

  // -------- "now singing" card rotates through demos --------
  const eqCard = document.querySelector('.eq-card[data-tracks]');
  if (eqCard) {
    const tracks = JSON.parse(eqCard.dataset.tracks);
    const title = eqCard.querySelector('.eq-title');
    let t = 0;
    const show = (i) => {
      eqCard.href = `https://youtu.be/${tracks[i].id}`;
      eqCard.setAttribute('aria-label', `${tracks[i].name} 歌唱デモを YouTube で見る`);
      title.textContent = `${tracks[i].name} — ARIA SVS 3.0 NEXT`;
    };
    show(0);
    if (tracks.length > 1) {
      setInterval(() => {
        if (document.hidden || eqCard.matches(':hover')) return;
        t = (t + 1) % tracks.length;
        if (!motion) { show(t); return; }
        title.classList.add('is-swapping');
        setTimeout(() => { show(t); title.classList.remove('is-swapping'); }, 250);
      }, 4500);
    }
  }

  // -------- scroll progress + back to top --------
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  const topBtn = document.createElement('button');
  topBtn.className = 'to-top';
  topBtn.type = 'button';
  topBtn.setAttribute('aria-label', 'ページの先頭へ');
  topBtn.textContent = '↑';
  topBtn.addEventListener('click', () => window.scrollTo({ top: 0 }));
  document.body.append(bar, topBtn);

  let ticking = false;
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    topBtn.classList.toggle('is-shown', window.scrollY > 600);
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  // -------- notes fly out on click --------
  const noteColors = ['#FF6B9D', '#4ECDC4', '#F2C230', '#7B2CBF'];
  window.addEventListener('pointerdown', (e) => {
    if (!motion) return;
    for (let i = 0; i < 5; i++) {
      const note = document.createElement('span');
      note.className = 'click-note';
      note.setAttribute('aria-hidden', 'true');
      note.textContent = i % 2 ? '♫' : '♪';
      note.style.left = e.clientX + 'px';
      note.style.top = e.clientY + 'px';
      note.style.color = noteColors[i % noteColors.length];
      note.style.setProperty('--dx', Math.round((i - 2) * 36 + (Math.random() - 0.5) * 24) + 'px');
      note.style.setProperty('--dy', Math.round(-70 - Math.random() * 50) + 'px');
      document.body.append(note);
      setTimeout(() => note.remove(), 1000);
    }
  }, { passive: true });

  const motionBtn = document.createElement('button');
  motionBtn.type = 'button';
  motionBtn.className = 'motion-toggle';
  const labelMotion = () => {
    motionBtn.textContent = motion ? '♪ 演出 ON' : '♪ 演出 OFF';
    motionBtn.setAttribute('aria-pressed', String(motion));
  };
  motionBtn.addEventListener('click', () => {
    motion = !motion;
    try { localStorage.setItem(MOTION_KEY, motion ? 'on' : 'off'); } catch {}
    document.documentElement.classList.toggle('motion-off', !motion);
    labelMotion();
  });
  labelMotion();
  document.body.append(motionBtn);

  // start typing when the terminal comes into view
  if (tw && 'IntersectionObserver' in window) {
    new IntersectionObserver((entries, io) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      if (motion) runTypewriter();
    }, { threshold: 0.3 }).observe(tw);
  }

  // -------- easter egg: type "yui" to toggle party mode --------
  let buf = '';
  document.addEventListener('keydown', (e) => {
    if (e.key.length !== 1) return;
    buf = (buf + e.key.toLowerCase()).slice(-3);
    if (buf === 'yui') {
      document.body.classList.toggle('party');
      buf = '';
    }
  });
})();
