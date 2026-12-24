(function (global) {
  'use strict';

  var CLOSE_MS = 280;

  function $(id) { return document.getElementById(id); }

  function sheetOpen(el) {
    if (!el) return;
    el.hidden = false;
    el.classList.remove('xhs-open');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        el.classList.add('xhs-open');
      });
    });
  }

  function sheetClose(el) {
    if (!el) return;
    el.classList.remove('xhs-open');
    setTimeout(function () {
      if (!el.classList.contains('xhs-open')) el.hidden = true;
    }, CLOSE_MS);
  }

  function fillHowTo() {
    var body = $('xhsHowToBody');
    if (!body) return;
    var raw = (document.documentElement.getAttribute('data-howto') || '').replace(/\r/g, '').trim();
    var lines = raw.split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean);
    var steps = lines.map(function (line) {
      return line.replace(/^\d+\s*[\.．、\)）]\s*/, '').trim();
    }).filter(Boolean);
    if (steps.length < 2) {
      body.textContent = raw;
      return;
    }
    body.className = 'xhs-howto-steps';
    body.innerHTML = steps.map(function () {
      return '<div class="xhs-howto-step"><span class="xhs-howto-num"></span><span class="xhs-howto-text"></span></div>';
    }).join('');
    var nums = body.querySelectorAll('.xhs-howto-num');
    var nodes = body.querySelectorAll('.xhs-howto-text');
    for (var i = 0; i < nodes.length; i++) {
      nums[i].textContent = String(i + 1);
      nodes[i].textContent = steps[i];
    }
  }

  function syncToggles() {
    var music = $('xhsChkMusic');
    var sound = $('xhsChkSound');
    if (music && typeof global.xhsGetMusic === 'function') music.checked = !!global.xhsGetMusic();
    if (sound && typeof global.xhsGetSound === 'function') sound.checked = !!global.xhsGetSound();
  }

  function bindToggle(inputId, getName, setName) {
    var sw = $(inputId);
    if (!sw) return;
    sw.addEventListener('change', function () {
      var setter = global[setName];
      if (typeof setter === 'function') setter(!!sw.checked);
    });
    var getter = global[getName];
    if (typeof getter === 'function') sw.checked = !!getter();
  }

  function openSettings() {
    fillHowTo();
    syncToggles();
    sheetOpen($('xhsSettingsSheet'));
  }

  function openPoster() {
    if (typeof global.xhsPrepShare === 'function') global.xhsPrepShare();
    sheetOpen($('xhsShareDialog'));
  }

  function mount() {
    fillHowTo();
    bindToggle('xhsChkMusic', 'xhsGetMusic', 'xhsSetMusic');
    bindToggle('xhsChkSound', 'xhsGetSound', 'xhsSetSound');

    var settingsBtn = $('btn-settings');
    if (settingsBtn) settingsBtn.addEventListener('click', openSettings);

    ['xhsSettingsMask', 'xhsSettingsClose'].forEach(function (id) {
      var n = $(id);
      if (n) n.addEventListener('click', function () { sheetClose($('xhsSettingsSheet')); });
    });
    ['xhsShareMask', 'xhsShareCancel'].forEach(function (id) {
      var n = $(id);
      if (n) n.addEventListener('click', function () { sheetClose($('xhsShareDialog')); });
    });

    document.addEventListener('selectstart', function (e) { e.preventDefault(); });
    document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }

  global.DemoUI = {
    openSettings: openSettings,
    openPoster: openPoster
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})(window);
