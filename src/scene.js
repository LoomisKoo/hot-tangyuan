// Three.js 3D Ceramic Tea-House Stage — 10 Opaque Cute Tangyuan, 8 Dumplings & 3D Bamboo Blessing Flags

window.TangyuanScene = (function () {
  var CFG = window.TANGYUAN_CONFIG;
  var TEX = window.TangyuanTextures;
  var AUD = window.TangyuanAudio;

  var container, renderer, scene, camera, envMap;
  var bowlGroup, bowlMesh, soupMesh, soupGeo, garnishGroup, steamGroup, rippleGroup, selectRing, bowlFwGroup, bowlFwLight;
  var foods = [];
  var ripples = [];
  var steamSprites = [];
  var garnishes = [];
  var bowlFwRockets = [];
  var bowlFwBursts = [];
  var bowlFwTimer = 1.4;
  var MIN_CAM_DIST = 5.0;
  var MAX_CAM_DIST = 17.5;
  var activePointers = {};
  var pinchStartDist = 0;
  var pinchStartCamDist = 0;

  var currentBowl = CFG.BOWLS[0];
  var currentSoup = CFG.SOUPS[0];
  var selectedUid = null;
  var fireworksEnabled = true;
  var steamEnabled = true;
  var settleTimer = 0.0;

  var FOV_DEG = 34;
  var camAzimuth = 0.0;
  var camPolar = 0.84;
  var targetAzimuth = 0.0;
  var targetPolar = 0.84;
  var basePresetDist = 7.8;
  var camDist = 14.0;
  var targetDist = 14.0;
  var camLookAt = new THREE.Vector3(0, -0.22, 0.12);

  var raycaster = new THREE.Raycaster();
  var isDragging = false;
  var dragMode = null;
  var lastPointer = { x: 0, y: 0 };
  var downPointer = { x: 0, y: 0 };
  var downTime = 0;
  var swirlCooldown = 0;
  var swirlVel = 0;
  var flagCycleIdx = 0;

  var soupBaseY = 1.06;
  var bowlInnerR = 1.82;

  var callbacks = {
    onPoke: null,
    onSelect: null,
    onDeselect: null,
    onCountChange: null
  };

  var clock = new THREE.Clock();
  var nextUid = 1;

  function computeFullBowlDist(presetBase) {
    var w = container ? (container.clientWidth || window.innerWidth) : window.innerWidth;
    var h = container ? (container.clientHeight || window.innerHeight) : window.innerHeight;
    var aspect = w / Math.max(1, h);
    var tanHalfV = Math.tan((FOV_DEG * 0.5) * Math.PI / 180);
    var requiredHalfW = aspect < 0.85 ? 2.28 : 2.16;
    var distForWidth = requiredHalfW / (tanHalfV * Math.max(0.36, aspect));
    camLookAt.y = aspect < 0.85 ? 0.28 : 0.22;
    return Math.max(presetBase, distForWidth);
  }

  function init(el, cbs) {
    container = el;
    callbacks = Object.assign(callbacks, cbs || {});

    var w = container.clientWidth || window.innerWidth;
    var h = container.clientHeight || window.innerHeight;

    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    } else if (THREE.sRGBEncoding) {
      renderer.outputEncoding = THREE.sRGBEncoding;
    }
    container.appendChild(renderer.domElement);

    scene = new THREE.Scene();

    camera = new THREE.PerspectiveCamera(FOV_DEG, w / h, 0.1, 60);
    camDist = computeFullBowlDist(basePresetDist);
    targetDist = camDist;
    updateCameraTransform();

    envMap = TEX.createStudioEnvMap(renderer);
    scene.environment = envMap;

    setupLights();
    setupTableAndProps();

    bowlGroup = new THREE.Group();
    scene.add(bowlGroup);

    garnishGroup = new THREE.Group();
    scene.add(garnishGroup);

    rippleGroup = new THREE.Group();
    scene.add(rippleGroup);

    steamGroup = new THREE.Group();
    scene.add(steamGroup);

    bowlFwGroup = new THREE.Group();
    scene.add(bowlFwGroup);

    bowlFwLight = new THREE.PointLight('#FFD782', 0, 8.5);
    bowlFwLight.position.set(0, 2.4, 0);
    scene.add(bowlFwLight);

    buildSelectionRing();
    buildBowl(currentBowl);
    buildSoup(currentSoup);
    buildSteam();

    // Seed an inviting Winter Solstice bowl (Tangyuan + Dumplings + 2 festive bamboo flags!)
    var starters = [
      { styleId: 'bunny-mochi', exprId: 'bean', fillingId: 'redbean', tagId: 'fu', x: -0.58, z: 0.42 },
      { styleId: 'marble-sesame', exprId: 'none', fillingId: 'sesame', tagId: 'none', x: 0.56, z: 0.36 },
      { styleId: 'dumpling-cabbage', exprId: 'cozy', fillingId: 'pork-broth', tagId: 'rich', x: -0.52, z: -0.45 },
      { styleId: 'dumpling-ingot', exprId: 'star', fillingId: 'gold-fortune', tagId: 'none', x: 0.48, z: -0.48 },
      { styleId: 'bear-mochi', exprId: 'cozy', fillingId: 'custard', tagId: 'none', x: 0.02, z: 0.04 }
    ];
    starters.forEach(function (s) {
      addFood(s.styleId, s.exprId, s.fillingId, { x: s.x, z: s.z, tagId: s.tagId, silent: true, instant: true, skipNotify: true });
    });

    // Paint Frame 1 immediately before any UI/thumbnail work!
    renderer.render(scene, camera);
    notifyCounts();

    bindEvents();
    animate();
  }

  function setupLights() {
    // Warm winter afternoon window sunlight matching scene_bg.jpg (coming from upper-right)
    var hemi = new THREE.HemisphereLight('#FFEFC8', '#143836', 0.7);
    scene.add(hemi);

    var key = new THREE.DirectionalLight('#FFE9C6', 1.24);
    key.position.set(5.4, 8.6, 3.4);
    key.castShadow = true;
    key.shadow.mapSize.width = 1024;
    key.shadow.mapSize.height = 1024;
    key.shadow.camera.near = 2;
    key.shadow.camera.far = 22;
    var d = 5.0;
    key.shadow.camera.left = -d;
    key.shadow.camera.right = d;
    key.shadow.camera.top = d;
    key.shadow.camera.bottom = -d;
    key.shadow.bias = -0.0005;
    key.shadow.radius = 5;
    scene.add(key);

    var rimLeft = new THREE.PointLight('#FFBE63', 0.92, 20);
    rimLeft.position.set(-4.6, 4.2, -3.2);
    scene.add(rimLeft);

    var rimRight = new THREE.PointLight('#74DFC0', 0.58, 18);
    rimRight.position.set(4.4, 3.0, -3.6);
    scene.add(rimRight);
  }

  function createJadeTexture() {
    var c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(256, 256, 30, 256, 256, 256);
    g.addColorStop(0, '#134640');
    g.addColorStop(0.55, '#0D3531');
    g.addColorStop(1, '#082321');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle organic dark-emerald jade veins
    for (var i = 0; i < 48; i++) {
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(62, 148, 132, 0.14)' : 'rgba(5, 22, 20, 0.22)';
      ctx.lineWidth = 2 + Math.random() * 7;
      ctx.beginPath();
      var x = Math.random() * 512;
      var y = Math.random() * 512;
      ctx.moveTo(x, y);
      for (var s = 0; s < 4; s++) {
        x += (Math.random() - 0.5) * 140;
        y += (Math.random() - 0.5) * 140;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    // Delicate gold-dust flecks in jade
    for (var k = 0; k < 70; k++) {
      ctx.fillStyle = 'rgba(232, 194, 114, ' + (0.08 + Math.random() * 0.16) + ')';
      ctx.beginPath();
      ctx.arc(Math.random() * 512, Math.random() * 512, 0.8 + Math.random() * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
    var tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createGoldFiligreeTextures() {
    var c = document.createElement('canvas');
    c.width = 1024;
    c.height = 128;
    var ctx = c.getContext('2d');
    var b = document.createElement('canvas');
    b.width = 1024;
    b.height = 128;
    var bctx = b.getContext('2d');

    // Antique brushed brass base
    var grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, '#E9C67A');
    grad.addColorStop(0.5, '#C49848');
    grad.addColorStop(1, '#8C6628');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 128);

    bctx.fillStyle = '#404040';
    bctx.fillRect(0, 0, 1024, 128);

    // Repeating carved cloud-scroll filigree motif
    var repeats = 16;
    var segW = 1024 / repeats;
    for (var i = 0; i < repeats; i++) {
      var ox = i * segW;
      // Recessed dark antique channel
      ctx.strokeStyle = 'rgba(72, 46, 14, 0.55)';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(ox, 64);
      ctx.bezierCurveTo(ox + segW * 0.25, 22, ox + segW * 0.75, 106, ox + segW, 64);
      ctx.stroke();

      // Raised bright gold scroll
      ctx.strokeStyle = '#F7DA96';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(ox, 64);
      ctx.bezierCurveTo(ox + segW * 0.25, 22, ox + segW * 0.75, 106, ox + segW, 64);
      ctx.stroke();

      bctx.strokeStyle = '#F0F0F0';
      bctx.lineWidth = 6;
      bctx.beginPath();
      bctx.moveTo(ox, 64);
      bctx.bezierCurveTo(ox + segW * 0.25, 22, ox + segW * 0.75, 106, ox + segW, 64);
      bctx.stroke();

      // Center embossed bead
      ctx.fillStyle = '#FCE6AE';
      ctx.beginPath();
      ctx.arc(ox + segW * 0.5, 64, 7, 0, Math.PI * 2);
      ctx.fill();
      bctx.fillStyle = '#FFFFFF';
      bctx.beginPath();
      bctx.arc(ox + segW * 0.5, 64, 8, 0, Math.PI * 2);
      bctx.fill();
    }

    var map = new THREE.CanvasTexture(c);
    map.wrapS = THREE.RepeatWrapping;
    map.repeat.set(2, 1);
    if (THREE.SRGBColorSpace) map.colorSpace = THREE.SRGBColorSpace;
    var bump = new THREE.CanvasTexture(b);
    bump.wrapS = THREE.RepeatWrapping;
    bump.repeat.set(2, 1);
    return { map: map, bump: bump };
  }

  function setupTableAndProps() {
    // Real 3D Carved Emerald-Jade & Brushed-Gold Pedestal — 100% perspective-locked & parallel with bowl foot (y = 0.04)
    var pedGroup = new THREE.Group();
    var jadeTex = createJadeTexture();
    var filigree = createGoldFiligreeTextures();

    var jadeMat = new THREE.MeshPhysicalMaterial({
      map: jadeTex,
      roughness: 0.2,
      metalness: 0.06,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
      envMapIntensity: 0.9
    });

    var goldMat = new THREE.MeshStandardMaterial({
      color: '#DFB664',
      roughness: 0.26,
      metalness: 0.84,
      envMapIntensity: 1.1
    });

    var filigreeMat = new THREE.MeshStandardMaterial({
      map: filigree.map,
      bumpMap: filigree.bump,
      bumpScale: 0.028,
      roughness: 0.3,
      metalness: 0.82,
      envMapIntensity: 1.05
    });

    // 1. Polished jade top deck (top surface sits at y = 0.04, flush with ceramic bowl foot!)
    var deck = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.64, 0.12, 96), jadeMat);
    deck.position.y = -0.03;
    deck.receiveShadow = true;
    deck.castShadow = true;
    pedGroup.add(deck);

    // 2. Ornate carved brushed-gold filigree rim band around the deck
    var band = new THREE.Mesh(new THREE.CylinderGeometry(1.68, 1.68, 0.13, 96, 1, true), filigreeMat);
    band.position.y = -0.04;
    band.castShadow = true;
    pedGroup.add(band);

    // Upper & lower beveled gold molding rings
    var topRim = new THREE.Mesh(new THREE.TorusGeometry(1.64, 0.028, 16, 96), goldMat);
    topRim.rotation.x = Math.PI / 2;
    topRim.position.y = 0.04;
    pedGroup.add(topRim);

    var botRim = new THREE.Mesh(new THREE.TorusGeometry(1.66, 0.026, 16, 96), goldMat);
    botRim.rotation.x = Math.PI / 2;
    botRim.position.y = -0.12;
    pedGroup.add(botRim);

    // 3. Sculpted stepped dark-jade & obsidian pedestal foot
    var footPts = [
      new THREE.Vector2(0.0, -0.52),
      new THREE.Vector2(1.08, -0.52),
      new THREE.Vector2(1.12, -0.48),
      new THREE.Vector2(1.02, -0.38),
      new THREE.Vector2(0.94, -0.28),
      new THREE.Vector2(1.42, -0.20),
      new THREE.Vector2(1.62, -0.10),
      new THREE.Vector2(0.0, -0.10)
    ];
    var footMesh = new THREE.Mesh(new THREE.LatheGeometry(footPts, 80), jadeMat);
    footMesh.castShadow = true;
    footMesh.receiveShadow = true;
    pedGroup.add(footMesh);

    // Gleaming brushed-gold bottom foot trim ring
    var footGold = new THREE.Mesh(new THREE.TorusGeometry(1.10, 0.026, 14, 80), goldMat);
    footGold.rotation.x = Math.PI / 2;
    footGold.position.y = -0.49;
    pedGroup.add(footGold);

    scene.add(pedGroup);

    // Soft contact AO shadow right on top of the jade deck under the bowl foot (y = 0.043)
    var aoCanvas = document.createElement('canvas');
    aoCanvas.width = 256;
    aoCanvas.height = 256;
    var actx = aoCanvas.getContext('2d');
    var grad = actx.createRadialGradient(128, 128, 22, 128, 128, 122);
    grad.addColorStop(0, 'rgba(3, 14, 12, 0.62)');
    grad.addColorStop(0.5, 'rgba(4, 18, 16, 0.34)');
    grad.addColorStop(0.8, 'rgba(4, 18, 16, 0.1)');
    grad.addColorStop(1, 'rgba(4, 18, 16, 0)');
    actx.fillStyle = grad;
    actx.fillRect(0, 0, 256, 256);
    var aoTex = new THREE.CanvasTexture(aoCanvas);
    var bowlAO = new THREE.Mesh(
      new THREE.PlaneGeometry(2.35, 2.35),
      new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false })
    );
    bowlAO.rotation.x = -Math.PI / 2;
    bowlAO.position.set(0, 0.043, 0);
    scene.add(bowlAO);

    // Soft ground shadow under the entire jade pedestal base (y = -0.645)
    var baseAO = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 3.6),
      new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, opacity: 0.72, depthWrite: false })
    );
    baseAO.rotation.x = -Math.PI / 2;
    baseAO.position.set(0, -0.525, 0);
    scene.add(baseAO);
  }

  function buildSelectionRing() {
    var ringGeo = new THREE.RingGeometry(0.46, 0.56, 44);
    ringGeo.rotateX(-Math.PI / 2);
    var ringMat = new THREE.MeshBasicMaterial({
      color: '#F6C860',
      transparent: true,
      opacity: 0.92,
      depthWrite: false
    });
    selectRing = new THREE.Mesh(ringGeo, ringMat);
    selectRing.visible = false;
    scene.add(selectRing);
  }

  function applySelectionHighlight(item, active) {
    if (!item || !item.mesh) return;
    item.mesh.traverse(function (ch) {
      if (!ch.isMesh || ch === item.faceMesh) return;
      if (item.flagMesh && (ch === item.flagMesh || ch.parent === item.flagMesh)) return;
      var mat = ch.material;
      if (mat && mat.emissive) {
        mat.emissive.set(active ? '#E59A32' : '#000000');
        mat.emissiveIntensity = active ? 0.30 : 0.0;
      }
    });
  }

  function assignLayersAndRelax(iterations) {
    var liftTable = [0.0, 0.34, 0.64, 0.90];
    for (var i = 0; i < foods.length; i++) {
      var f = foods[i];
      var layer = Math.floor(i / 7);
      f.layer = layer;
      f.targetLift = liftTable[Math.min(layer, liftTable.length - 1)];
      f.layerMaxR = Math.max(0.72, bowlInnerR - f.radius * 0.86 - 0.06 - layer * 0.24);
    }

    var iters = iterations || 4;
    for (var iter = 0; iter < iters; iter++) {
      for (var a = 0; a < foods.length; a++) {
        var ta = foods[a];
        for (var b = a + 1; b < foods.length; b++) {
          var tb = foods[b];
          if (ta.layer !== tb.layer) continue;
          var dx = tb.x - ta.x;
          var dz = tb.z - ta.z;
          var d = Math.sqrt(dx * dx + dz * dz);
          if (d < 0.0001) {
            dx = 0.02 * ((b % 2 === 0) ? 1 : -1);
            dz = 0.02 * ((a % 2 === 0) ? 1 : -1);
            d = Math.sqrt(dx * dx + dz * dz);
          }
          var minDist = (ta.radius + tb.radius) * 0.88;
          if (d < minDist) {
            var overlap = minDist - d;
            if (overlap > 0.003) {
              var push = overlap * 0.36;
              var ux = dx / d;
              var uz = dz / d;
              ta.x -= ux * push;
              ta.z -= uz * push;
              tb.x += ux * push;
              tb.z += uz * push;
            }
          }
        }
      }

      for (var ci = 0; ci < foods.length; ci++) {
        var fc = foods[ci];
        var maxR = fc.layerMaxR;
        var distC = Math.sqrt(fc.x * fc.x + fc.z * fc.z);
        if (distC > maxR && maxR > 0.1) {
          var nx = fc.x / distC;
          var nz = fc.z / distC;
          fc.x = nx * maxR;
          fc.z = nz * maxR;
          fc.vx *= 0.2;
          fc.vz *= 0.2;
        }
      }
    }
  }

  function createBowlMesh(bowlCfg) {
    var pts = [
      new THREE.Vector2(0.0, 0.04),
      new THREE.Vector2(1.08, 0.04),
      new THREE.Vector2(1.14, 0.04),
      new THREE.Vector2(1.18, 0.2),
      new THREE.Vector2(1.52, 0.44),
      new THREE.Vector2(1.9, 0.8),
      new THREE.Vector2(2.12, 1.18),
      new THREE.Vector2(2.18, 1.45),
      new THREE.Vector2(2.12, 1.52),
      new THREE.Vector2(2.03, 1.5),
      new THREE.Vector2(1.97, 1.24),
      new THREE.Vector2(1.78, 0.82),
      new THREE.Vector2(1.36, 0.42),
      new THREE.Vector2(0.76, 0.24),
      new THREE.Vector2(0.0, 0.21)
    ];

    var geo = new THREE.LatheGeometry(pts, 96);
    var texPack = TEX.createBowlTextures(bowlCfg);

    var mat = new THREE.MeshPhysicalMaterial({
      map: texPack.map,
      color: new THREE.Color('#FFFFFF'),
      bumpMap: texPack.bumpMap,
      bumpScale: 0.009,
      roughness: bowlCfg.roughness,
      metalness: 0.02,
      clearcoat: bowlCfg.clearcoat,
      clearcoatRoughness: bowlCfg.clearcoatRoughness,
      envMapIntensity: 0.78
    });

    var mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  function buildBowl(bowlCfg) {
    currentBowl = bowlCfg;
    if (bowlMesh) {
      bowlGroup.remove(bowlMesh);
      bowlMesh.geometry.dispose();
      bowlMesh.material.dispose();
    }

    bowlMesh = createBowlMesh(bowlCfg);
    bowlGroup.add(bowlMesh);
  }

  function buildSoup(soupCfg) {
    currentSoup = soupCfg;
    if (soupMesh) {
      scene.remove(soupMesh);
      soupGeo.dispose();
      soupMesh.material.dispose();
    }

    soupGeo = new THREE.CircleGeometry(1.95, 64);
    soupGeo.rotateX(-Math.PI / 2);

    var soupMat = new THREE.MeshPhysicalMaterial({
      map: TEX.createSoupTexture(soupCfg),
      color: new THREE.Color('#FFFFFF'),
      roughness: 0.2,
      metalness: 0.0,
      clearcoat: 0.56,
      clearcoatRoughness: 0.2,
      transparent: true,
      opacity: soupCfg.opacity,
      envMapIntensity: 0.78
    });

    soupMesh = new THREE.Mesh(soupGeo, soupMat);
    soupMesh.position.y = soupBaseY;
    soupMesh.receiveShadow = true;
    soupMesh.name = 'soup-surface';
    scene.add(soupMesh);

    rebuildGarnishes(soupCfg);
  }

  function createTinyOsmanthusFlower() {
    var g = new THREE.Group();
    var mat = new THREE.MeshStandardMaterial({ color: '#DFA02B', roughness: 0.58 });
    for (var p = 0; p < 4; p++) {
      var a = (p / 4) * Math.PI * 2;
      var petal = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 5), mat);
      petal.scale.set(1.3, 0.35, 0.85);
      petal.position.set(Math.cos(a) * 0.018, 0, Math.sin(a) * 0.018);
      petal.rotation.y = -a;
      g.add(petal);
    }
    return g;
  }

  function rebuildGarnishes(soupCfg) {
    while (garnishGroup.children.length > 0) {
      garnishGroup.remove(garnishGroup.children[0]);
    }
    garnishes = [];

    var count = soupCfg.garnish === 'osmanthus' ? 28 : (soupCfg.garnish === 'scallion' ? 24 : 15);
    for (var i = 0; i < count; i++) {
      var ang = Math.random() * Math.PI * 2;
      var rad = 0.28 + Math.sqrt(Math.random()) * 1.48;
      var mesh;

      if (soupCfg.garnish === 'osmanthus') {
        if (i % 3 === 0) {
          var rMat = new THREE.MeshStandardMaterial({
            color: '#FBF5E8',
            roughness: 0.5,
            transparent: true,
            opacity: 0.72
          });
          mesh = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), rMat);
          mesh.scale.set(1.65, 0.3, 0.75);
        } else {
          mesh = createTinyOsmanthusFlower();
        }
      } else if (soupCfg.garnish === 'ginger') {
        var isJujube = i < 4;
        var jGeo = isJujube ? new THREE.CylinderGeometry(0.13, 0.13, 0.024, 18) : new THREE.SphereGeometry(0.04, 8, 6);
        var jMat = new THREE.MeshStandardMaterial({
          color: isJujube ? '#8F2920' : '#CC3B23',
          roughness: 0.5
        });
        mesh = new THREE.Mesh(jGeo, jMat);
        if (!isJujube) mesh.scale.set(1.5, 0.5, 0.82);
      } else if (soupCfg.garnish === 'scallion') {
        var isRing = i % 3 !== 0;
        var scGeo = isRing ? new THREE.TorusGeometry(0.04, 0.014, 8, 14) : new THREE.SphereGeometry(0.02, 6, 5);
        if (isRing) scGeo.rotateX(Math.PI / 2);
        var scMat = new THREE.MeshStandardMaterial({
          color: isRing ? '#4D8A3E' : '#F3DFB4',
          roughness: 0.55
        });
        mesh = new THREE.Mesh(scGeo, scMat);
      } else if (soupCfg.garnish === 'taro') {
        var sGeo = new THREE.SphereGeometry(0.036, 10, 8);
        var sMat = new THREE.MeshStandardMaterial({
          color: '#FBF7F2',
          roughness: 0.38,
          transparent: true,
          opacity: 0.7
        });
        mesh = new THREE.Mesh(sGeo, sMat);
        mesh.scale.set(1.1, 0.42, 1.1);
      } else {
        var mGeo = new THREE.SphereGeometry(0.04, 8, 6);
        var mMat = new THREE.MeshStandardMaterial({
          color: i % 4 === 0 ? '#DCA334' : '#EEF4E4',
          roughness: 0.65,
          transparent: true,
          opacity: 0.72
        });
        mesh = new THREE.Mesh(mGeo, mMat);
        mesh.scale.set(1.3, 0.24, 1.0);
      }

      mesh.position.set(Math.cos(ang) * rad, soupBaseY + 0.012, Math.sin(ang) * rad);
      mesh.rotation.y = Math.random() * Math.PI * 2;
      garnishGroup.add(mesh);
      garnishes.push({
        mesh: mesh,
        angle: ang,
        radius: rad,
        phase: Math.random() * Math.PI * 2,
        speed: 0.06 + Math.random() * 0.06
      });
    }
  }

  function buildSteam() {
    var tex = TEX.createSteamTexture();
    if (window.TANGYUAN_ASSETS && window.TANGYUAN_ASSETS.decor_steam) {
      var img = new Image();
      img.onload = function () {
        var photoTex = new THREE.Texture(img);
        photoTex.needsUpdate = true;
        steamSprites.forEach(function (st) {
          st.sprite.material.map = photoTex;
          st.sprite.material.needsUpdate = true;
        });
      };
      img.src = window.TANGYUAN_ASSETS.decor_steam;
    }
    for (var i = 0; i < 7; i++) {
      var mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: 0.0,
        depthWrite: false
      });
      var sp = new THREE.Sprite(mat);
      var s = 1.25 + Math.random() * 0.75;
      sp.scale.set(s, s, 1);
      steamGroup.add(sp);
      steamSprites.push({
        sprite: sp,
        life: Math.random(),
        speed: 0.11 + Math.random() * 0.07,
        baseX: (Math.random() - 0.5) * 1.65,
        baseZ: (Math.random() - 0.5) * 1.45,
        drift: (Math.random() - 0.5) * 0.28,
        baseScale: s
      });
    }
  }

  // Miniature 3D Bamboo Skewer + Festive Blessing Flag (吉祥语竹签小旗)
  function createBlessingFlagMesh(tagCfg, anchorY) {
    var g = new THREE.Group();

    // Natural tapered bamboo skewer
    var stickMat = new THREE.MeshStandardMaterial({ color: '#D3AE78', roughness: 0.72 });
    var stick = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.014, 0.56, 8), stickMat);
    stick.position.y = 0.25;
    stick.castShadow = true;
    g.add(stick);

    // Crisp rice-paper calligraphy pennant flag
    var flagGeo = new THREE.PlaneGeometry(0.46, 0.23);
    var flagMat = new THREE.MeshStandardMaterial({
      map: TEX.createFlagTexture(tagCfg),
      roughness: 0.78,
      metalness: 0.0,
      side: THREE.DoubleSide
    });
    var flag = new THREE.Mesh(flagGeo, flagMat);
    flag.position.set(0.22, 0.41, 0.0);
    flag.castShadow = true;
    g.add(flag);

    g.position.set(0.06, anchorY, -0.02);
    g.rotation.z = -0.14;
    g.rotation.y = -0.08;
    return g;
  }

  function createPleatedDumplingGeometry(r) {
    var geo = new THREE.SphereGeometry(1, 64, 42);
    var pos = geo.attributes.position;

    for (var i = 0; i < pos.count; i++) {
      var x = pos.getX(i);
      var y = pos.getY(i);
      var z = pos.getZ(i);

      var nx = x * 1.42;
      var ny = y * 0.84;
      var nz = z * 0.72;

      var ridgeT = Math.max(0, (y - 0.1) / 0.9);
      var pinch = ridgeT * ridgeT;
      nz *= (1.0 - 0.78 * pinch);
      ny += 0.26 * pinch * (1.0 - 0.48 * x * x);

      var pleatPhase = x * Math.PI * 4.5;
      var pleatMask = pinch * Math.max(0, 1.0 - Math.pow(Math.abs(x), 3.2));
      nz += Math.sin(pleatPhase) * 0.11 * pleatMask;
      ny += Math.cos(pleatPhase) * 0.036 * pleatMask;

      nz -= 0.3 * (x * x);

      if (y < 0.22) {
        var belly = Math.cos(x * Math.PI * 0.48) * (1.0 - Math.abs(y + 0.14));
        nz += Math.max(0, belly) * 0.18 * (z > 0 ? 1 : -0.55);
      }

      pos.setXYZ(i, nx * r * 0.9, ny * r * 0.9, nz * r * 0.9);
    }

    geo.computeVertexNormals();
    return geo;
  }

  function createIngotDumplingGeometry(r) {
    var geo = new THREE.SphereGeometry(1, 56, 36);
    var pos = geo.attributes.position;

    for (var i = 0; i < pos.count; i++) {
      var x = pos.getX(i);
      var y = pos.getY(i);
      var z = pos.getZ(i);

      var nx = x * 1.18;
      var ny = y * 0.8;
      var nz = z * 0.86;

      var topT = Math.max(0, (y - 0.24) / 0.76);
      nz *= (1.0 - 0.42 * topT * topT);
      ny += 0.12 * topT * topT;

      if (z < -0.1) {
        nz += 0.12 * (1.0 - x * x) * Math.max(0, -z);
      }

      pos.setXYZ(i, nx * r * 0.94, ny * r * 0.94, nz * r * 0.94);
    }
    geo.computeVertexNormals();
    return geo;
  }

  function createFoodMesh(styleCfg, exprId, skipShadow) {
    var root = new THREE.Group();
    var r = styleCfg.radius;
    var bump = TEX.createMochiBumpTexture();
    var colorMap = TEX.createFoodColorTexture(styleCfg);

    var bodyMat = new THREE.MeshPhysicalMaterial({
      map: colorMap,
      color: new THREE.Color('#FFFFFF'),
      bumpMap: bump,
      bumpScale: 0.008,
      roughness: 0.62,
      metalness: 0.0,
      clearcoat: 0.18,
      clearcoatRoughness: 0.48,
      envMapIntensity: 0.46
    });

    var bodyGeo;
    if (styleCfg.shape === 'dumpling') {
      bodyGeo = createPleatedDumplingGeometry(r);
    } else if (styleCfg.shape === 'ingot') {
      bodyGeo = createIngotDumplingGeometry(r);
    } else if (styleCfg.shape === 'paw') {
      bodyGeo = new THREE.SphereGeometry(r, 44, 30);
      var pawPos = bodyGeo.attributes.position;
      for (var pi = 0; pi < pawPos.count; pi++) {
        var px = pawPos.getX(pi);
        var py = pawPos.getY(pi);
        var pz = pawPos.getZ(pi);
        var pAng = Math.atan2(pz, px);
        var frontMask = pz < 0 ? Math.min(1, -pz / r) : 0;
        var toeWave = 1.0 + 0.045 * Math.cos(8 * pAng) * frontMask;
        pawPos.setXYZ(pi, px * 1.06 * toeWave, py * 0.66, pz * 1.02 * toeWave);
      }
      bodyGeo.computeVertexNormals();
    } else {
      bodyGeo = new THREE.SphereGeometry(r, 44, 32);
      bodyGeo.scale(1.0, 0.85, 1.0);
    }

    var bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    root.add(bodyMesh);

    // Cute sculpted mochi details (opaque handmade rice-dough charm)
    if (styleCfg.shape === 'ingot') {
      var wingCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-r * 0.9, 0.04, -0.05),
        new THREE.Vector3(-r * 0.66, -0.1, 0.35),
        new THREE.Vector3(0, -0.14, 0.43),
        new THREE.Vector3(r * 0.66, -0.1, 0.35),
        new THREE.Vector3(r * 0.9, 0.04, -0.05)
      ]);
      var wingMesh = new THREE.Mesh(new THREE.TubeGeometry(wingCurve, 28, r * 0.15, 12, false), bodyMat);
      wingMesh.castShadow = true;
      root.add(wingMesh);
    } else if (styleCfg.shape === 'paw') {
      var padMat = new THREE.MeshStandardMaterial({
        color: styleCfg.accent,
        roughness: 0.62,
        bumpMap: bump,
        bumpScale: 0.005
      });
      var palm = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 14), padMat);
      palm.scale.set(1.22, 0.38, 0.96);
      palm.position.set(0, r * 0.63, 0.07);
      root.add(palm);

      var toes = [[-0.21, -0.11], [-0.075, -0.185], [0.075, -0.185], [0.21, -0.11]];
      toes.forEach(function (tPos) {
        var toe = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 10), padMat);
        toe.scale.set(0.95, 0.44, 1.12);
        toe.position.set(tPos[0], r * 0.62, tPos[1]);
        root.add(toe);
      });
    } else if (styleCfg.shape === 'bunny') {
      // Soft rounded mochi bunny ears nestled smoothly into top-back
      var innerPinkMat = new THREE.MeshStandardMaterial({ color: styleCfg.accent, roughness: 0.68 });
      [-1, 1].forEach(function (side) {
        var ear = new THREE.Mesh(new THREE.SphereGeometry(0.115, 18, 14), bodyMat);
        ear.scale.set(0.75, 1.85, 0.56);
        ear.position.set(side * 0.165, r * 0.82, -0.05);
        ear.rotation.z = -side * 0.24;
        ear.rotation.x = -0.18;
        ear.castShadow = true;
        root.add(ear);

        var inner = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 10), innerPinkMat);
        inner.scale.set(0.68, 1.55, 0.32);
        inner.position.set(side * 0.162, r * 0.81, -0.005);
        inner.rotation.z = -side * 0.24;
        inner.rotation.x = -0.16;
        root.add(inner);
      });
    } else if (styleCfg.shape === 'bear') {
      // Cute rounded teddy-bear mochi ears + soft cream muzzle pad
      var innerBearMat = new THREE.MeshStandardMaterial({ color: '#9E714C', roughness: 0.72 });
      [-1, 1].forEach(function (side) {
        var bEar = new THREE.Mesh(new THREE.SphereGeometry(0.125, 18, 14), bodyMat);
        bEar.scale.set(1.0, 0.96, 0.62);
        bEar.position.set(side * 0.28, r * 0.62, -0.04);
        bEar.castShadow = true;
        root.add(bEar);

        var bIn = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 10), innerBearMat);
        bIn.scale.set(1.0, 0.96, 0.35);
        bIn.position.set(side * 0.28, r * 0.61, 0.015);
        root.add(bIn);
      });
      var muzzle = new THREE.Mesh(
        new THREE.SphereGeometry(0.135, 18, 14),
        new THREE.MeshStandardMaterial({ color: styleCfg.accent, roughness: 0.68 })
      );
      muzzle.scale.set(1.18, 0.85, 0.55);
      muzzle.position.set(0, -0.02, r * 0.88);
      root.add(muzzle);
    }

    // Curved front-upper face decal
    var faceGeo;
    if (styleCfg.shape === 'dumpling') {
      faceGeo = new THREE.SphereGeometry(r * 0.72, 24, 16, Math.PI * 0.24, Math.PI * 0.52, Math.PI * 0.28, Math.PI * 0.44);
      faceGeo.scale(1.18, 0.82, 0.84);
      faceGeo.translate(0, -0.02, r * 0.14);
    } else if (styleCfg.shape === 'ingot') {
      faceGeo = new THREE.SphereGeometry(r * 0.92, 24, 16, Math.PI * 0.24, Math.PI * 0.52, Math.PI * 0.24, Math.PI * 0.45);
      faceGeo.scale(1.12, 0.78, 0.86);
    } else {
      faceGeo = new THREE.SphereGeometry(r * 1.022, 24, 18, Math.PI * 0.24, Math.PI * 0.52, Math.PI * 0.2, Math.PI * 0.48);
      if (styleCfg.shape === 'paw') {
        faceGeo.scale(1.06, 0.66, 1.02);
      } else {
        faceGeo.scale(1.0, 0.85, 1.0);
      }
    }

    var faceMat = new THREE.MeshBasicMaterial({
      map: TEX.createFaceTexture(exprId),
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1
    });
    var faceMesh = new THREE.Mesh(faceGeo, faceMat);
    faceMesh.visible = exprId !== 'none';
    root.add(faceMesh);

    var shadowMesh = null;
    if (!skipShadow) {
      var shadowGeo = new THREE.PlaneGeometry(r * 2.35, r * 2.35);
      shadowGeo.rotateX(-Math.PI / 2);
      var shadowMat = new THREE.MeshBasicMaterial({
        map: TEX.createContactShadowTexture(),
        transparent: true,
        depthWrite: false
      });
      shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
      scene.add(shadowMesh);
    }

    return { root: root, bodyMesh: bodyMesh, faceMesh: faceMesh, shadowMesh: shadowMesh };
  }

  function setFlagOnItem(item, tagId) {
    if (item.flagMesh) {
      item.mesh.remove(item.flagMesh);
      item.flagMesh = null;
    }
    item.tagId = tagId || 'none';
    if (item.tagId === 'none') return;

    var tagCfg = CFG.TAGS.find(function (t) { return t.id === item.tagId; });
    if (!tagCfg) return;

    var anchorY = item.radius * (item.style.shape === 'paw' ? 0.56 : 0.72);
    var flagMesh = createBlessingFlagMesh(tagCfg, anchorY);
    flagMesh.traverse(function (ch) {
      ch.userData.foodUid = item.uid;
    });
    item.mesh.add(flagMesh);
    item.flagMesh = flagMesh;
  }

  function addFood(styleId, exprId, fillingId, opts) {
    opts = opts || {};
    var styleCfg = CFG.TANGYUAN_STYLES.find(function (s) { return s.id === styleId; }) || CFG.TANGYUAN_STYLES[0];
    var finalFillingId = fillingId || styleCfg.defaultFilling || CFG.FILLINGS[0].id;
    var fillingCfg = CFG.FILLINGS.find(function (f) { return f.id === finalFillingId; }) || CFG.FILLINGS[0];
    var finalExpr = exprId !== undefined ? exprId : (styleCfg.defaultExpr || 'cozy');

    var built = createFoodMesh(styleCfg, finalExpr);

    var x = typeof opts.x === 'number' ? opts.x : (Math.random() - 0.5) * 1.6;
    var z = typeof opts.z === 'number' ? opts.z : (Math.random() - 0.5) * 1.6;
    var rDist = Math.sqrt(x * x + z * z);
    var maxR = bowlInnerR - styleCfg.radius - 0.14;
    if (rDist > maxR && maxR > 0.1) {
      x = (x / rDist) * maxR;
      z = (z / rDist) * maxR;
    }

    var restY = soupBaseY + styleCfg.radius * 0.22;
    var startY = opts.instant ? restY : (restY + 0.88);

    built.root.position.set(x, startY, z);
    built.root.rotation.y = (Math.random() - 0.5) * 0.55;
    scene.add(built.root);

    var item = {
      uid: nextUid++,
      style: styleCfg,
      exprId: finalExpr,
      filling: fillingCfg,
      tagId: 'none',
      flagMesh: null,
      mesh: built.root,
      bodyMesh: built.bodyMesh,
      faceMesh: built.faceMesh,
      shadowMesh: built.shadowMesh,
      x: x,
      y: startY,
      z: z,
      vx: 0,
      vy: opts.instant ? 0 : -4.2,
      vz: 0,
      restY: restY,
      layer: 0,
      layerMaxR: maxR,
      crowdLift: 0,
      targetLift: 0,
      selectedBoost: 1.0,
      radius: styleCfg.radius,
      phase: Math.random() * Math.PI * 2,
      baseTiltX: styleCfg.shape === 'dumpling' ? 0.28 : 0.0,
      squish: 0,
      squishVel: 0,
      pokedTimer: 0,
      burst: false,
      splashed: !!opts.instant
    };

    built.root.userData.foodUid = item.uid;
    built.root.traverse(function (child) {
      child.userData.foodUid = item.uid;
    });

    if (opts.tagId && opts.tagId !== 'none') {
      setFlagOnItem(item, opts.tagId);
    }

    foods.push(item);
    assignLayersAndRelax(10);
    if (opts.instant) {
      item.crowdLift = item.targetLift;
      item.y = item.restY + item.crowdLift;
      item.mesh.position.set(item.x, item.y, item.z);
    } else {
      item.crowdLift = item.targetLift;
      item.y = item.restY + item.crowdLift + 0.88;
      item.mesh.position.set(item.x, item.y, item.z);
      settleTimer = 0.55;
    }

    if (!opts.silent) {
      AUD.playPlop();
    }
    if (!opts.skipNotify) {
      notifyCounts();
    }
    return item;
  }

  function removeItem(uid) {
    var idx = foods.findIndex(function (f) { return f.uid === uid; });
    if (idx === -1) return;
    var item = foods[idx];
    spawnRipple(item.x, item.z, 0.85);
    scene.remove(item.mesh);
    if (item.shadowMesh) {
      scene.remove(item.shadowMesh);
      item.shadowMesh.geometry.dispose();
      item.shadowMesh.material.dispose();
    }
    foods.splice(idx, 1);
    assignLayersAndRelax(6);
    settleTimer = 0.55;

    if (selectedUid === uid) {
      clearSelection();
    }
    AUD.playPlop();
    notifyCounts();
  }

  function selectItem(uid) {
    var item = foods.find(function (f) { return f.uid === uid; });
    if (!item) {
      clearSelection();
      return;
    }
    if (selectedUid !== null && selectedUid !== uid) {
      var prev = foods.find(function (f) { return f.uid === selectedUid; });
      if (prev) applySelectionHighlight(prev, false);
    }
    selectedUid = uid;
    applySelectionHighlight(item, true);
    selectRing.visible = true;
    var ringScale = item.radius / 0.44;
    selectRing.scale.set(ringScale, ringScale, 1);
    if (callbacks.onSelect) {
      callbacks.onSelect(item);
    }
  }

  function clearSelection() {
    foods.forEach(function (f) { applySelectionHighlight(f, false); });
    var wasSelected = selectedUid !== null;
    selectedUid = null;
    if (selectRing) selectRing.visible = false;
    if (wasSelected && callbacks.onDeselect) callbacks.onDeselect();
  }

  function updateItemExpression(uid, exprId) {
    var item = foods.find(function (f) { return f.uid === uid; });
    if (!item) return;
    item.exprId = exprId;
    item.pokedTimer = 0;
    item.faceMesh.visible = exprId !== 'none';
    if (exprId !== 'none') {
      item.faceMesh.material.map = TEX.createFaceTexture(exprId);
      item.faceMesh.material.needsUpdate = true;
    }
    item.squishVel = -5.5;
    AUD.playSquish();
  }

  function updateItemTag(uid, tagId) {
    var item = foods.find(function (f) { return f.uid === uid; });
    if (!item) return;
    setFlagOnItem(item, tagId);
    item.squishVel = -5.2;
    AUD.playCeramicClink();
    notifyCounts();
  }

  function applyTagFromMenu(tagId) {
    if (foods.length === 0) return;
    if (tagId === 'none') {
      // Clear all flags
      foods.forEach(function (f) { setFlagOnItem(f, 'none'); });
      AUD.playCeramicClink();
      notifyCounts();
      return;
    }
    if (selectedUid !== null) {
      updateItemTag(selectedUid, tagId);
      return;
    }
    // Find first food without a flag, or cycle cleanly
    var target = foods.find(function (f) { return f.tagId === 'none'; });
    if (!target) {
      target = foods[flagCycleIdx % foods.length];
      flagCycleIdx++;
    }
    updateItemTag(target.uid, tagId);
  }

  function notifyCounts() {
    if (!callbacks.onCountChange) return;
    var map = {};
    var tagMap = {};
    foods.forEach(function (f) {
      map[f.style.id] = (map[f.style.id] || 0) + 1;
      if (f.tagId && f.tagId !== 'none') {
        tagMap[f.tagId] = (tagMap[f.tagId] || 0) + 1;
      }
    });
    callbacks.onCountChange(foods.length, map, tagMap);
  }

  function spawnRipple(x, z, strength) {
    var ringGeo = new THREE.RingGeometry(0.12, 0.17, 36);
    ringGeo.rotateX(-Math.PI / 2);
    var ringMat = new THREE.MeshBasicMaterial({
      color: '#FFFDF7',
      transparent: true,
      opacity: 0.44 * (strength || 1),
      depthWrite: false
    });
    var ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(x, soupBaseY + 0.018, z);
    rippleGroup.add(ring);
    ripples.push({ mesh: ring, age: 0, maxAge: 1.1, strength: strength || 1 });
  }

  function pokeFood(item) {
    if (!item) return;
    item.squishVel = -5.4;
    item.vy -= 0.65;
    item.pokedTimer = 1.05;

    if (item.exprId !== 'none') {
      item.faceMesh.material.map = TEX.createFaceTexture(item.exprId, 'poked');
      item.faceMesh.material.needsUpdate = true;
    }

    spawnRipple(item.x, item.z, 0.85);
    AUD.playSquish();

    if (callbacks.onPoke) {
      var screenPos = projectToScreen(new THREE.Vector3(item.x, item.y + item.radius * 1.15, item.z));
      var lines = item.style.lines;
      var line = lines[Math.floor(Math.random() * lines.length)];
      callbacks.onPoke(item, line, screenPos);
    }
  }

  var BOWL_FW_PALETTES = [
    [0xFFFDF0, 0xFFE08C, 0xE6A23C], // Fine Champagne Gold Willow
    [0xFFFFFF, 0xFBE39E, 0x6BE5C0], // Emerald Jade & Gold
    [0xFFF7EC, 0xFFCA7A, 0xF26D52], // Palace Vermilion Gold
    [0xFFFFFF, 0xF8E8C4, 0x9FD8F8]  // Winter Starlight Pearl
  ];

  function createGlowDotTexture() {
    var c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.32, 'rgba(255,244,210,0.85)');
    g.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }
  var glowDotTex = null;

  function spawnBowlFireworkBurst(cx, cy, cz, paletteIdx) {
    if (!glowDotTex) glowDotTex = createGlowDotTexture();
    var pal = BOWL_FW_PALETTES[(paletteIdx !== undefined ? paletteIdx : Math.floor(Math.random() * BOWL_FW_PALETTES.length)) % BOWL_FW_PALETTES.length];
    var cTip = new THREE.Color(pal[0]);
    var cMid = new THREE.Color(pal[1]);
    var cTail = new THREE.Color(pal[2]);

    // 116 outer fine weeping-willow filaments + 32 inner jewel pistil filaments on Fibonacci sphere
    var outerN = 116;
    var innerN = 32;
    var totalN = outerN + innerN;
    var particles = [];
    var goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (var i = 0; i < totalN; i++) {
      var isInner = i >= outerN;
      var idx = isInner ? (i - outerN) : i;
      var cnt = isInner ? innerN : outerN;
      var yDir = 1 - (idx / Math.max(1, cnt - 1)) * 2;
      var radXZ = Math.sqrt(Math.max(0, 1 - yDir * yDir));
      var theta = goldenAngle * idx + (Math.random() - 0.5) * 0.12;
      var dx = Math.cos(theta) * radXZ;
      var dz = Math.sin(theta) * radXZ;
      var dy = yDir;

      var spd = isInner
        ? (0.75 + Math.random() * 0.25)
        : (1.55 + Math.random() * 0.45);

      particles.push({
        x: cx, y: cy, z: cz,
        px: cx, py: cy, pz: cz,
        p2x: cx, p2y: cy, p2z: cz,
        vx: dx * spd,
        vy: dy * spd + 0.18,
        vz: dz * spd,
        isInner: isInner,
        crackle: !isInner && (i % 3 === 0),
        phase: Math.random() * Math.PI * 2,
        drag: isInner ? 0.14 : 0.22,
        grav: isInner ? 0.42 : 0.72
      });
    }

    // Fine 3D hairline segments (2 segments per filament for graceful curved willow arc)
    var linePositions = new Float32Array(totalN * 4 * 3);
    var lineColors = new Float32Array(totalN * 4 * 3);
    var lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    lineGeo.setAttribute('color', new THREE.BufferAttribute(lineColors, 3));
    var lineMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    var lineMesh = new THREE.LineSegments(lineGeo, lineMat);
    bowlFwGroup.add(lineMesh);

    // Sparkling micro-glitter tip points
    var ptPositions = new Float32Array(totalN * 3);
    var ptColors = new Float32Array(totalN * 3);
    var ptGeo = new THREE.BufferGeometry();
    ptGeo.setAttribute('position', new THREE.BufferAttribute(ptPositions, 3));
    ptGeo.setAttribute('color', new THREE.BufferAttribute(ptColors, 3));
    var ptMat = new THREE.PointsMaterial({
      size: 0.085,
      map: glowDotTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true
    });
    var ptMesh = new THREE.Points(ptGeo, ptMat);
    bowlFwGroup.add(ptMesh);

    bowlFwBursts.push({
      cx: cx, cy: cy, cz: cz,
      particles: particles,
      lineMesh: lineMesh,
      ptMesh: ptMesh,
      cTip: cTip,
      cMid: cMid,
      cTail: cTail,
      age: 0,
      maxAge: 1.75
    });

    if (bowlFwLight) {
      bowlFwLight.position.set(cx, cy, cz);
      bowlFwLight.color.copy(cMid);
      bowlFwLight.intensity = 2.2;
    }
  }

  function clearBowlFireworks() {
    for (var fi = bowlFwRockets.length - 1; fi >= 0; fi--) {
      var rk = bowlFwRockets[fi];
      bowlFwGroup.remove(rk.sprite);
      rk.sprite.material.dispose();
      bowlFwGroup.remove(rk.tailLine);
      rk.tailLine.geometry.dispose();
      rk.tailLine.material.dispose();
    }
    bowlFwRockets = [];
    for (var bi = bowlFwBursts.length - 1; bi >= 0; bi--) {
      var b = bowlFwBursts[bi];
      bowlFwGroup.remove(b.lineMesh);
      b.lineMesh.geometry.dispose();
      b.lineMesh.material.dispose();
      bowlFwGroup.remove(b.ptMesh);
      b.ptMesh.geometry.dispose();
      b.ptMesh.material.dispose();
    }
    bowlFwBursts = [];
    if (bowlFwLight) bowlFwLight.intensity = 0;
  }

  function setFireworksEnabled(val) {
    fireworksEnabled = !!val;
    if (!fireworksEnabled) {
      clearBowlFireworks();
      if (bowlFwGroup) bowlFwGroup.visible = false;
    } else {
      if (bowlFwGroup) bowlFwGroup.visible = true;
      bowlFwTimer = 0.5;
    }
  }

  function setSteamEnabled(val) {
    steamEnabled = !!val;
    if (steamGroup) steamGroup.visible = steamEnabled;
  }

  function launchBowlFirework(x, z, paletteIdx) {
    if (!bowlFwGroup || !fireworksEnabled) return;
    if (!glowDotTex) glowDotTex = createGlowDotTexture();
    var sx = typeof x === 'number' ? x : (Math.random() - 0.5) * 1.45;
    var sz = typeof z === 'number' ? z : (Math.random() - 0.5) * 1.25;
    var r = Math.sqrt(sx * sx + sz * sz);
    if (r > 1.2) {
      sx = (sx / r) * 1.2;
      sz = (sz / r) * 1.2;
    }
    var spMat = new THREE.SpriteMaterial({
      map: glowDotTex,
      color: 0xFFF2C2,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    var sprite = new THREE.Sprite(spMat);
    sprite.scale.set(0.14, 0.14, 1);
    sprite.position.set(sx, soupBaseY + 0.08, sz);
    bowlFwGroup.add(sprite);

    var tailGeo = new THREE.BufferGeometry();
    var tailPos = new Float32Array(6);
    tailGeo.setAttribute('position', new THREE.BufferAttribute(tailPos, 3));
    var tailLine = new THREE.Line(
      tailGeo,
      new THREE.LineBasicMaterial({ color: 0xFFD980, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    bowlFwGroup.add(tailLine);

    bowlFwRockets.push({
      x: sx,
      y: soupBaseY + 0.08,
      z: sz,
      vx: (Math.random() - 0.5) * 0.22,
      vy: 2.3 + Math.random() * 0.75,
      vz: (Math.random() - 0.5) * 0.22,
      targetY: 2.05 + Math.random() * 0.85,
      paletteIdx: paletteIdx !== undefined ? paletteIdx : Math.floor(Math.random() * BOWL_FW_PALETTES.length),
      sprite: sprite,
      tailLine: tailLine
    });
    spawnRipple(sx, sz, 0.55);
  }

  function launchBowlFireworksSalvo() {
    if (!fireworksEnabled) return;
    launchBowlFirework(-0.55, 0.2, 0);
    setTimeout(function () { launchBowlFirework(0.55, -0.18, 1); }, 200);
    setTimeout(function () { launchBowlFirework(0.0, 0.05, 2); }, 420);
  }

  function clearBowl() {
    foods.forEach(function (t) {
      scene.remove(t.mesh);
      if (t.shadowMesh) {
        scene.remove(t.shadowMesh);
        t.shadowMesh.geometry.dispose();
        t.shadowMesh.material.dispose();
      }
    });
    foods = [];
    clearSelection();
    notifyCounts();
  }

  function resetCameraPreset(idx) {
    var presets = [
      { az: 0.0, pol: 0.84, dist: 7.8 },
      { az: 0.52, pol: 0.96, dist: 7.4 },
      { az: 0.0, pol: 0.22, dist: 7.8 }
    ];
    var p = presets[idx % presets.length];
    targetAzimuth = p.az;
    targetPolar = p.pol;
    basePresetDist = p.dist;
    targetDist = computeFullBowlDist(basePresetDist);
  }

  function updateCameraTransform() {
    var sinP = Math.sin(camPolar);
    var cosP = Math.cos(camPolar);
    camera.position.set(
      camLookAt.x + camDist * sinP * Math.sin(camAzimuth),
      camLookAt.y + camDist * cosP,
      camLookAt.z + camDist * sinP * Math.cos(camAzimuth)
    );
    camera.lookAt(camLookAt);
  }

  function projectToScreen(vec3) {
    var v = vec3.clone().project(camera);
    var rect = renderer.domElement.getBoundingClientRect();
    return {
      x: (v.x * 0.5 + 0.5) * rect.width,
      y: (-v.y * 0.5 + 0.5) * rect.height
    };
  }

  function getPointerNDC(clientX, clientY) {
    var rect = renderer.domElement.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * 2 - 1,
      y: -((clientY - rect.top) / rect.height) * 2 + 1
    };
  }

  function hitTestFood(ndc) {
    raycaster.setFromCamera(ndc, camera);
    var meshes = foods.map(function (t) { return t.mesh; });
    var hits = raycaster.intersectObjects(meshes, true);
    if (hits.length > 0) {
      var uid = hits[0].object.userData.foodUid;
      return foods.find(function (t) { return t.uid === uid; }) || null;
    }
    return null;
  }

  function hitTestSoup(ndc) {
    raycaster.setFromCamera(ndc, camera);
    var hits = raycaster.intersectObject(soupMesh, false);
    return hits.length > 0 ? hits[0].point : null;
  }

  function bindEvents() {
    var dom = renderer.domElement;

    dom.addEventListener('wheel', function (e) {
      e.preventDefault();
      var delta = e.deltaY * 0.012;
      targetDist = Math.max(MIN_CAM_DIST, Math.min(MAX_CAM_DIST, targetDist + delta));
    }, { passive: false });

    dom.addEventListener('pointerdown', function (e) {
      AUD.unlock();
      activePointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var pids = Object.keys(activePointers);
      if (pids.length === 2) {
        var p1 = activePointers[pids[0]];
        var p2 = activePointers[pids[1]];
        pinchStartDist = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1;
        pinchStartCamDist = targetDist;
        isDragging = false;
        dragMode = 'pinch';
        return;
      }

      isDragging = true;
      downPointer.x = e.clientX;
      downPointer.y = e.clientY;
      lastPointer.x = e.clientX;
      lastPointer.y = e.clientY;
      downTime = performance.now();

      var ndc = getPointerNDC(e.clientX, e.clientY);
      var soupHit = hitTestSoup(ndc);
      dragMode = soupHit ? 'swirl' : 'orbit';
    });

    window.addEventListener('pointermove', function (e) {
      if (activePointers[e.pointerId]) {
        activePointers[e.pointerId].x = e.clientX;
        activePointers[e.pointerId].y = e.clientY;
      }
      var pids = Object.keys(activePointers);
      if (pids.length >= 2 && dragMode === 'pinch') {
        var p1 = activePointers[pids[0]];
        var p2 = activePointers[pids[1]];
        var curDist = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1;
        var scale = pinchStartDist / curDist;
        targetDist = Math.max(MIN_CAM_DIST, Math.min(MAX_CAM_DIST, pinchStartCamDist * scale));
        return;
      }
      if (!isDragging) return;
      var dx = e.clientX - lastPointer.x;
      var dy = e.clientY - lastPointer.y;
      lastPointer.x = e.clientX;
      lastPointer.y = e.clientY;

      if (dragMode === 'orbit') {
        targetAzimuth -= dx * 0.008;
        targetPolar = Math.max(0.2, Math.min(1.06, targetPolar - dy * 0.006));
      } else if (dragMode === 'swirl') {
        var speed = Math.sqrt(dx * dx + dy * dy);
        if (speed > 2) {
          var ndc = getPointerNDC(e.clientX, e.clientY);
          var pt = hitTestSoup(ndc);
          if (pt) {
            swirlVel = Math.max(-2.6, Math.min(2.6, swirlVel + dx * 0.014));
            settleTimer = 0.55;
            foods.forEach(function (t) {
              var tx = t.x - pt.x;
              var tz = t.z - pt.z;
              var dist = Math.sqrt(tx * tx + tz * tz) + 0.25;
              var force = 0.013 / dist;
              t.vx += dx * force;
              t.vz += dy * force;
            });
            swirlCooldown -= speed;
            if (swirlCooldown <= 0) {
              spawnRipple(pt.x, pt.z, 0.5);
              AUD.playSwirl();
              swirlCooldown = 48;
            }
          }
        }
      }
    });

    function clearPointer(e) {
      delete activePointers[e.pointerId];
      if (Object.keys(activePointers).length < 2 && dragMode === 'pinch') {
        dragMode = null;
      }
    }
    window.addEventListener('pointercancel', clearPointer);

    window.addEventListener('pointerup', function (e) {
      clearPointer(e);
      if (!isDragging) return;
      isDragging = false;
      var dist = Math.hypot(e.clientX - downPointer.x, e.clientY - downPointer.y);
      var dt = performance.now() - downTime;

      if (dist < 10 && dt < 320) {
        var ndc = getPointerNDC(e.clientX, e.clientY);
        var hit = hitTestFood(ndc);
        if (hit) {
          pokeFood(hit);
          selectItem(hit.uid);
        } else {
          clearSelection();
          var soupPt = hitTestSoup(ndc);
          if (soupPt) {
            spawnRipple(soupPt.x, soupPt.z, 0.65);
            AUD.playSwirl();
          }
        }
      }
      dragMode = null;
    });

    window.addEventListener('resize', onResize);
  }

  function onResize() {
    if (!container || !renderer || !camera) return;
    var w = container.clientWidth || window.innerWidth;
    var h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    targetDist = computeFullBowlDist(basePresetDist);
  }

  function animate() {
    requestAnimationFrame(animate);
    var dt = Math.min(clock.getDelta(), 0.05);
    var elapsed = clock.elapsedTime;

    camAzimuth += (targetAzimuth - camAzimuth) * Math.min(1, dt * 8);
    camPolar += (targetPolar - camPolar) * Math.min(1, dt * 8);
    camDist += (targetDist - camDist) * Math.min(1, dt * 8);
    updateCameraTransform();

    swirlVel *= Math.pow(0.2, dt);

    // 1. Apply swirl & velocity damping, and ONLY solve collisions while settleTimer > 0 (100% zero jitter when settled!)
    var hasMotion = settleTimer > 0 || Math.abs(swirlVel) > 0.02;
    if (settleTimer > 0) {
      settleTimer = Math.max(0, settleTimer - dt);
    }
    if (hasMotion) {
      for (var vi = 0; vi < foods.length; vi++) {
        var fv = foods[vi];
        if (Math.abs(swirlVel) > 0.015) {
          fv.vx += -fv.z * swirlVel * 0.24 * dt;
          fv.vz += fv.x * swirlVel * 0.24 * dt;
        }
        var dampXZ = Math.pow(0.008, dt);
        fv.vx *= dampXZ;
        fv.vz *= dampXZ;
        if (Math.abs(fv.vx) < 0.003) fv.vx = 0;
        if (Math.abs(fv.vz) < 0.003) fv.vz = 0;
        fv.x += fv.vx * dt;
        fv.z += fv.vz * dt;
      }
      assignLayersAndRelax(4);
    }

    // 3. Snappy drop-in, calm subtle floating, and smooth visual interpolation
    var smoothPosAlpha = Math.min(1, dt * 16.0);
    for (var i = 0; i < foods.length; i++) {
      var t = foods[i];
      if (Math.abs(t.targetLift - t.crowdLift) > 0.003) {
        t.crowdLift += (t.targetLift - t.crowdLift) * Math.min(1, dt * 6.5);
      }
      var targetY = t.restY + t.crowdLift;

      if (!t.splashed) {
        t.vy -= 26.0 * dt;
        t.y += t.vy * dt;
        if (t.y <= targetY) {
          t.y = targetY;
          t.vy = -0.32;
          t.splashed = true;
          t.squishVel = -4.6;
          spawnRipple(t.x, t.z, 0.85);
        }
      } else {
        var bobAmp = foods.length > 9 ? 0.007 : 0.011;
        var bobTarget = targetY + Math.sin(elapsed * 1.65 + t.phase) * bobAmp;
        var springF = (bobTarget - t.y) * 28.0;
        t.vy = (t.vy + springF * dt) * Math.pow(0.003, dt);
        t.y += t.vy * dt;
      }

      var sqForce = -t.squish * 185.0;
      t.squishVel = (t.squishVel + sqForce * dt) * Math.pow(0.002, dt);
      t.squish += t.squishVel * dt;
      if (Math.abs(t.squish) < 0.002 && Math.abs(t.squishVel) < 0.01) {
        t.squish = 0;
        t.squishVel = 0;
      }
      var sy = Math.max(0.86, Math.min(1.12, 1.0 + t.squish * 0.075));
      var sxz = 1.0 / Math.sqrt(sy);
      var burstFlat = t.burst ? 0.86 : 1.0;
      var targetBoost = (selectedUid === t.uid) ? 1.07 : 1.0;
      t.selectedBoost += (targetBoost - t.selectedBoost) * Math.min(1, dt * 14);
      var sb = t.selectedBoost;

      if (!t.splashed) {
        t.mesh.position.set(t.x, t.y, t.z);
      } else {
        t.mesh.position.x += (t.x - t.mesh.position.x) * smoothPosAlpha;
        t.mesh.position.y += (t.y - t.mesh.position.y) * smoothPosAlpha;
        t.mesh.position.z += (t.z - t.mesh.position.z) * smoothPosAlpha;
      }
      t.mesh.scale.set(sxz * (t.burst ? 1.08 : 1.0) * sb, sy * burstFlat * sb, sxz * (t.burst ? 1.08 : 1.0) * sb);
      t.mesh.rotation.z = Math.sin(elapsed * 1.35 + t.phase) * 0.022;
      t.mesh.rotation.x = t.baseTiltX + Math.cos(elapsed * 1.2 + t.phase) * 0.016;

      if (t.shadowMesh) {
        t.shadowMesh.position.set(t.x, soupBaseY + 0.008, t.z);
        t.shadowMesh.visible = t.splashed;
      }

      if (selectedUid === t.uid && selectRing.visible) {
        var ringY = Math.max(soupBaseY + 0.024, t.mesh.position.y - t.radius * 0.24);
        selectRing.position.set(t.mesh.position.x, ringY, t.mesh.position.z);
        var pulse = 1.0 + Math.sin(elapsed * 5.2) * 0.06;
        var rs = (t.radius / 0.43) * pulse;
        selectRing.scale.set(rs, rs, 1);
      }

      if (t.pokedTimer > 0) {
        t.pokedTimer -= dt;
        if (t.pokedTimer <= 0 && t.exprId !== 'none') {
          t.faceMesh.material.map = TEX.createFaceTexture(t.exprId);
          t.faceMesh.material.needsUpdate = true;
        }
      }
    }

    garnishes.forEach(function (g) {
      g.angle += (g.speed + swirlVel * 0.42) * dt;
      g.mesh.position.x = Math.cos(g.angle) * g.radius;
      g.mesh.position.z = Math.sin(g.angle) * g.radius;
      g.mesh.position.y = soupBaseY + 0.012 + Math.sin(elapsed * 2.2 + g.phase) * 0.007;
      g.mesh.rotation.y += dt * 0.2;
    });

    for (var rIdx = ripples.length - 1; rIdx >= 0; rIdx--) {
      var rp = ripples[rIdx];
      rp.age += dt;
      var p = rp.age / rp.maxAge;
      if (p >= 1) {
        rippleGroup.remove(rp.mesh);
        rp.mesh.geometry.dispose();
        rp.mesh.material.dispose();
        ripples.splice(rIdx, 1);
      } else {
        var sc = 1 + p * 6.0 * rp.strength;
        rp.mesh.scale.set(sc, sc, 1);
        rp.mesh.material.opacity = (1 - p) * 0.4 * rp.strength;
      }
    }

    if (steamEnabled) steamSprites.forEach(function (st) {
      st.life += st.speed * dt;
      if (st.life >= 1) {
        st.life = 0;
        st.baseX = (Math.random() - 0.5) * 2.0;
        st.baseZ = (Math.random() - 0.5) * 2.0;
      }
      var l = st.life;
      st.sprite.position.set(
        st.baseX + Math.sin(elapsed * 0.9 + l * 4) * 0.22 + st.drift * l,
        soupBaseY + 0.38 + l * 2.0,
        st.baseZ
      );
      var sc = st.baseScale * (0.65 + l * 0.95);
      st.sprite.scale.set(sc, sc, 1);
      st.sprite.material.opacity = Math.sin(l * Math.PI) * 0.28;
    });

    // Update 3D Miniature Fireworks inside/above the bowl
    if (fireworksEnabled) {
      bowlFwTimer -= dt;
      if (bowlFwTimer <= 0) {
        launchBowlFirework();
        bowlFwTimer = 4.2 + Math.random() * 2.8;
      }
    }

    if (bowlFwLight && bowlFwLight.intensity > 0.01) {
      bowlFwLight.intensity *= Math.pow(0.08, dt);
    }

    for (var fi = bowlFwRockets.length - 1; fi >= 0; fi--) {
      var rk = bowlFwRockets[fi];
      var oldX = rk.x, oldY = rk.y, oldZ = rk.z;
      rk.x += rk.vx * dt;
      rk.y += rk.vy * dt;
      rk.z += rk.vz * dt;
      rk.vy -= 1.2 * dt;
      rk.sprite.position.set(rk.x, rk.y, rk.z);

      var tArr = rk.tailLine.geometry.attributes.position.array;
      tArr[0] = oldX; tArr[1] = oldY - 0.16; tArr[2] = oldZ;
      tArr[3] = rk.x; tArr[4] = rk.y; tArr[5] = rk.z;
      rk.tailLine.geometry.attributes.position.needsUpdate = true;

      if (rk.y >= rk.targetY || rk.vy <= 0.25) {
        bowlFwGroup.remove(rk.sprite);
        rk.sprite.material.dispose();
        bowlFwGroup.remove(rk.tailLine);
        rk.tailLine.geometry.dispose();
        rk.tailLine.material.dispose();
        spawnBowlFireworkBurst(rk.x, rk.y, rk.z, rk.paletteIdx);
        bowlFwRockets.splice(fi, 1);
      }
    }

    for (var bi = bowlFwBursts.length - 1; bi >= 0; bi--) {
      var b = bowlFwBursts[bi];
      b.age += dt;
      var prog = b.age / b.maxAge;
      if (prog >= 1) {
        bowlFwGroup.remove(b.lineMesh);
        b.lineMesh.geometry.dispose();
        b.lineMesh.material.dispose();
        bowlFwGroup.remove(b.ptMesh);
        b.ptMesh.geometry.dispose();
        b.ptMesh.material.dispose();
        bowlFwBursts.splice(bi, 1);
        continue;
      }

      var lPos = b.lineMesh.geometry.attributes.position.array;
      var lCol = b.lineMesh.geometry.attributes.color.array;
      var pPos = b.ptMesh.geometry.attributes.position.array;
      var pCol = b.ptMesh.geometry.attributes.color.array;

      var fade = Math.pow(1 - prog, 1.35);
      for (var pi = 0; pi < b.particles.length; pi++) {
        var p = b.particles[pi];
        p.p2x = p.px; p.p2y = p.py; p.p2z = p.pz;
        p.px = p.x; p.py = p.y; p.pz = p.z;

        var dFac = Math.pow(p.drag, dt);
        p.vx *= dFac;
        p.vy = p.vy * dFac - p.grav * dt;
        p.vz *= dFac;

        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;

        // Keep particles gracefully above soup surface
        if (p.y < soupBaseY + 0.06) {
          p.y = soupBaseY + 0.06;
          p.vy = 0;
        }

        var strobe = (p.crackle && prog > 0.45)
          ? (0.2 + 0.8 * Math.abs(Math.sin(elapsed * 28 + p.phase)))
          : 1.0;
        var pf = fade * strobe * (p.isInner ? Math.max(0, 1 - prog * 1.4) : 1.0);

        // Segment 1 (tip -> mid) & Segment 2 (mid -> tail)
        var li = pi * 12;
        lPos[li] = p.x; lPos[li + 1] = p.y; lPos[li + 2] = p.z;
        lPos[li + 3] = p.px; lPos[li + 4] = p.py; lPos[li + 5] = p.pz;
        lPos[li + 6] = p.px; lPos[li + 7] = p.py; lPos[li + 8] = p.pz;
        lPos[li + 9] = p.p2x; lPos[li + 10] = p.p2y; lPos[li + 11] = p.p2z;

        lCol[li] = b.cTip.r * pf; lCol[li + 1] = b.cTip.g * pf; lCol[li + 2] = b.cTip.b * pf;
        lCol[li + 3] = b.cMid.r * pf * 0.72; lCol[li + 4] = b.cMid.g * pf * 0.72; lCol[li + 5] = b.cMid.b * pf * 0.72;
        lCol[li + 6] = b.cMid.r * pf * 0.65; lCol[li + 7] = b.cMid.g * pf * 0.65; lCol[li + 8] = b.cMid.b * pf * 0.65;
        lCol[li + 9] = b.cTail.r * pf * 0.12; lCol[li + 10] = b.cTail.g * pf * 0.12; lCol[li + 11] = b.cTail.b * pf * 0.12;

        var pti = pi * 3;
        pPos[pti] = p.x; pPos[pti + 1] = p.y; pPos[pti + 2] = p.z;
        pCol[pti] = b.cTip.r * pf; pCol[pti + 1] = b.cTip.g * pf; pCol[pti + 2] = b.cTip.b * pf;
      }

      b.lineMesh.geometry.attributes.position.needsUpdate = true;
      b.lineMesh.geometry.attributes.color.needsUpdate = true;
      b.ptMesh.geometry.attributes.position.needsUpdate = true;
      b.ptMesh.geometry.attributes.color.needsUpdate = true;
    }

    renderer.render(scene, camera);
  }

  function getSnapshotState() {
    var counts = {};
    var uniqueNames = [];
    var activeTags = [];
    foods.forEach(function (t) {
      counts[t.style.name] = (counts[t.style.name] || 0) + 1;
      if (uniqueNames.indexOf(t.style.name) === -1) uniqueNames.push(t.style.name);
      if (t.tagId && t.tagId !== 'none') {
        var tagCfg = CFG.TAGS.find(function (x) { return x.id === t.tagId; });
        if (tagCfg && activeTags.indexOf(tagCfg.text) === -1) activeTags.push(tagCfg.text);
      }
    });
    var topStyleName = '';
    var maxC = 0;
    Object.keys(counts).forEach(function (k) {
      if (counts[k] > maxC) {
        maxC = counts[k];
        topStyleName = k;
      }
    });
    return {
      bowl: currentBowl,
      soup: currentSoup,
      tangyuanCount: foods.length,
      uniqueNames: uniqueNames,
      activeTags: activeTags,
      topStyleName: topStyleName,
      steamEnabled: steamEnabled
    };
  }

  var menuThumbCache = { food: {}, bowl: {}, soup: {}, tag: {} };
  var thumbState = {
    renderer: null,
    scene: null,
    cam: null,
    baseBowl: null,
    queue: [],
    queuedKeys: {},
    running: false,
    allQueued: false,
    listeners: []
  };

  function disposeObjectTree(obj) {
    if (!obj) return;
    obj.traverse(function (node) {
      if (node.geometry) node.geometry.dispose();
      if (node.material) {
        if (Array.isArray(node.material)) {
          node.material.forEach(function (m) { m.dispose(); });
        } else {
          node.material.dispose();
        }
      }
    });
  }

  function createMiniSoupGarnishes(soupCfg) {
    var g = new THREE.Group();
    var count = soupCfg.garnish === 'osmanthus' ? 12 : (soupCfg.garnish === 'scallion' ? 10 : 8);
    for (var i = 0; i < count; i++) {
      var ang = (i / count) * Math.PI * 2 + (i % 2) * 0.35;
      var rad = 0.35 + ((i * 37) % 100) / 100 * 1.15;
      var mesh;
      if (soupCfg.garnish === 'osmanthus') {
        if (i % 3 === 0) {
          mesh = new THREE.Mesh(
            new THREE.SphereGeometry(0.055, 8, 6),
            new THREE.MeshStandardMaterial({ color: '#FBF5E8', roughness: 0.45 })
          );
          mesh.scale.set(1.6, 0.35, 0.78);
        } else {
          mesh = createTinyOsmanthusFlower();
          mesh.scale.set(1.85, 1.85, 1.85);
        }
      } else if (soupCfg.garnish === 'ginger') {
        var isJujube = i < 3;
        mesh = new THREE.Mesh(
          isJujube ? new THREE.CylinderGeometry(0.22, 0.22, 0.04, 14) : new THREE.SphereGeometry(0.075, 8, 6),
          new THREE.MeshStandardMaterial({ color: isJujube ? '#8F2920' : '#D44226', roughness: 0.48 })
        );
        if (!isJujube) mesh.scale.set(1.55, 0.5, 0.85);
      } else if (soupCfg.garnish === 'scallion') {
        var isRing = i % 3 !== 0;
        var scGeo = isRing ? new THREE.TorusGeometry(0.085, 0.028, 8, 12) : new THREE.SphereGeometry(0.045, 6, 5);
        if (isRing) scGeo.rotateX(Math.PI / 2);
        mesh = new THREE.Mesh(
          scGeo,
          new THREE.MeshStandardMaterial({ color: isRing ? '#4D8A3E' : '#F3DFB4', roughness: 0.52 })
        );
      } else if (soupCfg.garnish === 'taro') {
        mesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.075, 8, 6),
          new THREE.MeshStandardMaterial({ color: '#FBF7F2', roughness: 0.35 })
        );
        mesh.scale.set(1.1, 0.52, 1.1);
      } else {
        mesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.08, 8, 6),
          new THREE.MeshStandardMaterial({ color: i % 3 === 0 ? '#E2A634' : '#EEF5E4', roughness: 0.55 })
        );
        mesh.scale.set(1.3, 0.3, 1.0);
      }
      mesh.position.set(Math.cos(ang) * rad, soupBaseY + 0.035, Math.sin(ang) * rad);
      mesh.rotation.y = ang;
      g.add(mesh);
    }
    return g;
  }

  function ensureThumbBooth() {
    if (thumbState.renderer) return true;
    try {
      var r = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true
      });
      r.setClearColor(0x000000, 0);
      r.setPixelRatio(1);
      r.setSize(96, 96);
      r.toneMapping = THREE.ACESFilmicToneMapping;
      r.toneMappingExposure = 1.06;
      if ('outputColorSpace' in r && THREE.SRGBColorSpace) {
        r.outputColorSpace = THREE.SRGBColorSpace;
      } else if (THREE.sRGBEncoding) {
        r.outputEncoding = THREE.sRGBEncoding;
      }

      var s = new THREE.Scene();
      // Fast pure-light 3-point blind-box studio (no slow PMREM shader compilation!)
      s.add(new THREE.HemisphereLight('#FFF8EA', '#3A4A46', 1.25));
      var k = new THREE.DirectionalLight('#FFF3DC', 1.45);
      k.position.set(3.4, 5.2, 4.0);
      s.add(k);
      var f = new THREE.DirectionalLight('#FFE5C2', 0.68);
      f.position.set(-3.6, 2.4, 2.8);
      s.add(f);
      var rim = new THREE.DirectionalLight('#B8EFE0', 0.48);
      rim.position.set(0.4, 3.0, -4.0);
      s.add(rim);

      thumbState.renderer = r;
      thumbState.scene = s;
      thumbState.cam = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
      return true;
    } catch (e) {
      return false;
    }
  }

  function renderOneThumbJob(job) {
    var r = thumbState.renderer;
    var tScene = thumbState.scene;
    var tCam = thumbState.cam;
    var url = '';

    if (job.cat === 'food') {
      var styleCfg = job.cfg;
      var expr = styleCfg.defaultExpr || 'cozy';
      var built = createFoodMesh(styleCfg, expr, true);
      var obj = built.root;
      var s = (styleCfg.radius || 0.44) / 0.44;

      if (styleCfg.shape === 'bunny') {
        obj.rotation.set(0.05, -0.18, 0);
        tCam.position.set(0.32 * s, 0.68 * s, 2.38 * s);
        tCam.lookAt(0, 0.14 * s, 0);
      } else if (styleCfg.shape === 'bear') {
        obj.rotation.set(0.04, -0.18, 0);
        tCam.position.set(0.32 * s, 0.58 * s, 2.12 * s);
        tCam.lookAt(0, 0.06 * s, 0);
      } else if (styleCfg.shape === 'paw') {
        obj.rotation.set(0.0, -0.12, 0);
        tCam.position.set(0.16 * s, 1.56 * s, 1.46 * s);
        tCam.lookAt(0, 0.02 * s, 0);
      } else if (styleCfg.shape === 'dumpling') {
        obj.rotation.set(0.24, -0.18, 0);
        tCam.position.set(0.38 * s, 0.92 * s, 2.32 * s);
        tCam.lookAt(0, 0.02 * s, 0);
      } else if (styleCfg.shape === 'ingot') {
        obj.rotation.set(0.08, -0.22, 0);
        tCam.position.set(0.42 * s, 0.86 * s, 2.26 * s);
        tCam.lookAt(0, 0.02 * s, 0);
      } else {
        obj.rotation.set(0.08, -0.26, 0);
        tCam.position.set(0.36 * s, 0.62 * s, 1.88 * s);
        tCam.lookAt(0, -0.02 * s, 0);
      }
      tScene.add(obj);
      r.render(tScene, tCam);
      url = r.domElement.toDataURL('image/png');
      tScene.remove(obj);
      disposeObjectTree(obj);
    } else if (job.cat === 'bowl') {
      var bMesh = createBowlMesh(job.cfg);
      bMesh.rotation.y = 0.35;
      tCam.position.set(0, 3.7, 7.3);
      tCam.lookAt(0, 0.72, 0);
      tScene.add(bMesh);
      r.render(tScene, tCam);
      url = r.domElement.toDataURL('image/png');
      tScene.remove(bMesh);
      disposeObjectTree(bMesh);
    } else if (job.cat === 'soup') {
      if (!thumbState.baseBowl) {
        thumbState.baseBowl = createBowlMesh(CFG.BOWLS[0]);
      }
      var sGeo = new THREE.CircleGeometry(1.95, 40);
      sGeo.rotateX(-Math.PI / 2);
      var sMat = new THREE.MeshPhysicalMaterial({
        map: TEX.createSoupTexture(job.cfg),
        color: new THREE.Color('#FFFFFF'),
        roughness: 0.2,
        clearcoat: 0.56,
        clearcoatRoughness: 0.2,
        transparent: true,
        opacity: Math.max(0.88, job.cfg.opacity)
      });
      var sMesh = new THREE.Mesh(sGeo, sMat);
      sMesh.position.y = soupBaseY + 0.02;
      var miniG = createMiniSoupGarnishes(job.cfg);

      tScene.add(thumbState.baseBowl);
      tScene.add(sMesh);
      tScene.add(miniG);
      tCam.position.set(0, 5.25, 5.1);
      tCam.lookAt(0, 0.88, 0);
      r.render(tScene, tCam);
      url = r.domElement.toDataURL('image/png');

      tScene.remove(thumbState.baseBowl);
      tScene.remove(sMesh);
      tScene.remove(miniG);
      disposeObjectTree(sMesh);
      disposeObjectTree(miniG);
    } else if (job.cat === 'tag') {
      var flagObj = createBlessingFlagMesh(job.cfg, 0);
      flagObj.position.set(-0.22, -0.32, 0);
      flagObj.rotation.set(0.06, -0.22, -0.1);
      tCam.position.set(0.06, 0.14, 1.24);
      tCam.lookAt(0.02, 0.06, 0);
      tScene.add(flagObj);
      r.render(tScene, tCam);
      url = r.domElement.toDataURL('image/png');
      tScene.remove(flagObj);
      disposeObjectTree(flagObj);
    }

    if (url) {
      menuThumbCache[job.cat][job.id] = url;
      thumbState.listeners.forEach(function (fn) {
        fn(job.cat, job.id, url);
      });
    }
  }

  function processThumbQueue() {
    if (thumbState.queue.length === 0) {
      thumbState.running = false;
      if (thumbState.allQueued && thumbState.renderer) {
        if (thumbState.baseBowl) {
          disposeObjectTree(thumbState.baseBowl);
          thumbState.baseBowl = null;
        }
        thumbState.renderer.dispose();
        if (thumbState.renderer.forceContextLoss) thumbState.renderer.forceContextLoss();
        thumbState.renderer = null;
        thumbState.scene = null;
        thumbState.cam = null;
      }
      return;
    }

    if (!ensureThumbBooth()) {
      thumbState.running = false;
      return;
    }

    // Render 2 thumbnails per animation frame so main 3D scene stays butter-smooth at 60fps
    var batch = 2;
    while (batch-- > 0 && thumbState.queue.length > 0) {
      var job = thumbState.queue.shift();
      if (!menuThumbCache[job.cat][job.id]) {
        renderOneThumbJob(job);
      }
    }

    requestAnimationFrame(processThumbQueue);
  }

  function enqueueTabJobs(tabName, toFront) {
    var jobs = [];
    if (tabName === 'tangyuan' || tabName === 'dumpling') {
      CFG.TANGYUAN_STYLES.forEach(function (s) {
        if (s.category === tabName) jobs.push({ cat: 'food', id: s.id, cfg: s });
      });
    } else if (tabName === 'bowl') {
      CFG.BOWLS.forEach(function (b) { jobs.push({ cat: 'bowl', id: b.id, cfg: b }); });
    } else if (tabName === 'soup') {
      CFG.SOUPS.forEach(function (s) { jobs.push({ cat: 'soup', id: s.id, cfg: s }); });
    } else if (tabName === 'tag') {
      CFG.TAGS.forEach(function (t) {
        if (t.id !== 'none') jobs.push({ cat: 'tag', id: t.id, cfg: t });
      });
    }

    if (toFront) {
      for (var i = jobs.length - 1; i >= 0; i--) {
        var j = jobs[i];
        var key = j.cat + ':' + j.id;
        if (menuThumbCache[j.cat][j.id]) continue;
        // Move to front if already queued, else unshift
        var existing = thumbState.queue.findIndex(function (q) { return q.cat === j.cat && q.id === j.id; });
        if (existing !== -1) thumbState.queue.splice(existing, 1);
        thumbState.queuedKeys[key] = true;
        thumbState.queue.unshift(j);
      }
    } else {
      jobs.forEach(function (j) {
        var key = j.cat + ':' + j.id;
        if (menuThumbCache[j.cat][j.id] || thumbState.queuedKeys[key]) return;
        thumbState.queuedKeys[key] = true;
        thumbState.queue.push(j);
      });
    }
  }

  function requestThumbnailsForTab(tabName, onThumbReady) {
    if (onThumbReady && thumbState.listeners.indexOf(onThumbReady) === -1) {
      thumbState.listeners.push(onThumbReady);
    }
    enqueueTabJobs(tabName, true);
    if (!thumbState.allQueued) {
      ['tangyuan', 'dumpling', 'bowl', 'soup', 'tag'].forEach(function (t) {
        if (t !== tabName) enqueueTabJobs(t, false);
      });
      thumbState.allQueued = true;
    }
    if (!thumbState.running && thumbState.queue.length > 0) {
      thumbState.running = true;
      // Yield 1 frame so main 3D bowl renders immediately without blocking!
      requestAnimationFrame(processThumbQueue);
    }
  }

  function getMenuThumbnails() {
    return menuThumbCache;
  }

  return {
    init: init,
    getMenuThumbnails: getMenuThumbnails,
    requestThumbnailsForTab: requestThumbnailsForTab,
    setBowl: function (bowlId) {
      var b = CFG.BOWLS.find(function (x) { return x.id === bowlId; });
      if (b) {
        buildBowl(b);
        AUD.playCeramicClink();
      }
    },
    setSoup: function (soupId) {
      var s = CFG.SOUPS.find(function (x) { return x.id === soupId; });
      if (s) {
        buildSoup(s);
        spawnRipple(0, 0, 1.05);
        AUD.playSwirl();
      }
    },
    addFood: addFood,
    removeItem: removeItem,
    selectItem: selectItem,
    clearSelection: clearSelection,
    updateItemExpression: updateItemExpression,
    updateItemTag: updateItemTag,
    applyTagFromMenu: applyTagFromMenu,
    clearBowl: clearBowl,
    resetCameraPreset: resetCameraPreset,
    launchBowlFirework: launchBowlFirework,
    launchBowlFireworksSalvo: launchBowlFireworksSalvo,
    setFireworksEnabled: setFireworksEnabled,
    isFireworksEnabled: function () { return fireworksEnabled; },
    setSteamEnabled: setSteamEnabled,
    isSteamEnabled: function () { return steamEnabled; },
    getCanvas: function () { return renderer ? renderer.domElement : null; },
    getCount: function () { return foods.length; },
    getSelectedUid: function () { return selectedUid; },
    getSnapshotState: getSnapshotState
  };
})();
