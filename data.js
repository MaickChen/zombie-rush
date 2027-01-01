/* 尸潮倍增：破晓防线 v3 — Endless Survival Data, 3-Tier Weapon Evolution & 4 Squad Routes */
(function () {
  "use strict";

  const VERSION = "20270101v31";
  const Q = "?v=" + VERSION;

  const ASSETS = {
    hero: "assets/hero.png" + Q,
    heroSheet: "assets/hero_run_sheet.png" + Q,
    zombieSheet: "assets/zombie_run_sheet.png" + Q,
    brute: "assets/zombie_brute.png" + Q,
    shotgun: "assets/weapon_shotgun.png" + Q,
    gatling: "assets/weapon_gatling.png" + Q,
    laser: "assets/weapon_laser.png" + Q,
    crown: "assets/gear_crown.png" + Q,
    boss_titan: "assets/boss_titan.png" + Q,
    boss_frost: "assets/boss_frost.png" + Q,
    boss_venom: "assets/boss_venom.png" + Q,
    boss_lava: "assets/boss_lava.png" + Q,
    boss_overlord: "assets/boss_overlord.png" + Q,
  };

  function fmtNum(n) {
    if (n === null || n === undefined || isNaN(n)) return "0";
    const sign = n < 0 ? "-" : "";
    const abs = Math.abs(n);
    if (abs >= 1e9) return sign + (abs / 1e9).toFixed(abs >= 1e11 ? 0 : 1).replace(/\.0$/, "") + "B";
    if (abs >= 1e6) return sign + (abs / 1e6).toFixed(abs >= 1e8 ? 0 : 1).replace(/\.0$/, "") + "M";
    if (abs >= 1e3) return sign + (abs / 1e3).toFixed(abs >= 1e5 ? 0 : 1).replace(/\.0$/, "") + "K";
    return sign + Math.round(abs).toString();
  }

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
  }

  const TIER_LABELS = ["", "I阶", "II阶", "III阶"];

  // 4 Weapon Archetypes, EACH with a distinct 3-Tier Evolution Route (Tier 1 -> Tier 2 -> Tier 3)
  const WEAPONS = {
    rifle: {
      id: "rifle",
      icon: ASSETS.hero,
      tiers: [
        null,
        { name: "突击步枪", shortName: "步枪", dmg: 110, rate: 6.5, pellets: 1, spread: 0.03, speed: 50, pierce: 0, homing: false, splash: 0, chain: 0, beam: false, beamScale: 1, color: 0xffdf4d },
        { name: "脉冲步枪", shortName: "脉冲枪", dmg: 76, rate: 8.2, pellets: 2, spread: 0.06, speed: 54, pierce: 1, homing: false, splash: 0, chain: 0, beam: false, beamScale: 1, color: 0xffe866 },
        { name: "破晓突击炮", shortName: "突击炮", dmg: 120, rate: 9.8, pellets: 3, spread: 0.08, speed: 58, pierce: 2, homing: false, splash: 0, chain: 0, beam: false, beamScale: 1, color: 0xffb800 },
      ],
    },
    shotgun: {
      id: "shotgun",
      icon: ASSETS.shotgun,
      routeTag: "霰弹进化",
      tiers: [
        null,
        { name: "狂暴霰弹", shortName: "狂暴霰弹", dmg: 75, rate: 4.0, pellets: 5, spread: 0.24, speed: 46, pierce: 1, homing: false, splash: 0, chain: 0, beam: false, beamScale: 1, color: 0xff8c3a },
        { name: "龙息爆裂霰弹", shortName: "龙息霰弹", dmg: 118, rate: 4.5, pellets: 7, spread: 0.28, speed: 48, pierce: 1, homing: false, splash: 1.5, chain: 0, beam: false, beamScale: 1, color: 0xff5500 },
        { name: "炼狱风暴霰弹", shortName: "炼狱风暴", dmg: 175, rate: 5.0, pellets: 9, spread: 0.34, speed: 50, pierce: 2, homing: false, splash: 2.2, chain: 0, beam: false, beamScale: 1, color: 0xff2a00 },
      ],
    },
    gatling: {
      id: "gatling",
      icon: ASSETS.gatling,
      routeTag: "加特林进化",
      tiers: [
        null,
        { name: "火神加特林", shortName: "火神加特林", dmg: 44, rate: 14.0, pellets: 1, spread: 0.07, speed: 56, pierce: 0, homing: false, splash: 0, chain: 0, beam: false, beamScale: 1, color: 0xffe84d },
        { name: "双联重机枪", shortName: "双联机枪", dmg: 64, rate: 16.5, pellets: 2, spread: 0.09, speed: 60, pierce: 1, homing: false, splash: 0, chain: 0, beam: false, beamScale: 1, color: 0xffc400 },
        { name: "毁灭风暴加特林", shortName: "毁灭风暴", dmg: 92, rate: 19.0, pellets: 3, spread: 0.12, speed: 64, pierce: 2, homing: false, splash: 0, chain: 0, beam: false, beamScale: 1, color: 0xff6a00 },
      ],
    },
    laser: {
      id: "laser",
      icon: ASSETS.laser,
      routeTag: "离子进化",
      tiers: [
        null,
        { name: "离子光束", shortName: "离子光束", dmg: 145, rate: 5.8, pellets: 1, spread: 0.02, speed: 68, pierce: 6, homing: false, splash: 0, chain: 0, beam: true, beamScale: 1.0, color: 0x00f0ff },
        { name: "连锁电弧炮", shortName: "电弧炮", dmg: 225, rate: 6.6, pellets: 1, spread: 0.03, speed: 72, pierce: 8, homing: false, splash: 0, chain: 2, beam: true, beamScale: 1.5, color: 0x5ce8ff },
        { name: "轨道歼星炮", shortName: "歼星炮", dmg: 350, rate: 7.4, pellets: 2, spread: 0.05, speed: 78, pierce: 12, homing: false, splash: 0, chain: 4, beam: true, beamScale: 2.2, color: 0xff3898 },
      ],
    },
    missile: {
      id: "missile",
      icon: ASSETS.crown,
      routeTag: "导弹进化",
      tiers: [
        null,
        { name: "追踪导弹", shortName: "追踪导弹", dmg: 190, rate: 4.0, pellets: 2, spread: 0.18, speed: 42, pierce: 0, homing: true, splash: 2.2, chain: 0, beam: false, beamScale: 1, color: 0xff5cf4 },
        { name: "蜂群集束弹", shortName: "蜂群导弹", dmg: 270, rate: 4.5, pellets: 3, spread: 0.24, speed: 45, pierce: 0, homing: true, splash: 2.8, chain: 0, beam: false, beamScale: 1, color: 0xc04dff },
        { name: "核爆制导阵列", shortName: "核爆阵列", dmg: 390, rate: 5.0, pellets: 5, spread: 0.32, speed: 48, pierce: 0, homing: true, splash: 3.6, chain: 0, beam: false, beamScale: 1, color: 0xff2a55 },
      ],
    },
  };

  function getWeaponSpec(weaponId, tier) {
    const w = WEAPONS[weaponId] || WEAPONS.rifle;
    const clampedTier = Math.max(1, Math.min(3, tier || 1));
    const t = w.tiers[clampedTier];
    return Object.assign({ id: w.id, icon: w.icon, tier: clampedTier, tierLabel: TIER_LABELS[clampedTier] }, t);
  }

  // 4 Distinct In-Run Player / Squad Growth Routes
  const SQUAD_ROUTES = {
    reinforce: { id: "reinforce", route: "人海暴兵", name: "援军空投", tag: "人海", color: "#5ce8ff", hex: 0x1b9aaa },
    shield:    { id: "shield",    route: "精锐护盾", name: "能量护盾", tag: "护盾", color: "#38e8ff", hex: 0x0088cc },
    crit:      { id: "crit",      route: "狂战暴击", name: "暴击光环", tag: "暴击", color: "#ffd84d", hex: 0xd98a00 },
    haste:     { id: "haste",     route: "狂战暴击", name: "狂暴射速", tag: "狂暴", color: "#ff7a45", hex: 0xcc4400 },
    frost:     { id: "frost",     route: "冰霜控场", name: "寒冰减速", tag: "寒冰", color: "#7ceeff", hex: 0x2578b8 },
    knockback: { id: "knockback", route: "冰霜控场", name: "冲击击退", tag: "击退", color: "#a47bff", hex: 0x6f3cc4 },
  };

  const WEAPON_KEYS = ["shotgun", "gatling", "laser", "missile"];
  const SQUAD_ROUTE_KEYS = ["reinforce", "shield", "crit", "haste", "frost", "knockback"];

  // 5 Seamless Endless Biomes & Bosses (Cycle continuously into 无尽轮回 II / III / IV...)
  const BIOMES = [
    {
      id: 1,
      name: "破晓高速",
      accent: "#FFB800",
      bossName: "黄金泰坦",
      bossAsset: "boss_titan",
      bossBaseHp: 420000,
      bossSkillType: "titan",
      shieldThreshold: 0.50,
      events: ["barrel_convoy", "airdrop", "twin_build"],
      theme: {
        roadColor: "#424856",
        lineColor: "#FFD700",
        edgeColor: "#FF6B00",
        groundBase: "#8B5E3C",
        groundAccent: "#C28B59",
        fogColor: 0xd99b66,
        fogNear: 24,
        fogFar: 94,
        skyBg: 0xe6a168,
        hemiSky: 0xfff0d4,
        hemiGround: 0x70482b,
        dirColor: 0xfff2d6,
        dirInt: 1.15,
        propStyle: "wasteland",
        particleStyle: "dust",
        particleColor: 0xffd7a8,
      },
    },
    {
      id: 2,
      name: "寒霜高架",
      accent: "#38D9FF",
      bossName: "冰霜巨魔",
      bossAsset: "boss_frost",
      bossBaseHp: 1350000,
      bossSkillType: "frost",
      shieldThreshold: 0.50,
      events: ["moving_gates", "barrel_convoy", "airdrop"],
      theme: {
        roadColor: "#3A506B",
        lineColor: "#7CEEFF",
        edgeColor: "#FFFFFF",
        groundBase: "#A5D8F3",
        groundAccent: "#E6F7FF",
        fogColor: 0xb7e4f9,
        fogNear: 22,
        fogFar: 90,
        skyBg: 0x9bd6f5,
        hemiSky: 0xe6f8ff,
        hemiGround: 0x5c7c99,
        dirColor: 0xe0f5ff,
        dirInt: 1.2,
        propStyle: "frost",
        particleStyle: "snow",
        particleColor: 0xffffff,
      },
    },
    {
      id: 3,
      name: "暗夜隧道",
      accent: "#FF2E93",
      bossName: "毒液母巢",
      bossAsset: "boss_venom",
      bossBaseHp: 4200000,
      bossSkillType: "venom",
      shieldThreshold: 0.50,
      events: ["bomber_swarm", "twin_risk", "airdrop"],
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
    },
    {
      id: 4,
      name: "熔岩断桥",
      accent: "#FF6A00",
      bossName: "熔岩毁灭者",
      bossAsset: "boss_lava",
      bossBaseHp: 12500000,
      bossSkillType: "lava",
      shieldThreshold: 0.50,
      events: ["shield_phalanx", "barrel_convoy", "airdrop"],
      theme: {
        roadColor: "#3B2A2A",
        lineColor: "#FF6A00",
        edgeColor: "#FF9F1C",
        groundBase: "#4D1E14",
        groundAccent: "#FF4D00",
        fogColor: 0x6b2d1f,
        fogNear: 20,
        fogFar: 88,
        skyBg: 0x5c2318,
        hemiSky: 0xffb380,
        hemiGround: 0x451208,
        dirColor: 0xffcca3,
        dirInt: 1.15,
        propStyle: "lava",
        particleStyle: "ember",
        particleColor: 0xff6a00,
      },
    },
    {
      id: 5,
      name: "终末要塞",
      accent: "#FF2A55",
      bossName: "末日霸主",
      bossAsset: "boss_overlord",
      bossBaseHp: 36000000,
      bossSkillType: "overlord",
      shieldThreshold: 0.66,
      events: ["shield_phalanx", "bomber_swarm", "barrel_convoy", "airdrop"],
      theme: {
        roadColor: "#2B2633",
        lineColor: "#FF2A55",
        edgeColor: "#FFD700",
        groundBase: "#1C1424",
        groundAccent: "#4A1228",
        fogColor: 0x261428,
        fogNear: 18,
        fogFar: 88,
        skyBg: 0x241022,
        hemiSky: 0xff99aa,
        hemiGround: 0x2e0b1a,
        dirColor: 0xffd6dd,
        dirInt: 1.15,
        propStyle: "fortress",
        particleStyle: "ember",
        particleColor: 0xff2a55,
      },
    },
  ];

  const META_KEY = "zr_meta_v2";

  function loadMeta() {
    try {
      const raw = localStorage.getItem(META_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          gold: Math.max(0, Number(parsed.gold) || 0),
          atkLv: Math.max(0, Number(parsed.atkLv) || 0),
          squadLv: Math.max(0, Number(parsed.squadLv) || 0),
          critRateLv: Math.max(0, Number(parsed.critRateLv || parsed.rateLv) || 0),
          shieldLv: Math.max(0, Number(parsed.shieldLv) || 0),
          bestTime: Math.max(0, Number(parsed.bestTime) || 0),
        };
      }
    } catch (e) {}
    return { gold: 0, atkLv: 0, squadLv: 0, critRateLv: 0, shieldLv: 0, bestTime: 0 };
  }

  function saveMeta(meta) {
    try {
      localStorage.setItem(META_KEY, JSON.stringify(meta));
    } catch (e) {}
  }

  function getUpgradeInfo(meta, key) {
    if (key === "atk") {
      const lv = meta.atkLv || 0;
      return {
        key: "atk",
        name: "火力强化",
        lv: lv,
        maxLv: 50,
        cost: Math.round(50 * Math.pow(1.42, lv)),
        valText: "+" + (lv * 25) + "%",
        mult: 1 + lv * 0.25,
      };
    }
    if (key === "squad") {
      const lv = meta.squadLv || 0;
      return {
        key: "squad",
        name: "开局人数",
        lv: lv,
        maxLv: 30,
        cost: Math.round(80 * Math.pow(1.48, lv)),
        valText: (3 + lv * 2) + "人",
        startCount: 3 + lv * 2,
      };
    }
    if (key === "critRate") {
      const lv = meta.critRateLv || 0;
      return {
        key: "critRate",
        name: "射速暴击",
        lv: lv,
        maxLv: 30,
        cost: Math.round(60 * Math.pow(1.45, lv)),
        valText: "+" + (lv * 12) + "%",
        rateMult: 1 + lv * 0.12,
        critBonus: lv * 0.04,
      };
    }
    const lv = meta.shieldLv || 0;
    return {
      key: "shield",
      name: "小队护盾",
      lv: lv,
      maxLv: 30,
      cost: Math.round(70 * Math.pow(1.46, lv)),
      valText: fmtNum(lv * 120) + "盾",
      shieldMax: lv * 120,
    };
  }

  window.ZRData = {
    VERSION: VERSION,
    ASSETS: ASSETS,
    fmtNum: fmtNum,
    fmtTime: fmtTime,
    WEAPONS: WEAPONS,
    WEAPON_KEYS: WEAPON_KEYS,
    getWeaponSpec: getWeaponSpec,
    SQUAD_ROUTES: SQUAD_ROUTES,
    SQUAD_ROUTE_KEYS: SQUAD_ROUTE_KEYS,
    BIOMES: BIOMES,
    loadMeta: loadMeta,
    saveMeta: saveMeta,
    getUpgradeInfo: getUpgradeInfo,
  };
})();
