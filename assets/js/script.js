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
      btn.replaceWith(box);
      iframe.focus();
    });
  });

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

  // -------- wave background: lines swell around the pointer, clicks send ripples --------
  const canvas = document.createElement('canvas');
  canvas.className = 'wave-bg';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');
  const waveColors = ['#FF6B9D', '#4ECDC4', '#F2C230', '#7B2CBF'];
  const GAP = 44;
  const STEP = 12;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, energy: 0, seen: false };
  let ripples = [];
  let W = 0;
  let H = 0;
  let clock = 0;
  let last = 0;
  let raf = 0;

  const drawWaves = () => {
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 1.6;
    ctx.globalAlpha = 0.38;
    for (let row = 0, base = GAP / 2; base < H + GAP; row++, base += GAP) {
      ctx.strokeStyle = waveColors[row % waveColors.length];
      ctx.beginPath();
      for (let x = 0; x <= W + STEP; x += STEP) {
        let y = base + Math.sin(x * 0.006 + clock * 0.7 + row * 0.55) * 7;
        if (pointer.seen) {
          const dx = x - pointer.x;
          const dy = base - pointer.y;
          const near = Math.exp(-(dx * dx + dy * dy) / 42000);
          y += Math.sin(dx * 0.045 - clock * 5) * near * (20 + pointer.energy * 42);
        }
        for (const r of ripples) {
          const off = Math.hypot(x - r.x, base - r.y) - r.age * 460;
          y += Math.sin(off * 0.06) * Math.exp(-(off * off) / 5000) * 26 * (1 - r.age / 1.8);
        }
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  };

  const frame = (now) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    clock += dt;
    const follow = 1 - Math.exp(-dt * 9);
    pointer.x += (pointer.tx - pointer.x) * follow;
    pointer.y += (pointer.ty - pointer.y) * follow;
    pointer.energy *= Math.exp(-dt * 1.8);
    ripples.forEach((r) => { r.age += dt; });
    ripples = ripples.filter((r) => r.age < 1.8);
    drawWaves();
    raf = requestAnimationFrame(frame);
  };

  const syncWaves = () => {
    cancelAnimationFrame(raf);
    if (motion && !document.hidden) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    } else {
      drawWaves();
    }
  };

  const resizeWaves = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawWaves();
  };

  const movePointer = (e) => {
    if (!motion) return;
    if (!pointer.seen) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.seen = true;
    } else {
      const speed = Math.hypot(e.clientX - pointer.tx, e.clientY - pointer.ty);
      pointer.energy = Math.min(1, pointer.energy + speed / 500);
    }
    pointer.tx = e.clientX;
    pointer.ty = e.clientY;
  };
  window.addEventListener('pointermove', movePointer, { passive: true });
  window.addEventListener('pointerdown', (e) => {
    if (!motion) return;
    movePointer(e);
    ripples = [...ripples.slice(-3), { x: e.clientX, y: e.clientY, age: 0 }];
    for (let i = 0; i < 5; i++) {
      const note = document.createElement('span');
      note.className = 'click-note';
      note.setAttribute('aria-hidden', 'true');
      note.textContent = i % 2 ? '♫' : '♪';
      note.style.left = e.clientX + 'px';
      note.style.top = e.clientY + 'px';
      note.style.color = waveColors[i % waveColors.length];
      note.style.setProperty('--dx', Math.round((i - 2) * 36 + (Math.random() - 0.5) * 24) + 'px');
      note.style.setProperty('--dy', Math.round(-70 - Math.random() * 50) + 'px');
      document.body.append(note);
      setTimeout(() => note.remove(), 1000);
    }
  }, { passive: true });
  window.addEventListener('resize', resizeWaves);
  document.addEventListener('visibilitychange', syncWaves);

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
    syncWaves();
    if (motion) runTypewriter();
  });
  labelMotion();
  document.body.append(motionBtn);

  resizeWaves();
  syncWaves();
  if (motion) runTypewriter();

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
