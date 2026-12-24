// Procedural Web Audio API Soundscape for Winter Tangyuan Atelier

window.TangyuanAudio = (function () {
  var ctx = null;
  var master = null;
  var enabled = true;
  var musicEnabled = true;
  var bgmEl = null;
  var bgmTargetVol = 0.42;
  var bgmFadeTimer = null;
  var userUnlocked = false;

  function ensureBgm() {
    if (bgmEl) return bgmEl;
    try {
      var a = new Audio('./assets/bgm_winter.mp3');
      a.loop = true;
      a.preload = 'auto';
      a.volume = 0.0;
      bgmEl = a;
    } catch (e) {}
    return bgmEl;
  }

  function fadeBgmTo(targetVol, durationMs, onDone) {
    var a = ensureBgm();
    if (!a) return;
    if (bgmFadeTimer) {
      clearInterval(bgmFadeTimer);
      bgmFadeTimer = null;
    }
    var startVol = a.volume;
    var steps = Math.max(1, Math.round((durationMs || 500) / 30));
    var step = 0;
    bgmFadeTimer = setInterval(function () {
      step++;
      var t = Math.min(1, step / steps);
      a.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * t));
      if (t >= 1) {
        clearInterval(bgmFadeTimer);
        bgmFadeTimer = null;
        if (onDone) onDone();
      }
    }, 30);
  }

  function startBgmIfAllowed() {
    if (!musicEnabled || document.hidden) return;
    var a = ensureBgm();
    if (!a) return;
    if (!a.paused) {
      if (a.volume < bgmTargetVol - 0.02) fadeBgmTo(bgmTargetVol, 500);
      return;
    }
    try {
      a.volume = 0.0;
      var p = a.play();
      if (p && typeof p.then === 'function') {
        p.then(function () {
          fadeBgmTo(bgmTargetVol, 900);
        }).catch(function () {});
      } else {
        fadeBgmTo(bgmTargetVol, 900);
      }
    } catch (e) {}
  }

  function pauseBgm(immediate) {
    if (!bgmEl) return;
    if (immediate) {
      if (bgmFadeTimer) {
        clearInterval(bgmFadeTimer);
        bgmFadeTimer = null;
      }
      bgmEl.volume = 0;
      bgmEl.pause();
      return;
    }
    fadeBgmTo(0, 260, function () {
      if (bgmEl && (!musicEnabled || document.hidden)) bgmEl.pause();
    });
  }

  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        pauseBgm(true);
      } else if (userUnlocked && musicEnabled) {
        startBgmIfAllowed();
      }
    });
  }

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      var comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 24;
      comp.ratio.value = 6;
      comp.attack.value = 0.005;
      comp.release.value = 0.15;

      master = ctx.createGain();
      master.gain.value = 0.75;
      comp.connect(master);
      master.connect(ctx.destination);
      ctx._inputBus = comp;
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function unlock() {
    userUnlocked = true;
    startBgmIfAllowed();
    var c = ensureContext();
    if (!c) return;
    try {
      var buf = c.createBuffer(1, 1, 22050);
      var src = c.createBufferSource();
      src.buffer = buf;
      src.connect(c._inputBus);
      src.start(0);
    } catch (e) {}
  }

  function playPlop() {
    var c = ensureContext();
    if (!c) return;
    var now = c.currentTime;

    // Resonant water droplet plop (upward pitch chirp)
    var osc = c.createOscillator();
    var g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.085);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.15);

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.32, now + 0.014);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(g);
    g.connect(c._inputBus);
    osc.start(now);
    osc.stop(now + 0.2);

    // Subtle splash noise burst
    var len = Math.floor(c.sampleRate * 0.09);
    var nBuf = c.createBuffer(1, len, c.sampleRate);
    var data = nBuf.getChannelData(0);
    for (var i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
    }
    var nSrc = c.createBufferSource();
    nSrc.buffer = nBuf;
    var filt = c.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = 1400;
    filt.Q.value = 1.6;
    var ng = c.createGain();
    ng.gain.setValueAtTime(0.16, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    nSrc.connect(filt);
    filt.connect(ng);
    ng.connect(c._inputBus);
    nSrc.start(now);
  }

  function playSquish() {
    var c = ensureContext();
    if (!c) return;
    var now = c.currentTime;
    var osc = c.createOscillator();
    var g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.055);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.13);
    osc.frequency.exponentialRampToValueAtTime(360, now + 0.19);

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.21);

    osc.connect(g);
    g.connect(c._inputBus);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  function playCeramicClink() {
    var c = ensureContext();
    if (!c) return;
    var now = c.currentTime;
    var freqs = [1180, 2140];
    freqs.forEach(function (f, idx) {
      var osc = c.createOscillator();
      var g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.12 : 0.05, now + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0008, now + (idx === 0 ? 0.24 : 0.14));
      osc.connect(g);
      g.connect(c._inputBus);
      osc.start(now);
      osc.stop(now + 0.26);
    });
  }

  function playSwirl() {
    var c = ensureContext();
    if (!c) return;
    var now = c.currentTime;
    var len = Math.floor(c.sampleRate * 0.16);
    var nBuf = c.createBuffer(1, len, c.sampleRate);
    var data = nBuf.getChannelData(0);
    for (var i = 0; i < len; i++) {
      var env = Math.sin((i / len) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    var nSrc = c.createBufferSource();
    nSrc.buffer = nBuf;
    var filt = c.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(520, now);
    filt.frequency.linearRampToValueAtTime(860, now + 0.15);
    filt.Q.value = 2.2;
    var g = c.createGain();
    g.gain.value = 0.06;
    nSrc.connect(filt);
    filt.connect(g);
    g.connect(c._inputBus);
    nSrc.start(now);
  }

  function playBurst(isSSR) {
    var c = ensureContext();
    if (!c) return;
    var now = c.currentTime;

    // Soft pop + gooey flow
    var osc = c.createOscillator();
    var g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.12);
    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g);
    g.connect(c._inputBus);
    osc.start(now);
    osc.stop(now + 0.18);

    // Warm pentatonic chime
    var notes = isSSR ? [523.25, 659.25, 783.99, 1046.5, 1318.5] : [523.25, 659.25, 783.99];
    notes.forEach(function (freq, i) {
      var t = now + 0.05 + i * 0.065;
      var ch = c.createOscillator();
      var cg = c.createGain();
      ch.type = 'sine';
      ch.frequency.setValueAtTime(freq, t);
      cg.gain.setValueAtTime(0.001, t);
      cg.gain.linearRampToValueAtTime(isSSR ? 0.14 : 0.09, t + 0.012);
      cg.gain.exponentialRampToValueAtTime(0.0008, t + 0.65);
      ch.connect(cg);
      cg.connect(c._inputBus);
      ch.start(t);
      ch.stop(t + 0.7);
    });
  }

  function setEnabled(val) {
    enabled = !!val;
    if (master && ctx) {
      master.gain.setTargetAtTime(enabled ? 0.75 : 0.0, ctx.currentTime, 0.04);
    }
  }

  function setMusicEnabled(val) {
    musicEnabled = !!val;
    if (musicEnabled) {
      userUnlocked = true;
      startBgmIfAllowed();
    } else {
      pauseBgm(false);
    }
  }

  return {
    unlock: unlock,
    playPlop: playPlop,
    playSquish: playSquish,
    playCeramicClink: playCeramicClink,
    playSwirl: playSwirl,
    playBurst: playBurst,
    setEnabled: setEnabled,
    isEnabled: function () { return enabled; },
    setMusicEnabled: setMusicEnabled,
    isMusicEnabled: function () { return musicEnabled; }
  };
})();
