// Winter Solstice Warm Bowl — Playbook Edition (No Cut/Burst, 4 Poster Themes, Zero-Jitter, XhsChrome + XhsAppBind)

(function (global) {
  'use strict';

  var CFG = global.TANGYUAN_CONFIG;
  var SCN = global.TangyuanScene;
  var AUD = global.TangyuanAudio;
  var PST = global.TangyuanPoster;
  var FX = global.TangyuanFireworks;
  var Cap = global.XhsCap;

  var SAVE_KEY = 'winter-tangyuan:gate:v1';
  var GATE = CFG.GATE || {};
  var LOCK_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="11" width="12" height="9" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 11V8.4a3.5 3.5 0 0 1 7 0V11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  var gateState = { mid: false, rare: false, serveCount: 0, t: 0 };
  var cloudSave = null;
  var gateCloseTimer = 0;

  var state = {
    activeTab: 'tangyuan',
    selectedBowl: CFG.BOWLS[0].id,
    selectedSoup: CFG.SOUPS[0].id,
    camPreset: 0,
    fireworksOn: true,
    steamOn: true,
    posterTheme: 'emerald',
    styleCounts: {},
    tagCounts: {},
    selectedItem: null
  };

  var camNames = ['经典视角', '釉面特写', '俯拍摆盘'];
  var toastTimer = null;
  var lastPosterDataUrl = '';
  var currentPosterSnap = null;

  var elRail = document.getElementById('option-rail');
  var elCountPill = document.getElementById('count-pill');
  var elBtnPoster = document.getElementById('btn-poster');
  var elBtnClear = document.getElementById('btn-clear');
  var elBtnCam = document.getElementById('btn-cam');
  var elBtnFireworks = document.getElementById('btn-fireworks');
  var elBtnSteam = document.getElementById('btn-steam');
  var elCamLabel = document.getElementById('cam-label');
  var elBubbleLayer = document.getElementById('bubble-layer');
  var elHint = document.getElementById('hint-pill');
  var elToastBanner = document.getElementById('toast-banner');

  var elInspector = document.getElementById('inspector-card');
  var elInspectorName = document.getElementById('inspector-name');
  var elInspectorExprRow = document.getElementById('inspector-expr-row');
  var elInspectorTagRow = document.getElementById('inspector-tag-row');
  var elBtnItemDelete = document.getElementById('btn-item-delete');
  var elBtnItemClose = document.getElementById('btn-item-close');

  var elPosterThemes = document.getElementById('poster-themes');
  var elSharePosterImg = document.getElementById('xhsSharePosterImg');
  var elSharePosterPh = document.getElementById('xhsSharePosterPh');
  var elChkFireworks = document.getElementById('xhsChkFireworks');
  var elChkSteam = document.getElementById('xhsChkSteam');

  function triggerHaptic(type) {
    if (Cap && Cap.vibrate && typeof Cap.vibrate.short === 'function') {
      Cap.vibrate.short(type || 'light');
    }
  }

  function showToast(msg) {
    if (!elToastBanner) return;
    elToastBanner.textContent = msg;
    elToastBanner.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      elToastBanner.classList.remove('show');
    }, 2200);
  }

  if (global.XhsAppBind) {
    global.XhsAppBind.toast = showToast;
  } else {
    global.XhsAppBind = { toast: showToast };
  }

  function isEngageOn() {
    return !!(global.XhsEngageGate && global.XhsEngageGate.isEngage && global.XhsEngageGate.isEngage());
  }

  function gateStats() {
    return { rounds: gateState.serveCount, rankOk: false, labelRounds: '颗' };
  }

  function persistGate() {
    gateState.t = Date.now();
    var pack = {
      mid: !!gateState.mid,
      rare: !!gateState.rare,
      serveCount: gateState.serveCount,
      t: gateState.t
    };
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(pack)); } catch (e) {}
    if (cloudSave) cloudSave.save(pack);
  }

  function applyGatePack(pack) {
    if (!pack) return;
    if (pack.mid) gateState.mid = true;
    if (pack.rare) gateState.rare = true;
    if (pack.serveCount != null) gateState.serveCount = Math.max(gateState.serveCount, Number(pack.serveCount) || 0);
    if (pack.t) gateState.t = Math.max(gateState.t, Number(pack.t) || 0);
  }

  function loadLocalGate() {
    try {
      applyGatePack(JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'));
    } catch (e) {}
  }

  function tierOf(kind, id) {
    var map = GATE[kind] || {};
    return map[id] || '';
  }

  function isGateUnlocked(tier) {
    return true;
  }

  function itemOpen(kind, id) {
    return isGateUnlocked(tierOf(kind, id));
  }

  function lockBadgeHtml(kind, id) {
    if (itemOpen(kind, id)) return '';
    return '<span class="lock-badge">' + LOCK_SVG + '</span>';
  }

  function lockClass(kind, id) {
    return itemOpen(kind, id) ? '' : ' locked';
  }

  function grantProgress(silent) {
    if (isEngageOn()) return;
    var PG = global.XhsProgressGate;
    var st = gateStats();
    var changed = false;
    if (!gateState.mid && PG && PG.met('mid', st)) {
      gateState.mid = true;
      changed = true;
      if (!silent) showToast('新款汤圆和碗碟已解锁');
    }
    if (!gateState.rare && PG && PG.met('rare', st)) {
      gateState.rare = true;
      changed = true;
      if (!silent) showToast('彩头款已解锁');
    }
    if (changed) {
      persistGate();
      renderRail();
      if (state.selectedItem) renderInspector(state.selectedItem);
      renderPosterThemes();
    }
  }

  function sheetOpen(el) {
    if (!el) return;
    el.hidden = false;
    el.classList.remove('is-closing');
    el.classList.remove('xhs-open');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        el.classList.add('xhs-open');
      });
    });
  }

  function sheetClose(el) {
    if (!el || el.hidden) return;
    el.classList.remove('xhs-open');
    el.classList.add('is-closing');
    if (gateCloseTimer) clearTimeout(gateCloseTimer);
    gateCloseTimer = setTimeout(function () {
      if (!el.classList.contains('xhs-open')) {
        el.hidden = true;
        el.classList.remove('is-closing');
      }
    }, 280);
  }

  function openProgressDialog(tier, name) {
    var PG = global.XhsProgressGate;
    var info = PG
      ? PG.copy(tier, { name: name || '新款', stats: gateStats() })
      : { title: '还差一点', desc: '再盛几颗就能打开新款。', cta: '知道了，继续玩' };
    var titleEl = document.getElementById('gateTitle');
    var descEl = document.getElementById('gateDesc');
    var okEl = document.getElementById('gateOk');
    if (titleEl) titleEl.textContent = info.title || '还差一点';
    if (descEl) descEl.textContent = info.desc || '';
    if (okEl) okEl.textContent = info.cta || '知道了，继续玩';
    sheetOpen(document.getElementById('gateDialog'));
  }

  function closeProgressDialog() {
    sheetClose(document.getElementById('gateDialog'));
  }

  function askGate(tier, name, onUnlocked) {
    if (typeof onUnlocked === 'function') onUnlocked();
  }

  function guardItem(kind, id, name, apply) {
    var tier = tierOf(kind, id);
    if (!tier || isGateUnlocked(tier)) {
      apply();
      return;
    }
    askGate(tier, name, apply);
  }

  loadLocalGate();
  if (global.XhsCloudSave && typeof global.XhsCloudSave.create === 'function') {
    cloudSave = global.XhsCloudSave.create({
      localKey: SAVE_KEY,
      collection: 'save',
      Cap: Cap,
      merge: function (localObj, cloudObj) {
        var a = localObj || {};
        var b = cloudObj || {};
        return (Number(b.t) || 0) > (Number(a.t) || 0) ? b : a;
      }
    });
    cloudSave.load().then(function (pack) {
      applyGatePack(pack);
      grantProgress(true);
      renderRail();
    }).catch(function () {});
  }

  function makeMiniExpressionSVG(exprId) {
    if (exprId === 'none') {
      return '<svg width="16" height="16" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="#9B826D" stroke-width="1.6" stroke-dasharray="2.5 2.5"/></svg>';
    }
    var inner = '';
    if (exprId === 'cozy') {
      inner = '<path d="M6.5 11.5c1-1.6 2.5-1.6 3.5 0M14 11.5c1-1.6 2.5-1.6 3.5 0" stroke="#3B2820" stroke-width="1.9" fill="none" stroke-linecap="round"/><path d="M10 14.8c.8.9 1.6.9 2 0 .4.9 1.2.9 2 0" stroke="#3B2820" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
    } else if (exprId === 'bean') {
      inner = '<circle cx="8.5" cy="11" r="1.9" fill="#3B2820"/><circle cx="15.5" cy="11" r="1.9" fill="#3B2820"/><path d="M9.8 14.8c1.2 1.2 3.2 1.2 4.4 0" stroke="#3B2820" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
    } else if (exprId === 'shy') {
      inner = '<circle cx="8.5" cy="11.5" r="2.1" fill="#3B2820"/><circle cx="15.5" cy="11.5" r="2.1" fill="#3B2820"/><path d="M10.5 16c1-.9 2-.9 3 0" stroke="#3B2820" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
    } else if (exprId === 'star') {
      inner = '<path d="M8.5 8.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8zM15.5 8.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z" fill="#3B2820"/><path d="M9.5 15c1.5 1.8 3.5 1.8 5 0z" fill="#E67A72"/>';
    } else if (exprId === 'wink') {
      inner = '<circle cx="8.5" cy="11" r="1.9" fill="#3B2820"/><path d="M13.8 11.2c1-1.5 2.4-1.5 3.4 0" stroke="#3B2820" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M9.8 14.5c1.2 1.2 3.2 1.2 4.4 0" stroke="#3B2820" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
    } else if (exprId === 'blush') {
      inner = '<circle cx="8.5" cy="11" r="1.7" fill="#3B2820"/><circle cx="15.5" cy="11" r="1.7" fill="#3B2820"/><circle cx="6" cy="14" r="2.2" fill="rgba(235,118,108,0.55)"/><circle cx="18" cy="14" r="2.2" fill="rgba(235,118,108,0.55)"/><path d="M11 14.2c1.2 0 1.2 1.8 0 1.8 1.2 0 1.2 1.8 0 1.8" stroke="#3B2820" stroke-width="1.4" fill="none" stroke-linecap="round"/>';
    } else if (exprId === 'cool') {
      inner = '<rect x="5" y="9" width="6" height="4" rx="1.2" fill="#241B17"/><rect x="13" y="9" width="6" height="4" rx="1.2" fill="#241B17"/><line x1="11" y1="10.5" x2="13" y2="10.5" stroke="#241B17" stroke-width="1.5"/><path d="M10.5 16c1.2.8 2.6.5 3.6-.4" stroke="#3B2820" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
    }
    return '<svg width="18" height="18" viewBox="0 0 24 24">' + inner + '</svg>';
  }

  function makeFoodIconSVG(item) {
    if (item.shape === 'dumpling') {
      var topEdge = item.pattern === 'cabbage-two-tone'
        ? '<path d="M5.5 20c0-6.2 5.6-10 12.5-10s12.5 3.8 12.5 10c-4-2-8-2.6-12.5-2.6S9.5 18 5.5 20z" fill="#639C53"/>'
        : '';
      var goldDots = item.pattern === 'ink-gold'
        ? '<circle cx="14" cy="19" r="1.1" fill="#E5BE5C"/><circle cx="22" cy="18" r="1.2" fill="#E5BE5C"/><circle cx="18" cy="22" r="0.9" fill="#E5BE5C"/>'
        : '';
      return '<svg width="36" height="36" viewBox="0 0 36 36">' +
        '<path d="M5 21c0-6.8 5.8-11 13-11s13 4.2 13 11c0 3.6-4.5 5.5-13 5.5S5 24.6 5 21z" fill="' + item.color + '" stroke="rgba(105,80,55,0.28)" stroke-width="1.2"/>' +
        topEdge +
        '<path d="M7.5 17.5c2-3.5 5.5-5.5 10.5-5.5s8.5 2 10.5 5.5" fill="none" stroke="' + item.accent + '" stroke-width="1.5" stroke-dasharray="2.5 2"/>' +
        goldDots +
        '</svg>';
    }
    if (item.shape === 'ingot') {
      return '<svg width="36" height="36" viewBox="0 0 36 36">' +
        '<ellipse cx="18" cy="17" rx="9" ry="7.5" fill="' + item.color + '" stroke="rgba(130,90,30,0.28)" stroke-width="1.1"/>' +
        '<path d="M6 19c1.5 5 5.8 7.5 12 7.5s10.5-2.5 12-7.5c-2.5 2-6.5 3-12 3s-9.5-1-12-3z" fill="' + item.accent + '"/>' +
        '</svg>';
    }

    var extraBehind = '';
    var accent = '';
    if (item.shape === 'bunny') {
      extraBehind = '<ellipse cx="13" cy="9" rx="3" ry="7" fill="' + item.color + '" stroke="rgba(110,82,56,0.2)" stroke-width="1" transform="rotate(-12 13 9)"/>' +
        '<ellipse cx="23" cy="9" rx="3" ry="7" fill="' + item.color + '" stroke="rgba(110,82,56,0.2)" stroke-width="1" transform="rotate(12 23 9)"/>' +
        '<ellipse cx="13" cy="9.2" rx="1.4" ry="4.5" fill="' + item.accent + '" transform="rotate(-12 13 9.2)"/>' +
        '<ellipse cx="23" cy="9.2" rx="1.4" ry="4.5" fill="' + item.accent + '" transform="rotate(12 23 9.2)"/>';
    } else if (item.shape === 'bear') {
      extraBehind = '<circle cx="10.5" cy="11.5" r="4.2" fill="' + item.color + '"/><circle cx="25.5" cy="11.5" r="4.2" fill="' + item.color + '"/>';
      accent = '<ellipse cx="18" cy="21.5" rx="4.2" ry="3" fill="' + item.accent + '"/>';
    } else if (item.pattern && item.pattern.indexOf('marble') === 0) {
      accent = '<path d="M9 16c4-3 8 3 18-1M8 22c5-2 10 3 19-1" fill="none" stroke="' + item.accent + '" stroke-width="2" stroke-linecap="round" opacity="0.58"/>';
    } else if (item.pattern === 'cocoa-speck') {
      accent = '<circle cx="14" cy="16" r="1.2" fill="#5D3D27"/><circle cx="22" cy="17" r="1.3" fill="#5D3D27"/><circle cx="17" cy="23" r="1.1" fill="#5D3D27"/>';
    } else if (item.shape === 'paw') {
      accent = '<circle cx="18" cy="21" r="4" fill="' + item.accent + '"/><circle cx="12.5" cy="15.5" r="2" fill="' + item.accent + '"/><circle cx="16.2" cy="13.2" r="2" fill="' + item.accent + '"/><circle cx="20.2" cy="13.2" r="2" fill="' + item.accent + '"/><circle cx="23.8" cy="15.5" r="2" fill="' + item.accent + '"/>';
    }
    return '<svg width="36" height="36" viewBox="0 0 36 36">' + extraBehind + '<circle cx="18" cy="19.5" r="10.8" fill="' + item.color + '" stroke="rgba(110,82,56,0.22)" stroke-width="1.1"/>' + accent + '</svg>';
  }

  function onThumbReady(cat, id, url) {
    var slot = elRail.querySelector('[data-thumb-key="' + cat + ':' + id + '"]');
    if (slot) {
      slot.innerHTML = '<img class="opt-3d-thumb" src="' + url + '" alt="" />';
    }
  }

  function renderRail() {
    elRail.innerHTML = '';
    var thumbs = SCN.getMenuThumbnails ? SCN.getMenuThumbnails() : { food: {}, bowl: {}, soup: {}, tag: {} };

    if (state.activeTab === 'tangyuan' || state.activeTab === 'dumpling') {
      var list = CFG.TANGYUAN_STYLES.filter(function (s) { return s.category === state.activeTab; });
      list.forEach(function (item) {
        var qty = state.styleCounts[item.id] || 0;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'opt-card' + (qty > 0 ? ' selected' : '') + lockClass('food', item.id);
        var imgUrl = thumbs.food && thumbs.food[item.id];
        var iconHtml = imgUrl
          ? '<img class="opt-3d-thumb" src="' + imgUrl + '" alt="" />'
          : makeFoodIconSVG(item);
        btn.innerHTML =
          lockBadgeHtml('food', item.id) +
          (qty > 0 ? '<span class="qty-badge">' + qty + '</span>' : '') +
          '<div class="opt-thumb-slot" data-thumb-key="food:' + item.id + '" style="width:44px;height:44px;display:grid;place-items:center">' + iconHtml + '</div>' +
          '<span class="opt-name">' + item.name + '</span>';

        btn.addEventListener('click', function () {
          AUD.unlock();
          triggerHaptic('light');
          guardItem('food', item.id, item.name, function () {
            SCN.addFood(item.id);
            gateState.serveCount += 1;
            persistGate();
            grantProgress(false);
          });
        });
        elRail.appendChild(btn);
      });
    } else if (state.activeTab === 'bowl') {
      CFG.BOWLS.forEach(function (bowl) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'opt-card' + (state.selectedBowl === bowl.id ? ' selected' : '') + lockClass('bowl', bowl.id);
        var imgUrl = thumbs.bowl && thumbs.bowl[bowl.id];
        var iconHtml = imgUrl
          ? '<img class="opt-3d-thumb" src="' + imgUrl + '" alt="" />'
          : '<div class="opt-swatch" style="background:linear-gradient(135deg,' + bowl.swatch[0] + ',' + bowl.swatch[1] + ')"></div>';
        btn.innerHTML =
          lockBadgeHtml('bowl', bowl.id) +
          '<div class="opt-thumb-slot" data-thumb-key="bowl:' + bowl.id + '" style="width:44px;height:44px;display:grid;place-items:center">' + iconHtml + '</div>' +
          '<span class="opt-name">' + bowl.name + '</span>';
        btn.addEventListener('click', function () {
          AUD.unlock();
          triggerHaptic('light');
          guardItem('bowl', bowl.id, bowl.name, function () {
            state.selectedBowl = bowl.id;
            SCN.setBowl(bowl.id);
            renderRail();
          });
        });
        elRail.appendChild(btn);
      });
    } else if (state.activeTab === 'soup') {
      CFG.SOUPS.forEach(function (soup) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'opt-card' + (state.selectedSoup === soup.id ? ' selected' : '') + lockClass('soup', soup.id);
        var imgUrl = thumbs.soup && thumbs.soup[soup.id];
        var iconHtml = imgUrl
          ? '<img class="opt-3d-thumb" src="' + imgUrl + '" alt="" />'
          : '<div class="opt-swatch" style="background:radial-gradient(circle at 35% 35%,' + soup.swatch[0] + ',' + soup.swatch[1] + ')"></div>';
        btn.innerHTML =
          lockBadgeHtml('soup', soup.id) +
          '<div class="opt-thumb-slot" data-thumb-key="soup:' + soup.id + '" style="width:44px;height:44px;display:grid;place-items:center">' + iconHtml + '</div>' +
          '<span class="opt-name">' + soup.name + '</span>';
        btn.addEventListener('click', function () {
          AUD.unlock();
          triggerHaptic('light');
          guardItem('soup', soup.id, soup.name, function () {
            state.selectedSoup = soup.id;
            SCN.setSoup(soup.id);
            renderRail();
          });
        });
        elRail.appendChild(btn);
      });
    } else if (state.activeTab === 'tag') {
      CFG.TAGS.forEach(function (tag) {
        var qty = state.tagCounts[tag.id] || 0;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'opt-card' + (qty > 0 ? ' selected' : '') + lockClass('tag', tag.id);
        var imgUrl = thumbs.tag && thumbs.tag[tag.id];
        var iconHtml = imgUrl
          ? '<img class="opt-3d-thumb" src="' + imgUrl + '" alt="" />'
          : '<div class="flag-preview" style="background:' + tag.bg + ';color:' + tag.fg + '">' + (tag.id === 'none' ? '清空' : tag.text.slice(0, 2)) + '</div>';
        btn.innerHTML =
          lockBadgeHtml('tag', tag.id) +
          (qty > 0 ? '<span class="qty-badge">' + qty + '</span>' : '') +
          '<div class="opt-thumb-slot" data-thumb-key="tag:' + tag.id + '" style="width:44px;height:44px;display:grid;place-items:center">' + iconHtml + '</div>' +
          '<span class="opt-name">' + (tag.id === 'none' ? '摘除全签' : tag.text) + '</span>';
        btn.addEventListener('click', function () {
          AUD.unlock();
          triggerHaptic('light');
          guardItem('tag', tag.id, tag.id === 'none' ? '摘除全签' : tag.text, function () {
            SCN.applyTagFromMenu(tag.id);
            if (state.selectedItem) renderInspector(state.selectedItem);
          });
        });
        elRail.appendChild(btn);
      });
    }

    if (SCN.requestThumbnailsForTab) {
      SCN.requestThumbnailsForTab(state.activeTab, onThumbReady);
    }
  }

  function renderInspector(item) {
    if (!item) {
      elInspector.classList.remove('open');
      state.selectedItem = null;
      return;
    }
    state.selectedItem = item;
    elInspectorName.textContent = item.style.name;

    elInspectorExprRow.innerHTML = '<span class="inspector-label">表情</span>';
    CFG.EXPRESSIONS.forEach(function (expr) {
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'expr-chip' + (item.exprId === expr.id ? ' selected' : '') + lockClass('expr', expr.id);
      chip.innerHTML = lockBadgeHtml('expr', expr.id) + makeMiniExpressionSVG(expr.id) + '<span>' + expr.name + '</span>';
      chip.addEventListener('click', function () {
        AUD.unlock();
        triggerHaptic('light');
        guardItem('expr', expr.id, expr.name, function () {
          SCN.updateItemExpression(item.uid, expr.id);
          renderInspector(item);
        });
      });
      elInspectorExprRow.appendChild(chip);
    });

    elInspectorTagRow.innerHTML = '<span class="inspector-label">吉签</span>';
    CFG.TAGS.forEach(function (tag) {
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'tag-pill-chip' + (item.tagId === tag.id ? ' selected' : '') + lockClass('tag', tag.id);
      chip.innerHTML = lockBadgeHtml('tag', tag.id) + tag.text;
      chip.addEventListener('click', function () {
        AUD.unlock();
        triggerHaptic('light');
        guardItem('tag', tag.id, tag.text, function () {
          SCN.updateItemTag(item.uid, tag.id);
          renderInspector(item);
        });
      });
      elInspectorTagRow.appendChild(chip);
    });

    elInspector.classList.add('open');
  }

  function showSpeechBubble(text, screenPos) {
    var b = document.createElement('div');
    b.className = 'speech-bubble';
    b.textContent = text;
    var clampedX = Math.max(70, Math.min(window.innerWidth - 70, screenPos.x));
    var clampedY = Math.max(120, Math.min(window.innerHeight - 250, screenPos.y));
    b.style.left = clampedX + 'px';
    b.style.top = clampedY + 'px';
    elBubbleLayer.appendChild(b);
    setTimeout(function () {
      if (b.parentNode) b.parentNode.removeChild(b);
    }, 1550);
  }

  function applyFireworksToggle(next, playSalvo) {
    state.fireworksOn = !!next;
    if (elBtnFireworks) elBtnFireworks.classList.toggle('is-off', !state.fireworksOn);
    if (elChkFireworks) elChkFireworks.checked = state.fireworksOn;
    if (SCN.setFireworksEnabled) SCN.setFireworksEnabled(state.fireworksOn);
    if (FX && FX.setEnabled) FX.setEnabled(state.fireworksOn);
    if (state.fireworksOn && playSalvo) {
      if (SCN.launchBowlFireworksSalvo) SCN.launchBowlFireworksSalvo();
      if (FX) FX.launchSalvo();
      AUD.playBurst(true);
    } else {
      AUD.playCeramicClink();
    }
  }

  function applySteamToggle(next) {
    state.steamOn = !!next;
    if (elBtnSteam) elBtnSteam.classList.toggle('is-off', !state.steamOn);
    if (elChkSteam) elChkSteam.checked = state.steamOn;
    if (SCN.setSteamEnabled) SCN.setSteamEnabled(state.steamOn);
    AUD.playCeramicClink();
  }

  document.getElementById('tab-row').addEventListener('click', function (e) {
    var btn = e.target.closest('.tab-btn');
    if (!btn) return;
    AUD.unlock();
    triggerHaptic('light');
    state.activeTab = btn.getAttribute('data-tab');
    document.querySelectorAll('.tab-btn').forEach(function (el) {
      el.classList.toggle('active', el === btn);
    });
    renderRail();
  });

  elBtnItemDelete.addEventListener('click', function () {
    if (!state.selectedItem) return;
    AUD.unlock();
    triggerHaptic('light');
    SCN.removeItem(state.selectedItem.uid);
  });

  elBtnItemClose.addEventListener('click', function () {
    SCN.clearSelection();
  });

  function openClearConfirm() {
    sheetOpen(document.getElementById('clearConfirmDialog'));
  }

  function closeClearConfirm() {
    sheetClose(document.getElementById('clearConfirmDialog'));
  }

  function doClearBowl() {
    closeClearConfirm();
    SCN.clearBowl();
    AUD.playCeramicClink();
    showToast('已清空暖碗');
  }

  elBtnClear.addEventListener('click', function () {
    AUD.unlock();
    triggerHaptic('medium');
    openClearConfirm();
  });

  if (elBtnFireworks) {
    elBtnFireworks.addEventListener('click', function () {
      AUD.unlock();
      triggerHaptic('light');
      applyFireworksToggle(!state.fireworksOn, true);
    });
  }

  if (elBtnSteam) {
    elBtnSteam.addEventListener('click', function () {
      AUD.unlock();
      triggerHaptic('light');
      applySteamToggle(!state.steamOn);
    });
  }

  if (elChkFireworks) {
    elChkFireworks.addEventListener('change', function () {
      AUD.unlock();
      applyFireworksToggle(!!elChkFireworks.checked, true);
    });
  }

  if (elChkSteam) {
    elChkSteam.addEventListener('change', function () {
      AUD.unlock();
      applySteamToggle(!!elChkSteam.checked);
    });
  }

  elBtnCam.addEventListener('click', function () {
    AUD.unlock();
    triggerHaptic('light');
    state.camPreset = (state.camPreset + 1) % camNames.length;
    SCN.resetCameraPreset(state.camPreset);
    elCamLabel.textContent = camNames[state.camPreset];
    AUD.playCeramicClink();
  });

  /* ── Playbook 统一分享 Dialog & 4 套海报背景实时切换 ─────────────── */

  function renderPosterThemes() {
    if (!elPosterThemes || !PST.getThemes) return;
    var themes = PST.getThemes();
    elPosterThemes.innerHTML = '';
    themes.forEach(function (th) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'poster-theme-btn' + (state.posterTheme === th.id ? ' active' : '') + lockClass('poster', th.id);
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', state.posterTheme === th.id ? 'true' : 'false');
      btn.innerHTML = lockBadgeHtml('poster', th.id) + '<span class="poster-theme-dot" style="background:' + th.swatch + '"></span><span>' + th.name + '</span>';
      btn.addEventListener('click', function () {
        if (state.posterTheme === th.id) return;
        AUD.unlock();
        AUD.playCeramicClink();
        triggerHaptic('light');
        guardItem('poster', th.id, th.name, function () {
          state.posterTheme = th.id;
          renderPosterThemes();
          regeneratePosterPreview();
        });
      });
      elPosterThemes.appendChild(btn);
    });
  }

  function regeneratePosterPreview() {
    if (!currentPosterSnap) return Promise.resolve('');
    var fxCanvas = (FX && state.fireworksOn) ? FX.getCanvas() : null;
    return PST.generateAsync(SCN.getCanvas(), currentPosterSnap, fxCanvas, state.posterTheme).then(function (dataUrl) {
      lastPosterDataUrl = dataUrl;
      if (elSharePosterImg) {
        elSharePosterImg.src = dataUrl;
        elSharePosterImg.hidden = false;
      }
      if (elSharePosterPh) elSharePosterPh.hidden = true;
      return dataUrl;
    });
  }

  function fallbackDownloadPoster(url) {
    if (!url) return;
    var a = document.createElement('a');
    a.href = url;
    a.download = 'winter-solstice-warm-bowl-2026.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('3:4 典藏海报已保存');
  }

  function savePosterToAlbum() {
    if (!lastPosterDataUrl) {
      showToast('海报还在生成中，请稍候');
      return;
    }
    triggerHaptic('medium');
    var tool = Cap && Cap.tool ? Cap.tool() : null;
    if (tool && typeof tool.saveImageToPhotosAlbum === 'function' && Cap && typeof Cap.toTempPath === 'function') {
      Cap.toTempPath(lastPosterDataUrl).then(function (fp) {
        var target = fp || lastPosterDataUrl;
        return Cap.call('saveImageToPhotosAlbum', { filePath: target });
      }).then(function () {
        showToast('已保存到手机相册');
      }).catch(function () {
        fallbackDownloadPoster(lastPosterDataUrl);
      });
      return;
    }
    fallbackDownloadPoster(lastPosterDataUrl);
  }

  function shareToFriend() {
    if (!lastPosterDataUrl) return;
    triggerHaptic('medium');
    if (Cap && Cap.share && Cap.has && Cap.has(['share'])) {
      Cap.share.imageFromDataUrl(lastPosterDataUrl).catch(function (err) {
        showToast(Cap.share.hint(err));
      });
      return;
    }
    fallbackDownloadPoster(lastPosterDataUrl);
  }

  function shareAsNote() {
    if (!lastPosterDataUrl) return;
    triggerHaptic('medium');
    var snap = currentPosterSnap || SCN.getSnapshotState();
    var title = '我的热乎汤圆饺 · ' + snap.soup.name;
    var content = '盛了 ' + snap.tangyuanCount + ' 颗手作团圆，愿你碗里有热气，心中有欢喜。 #热乎汤圆饺 #汤圆还是饺子';
    if (Cap && Cap.note && Cap.note.available()) {
      Cap.note.post({ dataUrl: lastPosterDataUrl, title: title, content: content }).catch(function (err) {
        showToast(Cap.note.hint(err));
      });
      return;
    }
    fallbackDownloadPoster(lastPosterDataUrl);
  }

  function shareAsComment() {
    if (!lastPosterDataUrl) return;
    triggerHaptic('medium');
    var snap = currentPosterSnap || SCN.getSnapshotState();
    var content = '晒一碗我的热乎汤圆饺：' + snap.soup.name + '，共盛 ' + snap.tangyuanCount + ' 颗！';
    if (Cap && Cap.comment && Cap.comment.available()) {
      Cap.comment.open({ content: content, images: [lastPosterDataUrl] }).catch(function () {
        fallbackDownloadPoster(lastPosterDataUrl);
      });
      return;
    }
    fallbackDownloadPoster(lastPosterDataUrl);
  }

  // Playbook XhsAppBind 回调钩子
  global.xhsGetSound = function () { return AUD.isEnabled(); };
  global.xhsSetSound = function (v) {
    AUD.setEnabled(!!v);
    if (v) {
      AUD.unlock();
      AUD.playCeramicClink();
    }
  };
  global.xhsGetMusic = function () { return AUD.isMusicEnabled ? AUD.isMusicEnabled() : true; };
  global.xhsSetMusic = function (v) {
    if (AUD.setMusicEnabled) AUD.setMusicEnabled(!!v);
  };

  function unlockAudioOnce() {
    AUD.unlock();
    document.removeEventListener('pointerdown', unlockAudioOnce, true);
    document.removeEventListener('touchstart', unlockAudioOnce, true);
  }
  document.addEventListener('pointerdown', unlockAudioOnce, true);
  document.addEventListener('touchstart', unlockAudioOnce, true);

  global.xhsPrepShare = function () {
    AUD.unlock();
    SCN.clearSelection();
    var snap = SCN.getSnapshotState();
    snap.fortune = CFG.FORTUNES[Math.floor(Math.random() * CFG.FORTUNES.length)];
    currentPosterSnap = snap;
    if (elSharePosterPh) elSharePosterPh.hidden = false;
    renderPosterThemes();
    regeneratePosterPreview();
    return true;
  };

  elBtnPoster.addEventListener('click', function () {
    AUD.unlock();
    AUD.playCeramicClink();
    triggerHaptic('medium');
    if (global.DemoUI && typeof global.DemoUI.openPoster === 'function') {
      global.DemoUI.openPoster();
    } else {
      global.xhsPrepShare();
    }
  });

  var btnSave = document.getElementById('xhsShareSave');
  if (btnSave) btnSave.addEventListener('click', savePosterToAlbum);

  if (Cap && Cap.window && typeof Cap.window.auto === 'function') {
    Cap.window.auto();
  }
  if (FX) FX.init(document.getElementById('fireworks-canvas'));

  SCN.init(document.getElementById('stage-wrap'), {
    onPoke: function (item, line, screenPos) {
      triggerHaptic('light');
      showSpeechBubble(line, screenPos);
    },
    onSelect: function (item) {
      renderInspector(item);
    },
    onDeselect: function () {
      renderInspector(null);
    },
    onCountChange: function (totalCount, styleCounts, tagCounts) {
      state.styleCounts = styleCounts || {};
      state.tagCounts = tagCounts || {};
      elCountPill.textContent = '已盛 ' + totalCount + ' 颗';
      renderRail();
    }
  });

  var gateOk = document.getElementById('gateOk');
  var gateMask = document.getElementById('gateMask');
  if (gateOk) gateOk.addEventListener('click', closeProgressDialog);
  if (gateMask) gateMask.addEventListener('click', closeProgressDialog);

  var clearOk = document.getElementById('clearConfirmOk');
  var clearCancel = document.getElementById('clearConfirmCancel');
  var clearMask = document.getElementById('clearConfirmMask');
  if (clearOk) clearOk.addEventListener('click', function () {
    AUD.unlock();
    triggerHaptic('medium');
    doClearBowl();
  });
  if (clearCancel) clearCancel.addEventListener('click', closeClearConfirm);
  if (clearMask) clearMask.addEventListener('click', closeClearConfirm);

  gateState.mid = true;
  gateState.rare = true;
  grantProgress(true);

  setTimeout(function () {
    if (elHint) elHint.classList.add('hidden');
  }, 6000);
})(window);
