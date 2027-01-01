/* 尸潮倍增：破晓防线 v3.1 — Endless Survival Engine (3-Tier Weapon Evolution, 4 Squad Routes, Evolving Horde, Per-Trooper Hitbox) */
(function () {
  "use strict";

  const THREE = window.THREE;
  const Data = window.ZRData;
  const ASSETS = Data.ASSETS;
  const fmtNum = Data.fmtNum;
  const fmtTime = Data.fmtTime;
  const WEAPONS = Data.WEAPONS;
  const WEAPON_KEYS = Data.WEAPON_KEYS;
  const getWeaponSpec = Data.getWeaponSpec;
  const SQUAD_ROUTES = Data.SQUAD_ROUTES;
  const SQUAD_ROUTE_KEYS = Data.SQUAD_ROUTE_KEYS;
  const BIOMES = Data.BIOMES;

  const PLAYER_Z = 9.2;
  const ROAD_HALF = 4.35;
  const MAX_VISUAL_TROOPERS = 45;
  const MAX_ACTIVE_ZOMBIES = 135;
  
  // v3.1 bullet effective range (world z). Zombies always march from -48 into mid-screen before they can be hit.
  const BULLET_RANGE_Z = -29;
  const GATE_HITS_PER_POINT = 2;
  const BEAM_RANGE_Z = -31;
  const SHOTGUN_RANGE_Z = -22;
  const MAX_BULLETS = 240;
  const MAX_FX_PARTICLES = 120;
  const ZONE_BOSS_INTERVAL = 48; // seconds of wave combat per biome before Boss arrives
  const HORDE_UPGRADE_INTERVAL = 25; // hordeLevel upgrades every 25s

  let meta = Data.loadMeta();

  // ---------------- DOM References ----------------
  const canvas = document.getElementById("game-canvas");
  const shellEl = document.getElementById("game-shell");
  const damageFlashEl = document.getElementById("damage-flash");
  const calloutLayer = document.getElementById("callout-layer");
  const hudEl = document.getElementById("hud");
  const hudTimer = document.getElementById("hud-timer");
  const hudZone = document.getElementById("hud-zone");
  const hudWeaponIcon = document.getElementById("hud-weapon-icon");
  const hudWeaponName = document.getElementById("hud-weapon-name");
  const hudGold = document.getElementById("hud-gold");
  const btnMute = document.getElementById("btn-mute");
  const modBarEl = document.getElementById("mod-bar");

  const squadShieldWrap = document.getElementById("squad-shield-wrap");
  const squadShieldFill = document.getElementById("squad-shield-fill");
  const squadShieldText = document.getElementById("squad-shield-text");

  const bossBarWrap = document.getElementById("boss-bar-wrap");
  const bossNameEl = document.getElementById("boss-name");
  const bossPhaseTag = document.getElementById("boss-phase-tag");
  const bossShieldTag = document.getElementById("boss-shield-tag");
  const bossHpText = document.getElementById("boss-hp-text");
  const bossBarFill = document.getElementById("boss-bar-fill");
  const bossShieldFill = document.getElementById("boss-shield-fill");

  const telegraphBanner = document.getElementById("telegraph-banner");
  const telegraphText = document.getElementById("telegraph-text");
  const eventBanner = document.getElementById("event-banner");
  const eventText = document.getElementById("event-text");
  const progressFill = document.getElementById("stage-progress-fill");
  const warningBanner = document.getElementById("warning-banner");
  const warningText = document.getElementById("warning-text");

  const titleOverlay = document.getElementById("title-overlay");
  const titleBestTime = document.getElementById("title-best-time");
  const titleGoldVal = document.getElementById("title-gold-val");
  const titleMetaStrip = document.getElementById("title-meta-strip");
  const btnStart = document.getElementById("btn-start");

  const defeatOverlay = document.getElementById("defeat-overlay");
  const defeatMetaStrip = document.getElementById("defeat-meta-strip");
  const btnRetry = document.getElementById("btn-retry");
  const btnDefeatHome = document.getElementById("btn-defeat-home");

  defeatMetaStrip.innerHTML = titleMetaStrip.innerHTML;

  // ---------------- Audio Safe Wrapper ----------------
  const audio = window.AudioEngine || {
    unlock: function () {},
    toggleMute: function () { return false; },
    isMuted: function () { return false; },
    playShoot: function () {},
    playGateTick: function () {},
    playGateFlip: function () {},
    playGatePass: function () {},
    playCrateHit: function () {},
    playCrateBreak: function () {},
    playLightning: function () {},
    playBossWarning: function () {},
    playZombiePop: function () {},
    playSquadHurt: function () {},
    playVictory: function () {},
    playDefeat: function () {},
  };

  // ---------------- Three.js Core Setup ----------------
  const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, 9 / 16, 0.5, 160);
  camera.position.set(0, 12.2, 20.6);
  camera.lookAt(0, 1.2, -3.5);

  const hemiLight = new THREE.HemisphereLight(0xfff0d4, 0x70482b, 0.95);
  scene.add(hemiLight);
  const dirLight = new THREE.DirectionalLight(0xfff2d6, 1.15);
  dirLight.position.set(8, 22, 14);
  scene.add(dirLight);

  function resize() {
    const w = shellEl.clientWidth || window.innerWidth;
    const h = shellEl.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize);
  resize();

  // ---------------- Textures & Sprite Sheets ----------------
  const texLoader = new THREE.TextureLoader();
  const textures = {};
  Object.keys(ASSETS).forEach(function (k) {
    const t = texLoader.load(ASSETS[k]);
    t.encoding = THREE.sRGBEncoding;
    textures[k] = t;
  });

  function buildSheetFrameMaterials(url, frames, tintHex) {
    const mats = [];
    for (let i = 0; i < frames; i++) {
      const t = texLoader.load(url);
      t.encoding = THREE.sRGBEncoding;
      t.repeat.set(1 / frames, 1);
      t.offset.set(i / frames, 0);
      t.minFilter = THREE.LinearFilter;
      t.magFilter = THREE.LinearFilter;
      mats.push(new THREE.MeshBasicMaterial({
        map: t,
        transparent: true,
        alphaTest: 0.14,
        side: THREE.DoubleSide,
        color: tintHex !== undefined ? tintHex : 0xffffff,
      }));
    }
    return mats;
  }

  const heroFrameMats = buildSheetFrameMaterials(ASSETS.heroSheet, 4, 0xffffff);
  const zombieFrameMats = buildSheetFrameMaterials(ASSETS.zombieSheet, 4, 0xffffff);
  const zombieFlashMats = buildSheetFrameMaterials(ASSETS.zombieSheet, 4, 0xffffff);
  zombieFlashMats.forEach(function (m) { m.color.setRGB(2.6, 2.6, 2.6); });
  const zombieFrostMats = buildSheetFrameMaterials(ASSETS.zombieSheet, 4, 0x70e5ff);
  const sprinterFrameMats = buildSheetFrameMaterials(ASSETS.zombieSheet, 4, 0xffaa44);
  const bomberFrameMats = buildSheetFrameMaterials(ASSETS.zombieSheet, 4, 0x7aff45);
  const berserkerFrameMats = buildSheetFrameMaterials(ASSETS.zombieSheet, 4, 0xff3898);

  const bruteMat = new THREE.MeshBasicMaterial({ map: textures.brute, transparent: true, alphaTest: 0.14, side: THREE.DoubleSide });
  const bruteFlashMat = new THREE.MeshBasicMaterial({ map: textures.brute, transparent: true, alphaTest: 0.14, side: THREE.DoubleSide, color: new THREE.Color(2.6, 2.6, 2.6) });

  // v3.1 shared geometries & materials (135 zombies stay smooth at 60fps)
  const shieldPlateGeo = new THREE.BoxGeometry(1.6, 1.5, 0.22);
  const shieldPlateMat = new THREE.MeshBasicMaterial({ color: 0x38e8ff, transparent: true, opacity: 0.68 });
  const berserkerAuraGeo = new THREE.RingGeometry(0.75, 1.12, 18);
  const berserkerAuraMat = new THREE.MeshBasicMaterial({ color: 0xff2a88, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false });
  const bruteAuraGeo = new THREE.RingGeometry(0.95, 1.3, 18);
  const bruteAuraMat = new THREE.MeshBasicMaterial({ color: 0xff3b1f, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false });
  const shieldAuraMat = new THREE.MeshBasicMaterial({ color: 0x38c8ff, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false });
  const hpBarBgGeo = new THREE.PlaneGeometry(1.2, 0.18);
  const hpBarFillGeo = new THREE.PlaneGeometry(1.12, 0.12);
  hpBarFillGeo.translate(0.56, 0, 0); // anchor left edge so scale.x drains from the right
  const hpBarBgMat = new THREE.MeshBasicMaterial({ color: 0x120a0a, transparent: true, opacity: 0.82, depthTest: false });
  const hpBarFillMat = new THREE.MeshBasicMaterial({ color: 0xff3b30, depthTest: false });
  const hpBarEliteFillMat = new THREE.MeshBasicMaterial({ color: 0xff4fd8, depthTest: false });

  // ---------------- Procedural Biome Environment ----------------
  function makeRoadTexture(theme) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const g = c.getContext("2d");
    g.fillStyle = theme.roadColor;
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1100; i++) {
      g.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,0.045)" : "rgba(0,0,0,0.08)";
      g.fillRect(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 3, 2 + Math.random() * 3);
    }
    if (theme.propStyle === "frost") {
      g.fillStyle = "rgba(180,235,255,0.14)";
      for (let i = 0; i < 12; i++) g.fillRect(30 + Math.random() * 420, Math.random() * 512, 35 + Math.random() * 60, 10);
    } else if (theme.propStyle === "lava") {
      g.strokeStyle = "#FF6A00";
      g.lineWidth = 5;
      for (let i = 0; i < 5; i++) {
        const y0 = i * 105 + 20;
        g.beginPath(); g.moveTo(14, y0); g.lineTo(52, y0 + 18); g.lineTo(36, y0 + 42); g.stroke();
        g.beginPath(); g.moveTo(498, y0 + 30); g.lineTo(458, y0 + 46); g.lineTo(476, y0 + 70); g.stroke();
      }
    }
    g.fillStyle = theme.edgeColor;
    g.fillRect(14, 0, 12, 512);
    g.fillRect(486, 0, 12, 512);
    g.fillStyle = theme.lineColor;
    for (let y = 16; y < 512; y += 96) g.fillRect(249, y, 14, 52);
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
    for (let i = 0; i < 340; i++) {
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

  let roadTex = null;
  let groundTex = null;
  const roadMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const groundMat = new THREE.MeshLambertMaterial({ color: 0xffffff });

  const roadMesh = new THREE.Mesh(new THREE.PlaneGeometry(9.8, 190), roadMat);
  roadMesh.rotation.x = -Math.PI / 2;
  roadMesh.position.set(0, 0.01, -40);
  scene.add(roadMesh);

  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(140, 210), groundMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.set(0, -0.02, -40);
  scene.add(groundMesh);

  const ambCount = 90;
  const ambPos = new Float32Array(ambCount * 3);
  for (let i = 0; i < ambCount; i++) {
    ambPos[i * 3] = (Math.random() - 0.5) * 28;
    ambPos[i * 3 + 1] = 0.6 + Math.random() * 11;
    ambPos[i * 3 + 2] = -55 + Math.random() * 75;
  }
  const ambGeo = new THREE.BufferGeometry();
  ambGeo.setAttribute("position", new THREE.BufferAttribute(ambPos, 3));
  const ambientMat = new THREE.PointsMaterial({ color: 0xffd7a8, size: 0.25, transparent: true, opacity: 0.65 });
  scene.add(new THREE.Points(ambGeo, ambientMat));

  const propsGroup = new THREE.Group();
  scene.add(propsGroup);
  let scrollProps = [];

  function rebuildPropsForTheme(theme) {
    while (propsGroup.children.length > 0) propsGroup.remove(propsGroup.children[0]);
    scrollProps = [];
    const style = theme.propStyle;
    const guardMat = new THREE.MeshLambertMaterial({ color: style === "frost" ? 0xc2e9ff : style === "neon" ? 0x2c3352 : 0x6b6f78 });
    for (let i = 0; i < 16; i++) {
      const g = new THREE.Group();
      g.position.z = -90 + i * 7.5;
      for (let side = -1; side <= 1; side += 2) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.72, 6.8), guardMat);
        rail.position.set(side * 5.05, 0.36, 0);
        g.add(rail);
        if (style === "neon") {
          const strip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.6, 0.16), new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xff2e93 : 0x00f0ff }));
          strip.position.set(side * 5.4, 2.3, 0);
          g.add(strip);
        } else if (style === "frost" && i % 2 === 0) {
          const crystal = new THREE.Mesh(new THREE.ConeGeometry(0.85, 3.3, 5), new THREE.MeshLambertMaterial({ color: 0x8be4ff }));
          crystal.position.set(side * (6.8 + (i % 3) * 0.6), 1.6, 0);
          crystal.rotation.z = side * -0.18;
          g.add(crystal);
        } else if (style === "lava" && i % 2 === 0) {
          const rock = new THREE.Mesh(new THREE.ConeGeometry(1.1, 3.6, 6), new THREE.MeshLambertMaterial({ color: 0x2c1c1c }));
          rock.position.set(side * 7.1, 1.8, 0);
          g.add(rock);
          const glow = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.22, 1.2), new THREE.MeshBasicMaterial({ color: 0xff5500 }));
          glow.position.set(side * 6.5, 0.15, 0);
          g.add(glow);
        } else if (style === "fortress" && i % 2 === 0) {
          const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.85, 4.2, 0.85), new THREE.MeshLambertMaterial({ color: 0x3b3847 }));
          pylon.position.set(side * 6.2, 2.1, 0);
          g.add(pylon);
          const beacon = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.35, 0.45), new THREE.MeshBasicMaterial({ color: 0xff2a55 }));
          beacon.position.set(side * 6.2, 4.35, 0);
          g.add(beacon);
        } else if (style === "wasteland" && i % 3 === 0) {
          const car = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.85, 3.2), new THREE.MeshLambertMaterial({ color: i % 2 === 0 ? 0x8c4a32 : 0x4e6151 }));
          car.position.set(side * 7.3, 0.42, 0);
          car.rotation.y = side * 0.22;
          g.add(car);
        }
      }
      propsGroup.add(g);
      scrollProps.push(g);
    }
  }

  function applyBiomeTheme(biome) {
    const t = biome.theme;
    scene.background = new THREE.Color(t.skyBg);
    scene.fog = new THREE.Fog(t.fogColor, t.fogNear, t.fogFar);
    hemiLight.color.setHex(t.hemiSky);
    hemiLight.groundColor.setHex(t.hemiGround);
    dirLight.color.setHex(t.dirColor);
    dirLight.intensity = t.dirInt;
    if (roadTex) roadTex.dispose();
    if (groundTex) groundTex.dispose();
    roadTex = makeRoadTexture(t);
    groundTex = makeGroundTexture(t);
    roadMat.map = roadTex; roadMat.needsUpdate = true;
    groundMat.map = groundTex; groundMat.needsUpdate = true;
    ambientMat.color.setHex(t.particleColor);
    ambientMat.size = t.particleStyle === "snow" ? 0.34 : 0.25;
    rebuildPropsForTheme(t);
  }

  // ---------------- Shared Geometries ----------------
  const heroPlaneGeo = new THREE.PlaneGeometry(1.55, 1.85);
  const zombiePlaneGeo = new THREE.PlaneGeometry(1.65, 1.95);
  const berserkerPlaneGeo = new THREE.PlaneGeometry(2.15, 2.55);
  const brutePlaneGeo = new THREE.PlaneGeometry(2.55, 2.85);
  const shadowCircleGeo = new THREE.CircleGeometry(0.46, 12);
  const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.36, depthWrite: false });
  const bulletGeo = new THREE.SphereGeometry(0.16, 6, 6);
  const beamGeo = new THREE.BoxGeometry(0.22, 0.16, 2.5);
  const barrelGeo = new THREE.CylinderGeometry(0.55, 0.58, 1.45, 12);
  const barrelMat = new THREE.MeshLambertMaterial({ color: 0xe82525, emissive: 0x450808 });
  const barrelStripeMat = new THREE.MeshBasicMaterial({ color: 0xffd700 });
  const crateGeo = new THREE.BoxGeometry(2.05, 1.95, 1.95);
  const fxGeo = new THREE.BoxGeometry(0.24, 0.24, 0.24);

  function makeCanvasSpriteTexture(w, h, drawFn) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    drawFn(c.getContext("2d"), w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // ---------------- Dynamic World Groups ----------------
  const squadGroup = new THREE.Group();
  scene.add(squadGroup);
  const entitiesGroup = new THREE.Group();
  scene.add(entitiesGroup);
  const bulletsGroup = new THREE.Group();
  scene.add(bulletsGroup);
  const fxGroup = new THREE.Group();
  scene.add(fxGroup);

  // Squad Elite Aura Ring + Rechargeable Cyan Shield Ring
  const squadAuraMat = new THREE.MeshBasicMaterial({ color: 0xffd700, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false });
  const squadAuraRing = new THREE.Mesh(new THREE.RingGeometry(1.75, 2.25, 32), squadAuraMat);
  squadAuraRing.rotation.x = -Math.PI / 2;
  squadAuraRing.position.set(0, 0.06, PLAYER_Z);
  scene.add(squadAuraRing);

  const squadShieldRingMat = new THREE.MeshBasicMaterial({ color: 0x38e8ff, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false });
  const squadShieldRing = new THREE.Mesh(new THREE.RingGeometry(2.3, 2.65, 32), squadShieldRingMat);
  squadShieldRing.rotation.x = -Math.PI / 2;
  squadShieldRing.position.set(0, 0.08, PLAYER_Z);
  scene.add(squadShieldRing);

  // Squad Count Floating Badge
  const squadBadgeCanvas = document.createElement("canvas");
  squadBadgeCanvas.width = 256;
  squadBadgeCanvas.height = 96;
  const squadBadgeTex = new THREE.CanvasTexture(squadBadgeCanvas);
  squadBadgeTex.encoding = THREE.sRGBEncoding;
  const squadBadgeSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: squadBadgeTex, transparent: true, depthTest: false }));
  squadBadgeSprite.scale.set(2.4, 0.9, 1);
  squadBadgeSprite.position.set(0, 2.85, PLAYER_Z);
  scene.add(squadBadgeSprite);

  let lastBadgeCount = -1;
  function updateSquadBadge(count) {
    const rounded = Math.max(0, Math.round(count));
    if (rounded === lastBadgeCount) return;
    lastBadgeCount = rounded;
    const g = squadBadgeCanvas.getContext("2d");
    g.clearRect(0, 0, 256, 96);
    const tierColor = rounded >= 500 ? "#ff4df0" : rounded >= 150 ? "#ffd700" : rounded >= 45 ? "#38e8ff" : "#5ce8ff";
    g.fillStyle = "rgba(12, 18, 30, 0.86)";
    g.strokeStyle = tierColor;
    g.lineWidth = 6;
    g.beginPath();
    g.roundRect(24, 14, 208, 68, 34);
    g.fill();
    g.stroke();
    g.fillStyle = "#ffffff";
    g.font = "900 42px system-ui, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(fmtNum(rounded), 128, 50);
    squadBadgeTex.needsUpdate = true;

    if (rounded >= 45) {
      squadAuraMat.opacity = 0.52;
      squadAuraMat.color.set(tierColor);
    } else {
      squadAuraMat.opacity = 0;
    }
  }

  // ---------------- Endless Survival Game State ----------------
  const state = {
    mode: "title", // title | running | boss | defeat
    biomeIdx: 0,
    biome: BIOMES[0],
    loopCount: 1, // 1 = first cycle, 2 = 无尽轮回 II, etc.
    survivalTime: 0,
    zoneTime: 0,
    hordeLevel: 1,
    bossesDefeated: 0,
    playerX: 0,
    targetX: 0,
    slowMult: 1.0,
    squadCount: 3,
    maxSquad: 3,
    squadShield: 0,
    squadMaxShield: 0,
    shieldRegenDelay: 0,
    weaponId: "rifle",
    weaponTier: 1, // 1 -> 2 -> 3
    weaponOverdrive: 0,
    routes: { reinforce: 0, shield: 0, crit: 0, haste: 0, frost: 0, knockback: 0 },
    kills: 0,
    runGold: 0,
    fireTimer: 0,
    swarmTimer: 0,
    choiceTimer: 0,
    eventTimer: 0,
    shakeTime: 0,
    shakeMag: 0,
    damageFlashTimer: 0,
    telegraphTimer: 0,
    eventBannerTimer: 0,
    bossWarningTimer: 0,
    animClock: 0,
    lastBossPopupAt: 0,
    totalCasualties: 0,
  };

  let visualTroopers = [];
  let zombies = [];
  let gates = [];
  let crates = [];
  let barrels = [];
  let bullets = [];
  let fxParticles = [];

  // ---------------- Difficulty Scaling Formulas ----------------
  function getAdaptivePressure() {
    // Gentle adaptive pressure once the squad snowballs past 80 troopers, so frontline zombies stay meaty.
    const n = state.squadCount;
    if (n <= 80) return 1;
    return 1 + Math.pow((n - 80) / 120, 0.85) * 6.0;
  }

  function getZombieBaseHp() {
    // v3.1: ~900 HP at Lv.1, steep ×2.1 per horde level, ×2.5 per endless loop, plus adaptive pressure.
    const lv = state.hordeLevel;
    return Math.round(900 * Math.pow(2.1, lv - 1) * Math.pow(2.5, state.loopCount - 1) * getAdaptivePressure());
  }

  function getCrateBaseHp() {
    return Math.round(getZombieBaseHp() * 3.8);
  }

  // Opening grace: the first ~14s ramp from a survivable opening into the full dense wall,
  // so a fresh 3-trooper squad is not buried before it can flip its first red gates.
  function getOpeningRamp() {
    // Density follows the squad's strength: a fresh small squad meets a lighter (still packed) tide,
    // while a grown / upgraded squad faces the full 135-strong wall. Time also ramps pressure in.
    const bySquad = Math.min(1, Math.max(0, (state.squadCount - 6) / 54));
    const byTime = Math.min(1, Math.max(0, (state.survivalTime - 3) / 40)) * 0.7;
    return Math.max(bySquad, byTime);
  }

  function getSwarmRate() {
    // v3.1: dense waves every 0.42s, accelerating to 0.24s as the horde levels up.
    const full = Math.max(0.24, 0.42 - (state.hordeLevel - 1) * 0.03);
    return 0.62 + (full - 0.62) * getOpeningRamp();
  }

  function getSwarmPackSize() {
    const full = Math.min(24, 12 + Math.floor((state.hordeLevel - 1) * 2));
    return Math.round(5 + (full - 5) * getOpeningRamp());
  }

  function getAggressionMult() {
    return 1 + (state.hordeLevel - 1) * 0.09 + (state.loopCount - 1) * 0.35;
  }

  // ---------------- Callouts & Banners ----------------
  let activeCallouts = 0;
  function spawnCallout(text, wx, wy, wz, colorClass) {
    if (activeCallouts > 26) return;
    const v = new THREE.Vector3(wx, wy, wz);
    v.project(camera);
    const x = (v.x * 0.5 + 0.5) * shellEl.clientWidth;
    const y = (-v.y * 0.5 + 0.5) * shellEl.clientHeight;
    if (y < -40 || y > shellEl.clientHeight + 40) return;

    const el = document.createElement("div");
    el.className = "callout " + (colorClass || "gold");
    el.textContent = text;
    el.style.left = x + "px";
    el.style.top = y + "px";
    calloutLayer.appendChild(el);
    activeCallouts++;
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
      activeCallouts = Math.max(0, activeCallouts - 1);
    }, 820);
  }

  function showTelegraph(msg, duration) {
    telegraphText.textContent = msg;
    telegraphBanner.classList.remove("hidden");
    state.telegraphTimer = duration || 1.6;
  }

  function showEventBanner(msg, duration) {
    eventText.textContent = msg;
    eventBanner.classList.remove("hidden");
    state.eventBannerTimer = duration || 2.4;
  }

  function addShake(mag) {
    state.shakeMag = Math.max(state.shakeMag, mag);
    state.shakeTime = Math.max(state.shakeTime, 0.22);
  }

  function triggerDamageFlash() {
    damageFlashEl.classList.add("active");
    state.damageFlashTimer = 0.16;
  }

  function spawnExplosionFX(x, y, z, colorHex, count) {
    const n = Math.min(count || 10, MAX_FX_PARTICLES - fxParticles.length);
    if (n <= 0) return;
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(fxGeo, mat);
      m.position.set(x, y, z);
      fxGroup.add(m);
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.5 + Math.random() * 6.5;
      fxParticles.push({
        mesh: m,
        vx: Math.cos(ang) * spd,
        vy: 3.0 + Math.random() * 5.0,
        vz: Math.sin(ang) * spd,
        life: 0.35 + Math.random() * 0.25,
      });
    }
  }

  // ---------------- Visual Squad Formation (Up to 45 Crisp Troopers, Uncapped Count) ----------------
  function syncVisualSquad() {
    const targetVisual = Math.max(0, Math.min(MAX_VISUAL_TROOPERS, Math.ceil(state.squadCount)));
    while (visualTroopers.length < targetVisual) {
      const idx = visualTroopers.length;
      const g = new THREE.Group();
      const sprite = new THREE.Mesh(heroPlaneGeo, heroFrameMats[0]);
      sprite.position.y = 0.92;
      g.add(sprite);
      const sh = new THREE.Mesh(shadowCircleGeo, shadowMat);
      sh.rotation.x = -Math.PI / 2;
      sh.position.y = 0.03;
      g.add(sh);
      squadGroup.add(g);

      let ox = 0, oz = 0;
      if (idx > 0) {
        const ring = Math.sqrt(idx) * 0.56;
        const angle = idx * 2.39996;
        ox = Math.cos(angle) * ring * 1.05;
        oz = Math.sin(angle) * ring * 0.72;
      }
      visualTroopers.push({
        group: g,
        sprite: sprite,
        ox: ox,
        oz: oz,
        phase: (idx * 0.73) % (Math.PI * 2),
      });
    }
    while (visualTroopers.length > targetVisual) {
      const removed = visualTroopers.pop();
      squadGroup.remove(removed.group);
    }
    updateSquadBadge(state.squadCount);
  }

  function refreshShieldHud() {
    if (state.squadMaxShield > 0) {
      squadShieldWrap.classList.remove("hidden");
      const pct = Math.max(0, Math.min(100, (state.squadShield / state.squadMaxShield) * 100));
      squadShieldFill.style.width = pct + "%";
      squadShieldText.textContent = fmtNum(state.squadShield);
      squadShieldRingMat.opacity = state.squadShield > 0 ? 0.55 : 0.0;
    } else {
      squadShieldWrap.classList.add("hidden");
      squadShieldRingMat.opacity = 0;
    }
  }

  // ---------------- TRUE Per-Trooper Hitbox Check ----------------
  // Tests EVERY visual trooper's real world (playerX + tr.ox, PLAYER_Z + tr.oz).
  // Shield absorbs proportional damage first; remaining overflow causes real trooper casualties!
  function applyFormationHazard(testFn, lethality, label) {
    if (state.squadCount <= 0 || visualTroopers.length === 0) return 0;
    const hitTroopers = [];
    for (let i = 0; i < visualTroopers.length; i++) {
      const tr = visualTroopers[i];
      const tx = state.playerX + tr.ox;
      const tz = PLAYER_Z + tr.oz;
      if (testFn(tx, tz, tr)) {
        hitTroopers.push({ tx: tx, tz: tz });
      }
    }
    if (hitTroopers.length === 0) return 0;

    const scale = state.squadCount / Math.max(1, visualTroopers.length);
    const aggr = Math.min(2.2, 1 + (state.hordeLevel - 1) * 0.08);
    let rawLoss = Math.max(1, Math.round(hitTroopers.length * scale * (lethality || 0.45) * aggr));

    // Squad Energy Shield route absorbs damage before trooper casualties
    if (state.squadShield > 0) {
      state.shieldRegenDelay = 4.0;
      const shieldCost = rawLoss * 14;
      if (state.squadShield >= shieldCost) {
        state.squadShield -= shieldCost;
        refreshShieldHud();
        spawnExplosionFX(hitTroopers[0].tx, 1.0, hitTroopers[0].tz, 0x38e8ff, 5);
        spawnCallout("🛡️ 护盾格挡", hitTroopers[0].tx, 2.3, hitTroopers[0].tz, "blue");
        return 0;
      } else {
        const absorbedRatio = state.squadShield / shieldCost;
        state.squadShield = 0;
        refreshShieldHud();
        rawLoss = Math.max(1, Math.round(rawLoss * (1 - absorbedRatio)));
        spawnCallout("🛡️ 护盾破裂!", hitTroopers[0].tx, 2.6, hitTroopers[0].tz, "red");
      }
    }

    state.squadCount = Math.max(0, state.squadCount - rawLoss);
    state.totalCasualties += rawLoss;

    const sparkSamples = Math.min(4, hitTroopers.length);
    for (let s = 0; s < sparkSamples; s++) {
      const pt = hitTroopers[Math.floor((s / sparkSamples) * hitTroopers.length)];
      spawnExplosionFX(pt.tx, 0.9, pt.tz, 0xff2e2e, 4);
    }
    spawnCallout((label ? label + " " : "") + "-" + fmtNum(rawLoss), hitTroopers[0].tx, 2.3, hitTroopers[0].tz, "red");
    audio.playSquadHurt();
    triggerDamageFlash();
    addShake(0.18);
    syncVisualSquad();

    if (state.squadCount <= 0) {
      endEndlessRun();
    }
    return rawLoss;
  }

  // ---------------- Boss Controller Integration ----------------
  const bossCtrl = window.ZRBosses.createBossController({
    scene: scene,
    PLAYER_Z: PLAYER_Z,
    getPlayerX: function () { return state.playerX; },
    setPlayerSlow: function (mult) { state.slowMult = mult; },
    applyFormationHazard: applyFormationHazard,
    spawnExplosionFX: spawnExplosionFX,
    spawnCallout: spawnCallout,
    showTelegraph: showTelegraph,
    addShake: addShake,
    spawnBossReinforcements: function (kind, count) {
      for (let i = 0; i < count; i++) {
        spawnZombie(kind, -3.6 + Math.random() * 7.2, -18 - Math.random() * 8);
      }
    },
  });

  // ---------------- Evolving Zombie Spawner ----------------
  function spawnZombie(kind, x, z) {
    if (zombies.length >= MAX_ACTIVE_ZOMBIES) return null;
    const isBrute = kind === "brute" || kind === "shield";
    const isBerserker = kind === "berserker";
    const isBomber = kind === "bomber";
    const isSprinter = kind === "sprinter";

    const g = new THREE.Group();
    const geo = isBrute ? brutePlaneGeo : isBerserker ? berserkerPlaneGeo : zombiePlaneGeo;
    const initMat = isBrute ? bruteMat
      : isBerserker ? berserkerFrameMats[0]
      : isBomber ? bomberFrameMats[0]
      : isSprinter ? sprinterFrameMats[0]
      : zombieFrameMats[0];
    const sprite = new THREE.Mesh(geo, initMat);
    sprite.position.y = isBrute ? 1.42 : isBerserker ? 1.25 : 0.96;
    g.add(sprite);

    const sh = new THREE.Mesh(shadowCircleGeo, shadowMat);
    sh.rotation.x = -Math.PI / 2;
    sh.scale.setScalar(isBrute ? 1.65 : isBerserker ? 1.4 : 1.0);
    sh.position.y = 0.03;
    g.add(sh);

    if (kind === "shield") {
      const shieldMesh = new THREE.Mesh(shieldPlateGeo, shieldPlateMat);
      shieldMesh.position.set(0, 1.05, 0.45);
      g.add(shieldMesh);
    }
    if (isBerserker || isBrute) {
      // Glowing rage aura: crimson-purple for Elite Berserkers, red for Brutes, cyan-red for Shield Brutes
      const aura = new THREE.Mesh(isBerserker ? berserkerAuraGeo : bruteAuraGeo, isBerserker ? berserkerAuraMat : kind === "shield" ? shieldAuraMat : bruteAuraMat);
      aura.rotation.x = -Math.PI / 2;
      aura.position.y = 0.06;
      g.add(aura);
    }

    let hpFill = null;
    if (isBerserker || isBrute) {
      const barY = isBrute ? 3.15 : 2.75;
      const bg = new THREE.Mesh(hpBarBgGeo, hpBarBgMat);
      bg.position.set(0, barY, 0.1);
      bg.renderOrder = 20;
      g.add(bg);
      hpFill = new THREE.Mesh(hpBarFillGeo, isBerserker ? hpBarEliteFillMat : hpBarFillMat);
      hpFill.position.set(-0.56, barY, 0.12);
      hpFill.renderOrder = 21;
      g.add(hpFill);
    }

    g.position.set(x, 0, z);
    entitiesGroup.add(g);

    const baseHp = getZombieBaseHp();
    const hpMult = isBerserker ? 9.5 : kind === "shield" ? 6.5 : isBrute ? 4.2 : isBomber ? 1.5 : isSprinter ? 1.1 : 1.0;
    const hp = Math.round(baseHp * hpMult * (0.85 + Math.random() * 0.35));
    const speedScale = 1 + Math.min(0.85, (state.hordeLevel - 1) * 0.075);
    const baseSpd = isBerserker ? 10.6 : isSprinter ? 11.2 : isBomber ? 9.6 : isBrute ? 5.8 : (6.8 + Math.random() * 2.0);

    const zObj = {
      kind: kind,
      group: g,
      sprite: sprite,
      x: x,
      z: z,
      hp: hp,
      maxHp: hp,
      speed: baseSpd * speedScale,
      radius: isBrute ? 1.05 : isBerserker ? 0.88 : 0.62,
      hitFlash: 0,
      frostTimer: 0,
      hpFill: hpFill,
    };
    zombies.push(zObj);
    return zObj;
  }

  function pickSwarmKind(lv) {
    const r = Math.random();
    if (lv >= 5 && r < 0.14) return "berserker";
    if (lv >= 4 && r < 0.25) return "shield";
    if (lv >= 3 && r < 0.38) return "bomber";
    if (lv >= 2 && r < 0.56) return "sprinter";
    if (r < 0.12) return "brute";
    return "walker";
  }

  // v3.1: dense full-width 2–3 row zombie walls across x ∈ [-3.7, +3.7]
  function spawnDenseSwarmPack(zStart, packSize) {
    const n = packSize || getSwarmPackSize();
    const lv = state.hordeLevel;
    const rows = n >= 18 ? 3 : 2;
    const perRow = Math.ceil(n / rows);
    let spawned = 0;
    for (let row = 0; row < rows; row++) {
      const rowZ = zStart - row * 3.0 - Math.random() * 0.4;
      const stagger = (row % 2) * 0.5;
      for (let c = 0; c < perRow && spawned < n; c++) {
        if (zombies.length >= MAX_ACTIVE_ZOMBIES) return;
        const t = (c + stagger) / Math.max(1, perRow - 1 + stagger);
        const laneX = -3.7 + Math.min(1, t) * 7.4 + (Math.random() - 0.5) * 0.3;
        let kind = pickSwarmKind(lv);
        // Frontline elite wall once the squad snowballs: thick bodies that soak sustained fire
        if (state.squadCount > 80 && row === 0 && c % 3 === 1 && kind === "walker") {
          kind = lv >= 5 ? "berserker" : lv >= 4 ? "shield" : "brute";
        }
        spawnZombie(kind, Math.max(-3.9, Math.min(3.9, laneX)), rowZ + (Math.random() - 0.5) * 0.4);
        spawned++;
      }
    }
  }

  // ---------------- Explosive Red Barrels ----------------
  function spawnBarrel(x, z) {
    const g = new THREE.Group();
    const cyl = new THREE.Mesh(barrelGeo, barrelMat);
    cyl.position.y = 0.75;
    g.add(cyl);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.59, 0.59, 0.24, 12), barrelStripeMat);
    band.position.y = 0.75;
    g.add(band);

    const labelTex = makeCanvasSpriteTexture(128, 64, function (ctx2d) {
      ctx2d.fillStyle = "rgba(0,0,0,0.74)";
      ctx2d.beginPath(); ctx2d.roundRect(8, 8, 112, 48, 14); ctx2d.fill();
      ctx2d.fillStyle = "#ffe24d";
      ctx2d.font = "900 30px system-ui, sans-serif";
      ctx2d.textAlign = "center";
      ctx2d.textBaseline = "middle";
      ctx2d.fillText("💥爆", 64, 34);
    });
    const lbl = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex, transparent: true }));
    lbl.scale.set(1.5, 0.75, 1);
    lbl.position.set(0, 1.95, 0);
    g.add(lbl);

    g.position.set(x, 0, z);
    entitiesGroup.add(g);

    barrels.push({
      group: g,
      x: x,
      z: z,
      hp: Math.round(getZombieBaseHp() * 1.1),
      radius: 0.85,
      exploded: false,
    });
  }

  function detonateBarrel(b) {
    if (b.exploded) return;
    b.exploded = true;
    const blastRadius = 5.4;
    const blastDmg = Math.round(getZombieBaseHp() * 14);
    spawnExplosionFX(b.x, 1.0, b.z, 0xff5a00, 18);
    spawnCallout("💥 连爆 " + fmtNum(blastDmg) + "!", b.x, 2.6, b.z, "gold");
    audio.playCrateBreak();
    addShake(0.32);

    for (let i = zombies.length - 1; i >= 0; i--) {
      const z = zombies[i];
      const dx = z.x - b.x;
      const dz = z.z - b.z;
      if (dx * dx + dz * dz <= blastRadius * blastRadius) {
        z.hp -= blastDmg;
        z.hitFlash = 0.12;
        if (z.hp <= 0) killZombieAt(i);
      }
    }
    for (let j = 0; j < barrels.length; j++) {
      const other = barrels[j];
      if (!other.exploded && other !== b) {
        if (Math.hypot(other.x - b.x, other.z - b.z) <= blastRadius) detonateBarrel(other);
      }
    }
  }

  // ---------------- Uncapped Gates ----------------
  function drawGateCanvas(gate) {
    const c = gate.canvas;
    const g = c.getContext("2d");
    g.clearRect(0, 0, c.width, c.height);
    const isGood = gate.op === "mul" || (gate.op === "add" && gate.val >= 0);
    const grad = g.createLinearGradient(0, 0, 0, c.height);
    if (gate.op === "mul") {
      grad.addColorStop(0, "rgba(255, 200, 0, 0.92)");
      grad.addColorStop(1, "rgba(255, 110, 0, 0.88)");
    } else if (isGood) {
      grad.addColorStop(0, "rgba(0, 210, 255, 0.88)");
      grad.addColorStop(1, "rgba(0, 100, 255, 0.86)");
    } else {
      grad.addColorStop(0, "rgba(255, 65, 65, 0.88)");
      grad.addColorStop(1, "rgba(170, 15, 25, 0.88)");
    }
    g.fillStyle = grad;
    g.fillRect(10, 10, c.width - 20, c.height - 20);
    g.strokeStyle = "#ffffff";
    g.lineWidth = 10;
    g.strokeRect(10, 10, c.width - 20, c.height - 20);

    const text = gate.op === "mul"
      ? "×" + gate.val
      : gate.op === "div"
      ? "÷" + gate.val
      : gate.op === "sub_pct"
      ? gate.val + "%"
      : (gate.val >= 0 ? "+" : "") + fmtNum(gate.val);
    g.fillStyle = "#ffffff";
    g.font = "900 84px system-ui, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.shadowColor = "rgba(0,0,0,0.55)";
    g.shadowBlur = 10;
    g.fillText(text, c.width / 2, c.height / 2 + 4);
    gate.tex.needsUpdate = true;
  }

  function spawnGate(x, z, op, val, moving) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 192;
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;

    const g = new THREE.Group();
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 2.55),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
    );
    panel.position.y = 1.45;
    g.add(panel);

    const postMat = new THREE.MeshLambertMaterial({ color: 0xe2ecff });
    const postL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.8, 0.18), postMat);
    postL.position.set(-1.92, 1.4, 0);
    g.add(postL);
    const postR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.8, 0.18), postMat);
    postR.position.set(1.92, 1.4, 0);
    g.add(postR);

    g.position.set(x, 0, z);
    entitiesGroup.add(g);

    const gate = {
      group: g,
      canvas: c,
      tex: tex,
      x: x,
      baseX: x,
      z: z,
      width: 3.8,
      op: op,
      val: val,
      moving: !!moving,
      movePhase: Math.random() * Math.PI * 2,
      passed: false,
      shots: 0,
      breakAt: op === "div" ? 26 : 0,
    };
    drawGateCanvas(gate);
    gates.push(gate);
    return gate;
  }

  // ---------------- Branching Weapon Evolution & Squad Route Crates ----------------
  function drawCrateLabel(crate) {
    const c = crate.canvas;
    const g = c.getContext("2d");
    g.clearRect(0, 0, c.width, c.height);
    g.fillStyle = crate.bgColor;
    g.beginPath(); g.roundRect(8, 8, c.width - 16, c.height - 16, 22); g.fill();
    g.strokeStyle = "#ffffff";
    g.lineWidth = 6;
    g.stroke();

    g.fillStyle = "#e0f7ff";
    g.font = "800 22px system-ui, sans-serif";
    g.textAlign = "center";
    g.fillText(crate.subTitle, c.width / 2, 36);

    g.fillStyle = "#ffffff";
    g.font = "900 32px system-ui, sans-serif";
    g.fillText(crate.title, c.width / 2, 72);

    g.fillStyle = "#ffe85c";
    g.font = "900 40px system-ui, sans-serif";
    g.fillText(fmtNum(Math.max(0, crate.hp)), c.width / 2, 118);
    crate.tex.needsUpdate = true;
  }

  function spawnBuildCrate(x, z, rewardType, rewardKey, hpMult) {
    const g = new THREE.Group();
    let title = "";
    let subTitle = "";
    let bgColor = "rgba(0, 145, 255, 0.92)";
    let boxHex = 0x1b75d0;

    if (rewardType === "weapon") {
      const sameWeapon = state.weaponId === rewardKey;
      const nextTier = sameWeapon ? Math.min(3, state.weaponTier + 1) : 1;
      const spec = getWeaponSpec(rewardKey, nextTier);
      subTitle = sameWeapon ? "武器进化 ▲" : "武器路线";
      title = spec.shortName;
      bgColor = sameWeapon ? "rgba(255, 130, 0, 0.94)" : "rgba(0, 140, 255, 0.92)";
      boxHex = sameWeapon ? 0xff8800 : 0x1b75d0;
    } else if (rewardType === "evolve") {
      const nextTier = Math.min(3, state.weaponTier + 1);
      const spec = getWeaponSpec(state.weaponId, nextTier);
      subTitle = "当前武器进阶";
      title = state.weaponTier < 3 ? spec.shortName : "超频火力+25%";
      bgColor = "rgba(255, 165, 0, 0.94)";
      boxHex = 0xffa800;
    } else {
      const sr = SQUAD_ROUTES[rewardKey] || SQUAD_ROUTES.shield;
      subTitle = sr.route;
      title = sr.name;
      bgColor = "rgba(130, 40, 230, 0.92)";
      boxHex = sr.hex || 0x7b2cbf;
    }

    const box = new THREE.Mesh(crateGeo, new THREE.MeshLambertMaterial({ color: boxHex }));
    box.position.y = 1.0;
    g.add(box);

    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 148;
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;

    const sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    sign.scale.set(2.55, 1.48, 1);
    sign.position.set(0, 2.8, 0);
    g.add(sign);

    g.position.set(x, 0, z);
    entitiesGroup.add(g);

    const hp = Math.round(getCrateBaseHp() * (hpMult || 1.0));
    const crate = {
      group: g,
      box: box,
      canvas: c,
      tex: tex,
      x: x,
      z: z,
      hp: hp,
      maxHp: hp,
      rewardType: rewardType,
      rewardKey: rewardKey,
      subTitle: subTitle,
      title: title,
      bgColor: bgColor,
    };
    drawCrateLabel(crate);
    crates.push(crate);
    return crate;
  }

  // ---------------- v3.1 Road Spike Strips / Saw Barricades (地刺带 / 锯齿路障) ----------------
  let spikes = [];
  const spikeBaseGeo = new THREE.BoxGeometry(1, 0.22, 0.62);
  const spikeBaseMat = new THREE.MeshLambertMaterial({ color: 0x3a3f4a });
  const spikeToothGeo = new THREE.ConeGeometry(0.17, 0.62, 4);
  const spikeToothMat = new THREE.MeshLambertMaterial({ color: 0xd8dde6 });
  const spikeStripeTex = makeCanvasSpriteTexture(256, 32, function (g2) {
    g2.fillStyle = "#1a1a1a";
    g2.fillRect(0, 0, 256, 32);
    g2.fillStyle = "#ffcc00";
    for (let x = -32; x < 288; x += 32) {
      g2.beginPath();
      g2.moveTo(x, 32); g2.lineTo(x + 16, 0); g2.lineTo(x + 32, 0); g2.lineTo(x + 16, 32);
      g2.closePath(); g2.fill();
    }
  });
  const spikeStripeMat = new THREE.MeshBasicMaterial({ map: spikeStripeTex });
  const spikeStripeGeo = new THREE.PlaneGeometry(1, 0.5);
  const spikeWarnTex = makeCanvasSpriteTexture(192, 64, function (g2) {
    g2.fillStyle = "rgba(150, 10, 20, 0.9)";
    g2.beginPath(); g2.roundRect(6, 6, 180, 52, 14); g2.fill();
    g2.strokeStyle = "#ffd84d"; g2.lineWidth = 5; g2.stroke();
    g2.fillStyle = "#ffffff";
    g2.font = "900 30px system-ui, sans-serif";
    g2.textAlign = "center"; g2.textBaseline = "middle";
    g2.fillText("⚠ 地刺带", 96, 34);
  });
  const spikeWarnMat = new THREE.SpriteMaterial({ map: spikeWarnTex, transparent: true });

  function spawnSpikeStrip(x, z, width) {
    const w = width || (3.2 + Math.random() * 0.6);
    const g = new THREE.Group();
    const base = new THREE.Mesh(spikeBaseGeo, spikeBaseMat);
    base.scale.x = w;
    base.position.y = 0.11;
    g.add(base);
    const stripe = new THREE.Mesh(spikeStripeGeo, spikeStripeMat);
    stripe.scale.x = w;
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(0, 0.235, 0);
    g.add(stripe);
    const teeth = Math.max(4, Math.round(w / 0.42));
    for (let i = 0; i < teeth; i++) {
      const tooth = new THREE.Mesh(spikeToothGeo, spikeToothMat);
      tooth.position.set(-w / 2 + (i + 0.5) * (w / teeth), 0.5, 0);
      g.add(tooth);
    }
    const warn = new THREE.Sprite(spikeWarnMat);
    warn.scale.set(1.7, 0.57, 1);
    warn.position.set(0, 1.35, 0);
    g.add(warn);
    g.position.set(x, 0, z);
    entitiesGroup.add(g);
    const strip = { group: g, x: x, z: z, width: w, depth: 0.7, cooldown: 0, hits: 0 };
    spikes.push(strip);
    return strip;
  }

  function spawnLaneSpike(z) {
    const lane = Math.random() < 0.5 ? -1 : 1;
    const x = lane * (1.55 + Math.random() * 0.5);
    return spawnSpikeStrip(x, z || -50, 3.2 + Math.random() * 0.6);
  }

  // ---------------- Branching Choice & Dynamic Event Scheduler ----------------
  // v3.1 choice scheduler: early "+" gates start RED (-6..-14) and must be shot up to flip blue;
  // ×2 is rare (<= ~14% of gate events, never back-to-back); red reduction gates & risk dilemmas are common.
  let choiceCount = 0;
  let lastChoiceHadMul = false;
  let mulChoiceCount = 0;
  let gateChoiceCount = 0;

  function randInt(a, b) { return Math.round(a + Math.random() * (b - a)); }
  function earlyNegGate() { return -randInt(6, 14); }
  function redPctGate() { return state.survivalTime < 50 ? -randInt(25, 35) : -randInt(30, 40); }

  function spawnBranchingRow() {
    const z = -54;
    choiceCount++;
    const t = state.survivalTime;
    const late = t >= 45;
    const r = Math.random();
    const mulAllowed = t >= 22 && !lastChoiceHadMul && mulChoiceCount < Math.max(1, Math.floor(gateChoiceCount * 0.15) + (t > 60 ? 1 : 0));
    let hadMul = false;
    let hadGate = false;

    if (choiceCount <= 2) {
      // Opening rows: both lanes start as red negative gates — focus fire to flip one blue.
      const moving = false;
      spawnGate(-2.15, z, "add", earlyNegGate(), moving);
      spawnGate(2.15, z, "add", earlyNegGate() - 2, moving);
      hadGate = true;
    } else if (r < 0.20) {
      // Twin gates: red negative vs blue/×2 (×2 only when allowed)
      const moving = t >= 20 && Math.random() < 0.5;
      const flip = Math.random() < 0.5;
      const redX = flip ? -2.15 : 2.15;
      const otherX = flip ? 2.15 : -2.15;
      if (late && Math.random() < 0.45) {
        spawnGate(redX, z, Math.random() < 0.5 ? "sub_pct" : "add", Math.random() < 0.5 ? redPctGate() : -randInt(10, 24), moving);
      } else {
        spawnGate(redX, z, "add", earlyNegGate(), moving);
      }
      if (mulAllowed && Math.random() < 0.6) {
        spawnGate(otherX, z, "mul", 2, moving);
        hadMul = true;
      } else if (Math.random() < 0.5) {
        spawnGate(otherX, z, "add", randInt(4, 12), moving);
      } else {
        spawnGate(otherX, z, "add", -randInt(3, 9), moving);
      }
      hadGate = true;
    } else if (r < 0.36 && t >= 14) {
      // Moving alternating Red vs Blue gates sliding across the highway
      const flip = Math.random() < 0.5;
      const redRoll = Math.random();
      if (redRoll < 0.4) spawnGate(flip ? -2.0 : 2.0, z, "div", 2, true);
      else if (redRoll < 0.8) spawnGate(flip ? -2.0 : 2.0, z, "sub_pct", redPctGate(), true);
      else spawnGate(flip ? -2.0 : 2.0, z, "add", -randInt(12, 30), true);
      if (mulAllowed && Math.random() < 0.35) {
        spawnGate(flip ? 2.0 : -2.0, z, "mul", 2, true);
        hadMul = true;
      } else {
        spawnGate(flip ? 2.0 : -2.0, z, "add", randInt(8, 16), true);
      }
      showEventBanner("⚡ 移动红蓝门！看准时机再走位", 1.8);
      hadGate = true;
    } else if (r < 0.54) {
      // Red-Gate Guarded evolution crate: shoot the red gate up in time, or pay in blood
      const flip = Math.random() < 0.5;
      const gx = flip ? -2.2 : 2.2;
      const ox = flip ? 2.2 : -2.2;
      if (late && Math.random() < 0.5) spawnGate(gx, z + 5.5, "sub_pct", -randInt(25, 35), false);
      else spawnGate(gx, z + 5.5, "add", -randInt(12, 22), false);
      const evo = Math.random() < 0.55;
      if (evo) spawnBuildCrate(gx, z, "evolve", state.weaponId, 1.15);
      else {
        const wKey = WEAPON_KEYS[Math.floor(Math.random() * WEAPON_KEYS.length)];
        spawnBuildCrate(gx, z, "weapon", wKey, 1.15);
      }
      // other lane: squad route crate or modest gate
      if (Math.random() < 0.55) {
        const sKey = SQUAD_ROUTE_KEYS[Math.floor(Math.random() * SQUAD_ROUTE_KEYS.length)];
        spawnBuildCrate(ox, z, "squad", sKey, 0.8);
      } else {
        spawnGate(ox, z + 5.5, "add", -randInt(4, 10), false);
      }
      hadGate = true;
    } else if (r < 0.64 && late) {
      // Pure dual-red survival gauntlet: pick the lesser evil or shoot one gate up
      const flip = Math.random() < 0.5;
      spawnGate(flip ? -2.15 : 2.15, z, "sub_pct", -randInt(25, 35), false);
      if (Math.random() < 0.5) spawnGate(flip ? 2.15 : -2.15, z, "add", -randInt(25, 45), false);
      else spawnGate(flip ? 2.15 : -2.15, z, "div", 2, false);
      showEventBanner("☠️ 双重红门！两害相权取其轻", 1.8);
      hadGate = true;
    } else if (r < 0.86) {
      // Left: Weapon Evolution Crate vs Right: Squad Growth Route Crate
      const wKey = Math.random() < 0.42 && state.weaponId !== "rifle"
        ? state.weaponId
        : WEAPON_KEYS[Math.floor(Math.random() * WEAPON_KEYS.length)];
      const sKey = SQUAD_ROUTE_KEYS[Math.floor(Math.random() * SQUAD_ROUTE_KEYS.length)];
      const flip = Math.random() > 0.5;
      spawnBuildCrate(flip ? -2.25 : 2.25, z, "weapon", wKey, 0.95);
      spawnBuildCrate(flip ? 2.25 : -2.25, z, "squad", sKey, 0.88);
    } else {
      // Weapon Evolve Crate vs Gate (gate starts red early)
      const leftGate = Math.random() > 0.5;
      spawnGate(leftGate ? -2.15 : 2.15, z, "add", late ? randInt(-6, 14) : earlyNegGate(), false);
      spawnBuildCrate(leftGate ? 2.25 : -2.25, z, "evolve", state.weaponId, 1.0);
      hadGate = true;
    }
    lastChoiceHadMul = hadMul;
    if (hadMul) mulChoiceCount++;
    if (hadGate) gateChoiceCount++;
  }

  function triggerDynamicEvent() {
    const evs = state.biome.events || ["barrel_convoy", "airdrop"];
    let ev = evs[Math.floor(Math.random() * evs.length)];
    if (ev === "moving_gates" && Math.random() < 0.3) ev = "spike_strip";
    if (Math.random() < 0.28) ev = "spike_strip";
    if (ev === "barrel_convoy") {
      showEventBanner("💥 炸药桶车队来袭！打爆连锁清屏", 2.2);
      spawnBarrel(-2.3, -46);
      spawnBarrel(0, -49);
      spawnBarrel(2.3, -46);
      spawnDenseSwarmPack(-44, 14);
    } else if (ev === "airdrop") {
      showEventBanner("🎁 军火空投！击破直接进化武器", 2.2);
      spawnBuildCrate((Math.random() - 0.5) * 3.4, -50, "evolve", state.weaponId, 1.1);
    } else if (ev === "moving_gates") {
      showEventBanner("⚡ 移动红蓝门！看准时机再走位", 2.0);
      const flip = Math.random() < 0.5;
      if (Math.random() < 0.5) spawnGate(flip ? -2.0 : 2.0, -52, "sub_pct", redPctGate(), true);
      else spawnGate(flip ? -2.0 : 2.0, -52, "div", 2, true);
      spawnGate(flip ? 2.0 : -2.0, -52, "add", randInt(8, 15), true);
    } else if (ev === "bomber_swarm") {
      showEventBanner("☠️ 自爆毒尸潮逼近！小心贴脸", 2.0);
      for (let i = 0; i < 8; i++) spawnZombie("bomber", -3.5 + Math.random() * 7.0, -42 - i * 1.4);
    } else if (ev === "shield_phalanx") {
      showEventBanner("🛡️ 精英盾卫方阵！集火破阵", 2.2);
      for (let i = 0; i < 4; i++) spawnZombie("shield", -3.0 + i * 2.0, -46);
      spawnBarrel(0, -43);
    } else if (ev === "spike_strip") {
      showEventBanner("⚠️ 地刺带推进！绕开锯齿路障", 2.0);
      spawnLaneSpike(-50);
      if (state.survivalTime > 70 && Math.random() < 0.5) spawnSpikeStrip(0, -56, 2.6);
    } else {
      spawnBranchingRow();
    }
  }

  // ---------------- Weapon Evolution & Squad Route Application ----------------
  function refreshHudBuild() {
    const spec = getWeaponSpec(state.weaponId, state.weaponTier);
    hudWeaponName.textContent = spec.name + " · " + spec.tierLabel + (state.weaponOverdrive > 0 ? " +" + state.weaponOverdrive : "");
    hudWeaponIcon.src = spec.icon;

    const tags = [];
    Object.keys(state.routes).forEach(function (k) {
      const n = state.routes[k];
      if (n > 0 && SQUAD_ROUTES[k]) {
        tags.push('<span class="mod-chip" style="border-color:' + SQUAD_ROUTES[k].color + ';color:' + SQUAD_ROUTES[k].color + '">' + SQUAD_ROUTES[k].tag + (n > 1 ? "×" + n : "") + "</span>");
      }
    });
    if (tags.length > 0) {
      modBarEl.innerHTML = tags.join("");
      modBarEl.classList.remove("hidden");
    } else {
      modBarEl.classList.add("hidden");
    }
    refreshShieldHud();
  }

  function evolveWeapon(weaponKey) {
    if (state.weaponId === weaponKey) {
      if (state.weaponTier < 3) {
        state.weaponTier++;
        const spec = getWeaponSpec(state.weaponId, state.weaponTier);
        spawnCallout("🔥 进化！" + spec.name, state.playerX, 2.8, PLAYER_Z, "gold");
      } else {
        state.weaponOverdrive++;
        spawnCallout("⚡ 超频火力 +" + (state.weaponOverdrive * 25) + "%", state.playerX, 2.8, PLAYER_Z, "gold");
      }
    } else {
      state.weaponId = weaponKey;
      state.weaponTier = 1;
      const spec = getWeaponSpec(state.weaponId, 1);
      spawnCallout("切换 " + spec.name, state.playerX, 2.7, PLAYER_Z, "blue");
    }
    refreshHudBuild();
  }

  function applySquadRoute(routeKey) {
    state.routes[routeKey] = (state.routes[routeKey] || 0) + 1;
    if (routeKey === "reinforce") {
      const add = Math.max(6, Math.round(state.squadCount * 0.18));
      state.squadCount += add;
      state.maxSquad = Math.max(state.maxSquad, state.squadCount);
      syncVisualSquad();
      spawnCallout("援军空投 +" + fmtNum(add) + "人!", state.playerX, 2.7, PLAYER_Z, "blue");
    } else if (routeKey === "shield") {
      state.squadMaxShield += 300 + state.hordeLevel * 120;
      state.squadShield = state.squadMaxShield;
      spawnCallout("🛡️ 能量护盾 +" + fmtNum(state.squadMaxShield), state.playerX, 2.7, PLAYER_Z, "blue");
    } else {
      const sr = SQUAD_ROUTES[routeKey];
      spawnCallout("强化 " + sr.name + "!", state.playerX, 2.7, PLAYER_Z, "gold");
    }
    refreshHudBuild();
  }

  function applyCrateReward(crate) {
    if (crate.rewardType === "weapon") {
      evolveWeapon(crate.rewardKey);
    } else if (crate.rewardType === "evolve") {
      const targetKey = state.weaponId === "rifle" ? WEAPON_KEYS[Math.floor(Math.random() * WEAPON_KEYS.length)] : state.weaponId;
      evolveWeapon(targetKey);
    } else {
      applySquadRoute(crate.rewardKey);
    }
    audio.playCrateBreak();
  }

  // ---------------- Shooting & Big-Number DPS ----------------
  function fireSalvo() {
    if (state.squadCount <= 0 || bullets.length >= MAX_BULLETS) return;
    const spec = getWeaponSpec(state.weaponId, state.weaponTier);
    const atkMult = Data.getUpgradeInfo(meta, "atk").mult * (1 + state.weaponOverdrive * 0.25);
    const critInfo = Data.getUpgradeInfo(meta, "critRate");

    const effectiveSquad = Math.max(1, state.squadCount);
    const squadPower = effectiveSquad <= 30 ? effectiveSquad : 30 + Math.pow(effectiveSquad - 30, 0.72) * 1.35;
    const visualSalvoCap = Math.min(12, Math.max(1, Math.ceil(Math.sqrt(effectiveSquad) * 0.9)));
    // v3.1: no free passive horde damage boost — DPS is earned via squad growth, weapon evolution, crit & meta upgrades.
    const dmgPerBullet = Math.round(spec.dmg * atkMult * (squadPower / visualSalvoCap));

    const pellets = spec.pellets;
    const pierce = spec.pierce;
    const isFrost = state.routes.frost > 0;
    const knockback = state.routes.knockback * 0.55;
    const critChance = Math.min(0.85, critInfo.critBonus + state.routes.crit * 0.22);

    const bMat = new THREE.MeshBasicMaterial({ color: isFrost && !spec.beam ? 0x6ef0ff : spec.color, transparent: true, opacity: 1 });
    const rangeZ = spec.id === "shotgun" ? SHOTGUN_RANGE_Z : spec.beam ? BEAM_RANGE_Z : BULLET_RANGE_Z;
    const geo = spec.beam ? beamGeo : bulletGeo;

    for (let s = 0; s < visualSalvoCap; s++) {
      if (bullets.length >= MAX_BULLETS) break;
      const tr = visualTroopers[s % Math.max(1, visualTroopers.length)];
      const bx = state.playerX + (tr ? tr.ox : 0);
      const bz = PLAYER_Z + (tr ? tr.oz : 0) - 0.6;
      for (let p = 0; p < pellets; p++) {
        if (bullets.length >= MAX_BULLETS) break;
        const spreadAngle = pellets === 1 ? (Math.random() - 0.5) * spec.spread : ((p / (pellets - 1)) - 0.5) * spec.spread * 2;
        const isCrit = Math.random() < critChance;
        const m = new THREE.Mesh(geo, bMat);
        if (spec.beam && spec.beamScale > 1) m.scale.set(spec.beamScale, 1, 1.2);
        m.position.set(bx, 1.0, bz);
        bulletsGroup.add(m);
        bullets.push({
          mesh: m,
          x: bx,
          z: bz,
          vx: Math.sin(spreadAngle) * spec.speed,
          vz: -spec.speed,
          dmg: isCrit ? Math.round(dmgPerBullet * (2.1 + state.routes.crit * 0.25)) : dmgPerBullet,
          isCrit: isCrit,
          pierceLeft: pierce,
          homing: spec.homing,
          splash: spec.splash,
          chain: spec.chain || 0,
          frost: isFrost,
          knockback: knockback,
          rangeZ: rangeZ,
          baseScaleX: m.scale.x,
          baseScaleY: m.scale.y,
          baseScaleZ: m.scale.z,
        });
      }
    }
    audio.playShoot(state.weaponId);
  }

  function killZombieAt(index) {
    const z = zombies[index];
    entitiesGroup.remove(z.group);
    zombies.splice(index, 1);
    state.kills++;
    const goldGain = z.kind === "berserker" ? 12 : z.kind === "shield" ? 8 : z.kind === "brute" ? 5 : 2;
    state.runGold += goldGain;
    hudGold.textContent = fmtNum(meta.gold + state.runGold) + "金";
    spawnExplosionFX(z.x, 0.9, z.z, z.kind === "berserker" ? 0xff2a88 : z.kind === "bomber" ? 0x7aff45 : 0x55cc66, 5);
    audio.playZombiePop();
  }

  // ---------------- Biome Transition & Endless Progression ----------------
  function refreshZoneHud() {
    const loopSuffix = state.loopCount > 1 ? " · 轮回" + state.loopCount : "";
    hudZone.textContent = state.biome.name + loopSuffix + " · Lv." + state.hordeLevel;
    hudTimer.textContent = fmtTime(state.survivalTime);
  }

  function transitionToNextBiome() {
    state.biomeIdx++;
    if (state.biomeIdx >= BIOMES.length) {
      state.biomeIdx = 0;
      state.loopCount++;
    }
    state.biome = BIOMES[state.biomeIdx];
    state.zoneTime = 0;
    state.mode = "running";
    bossBarWrap.classList.add("hidden");
    telegraphBanner.classList.add("hidden");
    applyBiomeTheme(state.biome);
    refreshZoneHud();

    const bannerMsg = state.biomeIdx === 0 && state.loopCount > 1
      ? "🔥 无尽轮回 " + state.loopCount + " · " + state.biome.name + "（尸潮狂暴）"
      : "🌍 进入新区域：" + state.biome.name;
    showEventBanner(bannerMsg, 2.8);

    // Reward player with a fresh branching choice on entering new zone
    spawnBranchingRow();
    spawnDenseSwarmPack(-28, getSwarmPackSize());
  }

  function enterBossPhase() {
    if (state.mode === "boss") return;
    state.mode = "boss";
    // Clear stray gates/crates for clean boss arena
    for (let i = 0; i < gates.length; i++) entitiesGroup.remove(gates[i].group);
    for (let i = 0; i < crates.length; i++) entitiesGroup.remove(crates[i].group);
    for (let i = 0; i < barrels.length; i++) entitiesGroup.remove(barrels[i].group);
    for (let i = 0; i < spikes.length; i++) entitiesGroup.remove(spikes[i].group);
    gates = []; crates = []; barrels = []; spikes = [];

    const b = state.biome;
    const scaledHp = Math.round(b.bossBaseHp * Math.pow(3.2, state.loopCount - 1) * (1 + (state.hordeLevel - 1) * 0.12));
    bossCtrl.spawnBoss(b, textures[b.bossAsset], scaledHp, getAggressionMult());

    warningText.textContent = "高能预警！" + b.bossName + (state.loopCount > 1 ? " · 狂暴" + state.loopCount : "") + "逼近";
    warningBanner.classList.remove("hidden");
    state.bossWarningTimer = 2.0;
    audio.playBossWarning();

    bossNameEl.textContent = b.bossName;
    bossBarWrap.classList.remove("hidden");
    progressFill.style.width = "100%";
    updateBossHud();
  }

  function onBossDefeated() {
    state.bossesDefeated++;
    const bounty = Math.round((280 + state.biomeIdx * 180) * state.loopCount);
    state.runGold += bounty;
    hudGold.textContent = fmtNum(meta.gold + state.runGold) + "金";
    spawnCallout("👑 击溃Boss! +" + fmtNum(bounty) + "金", 0, 4.2, -12, "gold");
    audio.playVictory();
    bossCtrl.clearBoss();
    transitionToNextBiome();
  }

  function updateBossHud() {
    const b = bossCtrl.getActiveBoss();
    if (!b) return;
    const hpPct = Math.max(0, Math.min(100, (b.hp / b.maxHp) * 100));
    bossBarFill.style.width = hpPct + "%";
    bossHpText.textContent = fmtNum(b.hp) + " / " + fmtNum(b.maxHp);

    if (b.skillType === "overlord") {
      bossPhaseTag.textContent = b.phase === 1 ? "一阶段" : b.phase === 2 ? "二阶段" : "三阶段·狂暴";
      bossPhaseTag.classList.remove("hidden");
    } else {
      bossPhaseTag.classList.add("hidden");
    }

    if (b.shieldHp > 0) {
      bossShieldTag.classList.remove("hidden");
      bossShieldFill.classList.remove("hidden");
      bossShieldFill.style.width = Math.max(0, (b.shieldHp / b.maxShieldHp) * 100) + "%";
    } else {
      bossShieldTag.classList.add("hidden");
      bossShieldFill.classList.add("hidden");
    }
  }

  // ---------------- Start & End Endless Run ----------------
  function clearEntities() {
    for (let i = 0; i < zombies.length; i++) entitiesGroup.remove(zombies[i].group);
    for (let i = 0; i < gates.length; i++) entitiesGroup.remove(gates[i].group);
    for (let i = 0; i < crates.length; i++) entitiesGroup.remove(crates[i].group);
    for (let i = 0; i < barrels.length; i++) entitiesGroup.remove(barrels[i].group);
    for (let i = 0; i < spikes.length; i++) entitiesGroup.remove(spikes[i].group);
    for (let i = 0; i < bullets.length; i++) bulletsGroup.remove(bullets[i].mesh);
    for (let i = 0; i < fxParticles.length; i++) fxGroup.remove(fxParticles[i].mesh);
    zombies = []; gates = []; crates = []; barrels = []; spikes = []; bullets = []; fxParticles = [];
    choiceCount = 0; lastChoiceHadMul = false; mulChoiceCount = 0; gateChoiceCount = 0;
    bossCtrl.clearBoss();
  }

  function startEndlessRun() {
    audio.unlock();
    clearEntities();
    state.mode = "running";
    state.biomeIdx = 0;
    state.biome = BIOMES[0];
    state.loopCount = 1;
    state.survivalTime = 0;
    state.zoneTime = 0;
    state.hordeLevel = 1;
    state.bossesDefeated = 0;
    state.playerX = 0;
    state.targetX = 0;
    state.slowMult = 1.0;
    state.squadCount = Data.getUpgradeInfo(meta, "squad").startCount;
    state.maxSquad = state.squadCount;
    state.squadMaxShield = Data.getUpgradeInfo(meta, "shield").shieldMax;
    state.squadShield = state.squadMaxShield;
    state.shieldRegenDelay = 0;
    state.weaponId = "rifle";
    state.weaponTier = 1;
    state.weaponOverdrive = 0;
    state.routes = { reinforce: 0, shield: 0, crit: 0, haste: 0, frost: 0, knockback: 0 };
    state.kills = 0;
    state.runGold = 0;
    state.fireTimer = 0;
    state.swarmTimer = 0.2;
    state.choiceTimer = 1.6;
    state.eventTimer = 6.0;
    state.spikeTimer = 11.0;
    state.totalCasualties = 0;

    applyBiomeTheme(state.biome);

    titleOverlay.classList.add("hidden");
    defeatOverlay.classList.add("hidden");
    bossBarWrap.classList.add("hidden");
    telegraphBanner.classList.add("hidden");
    eventBanner.classList.add("hidden");
    warningBanner.classList.add("hidden");
    hudEl.classList.remove("hidden");

    hudGold.textContent = fmtNum(meta.gold) + "金";
    progressFill.style.width = "0%";
    refreshZoneHud();
    refreshHudBuild();
    syncVisualSquad();

    // Immediate opening dense zombie swarm + branching choices!
    spawnDenseSwarmPack(-34, 6);
    spawnDenseSwarmPack(-46, 6);
    spawnGate(-2.15, -28, "add", -6, false);
    spawnGate(2.15, -28, "add", -10, false);
    spawnBarrel(0, -32);
  }

  function endEndlessRun() {
    if (state.mode === "defeat") return;
    state.mode = "defeat";
    bossCtrl.clearHazards();
    telegraphBanner.classList.add("hidden");
    eventBanner.classList.add("hidden");
    warningBanner.classList.add("hidden");

    const timeBonus = Math.round(state.survivalTime * 3.5);
    const totalEarned = state.runGold + timeBonus;
    meta.gold += totalEarned;
    const isNewRecord = state.survivalTime > (meta.bestTime || 0);
    if (isNewRecord) meta.bestTime = Math.floor(state.survivalTime);
    Data.saveMeta(meta);
    refreshAllMetaStrips();

    audio.playDefeat();
    document.getElementById("result-badge").textContent = isNewRecord ? "NEW RECORD!" : "SURVIVAL ENDED";
    document.getElementById("defeat-sub").textContent = state.biome.name + " · 尸潮 Lv." + state.hordeLevel;
    document.getElementById("d-time").textContent = fmtTime(state.survivalTime);
    document.getElementById("d-best-time").textContent = fmtTime(meta.bestTime);
    document.getElementById("d-bosses").textContent = String(state.bossesDefeated);
    document.getElementById("d-max-squad").textContent = fmtNum(state.maxSquad);
    document.getElementById("d-kills").textContent = fmtNum(state.kills);
    document.getElementById("d-gold").textContent = "+" + fmtNum(totalEarned) + "金";
    document.getElementById("d-total-gold").textContent = fmtNum(meta.gold) + "金";
    defeatOverlay.classList.remove("hidden");
  }

  function showTitleScreen() {
    clearEntities();
    state.mode = "title";
    state.biomeIdx = 0;
    state.biome = BIOMES[0];
    applyBiomeTheme(state.biome);
    state.squadCount = Data.getUpgradeInfo(meta, "squad").startCount;
    state.squadMaxShield = Data.getUpgradeInfo(meta, "shield").shieldMax;
    state.squadShield = state.squadMaxShield;
    state.playerX = 0;
    state.targetX = 0;
    syncVisualSquad();

    hudEl.classList.add("hidden");
    defeatOverlay.classList.add("hidden");
    titleOverlay.classList.remove("hidden");
    titleBestTime.textContent = fmtTime(meta.bestTime);
    refreshAllMetaStrips();
  }

  // ---------------- Meta Upgrades UI ----------------
  function refreshMetaStrip(stripEl) {
    const btns = stripEl.querySelectorAll(".meta-btn");
    btns.forEach(function (btn) {
      const key = btn.getAttribute("data-upg");
      const info = Data.getUpgradeInfo(meta, key);
      const isMax = info.lv >= info.maxLv;
      const canAfford = !isMax && meta.gold >= info.cost;
      btn.querySelector('[data-role="lv"]').textContent = info.lv + "级";
      btn.querySelector('[data-role="val"]').textContent = info.valText;
      btn.querySelector('[data-role="cost"]').textContent = isMax ? "已满级" : fmtNum(info.cost) + "金";
      btn.classList.toggle("can-afford", canAfford);
      btn.classList.toggle("disabled", !canAfford);
    });
  }

  function refreshAllMetaStrips() {
    refreshMetaStrip(titleMetaStrip);
    refreshMetaStrip(defeatMetaStrip);
    titleGoldVal.textContent = fmtNum(meta.gold) + "金";
    titleBestTime.textContent = fmtTime(meta.bestTime);
  }

  function handleMetaClick(e) {
    const btn = e.target.closest(".meta-btn");
    if (!btn) return;
    const key = btn.getAttribute("data-upg");
    const info = Data.getUpgradeInfo(meta, key);
    if (info.lv >= info.maxLv || meta.gold < info.cost) return;
    meta.gold -= info.cost;
    if (key === "atk") meta.atkLv = (meta.atkLv || 0) + 1;
    else if (key === "squad") meta.squadLv = (meta.squadLv || 0) + 1;
    else if (key === "critRate") meta.critRateLv = (meta.critRateLv || 0) + 1;
    else if (key === "shield") meta.shieldLv = (meta.shieldLv || 0) + 1;
    Data.saveMeta(meta);
    audio.playGatePass(true);
    refreshAllMetaStrips();
    if (state.mode === "title") {
      state.squadCount = Data.getUpgradeInfo(meta, "squad").startCount;
      syncVisualSquad();
    }
    const dGold = document.getElementById("d-total-gold");
    if (dGold) dGold.textContent = fmtNum(meta.gold) + "金";
  }

  titleMetaStrip.addEventListener("click", handleMetaClick);
  defeatMetaStrip.addEventListener("click", handleMetaClick);

  // ---------------- Pointer / Keyboard Controls ----------------
  let dragging = false;
  let lastPointerX = 0;

  canvas.addEventListener("pointerdown", function (e) {
    if (state.mode !== "running" && state.mode !== "boss") return;
    audio.unlock();
    dragging = true;
    lastPointerX = e.clientX;
  });
  window.addEventListener("pointermove", function (e) {
    if (!dragging) return;
    const dx = e.clientX - lastPointerX;
    lastPointerX = e.clientX;
    const rect = shellEl.getBoundingClientRect();
    state.targetX += (dx / Math.max(240, rect.width)) * 11.5;
    state.targetX = Math.max(-ROAD_HALF, Math.min(ROAD_HALF, state.targetX));
  });
  window.addEventListener("pointerup", function () { dragging = false; });
  window.addEventListener("pointercancel", function () { dragging = false; });

  const keysDown = {};
  window.addEventListener("keydown", function (e) { keysDown[e.code] = true; });
  window.addEventListener("keyup", function (e) { keysDown[e.code] = false; });

  btnStart.addEventListener("click", startEndlessRun);
  btnRetry.addEventListener("click", startEndlessRun);
  btnDefeatHome.addEventListener("click", showTitleScreen);
  btnMute.addEventListener("click", function () {
    btnMute.textContent = audio.toggleMute() ? "🔇" : "🔊";
  });

  // ---------------- Main Update Loop ----------------
  function step(dt) {
    state.animClock += dt;

    const scrollSpd = state.mode === "title" ? 4.5 : state.mode === "boss" ? 3.2 : 12.8;
    if (roadTex) roadTex.offset.y += dt * scrollSpd * 0.14;
    if (groundTex) groundTex.offset.y += dt * scrollSpd * 0.1;
    for (let i = 0; i < scrollProps.length; i++) {
      scrollProps[i].position.z += scrollSpd * dt;
      if (scrollProps[i].position.z > 24) scrollProps[i].position.z -= 120;
    }

    // Position preview squad cleanly ABOVE the 4-button meta strip on Title Screen!
    const displayZ = state.mode === "title" ? PLAYER_Z - 5.2 : PLAYER_Z;
    const heroFrame = ((Math.floor(state.animClock * 11) % 4) + 4) % 4;
    for (let i = 0; i < visualTroopers.length; i++) {
      const tr = visualTroopers[i];
      const f = ((heroFrame + i) % 4 + 4) % 4;
      tr.sprite.material = heroFrameMats[f];
      tr.group.position.set(state.playerX + tr.ox, 0, displayZ + tr.oz);
      tr.sprite.position.y = 0.92 + Math.abs(Math.sin(state.animClock * 11 + tr.phase)) * 0.08;
    }
    squadBadgeSprite.position.set(state.playerX, 2.85, displayZ);
    squadAuraRing.position.set(state.playerX, 0.06, displayZ);
    squadAuraRing.rotation.z += dt * 1.8;
    squadShieldRing.position.set(state.playerX, 0.08, displayZ);
    squadShieldRing.rotation.z -= dt * 1.5;

    // UI timers
    if (state.damageFlashTimer > 0) { state.damageFlashTimer -= dt; if (state.damageFlashTimer <= 0) damageFlashEl.classList.remove("active"); }
    if (state.telegraphTimer > 0) { state.telegraphTimer -= dt; if (state.telegraphTimer <= 0) telegraphBanner.classList.add("hidden"); }
    if (state.eventBannerTimer > 0) { state.eventBannerTimer -= dt; if (state.eventBannerTimer <= 0) eventBanner.classList.add("hidden"); }
    if (state.bossWarningTimer > 0) { state.bossWarningTimer -= dt; if (state.bossWarningTimer <= 0) warningBanner.classList.add("hidden"); }

    for (let i = fxParticles.length - 1; i >= 0; i--) {
      const p = fxParticles[i];
      p.life -= dt;
      p.vy -= 18 * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y = Math.max(0.05, p.mesh.position.y + p.vy * dt);
      p.mesh.position.z += p.vz * dt;
      if (p.life <= 0) { fxGroup.remove(p.mesh); fxParticles.splice(i, 1); }
    }

    if (state.shakeTime > 0) {
      state.shakeTime -= dt;
      camera.position.set((Math.random() - 0.5) * state.shakeMag, 12.2 + (Math.random() - 0.5) * state.shakeMag, 20.6);
    } else {
      camera.position.set(0, 12.2, 20.6);
      state.shakeMag = 0;
    }

    if (state.mode !== "running" && state.mode !== "boss") return;

    // Survival clock + Continuous Horde Level Evolution!
    state.survivalTime += dt;
    const expectedHordeLv = 1 + Math.floor(state.survivalTime / HORDE_UPGRADE_INTERVAL);
    if (expectedHordeLv > state.hordeLevel) {
      state.hordeLevel = expectedHordeLv;
      const unlockMsg = state.hordeLevel === 2 ? "疾跑尸出没！"
        : state.hordeLevel === 3 ? "自爆毒尸加入尸潮！"
        : state.hordeLevel === 4 ? "重装盾卫登场！"
        : state.hordeLevel === 5 ? "精英狂暴尸觉醒！"
        : "尸潮血量与移速全面狂飙！";
      showEventBanner("🔺 尸潮进化 Lv." + state.hordeLevel + " · " + unlockMsg, 2.4);
    }
    refreshZoneHud();

    // Passive shield recharge when out of danger
    if (state.squadMaxShield > 0 && state.squadShield < state.squadMaxShield) {
      if (state.shieldRegenDelay > 0) {
        state.shieldRegenDelay -= dt;
      } else {
        state.squadShield = Math.min(state.squadMaxShield, state.squadShield + state.squadMaxShield * 0.14 * dt);
        refreshShieldHud();
      }
    }

    // Steering
    const steerSpd = 9.5 * state.slowMult;
    if (keysDown["ArrowLeft"] || keysDown["KeyA"]) state.targetX -= steerSpd * dt;
    if (keysDown["ArrowRight"] || keysDown["KeyD"]) state.targetX += steerSpd * dt;
    state.targetX = Math.max(-ROAD_HALF, Math.min(ROAD_HALF, state.targetX));
    state.playerX += (state.targetX - state.playerX) * Math.min(1, dt * 13 * state.slowMult);

    if (state.mode === "running") {
      state.zoneTime += dt;
      progressFill.style.width = Math.min(100, (state.zoneTime / ZONE_BOSS_INTERVAL) * 100) + "%";

      state.swarmTimer -= dt;
      if (state.swarmTimer <= 0) {
        state.swarmTimer = getSwarmRate();
        spawnDenseSwarmPack(-46, getSwarmPackSize());
      }

      state.choiceTimer -= dt;
      if (state.choiceTimer <= 0) {
        state.choiceTimer = 4.3;
        spawnBranchingRow();
      }

      state.eventTimer -= dt;
      if (state.eventTimer <= 0) {
        state.eventTimer = 9.0;
        triggerDynamicEvent();
      }

      // v3.1: periodic road spike strips force lane weaving between choices & Boss fights
      state.spikeTimer -= dt;
      if (state.spikeTimer <= 0) {
        state.spikeTimer = Math.max(6.5, 10.5 - state.survivalTime * 0.02);
        spawnLaneSpike(-52);
      }

      if (state.zoneTime >= ZONE_BOSS_INTERVAL) {
        enterBossPhase();
      }
    } else if (state.mode === "boss") {
      bossCtrl.update(dt);
      updateBossHud();
    }

    // Auto-fire
    const spec = getWeaponSpec(state.weaponId, state.weaponTier);
    const rateMult = Data.getUpgradeInfo(meta, "critRate").rateMult * (1 + state.routes.haste * 0.28);
    state.fireTimer -= dt;
    if (state.fireTimer <= 0) {
      state.fireTimer = 1 / (spec.rate * rateMult);
      fireSalvo();
    }

    // Update Gates (Uncapped!)
    for (let i = gates.length - 1; i >= 0; i--) {
      const g = gates[i];
      g.z += 10.5 * dt;
      if (g.moving) {
        g.movePhase += dt * 1.9;
        g.x = Math.max(-2.6, Math.min(2.6, g.baseX + Math.sin(g.movePhase) * 1.35));
      }
      g.group.position.set(g.x, 0, g.z);

      if (!g.passed && Math.abs(g.z - PLAYER_Z) < 0.85 && Math.abs(state.playerX - g.x) < g.width * 0.52) {
        g.passed = true;
        let nextCount = state.squadCount;
        if (g.op === "add") nextCount = state.squadCount + g.val;
        else if (g.op === "mul") nextCount = Math.round(state.squadCount * g.val);
        else if (g.op === "div") nextCount = Math.max(1, Math.floor(state.squadCount / Math.max(1, g.val)));
        else if (g.op === "sub_pct") nextCount = Math.max(0, Math.round(state.squadCount * (1 - Math.min(95, Math.abs(g.val)) / 100)));
        const delta = nextCount - state.squadCount;
        state.squadCount = Math.max(0, nextCount);
        state.maxSquad = Math.max(state.maxSquad, state.squadCount);
        spawnCallout((delta >= 0 ? "+" : "") + fmtNum(delta) + " 人", state.playerX, 2.7, PLAYER_Z, delta >= 0 ? "blue" : "red");
        audio.playGatePass(delta >= 0);
        syncVisualSquad();
        entitiesGroup.remove(g.group);
        gates.splice(i, 1);
        if (state.squadCount <= 0) { endEndlessRun(); return; }
        continue;
      }
      if (g.z > PLAYER_Z + 8) { entitiesGroup.remove(g.group); gates.splice(i, 1); }
    }

    // Update Crates & Barrels
    for (let i = crates.length - 1; i >= 0; i--) {
      crates[i].z += 9.8 * dt;
      crates[i].group.position.set(crates[i].x, 0, crates[i].z);
      if (crates[i].z > PLAYER_Z + 6) { entitiesGroup.remove(crates[i].group); crates.splice(i, 1); }
    }
    for (let i = barrels.length - 1; i >= 0; i--) {
      const b = barrels[i];
      if (b.exploded || b.z > PLAYER_Z + 6) { entitiesGroup.remove(b.group); barrels.splice(i, 1); continue; }
      b.z += 9.5 * dt;
      b.group.position.set(b.x, 0, b.z);
    }

    // Update Spike Strips — TRUE per-trooper hitbox (each soldier's own x/z decides if it is sliced)
    for (let i = spikes.length - 1; i >= 0; i--) {
      const sp = spikes[i];
      sp.z += 10.2 * dt;
      sp.group.position.set(sp.x, 0, sp.z);
      if (sp.cooldown > 0) sp.cooldown -= dt;
      const minX = sp.x - sp.width / 2;
      const maxX = sp.x + sp.width / 2;
      if (sp.cooldown <= 0 && Math.abs(sp.z - PLAYER_Z) < 2.6) {
        const loss = applyFormationHazard(function (tx, tz) {
          return tx >= minX - 0.12 && tx <= maxX + 0.12 && Math.abs(tz - sp.z) < sp.depth + 0.35;
        }, 0.5, "地刺切割");
        if (loss > 0) {
          sp.hits++;
          sp.cooldown = 0.55;
          for (let k = 0; k < 3; k++) {
            spawnExplosionFX(Math.max(minX, Math.min(maxX, state.playerX + (Math.random() - 0.5) * 2)), 0.5, sp.z, k === 0 ? 0xff2a2a : 0xfff1a8, 4);
          }
        }
      }
      if (sp.z > PLAYER_Z + 7) { entitiesGroup.remove(sp.group); spikes.splice(i, 1); }
    }

    // Update Zombies + True Per-Trooper Collision
    const zFrame = ((Math.floor(state.animClock * 9) % 4) + 4) % 4;
    for (let i = zombies.length - 1; i >= 0; i--) {
      const z = zombies[i];
      const slow = z.frostTimer > 0 ? 0.52 : 1.0;
      if (z.frostTimer > 0) z.frostTimer -= dt;
      z.z += z.speed * slow * dt;
      if (z.z > PLAYER_Z - 14 && z.z < PLAYER_Z + 1) {
        const dx = state.playerX - z.x;
        z.x += Math.sign(dx) * Math.min(Math.abs(dx), 2.3 * slow * dt);
      }
      z.group.position.set(z.x, 0, z.z);
      if (z.hpFill) z.hpFill.scale.x = Math.max(0.001, Math.min(1, z.hp / z.maxHp));

      if (z.hitFlash > 0) {
        z.hitFlash -= dt;
        z.sprite.material = (z.kind === "brute" || z.kind === "shield") ? bruteFlashMat : zombieFlashMats[zFrame];
      } else if (z.kind === "brute" || z.kind === "shield") {
        z.sprite.material = bruteMat;
      } else if (z.kind === "berserker") {
        z.sprite.material = berserkerFrameMats[zFrame];
      } else if (z.kind === "bomber") {
        z.sprite.material = bomberFrameMats[zFrame];
      } else if (z.kind === "sprinter") {
        z.sprite.material = sprinterFrameMats[zFrame];
      } else if (z.frostTimer > 0) {
        z.sprite.material = zombieFrostMats[zFrame];
      } else {
        z.sprite.material = zombieFrameMats[zFrame];
      }

      if (Math.abs(z.z - PLAYER_Z) < 1.9) {
        const lethality = z.kind === "berserker" ? 0.9 : z.kind === "bomber" ? 0.72 : z.kind === "shield" ? 0.66 : z.kind === "brute" ? 0.34 : 0.12;
        const hitLoss = applyFormationHazard(function (tx, tz) {
          const dx = tx - z.x;
          const dz = tz - z.z;
          // Bombers detonate in a 1.8u blast radius, shredding every overlapping trooper
          const r = z.kind === "bomber" ? 1.8 : z.radius + 0.42;
          return dx * dx + dz * dz <= r * r;
        }, lethality, z.kind === "berserker" ? "狂暴冲撞！" : z.kind === "bomber" ? "自爆！" : z.kind === "shield" ? "盾卫冲阵！" : "");

        if (hitLoss > 0 || state.squadShield > 0 && Math.abs(z.x - state.playerX) < 2.2 && Math.abs(z.z - PLAYER_Z) < 1.2) {
          if (z.kind === "bomber") spawnExplosionFX(z.x, 0.9, z.z, 0x7aff45, 12);
          entitiesGroup.remove(z.group);
          zombies.splice(i, 1);
          if (state.squadCount <= 0) return;
          continue;
        }
      }
      if (z.z > PLAYER_Z + 8) { entitiesGroup.remove(z.group); zombies.splice(i, 1); }
    }

    // Update Bullets & Collisions
    const activeBoss = bossCtrl.getActiveBoss();
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      if (b.homing) {
        let tx = null, tz = null;
        if (activeBoss && activeBoss.hp > 0) { tx = activeBoss.x; tz = activeBoss.z; }
        else if (zombies.length > 0) { tx = zombies[0].x; tz = zombies[0].z; }
        if (tx !== null) {
          const dx = tx - b.x, dz = tz - b.z;
          const len = Math.hypot(dx, dz) || 1;
          b.vx += ((dx / len) * 44 - b.vx) * Math.min(1, dt * 8);
          b.vz += ((dz / len) * 44 - b.vz) * Math.min(1, dt * 8);
        }
      }

      b.x += b.vx * dt;
      b.z += b.vz * dt;
      b.mesh.position.set(b.x, 1.0, b.z);

      let consumed = false;

      // 1) Shootable "+" Gates (NO +20 CAP!)
      for (let gIdx = 0; gIdx < gates.length; gIdx++) {
        const g = gates[gIdx];
        if ((g.op === "add" || g.op === "sub_pct" || g.op === "div") && Math.abs(b.z - g.z) < 0.9 && Math.abs(b.x - g.x) < g.width * 0.5) {
          if (g.op === "add") {
            // v3.1: gates charge +1 per 2 bullet hits (still fully uncapped) so squad growth stays a steady snowball
            g.shots = (g.shots || 0) + 1;
            // Red gates flip at full speed; once blue, each extra point needs more hits (never capped).
            const need = g.val < 0 ? 1 : GATE_HITS_PER_POINT;
            if (g.shots % need === 0) g.val += 1;
          } else if (g.op === "sub_pct") {
            // Shooting a percentage red gate shrinks its penalty; at 0% it flips into a blue +4 gate
            g.val += 1;
            if (g.val >= 0) { g.op = "add"; g.val = 4; audio.playGateFlip(); }
          } else {
            g.shots++;
            if (g.shots >= g.breakAt) { g.op = "add"; g.val = 3; audio.playGateFlip(); }
          }
          drawGateCanvas(g);
          audio.playGateTick();
          consumed = true;
          break;
        }
      }

      // 2) Explosive Red Barrels
      if (!consumed) {
        for (let bIdx = 0; bIdx < barrels.length; bIdx++) {
          const br = barrels[bIdx];
          if (!br.exploded && Math.abs(b.z - br.z) < 1.1 && Math.abs(b.x - br.x) < br.radius + 0.3) {
            br.hp -= b.dmg;
            if (br.hp <= 0) detonateBarrel(br);
            consumed = true;
            break;
          }
        }
      }

      // 3) Weapon / Squad Route Crates
      if (!consumed) {
        for (let cIdx = crates.length - 1; cIdx >= 0; cIdx--) {
          const cr = crates[cIdx];
          if (Math.abs(b.z - cr.z) < 1.2 && Math.abs(b.x - cr.x) < 1.25) {
            cr.hp -= b.dmg;
            drawCrateLabel(cr);
            audio.playCrateHit();
            if (cr.hp <= 0) {
              applyCrateReward(cr);
              spawnExplosionFX(cr.x, 1.0, cr.z, 0xffd700, 12);
              entitiesGroup.remove(cr.group);
              crates.splice(cIdx, 1);
            }
            consumed = true;
            break;
          }
        }
      }

      // 4) Zombies (with Frost, Knockback, Splash & Laser Chain Lightning!)
      if (!consumed) {
        for (let zIdx = zombies.length - 1; zIdx >= 0; zIdx--) {
          const z = zombies[zIdx];
          if (!z) continue;
          const hitR = z.radius + 0.35;
          if ((b.x - z.x) * (b.x - z.x) + (b.z - z.z) * (b.z - z.z) <= hitR * hitR) {
            z.hp -= b.dmg;
            z.hitFlash = 0.08;
            if (b.frost) z.frostTimer = 2.2;
            if (b.knockback > 0 && z.kind !== "shield") z.z -= b.knockback;
            if (b.isCrit || b.dmg >= 1000) {
              spawnCallout((b.isCrit ? "暴击 " : "") + fmtNum(b.dmg), z.x, 2.0, z.z, b.isCrit ? "gold" : "blue");
            }
            if (b.splash > 0) {
              spawnExplosionFX(z.x, 0.9, z.z, 0xff5a00, 6);
              for (let sIdx = zombies.length - 1; sIdx >= 0; sIdx--) {
                if (sIdx === zIdx) continue;
                const oz = zombies[sIdx];
                if (Math.hypot(oz.x - z.x, oz.z - z.z) <= b.splash) {
                  oz.hp -= Math.round(b.dmg * 0.65);
                  oz.hitFlash = 0.07;
                  if (oz.hp <= 0) {
                    killZombieAt(sIdx);
                    // Removing a lower index shifts the primary target left; keep zIdx pointing at it
                    if (sIdx < zIdx) zIdx--;
                  }
                }
              }
            }
            if (b.chain > 0) {
              let jumps = 0;
              for (let cIdx = zombies.length - 1; cIdx >= 0 && jumps < b.chain; cIdx--) {
                if (cIdx === zIdx) continue;
                const oz = zombies[cIdx];
                if (Math.hypot(oz.x - z.x, oz.z - z.z) <= 4.2) {
                  oz.hp -= Math.round(b.dmg * 0.55);
                  oz.hitFlash = 0.09;
                  spawnExplosionFX(oz.x, 1.2, oz.z, 0x00f0ff, 3);
                  if (oz.hp <= 0) {
                    killZombieAt(cIdx);
                    if (cIdx < zIdx) zIdx--;
                  }
                  jumps++;
                }
              }
            }
            if (z.hp <= 0 && zombies[zIdx] === z) killZombieAt(zIdx);
            if (b.pierceLeft > 0) b.pierceLeft--;
            else { consumed = true; break; }
          }
        }
      }

      // 5) Boss
      if (!consumed && activeBoss && activeBoss.hp > 0) {
        if (Math.abs(b.z - activeBoss.z) < 2.2 && Math.abs(b.x - activeBoss.x) < 3.1) {
          const res = bossCtrl.damageBoss(b.dmg);
          if (state.animClock - state.lastBossPopupAt >= 0.14) {
            state.lastBossPopupAt = state.animClock;
            spawnCallout((b.isCrit ? "暴击 " : "") + fmtNum(b.dmg), activeBoss.x + (Math.random() - 0.5) * 3.6, 3.8 + Math.random() * 1.2, activeBoss.z, b.isCrit ? "gold" : "blue");
          }
          consumed = true;
          if (res.killed) {
            spawnExplosionFX(activeBoss.x, 3.0, activeBoss.z, 0xffd700, 26);
            onBossDefeated();
            return;
          }
        }
      }

      // v3.1 bounded effective range: bullets fade out near their range limit instead of spawn-camping the fog line
      const rz = b.rangeZ !== undefined ? b.rangeZ : BULLET_RANGE_Z;
      let expired = false;
      if (b.z < rz + 2.4) {
        const k = Math.max(0.05, (b.z - rz) / 2.4);
        b.mesh.scale.set(b.baseScaleX * (0.45 + 0.55 * k), b.baseScaleY * (0.45 + 0.55 * k), b.baseScaleZ * k);
        if (b.z <= rz) expired = true;
      }

      if (consumed || expired || b.z < -62 || b.z > PLAYER_Z + 6 || Math.abs(b.x) > 8) {
        bulletsGroup.remove(b.mesh);
        bullets.splice(i, 1);
      }
    }
  }

  let lastTs = performance.now();
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;
    step(dt);
    renderer.render(scene, camera);
  }

  // ---------------- Test & QA Hooks (window.__ZR) ----------------
  window.__ZR = {
    getState: function () {
      const boss = bossCtrl.getActiveBoss();
      const spec = getWeaponSpec(state.weaponId, state.weaponTier);
      return {
        mode: state.mode,
        biomeId: state.biome.id,
        biomeName: state.biome.name,
        loopCount: state.loopCount,
        survivalTime: state.survivalTime,
        timerText: fmtTime(state.survivalTime),
        hordeLevel: state.hordeLevel,
        bossesDefeated: state.bossesDefeated,
        playerX: state.playerX,
        squadCount: state.squadCount,
        squadShield: state.squadShield,
        squadMaxShield: state.squadMaxShield,
        visualTroopers: visualTroopers.length,
        zombieCount: zombies.length,
        gateVals: gates.map(function (g) { return { op: g.op, val: g.val, x: g.x, z: g.z, moving: g.moving }; }),
        zombieBaseHp: getZombieBaseHp(),
        adaptivePressure: getAdaptivePressure(),
        midScreenZombies: zombies.filter(function (z) { return z.z > -25; }).length,
        zombieZs: zombies.map(function (z) { return Math.round(z.z * 10) / 10; }),
        spikeCount: spikes.length,
        spikes: spikes.map(function (sp) { return { x: sp.x, z: sp.z, width: sp.width }; }),
        crateCount: crates.length,
        bulletCount: bullets.length,
        bulletMinZ: bullets.reduce(function (m, b) { return Math.min(m, b.z); }, 99),
        choiceStats: { choiceCount: choiceCount, mulChoiceCount: mulChoiceCount, gateChoiceCount: gateChoiceCount },
        weaponId: state.weaponId,
        weaponTier: state.weaponTier,
        weaponName: spec.name,
        routes: Object.assign({}, state.routes),
        kills: state.kills,
        totalCasualties: state.totalCasualties,
        boss: boss ? {
          name: boss.stage.bossName,
          skillType: boss.skillType,
          hp: boss.hp,
          maxHp: boss.maxHp,
          phase: boss.phase,
          shieldHp: boss.shieldHp,
          hazards: bossCtrl.getHazards().map(function (h) { return h.type; }),
        } : null,
      };
    },
    startRun: startEndlessRun,
    setBiome: function (idx) {
      state.biomeIdx = Math.max(0, Math.min(BIOMES.length - 1, idx));
      state.biome = BIOMES[state.biomeIdx];
      applyBiomeTheme(state.biome);
      refreshZoneHud();
    },
    advanceSurvivalTime: function (sec) {
      state.survivalTime += sec;
      state.hordeLevel = 1 + Math.floor(state.survivalTime / HORDE_UPGRADE_INTERVAL);
      refreshZoneHud();
    },
    setSquadCount: function (n) {
      state.squadCount = n;
      state.maxSquad = Math.max(state.maxSquad, n);
      syncVisualSquad();
    },
    setPlayerX: function (x) { state.playerX = x; state.targetX = x; },
    evolveWeapon: evolveWeapon,
    applySquadRoute: applySquadRoute,
    spawnTestGate: function (x, z, val) { return spawnGate(x, z, "add", val, false); },
    spawnGateOp: function (x, z, op, val, moving) { return spawnGate(x, z, op, val, moving); },
    spawnSpike: function (x, z, w) { return spawnSpikeStrip(x, z, w); },
    clearRoad: function () {
      for (let i = 0; i < gates.length; i++) entitiesGroup.remove(gates[i].group);
      for (let i = 0; i < crates.length; i++) entitiesGroup.remove(crates[i].group);
      for (let i = 0; i < spikes.length; i++) entitiesGroup.remove(spikes[i].group);
      gates = []; crates = []; spikes = [];
    },
    setChoiceTimer: function (v) { state.choiceTimer = v; state.eventTimer = v; state.spikeTimer = v; },
    getFormulas: function () { return { baseHp: getZombieBaseHp(), rate: getSwarmRate(), pack: getSwarmPackSize(), pressure: getAdaptivePressure(), maxZombies: MAX_ACTIVE_ZOMBIES }; },
    spawnBranchingRow: spawnBranchingRow,
    spawnSwarm: function (count) { spawnDenseSwarmPack(-22, count || 28); },
    spawnBarrelAt: function (x, z) { spawnBarrel(x, z); },
    enterBoss: enterBossPhase,
    triggerBossSkill: function () { bossCtrl.triggerSkillNow(); },
    spawnFirewall: function () { bossCtrl.spawnFirewallNow(); },
    spawnPoison: function () { bossCtrl.spawnPoisonNow(); },
    testPartialOverlapHazard: function (hazardMinX, hazardMaxX) {
      state.squadShield = 0; // test direct trooper casualties
      const before = state.squadCount;
      const loss = applyFormationHazard(function (tx) {
        return tx >= hazardMinX && tx <= hazardMaxX;
      }, 0.5, "擦边命中");
      return {
        playerX: state.playerX,
        centerInside: state.playerX >= hazardMinX && state.playerX <= hazardMaxX,
        before: before,
        after: state.squadCount,
        casualties: loss,
      };
    },
    stepMs: function (ms) {
      const steps = Math.max(1, Math.ceil(ms / 16.6));
      for (let i = 0; i < steps; i++) step(0.0166);
      renderer.render(scene, camera);
    },
    showTitle: showTitleScreen,
  };

  showTitleScreen();
  requestAnimationFrame(loop);
})();
