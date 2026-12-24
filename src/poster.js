// 1080x1440 (3:4) Multi-Theme Collector Card Poster Exporter
// Supports 4 selectable poster themes: 翡翠流金 / 朱砂宫灯 / 雪夜松月 / 宣纸暖茶

window.TangyuanPoster = (function () {
  var loadedAssets = {};
  var readyPromise = null;

  var THEMES = [
    {
      id: 'emerald',
      name: '翡翠流金',
      assetKey: 'poster_bg',
      swatch: '#0F3C36',
      isLight: false,
      fallbackBg: ['#0B2825', '#0F1F29', '#081519'],
      frameOuter: 'rgba(232, 194, 114, 0.44)',
      frameInner: 'rgba(232, 194, 114, 0.18)',
      cornerStroke: 'rgba(234, 198, 122, 0.72)',
      cornerDot: '#F2CF84',
      headerMain: '#EED08B',
      headerSub: 'rgba(222, 206, 174, 0.72)',
      titleGrad: ['#FFF2C6', '#DFB45E'],
      metaText: 'rgba(232, 218, 192, 0.85)',
      tasteText: 'rgba(182, 224, 208, 0.82)',
      tagText: '#F2B86B',
      quoteBg: 'rgba(12, 34, 34, 0.74)',
      quoteBorder: 'rgba(236, 198, 118, 0.36)',
      quoteAccent: '#F2C974',
      quoteBody: '#FAF0DC',
      footerText: 'rgba(218, 192, 140, 0.68)',
      rimGrad: ['#F3D28B', '#A97F3A', '#F3D28B']
    },
    {
      id: 'crimson',
      name: '朱砂宫灯',
      assetKey: 'poster_bg_crimson',
      swatch: '#8B1E1A',
      isLight: false,
      fallbackBg: ['#5E1212', '#440C0E', '#2B0709'],
      frameOuter: 'rgba(246, 204, 122, 0.48)',
      frameInner: 'rgba(246, 204, 122, 0.2)',
      cornerStroke: 'rgba(248, 210, 132, 0.8)',
      cornerDot: '#FFE09E',
      headerMain: '#FCE0A2',
      headerSub: 'rgba(248, 214, 182, 0.76)',
      titleGrad: ['#FFF4D2', '#F0BE62'],
      metaText: 'rgba(250, 226, 198, 0.88)',
      tasteText: 'rgba(246, 208, 166, 0.82)',
      tagText: '#FFD678',
      quoteBg: 'rgba(54, 10, 12, 0.72)',
      quoteBorder: 'rgba(244, 198, 112, 0.42)',
      quoteAccent: '#F5C76C',
      quoteBody: '#FFF2DC',
      footerText: 'rgba(242, 204, 152, 0.72)',
      rimGrad: ['#FCE09B', '#B87C32', '#FCE09B']
    },
    {
      id: 'snow',
      name: '雪夜松月',
      assetKey: 'poster_bg_snow',
      swatch: '#1F3A5A',
      isLight: false,
      fallbackBg: ['#132742', '#1B3654', '#0E1C30'],
      frameOuter: 'rgba(218, 232, 248, 0.46)',
      frameInner: 'rgba(218, 232, 248, 0.18)',
      cornerStroke: 'rgba(232, 242, 255, 0.76)',
      cornerDot: '#FFE5A6',
      headerMain: '#EDF4FF',
      headerSub: 'rgba(208, 224, 244, 0.76)',
      titleGrad: ['#FFFFFF', '#CBE0FA'],
      metaText: 'rgba(226, 238, 252, 0.86)',
      tasteText: 'rgba(188, 222, 248, 0.84)',
      tagText: '#FFE094',
      quoteBg: 'rgba(14, 30, 52, 0.76)',
      quoteBorder: 'rgba(206, 226, 248, 0.36)',
      quoteAccent: '#FFE094',
      quoteBody: '#F4F8FF',
      footerText: 'rgba(210, 226, 246, 0.74)',
      rimGrad: ['#E8F1FC', '#8EAAC8', '#FFE4A8']
    },
    {
      id: 'cream',
      name: '宣纸暖茶',
      assetKey: 'poster_bg_cream',
      swatch: '#EFE6D5',
      isLight: true,
      fallbackBg: ['#F7F1E3', '#EFE5D0', '#E8DAC1'],
      frameOuter: 'rgba(166, 128, 86, 0.42)',
      frameInner: 'rgba(166, 128, 86, 0.18)',
      cornerStroke: 'rgba(182, 82, 60, 0.65)',
      cornerDot: '#C44A34',
      headerMain: '#5A3A28',
      headerSub: 'rgba(118, 86, 62, 0.76)',
      titleGrad: ['#4A281A', '#7A462C'],
      metaText: '#5F4332',
      tasteText: '#7A5B44',
      tagText: '#B83F2A',
      quoteBg: 'rgba(255, 252, 245, 0.82)',
      quoteBorder: 'rgba(176, 134, 86, 0.38)',
      quoteAccent: '#C44A34',
      quoteBody: '#3D261A',
      footerText: 'rgba(116, 86, 60, 0.72)',
      rimGrad: ['#D6B174', '#A67C46', '#D6B174']
    }
  ];

  function loadImage(src) {
    return new Promise(function (resolve) {
      if (!src) {
        resolve(null);
        return;
      }
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = src;
    });
  }

  function ensureAssets() {
    if (readyPromise) return readyPromise;
    var A = window.TANGYUAN_ASSETS || {};
    var keys = ['scene_bg', 'poster_bg', 'poster_bg_crimson', 'poster_bg_snow', 'poster_bg_cream', 'decor_steam'];
    readyPromise = Promise.all(keys.map(function (k) {
      return loadImage(A[k]).then(function (img) {
        loadedAssets[k] = img;
      });
    })).then(function () {
      return loadedAssets;
    });
    return readyPromise;
  }

  ensureAssets();

  function drawCover(ctx, img, dx, dy, dw, dh, alignY) {
    if (!img) return;
    var sw = img.naturalWidth || img.width;
    var sh = img.naturalHeight || img.height;
    if (!sw || !sh) return;
    var targetRatio = dw / dh;
    var srcRatio = sw / sh;
    var sx = 0, sy = 0, sWidth = sw, sHeight = sh;
    var ay = typeof alignY === 'number' ? alignY : 0.48;
    if (srcRatio > targetRatio) {
      sWidth = sh * targetRatio;
      sx = (sw - sWidth) * 0.5;
    } else {
      sHeight = sw / targetRatio;
      sy = (sh - sHeight) * ay;
    }
    ctx.drawImage(img, sx, sy, sWidth, sHeight, dx, dy, dw, dh);
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCorner(ctx, x, y, sx, sy, theme) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sx, sy);
    ctx.strokeStyle = theme.cornerStroke;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 26);
    ctx.lineTo(0, 0);
    ctx.lineTo(26, 0);
    ctx.stroke();
    ctx.fillStyle = theme.cornerDot;
    ctx.beginPath();
    ctx.arc(8, 8, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawGoldSeal(ctx, cx, cy, size) {
    ctx.save();
    ctx.translate(cx, cy);
    var half = size / 2;

    var sg = ctx.createLinearGradient(-half, -half, half, half);
    sg.addColorStop(0, '#D4573E');
    sg.addColorStop(1, '#992F20');
    drawRoundedRect(ctx, -half, -half, size, size, 12);
    ctx.fillStyle = sg;
    ctx.fill();

    drawRoundedRect(ctx, -half + 3, -half + 3, size - 6, size - 6, 9);
    ctx.strokeStyle = 'rgba(245, 211, 136, 0.85)';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = '#FCE6B4';
    ctx.font = '700 24px "Songti SC", "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('暖碗', 0, -14);
    ctx.fillText('典藏', 0, 14);
    ctx.restore();
  }

  function renderPoster(sceneCanvas, state, assets, fxCanvas, themeId) {
    var theme = THEMES.find(function (t) { return t.id === themeId; }) || THEMES[0];
    var W = 1080;
    var H = 1440;
    var canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext('2d');

    // 1. Selected Theme Backdrop
    var bgImg = assets[theme.assetKey];
    if (bgImg) {
      drawCover(ctx, bgImg, 0, 0, W, H, 0.5);
    } else {
      var bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, theme.fallbackBg[0]);
      bg.addColorStop(0.55, theme.fallbackBg[1]);
      bg.addColorStop(1, theme.fallbackBg[2]);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
    }

    // For light or busy bottoms, add subtle readability veil behind typography block
    if (!theme.isLight) {
      var botVeil = ctx.createLinearGradient(0, 940, 0, H);
      botVeil.addColorStop(0, 'rgba(6, 12, 18, 0.0)');
      botVeil.addColorStop(0.32, 'rgba(6, 12, 18, 0.56)');
      botVeil.addColorStop(1, 'rgba(6, 12, 18, 0.72)');
      ctx.fillStyle = botVeil;
      ctx.fillRect(0, 940, W, H - 940);
    }

    // Double collector frame
    ctx.strokeStyle = theme.frameOuter;
    ctx.lineWidth = 1.8;
    drawRoundedRect(ctx, 32, 32, W - 64, H - 64, 24);
    ctx.stroke();
    ctx.strokeStyle = theme.frameInner;
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, 44, 44, W - 88, H - 88, 18);
    ctx.stroke();

    drawCorner(ctx, 52, 52, 1, 1, theme);
    drawCorner(ctx, W - 52, 52, -1, 1, theme);
    drawCorner(ctx, 52, H - 52, 1, -1, theme);
    drawCorner(ctx, W - 52, H - 52, -1, -1, theme);

    // 2. Collector Card Header
    ctx.fillStyle = theme.headerMain;
    ctx.font = '600 22px "Songti SC", "Noto Serif SC", serif';
    ctx.textAlign = 'left';
    ctx.fillText('热乎汤圆饺  ·  二〇二六 暖碗夜宴', 78, 98);

    ctx.fillStyle = theme.headerSub;
    ctx.font = '400 17px "PingFang SC", sans-serif';
    ctx.fillText('LIMITED 3D COLLECTOR EDITION', 78, 128);

    drawGoldSeal(ctx, W - 116, 102, 76);

    // 3. Hero 3D Diorama Window
    var frameX = 68;
    var frameY = 166;
    var frameW = W - 136;
    var frameH = 790;

    ctx.save();
    ctx.shadowColor = theme.isLight ? 'rgba(68, 42, 18, 0.2)' : 'rgba(242, 198, 102, 0.25)';
    ctx.shadowBlur = 32;
    drawRoundedRect(ctx, frameX - 3, frameY - 3, frameW + 6, frameH + 6, 26);
    var rimGrad = ctx.createLinearGradient(frameX, frameY, frameX + frameW, frameY + frameH);
    rimGrad.addColorStop(0, theme.rimGrad[0]);
    rimGrad.addColorStop(0.5, theme.rimGrad[1]);
    rimGrad.addColorStop(1, theme.rimGrad[2]);
    ctx.fillStyle = rimGrad;
    ctx.fill();
    ctx.restore();

    ctx.save();
    drawRoundedRect(ctx, frameX, frameY, frameW, frameH, 23);
    ctx.clip();

    if (assets.scene_bg) {
      drawCover(ctx, assets.scene_bg, frameX, frameY, frameW, frameH, 0.56);
    } else {
      ctx.fillStyle = '#0D2624';
      ctx.fillRect(frameX, frameY, frameW, frameH);
    }

    if (fxCanvas) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      drawCover(ctx, fxCanvas, frameX, frameY, frameW, frameH, 0.40);
      ctx.restore();
    }

    if (sceneCanvas) {
      drawCover(ctx, sceneCanvas, frameX, frameY, frameW, frameH, 0.40);
    }

    if (assets.decor_steam && state.steamEnabled !== false) {
      ctx.save();
      ctx.globalAlpha = 0.34;
      ctx.drawImage(assets.decor_steam, frameX + frameW * 0.22, frameY + 60, frameW * 0.56, frameH * 0.54);
      ctx.restore();
    }

    var vig = ctx.createLinearGradient(0, frameY + frameH - 120, 0, frameY + frameH);
    vig.addColorStop(0, 'rgba(6, 18, 20, 0)');
    vig.addColorStop(1, 'rgba(6, 18, 20, 0.42)');
    ctx.fillStyle = vig;
    ctx.fillRect(frameX, frameY + frameH - 120, frameW, 120);

    ctx.restore();

    // 4. Typography
    var soupName = state.soup.name;
    var bowlName = state.bowl.name;
    var count = state.tangyuanCount;
    var titleText = state.topStyleName
      ? (soupName + ' · ' + state.topStyleName + '碗')
      : (soupName + ' · 专属暖碗');

    var tg = ctx.createLinearGradient(78, 990, 78, 1055);
    tg.addColorStop(0, theme.titleGrad[0]);
    tg.addColorStop(1, theme.titleGrad[1]);
    ctx.fillStyle = tg;
    ctx.font = '700 50px "Songti SC", "Noto Serif SC", serif';
    ctx.textAlign = 'left';
    ctx.fillText(titleText, 78, 1036);

    ctx.fillStyle = theme.metaText;
    ctx.font = '500 24px "Songti SC", "Noto Serif SC", serif';
    ctx.fillText(bowlName + '   ·   共盛 ' + count + ' 颗手作团圆', 78, 1084);

    var uniqueNames = (state.uniqueNames && state.uniqueNames.length > 0)
      ? state.uniqueNames.slice(0, 5)
      : ['热汤待盛'];
    ctx.fillStyle = theme.tasteText;
    ctx.font = '400 22px "PingFang SC", sans-serif';
    ctx.fillText('赏味：' + uniqueNames.join('  ·  '), 78, 1128);

    if (state.activeTags && state.activeTags.length > 0) {
      var flagStr = state.activeTags.slice(0, 4).map(function (t) { return '「' + t + '」'; }).join(' ');
      ctx.fillStyle = theme.tagText;
      ctx.font = '600 22px "Songti SC", "Noto Serif SC", serif';
      ctx.fillText('吉签：' + flagStr, 78, 1170);
    }

    // 5. Fortune Quote Panel
    var quoteY = 1208;
    drawRoundedRect(ctx, 74, quoteY, W - 148, 134, 16);
    ctx.fillStyle = theme.quoteBg;
    ctx.fill();
    ctx.strokeStyle = theme.quoteBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = theme.quoteAccent;
    ctx.fillRect(96, quoteY + 26, 4, 82);

    ctx.fillStyle = theme.quoteAccent;
    ctx.font = '600 21px "Songti SC", "Noto Serif SC", serif';
    ctx.fillText('今 日 暖 碗 签', 118, quoteY + 46);

    ctx.fillStyle = theme.quoteBody;
    ctx.font = '500 27px "Songti SC", "Noto Serif SC", serif';
    var verse = state.fortune || '人间小团圆，愿你碗里有热气，心中有欢喜。';
    var maxQuoteW = W - 240;
    if (ctx.measureText(verse).width > maxQuoteW) {
      var mid = Math.ceil(verse.length / 2);
      ctx.fillText(verse.slice(0, mid), 118, quoteY + 86);
      ctx.fillText(verse.slice(mid), 118, quoteY + 120);
    } else {
      ctx.fillText(verse, 118, quoteY + 96);
    }

    // 6. Footer Colophon
    ctx.fillStyle = theme.footerText;
    ctx.font = '400 19px "Songti SC", "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('热 乎 汤 圆 饺  ·  灯 火 可 亲 ， 岁 岁 团 圆', W / 2, 1384);

    return canvas.toDataURL('image/png');
  }

  function generate(sceneCanvas, state, fxCanvas, themeId) {
    return renderPoster(sceneCanvas, state, loadedAssets, fxCanvas, themeId);
  }

  function generateAsync(sceneCanvas, state, fxCanvas, themeId) {
    return ensureAssets().then(function (assets) {
      return renderPoster(sceneCanvas, state, assets, fxCanvas, themeId);
    });
  }

  return {
    getThemes: function () { return THEMES; },
    generate: generate,
    generateAsync: generateAsync,
    preload: ensureAssets
  };
})();
