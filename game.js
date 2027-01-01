// 《尸潮倍增：破晓防线》 — Three.js 3D Vertical Apocalyptic Cartoon Runner-Shooter
(function () {
  "use strict";

  const ASSETS = {
    hero: "assets/hero.png",
    walker: "assets/zombie_walker.png",
    brute: "assets/zombie_brute.png",
    boss: "assets/boss_titan.png",
    shotgun: "assets/weapon_shotgun.png",
    gatling: "assets/weapon_gatling.png",
    laser: "assets/weapon_laser.png",
    crown: "assets/gear_crown.png",
  };

  const WEAPONS = {
    1: { id: 1, name: "突击步枪", icon: ASSETS.hero, rate: 5.8, dmg: 12, pellets: 1, spread: 0.03, speed: 44, color: 0xfff200, size: 0.16 },
    2: { id: 2, name: "狂暴霰弹", icon: ASSETS.shotgun, rate: 2.6, dmg: 11, pellets: 5, spread: 0.34, speed: 40, color: 0xff9b21, size: 0.17 },
    3: { id: 3, name: "火神加特林", icon: ASSETS.gatling, rate: 12.5, dmg: 9.5, pellets: 2, spread: 0.11, speed: 50, color: 0x5ce8ff, size: 0.14 },
    4: { id: 4, name: "离子光束", icon: ASSETS.laser, rate: 15.0, dmg: 18, pellets: 1, spread: 0.0, speed: 99, color: 0xffe44d, size: 0.28 },
  };

  const STAGES = [
    { id: 1, name: "破晓高速", bossHp: 4600, hordeCount: 99, crateScale: 1.0, zombieScale: 1.0, bounty: 500, climaxTime: 34 },
    { id: 2, name: "焦土高架", bossHp: 7200, hordeCount: 120, crateScale: 1.35, zombieScale: 1.28, bounty: 850, climaxTime: 36 },
    { id: 3, name: "末日终章", bossHp: 10500, hordeCount: 150, crateScale: 1.75, zombieScale: 1.55, bounty: 1400, climaxTime: 38 },
  ];

  // DOM references
  const canvas = document.getElementById("game-canvas");
  const shellEl = document.getElementById("game-shell");
  const calloutLayer = document.getElementById("callout-layer");
  const hudEl = document.getElementById("hud");
  const hudStage = document.getElementById("hud-stage");
  const hudWeaponIcon = document.getElementById("hud-weapon-icon");
  const hudWeaponName = document.getElementById("hud-weapon-name");
  const hudGold = document.getElementById("hud-gold");
  const btnMute = document.getElementById("btn-mute");
  const bossBarWrap = document.getElementById("boss-bar-wrap");
  const bossHpText = document.getElementById("boss-hp-text");
  const bossBarFill = document.getElementById("boss-bar-fill");
  const crownBadge = document.getElementById("crown-badge");
  const progressFill = document.getElementById("stage-progress-fill");
  const warningBanner = document.getElementById("warning-banner");
  const titleOverlay = document.getElementById("title-overlay");
  const victoryOverlay = document.getElementById("victory-overlay");
  const defeatOverlay = document.getElementById("defeat-overlay");
  const btnStart = document.getElementById("btn-start");
  const btnClaim = document.getElementById("btn-claim");
  const btnNext = document.getElementById("btn-next");
  const btnRetry = document.getElementById("btn-retry");

  // Three.js core
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xe8b87d, 0.0165);

  const camera = new THREE.PerspectiveCamera(48, 390 / 844, 0.1, 160);
  camera.position.set(0, 10.4, 13.6);
  camera.lookAt(0, 0.7, -9.5);

  function resize() {
    const rect = shellEl.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width));
    const h = Math.max(1, Math.floor(rect.height));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);

  // Sky gradient background texture
  function createSkyTexture() {
    const c = document.createElement("canvas");
    c.width = 16;
    c.height = 256;
    const g = c.getContext("2d");
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, "#7AA0C9");
    grad.addColorStop(0.18, "#D4AE84");
    grad.addColorStop(0.34, "#E8B87D");
    grad.addColorStop(0.8, "#E8B87D");
    grad.addColorStop(1.0, "#C9935B");
    g.fillStyle = grad;
    g.fillRect(0, 0, 16, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }
  scene.background = createSkyTexture();

  // Lighting (60-30-10 Apocalyptic Cartoon Sunset)
  const hemiLight = new THREE.HemisphereLight(0xa3c4f3, 0x6e5d4f, 0.92);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight(0xfff4e0, 1.18);
  dirLight.position.set(12, 22, 14);
  scene.add(dirLight);
  const rimLight = new THREE.DirectionalLight(0xffd27d, 0.85);
  rimLight.position.set(-8, 10, -14);
  scene.add(rimLight);
  const frontFillLight = new THREE.DirectionalLight(0xcceeff, 0.65);
  frontFillLight.position.set(4, 7, 14);
  scene.add(frontFillLight);

  // Shared procedural textures
  function createBlobShadowTexture() {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const g = c.getContext("2d");
    const rad = g.createRadialGradient(64, 64, 6, 64, 64, 58);
    rad.addColorStop(0, "rgba(38, 24, 14, 0.62)");
    rad.addColorStop(0.6, "rgba(38, 24, 14, 0.34)");
    rad.addColorStop(1, "rgba(38, 24, 14, 0.0)");
    g.fillStyle = rad;
    g.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }
  const blobShadowTex = createBlobShadowTexture();
  const blobShadowGeo = new THREE.PlaneGeometry(1, 1);
  blobShadowGeo.rotateX(-Math.PI / 2);

  function makeBlobShadow(sx, sz) {
    const mat = new THREE.MeshBasicMaterial({
      map: blobShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.9,
    });
    const m = new THREE.Mesh(blobShadowGeo, mat);
    m.scale.set(sx, 1, sz || sx);
    m.position.y = 0.03;
    return m;
  }

  function createRoadTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const g = c.getContext("2d");

    // Warm matte asphalt base #5D5A55
    g.fillStyle = "#5D5A55";
    g.fillRect(0, 0, 512, 512);

    // Subtle grit & asphalt speckle
    for (let i = 0; i < 4200; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const v = Math.random() > 0.5 ? "rgba(255,235,205,0.045)" : "rgba(25,20,16,0.065)";
      g.fillStyle = v;
      g.fillRect(x, y, 2 + Math.random() * 3, 2 + Math.random() * 3);
    }

    // Subtle tire wear lanes
    g.fillStyle = "rgba(38, 34, 30, 0.18)";
    g.fillRect(88, 0, 62, 512);
    g.fillRect(168, 0, 44, 512);
    g.fillRect(300, 0, 44, 512);
    g.fillRect(362, 0, 62, 512);

    // Sand drifts along road edges
    const leftSand = g.createLinearGradient(0, 0, 48, 0);
    leftSand.addColorStop(0, "rgba(205, 158, 108, 0.65)");
    leftSand.addColorStop(1, "rgba(205, 158, 108, 0)");
    g.fillStyle = leftSand;
    g.fillRect(0, 0, 48, 512);

    const rightSand = g.createLinearGradient(512, 0, 464, 0);
    rightSand.addColorStop(0, "rgba(205, 158, 108, 0.65)");
    rightSand.addColorStop(1, "rgba(205, 158, 108, 0)");
    g.fillStyle = rightSand;
    g.fillRect(464, 0, 48, 512);

    // Faded white shoulder lines
    g.fillStyle = "rgba(244, 240, 230, 0.82)";
    g.fillRect(26, 0, 10, 512);
    g.fillRect(476, 0, 10, 512);

    // Faded yellow #F5B700 dashed center divider
    g.fillStyle = "#F5B700";
    for (let y = 16; y < 512; y += 128) {
      g.fillRect(249, y, 14, 72);
    }

    // Subtle cracks
    g.strokeStyle = "rgba(35, 31, 28, 0.35)";
    g.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      let sx = 60 + Math.random() * 392;
      let sy = Math.random() * 512;
      g.beginPath();
      g.moveTo(sx, sy);
      for (let k = 0; k < 4; k++) {
        sx += (Math.random() - 0.5) * 34;
        sy += 12 + Math.random() * 20;
        g.lineTo(sx, sy);
      }
      g.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 18);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createDesertTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = "#C69563";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1800; i++) {
      g.fillStyle = Math.random() > 0.5 ? "rgba(255,228,185,0.08)" : "rgba(110,68,36,0.08)";
      g.fillRect(Math.random() * 256, Math.random() * 256, 3 + Math.random() * 4, 2 + Math.random() * 3);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(10, 14);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createWoodCrateSideTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = "#8B5A2B";
    g.fillRect(0, 0, 256, 256);
    // Planks
    for (let y = 0; y < 256; y += 52) {
      g.fillStyle = y % 104 === 0 ? "#7E5024" : "#966332";
      g.fillRect(0, y, 256, 48);
      g.fillStyle = "#4A2C12";
      g.fillRect(0, y + 48, 256, 4);
    }
    // Diagonal brace
    g.strokeStyle = "#6E421B";
    g.lineWidth = 18;
    g.beginPath();
    g.moveTo(22, 22);
    g.lineTo(234, 234);
    g.stroke();

    // Gold metal bevel frame #FFD700
    g.strokeStyle = "#FFD700";
    g.lineWidth = 20;
    g.strokeRect(10, 10, 236, 236);
    g.strokeStyle = "#9C6500";
    g.lineWidth = 4;
    g.strokeRect(20, 20, 216, 216);

    // Corner rivets
    g.fillStyle = "#FFF4B0";
    for (const [rx, ry] of [[24, 24], [232, 24], [24, 232], [232, 232]]) {
      g.beginPath();
      g.arc(rx, ry, 6, 0, Math.PI * 2);
      g.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  const roadTex = createRoadTexture();
  const desertTex = createDesertTexture();
  const woodCrateTex = createWoodCrateSideTexture();

  // Highway & Wasteland ground
  const roadMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(9.6, 190),
    new THREE.MeshLambertMaterial({ map: roadTex })
  );
  roadMesh.rotation.x = -Math.PI / 2;
  roadMesh.position.set(0, 0, -76);
  scene.add(roadMesh);

  const desertMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 220),
    new THREE.MeshLambertMaterial({ map: desertTex })
  );
  desertMesh.rotation.x = -Math.PI / 2;
  desertMesh.position.set(0, -0.05, -86);
  scene.add(desertMesh);

  // Scrolling Guardrails + Abandoned Rusted Cars
  const propsGroup = new THREE.Group();
  scene.add(propsGroup);
  const scrollProps = [];

  const railMat = new THREE.MeshLambertMaterial({ color: 0xb8aea2 });
  const postMat = new THREE.MeshLambertMaterial({ color: 0x5c534c });
  const hazardMat = new THREE.MeshLambertMaterial({ color: 0xe6a100 });
  const rustCarMat = new THREE.MeshLambertMaterial({ color: 0x8c4a32 });
  const milCarMat = new THREE.MeshLambertMaterial({ color: 0x4e6151 });
  const glassMat = new THREE.MeshLambertMaterial({ color: 0x262f38 });
  const wheelMat = new THREE.MeshLambertMaterial({ color: 0x22201e });

  function buildGuardrailPair(zPos) {
    const g = new THREE.Group();
    for (const side of [-1, 1]) {
      const x = side * 5.05;
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 7.6), railMat);
      beam.position.set(x, 0.72, 0);
      g.add(beam);

      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.14, 1.4), hazardMat);
      stripe.position.set(x, 0.72, 0);
      g.add(stripe);

      for (const pz of [-2.8, 2.8]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.95, 0.26), postMat);
        post.position.set(x, 0.47, pz);
        g.add(post);
      }
    }
    g.position.z = zPos;
    propsGroup.add(g);
    scrollProps.push({ obj: g, wrapZ: 16, resetZ: -104 });
  }

  for (let z = 12; z >= -100; z -= 8) {
    buildGuardrailPair(z);
  }

  function buildAbandonedCar(isRust) {
    const car = new THREE.Group();
    const bodyMat = isRust ? rustCarMat : milCarMat;
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.85, 3.8), bodyMat);
    body.position.y = 0.72;
    car.add(body);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.68, 1.95), bodyMat);
    cabin.position.set(0, 1.38, -0.15);
    car.add(cabin);

    const wind = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.46, 2.02), glassMat);
    wind.position.set(0, 1.38, -0.15);
    car.add(wind);

    for (const [wx, wz] of [[-0.96, 1.15], [0.96, 1.15], [-0.96, -1.15], [0.96, -1.15]]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.28, 10), wheelMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(wx, 0.36, wz);
      car.add(w);
    }
    const sh = makeBlobShadow(3.0, 4.8);
    car.add(sh);
    return car;
  }

  for (let i = 0; i < 12; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const car = buildAbandonedCar(i % 3 !== 0);
    car.position.set(side * (7.2 + (i % 3) * 1.1), 0, -i * 10 - 4);
    car.rotation.y = side * (0.28 + (i % 3) * 0.22);
    propsGroup.add(car);
    scrollProps.push({ obj: car, wrapZ: 18, resetZ: -102 });
  }

  // Load 8 Real PNG Sprite Textures + White Hit-Flash Silhouettes
  const loadedTextures = {};
  const whiteTextures = {};
  const aspectRatios = {};
  let assetsLoadedCount = 0;
  const totalAssets = Object.keys(ASSETS).length;

  function makeWhiteSilhouetteTexture(img) {
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const g = c.getContext("2d");
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = "#FFFFFF";
    g.fillRect(0, 0, c.width, c.height);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  const texLoader = new THREE.TextureLoader();
  Object.entries(ASSETS).forEach(([key, url]) => {
    texLoader.load(url, (tex) => {
      tex.encoding = THREE.sRGBEncoding;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      loadedTextures[key] = tex;
      if (tex.image) {
        aspectRatios[key] = tex.image.width / Math.max(1, tex.image.height);
        whiteTextures[key] = makeWhiteSilhouetteTexture(tex.image);
      } else {
        aspectRatios[key] = 1;
      }
      assetsLoadedCount++;
      onTextureReady(key);
    });
  });

  function createBillboardSprite(key, height) {
    const aspect = aspectRatios[key] || 0.85;
    const mat = new THREE.SpriteMaterial({
      map: loadedTextures[key] || null,
      transparent: true,
      alphaTest: 0.04,
      depthWrite: false,
    });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(height * aspect, height, 1);
    sp.center.set(0.5, 0.04); // anchor near feet!
    return sp;
  }

  // Squad container & visual formation

  // =========================================================
  // TRUE 3D SKELETAL ANIMATED .GLB CHARACTER MODEL MANAGER
  // =========================================================
  const MODEL_URLS = {
    soldier: "models/soldier.glb",
    zombie: "models/zombie.glb",
    brute: "models/brute.glb",
    boss: "models/boss.glb",
  };
  const SOLDIER_WEAPON_NODES = [
    "AK", "GrenadeLauncher", "Knife_1", "Knife_2", "Pistol",
    "Revolver", "Revolver_Small", "RocketLauncher", "ShortCannon",
    "Shotgun", "Shovel", "SMG", "Sniper", "Sniper_2",
  ];
  const TIER_WEAPON_NODE = {
    1: "AK",
    2: "Shotgun",
    3: "ShortCannon",
    4: "RocketLauncher",
  };

  const glbLoader = new THREE.GLTFLoader();
  const glbTemplates = {};
  let modelsLoadedCount = 0;
  const totalModels = Object.keys(MODEL_URLS).length;

  // Reusable zombie 3D rig pools (zero GC spikes during 99-zombie horde)
  const zombiePool = { walker: [], brute: [] };
  const MAX_POOL = { walker: 36, brute: 12 };

  function makeHazardStripeTexture() {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const g = c.getContext("2d");
    g.fillStyle = "#FFC800";
    g.fillRect(0, 0, 64, 64);
    g.fillStyle = "#1B1E23";
    for (let i = -64; i < 128; i += 20) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i + 10, 0);
      g.lineTo(i - 54, 64);
      g.lineTo(i - 64, 64);
      g.closePath();
      g.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }
  const hazardTex = makeHazardStripeTexture();

  function pickClip(clips, preferredNames) {
    if (!clips || !clips.length) return null;
    for (const name of preferredNames) {
      const exact = clips.find((c) => c.name === name);
      if (exact) return exact;
      const ci = clips.find((c) => c.name.toLowerCase() === name.toLowerCase());
      if (ci) return ci;
    }
    return clips[0];
  }

  function normalizeModelTemplate(gltf, targetHeight) {
    const root = gltf.scene;
    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    box.getSize(size);
    const rawH = Math.max(0.01, size.y);
    const scaleFactor = targetHeight / rawH;
    const yOffset = -box.min.y * scaleFactor;
    return {
      scene: root,
      animations: gltf.animations || [],
      scaleFactor,
      yOffset,
    };
  }

  Object.entries(MODEL_URLS).forEach(([key, url]) => {
    const targetH = key === "boss" ? 5.0 : key === "brute" ? 2.25 : key === "soldier" ? 1.68 : 1.62;
    glbLoader.load(
      url,
      (gltf) => {
        glbTemplates[key] = normalizeModelTemplate(gltf, targetH);
        modelsLoadedCount++;
        if (key === "soldier") {
          rebuildSquadModels();
        }
      },
      undefined,
      (err) => {
        console.error("Failed to load GLB:", key, url, err);
      }
    );
  });

  function applySoldierWeaponTier(model, tier) {
    const activeNode = TIER_WEAPON_NODE[tier] || "AK";
    model.traverse((child) => {
      if (SOLDIER_WEAPON_NODES.includes(child.name)) {
        child.visible = child.name === activeNode;
        if (child.visible && child.isMesh && child.material) {
          if (tier === 3) {
            child.material = child.material.clone();
            child.material.color.setHex(0xffaa22);
            child.material.emissive.setHex(0x441a00);
            child.material.emissiveIntensity = 0.5;
          } else if (tier === 4) {
            child.material = child.material.clone();
            child.material.color.setHex(0x38f3ff);
            child.material.emissive.setHex(0x00a8ff);
            child.material.emissiveIntensity = 0.85;
          }
        }
      }
    });
  }

  function createSoldierRig(phaseIdx) {
    const tpl = glbTemplates.soldier;
    if (!tpl) return null;
    const model = THREE.SkeletonUtils.clone(tpl.scene);
    model.scale.setScalar(tpl.scaleFactor);
    model.position.y = tpl.yOffset;
    // Face strictly away from camera (-Z, aiming straight up the highway!)
    model.rotation.y = Math.PI;

    model.traverse((child) => {
      if (child.isMesh) {
        child.frustumCulled = false;
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        const clonedMats = mats.map((m) => {
          if (!m) return m;
          const nm = m.clone();
          const mn = (nm.name || "").toLowerCase();
          if (mn.includes("character_main")) {
            nm.color.setHex(0x1452cc); // Crisp royal-blue tactical armor
            nm.roughness = 0.46;
            nm.metalness = 0.34;
          } else if (mn.includes("pants")) {
            nm.color.setHex(0x182b49);
            nm.roughness = 0.65;
          } else if (mn === "red") {
            nm.color.setHex(0x00f0ff); // Glowing cyan visor / accents
            nm.emissive.setHex(0x00c8ff);
            nm.emissiveIntensity = 0.9;
          } else if (mn.includes("darkgrey")) {
            nm.color.setHex(0x28364a);
          }
          return nm;
        });
        child.material = Array.isArray(child.material) ? clonedMats : clonedMats[0];
      }
    });

    applySoldierWeaponTier(model, weaponTier);

    const mixer = new THREE.AnimationMixer(model);
    const clip = pickClip(tpl.animations, ["Run_Shoot", "Run_Gun", "Run", "Idle_Shoot"]);
    let action = null;
    if (clip) {
      action = mixer.clipAction(clip);
      action.timeScale = 1.25;
      action.play();
      action.time = ((phaseIdx * 0.27) % 1) * clip.duration;
      mixer.update(0);
    }
    return { model, mixer, action };
  }

  function createZombieRig(type) {
    const isBrute = type === "brute";
    const tpl = glbTemplates[isBrute ? "brute" : "zombie"];
    if (!tpl) return null;

    const model = THREE.SkeletonUtils.clone(tpl.scene);
    model.scale.setScalar(tpl.scaleFactor);
    model.position.y = tpl.yOffset;
    // Face straight toward the camera (+Z, charging down the highway!)
    model.rotation.y = 0;

    const materials = [];
    const origEmissives = [];
    const origIntensities = [];

    model.traverse((child) => {
      if (isBrute && child.name === "Orc_Weapon") {
        child.visible = false;
      }
      if (child.isMesh) {
        child.frustumCulled = false;
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        const cloned = mats.map((m) => {
          if (!m) return m;
          const nm = m.clone();
          if (isBrute) {
            nm.color.multiply(new THREE.Color(0.88, 1.12, 0.72));
            nm.emissive.setHex(0x132b0a);
            nm.emissiveIntensity = 0.35;
          } else {
            nm.emissive.setHex(0x102808);
            nm.emissiveIntensity = 0.3;
          }
          materials.push(nm);
          origEmissives.push(nm.emissive.getHex());
          origIntensities.push(nm.emissiveIntensity);
          return nm;
        });
        child.material = Array.isArray(child.material) ? cloned : cloned[0];
      }
    });

    // Add chunky yellow-black hazard shoulder armor pads for Zombie Brute
    const wrapper = new THREE.Group();
    wrapper.add(model);
    if (isBrute) {
      const padMat = new THREE.MeshStandardMaterial({
        map: hazardTex,
        roughness: 0.4,
        metalness: 0.35,
      });
      const padGeo = new THREE.BoxGeometry(0.46, 0.36, 0.52);
      const padL = new THREE.Mesh(padGeo, padMat);
      padL.position.set(-0.68, 1.56, 0.04);
      padL.rotation.z = 0.28;
      const padR = new THREE.Mesh(padGeo, padMat);
      padR.position.set(0.68, 1.56, 0.04);
      padR.rotation.z = -0.28;
      wrapper.add(padL, padR);
      materials.push(padMat);
      origEmissives.push(0x000000);
      origIntensities.push(0);
    }

    const mixer = new THREE.AnimationMixer(model);
    const clip = pickClip(tpl.animations, ["Run", "run", "Walk", "walk"]);
    let action = null;
    if (clip) {
      action = mixer.clipAction(clip);
      action.timeScale = isBrute ? 0.92 + Math.random() * 0.2 : 1.15 + Math.random() * 0.35;
      action.play();
      action.time = Math.random() * clip.duration;
      mixer.update(0);
    }

    return { wrapper, model, mixer, action, materials, origEmissives, origIntensities };
  }

  function acquireZombieRig(type) {
    const pool = zombiePool[type];
    if (pool && pool.length > 0) {
      const rig = pool.pop();
      // Randomize phase on reuse so no two zombies move in lockstep
      if (rig.action) {
        const dur = rig.action.getClip().duration || 1;
        rig.action.time = Math.random() * dur;
        rig.mixer.update(0);
      }
      resetRigFlash(rig);
      return rig;
    }
    return createZombieRig(type);
  }

  function releaseZombieRig(type, rig) {
    if (!rig) return;
    resetRigFlash(rig);
    const pool = zombiePool[type];
    if (pool && pool.length < (MAX_POOL[type] || 20)) {
      pool.push(rig);
    }
  }

  function setRigHitFlash(rig) {
    if (!rig || !rig.materials) return;
    for (let i = 0; i < rig.materials.length; i++) {
      const m = rig.materials[i];
      if (m && m.emissive) {
        m.emissive.setHex(0xffffff);
        m.emissiveIntensity = 0.92;
      }
    }
  }

  function resetRigFlash(rig) {
    if (!rig || !rig.materials) return;
    for (let i = 0; i < rig.materials.length; i++) {
      const m = rig.materials[i];
      if (m && m.emissive) {
        m.emissive.setHex(rig.origEmissives[i]);
        m.emissiveIntensity = rig.origIntensities[i];
      }
    }
  }

  function createBossRig() {
    const tpl = glbTemplates.boss;
    if (!tpl) return null;
    const model = THREE.SkeletonUtils.clone(tpl.scene);
    model.scale.setScalar(tpl.scaleFactor);
    model.position.y = tpl.yOffset;
    // Face straight toward the camera (+Z)!
    model.rotation.y = 0;

    const materials = [];
    const origEmissives = [];
    const origIntensities = [];

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xffb800,
      metalness: 0.72,
      roughness: 0.22,
      emissive: 0x6a2e00,
      emissiveIntensity: 0.65,
    });
    materials.push(goldMat);
    origEmissives.push(0x6a2e00);
    origIntensities.push(0.65);

    model.traverse((child) => {
      if (child.name === "Trident") {
        child.visible = false;
      }
      if (child.isMesh) {
        child.frustumCulled = false;
        child.material = goldMat;
      }
    });

    // Attach glowing golden 3D crystal spikes on shoulders & upper back
    const wrapper = new THREE.Group();
    wrapper.add(model);

    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0xfff078,
      metalness: 0.35,
      roughness: 0.15,
      emissive: 0xffa600,
      emissiveIntensity: 1.0,
    });
    materials.push(crystalMat);
    origEmissives.push(0xffa600);
    origIntensities.push(1.0);

    const spikeConfigs = [
      { x: -1.35, y: 3.65, z: -0.15, rx: -0.25, rz: 0.55, s: 1.05 },
      { x: 1.35, y: 3.65, z: -0.15, rx: -0.25, rz: -0.55, s: 1.05 },
      { x: -0.95, y: 4.15, z: -0.45, rx: -0.4, rz: 0.32, s: 0.9 },
      { x: 0.95, y: 4.15, z: -0.45, rx: -0.4, rz: -0.32, s: 0.9 },
      { x: 0.0, y: 4.45, z: -0.55, rx: -0.35, rz: 0.0, s: 1.15 },
    ];
    const crystalGeo = new THREE.ConeGeometry(0.28, 1.35, 5);
    spikeConfigs.forEach((sc) => {
      const spike = new THREE.Mesh(crystalGeo, crystalMat);
      spike.position.set(sc.x, sc.y, sc.z);
      spike.rotation.set(sc.rx, 0, sc.rz);
      spike.scale.setScalar(sc.s);
      wrapper.add(spike);
    });

    const mixer = new THREE.AnimationMixer(model);
    const clip = pickClip(tpl.animations, ["Run", "Punch", "Idle"]);
    let action = null;
    if (clip) {
      action = mixer.clipAction(clip);
      action.timeScale = 0.72;
      action.play();
      mixer.update(0);
    }

    return { wrapper, model, mixer, action, materials, origEmissives, origIntensities };
  }

    const squadGroup = new THREE.Group();
  squadGroup.position.set(0, 0, 1.8);
  scene.add(squadGroup);

  const squadSoldiers = [];
  const MAX_RENDERED_SOLDIERS = 18;

  // Floating squad count badge sprite
  const squadBadgeCanvas = document.createElement("canvas");
  squadBadgeCanvas.width = 256;
  squadBadgeCanvas.height = 96;
  const squadBadgeTex = new THREE.CanvasTexture(squadBadgeCanvas);
  squadBadgeTex.encoding = THREE.sRGBEncoding;
  const squadBadgeSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: squadBadgeTex, transparent: true, depthTest: false })
  );
  squadBadgeSprite.scale.set(2.2, 0.82, 1);
  squadBadgeSprite.position.set(0, 2.55, 0.2);
  squadBadgeSprite.renderOrder = 25;
  squadGroup.add(squadBadgeSprite);

  // Thunder Crown aura & floating crown sprite on squad
  const crownAuraRing = new THREE.Mesh(
    new THREE.RingGeometry(1.15, 1.55, 32),
    new THREE.MeshBasicMaterial({ color: 0xffe44d, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false })
  );
  crownAuraRing.rotation.x = -Math.PI / 2;
  crownAuraRing.position.y = 0.08;
  crownAuraRing.visible = false;
  squadGroup.add(crownAuraRing);

  const squadCrownSprite = createBillboardSprite("crown", 0.95);
  squadCrownSprite.position.set(0, 2.95, 0);
  squadCrownSprite.visible = false;
  squadGroup.add(squadCrownSprite);

  function updateSquadBadge(count) {
    const g = squadBadgeCanvas.getContext("2d");
    g.clearRect(0, 0, 256, 96);
    // Pill background
    g.fillStyle = "rgba(18, 28, 46, 0.86)";
    g.strokeStyle = "#5CE8FF";
    g.lineWidth = 6;
    roundRect(g, 36, 14, 184, 68, 34);
    g.fill();
    g.stroke();

    g.font = "900 44px 'PingFang SC', 'Microsoft YaHei', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#FFFFFF";
    g.fillText("×" + count, 128, 50);
    squadBadgeTex.needsUpdate = true;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // Hex/spiral offsets for tight squad formation
  const formationOffsets = [{ x: 0, z: 0 }];
  for (let ring = 1; ring <= 4; ring++) {
    const count = ring * 6;
    const rad = ring * 0.56;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + ring * 0.3;
      formationOffsets.push({
        x: Math.cos(ang) * rad * 1.05,
        z: Math.sin(ang) * rad * 0.72,
      });
    }
  }

  function syncSquadVisuals(count) {
    const target = Math.min(MAX_RENDERED_SOLDIERS, Math.max(0, count));
    while (squadSoldiers.length < target) {
      const idx = squadSoldiers.length;
      const off = formationOffsets[idx] || { x: (Math.random() - 0.5) * 2.2, z: (Math.random() - 0.5) * 1.5 };
      const holder = new THREE.Group();
      holder.position.set(off.x, 0, off.z);
      const sh = makeBlobShadow(1.05, 0.85);
      holder.add(sh);
      const rig = createSoldierRig(idx);
      if (rig) holder.add(rig.model);
      squadGroup.add(holder);
      squadSoldiers.push({ holder, rig, baseX: off.x, baseZ: off.z, phase: idx * 0.85 });
    }
    while (squadSoldiers.length > target) {
      const rem = squadSoldiers.pop();
      squadGroup.remove(rem.holder);
    }
    updateSquadBadge(count);
  }

  function rebuildSquadModels() {
    squadSoldiers.forEach((s, idx) => {
      if (!s.rig) {
        const rig = createSoldierRig(idx);
        if (rig) {
          s.rig = rig;
          s.holder.add(rig.model);
        }
      }
    });
  }

  function updateSquadWeapons() {
    squadSoldiers.forEach((s) => {
      if (s.rig && s.rig.model) {
        applySoldierWeaponTier(s.rig.model, weaponTier);
      }
    });
  }

  function onTextureReady(key) {
    if (key === "crown") {
      const asp = aspectRatios.crown || 1.08;
      squadCrownSprite.material.map = loadedTextures.crown;
      squadCrownSprite.material.needsUpdate = true;
      squadCrownSprite.scale.set(0.95 * asp, 0.95, 1);
    }
  }

  // Ion Laser Beam Mesh (Weapon Tier 4)
  const laserGroup = new THREE.Group();
  const laserCoreGeo = new THREE.CylinderGeometry(0.14, 0.14, 1, 8);
  laserCoreGeo.rotateX(Math.PI / 2);
  const laserCore = new THREE.Mesh(
    laserCoreGeo,
    new THREE.MeshBasicMaterial({ color: 0xfff8b0, transparent: true, opacity: 0.95 })
  );
  const laserOuterGeo = new THREE.CylinderGeometry(0.38, 0.38, 1, 10);
  laserOuterGeo.rotateX(Math.PI / 2);
  const laserOuter = new THREE.Mesh(
    laserOuterGeo,
    new THREE.MeshBasicMaterial({ color: 0xffc800, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  const laserCyanGeo = new THREE.CylinderGeometry(0.24, 0.24, 1, 8);
  laserCyanGeo.rotateX(Math.PI / 2);
  const laserCyan = new THREE.Mesh(
    laserCyanGeo,
    new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  laserGroup.add(laserOuter, laserCyan, laserCore);
  laserGroup.visible = false;
  scene.add(laserGroup);

  // Chain Lightning pool (Thunder Crown)
  const lightningLines = [];

  // Dynamic entity pools
  const entitiesGroup = new THREE.Group();
  scene.add(entitiesGroup);

  let bullets = [];
  let crates = [];
  let gates = [];
  let zombies = [];
  let particles = [];
  let boss = null;
  let hordeCounterSprite = null;
  let hordeCounterCanvas = null;
  let hordeCounterTex = null;
  let hordeRemaining = 0;

  // Game State
  let gameState = "title"; // title | playing | victory | defeat
  let currentStageIdx = 0;
  let stageTime = 0;
  let totalGold = 0;
  let runGold = 0;
  let kills = 0;
  let squadCount = 3;
  let maxSquad = 3;
  let weaponTier = 1;
  let fireRateBonus = 1.0;
  let extraSpread = 0;
  let hasCrown = false;
  let crownTimer = 0;
  let shootTimer = 0;
  let recoilAmt = 0;
  let screenShake = 0;
  let slowMoTimer = 0;
  let climaxTriggered = false;
  let warningTimer = 0;
  let gatesFlipped = 0;
  let cratesBroken = 0;

  // Player X control
  let playerX = 0;
  let targetX = 0;
  const LANE_LIMIT = 3.7;
  let dragging = false;
  let dragStartClientX = 0;
  let dragStartTargetX = 0;
  const keys = { left: false, right: false };

  // Input handlers
  function onPointerDown(e) {
    if (gameState !== "playing") return;
    SoundFX.unlock();
    dragging = true;
    dragStartClientX = e.clientX;
    dragStartTargetX = targetX;
  }
  function onPointerMove(e) {
    if (!dragging || gameState !== "playing") return;
    const rect = shellEl.getBoundingClientRect();
    const dx = (e.clientX - dragStartClientX) / Math.max(1, rect.width);
    targetX = THREE.MathUtils.clamp(dragStartTargetX + dx * 9.8, -LANE_LIMIT, LANE_LIMIT);
  }
  function onPointerUp() {
    dragging = false;
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);

  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = true;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = true;
  });
  window.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = false;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = false;
  });

  btnMute.addEventListener("click", () => {
    const m = SoundFX.toggleMute();
    btnMute.textContent = m ? "🔇" : "🔊";
  });

  btnStart.addEventListener("click", () => {
    SoundFX.unlock();
    startStage(currentStageIdx);
  });

  btnClaim.addEventListener("click", () => {
    SoundFX.unlock();
    const st = STAGES[currentStageIdx];
    if (!btnClaim.dataset.claimed) {
      totalGold += st.bounty;
      hudGold.textContent = String(totalGold + runGold);
      btnClaim.dataset.claimed = "1";
      btnClaim.textContent = "已领取 +" + st.bounty;
      SoundFX.playGateFlip();
    }
  });

  btnNext.addEventListener("click", () => {
    SoundFX.unlock();
    currentStageIdx = (currentStageIdx + 1) % STAGES.length;
    startStage(currentStageIdx);
  });

  btnRetry.addEventListener("click", () => {
    SoundFX.unlock();
    startStage(currentStageIdx);
  });

  // World -> Screen projection for crisp floating callouts
  function spawnCallout(text, worldPos, styleClass = "") {
    const v = worldPos.clone().project(camera);
    const rect = shellEl.getBoundingClientRect();
    const sx = THREE.MathUtils.clamp((v.x * 0.5 + 0.5) * rect.width, 64, rect.width - 64);
    const sy = THREE.MathUtils.clamp((-v.y * 0.5 + 0.5) * rect.height, 90, rect.height - 110);
    const el = document.createElement("div");
    el.className = "float-callout " + styleClass;
    el.textContent = text;
    el.style.left = sx + "px";
    el.style.top = sy + "px";
    calloutLayer.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }

  // Particles
  const partGeo = new THREE.BoxGeometry(0.22, 0.22, 0.22);
  function spawnBurst(pos, colorHex, count = 10, spread = 4.2) {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 1 });
      const m = new THREE.Mesh(partGeo, mat);
      m.position.copy(pos);
      m.position.y += 0.5 + Math.random() * 0.6;
      const vx = (Math.random() - 0.5) * spread;
      const vy = 2.5 + Math.random() * 4.5;
      const vz = (Math.random() - 0.5) * spread;
      entitiesGroup.add(m);
      particles.push({ mesh: m, vx, vy, vz, life: 0.45 + Math.random() * 0.25, maxLife: 0.65 });
    }
  }

  // Bullets
  const bulletGeo = new THREE.SphereGeometry(1, 6, 6);
  function spawnBullet(x, z, vx, dmg, colorHex, size, pierce = false) {
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    const m = new THREE.Mesh(bulletGeo, mat);
    m.scale.set(size, size, size * 2.5);
    m.position.set(x, 1.05, z);
    entitiesGroup.add(m);
    bullets.push({ mesh: m, vx, vz: -48, dmg, pierce, life: 1.6 });
  }

  // Subtractive Reward Crates
  function drawCrateFront(canvasEl, hp, label) {
    const g = canvasEl.getContext("2d");
    g.clearRect(0, 0, 256, 256);
    g.fillStyle = "#8B5A2B";
    g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 52) {
      g.fillStyle = y % 104 === 0 ? "#7E5024" : "#966332";
      g.fillRect(0, y, 256, 48);
      g.fillStyle = "#4A2C12";
      g.fillRect(0, y + 48, 256, 4);
    }
    // Dark inner plate for giant durability number
    g.fillStyle = "rgba(32, 16, 6, 0.72)";
    roundRect(g, 28, 34, 200, 188, 22);
    g.fill();

    // Gold metal bevel frame
    g.strokeStyle = "#FFD700";
    g.lineWidth = 18;
    g.strokeRect(9, 9, 238, 238);

    // Giant durability number
    g.font = "900 94px 'PingFang SC', 'Microsoft YaHei', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineWidth = 12;
    g.strokeStyle = "#2A1100";
    const numStr = String(Math.max(0, Math.ceil(hp)));
    g.strokeText(numStr, 128, 114);
    g.fillStyle = "#FFF4B0";
    g.fillText(numStr, 128, 114);

    // Reward label
    g.font = "900 30px 'PingFang SC', 'Microsoft YaHei', sans-serif";
    g.lineWidth = 6;
    g.strokeText(label, 128, 192);
    g.fillStyle = "#5CE8FF";
    g.fillText(label, 128, 192);
  }

  function spawnCrate(x, z, hp, reward) {
    // reward: { kind: 'weapon', tier: 2|3|4, key: 'shotgun'|'gatling'|'laser', label } or { kind: 'crown', key: 'crown', label }
    const grp = new THREE.Group();
    grp.position.set(x, 0, z);

    const frontCanvas = document.createElement("canvas");
    frontCanvas.width = 256;
    frontCanvas.height = 256;
    drawCrateFront(frontCanvas, hp, reward.label);
    const frontTex = new THREE.CanvasTexture(frontCanvas);
    frontTex.encoding = THREE.sRGBEncoding;

    const sideMat = new THREE.MeshLambertMaterial({ map: woodCrateTex });
    const frontMat = new THREE.MeshBasicMaterial({ map: frontTex });
    const mats = [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat];

    const box = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.0, 2.0), mats);
    box.position.y = 1.05;
    grp.add(box);

    const sh = makeBlobShadow(3.1, 2.5);
    grp.add(sh);

    // Glowing halo ring on top
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.65, 0.95, 24),
      new THREE.MeshBasicMaterial({ color: 0xffd700, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 2.12;
    grp.add(halo);

    // Floating weapon/crown PNG sprite
    const iconSprite = createBillboardSprite(reward.key, 1.55);
    iconSprite.position.set(0, 2.35, 0);
    grp.add(iconSprite);

    entitiesGroup.add(grp);
    crates.push({
      group: grp,
      box,
      frontCanvas,
      frontTex,
      iconSprite,
      halo,
      hp,
      maxHp: hp,
      reward,
      hitFlash: 0,
      dead: false,
      lastShownHp: Math.ceil(hp),
    });
  }

  // Additive Multiplier Gates
  function drawGateCanvas(canvasEl, gate) {
    const g = canvasEl.getContext("2d");
    g.clearRect(0, 0, 320, 220);

    const isPositive = gate.kind === "mul" ? gate.value >= 2 : gate.value > 0;
    const isGold = (gate.kind === "mul" && gate.value >= 2) || (gate.kind === "squad" && gate.value >= 8) || gate.kind === "spread";

    let bgTop, bgBot, borderCol;
    if (!isPositive) {
      bgTop = "rgba(255, 59, 48, 0.78)";
      bgBot = "rgba(180, 18, 14, 0.88)";
      borderCol = "#FF7A73";
    } else if (isGold) {
      bgTop = "rgba(255, 215, 0, 0.82)";
      bgBot = "rgba(205, 130, 0, 0.88)";
      borderCol = "#FFF3A1";
    } else {
      bgTop = "rgba(0, 194, 255, 0.78)";
      bgBot = "rgba(0, 110, 210, 0.88)";
      borderCol = "#8BEBFF";
    }

    const grad = g.createLinearGradient(0, 0, 0, 220);
    grad.addColorStop(0, bgTop);
    grad.addColorStop(1, bgBot);
    g.fillStyle = grad;
    roundRect(g, 10, 10, 300, 200, 22);
    g.fill();

    // Scanline gloss
    g.fillStyle = "rgba(255, 255, 255, 0.14)";
    g.fillRect(18, 22, 284, 34);

    g.strokeStyle = borderCol;
    g.lineWidth = 10;
    roundRect(g, 10, 10, 300, 200, 22);
    g.stroke();

    let bigText = "";
    let subText = "";
    if (gate.kind === "squad") {
      bigText = (gate.value > 0 ? "+" : "") + gate.value;
      subText = "队员";
    } else if (gate.kind === "mul") {
      bigText = "×" + gate.value;
      subText = "倍增";
    } else if (gate.kind === "rate") {
      bigText = "+" + gate.value + "%";
      subText = "射速";
    } else if (gate.kind === "spread") {
      bigText = "+" + gate.value;
      subText = "弹道";
    }

    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "900 92px 'PingFang SC', 'Microsoft YaHei', sans-serif";
    g.lineWidth = 12;
    g.strokeStyle = "rgba(18, 12, 8, 0.9)";
    g.strokeText(bigText, 160, 96);
    g.fillStyle = "#FFFFFF";
    g.fillText(bigText, 160, 96);

    g.font = "900 38px 'PingFang SC', 'Microsoft YaHei', sans-serif";
    g.lineWidth = 8;
    g.strokeText(subText, 160, 168);
    g.fillStyle = "#FFF7CC";
    g.fillText(subText, 160, 168);
  }

  function spawnGate(x, z, config) {
    // config: { kind: 'squad'|'mul'|'rate'|'spread', value, shootable, width }
    const width = config.width || 3.9;
    const grp = new THREE.Group();
    grp.position.set(x, 0, z);

    const c = document.createElement("canvas");
    c.width = 320;
    c.height = 220;
    const gateObj = {
      group: grp,
      canvas: c,
      tex: null,
      panel: null,
      kind: config.kind,
      value: config.value,
      shootable: config.shootable !== false,
      width,
      hitAccum: 0,
      hitFlash: 0,
      triggered: false,
      dead: false,
    };
    drawGateCanvas(c, gateObj);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    gateObj.tex = tex;

    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(width - 0.36, 2.55),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
    );
    panel.position.y = 1.48;
    grp.add(panel);
    gateObj.panel = panel;

    // Metallic frame posts
    const frameMat = new THREE.MeshLambertMaterial({ color: 0x3b424c });
    const capMat = new THREE.MeshLambertMaterial({ color: 0xffd700 });
    for (const side of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.9, 0.28), frameMat);
      post.position.set(side * (width * 0.5 - 0.14), 1.45, 0);
      grp.add(post);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.36), capMat);
      cap.position.set(side * (width * 0.5 - 0.14), 2.95, 0);
      grp.add(cap);
    }
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(width, 0.22, 0.28), frameMat);
    topBar.position.y = 2.88;
    grp.add(topBar);

    entitiesGroup.add(grp);
    gates.push(gateObj);
    return gateObj;
  }

  // Zombies & Brutes
  function spawnZombie(x, z, type = "walker", stageScale = 1.0, isHorde = false) {
    const isBrute = type === "brute";
    const key = isBrute ? "brute" : "walker";
    const hp = (isBrute ? 78 : 22) * stageScale;

    const grp = new THREE.Group();
    grp.position.set(x, 0, z);

    const sh = makeBlobShadow(isBrute ? 1.65 : 1.1, isBrute ? 1.2 : 0.85);
    grp.add(sh);
    const rig = acquireZombieRig(type);
    if (rig) grp.add(rig.wrapper);
    entitiesGroup.add(grp);

    const zObj = {
      group: grp,
      rig,
      key,
      type,
      hp,
      maxHp: hp,
      speed: isBrute ? 3.8 : 4.7 + Math.random() * 0.8,
      radius: isBrute ? 0.82 : 0.55,
      damageSquad: isBrute ? 3 : 1,
      hitFlash: 0,
      phase: Math.random() * Math.PI * 2,
      isHorde,
      dead: false,
    };
    zombies.push(zObj);
    return zObj;
  }

  function updateHordeCounter() {
    if (!hordeCounterSprite || !hordeCounterCanvas) return;
    if (hordeRemaining <= 0) {
      hordeCounterSprite.visible = false;
      return;
    }
    hordeCounterSprite.visible = true;
    const g = hordeCounterCanvas.getContext("2d");
    g.clearRect(0, 0, 256, 128);
    g.fillStyle = "rgba(180, 20, 14, 0.88)";
    g.strokeStyle = "#FFE047";
    g.lineWidth = 8;
    roundRect(g, 24, 14, 208, 100, 28);
    g.fill();
    g.stroke();

    g.font = "900 68px 'PingFang SC', 'Microsoft YaHei', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineWidth = 10;
    g.strokeStyle = "#240800";
    g.strokeText(String(hordeRemaining), 128, 66);
    g.fillStyle = "#FFFFFF";
    g.fillText(String(hordeRemaining), 128, 66);
    hordeCounterTex.needsUpdate = true;
  }

  // Golden Titan Boss (Left Lane Climax)
  function spawnBoss(stageCfg) {
    const grp = new THREE.Group();
    grp.position.set(-2.1, 0, -44);

    const sh = makeBlobShadow(4.4, 3.0);
    grp.add(sh);
    const rig = createBossRig();
    if (rig) grp.add(rig.wrapper);

    // Rotating golden warning ring on ground
    const ringGeo = new THREE.RingGeometry(2.15, 2.55, 36);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffd700,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.08;
    grp.add(ring);

    // Inner dashed notches
    const tickGroup = new THREE.Group();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const tick = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.06, 0.7),
        new THREE.MeshBasicMaterial({ color: 0xff5a00 })
      );
      tick.position.set(Math.cos(a) * 2.35, 0.09, Math.sin(a) * 2.35);
      tick.rotation.y = -a;
      tickGroup.add(tick);
    }
    grp.add(tickGroup);

    entitiesGroup.add(grp);

    boss = {
      group: grp,
      rig,
      ring,
      tickGroup,
      hp: stageCfg.bossHp,
      maxHp: stageCfg.bossHp,
      speed: 2.05,
      hitFlash: 0,
      flashCooldown: 0,
      phase: 0,
      dead: false,
    };

    bossBarWrap.classList.remove("hidden");
    updateBossBar();
  }

  function updateBossBar() {
    if (!boss) return;
    const hp = Math.max(0, Math.ceil(boss.hp));
    bossHpText.textContent = hp + " / " + boss.maxHp;
    bossBarFill.style.width = Math.max(0, (boss.hp / boss.maxHp) * 100) + "%";
  }

  // Stage Timeline Events
  let timelineEvents = [];
  function buildStageTimeline(stageCfg) {
    const cs = stageCfg.crateScale;
    const zs = stageCfg.zombieScale;
    return [
      {
        t: 0.2,
        fn: () => {
          spawnWave(-1.8, -26, 6, "walker", zs);
          spawnCrate(-2.1, -35, Math.round(25 * cs), { kind: "weapon", tier: 2, key: "shotgun", label: "狂暴霰弹" });
          spawnGate(2.1, -35, { kind: "squad", value: -3, shootable: true, width: 3.9 });
        },
      },
      { t: 6.2, fn: () => spawnWave(2.0, -44, 10, "walker", zs) },
      {
        t: 8.8,
        fn: () => {
          spawnGate(-2.1, -48, { kind: "squad", value: 5, shootable: true, width: 3.9 });
          spawnGate(2.1, -48, { kind: "rate", value: 30, shootable: false, width: 3.9 });
        },
      },
      {
        t: 12.2,
        fn: () => {
          spawnWave(-1.8, -44, 8, "walker", zs);
          spawnZombie(1.8, -47, "brute", zs);
          spawnZombie(2.8, -49, "brute", zs);
        },
      },
      {
        t: 14.5,
        fn: () => {
          spawnCrate(2.1, -48, Math.round(60 * cs), { kind: "weapon", tier: 3, key: "gatling", label: "火神加特林" });
          spawnGate(-2.1, -48, { kind: "squad", value: -4, shootable: true, width: 3.9 });
        },
      },
      {
        t: 19.0,
        fn: () => {
          spawnWave(0, -45, 14, "walker", zs);
          spawnZombie(-2.2, -48, "brute", zs);
          spawnZombie(2.2, -48, "brute", zs);
        },
      },
      {
        t: 22.0,
        fn: () => {
          spawnGate(-2.1, -48, { kind: "mul", value: 2, shootable: false, width: 3.9 });
          spawnGate(2.1, -48, { kind: "spread", value: 1, shootable: false, width: 3.9 });
        },
      },
      {
        t: 25.2,
        fn: () => {
          spawnCrate(-2.1, -48, Math.round(140 * cs), { kind: "weapon", tier: 4, key: "laser", label: "离子光束" });
          spawnCrate(2.1, -50, Math.round(160 * cs), { kind: "crown", key: "crown", label: "雷霆王冠" });
        },
      },
      {
        t: 29.8,
        fn: () => {
          spawnWave(-1.8, -46, 12, "walker", zs);
          spawnWave(1.8, -48, 12, "walker", zs);
          spawnZombie(0, -50, "brute", zs);
        },
      },
      {
        t: stageCfg.climaxTime,
        fn: () => triggerDualLaneClimax(stageCfg),
      },
    ];
  }

  function spawnWave(centerX, startZ, count, type, scale) {
    for (let i = 0; i < count; i++) {
      const rx = THREE.MathUtils.clamp(centerX + (Math.random() - 0.5) * 3.1, -3.7, 3.7);
      const rz = startZ - Math.random() * 6.5;
      spawnZombie(rx, rz, type, scale, false);
    }
  }

  function triggerDualLaneClimax(stageCfg) {
    if (climaxTriggered) return;
    climaxTriggered = true;
    warningTimer = 2.6;
    warningBanner.classList.remove("hidden");
    SoundFX.playBossWarning();

    // Left lane: Golden Titan Boss
    spawnBoss(stageCfg);

    // Right lane: Shootable -2 multiplier gate in front + advancing 99 Zombie Horde
    spawnGate(2.1, -30, { kind: "squad", value: -2, shootable: true, width: 3.9 });

    hordeRemaining = stageCfg.hordeCount;
    // Spawn dense visual cluster representing the 99 Horde (plus replenish as killed)
    for (let i = 0; i < 24; i++) {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const hx = 0.65 + col * 0.92 + (Math.random() - 0.5) * 0.3;
      const hz = -39 - row * 1.65 - Math.random() * 0.6;
      spawnZombie(hx, hz, i % 6 === 0 ? "brute" : "walker", stageCfg.zombieScale * 0.85, true);
    }

    // Floating "99" counter above right-lane horde
    hordeCounterCanvas = document.createElement("canvas");
    hordeCounterCanvas.width = 256;
    hordeCounterCanvas.height = 128;
    hordeCounterTex = new THREE.CanvasTexture(hordeCounterCanvas);
    hordeCounterTex.encoding = THREE.sRGBEncoding;
    hordeCounterSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: hordeCounterTex, transparent: true, depthTest: false })
    );
    hordeCounterSprite.scale.set(2.5, 1.25, 1);
    hordeCounterSprite.position.set(2.1, 3.3, -41);
    hordeCounterSprite.renderOrder = 22;
    entitiesGroup.add(hordeCounterSprite);
    updateHordeCounter();
  }

  function clearEntities() {
    zombies.forEach((z) => {
      if (z.rig) {
        z.group.remove(z.rig.wrapper);
        releaseZombieRig(z.type, z.rig);
        z.rig = null;
      }
    });
    while (entitiesGroup.children.length > 0) {
      entitiesGroup.remove(entitiesGroup.children[0]);
    }
    bullets = [];
    crates = [];
    gates = [];
    zombies = [];
    particles = [];
    lightningLines.forEach((l) => scene.remove(l.line));
    lightningLines.length = 0;
    boss = null;
    hordeCounterSprite = null;
    hordeRemaining = 0;
    laserGroup.visible = false;
  }

  function updateWeaponHud() {
    const w = WEAPONS[weaponTier];
    hudWeaponName.textContent = w.name;
    hudWeaponIcon.src = w.icon;
    updateSquadWeapons();
  }

  function startStage(stageIdx) {
    clearEntities();
    const st = STAGES[stageIdx];
    gameState = "playing";
    stageTime = 0;
    runGold = 0;
    kills = 0;
    squadCount = 3;
    maxSquad = 3;
    weaponTier = 1;
    fireRateBonus = 1.0;
    extraSpread = 0;
    hasCrown = false;
    crownTimer = 0;
    shootTimer = 0;
    recoilAmt = 0;
    screenShake = 0;
    slowMoTimer = 0;
    climaxTriggered = false;
    warningTimer = 0;
    gatesFlipped = 0;
    cratesBroken = 0;
    playerX = 0;
    targetX = 0;
    squadGroup.position.x = 0;

    syncSquadVisuals(squadCount);
    crownAuraRing.visible = false;
    squadCrownSprite.visible = false;
    crownBadge.classList.add("hidden");
    bossBarWrap.classList.add("hidden");
    warningBanner.classList.add("hidden");
    titleOverlay.classList.add("hidden");
    victoryOverlay.classList.add("hidden");
    defeatOverlay.classList.add("hidden");
    hudEl.classList.remove("hidden");

    hudStage.textContent = "第 " + st.id + " 关 · " + st.name;
    hudGold.textContent = String(totalGold);
    progressFill.style.width = "0%";
    updateWeaponHud();

    timelineEvents = buildStageTimeline(st).map((ev) => ({ ...ev, fired: false }));
  }

  // Chain Lightning (Thunder Crown)
  function triggerChainLightning() {
    const targets = [];
    if (boss && !boss.dead && boss.group.position.z > -42) {
      targets.push({ pos: boss.group.position.clone().add(new THREE.Vector3(0, 2.1, 0)), isBoss: true, ref: boss });
    }
    const sortedZ = zombies
      .filter((z) => !z.dead && z.group.position.z > -38)
      .sort((a, b) => b.group.position.z - a.group.position.z);
    for (let i = 0; i < Math.min(5, sortedZ.length); i++) {
      targets.push({ pos: sortedZ[i].group.position.clone().add(new THREE.Vector3(0, 1.0, 0)), isBoss: false, ref: sortedZ[i] });
    }
    if (targets.length === 0) return;

    SoundFX.playLightning();
    let prev = new THREE.Vector3(playerX, 2.6, squadGroup.position.z);
    const dmg = 45 + squadCount * 4;
    targets.forEach((t) => {
      const pts = [];
      const steps = 6;
      for (let s = 0; s <= steps; s++) {
        const f = s / steps;
        const p = new THREE.Vector3().lerpVectors(prev, t.pos, f);
        if (s > 0 && s < steps) {
          p.x += (Math.random() - 0.5) * 0.7;
          p.y += (Math.random() - 0.5) * 0.6;
        }
        pts.push(p);
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({ color: 0x7af4ff, transparent: true, opacity: 1 });
      const line = new THREE.Line(geo, mat);
      scene.add(line);
      lightningLines.push({ line, life: 0.22 });

      if (t.isBoss) {
        damageBoss(dmg);
      } else {
        damageZombie(t.ref, dmg);
      }
      spawnBurst(t.pos, 0x5ce8ff, 4, 3.0);
      prev = t.pos;
    });
  }

  function damageCrate(crate, dmg) {
    if (crate.dead) return;
    crate.hp -= dmg;
    crate.hitFlash = 0.08;
    const shown = Math.max(0, Math.ceil(crate.hp));
    if (shown !== crate.lastShownHp) {
      crate.lastShownHp = shown;
      drawCrateFront(crate.frontCanvas, shown, crate.reward.label);
      crate.frontTex.needsUpdate = true;
    }
    if (crate.hp <= 0) {
      crate.dead = true;
      cratesBroken++;
      SoundFX.playCrateBreak();
      screenShake = Math.max(screenShake, 0.28);
      spawnBurst(crate.group.position, 0xffd700, 14, 6.0);
      spawnBurst(crate.group.position, 0x8b5a2b, 10, 5.0);

      if (crate.reward.kind === "weapon") {
        if (crate.reward.tier > weaponTier) {
          weaponTier = crate.reward.tier;
          updateWeaponHud();
        }
        spawnCallout("神装到手！" + crate.reward.label, crate.group.position, "gold");
      } else if (crate.reward.kind === "crown") {
        hasCrown = true;
        crownAuraRing.visible = true;
        squadCrownSprite.visible = true;
        crownBadge.classList.remove("hidden");
        spawnCallout("神装到手！雷霆王冠", crate.group.position, "gold");
      }
      runGold += 45;
      hudGold.textContent = String(totalGold + runGold);
      entitiesGroup.remove(crate.group);
    } else {
      SoundFX.playCrateHit();
    }
  }

  function hitGate(gate, dmg) {
    if (!gate.shootable || gate.dead || gate.triggered) return;
    gate.hitAccum += dmg;
    gate.hitFlash = 0.07;
    const threshold = 16;
    if (gate.hitAccum >= threshold) {
      gate.hitAccum -= threshold;
      const prevVal = gate.value;
      gate.value += 1;
      if (gate.value === 0) gate.value = 1; // clean jump -1 -> +1
      drawGateCanvas(gate.canvas, gate);
      gate.tex.needsUpdate = true;
      if (prevVal < 0 && gate.value > 0) {
        gatesFlipped++;
        SoundFX.playGateFlip();
        spawnBurst(gate.group.position.clone().add(new THREE.Vector3(0, 1.4, 0)), 0x5ce8ff, 14, 5.5);
        spawnCallout("逆转！", gate.group.position.clone().add(new THREE.Vector3(0, 2.2, 0)), "cyan");
      } else {
        SoundFX.playGateTick(gate.value);
      }
    }
  }

  function applyGatePass(gate) {
    if (gate.triggered || gate.dead) return;
    gate.triggered = true;
    gate.dead = true;
    const pos = gate.group.position.clone().add(new THREE.Vector3(0, 1.6, 0));

    let positive = true;
    if (gate.kind === "squad") {
      positive = gate.value > 0;
      squadCount = Math.max(0, squadCount + gate.value);
      if (squadCount > maxSquad) maxSquad = squadCount;
      syncSquadVisuals(squadCount);
      spawnCallout(positive ? "全员集结！+" + gate.value : "减员 " + gate.value, pos, positive ? "cyan" : "danger");
    } else if (gate.kind === "mul") {
      squadCount = Math.min(250, squadCount * gate.value);
      if (squadCount > maxSquad) maxSquad = squadCount;
      syncSquadVisuals(squadCount);
      spawnCallout("全员集结！×" + gate.value, pos, "gold");
    } else if (gate.kind === "rate") {
      fireRateBonus = Math.min(2.6, fireRateBonus + gate.value / 100);
      spawnCallout("火力爆炸！射速+" + gate.value + "%", pos, "gold");
    } else if (gate.kind === "spread") {
      extraSpread = Math.min(3, extraSpread + gate.value);
      spawnCallout("火力爆炸！弹道+" + gate.value, pos, "gold");
    }

    SoundFX.playGatePass(positive);
    spawnBurst(pos, positive ? 0x00c2ff : 0xff3b30, 12, 5.0);
    entitiesGroup.remove(gate.group);

    if (squadCount <= 0) {
      triggerDefeat();
    }
  }

  function damageZombie(z, dmg) {
    if (z.dead) return;
    z.hp -= dmg;
    z.hitFlash = 0.075;
    setRigHitFlash(z.rig);
    if (z.hp <= 0) {
      z.dead = true;
      kills++;
      runGold += z.type === "brute" ? 12 : 4;
      hudGold.textContent = String(totalGold + runGold);
      SoundFX.playZombiePop();
      spawnBurst(z.group.position, z.type === "brute" ? 0x2ecc71 : 0x9bf032, 7, 4.2);
      if (z.rig) {
        z.group.remove(z.rig.wrapper);
        releaseZombieRig(z.type, z.rig);
        z.rig = null;
      }
      entitiesGroup.remove(z.group);

      if (z.isHorde && hordeRemaining > 0) {
        hordeRemaining = Math.max(0, hordeRemaining - 1);
        updateHordeCounter();
        // Replenish horde visual bodies while hordeRemaining > active horde zombies
        const activeHorde = zombies.filter((item) => !item.dead && item.isHorde).length;
        if (hordeRemaining > activeHorde && activeHorde < 20) {
          const st = STAGES[currentStageIdx];
          spawnZombie(
            0.7 + Math.random() * 2.9,
            -44 - Math.random() * 5,
            Math.random() < 0.18 ? "brute" : "walker",
            st.zombieScale * 0.85,
            true
          );
        }
      }
    }
  }

  function damageBoss(dmg) {
    if (!boss || boss.dead) return;
    boss.hp -= dmg;
    if (boss.flashCooldown <= 0) {
      boss.hitFlash = 0.045;
      boss.flashCooldown = 0.16;
      setRigHitFlash(boss.rig);
    }
    updateBossBar();
    if (boss.hp <= 0) {
      boss.dead = true;
      slowMoTimer = 0.9;
      screenShake = 0.65;
      SoundFX.playVictory();
      spawnBurst(boss.group.position.clone().add(new THREE.Vector3(0, 2.0, 0)), 0xffd700, 34, 9.5);
      spawnBurst(boss.group.position.clone().add(new THREE.Vector3(0, 2.0, 0)), 0xff7b00, 20, 7.5);
      spawnCallout("黄金泰坦击溃！", boss.group.position.clone().add(new THREE.Vector3(0, 3.0, 0)), "gold");
      entitiesGroup.remove(boss.group);
      setTimeout(() => {
        if (gameState === "playing") triggerVictory();
      }, 950);
    }
  }

  function triggerVictory() {
    gameState = "victory";
    laserGroup.visible = false;
    const st = STAGES[currentStageIdx];
    document.getElementById("victory-sub").textContent = "第 " + st.id + " 关 · " + st.name + " 清空！";
    document.getElementById("v-kills").textContent = String(kills);
    document.getElementById("v-max-squad").textContent = String(maxSquad);
    document.getElementById("v-bounty").textContent = "+" + st.bounty;
    delete btnClaim.dataset.claimed;
    btnClaim.textContent = "领取赏金";
    btnNext.textContent = currentStageIdx < STAGES.length - 1 ? "下一关" : "再战第 1 关";
    victoryOverlay.classList.remove("hidden");
  }

  function triggerDefeat() {
    if (gameState !== "playing") return;
    gameState = "defeat";
    laserGroup.visible = false;
    SoundFX.playDefeat();
    document.getElementById("d-kills").textContent = String(kills);
    document.getElementById("d-weapon").textContent = WEAPONS[weaponTier].name;
    document.getElementById("d-gold").textContent = String(runGold);
    defeatOverlay.classList.remove("hidden");
  }

  // Firing Logic
  function handleFiring(dt) {
    const w = WEAPONS[weaponTier];
    const powerScale = 1 + Math.log2(Math.max(1, squadCount)) * 0.65 + squadCount * 0.09;

    if (weaponTier === 4) {
      // Continuous Ion Laser Beam!
      laserGroup.visible = true;
      const beamLength = 52;
      laserGroup.position.set(playerX, 1.15, squadGroup.position.z - beamLength * 0.5 - 0.5);
      laserGroup.scale.set(1 + Math.sin(performance.now() * 0.03) * 0.16, 1, beamLength);

      shootTimer -= dt;
      if (shootTimer <= 0) {
        shootTimer = 1 / (w.rate * fireRateBonus);
        recoilAmt = 0.12;
        SoundFX.playShoot(4);
        const tickDmg = w.dmg * powerScale * (1 + extraSpread * 0.25);

        // Beam hits everything along playerX corridor (width ~1.55)
        crates.forEach((c) => {
          if (!c.dead && Math.abs(c.group.position.x - playerX) < 1.65 && c.group.position.z < squadGroup.position.z) {
            damageCrate(c, tickDmg);
            spawnBurst(c.group.position.clone().add(new THREE.Vector3(0, 1, 1)), 0xffe44d, 2, 2.5);
          }
        });
        gates.forEach((g) => {
          if (!g.dead && g.shootable && Math.abs(g.group.position.x - playerX) < g.width * 0.5 && g.group.position.z < squadGroup.position.z) {
            hitGate(g, tickDmg * 0.85);
          }
        });
        zombies.forEach((z) => {
          if (!z.dead && Math.abs(z.group.position.x - playerX) < 1.35 + extraSpread * 0.25 && z.group.position.z < squadGroup.position.z) {
            damageZombie(z, tickDmg * 1.15);
          }
        });
        if (boss && !boss.dead && Math.abs(boss.group.position.x - playerX) < 2.35) {
          damageBoss(tickDmg * 1.25);
          spawnBurst(boss.group.position.clone().add(new THREE.Vector3(0, 1.8, 1.2)), 0xffe44d, 2, 3.0);
        }
      }
      return;
    }

    laserGroup.visible = false;
    shootTimer -= dt;
    if (shootTimer <= 0) {
      shootTimer = 1 / (w.rate * fireRateBonus);
      recoilAmt = 0.22;
      SoundFX.playShoot(weaponTier);

      const totalPellets = w.pellets + extraSpread;
      const dmgPerBullet = (w.dmg * powerScale) / Math.max(1, w.pellets * 0.72);
      for (let i = 0; i < totalPellets; i++) {
        const frac = totalPellets === 1 ? 0 : (i / (totalPellets - 1) - 0.5) * 2;
        const ox = (Math.random() - 0.5) * Math.min(1.4, 0.25 + squadCount * 0.04);
        const vx = frac * w.spread * 28 + (Math.random() - 0.5) * 0.8;
        spawnBullet(playerX + ox, squadGroup.position.z - 0.7, vx, dmgPerBullet, w.color, w.size, false);
      }
    }
  }

  // Main Animation Loop
  let lastNow = performance.now();
  const baseCamPos = new THREE.Vector3(0, 10.4, 13.6);

  function tick(now) {
    requestAnimationFrame(tick);
    const rawDt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;

    const dt = slowMoTimer > 0 ? rawDt * 0.35 : rawDt;
    if (slowMoTimer > 0) slowMoTimer = Math.max(0, slowMoTimer - rawDt);

    const scrollSpeed = gameState === "playing" ? 13.5 : 8.5;
    roadTex.offset.y += (scrollSpeed * dt) / 10.8;
    desertTex.offset.y += (scrollSpeed * dt) / 12.8;

    scrollProps.forEach((p) => {
      p.obj.position.z += scrollSpeed * dt;
      if (p.obj.position.z > p.wrapZ) {
        p.obj.position.z = p.resetZ;
      }
    });

    // Squad 3D skeletal animation + lateral bank/tilt (even on title screen)
    const tSec = now * 0.001;
    recoilAmt = Math.max(0, recoilAmt - dt * 2.2);
    const lateralVel = targetX - playerX;
    const targetBank = THREE.MathUtils.clamp(-lateralVel * 0.14, -0.22, 0.22);
    squadSoldiers.forEach((s) => {
      if (s.rig && s.rig.mixer) {
        s.rig.mixer.update(dt);
      }
      s.holder.position.y = 0;
      s.holder.position.z = s.baseZ + recoilAmt * 0.28;
      s.holder.rotation.z += (targetBank - s.holder.rotation.z) * Math.min(1, dt * 14);
    });

    if (hasCrown) {
      crownAuraRing.rotation.z += dt * 2.2;
      squadCrownSprite.position.y = 2.95 + Math.sin(tSec * 5) * 0.12;
    }

    if (gameState === "playing") {
      stageTime += dt;
      const st = STAGES[currentStageIdx];
      progressFill.style.width = Math.min(100, (stageTime / st.climaxTime) * 100) + "%";

      // Keyboard movement
      if (keys.left) targetX = Math.max(-LANE_LIMIT, targetX - 9.5 * dt);
      if (keys.right) targetX = Math.min(LANE_LIMIT, targetX + 9.5 * dt);

      playerX += (targetX - playerX) * Math.min(1, dt * 16);
      squadGroup.position.x = playerX;

      // Timeline spawning
      timelineEvents.forEach((ev) => {
        if (!ev.fired && stageTime >= ev.t) {
          ev.fired = true;
          ev.fn();
        }
      });

      // Warning banner countdown
      if (warningTimer > 0) {
        warningTimer -= dt;
        if (warningTimer <= 0) warningBanner.classList.add("hidden");
      }

      // Auto-fire & Thunder Crown lightning
      handleFiring(dt);
      if (hasCrown) {
        crownTimer -= dt;
        if (crownTimer <= 0) {
          crownTimer = 1.25;
          triggerChainLightning();
        }
      }

      // Update Bullets & Collisions
      for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        b.mesh.position.x += b.vx * dt;
        b.mesh.position.z += b.vz * dt;
        b.life -= dt;

        let consumed = false;
        const bx = b.mesh.position.x;
        const bz = b.mesh.position.z;

        // Check Boss
        if (boss && !boss.dead) {
          if (Math.abs(bx - boss.group.position.x) < 2.25 && Math.abs(bz - boss.group.position.z) < 1.8) {
            damageBoss(b.dmg);
            consumed = true;
          }
        }
        // Check Crates
        if (!consumed) {
          for (let j = 0; j < crates.length; j++) {
            const c = crates[j];
            if (!c.dead && Math.abs(bx - c.group.position.x) < 1.45 && Math.abs(bz - c.group.position.z) < 1.25) {
              damageCrate(c, b.dmg);
              consumed = true;
              break;
            }
          }
        }
        // Check Shootable Gates
        if (!consumed) {
          for (let j = 0; j < gates.length; j++) {
            const g = gates[j];
            if (!g.dead && g.shootable && Math.abs(bx - g.group.position.x) < g.width * 0.5 && Math.abs(bz - g.group.position.z) < 0.85) {
              hitGate(g, b.dmg);
              consumed = true;
              break;
            }
          }
        }
        // Check Zombies
        if (!consumed) {
          for (let j = 0; j < zombies.length; j++) {
            const z = zombies[j];
            if (!z.dead && Math.abs(bx - z.group.position.x) < z.radius + 0.35 && Math.abs(bz - z.group.position.z) < 0.9) {
              damageZombie(z, b.dmg);
              consumed = true;
              break;
            }
          }
        }

        if (consumed || b.life <= 0 || bz < -58) {
          entitiesGroup.remove(b.mesh);
          bullets.splice(i, 1);
        }
      }

      // Update Crates
      for (let i = crates.length - 1; i >= 0; i--) {
        const c = crates[i];
        if (c.dead) {
          crates.splice(i, 1);
          continue;
        }
        c.group.position.z += 5.4 * dt;
        c.halo.rotation.z += dt * 1.8;
        c.iconSprite.position.y = 2.4 + Math.sin(tSec * 4.5 + i) * 0.16;
        if (c.hitFlash > 0) {
          c.hitFlash -= dt;
          const s = 1 + c.hitFlash * 1.1;
          c.box.scale.set(s, s, s);
        } else {
          c.box.scale.set(1, 1, 1);
        }
        // Collide with squad if not broken
        if (c.group.position.z >= squadGroup.position.z - 0.9 && c.group.position.z <= squadGroup.position.z + 1.2) {
          if (Math.abs(c.group.position.x - playerX) < 1.85) {
            c.dead = true;
            entitiesGroup.remove(c.group);
            crates.splice(i, 1);
            squadCount = Math.max(0, squadCount - 2);
            syncSquadVisuals(squadCount);
            SoundFX.playSquadHurt();
            screenShake = 0.25;
            if (squadCount <= 0) triggerDefeat();
            continue;
          }
        }
        if (c.group.position.z > 10) {
          entitiesGroup.remove(c.group);
          crates.splice(i, 1);
        }
      }

      // Update Gates
      for (let i = gates.length - 1; i >= 0; i--) {
        const g = gates[i];
        if (g.dead) {
          gates.splice(i, 1);
          continue;
        }
        g.group.position.z += 5.8 * dt;
        if (g.hitFlash > 0) {
          g.hitFlash -= dt;
          g.panel.scale.set(1.04, 1.04, 1);
        } else {
          g.panel.scale.set(1, 1, 1);
        }
        if (Math.abs(g.group.position.z - squadGroup.position.z) < 0.75) {
          if (Math.abs(g.group.position.x - playerX) < g.width * 0.52) {
            applyGatePass(g);
            gates.splice(i, 1);
            continue;
          }
        }
        if (g.group.position.z > 10) {
          entitiesGroup.remove(g.group);
          gates.splice(i, 1);
        }
      }

      // Update Zombies
      let hordeSumZ = 0;
      let hordeVisCount = 0;
      for (let i = zombies.length - 1; i >= 0; i--) {
        const z = zombies[i];
        if (z.dead) {
          zombies.splice(i, 1);
          continue;
        }
        z.group.position.z += z.speed * dt;
        // Slight steering toward player when close
        if (z.group.position.z > -12 && !z.isHorde) {
          const dx = playerX - z.group.position.x;
          z.group.position.x += Math.sign(dx) * Math.min(Math.abs(dx), 1.4 * dt);
        }
        if (z.isHorde) {
          hordeSumZ += z.group.position.z;
          hordeVisCount++;
        }

        // True 3D skeletal animation update (lazy attach if GLB finished loading)
        if (!z.rig) {
          z.rig = acquireZombieRig(z.type);
          if (z.rig) z.group.add(z.rig.wrapper);
        }
        if (z.rig && z.rig.mixer) {
          z.rig.mixer.update(dt);
        }
        z.group.position.y = 0;

        if (z.hitFlash > 0) {
          z.hitFlash -= dt;
          if (z.hitFlash <= 0) {
            resetRigFlash(z.rig);
          }
        }

        // Collision with squad
        if (Math.abs(z.group.position.z - squadGroup.position.z) < 1.15 && Math.abs(z.group.position.x - playerX) < 1.45) {
          z.dead = true;
          if (z.rig) {
            z.group.remove(z.rig.wrapper);
            releaseZombieRig(z.type, z.rig);
            z.rig = null;
          }
          entitiesGroup.remove(z.group);
          zombies.splice(i, 1);
          squadCount = Math.max(0, squadCount - z.damageSquad);
          syncSquadVisuals(squadCount);
          SoundFX.playSquadHurt();
          screenShake = Math.max(screenShake, 0.22);
          spawnBurst(squadGroup.position, 0xff3b30, 6, 4.0);
          if (z.isHorde && hordeRemaining > 0) {
            hordeRemaining = Math.max(0, hordeRemaining - 1);
            updateHordeCounter();
          }
          if (squadCount <= 0) {
            triggerDefeat();
            break;
          }
          continue;
        }
        if (z.group.position.z > 10) {
          if (z.rig) {
            z.group.remove(z.rig.wrapper);
            releaseZombieRig(z.type, z.rig);
            z.rig = null;
          }
          entitiesGroup.remove(z.group);
          zombies.splice(i, 1);
        }
      }

      if (hordeCounterSprite && hordeVisCount > 0) {
        hordeCounterSprite.position.z = hordeSumZ / hordeVisCount;
        hordeCounterSprite.position.y = 3.25 + Math.sin(tSec * 4) * 0.15;
      }

      // Update Golden Titan Boss
      if (boss && !boss.dead) {
        boss.group.position.z += boss.speed * dt;
        boss.phase += dt * 5.5;
        if (!boss.rig) {
          boss.rig = createBossRig();
          if (boss.rig) boss.group.add(boss.rig.wrapper);
        }
        if (boss.rig && boss.rig.mixer) {
          boss.rig.mixer.update(dt);
        }
        boss.group.position.y = 0;
        boss.tickGroup.rotation.y += dt * 1.4;
        boss.ring.material.opacity = 0.65 + Math.sin(tSec * 8) * 0.25;

        if (boss.flashCooldown > 0) boss.flashCooldown -= dt;
        if (boss.hitFlash > 0) {
          boss.hitFlash -= dt;
          if (boss.hitFlash <= 0) {
            resetRigFlash(boss.rig);
          }
        }

        if (boss.group.position.z >= squadGroup.position.z - 1.5) {
          // Boss reached defense line!
          squadCount = 0;
          syncSquadVisuals(0);
          screenShake = 0.6;
          triggerDefeat();
        }
      }
    }

    // Update Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.vy -= 14 * dt;
      p.mesh.rotation.x += dt * 8;
      p.mesh.rotation.y += dt * 6;
      p.mesh.material.opacity = Math.max(0, p.life / p.maxLife);
      if (p.life <= 0) {
        entitiesGroup.remove(p.mesh);
        particles.splice(i, 1);
      }
    }

    // Update Lightning arcs
    for (let i = lightningLines.length - 1; i >= 0; i--) {
      const l = lightningLines[i];
      l.life -= dt;
      l.line.material.opacity = Math.max(0, l.life / 0.22);
      if (l.life <= 0) {
        scene.remove(l.line);
        l.line.geometry.dispose();
        lightningLines.splice(i, 1);
      }
    }

    // Screen Shake
    if (screenShake > 0) {
      screenShake = Math.max(0, screenShake - dt * 1.8);
      camera.position.set(
        baseCamPos.x + (Math.random() - 0.5) * screenShake,
        baseCamPos.y + (Math.random() - 0.5) * screenShake,
        baseCamPos.z
      );
    } else {
      camera.position.copy(baseCamPos);
    }

    renderer.render(scene, camera);
  }

  // Initial squad preview on live title highway
  syncSquadVisuals(3);
  requestAnimationFrame(tick);

  // Read-only telemetry & QA helper
  window.__ZOMBIE_RUSH__ = {
    getState() {
      return {
        state: gameState,
        stage: STAGES[currentStageIdx].id,
        stageTime: Number(stageTime.toFixed(2)),
        squadCount,
        weaponTier,
        weaponName: WEAPONS[weaponTier].name,
        hasCrown,
        bossActive: Boolean(boss && !boss.dead),
        bossHp: boss ? Math.ceil(boss.hp) : 0,
        bossMaxHp: boss ? boss.maxHp : 0,
        hordeRemaining,
        gatesFlipped,
        cratesBroken,
        kills,
        assetsLoaded: assetsLoadedCount,
        totalAssets,
        modelsLoaded: modelsLoadedCount,
        totalModels,
        meshCount: (() => {
          let c = 0;
          squadSoldiers.forEach((s) => { if (s.rig) s.rig.model.traverse((n) => { if (n.isMesh && n.visible) c++; }); });
          zombies.forEach((z) => { if (z.rig) z.rig.wrapper.traverse((n) => { if (n.isMesh && n.visible) c++; }); });
          if (boss && boss.rig) boss.rig.wrapper.traverse((n) => { if (n.isMesh && n.visible) c++; });
          return c;
        })(),
        activeMixers:
          squadSoldiers.filter((s) => s.rig && s.rig.mixer).length +
          zombies.filter((z) => !z.dead && z.rig && z.rig.mixer).length +
          (boss && !boss.dead && boss.rig && boss.rig.mixer ? 1 : 0),
        sampleAnimTime: Number((
          (squadSoldiers[0] && squadSoldiers[0].rig && squadSoldiers[0].rig.action ? squadSoldiers[0].rig.action.time : 0) +
          (zombies[0] && zombies[0].rig && zombies[0].rig.action ? zombies[0].rig.action.time : 0)
        ).toFixed(3)),
        playerX: Number(playerX.toFixed(2)),
      };
    },
    setTargetX(x) {
      targetX = THREE.MathUtils.clamp(x, -LANE_LIMIT, LANE_LIMIT);
    },
    triggerClimaxNow() {
      if (gameState === "playing" && !climaxTriggered) {
        // Equip laser & crown for vibrant climax showcase if not yet equipped
        if (weaponTier < 4) {
          weaponTier = 4;
          updateWeaponHud();
        }
        if (!hasCrown) {
          hasCrown = true;
          crownAuraRing.visible = true;
          squadCrownSprite.visible = true;
          crownBadge.classList.remove("hidden");
        }
        if (squadCount < 12) {
          squadCount = 12;
          syncSquadVisuals(squadCount);
        }
        triggerDualLaneClimax(STAGES[currentStageIdx]);
      }
    },
  };
})();
