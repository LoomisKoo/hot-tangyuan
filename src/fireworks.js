// Ultra-Fine Distant Night-Sky Willow & Chrysanthemum Fireworks + Floating Stardust
// Complements the real 3D miniature fireworks blooming directly inside the bowl

window.TangyuanFireworks = (function () {
  var canvas, ctx;
  var width = 0, height = 0, dpr = 1;
  var rockets = [];
  var sparks = [];
  var dust = [];
  var lastTime = 0;
  var autoTimer = 2.8;
  var enabled = true;

  var PALETTES = [
    ['#FFFBF0', '#FFE299', '#E8AE47', '#C9822B'], // Fine Champagne Willow
    ['#FFFFFF', '#FDE8B0', '#92F2D4', '#49C3A3'], // Emerald Starlight
    ['#FFF6EB', '#FFD08A', '#F48469', '#D64C38'], // Palace Vermilion
    ['#FFFFFF', '#F7E7C0', '#C4E9FF', '#73B9E0']  // Winter Frost Pearl
  ];

  function init(el) {
    canvas = el;
    ctx = canvas.getContext('2d');
    resize();
    seedDust();
    window.addEventListener('resize', resize);
    lastTime = performance.now();
    setTimeout(function () {
      if (enabled) launchRocket(0.76, 0.16, 0);
    }, 450);
    loop(lastTime);
  }

  function resize() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function seedDust() {
    dust = [];
    for (var i = 0; i < 46; i++) {
      dust.push({
        x: Math.random() * width,
        y: Math.random() * height * 0.85,
        r: 0.7 + Math.random() * 1.8,
        vy: -6 - Math.random() * 11,
        vx: (Math.random() - 0.5) * 8,
        phase: Math.random() * Math.PI * 2,
        speed: 1.4 + Math.random() * 2.4,
        hue: Math.random() > 0.25 ? '#FFE5A3' : '#9CF2D8'
      });
    }
  }

  function spawnFineWillowBurst(x, y, paletteIdx) {
    var pal = PALETTES[(paletteIdx !== undefined ? paletteIdx : Math.floor(Math.random() * PALETTES.length)) % PALETTES.length];
    var outerCount = 88;
    var innerCount = 32;
    var baseSpeed = 88 + Math.random() * 52;

    for (var i = 0; i < outerCount; i++) {
      var ang = (i / outerCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.05;
      var spd = baseSpeed * (0.88 + Math.random() * 0.24);
      sparks.push({
        x: x,
        y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        drag: 0.18,
        gravity: 34,
        life: 0,
        maxLife: 1.55 + Math.random() * 0.65,
        width: 0.95 + Math.random() * 0.45,
        color: pal[i % 2 === 0 ? 1 : 2],
        tipColor: pal[0],
        crackle: i % 3 === 0,
        trail: [],
        maxTrail: 12,
        twinkle: Math.random() * Math.PI * 2
      });
    }

    for (var j = 0; j < innerCount; j++) {
      var a2 = (j / innerCount) * Math.PI * 2;
      var s2 = baseSpeed * 0.44 * (0.9 + Math.random() * 0.2);
      sparks.push({
        x: x,
        y: y,
        vx: Math.cos(a2) * s2,
        vy: Math.sin(a2) * s2,
        drag: 0.15,
        gravity: 22,
        life: 0,
        maxLife: 0.95 + Math.random() * 0.35,
        width: 0.8,
        color: pal[0],
        tipColor: '#FFFFFF',
        crackle: false,
        trail: [],
        maxTrail: 8,
        twinkle: Math.random() * Math.PI * 2
      });
    }

    sparks.push({
      isFlash: true,
      x: x,
      y: y,
      life: 0,
      maxLife: 0.34,
      radius: 64 + Math.random() * 24,
      color: pal[1]
    });
  }

  function launchRocket(normX, normY, paletteIdx) {
    if (!canvas || !enabled) return;
    var startX = (typeof normX === 'number' ? normX : (0.16 + Math.random() * 0.68)) * width;
    var targetY = (typeof normY === 'number' ? normY : (0.12 + Math.random() * 0.2)) * height;
    rockets.push({
      x: startX,
      y: height * 0.48,
      vx: (Math.random() - 0.5) * 18,
      vy: -320 - Math.random() * 110,
      targetY: targetY,
      paletteIdx: paletteIdx !== undefined ? paletteIdx : Math.floor(Math.random() * PALETTES.length),
      trail: []
    });
  }

  function launchSalvo() {
    if (!enabled) return;
    launchRocket(0.2, 0.16, 0);
    setTimeout(function () { if (enabled) launchRocket(0.8, 0.15, 1); }, 240);
  }

  function setEnabled(val) {
    enabled = !!val;
    if (!enabled) {
      rockets = [];
      sparks = [];
      if (ctx) ctx.clearRect(0, 0, width, height);
    } else {
      autoTimer = 2.6;
      launchSalvo();
    }
  }

  function loop(now) {
    requestAnimationFrame(loop);
    var dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);
    if (!enabled) return;

    autoTimer -= dt;
    if (autoTimer <= 0) {
      launchRocket();
      autoTimer = 3.8 + Math.random() * 3.0;
    }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (var d = 0; d < dust.length; d++) {
      var p = dust[d];
      p.y += p.vy * dt;
      p.x += p.vx * dt + Math.sin(now * 0.001 + p.phase) * 0.14;
      if (p.y < -10) {
        p.y = height * 0.85;
        p.x = Math.random() * width;
      }
      var tw = 0.2 + 0.52 * (0.5 + 0.5 * Math.sin(now * 0.0022 * p.speed + p.phase));
      ctx.globalAlpha = tw;
      var grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.5);
      grd.addColorStop(0, '#FFFDF5');
      grd.addColorStop(0.45, p.hue);
      grd.addColorStop(1, 'rgba(255,220,140,0)');
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    for (var ri = rockets.length - 1; ri >= 0; ri--) {
      var rk = rockets[ri];
      rk.trail.push({ x: rk.x, y: rk.y });
      if (rk.trail.length > 12) rk.trail.shift();
      rk.x += rk.vx * dt;
      rk.y += rk.vy * dt;
      rk.vy += 110 * dt;

      if (rk.trail.length > 1) {
        ctx.strokeStyle = 'rgba(255, 232, 168, 0.45)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(rk.trail[0].x, rk.trail[0].y);
        for (var ti = 1; ti < rk.trail.length; ti++) {
          ctx.lineTo(rk.trail[ti].x, rk.trail[ti].y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = '#FFFBEF';
      ctx.beginPath();
      ctx.arc(rk.x, rk.y, 1.8, 0, Math.PI * 2);
      ctx.fill();

      if (rk.y <= rk.targetY || rk.vy >= -35) {
        spawnFineWillowBurst(rk.x, rk.y, rk.paletteIdx);
        rockets.splice(ri, 1);
      }
    }

    for (var si = sparks.length - 1; si >= 0; si--) {
      var sp = sparks[si];
      sp.life += dt;
      var t = sp.life / sp.maxLife;
      if (t >= 1) {
        sparks.splice(si, 1);
        continue;
      }

      if (sp.isFlash) {
        ctx.globalAlpha = (1 - t) * (1 - t) * 0.42;
        var fg = ctx.createRadialGradient(sp.x, sp.y, 1, sp.x, sp.y, sp.radius * (0.5 + t * 0.7));
        fg.addColorStop(0, '#FFFDF5');
        fg.addColorStop(0.35, sp.color);
        fg.addColorStop(1, 'rgba(255,200,100,0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.radius * (0.5 + t * 0.7), 0, Math.PI * 2);
        ctx.fill();
        continue;
      }

      sp.trail.push({ x: sp.x, y: sp.y });
      if (sp.trail.length > sp.maxTrail) sp.trail.shift();

      sp.vx *= Math.pow(sp.drag, dt);
      sp.vy = sp.vy * Math.pow(sp.drag, dt) + sp.gravity * dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;

      var strobe = sp.crackle && t > 0.52 ? (0.25 + 0.75 * Math.abs(Math.sin(now * 0.045 + sp.twinkle))) : 1.0;
      var alpha = (1 - t) * (1 - t * 0.25) * strobe;

      if (sp.trail.length > 1) {
        for (var k = 1; k < sp.trail.length; k++) {
          var segFrac = k / sp.trail.length;
          ctx.globalAlpha = alpha * segFrac * 0.72;
          ctx.strokeStyle = sp.color;
          ctx.lineWidth = sp.width * (0.4 + 0.6 * segFrac);
          ctx.beginPath();
          ctx.moveTo(sp.trail[k - 1].x, sp.trail[k - 1].y);
          ctx.lineTo(sp.trail[k].x, sp.trail[k].y);
          ctx.stroke();
        }
      }

      ctx.globalAlpha = alpha;
      ctx.fillStyle = sp.tipColor;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.width * 1.15, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  return {
    init: init,
    launchRocket: launchRocket,
    launchSalvo: launchSalvo,
    setEnabled: setEnabled,
    isEnabled: function () { return enabled; },
    getCanvas: function () { return enabled ? canvas : null; }
  };
})();
