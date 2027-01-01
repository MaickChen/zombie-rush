(function () {
  "use strict";

  const STORAGE_KEY = "zr_meta_v2";

  const ASSETS = {
    hero: "assets/hero.png?v=20270101v2b",
    heroSheet: "assets/hero_run_sheet.png?v=20270101v2b",
    zombieSheet: "assets/zombie_run_sheet.png?v=20270101v2b",
    brute: "assets/zombie_brute.png?v=20270101v2b",
    boss_titan: "assets/boss_titan.png?v=20270101v2b",
    boss_frost: "assets/boss_frost.png?v=20270101v2b",
    boss_venom: "assets/boss_venom.png?v=20270101v2b",
    boss_lava: "assets/boss_lava.png?v=20270101v2b",
    boss_overlord: "assets/boss_overlord.png?v=20270101v2b",
    shotgun: "assets/weapon_shotgun.png?v=20270101v2b",
    gatling: "assets/weapon_gatling.png?v=20270101v2b",
    laser: "assets/weapon_laser.png?v=20270101v2b",
    crown: "assets/gear_crown.png?v=20270101v2b",
  };

  const WEAPONS = {
    1: { id: 1, name: "突击步枪", icon: ASSETS.hero, rate: 5.8, dmg: 14, pellets: 1, spread: 0.03, speed: 45, color: 0xfff200, size: 0.16 },
    2: { id: 2, name: "狂暴霰弹", icon: ASSETS.shotgun, rate: 2.8, dmg: 13, pellets: 5, spread: 0.34, speed: 41, color: 0xff9b21, size: 0.17 },
    3: { id: 3, name: "火神加特林", icon: ASSETS.gatling, rate: 12.8, dmg: 11, pellets: 2, spread: 0.11, speed: 52, color: 0x5ce8ff, size: 0.14 },
    4: { id: 4, name: "离子光束", icon: ASSETS.laser, rate: 15.0, dmg: 22, pellets: 1, spread: 0.0, speed: 99, color: 0xffe44d, size: 0.28 },
  };

  const STAGES = [
    {
      id: 1,
      name: "破晓高速",
      desc: "经典废土公路 · 黄金泰坦",
      accent: "#F5B700",
      bossName: "黄金泰坦",
      bossAsset: "boss_titan",
      bossHp: 15000,
      bossSkill: "重拳砸地",
      bossSkillType: "slam",
      shieldThreshold: 0.50,
      hordeCount: 99,
      crateScale: 1.0,
      zombieScale: 1.0,
      bounty: 180,
      climaxTime: 30,
      theme: {
        roadColor: "#5D5A55",
        lineColor: "#F5B700",
        edgeColor: "#E8DDD0",
        groundBase: "#D4A36A",
        groundAccent: "#B8844A",
        fogColor: 0xe8b87d,
        fogNear: 26,
        fogFar: 98,
        skyBg: 0xe8b87d,
        hemiSky: 0xfff0d4,
        hemiGround: 0x7c5533,
        dirColor: 0xfff2cf,
        dirInt: 1.15,
        propStyle: "wasteland",
        particleStyle: "dust",
        particleColor: 0xf4d29c,
      },
      mechanics: { movingGates: false, barricades: false, bombers: false, twinRiskGates: false, shieldBrutes: false, megaCrate999: false },
    },
    {
      id: 2,
      name: "寒霜高架",
      desc: "移动门 + 路障 · 冰霜巨魔",
      accent: "#7EE8FF",
      bossName: "冰霜巨魔",
      bossAsset: "boss_frost",
      bossHp: 35000,
      bossSkill: "冰柱封道",
      bossSkillType: "ice",
      shieldThreshold: 0.50,
      hordeCount: 115,
      crateScale: 1.45,
      zombieScale: 1.38,
      bounty: 320,
      climaxTime: 32,
      theme: {
        roadColor: "#4A5B6B",
        lineColor: "#9CE8FF",
        edgeColor: "#DCF6FF",
        groundBase: "#B6D2E8",
        groundAccent: "#8BAAC4",
        fogColor: 0xc4dcf2,
        fogNear: 22,
        fogFar: 90,
        skyBg: 0xc4dcf2,
        hemiSky: 0xe8f7ff,
        hemiGround: 0x5c7c99,
        dirColor: 0xe0f5ff,
        dirInt: 1.2,
        propStyle: "frost",
        particleStyle: "snow",
        particleColor: 0xffffff,
      },
      mechanics: { movingGates: true, barricades: true, bombers: false, twinRiskGates: false, shieldBrutes: false, megaCrate999: false },
    },
    {
      id: 3,
      name: "暗夜隧道",
      desc: "自爆绿尸 + 赌命门 · 毒液母巢",
      accent: "#FF2E93",
      bossName: "毒液母巢",
      bossAsset: "boss_venom",
      bossHp: 80000,
      bossSkill: "酸液毒池",
      bossSkillType: "venom",
      shieldThreshold: 0.50,
      hordeCount: 135,
      crateScale: 2.1,
      zombieScale: 1.9,
      bounty: 520,
      climaxTime: 34,
      theme: {
        roadColor: "#282C3E",
        lineColor: "#00F0FF",
        edgeColor: "#FF2E93",
        groundBase: "#141829",
        groundAccent: "#221A3B",
        fogColor: 0x181c30,
        fogNear: 18,
        fogFar: 86,
        skyBg: 0x181c30,
        hemiSky: 0x89d6ff,
        hemiGround: 0x3b1847,
        dirColor: 0xc4f0ff,
        dirInt: 1.05,
        propStyle: "neon",
        particleStyle: "neon",
        particleColor: 0x00f0ff,
      },
      mechanics: { movingGates: false, barricades: false, bombers: true, twinRiskGates: true, shieldBrutes: false, megaCrate999: false },
    },
    {
      id: 4,
      name: "熔岩断桥",
      desc: "盾牌暴徒 + 999神装箱 · 熔岩毁灭者",
      accent: "#FF6A00",
      bossName: "熔岩毁灭者",
      bossAsset: "boss_lava",
      bossHp: 180000,
      bossSkill: "横扫熔岩激光",
      bossSkillType: "laser",
      shieldThreshold: 0.50,
      hordeCount: 155,
      crateScale: 2.9,
      zombieScale: 2.6,
      bounty: 800,
      climaxTime: 35,
      theme: {
        roadColor: "#3B2A2A",
        lineColor: "#FF6A00",
        edgeColor: "#FF9F1C",
        groundBase: "#4D1E14",
        groundAccent: "#FF4D00",
        fogColor: 0x6b2d1f,
        fogNear: 20,
        fogFar: 88,
        skyBg: 0x6b2d1f,
        hemiSky: 0xffb380,
        hemiGround: 0x42140a,
        dirColor: 0xffb86b,
        dirInt: 1.25,
        propStyle: "lava",
        particleStyle: "ember",
        particleColor: 0xff7722,
      },
      mechanics: { movingGates: false, barricades: false, bombers: false, twinRiskGates: false, shieldBrutes: true, megaCrate999: true },
    },
    {
      id: 5,
      name: "终末要塞",
      desc: "全机制双路压境 · 三阶段末日霸主",
      accent: "#FFD700",
      bossName: "末日霸主",
      bossAsset: "boss_overlord",
      bossHp: 350000,
      bossSkill: "末日裁决",
      bossSkillType: "overlord",
      shieldThreshold: 0.60,
      hordeCount: 180,
      crateScale: 3.8,
      zombieScale: 3.4,
      bounty: 1400,
      climaxTime: 36,
      theme: {
        roadColor: "#32303B",
        lineColor: "#FFD700",
        edgeColor: "#FF3838",
        groundBase: "#241922",
        groundAccent: "#3D1D28",
        fogColor: 0x3b212a,
        fogNear: 20,
        fogFar: 90,
        skyBg: 0x3b212a,
        hemiSky: 0xffd1b8,
        hemiGround: 0x2c1421,
        dirColor: 0xffe4b5,
        dirInt: 1.2,
        propStyle: "fortress",
        particleStyle: "storm",
        particleColor: 0xffd700,
      },
      mechanics: { movingGates: true, barricades: true, bombers: true, twinRiskGates: true, shieldBrutes: true, megaCrate999: true },
    },
  ];

  // ---------------- Meta Progression ----------------
  const DEFAULT_META = {
    gold: 120,
    unlockedStage: 1,
    selectedStage: 1,
    clearedStages: [],
    atkLv: 0,
    squadLv: 0,
    rateLv: 0,
  };

  function loadMeta() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return Object.assign({}, DEFAULT_META, { clearedStages: [] });
      const parsed = JSON.parse(raw);
      return Object.assign({}, DEFAULT_META, parsed, {
        clearedStages: Array.isArray(parsed.clearedStages) ? parsed.clearedStages : [],
      });
    } catch (_) {
      return Object.assign({}, DEFAULT_META, { clearedStages: [] });
    }
  }

  let meta = loadMeta();
  function saveMeta() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(meta));
    } catch (_) {}
  }

  function getUpgradeInfo(key) {
    if (key === "atk") {
      const lv = meta.atkLv || 0;
      return {
        key: key,
        name: "基础攻击",
        lv: lv,
        maxLv: 20,
        cost: Math.round(50 * Math.pow(1.45, lv)),
        valText: "+" + (lv * 20) + "%",
        mult: 1 + lv * 0.20,
      };
    }
    if (key === "squad") {
      const lv = meta.squadLv || 0;
      return {
        key: key,
        name: "开局人数",
        lv: lv,
        maxLv: 12,
        cost: Math.round(80 * Math.pow(1.55, lv)),
        valText: (1 + lv) + "人",
        startCount: 1 + lv,
      };
    }
    const lv = meta.rateLv || 0;
    return {
      key: "rate",
      name: "射速强化",
      lv: lv,
      maxLv: 15,
      cost: Math.round(60 * Math.pow(1.48, lv)),
      valText: "+" + (lv * 12) + "%",
      mult: 1 + lv * 0.12,
    };
  }

  // ---------------- DOM References ----------------
  const canvas = document.getElementById("game-canvas");
  const shellEl = document.getElementById("game-shell");
  const damageFlashEl = document.getElementById("damage-flash");
  const calloutLayer = document.getElementById("callout-layer");
  const hudEl = document.getElementById("hud");
  const hudStage = document.getElementById("hud-stage");
  const hudWeaponIcon = document.getElementById("hud-weapon-icon");
  const hudWeaponName = document.getElementById("hud-weapon-name");
  const hudGold = document.getElementById("hud-gold");
  const btnMute = document.getElementById("btn-mute");
  const bossBarWrap = document.getElementById("boss-bar-wrap");
  const bossNameEl = document.getElementById("boss-name");
  const bossShieldTag = document.getElementById("boss-shield-tag");
  const bossHpText = document.getElementById("boss-hp-text");
  const bossBarFill = document.getElementById("boss-bar-fill");
  const bossShieldFill = document.getElementById("boss-shield-fill");
  const telegraphBanner = document.getElementById("telegraph-banner");
  const telegraphText = document.getElementById("telegraph-text");
  const crownBadge = document.getElementById("crown-badge");
  const progressFill = document.getElementById("stage-progress-fill");
  const warningBanner = document.getElementById("warning-banner");
  const warningText = document.getElementById("warning-text");

  const titleOverlay = document.getElementById("title-overlay");
  const btnStageSelect = document.getElementById("btn-stage-select");
  const titleStageDot = document.getElementById("title-stage-dot");
  const titleStageLabel = document.getElementById("title-stage-label");
  const titleGoldVal = document.getElementById("title-gold-val");
  const titleMetaStrip = document.getElementById("title-meta-strip");
  const btnStart = document.getElementById("btn-start");

  const stageModal = document.getElementById("stage-modal");
  const btnCloseStageModal = document.getElementById("btn-close-stage-modal");
  const stageListEl = document.getElementById("stage-list");

  const victoryOverlay = document.getElementById("victory-overlay");
  const defeatOverlay = document.getElementById("defeat-overlay");
  const victoryMetaStrip = document.getElementById("victory-meta-strip");
  const defeatMetaStrip = document.getElementById("defeat-meta-strip");
  const btnNextStage = document.getElementById("btn-next-stage");
  const btnVictoryHome = document.getElementById("btn-victory-home");
  const btnRetry = document.getElementById("btn-retry");
  const btnDefeatHome = document.getElementById("btn-defeat-home");

  victoryMetaStrip.innerHTML = titleMetaStrip.innerHTML;
  defeatMetaStrip.innerHTML = titleMetaStrip.innerHTML;

  // ---------------- Three.js Core Setup ----------------
  const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe8b87d);
  scene.fog = new THREE.Fog(0xe8b87d, 26, 98);

  const camera = new THREE.PerspectiveCamera(46, 9 / 19.5, 0.5, 160);
  camera.position.set(0, 10.2, 16.2);
  camera.lookAt(0, 0.8, -7.5);

  const hemiLight = new THREE.HemisphereLight(0xfff0d4, 0x7c5533, 1.05);
  scene.add(hemiLight);
  const dirLight = new THREE.DirectionalLight(0xfff2cf, 1.15);
  dirLight.position.set(10, 22, 12);
  scene.add(dirLight);

  function resize() {
    const w = shellEl.clientWidth || 390;
    const h = shellEl.clientHeight || 844;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize);
  resize();

  // ---------------- Texture & Sprite Sheet Loader ----------------
  const texLoader = new THREE.TextureLoader();
  const textures = {};
  const loadedImages = {};

  function loadTex(key, url) {
    const t = texLoader.load(url, function (tex) {
      loadedImages[key] = tex.image;
    });
    t.encoding = THREE.sRGBEncoding;
    textures[key] = t;
    return t;
  }

  Object.keys(ASSETS).forEach(function (k) { loadTex(k, ASSETS[k]); });

  function buildSheetFrameMaterials(url, frames, tintHex) {
    const mats = [];
    for (let i = 0; i < frames; i++) {
      const idx = i;
      const t = texLoader.load(url, function (tex) {
        if (idx === 0) loadedImages[url] = tex.image;
      });
      t.encoding = THREE.sRGBEncoding;
      t.repeat.set(1 / frames, 1);
      t.offset.set(i / frames, 0);
      t.minFilter = THREE.LinearFilter;
      t.magFilter = THREE.LinearFilter;
      const mat = new THREE.MeshBasicMaterial({
        map: t,
        transparent: true,
        alphaTest: 0.14,
        side: THREE.DoubleSide,
        color: tintHex !== undefined ? tintHex : 0xffffff,
      });
      mats.push(mat);
    }
    return mats;
  }

  const heroFrameMats = buildSheetFrameMaterials(ASSETS.heroSheet, 4, 0xffffff);
  const zombieFrameMats = buildSheetFrameMaterials(ASSETS.zombieSheet, 4, 0xffffff);
  const zombieFlashMats = buildSheetFrameMaterials(ASSETS.zombieSheet, 4, 0xffffff);
  zombieFlashMats.forEach(function (m) { m.color.setRGB(2.6, 2.6, 2.6); });
  const bomberFrameMats = buildSheetFrameMaterials(ASSETS.zombieSheet, 4, 0x7aff45);

  const bruteMat = new THREE.MeshBasicMaterial({ map: textures.brute, transparent: true, alphaTest: 0.14, side: THREE.DoubleSide });
  const bruteFlashMat = new THREE.MeshBasicMaterial({ map: textures.brute, transparent: true, alphaTest: 0.14, side: THREE.DoubleSide, color: new THREE.Color(2.6, 2.6, 2.6) });

  // ---------------- Procedural Stage Environment ----------------
  function makeRoadTexture(theme) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const g = c.getContext("2d");

    g.fillStyle = theme.roadColor;
    g.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 1600; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      g.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,0.045)" : "rgba(0,0,0,0.08)";
      g.fillRect(x, y, 2 + Math.random() * 3, 2 + Math.random() * 3);
    }

    if (theme.propStyle === "frost") {
      g.fillStyle = "rgba(180,235,255,0.14)";
      for (let i = 0; i < 14; i++) {
        g.fillRect(30 + Math.random() * 420, Math.random() * 512, 35 + Math.random() * 60, 8 + Math.random() * 14);
      }
    } else if (theme.propStyle === "lava") {
      g.strokeStyle = "#FF6A00";
      g.lineWidth = 5;
      for (let i = 0; i < 5; i++) {
        const y0 = i * 105 + 20;
        g.beginPath();
        g.moveTo(14, y0);
        g.lineTo(52, y0 + 18);
        g.lineTo(36, y0 + 42);
        g.stroke();
        g.beginPath();
        g.moveTo(498, y0 + 30);
        g.lineTo(458, y0 + 46);
        g.lineTo(476, y0 + 70);
        g.stroke();
      }
    } else if (theme.propStyle === "fortress") {
      g.strokeStyle = "rgba(255,255,255,0.09)";
      g.lineWidth = 3;
      for (let y = 0; y < 512; y += 64) {
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(512, y);
        g.stroke();
      }
    }

    g.fillStyle = theme.edgeColor;
    g.fillRect(14, 0, 12, 512);
    g.fillRect(486, 0, 12, 512);

    g.fillStyle = theme.lineColor;
    for (let y = 16; y < 512; y += 96) {
      g.fillRect(249, y, 14, 52);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 14);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeGroundTexture(theme) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = theme.groundBase;
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 420; i++) {
      g.fillStyle = Math.random() > 0.45 ? theme.groundAccent : "rgba(255,255,255,0.08)";
      g.globalAlpha = 0.25 + Math.random() * 0.3;
      g.beginPath();
      g.arc(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 7, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(16, 24);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createWoodCrateSideTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = "#B87435";
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#9D5F26";
    for (let y = 0; y < 256; y += 44) g.fillRect(0, y, 256, 7);
    g.strokeStyle = "#6E421B";
    g.lineWidth = 18;
    g.beginPath();
    g.moveTo(22, 22);
    g.lineTo(234, 234);
    g.stroke();
    g.strokeStyle = "#FFD700";
    g.lineWidth = 18;
    g.strokeRect(10, 10, 236, 236);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createHazardTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 128;
    const g = c.getContext("2d");
    g.fillStyle = "#FFD700";
    g.fillRect(0, 0, 256, 128);
    g.fillStyle = "#1B1B1B";
    for (let x = -128; x < 384; x += 48) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + 24, 0);
      g.lineTo(x - 16, 128);
      g.lineTo(x - 40, 128);
      g.closePath();
      g.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  const woodCrateTex = createWoodCrateSideTexture();
  const hazardTex = createHazardTexture();

  let roadTex = null;
  let groundTex = null;
  const roadMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const groundMat = new THREE.MeshLambertMaterial({ color: 0xffffff });

  const roadMesh = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 190), roadMat);
  roadMesh.rotation.x = -Math.PI / 2;
  roadMesh.position.set(0, 0, -76);
  scene.add(roadMesh);

  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(180, 220), groundMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.set(0, -0.05, -86);
  scene.add(groundMesh);

  const propsGroup = new THREE.Group();
  scene.add(propsGroup);
  let scrollProps = [];

  const AMBIENT_COUNT = 90;
  const ambientGeo = new THREE.BufferGeometry();
  const ambientPositions = new Float32Array(AMBIENT_COUNT * 3);
  for (let i = 0; i < AMBIENT_COUNT; i++) {
    ambientPositions[i * 3] = (Math.random() - 0.5) * 26;
    ambientPositions[i * 3 + 1] = 0.5 + Math.random() * 14;
    ambientPositions[i * 3 + 2] = -60 + Math.random() * 75;
  }
  ambientGeo.setAttribute("position", new THREE.BufferAttribute(ambientPositions, 3));
  const ambientMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.28, transparent: true, opacity: 0.65 });
  const ambientPoints = new THREE.Points(ambientGeo, ambientMat);
  scene.add(ambientPoints);

  function rebuildPropsForTheme(theme) {
    while (propsGroup.children.length > 0) {
      propsGroup.remove(propsGroup.children[0]);
    }
    scrollProps = [];
    const style = theme.propStyle;

    const railColor = style === "frost" ? 0xcceeff : style === "neon" ? 0x00f0ff : style === "lava" ? 0x4d342d : style === "fortress" ? 0x524c5c : 0xb8aea2;
    const postColor = style === "neon" ? 0xff2e93 : style === "lava" ? 0xff6a00 : style === "fortress" ? 0xffd700 : 0x5c534c;
    const railMat = style === "neon" ? new THREE.MeshBasicMaterial({ color: railColor }) : new THREE.MeshLambertMaterial({ color: railColor });
    const postMat = (style === "neon" || style === "lava") ? new THREE.MeshBasicMaterial({ color: postColor }) : new THREE.MeshLambertMaterial({ color: postColor });

    for (let i = 0; i < 16; i++) {
      const z = 12 - i * 9.5;
      const g = new THREE.Group();
      g.position.z = z;

      for (const side of [-1, 1]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 9.5), railMat);
        rail.position.set(side * 4.95, 0.45, 0);
        g.add(rail);

        const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.9, 0.24), postMat);
        post.position.set(side * 5.05, 0.45, 0);
        g.add(post);

        if (style === "neon") {
          const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 6.2, 0.32), new THREE.MeshLambertMaterial({ color: 0x202642 }));
          pillar.position.set(side * 5.4, 3.1, 0);
          g.add(pillar);
          const strip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 5.2, 0.14), new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xff2e93 : 0x00f0ff }));
          strip.position.set(side * 5.2, 3.1, 0);
          g.add(strip);
        } else if (style === "frost" && i % 2 === 0) {
          const crystal = new THREE.Mesh(new THREE.ConeGeometry(0.85, 3.4, 5), new THREE.MeshLambertMaterial({ color: 0x8be4ff }));
          crystal.position.set(side * (6.8 + (i % 3) * 0.7), 1.6, 0);
          crystal.rotation.z = side * -0.18;
          g.add(crystal);
        } else if (style === "lava" && i % 2 === 0) {
          const rock = new THREE.Mesh(new THREE.ConeGeometry(1.1, 3.8, 6), new THREE.MeshLambertMaterial({ color: 0x2c1c1c }));
          rock.position.set(side * (6.9 + (i % 2) * 0.9), 1.8, 0);
          g.add(rock);
          const glow = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.25, 1.2), new THREE.MeshBasicMaterial({ color: 0xff5500 }));
          glow.position.set(side * 6.5, 0.15, 0);
          g.add(glow);
        } else if (style === "fortress" && i % 2 === 0) {
          const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.9, 4.4, 0.9), new THREE.MeshLambertMaterial({ color: 0x3b3847 }));
          pylon.position.set(side * 6.2, 2.2, 0);
          g.add(pylon);
          const beacon = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.5), new THREE.MeshBasicMaterial({ color: 0xffd700 }));
          beacon.position.set(side * 6.2, 4.55, 0);
          g.add(beacon);
        } else if (style === "wasteland" && i % 3 === 0) {
          const car = new THREE.Group();
          const body = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.72, 3.4), new THREE.MeshLambertMaterial({ color: i % 2 === 0 ? 0x8c4a32 : 0x4e6151 }));
          body.position.y = 0.42;
          car.add(body);
          const cab = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.56, 1.7), new THREE.MeshLambertMaterial({ color: 0x6b3a26 }));
          cab.position.set(0, 0.98, -0.15);
          car.add(cab);
          car.position.set(side * 7.4, 0, 0);
          car.rotation.y = side * 0.25;
          g.add(car);
        }
      }

      propsGroup.add(g);
      scrollProps.push(g);
    }
  }

  let currentTheme = STAGES[0].theme;
  function applyStageTheme(stage) {
    currentTheme = stage.theme;
    scene.background = new THREE.Color(currentTheme.skyBg);
    scene.fog = new THREE.Fog(currentTheme.fogColor, currentTheme.fogNear, currentTheme.fogFar);
    hemiLight.color.setHex(currentTheme.hemiSky);
    hemiLight.groundColor.setHex(currentTheme.hemiGround);
    dirLight.color.setHex(currentTheme.dirColor);
    dirLight.intensity = currentTheme.dirInt;

    if (roadTex) roadTex.dispose();
    if (groundTex) groundTex.dispose();
    roadTex = makeRoadTexture(currentTheme);
    groundTex = makeGroundTexture(currentTheme);
    roadMat.map = roadTex;
    roadMat.needsUpdate = true;
    groundMat.map = groundTex;
    groundMat.needsUpdate = true;

    ambientMat.color.setHex(currentTheme.particleColor);
    ambientMat.size = currentTheme.particleStyle === "snow" ? 0.34 : currentTheme.particleStyle === "ember" ? 0.32 : 0.24;
    rebuildPropsForTheme(currentTheme);
  }

  // ---------------- Shared Geometries & Canvas Label Helper ----------------
  const shadowGeo = new THREE.CircleGeometry(0.46, 14);
  const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.34, depthWrite: false });
  const trooperGeo = new THREE.PlaneGeometry(1.30, 1.62);
  const zombieGeo = new THREE.PlaneGeometry(1.12, 1.40);
  const bruteGeo = new THREE.PlaneGeometry(1.85, 1.95);
  const bulletGeo = new THREE.SphereGeometry(0.16, 7, 7);
  const sparkGeo = new THREE.BoxGeometry(0.18, 0.18, 0.18);

  function createTextPlane(w, h, drawFn) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 128;
    const g = c.getContext("2d");
    drawFn(g, 256, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    return { mesh: mesh, canvas: c, ctx: g, tex: tex };
  }

  // ---------------- Dynamic World Groups ----------------
  const entityGroup = new THREE.Group();
  scene.add(entityGroup);
  const squadGroup = new THREE.Group();
  scene.add(squadGroup);
  const fxGroup = new THREE.Group();
  scene.add(fxGroup);

  const squadBadge = createTextPlane(1.7, 0.72, function () {});
  squadBadge.mesh.position.set(0, 2.35, 2.6);
  squadBadge.mesh.renderOrder = 25;
  scene.add(squadBadge.mesh);

  function updateSquadBadge(count) {
    const g = squadBadge.ctx;
    g.clearRect(0, 0, 256, 128);
    g.fillStyle = "rgba(12, 22, 42, 0.85)";
    g.strokeStyle = "#00E5FF";
    g.lineWidth = 7;
    g.beginPath();
    g.roundRect(42, 22, 172, 82, 41);
    g.fill();
    g.stroke();
    g.fillStyle = "#FFFFFF";
    g.font = "900 54px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(String(count), 128, 65);
    squadBadge.tex.needsUpdate = true;
  }

  const muzzleMat = new THREE.MeshBasicMaterial({ color: 0xffe44d, transparent: true, opacity: 0.0 });
  const muzzleFlash = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), muzzleMat);
  muzzleFlash.position.set(0, 0.92, 1.6);
  scene.add(muzzleFlash);

  const laserCoreMat = new THREE.MeshBasicMaterial({ color: 0xfff8c4, transparent: true, opacity: 0.95 });
  const laserGlowMat = new THREE.MeshBasicMaterial({ color: 0xffd500, transparent: true, opacity: 0.5 });
  const laserGroup = new THREE.Group();
  const laserCore = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1, 8), laserCoreMat);
  laserCore.rotation.x = Math.PI / 2;
  const laserGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 1, 8), laserGlowMat);
  laserGlow.rotation.x = Math.PI / 2;
  laserGroup.add(laserGlow, laserCore);
  laserGroup.visible = false;
  scene.add(laserGroup);

  // ---------------- Game State ----------------
  const PLAYER_Z = 2.6;
  const ROAD_HALF = 3.95;

  const state = {
    mode: "title",
    stageIdx: Math.max(0, Math.min(STAGES.length - 1, (meta.selectedStage || 1) - 1)),
    stageTime: 0,
    runGold: 0,
    kills: 0,
    squadCount: 1,
    maxSquad: 1,
    weaponId: 1,
    hasCrown: false,
    playerX: 0,
    targetX: 0,
    playerVx: 0,
    fireTimer: 0,
    muzzleTimer: 0,
    shakeTime: 0,
    shakeMag: 0,
    bossSpawned: false,
    boss: null,
    bossFightElapsed: 0,
    waveIdx: 0,
    waveTimer: 0,
    hordeLeft: 0,
    hordeSpawnTimer: 0,
    climaxGateTimer: 0,
    laserTimer: 0,
    laserLen: 36,
    laserX: 0,
    animTime: 0,
  };

  let troopers = [];
  let crates = [];
  let gates = [];
  let barricades = [];
  let zombies = [];
  let bullets = [];
  let sparks = [];
  let telegraphs = [];

  function getStage() {
    return STAGES[state.stageIdx] || STAGES[0];
  }

  // ---------------- Squad Formation (Straight-Back 4-Frame Troopers) ----------------
  let crownMesh = null;
  function rebuildSquadVisuals() {
    while (squadGroup.children.length > 0) {
      squadGroup.remove(squadGroup.children[0]);
    }
    troopers = [];
    crownMesh = null;

    const visualCount = Math.min(state.squadCount, 30);
    for (let i = 0; i < visualCount; i++) {
      let ox = 0;
      let oz = 0;
      if (i > 0) {
        const ring = Math.floor((i - 1) / 6) + 1;
        const posInRing = (i - 1) % 6;
        const angle = (posInRing / 6) * Math.PI * 2 + ring * 0.48;
        const rad = 0.42 + ring * 0.36;
        ox = Math.cos(angle) * rad * 1.18;
        oz = Math.sin(angle) * rad * 0.72;
      }

      const holder = new THREE.Group();
      holder.position.set(ox, 0, oz);

      const shadow = new THREE.Mesh(shadowGeo, shadowMat);
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.03;
      holder.add(shadow);

      const mesh = new THREE.Mesh(trooperGeo, heroFrameMats[0]);
      mesh.position.y = 0.72;
      holder.add(mesh);

      squadGroup.add(holder);
      troopers.push({
        holder: holder,
        mesh: mesh,
        ox: ox,
        oz: oz,
        phase: (i * 0.67 + Math.random() * 0.4) % 4,
      });
    }

    if (state.hasCrown && troopers.length > 0) {
      const cMat = new THREE.MeshBasicMaterial({ map: textures.crown, transparent: true, alphaTest: 0.1, depthWrite: false });
      crownMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75), cMat);
      crownMesh.position.set(0, 1.82, 0.05);
      troopers[0].holder.add(crownMesh);
    }

    updateSquadBadge(state.squadCount);
  }

  // ---------------- World Callout Helper ----------------
  function showCallout(text, worldPos, cls) {
    const v = worldPos.clone();
    v.project(camera);
    const w = shellEl.clientWidth || 390;
    const h = shellEl.clientHeight || 844;
    const sx = Math.max(46, Math.min(w - 46, (v.x * 0.5 + 0.5) * w));
    const sy = Math.max(92, Math.min(h - 92, (-v.y * 0.5 + 0.5) * h));
    const el = document.createElement("div");
    el.className = "callout " + (cls || "gold");
    el.textContent = text;
    el.style.left = sx + "px";
    el.style.top = sy + "px";
    calloutLayer.appendChild(el);
    setTimeout(function () { el.remove(); }, 980);
  }

  function triggerShake(mag, dur) {
    state.shakeMag = Math.max(state.shakeMag, mag || 0.22);
    state.shakeTime = Math.max(state.shakeTime, dur || 0.22);
  }

  function triggerDamageFlash() {
    damageFlashEl.classList.add("active");
    setTimeout(function () { damageFlashEl.classList.remove("active"); }, 220);
  }

  function spawnSparks(x, y, z, colorHex, count) {
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    const n = count || 8;
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(sparkGeo, mat);
      m.position.set(x, y, z);
      fxGroup.add(m);
      sparks.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 8,
        vy: 2.5 + Math.random() * 5,
        vz: (Math.random() - 0.5) * 6,
        life: 0.35 + Math.random() * 0.28,
      });
    }
  }

  // ---------------- Entity Spawners ----------------
  function spawnCrate(x, z, hp, rewardType, rewardVal, labelText, isMega) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const sz = isMega ? 2.65 : 2.15;

    const boxMat = new THREE.MeshLambertMaterial({ map: woodCrateTex, color: isMega ? 0xffd54f : 0xffffff });
    const box = new THREE.Mesh(new THREE.BoxGeometry(sz, sz, sz), boxMat);
    box.position.y = sz * 0.5;
    g.add(box);

    let iconTex = textures.shotgun;
    if (rewardType === "weapon" && rewardVal === 3) iconTex = textures.gatling;
    else if (rewardType === "weapon" && rewardVal === 4) iconTex = textures.laser;
    else if (rewardType === "crown" || rewardType === "mega") iconTex = textures.crown;

    const iconMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(isMega ? 1.8 : 1.45, isMega ? 1.8 : 1.45),
      new THREE.MeshBasicMaterial({ map: iconTex, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide })
    );
    iconMesh.position.set(0, sz + 0.92, 0);
    g.add(iconMesh);

    const numPlane = createTextPlane(sz * 0.95, 1.0, function () {});
    numPlane.mesh.position.set(0, sz * 0.52, sz * 0.51);
    g.add(numPlane.mesh);

    const tagPlane = createTextPlane(2.6, 0.72, function (ctx) {
      ctx.clearRect(0, 0, 256, 128);
      ctx.fillStyle = isMega ? "rgba(180, 65, 0, 0.92)" : "rgba(15, 22, 34, 0.84)";
      ctx.strokeStyle = "#FFD700";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(14, 24, 228, 78, 22);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFE666";
      ctx.font = "900 38px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(labelText, 128, 64);
    });
    tagPlane.mesh.position.set(0, sz + 1.88, 0);
    g.add(tagPlane.mesh);

    entityGroup.add(g);
    const crate = {
      group: g,
      box: box,
      iconMesh: iconMesh,
      numPlane: numPlane,
      hp: Math.round(hp),
      maxHp: Math.round(hp),
      rewardType: rewardType,
      rewardVal: rewardVal,
      labelText: labelText,
      halfW: sz * 0.52,
      hitFlash: 0,
      isMega: !!isMega,
    };
    updateCrateNumber(crate);
    crates.push(crate);
  }

  function updateCrateNumber(crate) {
    const g = crate.numPlane.ctx;
    g.clearRect(0, 0, 256, 128);
    g.font = "900 78px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineWidth = 14;
    g.strokeStyle = "#2A1200";
    const s = String(Math.max(0, Math.ceil(crate.hp)));
    g.strokeText(s, 128, 66);
    g.fillStyle = crate.isMega ? "#FFF066" : "#FFFFFF";
    g.fillText(s, 128, 66);
    crate.numPlane.tex.needsUpdate = true;
  }

  function spawnGate(x, z, value, op, moving, shootable) {
    op = op || "add";
    if (shootable === undefined) shootable = true;
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const gateW = 3.55;
    const gateH = 2.65;

    const frameMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
    const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.22, gateH, 0.28), frameMat);
    leftPillar.position.set(-gateW / 2, gateH / 2, 0);
    const rightPillar = new THREE.Mesh(new THREE.BoxGeometry(0.22, gateH, 0.28), frameMat);
    rightPillar.position.set(gateW / 2, gateH / 2, 0);
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(gateW + 0.24, 0.24, 0.3), frameMat);
    topBar.position.set(0, gateH, 0);
    g.add(leftPillar, rightPillar, topBar);

    const isPositive = op === "mul" || (op === "add" && value >= 0);
    const panelMat = new THREE.MeshBasicMaterial({
      color: isPositive ? 0x00b4ff : 0xff2e2e,
      transparent: true,
      opacity: 0.46,
      side: THREE.DoubleSide,
    });
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(gateW - 0.16, gateH - 0.14), panelMat);
    panel.position.set(0, gateH / 2, 0);
    g.add(panel);

    const label = createTextPlane(3.1, 1.5, function () {});
    label.mesh.position.set(0, gateH * 0.55, 0.08);
    g.add(label.mesh);

    entityGroup.add(g);
    const gate = {
      group: g,
      panelMat: panelMat,
      label: label,
      value: value,
      op: op,
      shootable: shootable,
      hitAccum: 0,
      hitsPerStep: 3,
      flippedPositive: isPositive,
      halfW: gateW / 2,
      moving: !!moving,
      movePhase: Math.random() * Math.PI * 2,
      moveSpeed: 1.55,
      moveAmp: 1.9,
      baseX: x,
      triggered: false,
    };
    updateGateVisual(gate);
    gates.push(gate);
  }

  function updateGateVisual(gate) {
    const isPos = gate.op === "mul" || (gate.op === "add" && gate.value >= 0);
    gate.panelMat.color.setHex(isPos ? 0x00c8ff : 0xff2e2e);
    const g = gate.label.ctx;
    g.clearRect(0, 0, 256, 128);
    let txt = "";
    if (gate.op === "mul") txt = "×" + gate.value;
    else if (gate.op === "div") txt = "÷" + gate.value;
    else txt = gate.value >= 0 ? ("+" + gate.value) : String(gate.value);

    g.font = "900 84px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineWidth = 14;
    g.strokeStyle = isPos ? "#003566" : "#5c0000";
    g.strokeText(txt, 128, 66);
    g.fillStyle = "#FFFFFF";
    g.fillText(txt, 128, 66);
    gate.label.tex.needsUpdate = true;
  }

  function spawnBarricade(x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const w = 3.1;
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(w, 1.35, 0.85),
      new THREE.MeshLambertMaterial({ map: hazardTex })
    );
    body.position.y = 0.68;
    g.add(body);

    const lightL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff2222 }));
    lightL.position.set(-w * 0.36, 1.48, 0);
    const lightR = lightL.clone();
    lightR.position.x = w * 0.36;
    g.add(lightL, lightR);

    const tag = createTextPlane(2.1, 0.65, function (ctx) {
      ctx.clearRect(0, 0, 256, 128);
      ctx.fillStyle = "rgba(180, 20, 20, 0.9)";
      ctx.beginPath();
      ctx.roundRect(24, 24, 208, 76, 20);
      ctx.fill();
      ctx.fillStyle = "#FFF";
      ctx.font = "900 44px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🚧 路障", 128, 64);
    });
    tag.mesh.position.set(0, 2.0, 0);
    g.add(tag.mesh);

    entityGroup.add(g);
    barricades.push({ group: g, halfW: w * 0.5, triggered: false });
  }

  function spawnZombie(x, z, type) {
    type = type || "walker";
    const stage = getStage();
    const g = new THREE.Group();
    g.position.set(x, 0, z);

    const isBrute = type === "brute" || type === "shield_brute";
    const isShield = type === "shield_brute";
    const isBomber = type === "bomber";

    const sh = new THREE.Mesh(shadowGeo, shadowMat);
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.03;
    sh.scale.setScalar(isBrute ? 1.55 : 1.0);
    g.add(sh);

    let mesh;
    if (isBrute) {
      mesh = new THREE.Mesh(bruteGeo, bruteMat);
      mesh.position.y = 0.98;
    } else {
      mesh = new THREE.Mesh(zombieGeo, isBomber ? bomberFrameMats[0] : zombieFrameMats[0]);
      mesh.position.y = 0.72;
    }
    g.add(mesh);

    if (isBomber) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.45, 0.62, 16),
        new THREE.MeshBasicMaterial({ color: 0x55ff22, transparent: true, opacity: 0.75, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.06;
      g.add(ring);
    }

    let shieldPlate = null;
    if (isShield) {
      shieldPlate = new THREE.Mesh(
        new THREE.BoxGeometry(1.45, 1.35, 0.16),
        new THREE.MeshLambertMaterial({ color: 0x52657a, emissive: 0x162436 })
      );
      shieldPlate.position.set(0, 0.75, 0.36);
      g.add(shieldPlate);
    }

    entityGroup.add(g);

    const baseHp = isShield ? 190 : isBrute ? 115 : isBomber ? 36 : 26;
    const hp = Math.round(baseHp * stage.zombieScale);
    zombies.push({
      group: g,
      mesh: mesh,
      shieldPlate: shieldPlate,
      type: type,
      hp: hp,
      maxHp: hp,
      speed: isBrute ? 3.5 : isBomber ? 5.6 : 4.6 + Math.random() * 1.0,
      radius: isBrute ? 0.95 : 0.6,
      phase: Math.random() * 4,
      hitFlash: 0,
      goldReward: isBrute ? 8 : isBomber ? 4 : 2,
    });
  }

  // ---------------- Hardcore Boss System ----------------
  function spawnBoss() {
    const stage = getStage();
    state.bossSpawned = true;
    state.bossFightElapsed = 0;

    warningText.textContent = "高能预警！" + stage.bossName + "逼近";
    warningBanner.classList.remove("hidden");
    if (window.ZR_AUDIO) window.ZR_AUDIO.warning();
    setTimeout(function () { warningBanner.classList.add("hidden"); }, 2100);

    const g = new THREE.Group();
    g.position.set(-1.75, 0, -42);

    const size = stage.id === 5 ? 4.9 : 4.4;
    const bossTex = textures[stage.bossAsset] || textures.boss_titan;
    const bossMat = new THREE.MeshBasicMaterial({ map: bossTex, transparent: true, alphaTest: 0.12, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), bossMat);
    mesh.position.y = size * 0.49;
    g.add(mesh);

    const aura = new THREE.Mesh(
      new THREE.RingGeometry(1.55, 2.05, 28),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(stage.accent), transparent: true, opacity: 0.65, side: THREE.DoubleSide })
    );
    aura.rotation.x = -Math.PI / 2;
    aura.position.y = 0.06;
    g.add(aura);

    const shieldDome = new THREE.Mesh(
      new THREE.SphereGeometry(2.45, 18, 14),
      new THREE.MeshBasicMaterial({ color: 0xffd700, transparent: true, opacity: 0.28, wireframe: true })
    );
    shieldDome.position.y = size * 0.48;
    shieldDome.visible = false;
    g.add(shieldDome);

    const hpPlane = createTextPlane(3.2, 1.0, function () {});
    hpPlane.mesh.position.set(0, size + 0.55, 0.1);
    g.add(hpPlane.mesh);

    entityGroup.add(g);

    state.boss = {
      group: g,
      mesh: mesh,
      bossMat: bossMat,
      aura: aura,
      shieldDome: shieldDome,
      hpPlane: hpPlane,
      name: stage.bossName,
      skillName: stage.bossSkill,
      skillType: stage.bossSkillType,
      hp: stage.bossHp,
      maxHp: stage.bossHp,
      shieldTriggered: false,
      shieldActive: false,
      shieldHp: 0,
      shieldMaxHp: Math.round(stage.bossHp * 0.24),
      shieldTimer: 0,
      enragedTriggered: false,
      skillCooldown: 3.2,
      secDmgBucket: 0,
      secDmgTimer: 0,
      hitFlash: 0,
      targetZ: -13.5,
    };

    bossNameEl.textContent = stage.bossName;
    bossBarWrap.classList.remove("hidden");
    bossShieldTag.classList.add("hidden");
    bossShieldFill.classList.add("hidden");
    updateBossHud();

    state.hordeLeft = stage.hordeCount;
    state.hordeSpawnTimer = 0.5;
    state.climaxGateTimer = 1.5;
    spawnGate(2.1, -34, -2, "add", false, true);
  }

  function updateBossHud() {
    const b = state.boss;
    if (!b) return;
    const hpVal = Math.max(0, Math.ceil(b.hp));
    bossHpText.textContent = hpVal + " / " + b.maxHp;
    bossBarFill.style.width = Math.max(0, (b.hp / b.maxHp) * 100) + "%";

    if (b.shieldActive) {
      bossShieldTag.classList.remove("hidden");
      bossShieldFill.classList.remove("hidden");
      bossShieldFill.style.width = Math.max(0, (b.shieldHp / b.shieldMaxHp) * 100) + "%";
    } else {
      bossShieldTag.classList.add("hidden");
      bossShieldFill.classList.add("hidden");
    }

    const g = b.hpPlane.ctx;
    g.clearRect(0, 0, 256, 128);
    g.font = "900 66px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineWidth = 12;
    g.strokeStyle = "#3B0000";
    g.strokeText(String(hpVal), 128, 66);
    g.fillStyle = b.shieldActive ? "#FFE45E" : "#FFFFFF";
    g.fillText(String(hpVal), 128, 66);
    b.hpPlane.tex.needsUpdate = true;
  }

  function spawnBossTelegraph(forceLane) {
    const b = state.boss;
    if (!b) return;
    const type = b.skillType;

    const isSweep = type === "laser";
    const laneCenter = forceLane !== undefined ? forceLane : (state.playerX < 0 ? -2.05 : 2.05);
    const width = isSweep ? 3.2 : 4.2;
    const length = 16.5;

    const g = new THREE.Group();
    g.position.set(isSweep ? -3.2 : laneCenter, 0.08, PLAYER_Z - 3.5);

    const baseMat = new THREE.MeshBasicMaterial({
      color: 0xff1e1e,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const baseZone = new THREE.Mesh(new THREE.PlaneGeometry(width, length), baseMat);
    baseZone.rotation.x = -Math.PI / 2;
    g.add(baseZone);

    const fillMat = new THREE.MeshBasicMaterial({
      color: 0xff5222,
      transparent: true,
      opacity: 0.52,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const fillZone = new THREE.Mesh(new THREE.PlaneGeometry(width, length), fillMat);
    fillZone.rotation.x = -Math.PI / 2;
    fillZone.position.y = 0.02;
    fillZone.scale.set(0.05, 1, 1);
    g.add(fillZone);

    const borderMat = new THREE.MeshBasicMaterial({ color: 0xffd740, transparent: true, opacity: 0.9, side: THREE.DoubleSide });
    const leftEdge = new THREE.Mesh(new THREE.PlaneGeometry(0.14, length), borderMat);
    leftEdge.rotation.x = -Math.PI / 2;
    leftEdge.position.set(-width / 2, 0.04, 0);
    const rightEdge = leftEdge.clone();
    rightEdge.position.x = width / 2;
    g.add(leftEdge, rightEdge);

    fxGroup.add(g);

    telegraphText.textContent = "躲避红区！" + b.skillName;
    telegraphBanner.classList.remove("hidden");
    if (window.ZR_AUDIO) window.ZR_AUDIO.warning();

    telegraphs.push({
      group: g,
      fillZone: fillZone,
      baseMat: baseMat,
      type: type,
      isSweep: isSweep,
      x: g.position.x,
      width: width,
      elapsed: 0,
      duration: 1.55,
      detonated: false,
      fadeTimer: 0.55,
    });
  }

  function damageBoss(rawDmg) {
    const b = state.boss;
    if (!b || state.mode !== "playing") return;

    const softCapPerSec = b.maxHp / 11.2;
    let effDmg = rawDmg;
    if (b.secDmgBucket >= softCapPerSec) {
      effDmg = rawDmg * 0.12;
    } else if (b.secDmgBucket + rawDmg > softCapPerSec) {
      const room = softCapPerSec - b.secDmgBucket;
      effDmg = room + (rawDmg - room) * 0.12;
    }
    b.secDmgBucket += effDmg;
    b.hitFlash = 0.09;

    if (b.shieldActive) {
      b.shieldHp -= effDmg;
      if (b.shieldHp <= 0) {
        b.shieldActive = false;
        b.shieldDome.visible = false;
        showCallout("护盾击破！", new THREE.Vector3(b.group.position.x, 4.2, b.group.position.z), "blue");
        spawnSparks(b.group.position.x, 2.4, b.group.position.z, 0xffd700, 18);
        triggerShake(0.28, 0.25);
      }
      updateBossHud();
      return;
    }

    b.hp -= effDmg;

    const stage = getStage();
    if (!b.shieldTriggered && b.hp > 0 && b.hp <= b.maxHp * stage.shieldThreshold) {
      b.shieldTriggered = true;
      b.shieldActive = true;
      b.shieldHp = b.shieldMaxHp;
      b.shieldTimer = 5.2;
      b.shieldDome.visible = true;
      showCallout("护盾激活！", new THREE.Vector3(b.group.position.x, 4.5, b.group.position.z), "gold");
      triggerShake(0.25, 0.25);
      for (let i = 0; i < 6; i++) {
        spawnZombie(-2.4 + Math.random() * 4.8, b.group.position.z + 2 + Math.random() * 4, stage.mechanics.bombers ? "bomber" : "walker");
      }
    }

    if (stage.id === 5 && !b.enragedTriggered && b.hp > 0 && b.hp <= b.maxHp * 0.30) {
      b.enragedTriggered = true;
      showCallout("末日狂暴！双重打击", new THREE.Vector3(0, 4.5, b.group.position.z), "red");
      b.skillCooldown = 1.0;
    }

    updateBossHud();

    if (b.hp <= 0) {
      defeatBoss();
    }
  }

  function defeatBoss() {
    const b = state.boss;
    if (!b) return;
    const pos = b.group.position.clone();
    spawnSparks(pos.x, 2.2, pos.z, 0xffd700, 28);
    spawnSparks(pos.x, 2.2, pos.z, 0xff5500, 22);
    entityGroup.remove(b.group);
    state.boss = null;
    bossBarWrap.classList.add("hidden");
    telegraphBanner.classList.add("hidden");
    triggerShake(0.45, 0.4);
    if (window.ZR_AUDIO) window.ZR_AUDIO.victory();

    const stage = getStage();
    const totalBounty = stage.bounty + state.runGold;
    meta.gold += stage.bounty;
    if (meta.clearedStages.indexOf(stage.id) === -1) meta.clearedStages.push(stage.id);
    if (stage.id >= meta.unlockedStage && stage.id < STAGES.length) {
      meta.unlockedStage = stage.id + 1;
    }
    saveMeta();

    state.mode = "victory";
    hudEl.classList.add("hidden");
    document.getElementById("victory-sub").textContent = stage.bossName + "已击溃 · 耗时" + Math.max(1, Math.round(state.bossFightElapsed)) + "秒";
    document.getElementById("v-kills").textContent = String(state.kills);
    document.getElementById("v-max-squad").textContent = String(state.maxSquad);
    document.getElementById("v-bounty").textContent = "+" + totalBounty + "金";
    document.getElementById("v-total-gold").textContent = meta.gold + "金";
    btnNextStage.textContent = stage.id < STAGES.length ? ("挑战第 " + (stage.id + 1) + " 关") : "再战终末要塞";
    refreshAllMetaUI();
    victoryOverlay.classList.remove("hidden");
  }

  // ---------------- Stage Wave Script ----------------
  function spawnStageWave(idx) {
    const stage = getStage();
    const m = stage.mechanics;
    const cs = stage.crateScale;
    const zStart = -44;

    if (idx === 0) {
      spawnCrate(-2.1, zStart, 35 * cs, "weapon", 2, "狂暴霰弹");
      spawnGate(2.1, zStart - 3, -2, "add", m.movingGates, true);
      for (let i = 0; i < 6; i++) {
        spawnZombie(1.2 + Math.random() * 2.2, zStart - 10 - i * 1.6, "walker");
      }
    } else if (idx === 1) {
      if (m.barricades) {
        spawnBarricade(-2.1, zStart);
        spawnGate(2.1, zStart - 2, 4, "add", m.movingGates, true);
      } else if (m.twinRiskGates) {
        spawnGate(-2.05, zStart, 2, "mul", false, false);
        spawnGate(2.05, zStart, 2, "div", false, false);
      } else {
        spawnGate(-2.05, zStart, -3, "add", m.movingGates, true);
        spawnGate(2.05, zStart, 3, "add", false, true);
      }
      const zType = m.bombers ? "bomber" : "walker";
      for (let i = 0; i < 8; i++) {
        spawnZombie(-3.0 + Math.random() * 6.0, zStart - 8 - i * 1.4, i % 3 === 0 ? zType : "walker");
      }
    } else if (idx === 2) {
      spawnCrate(2.1, zStart, 110 * cs, "weapon", 3, "火神加特林");
      if (m.barricades) spawnBarricade(-2.1, zStart - 5);
      const bType = m.shieldBrutes ? "shield_brute" : "brute";
      spawnZombie(-2.1, zStart - 10, bType);
      for (let i = 0; i < 8; i++) {
        spawnZombie(-2.8 + Math.random() * 5.6, zStart - 12 - i * 1.3, m.bombers && i % 2 === 0 ? "bomber" : "walker");
      }
    } else if (idx === 3) {
      if (m.megaCrate999) {
        spawnCrate(-2.1, zStart, 999, "mega", 4, "999神装箱", true);
        spawnGate(2.1, zStart - 2, 2, "mul", m.movingGates, false);
      } else {
        spawnCrate(-2.1, zStart, 220 * cs, "weapon", 4, "离子光束");
        spawnGate(2.1, zStart - 2, -4, "add", m.movingGates, true);
      }
      const bType = m.shieldBrutes ? "shield_brute" : "brute";
      spawnZombie(1.8, zStart - 12, bType);
      spawnZombie(-1.8, zStart - 15, bType);
    } else if (idx === 4) {
      spawnCrate(2.1, zStart, 160 * cs, "crown", 1, "雷霆王冠");
      if (m.barricades) spawnBarricade(-2.1, zStart - 3);
      else spawnGate(-2.1, zStart - 3, 5, "add", m.movingGates, true);
      for (let i = 0; i < 10; i++) {
        spawnZombie(-3.0 + Math.random() * 6.0, zStart - 10 - i * 1.2, m.bombers && i % 3 === 0 ? "bomber" : "walker");
      }
    }
  }

  // ---------------- Shooting & Combat ----------------
  function fireSquad() {
    const w = WEAPONS[state.weaponId];
    const atkMult = getUpgradeInfo("atk").mult;
    const crownMult = state.hasCrown ? 1.55 : 1.0;
    const totalDmg = w.dmg * atkMult * crownMult;

    state.muzzleTimer = 0.06;
    muzzleFlash.position.set(state.playerX, 0.92, PLAYER_Z - 0.95);
    muzzleMat.color.setHex(w.color);

    if (window.ZR_AUDIO) {
      if (w.id === 4) window.ZR_AUDIO.laser();
      else window.ZR_AUDIO.shoot(w.id);
    }

    if (w.id === 4) {
      const beamX = state.playerX;
      const beamDmg = totalDmg * Math.min(state.squadCount, 18) * 0.42;
      let minHitZ = -34;

      if (state.boss && Math.abs(state.boss.group.position.x - beamX) < 2.55) {
        damageBoss(beamDmg);
        minHitZ = Math.max(minHitZ, state.boss.group.position.z);
        spawnSparks(beamX, 1.8, state.boss.group.position.z + 0.5, 0xffe44d, 2);
      }
      for (let ci = crates.length - 1; ci >= 0; ci--) {
        const c = crates[ci];
        if (c.hp > 0 && c.group.position.z < PLAYER_Z && Math.abs(c.group.position.x - beamX) < c.halfW + 0.35) {
          hitCrate(c, beamDmg);
          minHitZ = Math.max(minHitZ, c.group.position.z);
        }
      }
      for (let gi = 0; gi < gates.length; gi++) {
        const g = gates[gi];
        if (g.shootable && !g.triggered && g.group.position.z < PLAYER_Z && Math.abs(g.group.position.x - beamX) < g.halfW + 0.2) {
          hitGate(g, 1.2);
        }
      }
      for (let i = zombies.length - 1; i >= 0; i--) {
        const z = zombies[i];
        if (z.group.position.z < PLAYER_Z && Math.abs(z.group.position.x - beamX) < z.radius + 0.5) {
          hitZombie(z, beamDmg * 0.65);
        }
      }

      state.laserTimer = 0.12;
      state.laserX = beamX;
      state.laserLen = Math.max(6, PLAYER_Z - minHitZ);
      return;
    }

    const shooters = Math.min(state.squadCount, 9);
    const dmgPerBullet = (totalDmg * (state.squadCount / shooters)) / w.pellets;
    const bMat = new THREE.MeshBasicMaterial({ color: w.color });

    for (let s = 0; s < shooters; s++) {
      const tr = troopers[s % troopers.length];
      const sx = state.playerX + (tr ? tr.ox : 0);
      const sz = PLAYER_Z + (tr ? tr.oz : 0) - 0.65;
      for (let p = 0; p < w.pellets; p++) {
        const m = new THREE.Mesh(bulletGeo, bMat);
        m.scale.setScalar(w.size / 0.16);
        m.position.set(sx, 0.85, sz);
        fxGroup.add(m);
        const angle = (Math.random() - 0.5) * w.spread;
        bullets.push({
          mesh: m,
          vx: Math.sin(angle) * w.speed,
          vz: -Math.cos(angle) * w.speed,
          dmg: dmgPerBullet,
          life: 1.25,
        });
      }
    }
  }

  function hitCrate(c, dmg) {
    c.hp -= dmg;
    c.hitFlash = 0.08;
    updateCrateNumber(c);
    if (c.hp <= 0) {
      spawnSparks(c.group.position.x, 1.2, c.group.position.z, 0xffd700, 16);
      if (window.ZR_AUDIO) window.ZR_AUDIO.crateBreak();
      triggerShake(0.24, 0.2);

      if (c.rewardType === "weapon") {
        state.weaponId = Math.max(state.weaponId, c.rewardVal);
        updateWeaponHud();
        showCallout("装备 " + WEAPONS[state.weaponId].name + "！", c.group.position.clone().setY(2.4), "gold");
      } else if (c.rewardType === "crown") {
        state.hasCrown = true;
        crownBadge.classList.remove("hidden");
        rebuildSquadVisuals();
        showCallout("雷霆王冠觉醒！", c.group.position.clone().setY(2.6), "gold");
      } else if (c.rewardType === "mega") {
        state.weaponId = 4;
        state.hasCrown = true;
        crownBadge.classList.remove("hidden");
        updateWeaponHud();
        rebuildSquadVisuals();
        showCallout("神装满配！离子光束+王冠", c.group.position.clone().setY(2.8), "gold");
      }
      entityGroup.remove(c.group);
      const idx = crates.indexOf(c);
      if (idx !== -1) crates.splice(idx, 1);
    }
  }

  function hitGate(g, power) {
    if (!g.shootable || g.op !== "add") return;
    g.hitAccum += (power || 1);
    if (g.hitAccum >= g.hitsPerStep) {
      g.hitAccum = 0;
      const wasNeg = g.value < 0;
      g.value = Math.min(20, g.value + 1);
      updateGateVisual(g);
      if (wasNeg && g.value >= 0) {
        g.flippedPositive = true;
        showCallout("逆转！", g.group.position.clone().setY(2.6), "blue");
        if (window.ZR_AUDIO) window.ZR_AUDIO.gatePositive();
      }
    }
  }

  function hitZombie(z, dmg) {
    const actualDmg = z.type === "shield_brute" ? dmg * 0.58 : dmg;
    z.hp -= actualDmg;
    z.hitFlash = 0.08;
    if (z.hp <= 0) {
      const pos = z.group.position.clone();
      state.kills++;
      state.runGold += z.goldReward;
      meta.gold += z.goldReward;
      hudGold.textContent = meta.gold + "金";

      if (z.type === "bomber") {
        spawnSparks(pos.x, 0.9, pos.z, 0x55ff22, 16);
        showCallout("自爆连击！", pos.clone().setY(1.8), "green");
        for (let oi = 0; oi < zombies.length; oi++) {
          const other = zombies[oi];
          if (other !== z && other.hp > 0 && other.group.position.distanceTo(pos) < 3.2) {
            other.hp -= 45 * getStage().zombieScale;
          }
        }
      } else {
        spawnSparks(pos.x, 0.8, pos.z, 0x62ff45, 6);
      }
      entityGroup.remove(z.group);
      const idx = zombies.indexOf(z);
      if (idx !== -1) zombies.splice(idx, 1);
    }
  }

  function changeSquad(delta, reasonPos, calloutCls) {
    const prev = state.squadCount;
    state.squadCount = Math.max(0, Math.min(60, state.squadCount + delta));
    state.maxSquad = Math.max(state.maxSquad, state.squadCount);
    if (state.squadCount !== prev) {
      rebuildSquadVisuals();
      if (reasonPos) {
        const txt = delta >= 0 ? ("+" + delta + " 队员") : (delta + " 队员");
        showCallout(txt, reasonPos, calloutCls || (delta >= 0 ? "blue" : "red"));
      }
    }
    if (state.squadCount <= 0 && state.mode === "playing") {
      triggerDefeat();
    }
  }

  function triggerDefeat() {
    state.mode = "defeat";
    saveMeta();
    hudEl.classList.add("hidden");
    bossBarWrap.classList.add("hidden");
    telegraphBanner.classList.add("hidden");
    warningBanner.classList.add("hidden");
    if (window.ZR_AUDIO) window.ZR_AUDIO.defeat();

    const pct = Math.min(99, Math.round((state.stageTime / getStage().climaxTime) * 100));
    document.getElementById("d-kills").textContent = String(state.kills);
    document.getElementById("d-progress").textContent = pct + "%";
    document.getElementById("d-gold").textContent = "+" + state.runGold + "金";
    document.getElementById("d-total-gold").textContent = meta.gold + "金";
    refreshAllMetaUI();
    defeatOverlay.classList.remove("hidden");
  }

  // ---------------- Clear & Start Run ----------------
  function clearWorld() {
    while (entityGroup.children.length > 0) entityGroup.remove(entityGroup.children[0]);
    while (fxGroup.children.length > 0) fxGroup.remove(fxGroup.children[0]);
    crates = [];
    gates = [];
    barricades = [];
    zombies = [];
    bullets = [];
    sparks = [];
    telegraphs = [];
    state.boss = null;
    laserGroup.visible = false;
    bossBarWrap.classList.add("hidden");
    telegraphBanner.classList.add("hidden");
    warningBanner.classList.add("hidden");
    crownBadge.classList.add("hidden");
  }

  function updateWeaponHud() {
    const w = WEAPONS[state.weaponId];
    hudWeaponIcon.src = w.icon;
    hudWeaponName.textContent = w.name;
  }

  function startRun(stageIdx) {
    if (typeof stageIdx === "number") {
      state.stageIdx = Math.max(0, Math.min(STAGES.length - 1, stageIdx));
      meta.selectedStage = state.stageIdx + 1;
      saveMeta();
    }
    const stage = getStage();
    applyStageTheme(stage);
    clearWorld();

    state.mode = "playing";
    state.stageTime = 0;
    state.runGold = 0;
    state.kills = 0;
    state.squadCount = getUpgradeInfo("squad").startCount;
    state.maxSquad = state.squadCount;
    state.weaponId = 1;
    state.hasCrown = false;
    state.playerX = 0;
    state.targetX = 0;
    state.playerVx = 0;
    state.fireTimer = 0;
    state.bossSpawned = false;
    state.bossFightElapsed = 0;
    state.waveIdx = 0;
    state.waveTimer = 0.6;
    state.hordeLeft = 0;

    rebuildSquadVisuals();
    updateWeaponHud();
    hudStage.textContent = "第 " + stage.id + " 关 · " + stage.name;
    hudGold.textContent = meta.gold + "金";
    progressFill.style.width = "0%";

    titleOverlay.classList.add("hidden");
    victoryOverlay.classList.add("hidden");
    defeatOverlay.classList.add("hidden");
    stageModal.classList.add("hidden");
    hudEl.classList.remove("hidden");

    if (window.ZR_AUDIO) window.ZR_AUDIO.unlock();
  }

  function showTitleScreen() {
    state.mode = "title";
    const stage = getStage();
    applyStageTheme(stage);
    clearWorld();

    state.squadCount = Math.max(3, getUpgradeInfo("squad").startCount);
    state.hasCrown = false;
    state.playerX = 0;
    state.targetX = 0;
    rebuildSquadVisuals();

    hudEl.classList.add("hidden");
    victoryOverlay.classList.add("hidden");
    defeatOverlay.classList.add("hidden");
    titleOverlay.classList.remove("hidden");
    refreshAllMetaUI();
  }

  // ---------------- Meta UI & Stage Selector ----------------
  function refreshAllMetaUI() {
    const stage = getStage();
    titleStageDot.style.background = stage.accent;
    titleStageLabel.textContent = "第 " + stage.id + "/5 关 · " + stage.name + " ▾";
    titleGoldVal.textContent = meta.gold + "金";
    const vGold = document.getElementById("v-total-gold");
    const dGold = document.getElementById("d-total-gold");
    if (vGold) vGold.textContent = meta.gold + "金";
    if (dGold) dGold.textContent = meta.gold + "金";

    const strips = [titleMetaStrip, victoryMetaStrip, defeatMetaStrip];
    for (let si = 0; si < strips.length; si++) {
      strips[si].querySelectorAll(".meta-btn").forEach(function (btn) {
        const key = btn.getAttribute("data-upg");
        const info = getUpgradeInfo(key);
        const maxed = info.lv >= info.maxLv;
        const canAfford = !maxed && meta.gold >= info.cost;
        btn.querySelector('[data-role="lv"]').textContent = info.lv + "级";
        btn.querySelector('[data-role="val"]').textContent = info.valText;
        btn.querySelector('[data-role="cost"]').textContent = maxed ? "已满级" : (info.cost + "金");
        btn.classList.toggle("can-afford", canAfford);
        btn.classList.toggle("disabled", !canAfford);
      });
    }
  }

  function buyUpgrade(key) {
    const info = getUpgradeInfo(key);
    if (info.lv >= info.maxLv || meta.gold < info.cost) return false;
    meta.gold -= info.cost;
    if (key === "atk") meta.atkLv = (meta.atkLv || 0) + 1;
    else if (key === "squad") meta.squadLv = (meta.squadLv || 0) + 1;
    else if (key === "rate") meta.rateLv = (meta.rateLv || 0) + 1;
    saveMeta();
    if (window.ZR_AUDIO) window.ZR_AUDIO.gatePositive();
    if (state.mode === "title") {
      state.squadCount = Math.max(3, getUpgradeInfo("squad").startCount);
      rebuildSquadVisuals();
    }
    refreshAllMetaUI();
    return true;
  }

  function renderStageList() {
    stageListEl.innerHTML = "";
    for (let i = 0; i < STAGES.length; i++) {
      (function (idx) {
        const s = STAGES[idx];
        const unlocked = s.id <= meta.unlockedStage;
        const cleared = meta.clearedStages.indexOf(s.id) !== -1;
        const selected = idx === state.stageIdx;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "stage-item" + (selected ? " selected" : "") + (cleared ? " cleared" : "") + (!unlocked ? " locked" : "");
        const tagTxt = selected ? "当前" : cleared ? "已通关" : unlocked ? "可挑战" : "未解锁";
        btn.innerHTML =
          '<div class="stage-item-left">' +
          '<div class="stage-swatch" style="background:' + s.accent + '"></div>' +
          '<div>' +
          '<div class="stage-item-name">第 ' + s.id + ' 关 · ' + s.name + '</div>' +
          '<div class="stage-item-desc">' + s.desc + '</div>' +
          '</div></div>' +
          '<span class="stage-item-tag">' + tagTxt + '</span>';
        if (unlocked) {
          btn.addEventListener("click", function () {
            state.stageIdx = idx;
            meta.selectedStage = s.id;
            saveMeta();
            applyStageTheme(s);
            refreshAllMetaUI();
            stageModal.classList.add("hidden");
          });
        }
        stageListEl.appendChild(btn);
      })(i);
    }
  }

  [titleMetaStrip, victoryMetaStrip, defeatMetaStrip].forEach(function (strip) {
    strip.addEventListener("click", function (e) {
      const btn = e.target.closest(".meta-btn");
      if (!btn) return;
      buyUpgrade(btn.getAttribute("data-upg"));
    });
  });

  btnStageSelect.addEventListener("click", function () {
    renderStageList();
    stageModal.classList.remove("hidden");
  });
  btnCloseStageModal.addEventListener("click", function () { stageModal.classList.add("hidden"); });
  btnStart.addEventListener("click", function () { startRun(state.stageIdx); });
  btnRetry.addEventListener("click", function () { startRun(state.stageIdx); });
  btnNextStage.addEventListener("click", function () {
    const nextIdx = Math.min(STAGES.length - 1, state.stageIdx + 1);
    startRun(nextIdx);
  });
  btnVictoryHome.addEventListener("click", showTitleScreen);
  btnDefeatHome.addEventListener("click", showTitleScreen);

  btnMute.addEventListener("click", function () {
    if (!window.ZR_AUDIO) return;
    const muted = window.ZR_AUDIO.toggleMute();
    btnMute.textContent = muted ? "🔇" : "🔊";
  });

  // ---------------- Pointer & Keyboard Controls ----------------
  let dragging = false;
  let lastClientX = 0;

  shellEl.addEventListener("pointerdown", function (e) {
    if (state.mode !== "playing") return;
    if (e.target.closest("button")) return;
    dragging = true;
    lastClientX = e.clientX;
  });
  window.addEventListener("pointermove", function (e) {
    if (!dragging || state.mode !== "playing") return;
    const dx = e.clientX - lastClientX;
    lastClientX = e.clientX;
    const w = shellEl.clientWidth || 390;
    state.targetX = Math.max(-ROAD_HALF, Math.min(ROAD_HALF, state.targetX + (dx / w) * 11.2));
  });
  window.addEventListener("pointerup", function () { dragging = false; });

  const keys = { left: false, right: false };
  window.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = true;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = true;
  });
  window.addEventListener("keyup", function (e) {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = false;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = false;
  });

  // ---------------- Main Update Loop ----------------
  let lastTs = performance.now();
  const SCROLL_SPEED = 11.5;

  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.max(0, Math.min(0.05, (now - lastTs) / 1000));
    lastTs = now;
    state.animTime += dt;

    const scrollSpd = state.mode === "playing" ? SCROLL_SPEED : 6.0;
    if (roadTex) roadTex.offset.y += dt * (scrollSpd * 0.145);
    if (groundTex) groundTex.offset.y += dt * (scrollSpd * 0.11);
    for (let i = 0; i < scrollProps.length; i++) {
      const p = scrollProps[i];
      p.position.z += dt * scrollSpd;
      if (p.position.z > 16) p.position.z -= 16 * 9.5;
    }

    const posArr = ambientGeo.attributes.position.array;
    const pStyle = currentTheme.particleStyle;
    for (let i = 0; i < AMBIENT_COUNT; i++) {
      let x = posArr[i * 3];
      let y = posArr[i * 3 + 1];
      let z = posArr[i * 3 + 2];
      z += dt * (scrollSpd * 0.85);
      if (pStyle === "snow") {
        y -= dt * 2.8;
        x += Math.sin(state.animTime * 2 + i) * dt * 1.1;
      } else if (pStyle === "ember") {
        y += dt * 3.2;
        x += Math.cos(state.animTime * 3 + i) * dt * 0.9;
      } else if (pStyle === "neon") {
        y -= dt * 8.0;
      } else {
        y += Math.sin(state.animTime + i) * dt * 0.35;
      }
      if (z > 16) z = -60;
      if (y < 0.2) y = 14;
      if (y > 15) y = 0.5;
      posArr[i * 3] = x;
      posArr[i * 3 + 1] = y;
      posArr[i * 3 + 2] = z;
    }
    ambientGeo.attributes.position.needsUpdate = true;

    const prevX = state.playerX;
    if (state.mode === "playing") {
      if (keys.left) state.targetX = Math.max(-ROAD_HALF, state.targetX - dt * 9.5);
      if (keys.right) state.targetX = Math.min(ROAD_HALF, state.targetX + dt * 9.5);
      state.playerX += (state.targetX - state.playerX) * Math.min(1, dt * 16);
    } else {
      state.playerX = Math.sin(state.animTime * 0.8) * 0.65;
    }
    state.playerVx = (state.playerX - prevX) / Math.max(0.001, dt);
    squadGroup.position.set(state.playerX, 0, PLAYER_Z);
    squadBadge.mesh.position.x = state.playerX;

    const tiltZ = Math.max(-0.22, Math.min(0.22, -state.playerVx * 0.025));
    for (let i = 0; i < troopers.length; i++) {
      const tr = troopers[i];
      const fIdx = ((Math.floor(state.animTime * 9.5 + tr.phase) % 4) + 4) % 4;
      if (tr.mesh.material !== heroFrameMats[fIdx]) {
        tr.mesh.material = heroFrameMats[fIdx];
      }
      tr.mesh.rotation.z = tiltZ;
      tr.mesh.position.y = 0.72 + Math.abs(Math.sin((state.animTime * 9.5 + tr.phase) * Math.PI * 0.5)) * 0.07;
    }
    if (crownMesh) {
      crownMesh.position.y = 1.82 + Math.sin(state.animTime * 5.2) * 0.09;
    }

    if (state.mode === "playing") {
      updatePlaying(dt);
    }

    if (state.shakeTime > 0) {
      state.shakeTime -= dt;
      const sx = (Math.random() - 0.5) * state.shakeMag;
      const sy = (Math.random() - 0.5) * state.shakeMag;
      camera.position.set(sx, 10.2 + sy, 16.2);
      if (state.shakeTime <= 0) state.shakeMag = 0;
    } else {
      camera.position.set(0, 10.2, 16.2);
    }

    renderer.render(scene, camera);
  }

  function updatePlaying(dt) {
    const stage = getStage();
    state.stageTime += dt;

    const prog = state.bossSpawned ? 100 : Math.min(98, (state.stageTime / stage.climaxTime) * 100);
    progressFill.style.width = prog + "%";

    if (!state.bossSpawned) {
      state.waveTimer -= dt;
      if (state.waveTimer <= 0 && state.waveIdx < 5) {
        spawnStageWave(state.waveIdx);
        state.waveIdx++;
        state.waveTimer = stage.climaxTime / 5.4;
      }
      if (state.stageTime >= stage.climaxTime) {
        spawnBoss();
      }
    }

    const w = WEAPONS[state.weaponId];
    const rateMult = getUpgradeInfo("rate").mult * (state.hasCrown ? 1.25 : 1.0);
    state.fireTimer -= dt;
    if (state.fireTimer <= 0) {
      state.fireTimer = 1 / (w.rate * rateMult);
      fireSquad();
    }

    if (state.muzzleTimer > 0) {
      state.muzzleTimer -= dt;
      muzzleMat.opacity = Math.min(0.9, state.muzzleTimer * 15);
    } else {
      muzzleMat.opacity = 0;
    }
    if (state.laserTimer > 0) {
      state.laserTimer -= dt;
      laserGroup.visible = true;
      laserGroup.position.set(state.laserX, 0.92, PLAYER_Z - state.laserLen * 0.5 - 0.6);
      laserCore.scale.set(1, state.laserLen, 1);
      laserGlow.scale.set(1 + Math.sin(state.animTime * 40) * 0.12, state.laserLen, 1);
    } else {
      laserGroup.visible = false;
    }

    for (let i = crates.length - 1; i >= 0; i--) {
      const c = crates[i];
      c.group.position.z += dt * 7.2;
      c.iconMesh.position.y = (c.isMega ? 3.55 : 3.05) + Math.sin(state.animTime * 4.5 + i) * 0.14;
      if (c.hitFlash > 0) {
        c.hitFlash -= dt;
        c.box.scale.setScalar(1.06);
      } else {
        c.box.scale.setScalar(1.0);
      }
      if (c.group.position.z > PLAYER_Z + 1.5) {
        entityGroup.remove(c.group);
        crates.splice(i, 1);
      }
    }

    for (let i = gates.length - 1; i >= 0; i--) {
      const g = gates[i];
      g.group.position.z += dt * 7.6;
      if (g.moving) {
        g.group.position.x = Math.max(-2.35, Math.min(2.35, g.baseX * 0.35 + Math.sin(state.animTime * g.moveSpeed + g.movePhase) * g.moveAmp));
      }
      if (!g.triggered && Math.abs(g.group.position.z - PLAYER_Z) < 0.85 && Math.abs(g.group.position.x - state.playerX) < g.halfW + 0.35) {
        g.triggered = true;
        let delta = 0;
        if (g.op === "mul") delta = state.squadCount * (g.value - 1);
        else if (g.op === "div") delta = -Math.max(1, Math.floor(state.squadCount / 2));
        else delta = g.value;
        if (delta >= 0 && window.ZR_AUDIO) window.ZR_AUDIO.gatePositive();
        else if (delta < 0 && window.ZR_AUDIO) window.ZR_AUDIO.gateNegative();
        changeSquad(delta, g.group.position.clone().setY(2.2), delta >= 0 ? "blue" : "red");
        entityGroup.remove(g.group);
        gates.splice(i, 1);
        continue;
      }
      if (g.group.position.z > PLAYER_Z + 3) {
        entityGroup.remove(g.group);
        gates.splice(i, 1);
      }
    }

    for (let i = barricades.length - 1; i >= 0; i--) {
      const bar = barricades[i];
      bar.group.position.z += dt * 8.0;
      if (!bar.triggered && Math.abs(bar.group.position.z - PLAYER_Z) < 0.85 && Math.abs(bar.group.position.x - state.playerX) < bar.halfW + 0.35) {
        bar.triggered = true;
        const loss = -Math.max(1, Math.ceil(state.squadCount * 0.25));
        triggerShake(0.32, 0.28);
        triggerDamageFlash();
        if (window.ZR_AUDIO) window.ZR_AUDIO.gateNegative();
        showCallout("撞上路障！", bar.group.position.clone().setY(2.4), "red");
        changeSquad(loss, bar.group.position.clone().setY(1.8), "red");
      }
      if (bar.group.position.z > PLAYER_Z + 3) {
        entityGroup.remove(bar.group);
        barricades.splice(i, 1);
      }
    }

    for (let i = zombies.length - 1; i >= 0; i--) {
      const z = zombies[i];
      z.group.position.z += dt * z.speed;
      if (z.group.position.z > -10) {
        const dx = state.playerX - z.group.position.x;
        z.group.position.x += Math.sign(dx) * Math.min(Math.abs(dx), dt * 1.45);
      }

      if (z.hitFlash > 0) z.hitFlash -= dt;

      if (z.type === "brute" || z.type === "shield_brute") {
        z.mesh.material = z.hitFlash > 0 ? bruteFlashMat : bruteMat;
        z.mesh.position.y = 0.98 + Math.abs(Math.sin(state.animTime * 6.5 + z.phase)) * 0.10;
      } else {
        const fIdx = ((Math.floor(state.animTime * 8.5 + z.phase) % 4) + 4) % 4;
        const set = z.hitFlash > 0 ? zombieFlashMats : (z.type === "bomber" ? bomberFrameMats : zombieFrameMats);
        if (z.mesh.material !== set[fIdx]) z.mesh.material = set[fIdx];
        z.mesh.position.y = 0.72 + Math.abs(Math.sin(state.animTime * 8.5 + z.phase)) * 0.08;
      }

      if (z.group.position.z >= PLAYER_Z - 0.55) {
        const nearX = Math.abs(z.group.position.x - state.playerX) < 1.35 + z.radius;
        if (nearX) {
          const loss = z.type === "bomber" ? -2 : (z.type === "brute" || z.type === "shield_brute") ? -2 : -1;
          triggerShake(0.2, 0.18);
          triggerDamageFlash();
          if (z.type === "bomber") spawnSparks(z.group.position.x, 0.9, z.group.position.z, 0x55ff22, 14);
          changeSquad(loss, z.group.position.clone().setY(1.8), "red");
        }
        entityGroup.remove(z.group);
        zombies.splice(i, 1);
      }
    }

    if (state.boss) {
      const b = state.boss;
      state.bossFightElapsed += dt;
      b.secDmgTimer += dt;
      if (b.secDmgTimer >= 1.0) {
        b.secDmgTimer = 0;
        b.secDmgBucket = 0;
      }

      if (b.group.position.z < b.targetZ) {
        b.group.position.z += dt * 5.2;
      } else {
        b.group.position.x = -1.75 + Math.sin(state.animTime * 0.75) * 0.55;
        b.mesh.scale.set(1 + Math.sin(state.animTime * 4.0) * 0.025, 1 - Math.sin(state.animTime * 4.0) * 0.025, 1);
      }
      b.aura.rotation.z += dt * 1.4;
      if (b.shieldActive) {
        b.shieldDome.rotation.y += dt * 1.8;
        b.shieldTimer -= dt;
        if (b.shieldTimer <= 0) {
          b.shieldActive = false;
          b.shieldDome.visible = false;
          updateBossHud();
        }
      }
      if (b.hitFlash > 0) {
        b.hitFlash -= dt;
        b.bossMat.color.setRGB(2.0, 2.0, 2.0);
      } else {
        b.bossMat.color.setRGB(1, 1, 1);
      }

      b.skillCooldown -= dt;
      if (b.skillCooldown <= 0 && b.group.position.z >= b.targetZ - 2) {
        spawnBossTelegraph();
        if (b.enragedTriggered) {
          setTimeout(function () {
            if (state.mode === "playing" && state.boss) spawnBossTelegraph(state.playerX < 0 ? 2.05 : -2.05);
          }, 850);
          b.skillCooldown = 3.2;
        } else {
          b.skillCooldown = 3.8 + Math.random() * 0.7;
        }
      }

      if (state.hordeLeft > 0) {
        state.hordeSpawnTimer -= dt;
        if (state.hordeSpawnTimer <= 0) {
          state.hordeSpawnTimer = 0.42;
          const batch = Math.min(state.hordeLeft, 2);
          for (let k = 0; k < batch; k++) {
            spawnZombie(1.1 + Math.random() * 2.5, -34 - Math.random() * 4, stage.mechanics.bombers && Math.random() < 0.25 ? "bomber" : "walker");
          }
          state.hordeLeft -= batch;
        }
      }
      state.climaxGateTimer -= dt;
      if (state.climaxGateTimer <= 0) {
        state.climaxGateTimer = 7.5;
        spawnGate(2.05, -36, -2, "add", stage.mechanics.movingGates, true);
      }
    }

    for (let i = telegraphs.length - 1; i >= 0; i--) {
      const tg = telegraphs[i];
      if (!tg.detonated) {
        tg.elapsed += dt;
        const ratio = Math.min(1, tg.elapsed / tg.duration);
        tg.fillZone.scale.set(ratio, 1, 1);
        if (tg.isSweep) {
          tg.x = -3.2 + ratio * 6.4;
          tg.group.position.x = tg.x;
        }
        if (tg.elapsed >= tg.duration) {
          tg.detonated = true;
          telegraphBanner.classList.add("hidden");
          const color = tg.type === "ice" ? 0x80ecff : tg.type === "venom" ? 0x55ff22 : 0xff4500;
          spawnSparks(tg.x, 0.9, PLAYER_Z - 1.0, color, 22);
          triggerShake(0.35, 0.3);
          if (window.ZR_AUDIO) window.ZR_AUDIO.crateBreak();

          if (Math.abs(state.playerX - tg.x) < tg.width * 0.5 + 0.35) {
            const loss = -Math.max(1, Math.ceil(state.squadCount * 0.30));
            triggerDamageFlash();
            showCallout("重创！", new THREE.Vector3(state.playerX, 2.5, PLAYER_Z), "red");
            changeSquad(loss, new THREE.Vector3(state.playerX, 1.8, PLAYER_Z), "red");
          } else {
            showCallout("完美闪避！", new THREE.Vector3(state.playerX, 2.4, PLAYER_Z), "green");
          }
          if (tg.type === "venom") {
            spawnZombie(tg.x - 0.6, PLAYER_Z - 10, "bomber");
            spawnZombie(tg.x + 0.6, PLAYER_Z - 12, "bomber");
          }
        }
      } else {
        tg.fadeTimer -= dt;
        tg.baseMat.opacity = Math.max(0, tg.fadeTimer * 0.6);
        if (tg.fadeTimer <= 0) {
          fxGroup.remove(tg.group);
          telegraphs.splice(i, 1);
        }
      }
    }

    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.mesh.position.x += b.vx * dt;
      b.mesh.position.z += b.vz * dt;
      b.life -= dt;
      let hit = false;

      if (state.boss) {
        const bp = state.boss.group.position;
        if (Math.abs(b.mesh.position.z - bp.z) < 2.2 && Math.abs(b.mesh.position.x - bp.x) < 2.3) {
          damageBoss(b.dmg);
          hit = true;
        }
      }
      if (!hit) {
        for (let bi = 0; bi < barricades.length; bi++) {
          const bar = barricades[bi];
          if (Math.abs(b.mesh.position.z - bar.group.position.z) < 0.7 && Math.abs(b.mesh.position.x - bar.group.position.x) < bar.halfW) {
            spawnSparks(b.mesh.position.x, 0.8, b.mesh.position.z, 0xffd700, 2);
            hit = true;
            break;
          }
        }
      }
      if (!hit) {
        for (let ci = 0; ci < crates.length; ci++) {
          const c = crates[ci];
          if (Math.abs(b.mesh.position.z - c.group.position.z) < c.halfW + 0.25 && Math.abs(b.mesh.position.x - c.group.position.x) < c.halfW + 0.2) {
            hitCrate(c, b.dmg);
            hit = true;
            break;
          }
        }
      }
      if (!hit) {
        for (let gi = 0; gi < gates.length; gi++) {
          const g = gates[gi];
          if (g.shootable && !g.triggered && Math.abs(b.mesh.position.z - g.group.position.z) < 0.55 && Math.abs(b.mesh.position.x - g.group.position.x) < g.halfW) {
            hitGate(g, 1);
            hit = true;
            break;
          }
        }
      }
      if (!hit) {
        for (let zi = zombies.length - 1; zi >= 0; zi--) {
          const z = zombies[zi];
          if (Math.abs(b.mesh.position.z - z.group.position.z) < z.radius + 0.35 && Math.abs(b.mesh.position.x - z.group.position.x) < z.radius + 0.25) {
            hitZombie(z, b.dmg);
            hit = true;
            break;
          }
        }
      }

      if (hit || b.life <= 0) {
        fxGroup.remove(b.mesh);
        bullets.splice(i, 1);
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.mesh.position.x += s.vx * dt;
      s.mesh.position.y += s.vy * dt;
      s.mesh.position.z += s.vz * dt;
      s.vy -= dt * 16;
      s.life -= dt;
      if (s.life <= 0) {
        fxGroup.remove(s.mesh);
        sparks.splice(i, 1);
      }
    }
  }

  // ---------------- Verification & Debug Hooks ----------------
  window.__ZR = {
    getState: function () {
      return {
        mode: state.mode,
        stageId: getStage().id,
        stageName: getStage().name,
        squadCount: state.squadCount,
        weaponId: state.weaponId,
        hasCrown: state.hasCrown,
        gold: meta.gold,
        meta: Object.assign({}, meta),
        zombies: zombies.length,
        crates: crates.length,
        gates: gates.length,
        barricades: barricades.length,
        telegraphs: telegraphs.length,
        boss: state.boss ? {
          name: state.boss.name,
          hp: Math.ceil(state.boss.hp),
          maxHp: state.boss.maxHp,
          shieldTriggered: state.boss.shieldTriggered,
          shieldActive: state.boss.shieldActive,
          elapsed: Number(state.bossFightElapsed.toFixed(2)),
        } : null,
        loadedAssets: Object.keys(loadedImages).length,
      };
    },
    unlockAll: function () {
      meta.unlockedStage = 5;
      saveMeta();
      refreshAllMetaUI();
    },
    addGold: function (n) {
      meta.gold += n;
      saveMeta();
      refreshAllMetaUI();
      hudGold.textContent = meta.gold + "金";
    },
    buyUpgrade: function (k) { return buyUpgrade(k); },
    startStage: function (stageNum) { startRun(stageNum - 1); },
    showTitle: function () { showTitleScreen(); },
    setPlayerX: function (x) { state.targetX = x; state.playerX = x; },
    equipMax: function (squad) {
      state.weaponId = 4;
      state.hasCrown = true;
      state.squadCount = squad || 12;
      state.maxSquad = Math.max(state.maxSquad, state.squadCount);
      crownBadge.classList.remove("hidden");
      updateWeaponHud();
      rebuildSquadVisuals();
    },
    jumpToBoss: function () {
      if (!state.bossSpawned) {
        state.stageTime = getStage().climaxTime;
        spawnBoss();
      }
      if (state.boss) state.boss.group.position.z = state.boss.targetZ;
    },
    triggerBossTelegraph: function (lane) {
      if (state.boss) spawnBossTelegraph(lane);
    },
    spawnDemoBarricadeAndGate: function () {
      spawnBarricade(-2.0, -18);
      spawnGate(2.05, -22, -2, "add", true, true);
    },
    spawnDemoStage1Scene: function () {
      spawnCrate(-2.1, -15, 69, "weapon", 3, "火神加特林");
      spawnGate(2.1, -17, -2, "add", false, true);
      for (let i = 0; i < 8; i++) {
        spawnZombie(-2.6 + (i % 4) * 1.65 + (Math.random() - 0.5) * 0.35, -7.5 - Math.floor(i / 4) * 3.2 - Math.random() * 1.0, "walker");
      }
    },
    hideWarning: function () { warningBanner.classList.add("hidden"); },
    spawnDemoZombies: function (n) {
      for (let i = 0; i < (n || 8); i++) {
        spawnZombie(-2.6 + (i % 4) * 1.65 + (Math.random() - 0.5) * 0.4, -10 - Math.floor(i / 4) * 3.8 - Math.random() * 1.5, "walker");
      }
    },
  };

  // Boot
  showTitleScreen();
  requestAnimationFrame(tick);
})();
