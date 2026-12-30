// New Year decoration: falling snow and Santa's sleigh flying across the page
// with a greeting flag in the page language and the new year on the sleigh. Clicking or tapping a snowflake bursts it.
// Self-contained: to remove it, delete this file and its <script> tags.
// Runs every year from 15 December to 7 January (visitor's local date).
// Preview at any other time by adding ?newyear=1 to the address.

(() => {
  const now = new Date();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const inSeason = (month === 12 && day >= 15) || (month === 1 && day <= 7);
  const preview = new URLSearchParams(location.search).get('newyear') === '1';
  if (!inSeason && !preview) return;
  // Visitors who ask for less motion get sparse, slow snow and a still picture of the sleigh
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // The year being celebrated: next year until 31 December, then the current one
  const year = now.getFullYear() + (month === 1 ? 0 : 1);

  const CSS = `
    .ny-snow { position: fixed; inset: 0; width: 100%; height: 100%; z-index: -1; pointer-events: none; }
    .ny-sky { position: fixed; inset: 0; z-index: 20; overflow: hidden; pointer-events: none; }
    .ny-flight { position: absolute; left: 0; top: 0; width: clamp(436px, 60vw, 858px); visibility: hidden; will-change: transform; }
    .ny-still { position: absolute; z-index: 1; top: 10px; right: 16px; width: clamp(200px, 26vw, 340px); pointer-events: none; }
    .ny-still .ny-flight { position: relative; width: 100%; visibility: visible; will-change: auto; }
    .ny-still * { animation: none !important; }
    .ny-flight svg { display: block; width: 100%; height: auto; overflow: visible; filter: drop-shadow(0 10px 10px rgba(42, 20, 24, 0.18)); }
    .ny-flight * { transform-box: view-box; }
    .ny-bob { animation: ny-bob 2.6s ease-in-out infinite alternate; }
    .ny-deer { animation: ny-bob 0.7s ease-in-out infinite alternate; }
    .ny-leg-a { animation: ny-leg 0.7s ease-in-out infinite alternate; }
    .ny-leg-b { animation: ny-leg 0.7s ease-in-out infinite alternate-reverse; }
    .ny-wave { animation: ny-wave 0.6s ease-in-out infinite alternate; }
    /* Covers x -285..10, y 40..150 of the drawing's viewBox */
    .ny-flag { position: absolute; left: 0; top: 21.05%; width: 31.89%; height: 57.9%; }
    .ny-year { font: 800 25px 'Plus Jakarta Sans', sans-serif; letter-spacing: 2px; fill: #f7d774; text-anchor: middle; }
    .ny-star { animation: ny-star 1.2s ease-in-out infinite alternate; }
    @keyframes ny-bob { from { transform: translateY(-4px); } to { transform: translateY(4px); } }
    @keyframes ny-leg { from { transform: rotate(-24deg); } to { transform: rotate(26deg); } }
    @keyframes ny-wave { from { transform: rotate(-14deg); } to { transform: rotate(16deg); } }
    @keyframes ny-star { from { opacity: 0.15; } to { opacity: 1; } }
    @media print { .ny-snow, .ny-sky { display: none; } }
  `;

  // ---------- Drawing (everything faces right) ----------
  const leg = (x, y, phase, delay, color) => `
    <g class="ny-leg-${phase}" style="transform-origin:${x}px ${y}px;animation-delay:${delay}s">
      <path d="M${x} ${y} l3 15 l-5 14" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M${x - 2} ${y + 29} l-1.5 4" stroke="#2a1418" stroke-width="5.5" stroke-linecap="round"/>
    </g>`;

  const reindeer = (x, y, delay, nose) => `
    <g transform="translate(${x} ${y})"><g class="ny-deer" style="animation-delay:${delay}s">
      ${leg(28, 62, 'b', delay, '#6f4526')}${leg(70, 62, 'a', delay, '#6f4526')}
      <path d="M90 22 C86 12 78 10 76 0 M86 13 C80 13 74 11 70 6 M95 21 C96 11 91 6 94 -4 M95 11 C100 8 102 4 102 -1"
        fill="none" stroke="#b98a52" stroke-width="3" stroke-linecap="round"/>
      <path d="M18 50 C10 48 9 41 13 38 C18 40 22 44 23 49Z" fill="#f6e7d3"/>
      <path d="M18 56 C18 44 32 42 48 44 C62 45 70 42 78 30 C82 23 88 19 95 20 C104 21 113 27 115 32 C116 37 110 39 103 38
        C97 38 94 41 91 48 C88 60 80 68 66 67 C56 66 48 65 38 68 C26 70 18 66 18 56Z" fill="#96602f"/>
      <path d="M84 25 C76 24 73 19 74 16 C80 16 86 19 88 23Z" fill="#7d4e28"/>
      <circle cx="99" cy="27" r="2" fill="#2a1418"/>
      ${nose ? '<circle cx="115" cy="32" r="9" fill="#ff3b3b" opacity="0.25"/>' : ''}
      <circle cx="115" cy="32" r="${nose ? 4.5 : 3}" fill="${nose ? '#e3202f' : '#2a1418'}"/>
      <path d="M76 34 L91 47" stroke="#b4233a" stroke-width="5"/>
      <circle cx="87" cy="47" r="3.4" fill="#f0c04f"/>
      <path d="M53 44 C56 52 56 60 53 67" fill="none" stroke="#b4233a" stroke-width="4.5"/>
      ${leg(35, 63, 'a', delay, '#96602f')}${leg(77, 61, 'b', delay, '#96602f')}
    </g></g>`;

  const star = (x, y, r, delay) =>
    `<path class="ny-star" style="animation-delay:${delay}s" fill="#d9a441"
      d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z"/>`;

  const SCENE = `
    <svg viewBox="-285 0 925 190" xmlns="http://www.w3.org/2000/svg">
      <!-- ropes to the greeting flag, which is drawn on a canvas -->
      <path d="M54 94 L5 73 M54 94 L5 117" stroke="#7a1626" stroke-width="2.2"/>
      ${star(12, 128, 7, 0)}${star(34, 150, 5, -0.5)}${star(40, 108, 4, -0.9)}${star(58, 134, 6, -0.3)}${star(20, 168, 4, -0.7)}
      <path d="M212 104 C250 122 275 106 303 95 S400 100 423 83 S520 88 543 71" fill="none" stroke="#7a1626" stroke-width="2.2"/>
      ${reindeer(250, 48, 0, false)}${reindeer(370, 36, -0.35, false)}${reindeer(490, 24, -0.7, true)}
      <g class="ny-bob">
        <!-- sack and presents -->
        <path d="M80 112 C70 84 82 62 104 58 C130 60 142 84 136 114Z" fill="#a8743d"/>
        <path d="M95 58 C98 50 110 50 114 58 C110 64 99 64 95 58Z" fill="#8a5c2c"/>
        <path d="M94 61 L116 61" stroke="#f0c04f" stroke-width="4" stroke-linecap="round"/>
        <g transform="rotate(-12 82 98)"><rect x="70" y="86" width="24" height="24" rx="2" fill="#2f7d55"/><path d="M82 86v24M70 97h24" stroke="#f6e7d3" stroke-width="3.5"/></g>
        <!-- Santa -->
        <path d="M134 122 C130 96 140 78 160 77 C182 78 190 98 188 122Z" fill="#d42a3c"/>
        <path d="M133 109 H189" stroke="#2a1418" stroke-width="7"/>
        <rect x="156" y="104" width="12" height="10" rx="2" fill="none" stroke="#f0c04f" stroke-width="3"/>
        <path d="M176 90 L204 101" stroke="#b71f31" stroke-width="13" stroke-linecap="round"/>
        <path d="M200 94 L196 105" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
        <circle cx="209" cy="103" r="6.5" fill="#2f5d45"/>
        <circle cx="163" cy="62" r="16" fill="#f5c6a5"/>
        <path d="M147 62 C146 86 158 95 170 92 C183 88 184 74 180 67 C174 72 166 70 160 66 C156 65 151 64 147 62Z" fill="#fff"/>
        <path d="M163 68 C168 64 176 65 181 70 C176 75 167 74 163 68Z" fill="#f3f3f3"/>
        <circle cx="180" cy="63" r="4" fill="#ea9d80"/>
        <circle cx="171" cy="58" r="2" fill="#2a1418"/>
        <path d="M146 52 C146 32 162 26 174 38 C178 43 179 47 179 51Z" fill="#d42a3c"/>
        <path d="M160 32 C148 26 136 32 130 44 C138 42 146 44 150 48Z" fill="#b71f31"/>
        <circle cx="129" cy="46" r="6" fill="#fff"/>
        <path d="M147 53 L179 52" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
        <g class="ny-wave" style="transform-origin:146px 92px">
          <path d="M146 92 L122 68" stroke="#d42a3c" stroke-width="13" stroke-linecap="round"/>
          <path d="M126 63 L117 72" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
          <circle cx="116" cy="62" r="7" fill="#2f5d45"/>
        </g>
        <!-- sleigh -->
        <path d="M92 146 V160 M176 146 V160" stroke="#c8963e" stroke-width="5"/>
        <path d="M66 160 H200 C222 160 228 142 216 136 C209 133 204 140 209 144" fill="none" stroke="#c8963e" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M62 84 C54 78 46 86 52 94 C62 106 62 148 92 150 H178 C202 150 212 130 214 106 C202 116 190 118 172 118 H112 C90 118 82 98 62 84Z" fill="#8c1c2c"/>
        <path d="M62 84 C82 98 90 118 112 118 H172 C190 118 202 116 214 106" fill="none" stroke="#f0c04f" stroke-width="4.5" stroke-linecap="round"/>
        <text class="ny-year" x="137" y="143">${year}</text>
      </g>
    </svg>`;

  // ---------- Snow ----------
  function startSnow() {
    const canvas = document.createElement('canvas');
    canvas.className = 'ny-snow';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.append(canvas);
    const ctx = canvas.getContext('2d');
    let w, h, flakes = [], shards = [];

    const makeFlake = () => {
      const depth = Math.random(); // 0 = far, 1 = near
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        crystal: depth > 0.5, // near flakes are six-armed crystals, far ones soft dots
        r: depth > 0.5 ? 3 + depth * 5 : 1.5 + depth * 3,
        spin: calm ? 0 : (Math.random() - 0.5) * 1.2, // radians per second
        speed: calm ? 10 + depth * 10 : 22 + depth * 45, // px per second
        sway: calm ? 0 : 8 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.4 + depth * 0.5,
      };
    };

    // Six arms, each with a small V-shaped branch
    const drawCrystal = (x, y, r, angle) => {
      for (let i = 0; i < 6; i++) {
        const a = angle + (i * Math.PI) / 3;
        const point = (dist, dir) => [x + Math.cos(dir) * dist, y + Math.sin(dir) * dist];
        ctx.moveTo(x, y);
        ctx.lineTo(...point(r, a));
        ctx.moveTo(...point(r * 0.85, a - 0.38));
        ctx.lineTo(...point(r * 0.5, a));
        ctx.lineTo(...point(r * 0.85, a + 0.38));
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = calm ? Math.min(60, Math.round((w * h) / 18000)) : Math.min(150, Math.round((w * h) / 9000));
      while (flakes.length < count) flakes.push(makeFlake());
      flakes.length = count;
    };
    window.addEventListener('resize', resize);
    resize();

    let last = performance.now();
    const frame = (t) => {
      const dt = Math.min(0.05, Math.max(0, t - last) / 1000);
      last = t;
      ctx.clearRect(0, 0, w, h);
      // The page is cream, so white would not show: use icy blue
      ctx.fillStyle = '#a3c3e0';
      ctx.strokeStyle = '#7fa9d1';
      ctx.lineCap = 'round';
      flakes.forEach((f) => {
        f.y += f.speed * dt;
        if (f.y > h + 10) { f.y = -10; f.x = Math.random() * w; }
        const x = f.x + Math.sin(t / 1400 + f.phase) * f.sway;
        f.drawnX = x;
        ctx.globalAlpha = f.alpha;
        ctx.beginPath();
        if (f.crystal) {
          drawCrystal(x, f.y, f.r, f.phase + (t / 1000) * f.spin);
          ctx.lineWidth = f.r * 0.17;
          ctx.stroke();
        } else {
          ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      // Pieces of burst flakes: fly outwards, fall and fade
      shards = shards.filter((p) => (p.life -= dt / 0.8) > 0);
      ctx.fillStyle = '#6f9fcc';
      shards.forEach((p) => {
        p.vx *= 1 - 2.5 * dt;
        p.vy += (calm ? 0 : 160) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        ctx.globalAlpha = p.life;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (0.4 + 0.6 * p.life), 0, Math.PI * 2);
        ctx.fill();
      });
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);

    const burst = (f) => {
      const count = f.crystal ? 18 : 10;
      for (let i = 0; i < count; i++) {
        const angle = ((i + Math.random()) / count) * Math.PI * 2;
        const speed = (50 + Math.random() * 110) * (calm ? 0.3 : 1);
        shards.push({
          x: f.drawnX, y: f.y,
          vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - (calm ? 0 : 30),
          r: 1.2 + Math.random() * (f.crystal ? 2 : 1), life: 1,
        });
      }
      f.y = -10; // the flake starts again from the top
      f.x = Math.random() * w;
    };

    // The snow lies behind the page, so find the flake nearest to the click ourselves.
    // Scrolling by touch ends in pointercancel, and drags are ignored, so only real taps count.
    let down = null;
    document.addEventListener('pointerdown', (e) => { down = e.isPrimary && e.button === 0 ? e : null; });
    document.addEventListener('pointerup', (e) => {
      if (!down || !e.isPrimary || Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) > 8) return;
      if (e.target.closest && e.target.closest('a, button, input, textarea, select, label, img')) return;
      const reach = e.pointerType === 'mouse' ? 10 : 20; // fingers are less precise
      let hit = null, best = Infinity;
      flakes.forEach((f) => {
        const distance = Math.hypot(f.drawnX - e.clientX, f.y - e.clientY) - f.r;
        if (distance < reach && distance < best) { best = distance; hit = f; }
      });
      if (hit) burst(hit);
    });
  }

  // ---------- Greeting flag ----------
  // Flag and lettering are drawn flat once, then shifted column by column along a
  // travelling wave, so the text always bends exactly with the cloth.
  function createFlag(canvas) {
    const W = 295, H = 110; // size in viewBox units
    const FONT = "800 28px 'Plus Jakarta Sans', sans-serif";
    const TEXT = { en: 'Happy New Year!', tr: 'Mutlu Yıllar!' };
    const ctx = canvas.getContext('2d');
    const flat = document.createElement('canvas');
    let drawnFor = '', fontsReady = 0, running = false;

    const drawFlat = () => {
      const lang = document.documentElement.dataset.lang === 'tr' ? 'tr' : 'en';
      const width = Math.round(canvas.offsetWidth * Math.min(window.devicePixelRatio || 1, 2));
      const key = [lang, width, fontsReady].join();
      if (key === drawnFor) return;
      drawnFor = key;
      canvas.width = flat.width = width;
      canvas.height = flat.height = Math.round((width * H) / W);
      const c = flat.getContext('2d');
      c.scale(width / W, width / W);
      c.beginPath();
      [[291, 30], [9, 30], [29, 55], [9, 80], [291, 80]].forEach(([x, y]) => c.lineTo(x, y));
      c.closePath();
      c.fillStyle = '#b4233a';
      c.fill();
      c.strokeStyle = '#f0c04f';
      c.lineWidth = 3.5;
      c.lineJoin = 'round';
      c.stroke();
      c.font = FONT;
      c.textAlign = 'center';
      c.fillStyle = '#fff';
      c.fillText(TEXT[lang], 161, 65);
    };

    const draw = (t) => {
      drawFlat();
      const { width, height } = canvas;
      const unit = width / W;
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'source-over';
      const phase = (x) => (x / 190) * Math.PI * 2 + t / 330;
      // Held still at the ropes (right), swinging more towards the free end (left)
      const swing = (x) => 8 * Math.min(1, (W - 4 - x) / 150);
      for (let px = 0; px < width; px++) {
        const x = px / unit;
        ctx.drawImage(flat, px, 0, 1, height, px, Math.sin(phase(x)) * swing(x) * unit, 1, height);
      }
      // Soft light and shade on the folds
      ctx.globalCompositeOperation = 'source-atop';
      for (let px = 0; px < width; px += 2) {
        const x = px / unit;
        const slope = (Math.cos(phase(x)) * swing(x)) / 8;
        ctx.fillStyle = slope > 0 ? `rgba(60, 0, 12, ${slope * 0.16})` : `rgba(255, 255, 255, ${-slope * 0.1})`;
        ctx.fillRect(px, 0, 2, height);
      }
    };
    const loop = (t) => {
      if (!running) return;
      draw(t);
      requestAnimationFrame(loop);
    };
    const drawStill = () => draw(0);

    if (document.fonts) {
      document.fonts.load(FONT, TEXT.en + TEXT.tr).then(() => { fontsReady = 1; if (calm) drawStill(); }, () => {});
    }
    return {
      start() { if (!running) { running = true; requestAnimationFrame(loop); } },
      stop() { running = false; },
      // One motionless picture, redrawn only when the size or language changes
      still() {
        drawStill();
        window.addEventListener('resize', drawStill);
        new MutationObserver(drawStill).observe(document.documentElement, { attributeFilter: ['data-lang'] });
      },
    };
  }

  // ---------- Santa ----------
  function startSanta() {
    const PAUSE = 12000; // ms between two flights
    const sky = document.createElement('div');
    sky.className = calm ? 'ny-still' : 'ny-sky';
    sky.setAttribute('aria-hidden', 'true');
    sky.innerHTML = `<div class="ny-flight">${SCENE}<canvas class="ny-flag"></canvas></div>`;
    document.body.append(sky);
    const sleigh = sky.firstElementChild;
    const flag = createFlag(sleigh.querySelector('.ny-flag'));

    if (calm) { flag.still(); return; }

    const fly = () => {
      flag.start();
      const vw = window.innerWidth;
      const width = sleigh.offsetWidth;
      const y = window.innerHeight * (0.08 + Math.random() * 0.4);
      const at = (x, dy, deg) => ({ visibility: 'visible', transform: `translate(${x}px, ${y + dy}px) rotate(${deg}deg)` });
      const flight = sleigh.animate(
        [at(-width - 40, 50, -5), at((vw - width) / 2, 0, 0), at(vw + 40, -50, -5)],
        { duration: 10000 + vw * 3.2, easing: 'linear' }
      );
      flight.onfinish = () => { flag.stop(); setTimeout(fly, PAUSE); };
    };
    setTimeout(fly, 800);
  }

  // Loaded with "defer", so the body is already parsed
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.append(style);
  startSnow();
  startSanta();
})();
