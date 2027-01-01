/* 尸潮倍增：破晓防线 v3 — Animated Boss Rig & 5 Distinct Boss Skill Systems */
(function () {
  "use strict";

  const ROAD_HALF = 4.55;
  const BOSS_HOME_Z = -13.5;

  function createBossController(ctx) {
    const THREE = window.THREE;
    const scene = ctx.scene;
    const hazardsGroup = new THREE.Group();
    scene.add(hazardsGroup);

    const bossGroup = new THREE.Group();
    scene.add(bossGroup);

    let activeBoss = null;
    let hazards = [];

    // Shared geometries for boss hazards
    const boulderGeo = new THREE.DodecahedronGeometry(1.05, 1);
    const pillarGeo = new THREE.ConeGeometry(0.78, 4.4, 6);
    const orbGeo = new THREE.SphereGeometry(0.45, 10, 10);
    const meteorGeo = new THREE.DodecahedronGeometry(0.9, 0);
    const ringGeo = new THREE.RingGeometry(0.7, 1.0, 28);
    const discGeo = new THREE.CircleGeometry(1.0, 28);

    function clearHazards() {
      for (let i = 0; i < hazards.length; i++) {
        if (hazards[i].mesh) hazardsGroup.remove(hazards[i].mesh);
      }
      hazards = [];
      ctx.setPlayerSlow(1.0);
    }

    function clearBoss() {
      clearHazards();
      while (bossGroup.children.length > 0) {
        bossGroup.remove(bossGroup.children[0]);
      }
      activeBoss = null;
    }

    function getAccentHex(skillType) {
      if (skillType === "titan") return 0xffc400;
      if (skillType === "frost") return 0x38e0ff;
      if (skillType === "venom") return 0x55ff3b;
      if (skillType === "lava") return 0xff5a00;
      return 0xff2255;
    }

    function spawnBoss(stage, tex, bossHpOverride, aggressionMult) {
      const scaledHp = Math.round(bossHpOverride || stage.bossHp || stage.bossBaseHp || 480000);
      const aggr = aggressionMult || 1.0;
      clearBoss();

      const accentHex = getAccentHex(stage.bossSkillType);
      const rig = new THREE.Group();
      rig.position.set(0, 0, -48);

      // Ground shadow
      const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.42, depthWrite: false });
      const shadow = new THREE.Mesh(new THREE.CircleGeometry(2.8, 24), shadowMat);
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.04;
      rig.add(shadow);

      // Rotating elemental aura ring
      const auraMat = new THREE.MeshBasicMaterial({ color: accentHex, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
      const auraRing = new THREE.Mesh(new THREE.RingGeometry(2.35, 2.95, 32), auraMat);
      auraRing.rotation.x = -Math.PI / 2;
      auraRing.position.y = 0.08;
      rig.add(auraRing);

      // Charge telegraph orb in front of Boss
      const chargeMat = new THREE.MeshBasicMaterial({ color: accentHex, transparent: true, opacity: 0.0 });
      const chargeOrb = new THREE.Mesh(new THREE.SphereGeometry(0.95, 14, 14), chargeMat);
      chargeOrb.position.set(0, 3.0, 1.1);
      rig.add(chargeOrb);

      // Shield bubble (shown when shield active)
      const shieldMat = new THREE.MeshBasicMaterial({ color: 0x38e8ff, transparent: true, opacity: 0.28, wireframe: true });
      const shieldSphere = new THREE.Mesh(new THREE.SphereGeometry(3.4, 16, 12), shieldMat);
      shieldSphere.position.set(0, 3.1, 0);
      shieldSphere.visible = false;
      rig.add(shieldSphere);

      // Orbiting elemental satellites (makes Boss clearly animated 3D presence)
      const orbitGroup = new THREE.Group();
      orbitGroup.position.set(0, 3.2, 0);
      const satMat = new THREE.MeshBasicMaterial({ color: accentHex });
      const satGeo = stage.bossSkillType === "frost"
        ? new THREE.OctahedronGeometry(0.42, 0)
        : stage.bossSkillType === "titan"
        ? new THREE.BoxGeometry(0.55, 0.55, 0.55)
        : new THREE.SphereGeometry(0.36, 10, 10);
      for (let i = 0; i < 4; i++) {
        const sat = new THREE.Mesh(satGeo, satMat);
        const ang = (i / 4) * Math.PI * 2;
        sat.position.set(Math.cos(ang) * 3.1, Math.sin(ang) * 0.65, Math.sin(ang) * 1.4);
        orbitGroup.add(sat);
      }
      rig.add(orbitGroup);

      // Boss Billboard Sprite Plane
      const spriteMat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        alphaTest: 0.12,
        side: THREE.DoubleSide,
      });
      const spriteMesh = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 6.8), spriteMat);
      spriteMesh.position.set(0, 3.35, 0);
      rig.add(spriteMesh);

      bossGroup.add(rig);

      activeBoss = {
        stage: stage,
        skillType: stage.bossSkillType,
        accentHex: accentHex,
        rig: rig,
        spriteMesh: spriteMesh,
        spriteMat: spriteMat,
        auraRing: auraRing,
        auraMat: auraMat,
        chargeOrb: chargeOrb,
        chargeMat: chargeMat,
        shieldSphere: shieldSphere,
        orbitGroup: orbitGroup,
        hp: scaledHp,
        maxHp: scaledHp,
        aggression: aggr,
        shieldHp: 0,
        maxShieldHp: 0,
        shieldTriggered: false,
        phase: 1,
        x: 0,
        z: -48,
        arrived: false,
        animState: "idle", // idle | windup | attack | phase_shift
        animTimer: 0,
        hitFlash: 0,
        skillCooldown: 2.2,
        skillIndex: 0,
        pendingSkill: null,
        reinforceTimer: 3.4,
        time: 0,
      };

      return activeBoss;
    }

    function damageBoss(dmg) {
      if (!activeBoss || activeBoss.hp <= 0) return { killed: false, shieldBroken: false };
      activeBoss.hitFlash = 0.09;
      let shieldBroken = false;

      if (activeBoss.shieldHp > 0) {
        activeBoss.shieldHp -= dmg;
        if (activeBoss.shieldHp <= 0) {
          activeBoss.shieldHp = 0;
          activeBoss.shieldSphere.visible = false;
          shieldBroken = true;
          ctx.spawnCallout("护盾击碎！", 0, 4.4, activeBoss.z, "blue");
          ctx.addShake(0.35);
        }
        return { killed: false, shieldBroken: shieldBroken };
      }

      activeBoss.hp = Math.max(0, activeBoss.hp - dmg);

      // Phase / Shield checks
      const ratio = activeBoss.hp / activeBoss.maxHp;
      if (activeBoss.skillType === "overlord") {
        if (activeBoss.phase === 1 && ratio <= 0.66) {
          activeBoss.phase = 2;
          triggerPhaseShift("二阶段 · 猩红激光扫射！", 0.14);
        } else if (activeBoss.phase === 2 && ratio <= 0.33) {
          activeBoss.phase = 3;
          triggerPhaseShift("三阶段 · 终末狂暴！", 0.18);
        }
      } else if (!activeBoss.shieldTriggered && ratio <= activeBoss.stage.shieldThreshold && activeBoss.hp > 0) {
        activeBoss.shieldTriggered = true;
        activeBoss.maxShieldHp = Math.round(activeBoss.maxHp * 0.22);
        activeBoss.shieldHp = activeBoss.maxShieldHp;
        activeBoss.shieldSphere.visible = true;
        activeBoss.animState = "phase_shift";
        activeBoss.animTimer = 0.65;
        ctx.spawnCallout("护盾激活！集火破盾", 0, 4.8, activeBoss.z, "blue");
        ctx.addShake(0.32);
      }

      return { killed: activeBoss.hp <= 0, shieldBroken: shieldBroken };
    }

    function triggerPhaseShift(msg, shieldFrac) {
      activeBoss.animState = "phase_shift";
      activeBoss.animTimer = 0.75;
      activeBoss.maxShieldHp = Math.round(activeBoss.maxHp * shieldFrac);
      activeBoss.shieldHp = activeBoss.maxShieldHp;
      activeBoss.shieldSphere.visible = true;
      ctx.spawnCallout(msg, 0, 5.0, activeBoss.z, "gold");
      ctx.showTelegraph("⚠️ " + msg, 2.4);
      ctx.addShake(0.45);
    }

    // ---- Skill Spawners (5 Completely Distinct Boss Kits) ----

    // 1A: Titan Ground Slam (circular shockwave zone)
    function spawnTitanSlam(targetX) {
      const x = Math.max(-3.0, Math.min(3.0, targetX));
      const z = ctx.PLAYER_Z;
      const radius = 2.35;

      const g = new THREE.Group();
      const fillMat = new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false });
      const fill = new THREE.Mesh(discGeo, fillMat);
      fill.rotation.x = -Math.PI / 2;
      fill.scale.set(radius, radius, 1);
      fill.position.set(x, 0.09, z);
      g.add(fill);

      const borderMat = new THREE.MeshBasicMaterial({ color: 0xffd000, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false });
      const border = new THREE.Mesh(ringGeo, borderMat);
      border.rotation.x = -Math.PI / 2;
      border.scale.set(radius, radius, 1);
      border.position.set(x, 0.11, z);
      g.add(border);

      hazardsGroup.add(g);
      ctx.showTelegraph("⚠️ 黄金泰坦 · 重锤砸地！躲避红圈", 1.35);

      hazards.push({
        type: "circle_slam",
        mesh: g,
        fill: fill,
        fillMat: fillMat,
        border: border,
        x: x,
        z: z,
        radius: radius,
        timer: 1.25,
        maxTime: 1.25,
        detonated: false,
        lethality: 0.55,
      });
    }

    // 1B: Titan Rolling Boulders (lanes with clear dodgeable gaps)
    function spawnTitanBoulders() {
      const gapLane = Math.floor(Math.random() * 3); // 0=left, 1=mid, 2=right
      const laneXs = [-2.9, 0, 2.9];
      ctx.showTelegraph("⚠️ 黄金泰坦 · 巨石滚压！找缝躲避", 1.6);

      for (let i = 0; i < 3; i++) {
        if (i === gapLane) continue;
        const bx = laneXs[i];
        const g = new THREE.Group();
        const mat = new THREE.MeshLambertMaterial({ color: 0xb88948 });
        const rock = new THREE.Mesh(boulderGeo, mat);
        rock.position.y = 1.05;
        g.add(rock);

        // Lane warning strip
        const stripMat = new THREE.MeshBasicMaterial({ color: 0xff5500, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false });
        const strip = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 14), stripMat);
        strip.rotation.x = -Math.PI / 2;
        strip.position.set(0, 0.06, 7);
        g.add(strip);

        g.position.set(bx, 0, activeBoss.z + 2.2);
        hazardsGroup.add(g);

        hazards.push({
          type: "boulder",
          mesh: g,
          rock: rock,
          x: bx,
          z: activeBoss.z + 2.2,
          radius: 1.15,
          speed: 14.5,
          hitCooldown: 0,
          lethality: 0.45,
        });
      }
    }

    // 2A: Frost Staggered Ice Pillars (narrow columns)
    function spawnFrostPillars() {
      ctx.showTelegraph("⚠️ 冰霜巨魔 · 错落冰柱封路！", 1.4);
      const offsets = [-3.2, -0.6, 2.2];
      const shift = (Math.random() - 0.5) * 1.1;
      for (let i = 0; i < offsets.length; i++) {
        const px = Math.max(-3.6, Math.min(3.6, offsets[i] + shift));
        const pz = ctx.PLAYER_Z + (i - 1) * 0.6;
        const radius = 1.12;

        const g = new THREE.Group();
        const discMat = new THREE.MeshBasicMaterial({ color: 0x38e8ff, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false });
        const disc = new THREE.Mesh(discGeo, discMat);
        disc.rotation.x = -Math.PI / 2;
        disc.scale.set(radius, radius, 1);
        disc.position.set(px, 0.09, pz);
        g.add(disc);

        const spikeMat = new THREE.MeshLambertMaterial({ color: 0x8ef2ff, emissive: 0x0e4d70 });
        const spike = new THREE.Mesh(pillarGeo, spikeMat);
        spike.position.set(px, -2.5, pz);
        g.add(spike);

        hazardsGroup.add(g);
        hazards.push({
          type: "ice_pillar",
          mesh: g,
          spike: spike,
          discMat: discMat,
          x: px,
          z: pz,
          radius: radius,
          timer: 1.15 + i * 0.14,
          erupted: false,
          life: 0.75,
          lethality: 0.50,
        });
      }
    }

    // 2B: Frost Blizzard Slow Zone
    function spawnBlizzardZone(targetX) {
      const bx = Math.max(-2.2, Math.min(2.2, targetX));
      const halfW = 2.55;
      const g = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({ color: 0x5ceeff, transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false });
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(halfW * 2, 7.5), mat);
      plane.rotation.x = -Math.PI / 2;
      plane.position.set(bx, 0.07, ctx.PLAYER_Z);
      g.add(plane);

      const borderMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false });
      const edgeL = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 7.5), borderMat);
      edgeL.rotation.x = -Math.PI / 2;
      edgeL.position.set(bx - halfW, 0.09, ctx.PLAYER_Z);
      g.add(edgeL);
      const edgeR = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 7.5), borderMat);
      edgeR.rotation.x = -Math.PI / 2;
      edgeR.position.set(bx + halfW, 0.09, ctx.PLAYER_Z);
      g.add(edgeR);

      hazardsGroup.add(g);
      ctx.showTelegraph("❄️ 冰霜巨魔 · 暴风雪减速带！", 2.0);

      hazards.push({
        type: "blizzard",
        mesh: g,
        mat: mat,
        x: bx,
        z: ctx.PLAYER_Z,
        halfW: halfW,
        halfZ: 3.75,
        life: 4.5,
        tickTimer: 0.45,
        lethality: 0.14,
      });
    }

    // 3A: Venom Arcing Acid Globs -> Persistent 5s Poison Pools
    function spawnVenomGlobs(targetX) {
      ctx.showTelegraph("☠️ 毒液母巢 · 酸液毒潭！避开绿区", 1.8);
      const targets = [
        Math.max(-3.3, Math.min(3.3, targetX)),
        Math.max(-3.3, Math.min(3.3, targetX + (targetX > 0 ? -3.1 : 3.1))),
      ];

      for (let i = 0; i < targets.length; i++) {
        const tx = targets[i];
        const tz = ctx.PLAYER_Z + (i === 0 ? 0 : -1.2);
        const g = new THREE.Group();
        const globMat = new THREE.MeshBasicMaterial({ color: 0x6dff33 });
        const glob = new THREE.Mesh(orbGeo, globMat);
        glob.scale.setScalar(1.3);
        g.add(glob);

        // Landing ring preview
        const ringMat = new THREE.MeshBasicMaterial({ color: 0x55ff33, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.scale.set(1.75, 1.75, 1);
        ring.position.set(tx, 0.08, tz);
        g.add(ring);

        hazardsGroup.add(g);
        hazards.push({
          type: "acid_glob",
          mesh: g,
          glob: glob,
          ring: ring,
          startX: activeBoss.x,
          startZ: activeBoss.z + 1.0,
          targetX: tx,
          targetZ: tz,
          t: 0,
          duration: 0.85 + i * 0.18,
          poolRadius: 1.85,
        });
      }
    }

    function createPoisonPool(x, z, radius) {
      const g = new THREE.Group();
      const poolMat = new THREE.MeshBasicMaterial({ color: 0x45ff22, transparent: true, opacity: 0.46, side: THREE.DoubleSide, depthWrite: false });
      const disc = new THREE.Mesh(discGeo, poolMat);
      disc.rotation.x = -Math.PI / 2;
      disc.scale.set(radius, radius, 1);
      disc.position.set(x, 0.08, z);
      g.add(disc);

      const rimMat = new THREE.MeshBasicMaterial({ color: 0xc4ff33, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
      const rim = new THREE.Mesh(ringGeo, rimMat);
      rim.rotation.x = -Math.PI / 2;
      rim.scale.set(radius, radius, 1);
      rim.position.set(x, 0.10, z);
      g.add(rim);

      hazardsGroup.add(g);
      hazards.push({
        type: "poison_pool",
        mesh: g,
        poolMat: poolMat,
        rim: rim,
        x: x,
        z: z,
        radius: radius,
        life: 5.0,
        tickTimer: 0.35,
        lethality: 0.22,
      });
    }

    // 4A: Lava Advancing Firewall with 1 Clear Safe Gap
    function spawnAdvancingFirewall() {
      const gapWidth = 2.45;
      const gapX = -2.4 + Math.random() * 4.8;
      ctx.showTelegraph("🔥 熔岩火墙推进！快速对准绿色缺口", 2.0);

      const g = new THREE.Group();
      const leftEdge = -ROAD_HALF;
      const rightEdge = ROAD_HALF;
      const gapL = Math.max(leftEdge, gapX - gapWidth / 2);
      const gapR = Math.min(rightEdge, gapX + gapWidth / 2);

      const fireMat = new THREE.MeshBasicMaterial({ color: 0xff4500, transparent: true, opacity: 0.88 });
      const coreMat = new THREE.MeshBasicMaterial({ color: 0xffd000, transparent: true, opacity: 0.92 });

      function addFireSegment(x0, x1) {
        const w = x1 - x0;
        if (w <= 0.15) return;
        const cx = (x0 + x1) * 0.5;
        const wall = new THREE.Mesh(new THREE.BoxGeometry(w, 2.2, 0.85), fireMat);
        wall.position.set(cx, 1.1, 0);
        g.add(wall);
        const core = new THREE.Mesh(new THREE.BoxGeometry(w, 0.9, 1.05), coreMat);
        core.position.set(cx, 0.5, 0);
        g.add(core);
      }

      addFireSegment(leftEdge, gapL);
      addFireSegment(gapR, rightEdge);

      // Clear green safe-gap floor marker
      const safeMat = new THREE.MeshBasicMaterial({ color: 0x38ff7a, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });
      const safeFloor = new THREE.Mesh(new THREE.PlaneGeometry(gapWidth - 0.15, 2.6), safeMat);
      safeFloor.rotation.x = -Math.PI / 2;
      safeFloor.position.set(gapX, 0.11, 0);
      g.add(safeFloor);

      g.position.set(0, 0, activeBoss.z + 2.0);
      hazardsGroup.add(g);

      hazards.push({
        type: "firewall",
        mesh: g,
        z: activeBoss.z + 2.0,
        speed: 9.2,
        gapL: gapL,
        gapR: gapR,
        gapX: gapX,
        halfZ: 0.72,
        hitCooldown: 0,
        lethality: 0.48,
      });
    }

    // 4B / 5: Meteor Strikes
    function spawnMeteors(count) {
      ctx.showTelegraph("☄️ 陨石点名轰炸！走位闪避", 1.5);
      for (let i = 0; i < count; i++) {
        const mx = i === 0
          ? Math.max(-3.4, Math.min(3.4, ctx.getPlayerX() + (Math.random() - 0.5) * 1.2))
          : -3.4 + Math.random() * 6.8;
        const mz = ctx.PLAYER_Z + (Math.random() - 0.5) * 2.0;
        const radius = 1.65;

        const g = new THREE.Group();
        const discMat = new THREE.MeshBasicMaterial({ color: 0xff3300, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false });
        const disc = new THREE.Mesh(discGeo, discMat);
        disc.rotation.x = -Math.PI / 2;
        disc.scale.set(radius, radius, 1);
        disc.position.set(mx, 0.09, mz);
        g.add(disc);

        const rockMat = new THREE.MeshBasicMaterial({ color: 0xff6a00 });
        const rock = new THREE.Mesh(meteorGeo, rockMat);
        rock.position.set(mx, 14, mz);
        g.add(rock);

        hazardsGroup.add(g);
        hazards.push({
          type: "meteor",
          mesh: g,
          rock: rock,
          discMat: discMat,
          x: mx,
          z: mz,
          radius: radius,
          timer: 1.05 + i * 0.22,
          maxTime: 1.05 + i * 0.22,
          detonated: false,
          lethality: 0.52,
        });
      }
    }

    // 5B: Overlord Sweeping Crimson Laser
    function spawnSweepingLaser(fast) {
      const startLeft = Math.random() > 0.5;
      const startX = startLeft ? -4.2 : 4.2;
      const endX = startLeft ? 4.2 : -4.2;
      ctx.showTelegraph("⚡ 末日霸主 · 猩红激光横扫！", 2.2);

      const g = new THREE.Group();
      const beamLen = 28;
      const outerMat = new THREE.MeshBasicMaterial({ color: 0xff1144, transparent: true, opacity: 0.65 });
      const innerMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.92 });
      const outer = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.7, beamLen), outerMat);
      outer.position.set(0, 0.65, beamLen * 0.5);
      g.add(outer);
      const inner = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, beamLen), innerMat);
      inner.position.set(0, 0.65, beamLen * 0.5);
      g.add(inner);

      g.position.set(startX, 0, activeBoss.z + 1.2);
      hazardsGroup.add(g);

      hazards.push({
        type: "laser_sweep",
        mesh: g,
        x: startX,
        startX: startX,
        endX: endX,
        halfW: 0.75,
        t: 0,
        duration: fast ? 2.1 : 2.9,
        tickTimer: 0,
        lethality: 0.34,
      });
    }

    function executeBossSkill() {
      if (!activeBoss) return;
      const px = ctx.getPlayerX();
      const idx = activeBoss.skillIndex++;
      const type = activeBoss.skillType;

      if (type === "titan") {
        if (idx % 2 === 0) spawnTitanSlam(px);
        else spawnTitanBoulders();
      } else if (type === "frost") {
        if (idx % 2 === 0) spawnFrostPillars();
        else spawnBlizzardZone(px);
      } else if (type === "venom") {
        if (idx % 2 === 0) spawnVenomGlobs(px);
        else {
          ctx.showTelegraph("☠️ 毒液母巢 · 自爆毒囊潮！", 1.5);
          ctx.spawnBossReinforcements("bomber", 7);
        }
      } else if (type === "lava") {
        if (idx % 2 === 0) spawnAdvancingFirewall();
        else spawnMeteors(3);
      } else if (type === "overlord") {
        if (activeBoss.phase === 1) {
          if (idx % 2 === 0) {
            spawnTitanSlam(px - 1.3);
            spawnTitanSlam(px + 1.3);
          } else {
            ctx.showTelegraph("🛡️ 末日霸主 · 召唤盾卫方阵！", 1.6);
            ctx.spawnBossReinforcements("shield", 4);
          }
        } else if (activeBoss.phase === 2) {
          if (idx % 2 === 0) spawnSweepingLaser(false);
          else spawnMeteors(3);
        } else {
          if (idx % 3 === 0) spawnSweepingLaser(true);
          else if (idx % 3 === 1) spawnAdvancingFirewall();
          else {
            spawnMeteors(4);
            ctx.spawnBossReinforcements("walker", 8);
          }
        }
      }
    }

    function update(dt) {
      if (!activeBoss) return;
      activeBoss.time += dt;

      // Approach animation
      if (!activeBoss.arrived) {
        activeBoss.z += 16 * dt;
        if (activeBoss.z >= BOSS_HOME_Z) {
          activeBoss.z = BOSS_HOME_Z;
          activeBoss.arrived = true;
        }
      } else {
        // Gentle menacing lateral tracking
        const desiredX = Math.max(-1.8, Math.min(1.8, ctx.getPlayerX() * 0.35));
        activeBoss.x += (desiredX - activeBoss.x) * Math.min(1, dt * 1.4);
      }

      // Multi-state Boss animation
      const t = activeBoss.time;
      let scaleX = 1 + Math.sin(t * 4.2) * 0.045;
      let scaleY = 1 - Math.sin(t * 4.2) * 0.045;
      let bobY = Math.abs(Math.sin(t * 4.2)) * 0.32;
      let lungeZ = 0;
      let rotZ = Math.sin(t * 2.1) * 0.04;

      if (activeBoss.animState === "windup") {
        activeBoss.animTimer -= dt;
        const p = Math.max(0, 1 - activeBoss.animTimer / 0.65);
        bobY += 0.55 * p;
        scaleX = 0.92;
        scaleY = 1.12;
        rotZ = Math.sin(t * 36) * 0.06;
        activeBoss.chargeMat.opacity = 0.35 + p * 0.55;
        activeBoss.chargeOrb.scale.setScalar(0.6 + p * 0.9);
        if (activeBoss.animTimer <= 0) {
          activeBoss.animState = "attack";
          activeBoss.animTimer = 0.36;
          activeBoss.chargeMat.opacity = 0;
          executeBossSkill();
          ctx.addShake(0.24);
        }
      } else if (activeBoss.animState === "attack") {
        activeBoss.animTimer -= dt;
        const p = Math.max(0, activeBoss.animTimer / 0.36);
        lungeZ = Math.sin(p * Math.PI) * 1.6;
        scaleX = 1.22;
        scaleY = 0.80;
        if (activeBoss.animTimer <= 0) {
          activeBoss.animState = "idle";
        }
      } else if (activeBoss.animState === "phase_shift") {
        activeBoss.animTimer -= dt;
        bobY += 0.9 * Math.sin((activeBoss.animTimer / 0.75) * Math.PI);
        scaleX = 1.18;
        scaleY = 1.18;
        if (activeBoss.animTimer <= 0) {
          activeBoss.animState = "idle";
        }
      }

      activeBoss.rig.position.set(activeBoss.x, 0, activeBoss.z + lungeZ);
      activeBoss.spriteMesh.position.y = 3.35 + bobY;
      activeBoss.spriteMesh.scale.set(scaleX, scaleY, 1);
      activeBoss.spriteMesh.rotation.z = rotZ;
      activeBoss.auraRing.rotation.z += dt * 1.4;
      activeBoss.orbitGroup.rotation.y += dt * (activeBoss.animState === "windup" ? 4.8 : 1.7);
      activeBoss.shieldSphere.rotation.y -= dt * 1.2;

      if (activeBoss.hitFlash > 0) {
        activeBoss.hitFlash -= dt;
        activeBoss.spriteMat.color.setRGB(2.4, 2.4, 2.4);
      } else if (activeBoss.animState === "windup") {
        activeBoss.spriteMat.color.setHex(activeBoss.accentHex);
      } else {
        activeBoss.spriteMat.color.setRGB(1, 1, 1);
      }

      // Skill cadence once arrived
      if (activeBoss.arrived && activeBoss.hp > 0) {
        activeBoss.skillCooldown -= dt;
        if (activeBoss.skillCooldown <= 0 && activeBoss.animState === "idle") {
          activeBoss.animState = "windup";
          activeBoss.animTimer = 0.65;
          const baseCd = Math.max(1.75, (activeBoss.skillType === "overlord" && activeBoss.phase === 3 ? 2.5 : 3.4) / (activeBoss.aggression || 1.0));
          activeBoss.skillCooldown = baseCd;
        }

        // Ongoing dense zombie reinforcements during Boss fight
        activeBoss.reinforceTimer -= dt;
        if (activeBoss.reinforceTimer <= 0) {
          activeBoss.reinforceTimer = Math.max(1.6, 3.0 / (activeBoss.aggression || 1.0));
          ctx.spawnBossReinforcements("walker", 6);
        }
      }

      // Update active hazards & check TRUE per-trooper collisions
      let inBlizzard = false;

      for (let i = hazards.length - 1; i >= 0; i--) {
        const h = hazards[i];

        if (h.type === "circle_slam") {
          h.timer -= dt;
          const prog = 1 - Math.max(0, h.timer / h.maxTime);
          h.fillMat.opacity = 0.22 + prog * 0.45;
          if (h.timer <= 0 && !h.detonated) {
            h.detonated = true;
            ctx.addShake(0.32);
            ctx.spawnExplosionFX(h.x, 0.4, h.z, 0xffaa00, 14);
            ctx.applyFormationHazard(function (tx, tz) {
              const dx = tx - h.x;
              const dz = tz - h.z;
              return dx * dx + dz * dz <= h.radius * h.radius;
            }, h.lethality, "重锤命中！");
            hazardsGroup.remove(h.mesh);
            hazards.splice(i, 1);
          }
        } else if (h.type === "boulder") {
          h.z += h.speed * dt;
          h.mesh.position.z = h.z;
          h.rock.rotation.x += 7.5 * dt;
          if (h.hitCooldown > 0) h.hitCooldown -= dt;
          if (h.hitCooldown <= 0 && Math.abs(h.z - ctx.PLAYER_Z) < 2.2) {
            const hitCount = ctx.applyFormationHazard(function (tx, tz) {
              const dx = tx - h.x;
              const dz = tz - h.z;
              return dx * dx + dz * dz <= (h.radius + 0.35) * (h.radius + 0.35);
            }, h.lethality, "巨石碾压！");
            if (hitCount > 0) h.hitCooldown = 0.45;
          }
          if (h.z > ctx.PLAYER_Z + 8) {
            hazardsGroup.remove(h.mesh);
            hazards.splice(i, 1);
          }
        } else if (h.type === "ice_pillar") {
          if (!h.erupted) {
            h.timer -= dt;
            if (h.timer <= 0) {
              h.erupted = true;
              h.spike.position.y = 2.0;
              ctx.addShake(0.2);
              ctx.applyFormationHazard(function (tx, tz) {
                const dx = tx - h.x;
                const dz = tz - h.z;
                return dx * dx + dz * dz <= h.radius * h.radius;
              }, h.lethality, "冰柱穿刺！");
            }
          } else {
            h.life -= dt;
            if (h.life <= 0) {
              hazardsGroup.remove(h.mesh);
              hazards.splice(i, 1);
            }
          }
        } else if (h.type === "blizzard") {
          h.life -= dt;
          h.mat.opacity = 0.22 + Math.sin(activeBoss.time * 8) * 0.06;
          // Check if player formation is inside blizzard for slow
          if (Math.abs(ctx.getPlayerX() - h.x) <= h.halfW + 0.6) {
            inBlizzard = true;
          }
          h.tickTimer -= dt;
          if (h.tickTimer <= 0) {
            h.tickTimer = 0.55;
            ctx.applyFormationHazard(function (tx, tz) {
              return Math.abs(tx - h.x) <= h.halfW && Math.abs(tz - h.z) <= h.halfZ;
            }, h.lethality, "暴雪冻伤！");
          }
          if (h.life <= 0) {
            hazardsGroup.remove(h.mesh);
            hazards.splice(i, 1);
          }
        } else if (h.type === "acid_glob") {
          h.t += dt / h.duration;
          const u = Math.min(1, h.t);
          const gx = h.startX + (h.targetX - h.startX) * u;
          const gz = h.startZ + (h.targetZ - h.startZ) * u;
          const gy = 3.2 * (1 - u) + Math.sin(u * Math.PI) * 5.2;
          h.glob.position.set(gx, gy, gz);
          if (u >= 1) {
            ctx.spawnExplosionFX(h.targetX, 0.3, h.targetZ, 0x55ff33, 10);
            createPoisonPool(h.targetX, h.targetZ, h.poolRadius);
            hazardsGroup.remove(h.mesh);
            hazards.splice(i, 1);
          }
        } else if (h.type === "poison_pool") {
          h.life -= dt;
          h.poolMat.opacity = Math.min(0.48, h.life * 0.35) + Math.sin(activeBoss.time * 10) * 0.05;
          h.tickTimer -= dt;
          if (h.tickTimer <= 0) {
            h.tickTimer = 0.5;
            ctx.applyFormationHazard(function (tx, tz) {
              const dx = tx - h.x;
              const dz = tz - h.z;
              return dx * dx + dz * dz <= h.radius * h.radius;
            }, h.lethality, "酸液腐蚀！");
          }
          if (h.life <= 0) {
            hazardsGroup.remove(h.mesh);
            hazards.splice(i, 1);
          }
        } else if (h.type === "firewall") {
          h.z += h.speed * dt;
          h.mesh.position.z = h.z;
          if (h.hitCooldown > 0) h.hitCooldown -= dt;
          if (h.hitCooldown <= 0 && Math.abs(h.z - ctx.PLAYER_Z) < 1.8) {
            const hitCount = ctx.applyFormationHazard(function (tx, tz) {
              if (Math.abs(tz - h.z) > h.halfZ + 0.35) return false;
              // Hit if trooper X is OUTSIDE the safe gap [gapL, gapR]
              return tx < h.gapL || tx > h.gapR;
            }, h.lethality, "火墙灼伤！");
            if (hitCount > 0) h.hitCooldown = 0.35;
          }
          if (h.z > ctx.PLAYER_Z + 8) {
            hazardsGroup.remove(h.mesh);
            hazards.splice(i, 1);
          }
        } else if (h.type === "meteor") {
          h.timer -= dt;
          const frac = Math.max(0, h.timer / h.maxTime);
          h.rock.position.y = 0.6 + frac * 14;
          h.rock.rotation.x += 5 * dt;
          h.rock.rotation.z += 4 * dt;
          if (h.timer <= 0 && !h.detonated) {
            h.detonated = true;
            ctx.addShake(0.28);
            ctx.spawnExplosionFX(h.x, 0.5, h.z, 0xff5500, 12);
            ctx.applyFormationHazard(function (tx, tz) {
              const dx = tx - h.x;
              const dz = tz - h.z;
              return dx * dx + dz * dz <= h.radius * h.radius;
            }, h.lethality, "陨石轰击！");
            hazardsGroup.remove(h.mesh);
            hazards.splice(i, 1);
          }
        } else if (h.type === "laser_sweep") {
          h.t += dt / h.duration;
          const u = Math.min(1, h.t);
          h.x = h.startX + (h.endX - h.startX) * u;
          h.mesh.position.x = h.x;
          h.tickTimer -= dt;
          if (h.tickTimer <= 0) {
            h.tickTimer = 0.16;
            ctx.applyFormationHazard(function (tx) {
              return Math.abs(tx - h.x) <= h.halfW;
            }, h.lethality, "激光灼烧！");
          }
          if (u >= 1) {
            hazardsGroup.remove(h.mesh);
            hazards.splice(i, 1);
          }
        }
      }

      ctx.setPlayerSlow(inBlizzard ? 0.55 : 1.0);
    }

    return {
      spawnBoss: spawnBoss,
      damageBoss: damageBoss,
      update: update,
      clearBoss: clearBoss,
      clearHazards: clearHazards,
      getActiveBoss: function () { return activeBoss; },
      getHazards: function () { return hazards; },
      triggerSkillNow: function () {
        if (activeBoss) {
          activeBoss.arrived = true;
          activeBoss.z = BOSS_HOME_Z;
          executeBossSkill();
        }
      },
      spawnFirewallNow: function () {
        if (activeBoss) {
          activeBoss.arrived = true;
          activeBoss.z = BOSS_HOME_Z;
          spawnAdvancingFirewall();
        }
      },
      spawnPoisonNow: function () {
        if (activeBoss) {
          activeBoss.arrived = true;
          activeBoss.z = BOSS_HOME_Z;
          createPoisonPool(-1.4, ctx.PLAYER_Z, 1.9);
          createPoisonPool(1.8, ctx.PLAYER_Z - 1.0, 1.85);
        }
      },
    };
  }

  window.ZRBosses = {
    createBossController: createBossController,
  };
})();
