(function () {
  const MODES = [
    { id: "easy", label: "EASY (Light Mode)", desc: "Bright visibility, lighter fog, gentler enemies.", hemi: 1.55, dir: 1.65, fog: 0.006, flash: 1.2, hp: 0.8, spd: 0.85, dmg: 0.75, tint: 1.25 },
    { id: "hard", label: "HARD (Dark Mode)", desc: "Deep shadows, tougher monsters, stronger NVG beam.", hemi: 0.45, dir: 0.55, fog: 0.015, flash: 3.6, hp: 1.25, spd: 1.15, dmg: 1.25, tint: 0.65 },
    { id: "impossible", label: "IMPOSSIBLE (Darkest Mode)", desc: "Pitch-black apocalypse, tight beam, lethal swarms.", hemi: 0.14, dir: 0.18, fog: 0.025, flash: 5.5, hp: 1.65, spd: 1.32, dmg: 1.65, tint: 0.35 }
  ];

  const MAPS = [
    { name: "Ruined Block", faction: "Blood Mutants", ground: 0x1e293b, fog: 0x0f172a, accent: 0xef4444, swatch: "linear-gradient(90deg,#1e293b,#ef4444)" },
    { name: "Scorched Wasteland", faction: "Ash Fiends", ground: 0x3b1d14, fog: 0x1f0e0a, accent: 0xf97316, swatch: "linear-gradient(90deg,#3b1d14,#f97316)" },
    { name: "Frozen Bunker", faction: "Frost Crawlers", ground: 0x243b4a, fog: 0x0f1d26, accent: 0x38bdf8, swatch: "linear-gradient(90deg,#243b4a,#38bdf8)" },
    { name: "Toxic Swamp", faction: "Bile Spawn", ground: 0x18332a, fog: 0x0a1712, accent: 0x84cc16, swatch: "linear-gradient(90deg,#18332a,#84cc16)" },
    { name: "Cyber District", faction: "Void Horrors", ground: 0x1b1636, fog: 0x0b081a, accent: 0xe879f9, swatch: "linear-gradient(90deg,#1b1636,#e879f9)" },
    { name: "Desert Outpost", faction: "Dune Beasts", ground: 0x4a3b24, fog: 0x241c10, accent: 0xfacc15, swatch: "linear-gradient(90deg,#4a3b24,#facc15)" },
    { name: "Volcanic Caldera", faction: "Obsidian Brood", ground: 0x291114, fog: 0x120608, accent: 0xf43f5e, swatch: "linear-gradient(90deg,#291114,#f43f5e)" },
    { name: "Broken Highway", faction: "Plague Stalkers", ground: 0x272a30, fog: 0x111317, accent: 0xfb923c, swatch: "linear-gradient(90deg,#272a30,#60a5fa)" },
    { name: "Reactor Core", faction: "Rad Ghouls", ground: 0x162b2d, fog: 0x081416, accent: 0xc084fc, swatch: "linear-gradient(90deg,#162b2d,#c084fc)" },
    { name: "Midnight Courtyard", faction: "Nightmare Spawn", ground: 0x1f1d2b, fog: 0x0d0c14, accent: 0xf43f5e, swatch: "linear-gradient(90deg,#1f1d2b,#ef4444)" }
  ];

  const WEAPONS = [
    { id: "pistol", name: "Pistol", cost: 0, rate: 0.24, dmg: 22, speed: 58, spread: 0.03, pellets: 1, color: 0x34d399 },
    { id: "rifle", name: "Assault Rifle", cost: 60, rate: 0.12, dmg: 18, speed: 66, spread: 0.05, pellets: 1, color: 0x60a5fa },
    { id: "shotgun", name: "Shotgun", cost: 100, rate: 0.65, dmg: 16, speed: 52, spread: 0.22, pellets: 5, color: 0xfbbf24 },
    { id: "sniper", name: "Heavy Sniper", cost: 140, rate: 0.85, dmg: 95, speed: 96, spread: 0.005, pellets: 1, color: 0x38bdf8 },
    { id: "rocket", name: "Rocket Launcher", cost: 180, rate: 0.95, dmg: 135, speed: 40, spread: 0.02, pellets: 1, explosive: true, color: 0xf97316 }
  ];

  const UNIT_SHOP = [
    { id: "u_pistol", name: "Hire Pistol Scout", cost: 45, role: "pistol", color: 0x34d399 },
    { id: "u_rifle", name: "Hire Rifle Trooper", cost: 80, role: "rifle", color: 0x60a5fa },
    { id: "u_shotgun", name: "Hire Shotgun Breacher", cost: 120, role: "shotgun", color: 0xfbbf24 },
    { id: "u_sniper", name: "Hire Sniper Marksman", cost: 160, role: "sniper", color: 0x38bdf8 },
    { id: "u_rocket", name: "Hire Rocket Specialist", cost: 220, role: "rocket", color: 0xf97316 },
    { id: "heal", name: "Field Medic Kit (+40 HP)", cost: 50, action: "heal" }
  ];

  const canvas = document.getElementById("gameCanvas");
  const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.5, 260);
  camera.position.set(0, 44, 24);
  camera.lookAt(0, 0, 0);

  const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.85);
  scene.add(hemiLight);
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.1);
  dirLight.position.set(25, 50, 20);
  dirLight.castShadow = true;
  scene.add(dirLight);

  const nvgSpot = new THREE.SpotLight(0xa7f3d0, 2.2, 60, Math.PI / 4.5, 0.55, 1.1);
  nvgSpot.position.set(0, 4.5, 0);
  const nvgTarget = new THREE.Object3D();
  scene.add(nvgSpot, nvgTarget);
  nvgSpot.target = nvgTarget;

  let selectedMapIdx = 0;
  let selectedModeIdx = 0;
  let accountName = "Guest";
  let accData = { gems: 150, bestWave: 1, kills: 0, dmgBonus: 0, startUnit: false, records: {} };

  let state = {
    running: false, paused: false, wave: 1, pts: 0, scrap: 20, hp: 100, maxHp: 100,
    dmgMult: 1, fireRateMult: 1,
    unlocked: { pistol: true, rifle: false, shotgun: false, sniper: false, rocket: false },
    activeWeapon: 0, cmdMode: 0, fireCooldown: 0, spawnRemaining: 0, spawnTimer: 0
  };

  const CMD_MODES = ["FOLLOW", "HOLD", "HUNT"];
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const player = new THREE.Group();
  const pBody = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.6, 0.8), new THREE.MeshStandardMaterial({ color: 0x3f6212 }));
  pBody.position.y = 0.9; pBody.castShadow = true;
  const pHead = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.7, 0.75), new THREE.MeshStandardMaterial({ color: 0x34d399 }));
  pHead.position.y = 2.05;
  const pGun = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 1.5), new THREE.MeshStandardMaterial({ color: 0x94a3b8 }));
  pGun.position.set(0.55, 1.25, 0.65);
  player.add(pBody, pHead, pGun);
  scene.add(player);

  const enemies = [], dropBeacons = [], droppingPods = [], shockwaves = [], helpers = [], projectiles = [], walls = [];
  const keys = {}, mouse = new THREE.Vector2(), raycaster = new THREE.Raycaster();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), aimPoint = new THREE.Vector3(0, 0, 10);

  function saveAccount() {
    if (accountName !== "Guest") localStorage.setItem("ashfall_v3_" + accountName, JSON.stringify(accData));
  }

  function applyLightingMode() {
    const mode = MODES[selectedModeIdx];
    const map = MAPS[selectedMapIdx];
    const fogCol = new THREE.Color(map.fog).multiplyScalar(mode.tint);
    scene.background = fogCol;
    scene.fog = new THREE.FogExp2(fogCol.getHex(), mode.fog);
    hemiLight.intensity = mode.hemi;
    dirLight.intensity = mode.dir;
    nvgSpot.intensity = mode.flash;
  }

  function buildMap(idx) {
    while (worldGroup.children.length) worldGroup.remove(worldGroup.children[0]);
    walls.length = 0;
    const m = MAPS[idx];
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshStandardMaterial({ color: m.ground, roughness: 0.9 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
    worldGroup.add(floor);

    const roadMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.95 });
    const rA = new THREE.Mesh(new THREE.PlaneGeometry(90, 10), roadMat);
    rA.rotation.x = -Math.PI / 2; rA.position.y = 0.03;
    const rB = new THREE.Mesh(new THREE.PlaneGeometry(10, 90), roadMat);
    rB.rotation.x = -Math.PI / 2; rB.position.y = 0.03;
    worldGroup.add(rA, rB);

    const houseMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2;
      const dist = 22 + (i % 3) * 7;
      const x = Math.cos(ang) * dist, z = Math.sin(ang) * dist, h = 4 + (i % 4) * 2.2;
      const box = new THREE.Mesh(new THREE.BoxGeometry(6, h, 6), houseMat);
      box.position.set(x, h / 2, z); box.castShadow = true; box.receiveShadow = true;
      worldGroup.add(box);
      walls.push({ x: x, z: z, r: 3.4 });
    }
    applyLightingMode();
  }

  function scheduleMonsterCapsule(isBoss) {
    const ang = Math.random() * Math.PI * 2;
    const dist = 8 + Math.random() * 28;
    const x = Math.cos(ang) * dist, z = Math.sin(ang) * dist;
    const radius = isBoss ? 4.4 : 2.1;

    const g = new THREE.Group();
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(radius - 0.25, radius, 36),
      new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.08;
    const disk = new THREE.Mesh(
      new THREE.CircleGeometry(radius * 0.72, 32),
      new THREE.MeshBasicMaterial({ color: 0xdc2626, side: THREE.DoubleSide, transparent: true, opacity: 0.24 })
    );
    disk.rotation.x = -Math.PI / 2; disk.position.y = 0.06;
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.9, 32, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide, transparent: true, opacity: 0.18 })
    );
    beam.position.y = 16;
    g.add(ring, disk, beam);
    g.position.set(x, 0, z);
    scene.add(g);

    dropBeacons.push({ mesh: g, disk: disk, x: x, z: z, timer: 5.0, maxTimer: 5.0, isBoss: !!isBoss });
  }

  function launchCosmosPod(x, z, isBoss) {
    const map = MAPS[selectedMapIdx];
    const pod = new THREE.Group();
    const shell = new THREE.Mesh(
      new THREE.ConeGeometry(isBoss ? 2.4 : 1.35, isBoss ? 5.2 : 3.2, 8),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: map.accent, emissiveIntensity: 0.55, metalness: 0.7, roughness: 0.3 })
    );
    shell.rotation.x = Math.PI;
    const trail = new THREE.Mesh(
      new THREE.ConeGeometry(isBoss ? 1.8 : 0.9, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.65 })
    );
    trail.position.y = 5.5;
    pod.add(shell, trail);
    pod.position.set(x, 58, z);
    scene.add(pod);
    droppingPods.push({ mesh: pod, x: x, z: z, vy: -78, isBoss: !!isBoss });
  }

  function triggerCapsuleImpact(x, z, isBoss) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.6, 1.5, 32),
      new THREE.MeshBasicMaterial({ color: 0xf97316, side: THREE.DoubleSide, transparent: true, opacity: 0.95 })
    );
    ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.14, z);
    scene.add(ring);
    shockwaves.push({ mesh: ring, age: 0, maxAge: 0.55, maxScale: isBoss ? 11 : 5.5 });

    const blastR = isBoss ? 8 : 4.2;
    if (Math.hypot(player.position.x - x, player.position.z - z) < blastR) {
      state.hp -= (isBoss ? 18 : 8) * MODES[selectedModeIdx].dmg;
      renderUI();
    }
    spawnEnemyAt(x, z, isBoss);
  }

  function spawnEnemyAt(x, z, isBoss) {
    const m = MAPS[selectedMapIdx], mode = MODES[selectedModeIdx];
    const g = new THREE.Group();
    const scale = isBoss ? 3.2 : 1.0 + Math.random() * 0.4;
    const body = new THREE.Mesh(
      new THREE.DodecahedronGeometry(1.05 * scale, 0),
      new THREE.MeshStandardMaterial({ color: m.accent, emissive: m.accent, emissiveIntensity: 0.25 })
    );
    body.position.y = 1.2 * scale; body.castShadow = true;
    g.add(body); g.position.set(x, 0, z);
    scene.add(g);
    const baseHp = isBoss ? 480 + state.wave * 110 : 38 + state.wave * 12;
    enemies.push({
      mesh: g, hp: baseHp * mode.hp, maxHp: baseHp * mode.hp,
      speed: (isBoss ? 4.8 : 7.5 + Math.random() * 3.5) * mode.spd,
      pts: isBoss ? 250 : 15, isBoss: !!isBoss
    });
  }

  function hireHelper(role, color) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.4, 0.7), new THREE.MeshStandardMaterial({ color: color }));
    body.position.y = 0.8;
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.05, 16), new THREE.MeshBasicMaterial({ color: color, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.08;
    g.add(body, ring); g.position.copy(player.position);
    scene.add(g);
    helpers.push({ mesh: g, role: role, cd: 0 });
  }

  function fireWeapon(origin, dir, weaponObj, isHelper) {
    for (let p = 0; p < weaponObj.pellets; p++) {
      const ang = Math.atan2(dir.x, dir.z) + (Math.random() - 0.5) * weaponObj.spread;
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(weaponObj.explosive ? 0.45 : 0.22, 6, 6),
        new THREE.MeshBasicMaterial({ color: weaponObj.color })
      );
      mesh.position.set(origin.x, 1.25, origin.z);
      scene.add(mesh);
      projectiles.push({
        mesh: mesh, vx: Math.sin(ang) * weaponObj.speed, vz: Math.cos(ang) * weaponObj.speed,
        dmg: weaponObj.dmg * (state.dmgMult + accData.dmgBonus) * (isHelper ? 0.65 : 1),
        explosive: !!weaponObj.explosive, life: 1.6
      });
    }
  }

  function renderMenuLists() {
    document.getElementById("chipUser").textContent = accountName;
    document.getElementById("chipGems").textContent = accData.gems;
    document.getElementById("chipBest").textContent = "Best W" + accData.bestWave + " - " + accData.kills + "K";

    const mapGrid = document.getElementById("mapGrid");
    mapGrid.innerHTML = "";
    MAPS.forEach(function (m, i) {
      const btn = document.createElement("button");
      btn.className = "map-card" + (selectedMapIdx === i ? " selected" : "");
      const rec = accData.records[i] ? "Best W" + accData.records[i] : "No Record";
      btn.innerHTML = "<div class='map-swatch' style='background:" + m.swatch + "'></div>" +
        "<div class='map-name'>" + m.name + "</div>" +
        "<div class='map-faction'>" + m.faction + "</div>" +
        "<div class='map-rec'>" + rec + "</div>";
      btn.onclick = function () { selectedMapIdx = i; renderMenuLists(); applyLightingMode(); };
      mapGrid.appendChild(btn);
    });

    const modeGrid = document.getElementById("modeGrid");
    modeGrid.innerHTML = "";
    MODES.forEach(function (md, i) {
      const btn = document.createElement("button");
      btn.className = "card mode-card" + (selectedModeIdx === i ? " selected" : "");
      btn.innerHTML = "<b>" + md.label + "</b><div style='font-size:11px;color:#94a3b8;margin-top:4px;'>" + md.desc + "</div>";
      btn.onclick = function () { selectedModeIdx = i; renderMenuLists(); applyLightingMode(); renderUI(); };
      modeGrid.appendChild(btn);
    });

    const missionGrid = document.getElementById("missionGrid");
    missionGrid.innerHTML =
      "<div class='mission-card'><b>Kill 35 Monsters</b><div style='color:#94a3b8;margin-top:4px;'>" + Math.min(35, accData.kills) + " / 35 - 45 Gems</div></div>" +
      "<div class='mission-card'><b>Reach Wave 4</b><div style='color:#94a3b8;margin-top:4px;'>Best W" + accData.bestWave + " / 4 - 60 Gems</div></div>" +
      "<div class='mission-card'><b>Survive Pod Drops</b><div style='color:#94a3b8;margin-top:4px;'>5s Red Beacon Warning</div></div>";
  }

  function renderUI() {
    document.getElementById("hudWave").textContent = state.wave;
    document.getElementById("hudMode").textContent = MODES[selectedModeIdx].id.toUpperCase();
    document.getElementById("hudPts").textContent = state.pts;
    document.getElementById("hudGems").textContent = accData.gems;
    document.getElementById("hudScrap").textContent = state.scrap;
    document.getElementById("hudCmd").textContent = CMD_MODES[state.cmdMode];
    document.getElementById("hpFill").style.width = Math.max(0, (state.hp / state.maxHp) * 100) + "%";

    const boss = enemies.find(function (e) { return e.isBoss; });
    const bw = document.getElementById("bossWrap");
    if (boss) { bw.style.display = "block"; document.getElementById("bossFill").style.width = Math.max(0, (boss.hp / boss.maxHp) * 100) + "%"; }
    else bw.style.display = "none";

    const hb = document.getElementById("hotbar");
    hb.innerHTML = "";
    WEAPONS.forEach(function (w, i) {
      const unlocked = !!state.unlocked[w.id];
      const div = document.createElement("div");
      div.className = "slot" + (state.activeWeapon === i ? " active" : "") + (!unlocked ? " locked" : "");
      div.innerHTML = "<div>[" + (i + 1) + "] " + w.name + "</div><div>" + (unlocked ? "READY" : w.cost + " PTS") + "</div>";
      div.onclick = function () { selectOrBuyWeapon(i); };
      hb.appendChild(div);
    });
  }

  function selectOrBuyWeapon(i) {
    const w = WEAPONS[i];
    if (state.unlocked[w.id]) { state.activeWeapon = i; renderUI(); return; }
    if (state.pts >= w.cost) { state.pts -= w.cost; state.unlocked[w.id] = true; state.activeWeapon = i; renderUI(); renderShop(); }
  }

  function renderShop() {
    const list = document.getElementById("shopList");
    list.innerHTML = "";
    WEAPONS.forEach(function (w, i) {
      const row = document.createElement("div");
      row.className = "shop-row";
      const owned = !!state.unlocked[w.id];
      row.innerHTML = "<span><b>" + w.name + "</b> — DMG " + w.dmg + "</span>" +
        "<button class='hud-btn'>" + (owned ? (state.activeWeapon === i ? "EQUIPPED" : "EQUIP") : "BUY " + w.cost + " PTS") + "</button>";
      row.querySelector("button").onclick = function () { selectOrBuyWeapon(i); };
      list.appendChild(row);
    });
    UNIT_SHOP.forEach(function (u) {
      const row = document.createElement("div");
      row.className = "shop-row";
      row.innerHTML = "<span><b>" + u.name + "</b></span><button class='hud-btn'>" + u.cost + " PTS</button>";
      row.querySelector("button").onclick = function () {
        if (state.pts < u.cost) return;
        state.pts -= u.cost;
        if (u.action === "heal") state.hp = Math.min(state.maxHp, state.hp + 40);
        else hireHelper(u.role, u.color);
        renderUI();
      };
      list.appendChild(row);
    });
  }

  function renderArmory() {
    const list = document.getElementById("armoryList");
    list.innerHTML =
      "<div class='shop-row'><span><b>Relic Damage Core (+15% permanent)</b></span><button class='hud-btn' id='buyDmg'>80 Gems</button></div>" +
      "<div class='shop-row'><span><b>Starter Rifle Trooper</b></span><button class='hud-btn' id='buyUnit'>" + (accData.startUnit ? "OWNED" : "120 Gems") + "</button></div>";
    document.getElementById("buyDmg").onclick = function () {
      if (accData.gems >= 80) { accData.gems -= 80; accData.dmgBonus += 0.15; saveAccount(); renderMenuLists(); renderUI(); renderArmory(); }
    };
    document.getElementById("buyUnit").onclick = function () {
      if (!accData.startUnit && accData.gems >= 120) { accData.gems -= 120; accData.startUnit = true; saveAccount(); renderMenuLists(); renderUI(); renderArmory(); }
    };
  }

  function startWave() {
    state.spawnRemaining = 7 + state.wave * 3;
    state.spawnTimer = 0.5;
    if (state.wave % 3 === 0) scheduleMonsterCapsule(true);
  }

  function startGame() {
    [enemies, dropBeacons, droppingPods, shockwaves, helpers, projectiles].forEach(function (arr) {
      arr.forEach(function (obj) { scene.remove(obj.mesh); });
      arr.length = 0;
    });
    player.position.set(0, 0, 0);
    state.running = true; state.paused = false; state.wave = 1; state.pts = 0; state.scrap = 20;
    state.hp = 100; state.maxHp = 100; state.dmgMult = 1; state.fireRateMult = 1;
    state.unlocked = { pistol: true, rifle: false, shotgun: false, sniper: false, rocket: false };
    state.activeWeapon = 0;
    if (accData.startUnit) hireHelper("rifle", 0x60a5fa);
    buildMap(selectedMapIdx);
    startWave();
    document.getElementById("menuOverlay").classList.add("hidden");
    renderUI();
  }

  function openUpgradeModal() {
    state.paused = true;
    const wrap = document.getElementById("upgradeChoices");
    wrap.innerHTML = "";
    [
      { t: "+25% Damage", fn: function () { state.dmgMult += 0.25; } },
      { t: "+20% Fire Rate", fn: function () { state.fireRateMult += 0.2; } },
      { t: "Hire Rifle Trooper", fn: function () { hireHelper("rifle", 0x60a5fa); } }
    ].forEach(function (opt) {
      const btn = document.createElement("button");
      btn.className = "card"; btn.innerHTML = "<b>" + opt.t + "</b>";
      btn.onclick = function () {
        opt.fn();
        document.getElementById("upgradeOverlay").classList.add("hidden");
        state.wave += 1; accData.gems += 15;
        if (state.wave > accData.bestWave) accData.bestWave = state.wave;
        if (!accData.records[selectedMapIdx] || state.wave > accData.records[selectedMapIdx]) accData.records[selectedMapIdx] = state.wave;
        saveAccount(); state.paused = false; startWave(); renderUI(); renderMenuLists();
      };
      wrap.appendChild(btn);
    });
    document.getElementById("upgradeOverlay").classList.remove("hidden");
  }

  document.getElementById("btnDeploy").onclick = startGame;
  document.getElementById("btnRandomMap").onclick = function () { selectedMapIdx = Math.floor(Math.random() * MAPS.length); renderMenuLists(); applyLightingMode(); };
  document.getElementById("btnOpenAcc").onclick = function () { document.getElementById("accOverlay").classList.remove("hidden"); };
  document.getElementById("btnCloseAcc").onclick = function () { document.getElementById("accOverlay").classList.add("hidden"); };
  document.getElementById("btnDoLogin").onclick = function () {
    const u = document.getElementById("accUser").value.trim(), p = document.getElementById("accPass").value.trim();
    if (!u || !p) { document.getElementById("accMsg").textContent = "Enter username and password."; return; }
    accountName = u;
    const saved = localStorage.getItem("ashfall_v3_" + u);
    if (saved) accData = JSON.parse(saved);
    else saveAccount();
    document.getElementById("accMsg").textContent = "Signed in as " + u;
    renderMenuLists(); renderUI();
  };
  document.getElementById("btnOpenArmory").onclick = function () { renderArmory(); document.getElementById("armoryOverlay").classList.remove("hidden"); };
  document.getElementById("btnCloseArmory").onclick = function () { document.getElementById("armoryOverlay").classList.add("hidden"); };
  document.getElementById("btnShop").onclick = function () { if (state.running) { state.paused = true; renderShop(); document.getElementById("shopOverlay").classList.remove("hidden"); } };
  document.getElementById("btnCloseShop").onclick = function () { document.getElementById("shopOverlay").classList.add("hidden"); state.paused = false; };
  document.getElementById("btnCmd").onclick = function () { state.cmdMode = (state.cmdMode + 1) % CMD_MODES.length; renderUI(); };
  document.getElementById("btnWall").onclick = function () {
    if (!state.running || state.scrap < 15) return;
    state.scrap -= 15;
    const w = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.5, 1.1), new THREE.MeshStandardMaterial({ color: 0x64748b }));
    w.position.copy(player.position).add(new THREE.Vector3(Math.sin(player.rotation.y) * 3, 0.75, Math.cos(player.rotation.y) * 3));
    scene.add(w); walls.push({ x: w.position.x, z: w.position.z, r: 1.8 }); renderUI();
  };
  document.getElementById("btnMenu").onclick = function () { state.running = false; renderMenuLists(); document.getElementById("menuOverlay").classList.remove("hidden"); };

  window.addEventListener("keydown", function (e) {
    keys[e.key.toLowerCase()] = true;
    if (e.key >= "1" && e.key <= "5") selectOrBuyWeapon(parseInt(e.key, 10) - 1);
    if (e.key.toLowerCase() === "b" && state.running) { state.paused = true; renderShop(); document.getElementById("shopOverlay").classList.remove("hidden"); }
    if (e.key.toLowerCase() === "f") { state.cmdMode = (state.cmdMode + 1) % CMD_MODES.length; renderUI(); }
  });
  window.addEventListener("keyup", function (e) { keys[e.key.toLowerCase()] = false; });

  let mouseDown = false;
  canvas.addEventListener("mousedown", function (e) { if (e.button === 0) mouseDown = true; });
  window.addEventListener("mouseup", function () { mouseDown = false; });
  canvas.addEventListener("mousemove", function (e) { mouse.x = (e.clientX / window.innerWidth) * 2 - 1; mouse.y = -(e.clientY / window.innerHeight) * 2 + 1; });

  const radarCtx = document.getElementById("radarCanvas").getContext("2d");
  let lastTime = performance.now();

  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (state.running && !state.paused) {
      const move = new THREE.Vector3();
      if (keys["w"] || keys["arrowup"]) move.z -= 1;
      if (keys["s"] || keys["arrowdown"]) move.z += 1;
      if (keys["a"] || keys["arrowleft"]) move.x -= 1;
      if (keys["d"] || keys["arrowright"]) move.x += 1;
      if (move.lengthSq() > 0) { move.normalize().multiplyScalar(14 * dt); player.position.add(move); }

      raycaster.setFromCamera(mouse, camera);
      raycaster.ray.intersectPlane(groundPlane, aimPoint);
      const aimDir = aimPoint.clone().sub(player.position); aimDir.y = 0;
      if (aimDir.lengthSq() > 0.01) { player.rotation.y = Math.atan2(aimDir.x, aimDir.z); aimDir.normalize(); }

      nvgSpot.position.set(player.position.x, 4.2, player.position.z);
      nvgTarget.position.set(player.position.x + Math.sin(player.rotation.y) * 22, 0.5, player.position.z + Math.cos(player.rotation.y) * 22);

      state.fireCooldown -= dt;
      const curW = WEAPONS[state.activeWeapon];
      if (mouseDown && state.fireCooldown <= 0) { fireWeapon(player.position, aimDir, curW, false); state.fireCooldown = curW.rate / state.fireRateMult; }

      if (state.spawnRemaining > 0) {
        state.spawnTimer -= dt;
        if (state.spawnTimer <= 0) { scheduleMonsterCapsule(false); state.spawnRemaining -= 1; state.spawnTimer = 1.6; }
      }

      for (let i = dropBeacons.length - 1; i >= 0; i--) {
        const b = dropBeacons[i]; b.timer -= dt;
        const progress = 1 - Math.max(0, b.timer / b.maxTimer);
        const pulse = 0.85 + Math.sin(now * 0.018) * 0.2;
        b.mesh.scale.set(pulse, 1, pulse);
        b.disk.material.opacity = 0.16 + progress * 0.42;
        if (b.timer <= 0) { launchCosmosPod(b.x, b.z, b.isBoss); scene.remove(b.mesh); dropBeacons.splice(i, 1); }
      }

      for (let i = droppingPods.length - 1; i >= 0; i--) {
        const p = droppingPods[i]; p.mesh.position.y += p.vy * dt;
        if (p.mesh.position.y <= 0) { scene.remove(p.mesh); droppingPods.splice(i, 1); triggerCapsuleImpact(p.x, p.z, p.isBoss); }
      }

      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const s = shockwaves[i]; s.age += dt;
        const t = s.age / s.maxAge, sc = 1 + t * s.maxScale;
        s.mesh.scale.set(sc, sc, 1); s.mesh.material.opacity = Math.max(0, 0.95 * (1 - t));
        if (s.age >= s.maxAge) { scene.remove(s.mesh); shockwaves.splice(i, 1); }
      }

      helpers.forEach(function (h, idx) {
        const targetPos = player.position.clone().add(new THREE.Vector3(Math.cos(idx * 1.4) * 4, 0, Math.sin(idx * 1.4) * 4));
        if (state.cmdMode === 0) h.mesh.position.lerp(targetPos, dt * 3);
        h.cd -= dt;
        if (enemies.length && h.cd <= 0) {
          const e = enemies[0], d = e.mesh.position.clone().sub(h.mesh.position); d.y = 0;
          if (d.length() < 34) { d.normalize(); const wObj = WEAPONS.find(function (w) { return w.id === h.role; }) || WEAPONS[0]; fireWeapon(h.mesh.position, d, wObj, true); h.cd = Math.max(0.35, wObj.rate * 1.6); }
        }
      });

      for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i]; p.mesh.position.x += p.vx * dt; p.mesh.position.z += p.vz * dt; p.life -= dt;
        let hit = false;
        for (let j = enemies.length - 1; j >= 0; j--) {
          const e = enemies[j];
          if (e.mesh.position.distanceTo(p.mesh.position) < (e.isBoss ? 3.5 : 1.7)) {
            e.hp -= p.dmg; hit = true;
            if (e.hp <= 0) { state.pts += e.pts; state.scrap += 5; accData.kills += 1; saveAccount(); scene.remove(e.mesh); enemies.splice(j, 1); renderUI(); }
            break;
          }
        }
        if (hit || p.life <= 0) { scene.remove(p.mesh); projectiles.splice(i, 1); }
      }

      for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i], dir = player.position.clone().sub(e.mesh.position); dir.y = 0;
        const dist = dir.length();
        if (dist > 0.1) { dir.normalize(); e.mesh.position.addScaledVector(dir, e.speed * dt); }
        if (dist < 2.2) {
          state.hp -= 12 * MODES[selectedModeIdx].dmg * dt; renderUI();
          if (state.hp <= 0) { state.running = false; renderMenuLists(); document.getElementById("menuOverlay").classList.remove("hidden"); }
        }
      }

      if (state.spawnRemaining === 0 && dropBeacons.length === 0 && droppingPods.length === 0 && enemies.length === 0) openUpgradeModal();
      camera.position.lerp(new THREE.Vector3(player.position.x, 44, player.position.z + 24), dt * 6);
      camera.lookAt(player.position.x, 0, player.position.z);
    }

    radarCtx.clearRect(0, 0, 136, 136);
    radarCtx.fillStyle = "#0f172a"; radarCtx.fillRect(0, 0, 136, 136);
    radarCtx.strokeStyle = "rgba(239,68,68,0.8)";
    dropBeacons.forEach(function (b) { radarCtx.beginPath(); radarCtx.arc(68 + (b.x - player.position.x) * 1.3, 68 + (b.z - player.position.z) * 1.3, 5, 0, Math.PI * 2); radarCtx.stroke(); });
    radarCtx.fillStyle = "#34d399"; radarCtx.beginPath(); radarCtx.arc(68, 68, 4, 0, Math.PI * 2); radarCtx.fill();
    radarCtx.fillStyle = "#ef4444";
    enemies.forEach(function (e) { radarCtx.fillRect(68 + (e.mesh.position.x - player.position.x) * 1.3 - 2, 68 + (e.mesh.position.z - player.position.z) * 1.3 - 2, 4, 4); });

    renderer.render(scene, camera);
  }

  window.addEventListener("resize", function () { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); });
  applyLightingMode(); renderMenuLists(); renderUI(); requestAnimationFrame(loop);
})();