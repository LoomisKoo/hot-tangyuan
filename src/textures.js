// Procedural Artisanal PBR Textures, Soup Depth, Two-Tone Cabbage Dumpling, Flag Calligraphy & Expressions

window.TangyuanTextures = (function () {
  var bowlCache = {};
  var soupCache = {};
  var faceCache = {};
  var foodTexCache = {};
  var flagTexCache = {};
  var steamTex = null;
  var woodTex = null;
  var linenTex = null;
  var mochiBumpTex = null;
  var shadowTex = null;

  function setSRGB(tex) {
    if ('colorSpace' in tex && THREE.SRGBColorSpace) {
      tex.colorSpace = THREE.SRGBColorSpace;
    } else if (THREE.sRGBEncoding) {
      tex.encoding = THREE.sRGBEncoding;
    }
    return tex;
  }

  function createStudioEnvMap(renderer) {
    var canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    var ctx = canvas.getContext('2d');

    var grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, '#E6D9C6');
    grad.addColorStop(0.35, '#D0BC9F');
    grad.addColorStop(0.62, '#AE9274');
    grad.addColorStop(0.85, '#785D44');
    grad.addColorStop(1.0, '#4B3626');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    var w1 = ctx.createRadialGradient(140, 74, 18, 140, 74, 130);
    w1.addColorStop(0, 'rgba(255, 245, 230, 0.72)');
    w1.addColorStop(0.55, 'rgba(248, 232, 208, 0.34)');
    w1.addColorStop(1, 'rgba(240, 220, 192, 0)');
    ctx.fillStyle = w1;
    ctx.fillRect(0, 0, 320, 220);

    var w2 = ctx.createRadialGradient(392, 88, 14, 392, 88, 95);
    w2.addColorStop(0, 'rgba(255, 226, 188, 0.42)');
    w2.addColorStop(1, 'rgba(255, 224, 180, 0)');
    ctx.fillStyle = w2;
    ctx.fillRect(280, 0, 232, 210);

    var tex = new THREE.CanvasTexture(canvas);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    setSRGB(tex);

    var pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    var envRT = pmrem.fromEquirectangular(tex);
    tex.dispose();
    pmrem.dispose();
    return envRT.texture;
  }

  function createFlagTexture(tagCfg) {
    if (flagTexCache[tagCfg.id]) return flagTexCache[tagCfg.id];
    var canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    var ctx = canvas.getContext('2d');

    ctx.fillStyle = tagCfg.bg;
    ctx.fillRect(0, 0, 256, 128);

    // Subtle rice-paper frame hairline
    ctx.strokeStyle = tagCfg.fg;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 236, 108);
    ctx.globalAlpha = 1.0;

    // Crisp Chinese calligraphy label
    ctx.fillStyle = tagCfg.fg;
    var fontSize = tagCfg.text.length <= 2 ? 54 : (tagCfg.text.length === 3 ? 46 : 40);
    ctx.font = '700 ' + fontSize + 'px "Songti SC", "Noto Serif SC", "PingFang SC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tagCfg.text, 128, 66);

    var tex = setSRGB(new THREE.CanvasTexture(canvas));
    tex.anisotropy = 4;
    flagTexCache[tagCfg.id] = tex;
    return tex;
  }

  function createSoupTexture(soupCfg) {
    if (soupCache[soupCfg.id]) return soupCache[soupCfg.id];
    var canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    var ctx = canvas.getContext('2d');

    var rg = ctx.createRadialGradient(256, 256, 24, 256, 256, 256);
    rg.addColorStop(0.0, soupCfg.deepColor);
    rg.addColorStop(0.58, soupCfg.color);
    rg.addColorStop(0.92, soupCfg.color);
    rg.addColorStop(1.0, soupCfg.deepColor);
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, 512, 512);

    for (var i = 0; i < 18; i++) {
      var ang = (i / 18) * Math.PI * 2;
      var rad = 60 + Math.random() * 145;
      var cx = 256 + Math.cos(ang) * rad;
      var cy = 256 + Math.sin(ang) * rad;
      var sw = ctx.createRadialGradient(cx, cy, 4, cx, cy, 38 + Math.random() * 44);
      sw.addColorStop(0, soupCfg.id === 'spicy-sour' ? 'rgba(240, 120, 56, 0.2)' : 'rgba(255, 250, 238, 0.14)');
      sw.addColorStop(1, 'rgba(255, 250, 238, 0.0)');
      ctx.fillStyle = sw;
      ctx.beginPath();
      ctx.arc(cx, cy, 85, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = 'rgba(255, 250, 240, 0.22)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(256, 256, 246, 0, Math.PI * 2);
    ctx.stroke();

    var tex = setSRGB(new THREE.CanvasTexture(canvas));
    tex.anisotropy = 4;
    soupCache[soupCfg.id] = tex;
    return tex;
  }

  function createMochiBumpTexture() {
    if (mochiBumpTex) return mochiBumpTex;
    var canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);

    for (var i = 0; i < 800; i++) {
      var x = Math.random() * 256;
      var y = Math.random() * 256;
      var r = 1.2 + Math.random() * 3.8;
      var v = 114 + Math.round(Math.random() * 28);
      ctx.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',0.28)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    mochiBumpTex = new THREE.CanvasTexture(canvas);
    mochiBumpTex.wrapS = THREE.RepeatWrapping;
    mochiBumpTex.wrapT = THREE.RepeatWrapping;
    mochiBumpTex.repeat.set(2, 2);
    return mochiBumpTex;
  }

  function createFoodColorTexture(styleCfg) {
    var key = styleCfg.id + '_v4';
    if (foodTexCache[key]) return foodTexCache[key];

    var canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    var ctx = canvas.getContext('2d');

    if (styleCfg.shape === 'dumpling' || styleCfg.shape === 'ingot') {
      var dg = ctx.createLinearGradient(0, 0, 0, 256);
      if (styleCfg.pattern === 'cabbage-two-tone') {
        // Two-tone Jade Cabbage Dumpling (翡翠百财饺: jade green pleated top -> creamy white belly!)
        dg.addColorStop(0.0, '#5E9B4C');
        dg.addColorStop(0.32, '#7AB567');
        dg.addColorStop(0.52, '#DCE6D4');
        dg.addColorStop(0.76, '#F2ECE0');
        dg.addColorStop(1.0, '#DFD4BF');
      } else if (styleCfg.pattern === 'ink-gold') {
        // Black squid-ink dumpling with subtle gold leaf flakes
        dg.addColorStop(0.0, '#494442');
        dg.addColorStop(0.55, '#373331');
        dg.addColorStop(1.0, '#272422');
      } else {
        var bCol = new THREE.Color(styleCfg.color);
        var dCol = bCol.clone().multiplyScalar(0.86);
        var lCol = bCol.clone().lerp(new THREE.Color('#FFFBF2'), 0.14);
        dg.addColorStop(0.0, '#' + lCol.getHexString());
        dg.addColorStop(0.5, '#' + bCol.getHexString());
        dg.addColorStop(1.0, '#' + dCol.getHexString());
      }
      ctx.fillStyle = dg;
      ctx.fillRect(0, 0, 512, 256);

      // Subtle pleated shadow accents along upper rim
      for (var px = 0; px < 512; px += 28) {
        var sg = ctx.createLinearGradient(px, 12, px + 14, 72);
        sg.addColorStop(0, styleCfg.pattern === 'ink-gold' ? 'rgba(0,0,0,0.28)' : 'rgba(105, 82, 54, 0.14)');
        sg.addColorStop(1, 'rgba(105, 82, 54, 0.0)');
        ctx.fillStyle = sg;
        ctx.fillRect(px, 12, 12, 62);
      }

      if (styleCfg.pattern === 'ink-gold') {
        for (var gf = 0; gf < 90; gf++) {
          ctx.fillStyle = 'rgba(235, 194, 96, ' + (0.35 + Math.random() * 0.5) + ')';
          ctx.fillRect(Math.random() * 512, 24 + Math.random() * 190, 2 + Math.random() * 4, 2 + Math.random() * 3);
        }
      }
    } else {
      var base = new THREE.Color(styleCfg.color);
      var darker = base.clone().multiplyScalar(0.91);
      var mg = ctx.createLinearGradient(0, 0, 0, 256);
      mg.addColorStop(0.0, '#' + base.getHexString());
      mg.addColorStop(0.65, '#' + base.getHexString());
      mg.addColorStop(1.0, '#' + darker.getHexString());
      ctx.fillStyle = mg;
      ctx.fillRect(0, 0, 512, 256);

      if (styleCfg.pattern && styleCfg.pattern.indexOf('marble') === 0) {
        var veinColor = 'rgba(72, 64, 58, 0.34)';
        if (styleCfg.pattern === 'marble-pink') veinColor = 'rgba(218, 128, 144, 0.32)';
        else if (styleCfg.pattern === 'marble-matcha') veinColor = 'rgba(84, 114, 58, 0.28)';
        else if (styleCfg.pattern === 'marble-taro') veinColor = 'rgba(132, 94, 156, 0.28)';

        ctx.strokeStyle = veinColor;
        ctx.lineCap = 'round';
        for (var v = 0; v < 9; v++) {
          ctx.lineWidth = 6 + Math.random() * 14;
          ctx.beginPath();
          var y0 = 28 + v * 22 + (Math.random() - 0.5) * 18;
          ctx.moveTo(0, y0);
          ctx.bezierCurveTo(
            140, y0 + (Math.random() - 0.5) * 75,
            340, y0 + (Math.random() - 0.5) * 75,
            512, y0
          );
          ctx.stroke();
        }
      } else if (styleCfg.pattern === 'cocoa-speck') {
        for (var sp = 0; sp < 420; sp++) {
          ctx.fillStyle = sp % 2 === 0 ? 'rgba(66, 38, 22, 0.26)' : 'rgba(230, 198, 166, 0.16)';
          ctx.beginPath();
          ctx.arc(Math.random() * 512, Math.random() * 256, 1.2 + Math.random() * 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      for (var k = 0; k < 220; k++) {
        ctx.fillStyle = 'rgba(130, 105, 80, 0.032)';
        ctx.beginPath();
        ctx.arc(Math.random() * 512, Math.random() * 256, 1.5 + Math.random() * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    var tex = setSRGB(new THREE.CanvasTexture(canvas));
    tex.anisotropy = 4;
    foodTexCache[key] = tex;
    return tex;
  }

  function createContactShadowTexture() {
    if (shadowTex) return shadowTex;
    var canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    var ctx = canvas.getContext('2d');
    var g = ctx.createRadialGradient(64, 64, 14, 64, 64, 62);
    g.addColorStop(0, 'rgba(68, 42, 18, 0.36)');
    g.addColorStop(0.55, 'rgba(84, 54, 28, 0.16)');
    g.addColorStop(1, 'rgba(84, 54, 28, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    shadowTex = new THREE.CanvasTexture(canvas);
    return shadowTex;
  }

  function createBowlTextures(bowl) {
    if (bowlCache[bowl.id]) return bowlCache[bowl.id];

    var w = 1024;
    var h = 512;
    var cCanvas = document.createElement('canvas');
    cCanvas.width = 512;
    cCanvas.height = 256;
    var ctx = cCanvas.getContext('2d');
    ctx.scale(0.5, 0.5);

    var bCanvas = document.createElement('canvas');
    bCanvas.width = 512;
    bCanvas.height = 256;
    var bctx = bCanvas.getContext('2d');
    bctx.scale(0.5, 0.5);

    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, w, h);

    for (var y = 0; y < h; y += 3) {
      var v = 123 + Math.round(Math.sin(y * 0.28) * 6 + (Math.random() - 0.5) * 4);
      bctx.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
      bctx.fillRect(0, y, w, 2);
    }

    var g = ctx.createLinearGradient(0, h, 0, 0);
    g.addColorStop(0.0, bowl.outerColor);
    g.addColorStop(0.68, bowl.outerColor);
    g.addColorStop(1.0, bowl.innerColor);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    if (bowl.id === 'cream-kiln' || bowl.id === 'warm-apricot') {
      var footG = ctx.createLinearGradient(0, h, 0, h - 80);
      footG.addColorStop(0, bowl.id === 'warm-apricot' ? '#7D5432' : '#AE8C69');
      footG.addColorStop(1, 'rgba(223,210,189,0)');
      ctx.fillStyle = footG;
      ctx.fillRect(0, h - 80, w, 80);

      var rimG = ctx.createLinearGradient(0, 0, 0, 38);
      rimG.addColorStop(0, bowl.rimColor);
      rimG.addColorStop(0.5, 'rgba(158,126,92,0.35)');
      rimG.addColorStop(1, 'rgba(223,210,189,0)');
      ctx.fillStyle = rimG;
      ctx.fillRect(0, 0, w, 38);

      for (var i = 0; i < 650; i++) {
        ctx.fillStyle = 'rgba(95, 66, 44, ' + (0.16 + Math.random() * 0.25) + ')';
        ctx.beginPath();
        ctx.arc(Math.random() * w, Math.random() * h, 0.7 + Math.random() * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (bowl.id === 'song-celadon') {
      ctx.strokeStyle = 'rgba(116, 134, 122, 0.28)';
      ctx.lineWidth = 1.15;
      bctx.strokeStyle = '#686868';
      bctx.lineWidth = 1.0;
      for (var c = 0; c < 95; c++) {
        var cx = Math.random() * w;
        var cy = 28 + Math.random() * (h - 60);
        ctx.beginPath();
        bctx.beginPath();
        ctx.moveTo(cx, cy);
        bctx.moveTo(cx, cy);
        var px = cx;
        var py = cy;
        for (var s = 0; s < 5; s++) {
          px += (Math.random() - 0.5) * 68;
          py += (Math.random() - 0.5) * 44;
          ctx.lineTo(px, py);
          bctx.lineTo(px, py);
        }
        ctx.stroke();
        bctx.stroke();
      }
      ctx.fillStyle = '#C49A52';
      ctx.fillRect(0, 0, w, 14);
    } else if (bowl.id === 'blue-white') {
      ctx.fillStyle = '#2F4D7D';
      ctx.fillRect(0, 0, w, 11);
      ctx.fillStyle = 'rgba(47, 77, 125, 0.75)';
      ctx.fillRect(0, 22, w, 4);
      ctx.fillRect(0, 148, w, 4);

      ctx.strokeStyle = 'rgba(44, 74, 122, 0.84)';
      ctx.fillStyle = 'rgba(54, 86, 134, 0.78)';
      ctx.lineWidth = 3.2;
      var motifCount = 12;
      var step = w / motifCount;
      for (var m = 0; m < motifCount; m++) {
        var mx = m * step + step * 0.5;
        var my = 86;
        ctx.beginPath();
        ctx.moveTo(m * step, my + 8);
        ctx.bezierCurveTo(mx - 20, my - 26, mx + 20, my + 34, (m + 1) * step, my + 8);
        ctx.stroke();

        for (var p = 0; p < 5; p++) {
          var ang = (p / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.ellipse(mx + Math.cos(ang) * 11, my - 6 + Math.sin(ang) * 11, 6.5, 4, ang, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#EAE6DD';
        ctx.beginPath();
        ctx.arc(mx, my - 6, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(54, 86, 134, 0.78)';

        ctx.beginPath();
        ctx.ellipse(mx - 26, my + 12, 9, 4, -0.45, 0, Math.PI * 2);
        ctx.ellipse(mx + 26, my + 10, 9, 4, 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (bowl.id === 'persimmon-red') {
      ctx.fillStyle = '#D4A85B';
      ctx.fillRect(0, 0, w, 15);
      for (var gIdx = 0; gIdx < 240; gIdx++) {
        ctx.fillStyle = 'rgba(235, 198, 118, ' + (0.22 + Math.random() * 0.45) + ')';
        ctx.fillRect(Math.random() * w, 18 + Math.random() * (h * 0.65), 1 + Math.random() * 2.2, 1 + Math.random() * 2);
      }
    } else if (bowl.id === 'sakura-glaze') {
      ctx.fillStyle = '#C78E97';
      ctx.fillRect(0, 0, w, 12);
      for (var sk = 0; sk < 220; sk++) {
        ctx.fillStyle = 'rgba(255, 245, 248, ' + (0.14 + Math.random() * 0.2) + ')';
        ctx.beginPath();
        ctx.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (bowl.id === 'dark-stone') {
      var drim = ctx.createLinearGradient(0, 0, 0, 36);
      drim.addColorStop(0, '#8D6F52');
      drim.addColorStop(0.55, 'rgba(130, 100, 74, 0.35)');
      drim.addColorStop(1, 'rgba(59, 50, 44, 0)');
      ctx.fillStyle = drim;
      ctx.fillRect(0, 0, w, 36);
      for (var ds = 0; ds < 700; ds++) {
        ctx.fillStyle = ds % 3 === 0 ? 'rgba(180, 148, 112, 0.16)' : 'rgba(22, 18, 15, 0.28)';
        ctx.beginPath();
        ctx.arc(Math.random() * w, Math.random() * h, 0.8 + Math.random() * 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    var map = setSRGB(new THREE.CanvasTexture(cCanvas));
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.ClampToEdgeWrapping;
    map.anisotropy = 4;

    var bumpMap = new THREE.CanvasTexture(bCanvas);
    bumpMap.wrapS = THREE.RepeatWrapping;
    bumpMap.wrapT = THREE.ClampToEdgeWrapping;

    var result = { map: map, bumpMap: bumpMap };
    bowlCache[bowl.id] = result;
    return result;
  }

  function createWoodTableTexture() {
    if (woodTex) return woodTex;
    var canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    var ctx = canvas.getContext('2d');

    ctx.fillStyle = '#7C563B';
    ctx.fillRect(0, 0, 1024, 1024);

    for (var y = 0; y < 1024; y += 2) {
      var wave = Math.sin(y * 0.015) * 9 + Math.sin(y * 0.045) * 3;
      var shade = 114 + Math.round(Math.sin((y + wave) * 0.068) * 14 + (Math.random() - 0.5) * 6);
      var r = Math.min(255, shade + 14);
      var g = Math.max(0, shade - 22);
      var b = Math.max(0, shade - 48);
      ctx.fillStyle = 'rgb(' + r + ',' + g + ',' + b + ')';
      ctx.fillRect(0, y, 1024, 2);
    }

    ctx.fillStyle = 'rgba(42, 24, 14, 0.28)';
    ctx.fillRect(0, 340, 1024, 2);
    ctx.fillRect(0, 684, 1024, 2);

    var rad = ctx.createRadialGradient(460, 440, 100, 512, 512, 620);
    rad.addColorStop(0, 'rgba(255, 232, 198, 0.16)');
    rad.addColorStop(0.6, 'rgba(255, 224, 184, 0.0)');
    rad.addColorStop(1, 'rgba(34, 20, 10, 0.36)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, 1024, 1024);

    woodTex = setSRGB(new THREE.CanvasTexture(canvas));
    woodTex.anisotropy = 4;
    return woodTex;
  }

  function createLinenCoasterTexture() {
    if (linenTex) return linenTex;
    var canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    var ctx = canvas.getContext('2d');

    ctx.fillStyle = '#D5C7B1';
    ctx.fillRect(0, 0, 512, 512);

    for (var i = 0; i < 512; i += 4) {
      ctx.fillStyle = i % 8 === 0 ? 'rgba(130, 106, 80, 0.18)' : 'rgba(250, 244, 234, 0.14)';
      ctx.fillRect(i, 0, 2, 512);
      ctx.fillRect(0, i, 512, 2);
    }

    ctx.strokeStyle = 'rgba(128, 100, 74, 0.42)';
    ctx.lineWidth = 3;
    ctx.setLineDash([9, 7]);
    ctx.beginPath();
    ctx.arc(256, 256, 228, 0, Math.PI * 2);
    ctx.stroke();

    linenTex = setSRGB(new THREE.CanvasTexture(canvas));
    linenTex.anisotropy = 4;
    return linenTex;
  }

  function createFaceTexture(exprId, moodOverride) {
    var key = (moodOverride || exprId) + '_v4';
    if (faceCache[key]) return faceCache[key];

    var canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    var ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 512, 512);

    var mode = moodOverride || exprId;
    if (mode === 'none') {
      var emptyTex = setSRGB(new THREE.CanvasTexture(canvas));
      faceCache[key] = emptyTex;
      return emptyTex;
    }

    var ink = '#3B261D';

    function drawBlush(lx, rx, y, radius, alpha) {
      [lx, rx].forEach(function (bx) {
        var rg = ctx.createRadialGradient(bx, y, 4, bx, y, radius);
        rg.addColorStop(0, 'rgba(235, 118, 108, ' + alpha + ')');
        rg.addColorStop(0.55, 'rgba(235, 134, 122, ' + (alpha * 0.45) + ')');
        rg.addColorStop(1, 'rgba(235, 134, 122, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.ellipse(bx, y, radius * 1.15, radius * 0.78, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    function drawStar(cx, cy, rOuter, rInner) {
      ctx.beginPath();
      for (var i = 0; i < 8; i++) {
        var r = i % 2 === 0 ? rOuter : rInner;
        var a = (i * Math.PI) / 4 - Math.PI / 2;
        var px = cx + Math.cos(a) * r;
        var py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (mode === 'poked') {
      drawBlush(146, 366, 286, 52, 0.72);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.moveTo(158, 214); ctx.lineTo(198, 240); ctx.lineTo(158, 266);
      ctx.moveTo(354, 214); ctx.lineTo(314, 240); ctx.lineTo(354, 266);
      ctx.stroke();
      ctx.fillStyle = '#E06E66';
      ctx.beginPath();
      ctx.ellipse(256, 294, 16, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 10;
      ctx.stroke();
    } else if (mode === 'cozy') {
      drawBlush(148, 364, 276, 48, 0.56);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 15;
      ctx.beginPath();
      ctx.arc(182, 250, 26, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(330, 250, 26, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(240, 278, 16, 0.15 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(272, 278, 16, 0.1 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    } else if (mode === 'bean') {
      drawBlush(146, 366, 278, 44, 0.52);
      ctx.fillStyle = ink;
      [184, 328].forEach(function (ex) {
        ctx.beginPath();
        ctx.ellipse(ex, 236, 22, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(ex - 7, 226, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(ex + 6, 243, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = ink;
      });
      ctx.strokeStyle = ink;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(256, 272, 22, 0.18 * Math.PI, 0.82 * Math.PI);
      ctx.stroke();
    } else if (mode === 'shy') {
      drawBlush(144, 368, 282, 54, 0.66);
      ctx.fillStyle = ink;
      [182, 330].forEach(function (ex) {
        ctx.beginPath();
        ctx.ellipse(ex, 242, 25, 29, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(ex - 8, 230, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(ex + 7, 250, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = ink;
      });
      ctx.strokeStyle = ink;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(154, 200); ctx.lineTo(192, 188);
      ctx.moveTo(358, 200); ctx.lineTo(320, 188);
      ctx.stroke();
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.arc(256, 298, 16, Math.PI * 1.18, Math.PI * 1.82);
      ctx.stroke();
    } else if (mode === 'star') {
      drawBlush(146, 366, 278, 48, 0.54);
      ctx.fillStyle = ink;
      [182, 330].forEach(function (ex) {
        ctx.beginPath();
        ctx.arc(ex, 236, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFE48C';
        drawStar(ex, 236, 17, 6);
        ctx.fillStyle = ink;
      });
      ctx.fillStyle = '#E2746A';
      ctx.beginPath();
      ctx.arc(256, 274, 22, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 10;
      ctx.stroke();
    } else if (mode === 'wink') {
      drawBlush(146, 366, 278, 46, 0.52);
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.ellipse(182, 236, 22, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(175, 226, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 15;
      ctx.beginPath();
      ctx.arc(330, 246, 24, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(256, 270, 22, 0.12 * Math.PI, 0.88 * Math.PI);
      ctx.stroke();
      ctx.fillStyle = '#E87E7A';
      ctx.beginPath();
      ctx.ellipse(268, 294, 11, 13, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 8;
      ctx.stroke();
    } else if (mode === 'blush') {
      drawBlush(140, 372, 274, 58, 0.78);
      ctx.fillStyle = ink;
      [184, 328].forEach(function (ex) {
        ctx.beginPath();
        ctx.arc(ex, 236, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(ex - 5, 229, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = ink;
      });
      // Cute tiny '3' pout lips
      ctx.strokeStyle = ink;
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.arc(256, 274, 12, -0.45 * Math.PI, 0.45 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(256, 294, 12, -0.45 * Math.PI, 0.45 * Math.PI);
      ctx.stroke();
    } else if (mode === 'cool') {
      // Cool dark sunglasses + confident smirk!
      ctx.fillStyle = '#241B17';
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(126, 206, 112, 64, 18) : ctx.rect(126, 206, 112, 64);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(274, 206, 112, 64, 18) : ctx.rect(274, 206, 112, 64);
      ctx.fill();
      // Bridge
      ctx.strokeStyle = '#241B17';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(234, 228); ctx.lineTo(278, 228);
      ctx.stroke();
      // Lens glare stripes
      ctx.strokeStyle = 'rgba(255, 250, 238, 0.42)';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(148, 254); ctx.lineTo(174, 220);
      ctx.moveTo(296, 254); ctx.lineTo(322, 220);
      ctx.stroke();
      // Smirk
      ctx.strokeStyle = ink;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(256, 286, 24, 0.1 * Math.PI, 0.65 * Math.PI);
      ctx.stroke();
    }

    var tex = setSRGB(new THREE.CanvasTexture(canvas));
    tex.anisotropy = 4;
    faceCache[key] = tex;
    return tex;
  }

  function createSteamTexture() {
    if (steamTex) return steamTex;
    var canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    var ctx = canvas.getContext('2d');
    var g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
    g.addColorStop(0, 'rgba(255, 250, 242, 0.32)');
    g.addColorStop(0.5, 'rgba(255, 246, 236, 0.11)');
    g.addColorStop(1, 'rgba(255, 246, 236, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    steamTex = setSRGB(new THREE.CanvasTexture(canvas));
    return steamTex;
  }

  return {
    createStudioEnvMap: createStudioEnvMap,
    createFlagTexture: createFlagTexture,
    createSoupTexture: createSoupTexture,
    createMochiBumpTexture: createMochiBumpTexture,
    createFoodColorTexture: createFoodColorTexture,
    createContactShadowTexture: createContactShadowTexture,
    createBowlTextures: createBowlTextures,
    createWoodTableTexture: createWoodTableTexture,
    createLinenCoasterTexture: createLinenCoasterTexture,
    createFaceTexture: createFaceTexture,
    createSteamTexture: createSteamTexture
  };
})();
