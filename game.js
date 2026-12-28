/* APEX MOTO — High-Speed Pseudo-3D Motorcycle Racing Game */
(() => {
  'use strict';

  // ==================== CONSTANTS ====================
  const ROAD_WIDTH = 2200;
  const SEGMENT_LENGTH = 200;
  const RUMBLE_LENGTH = 3;
  const CAMERA_HEIGHT = 1020;
  const FOV = 100;
  const CAMERA_DEPTH = 1 / Math.tan(((FOV / 2) * Math.PI) / 180);
  const PLAYER_Z = CAMERA_HEIGHT * CAMERA_DEPTH;
  const DRAW_DISTANCE = 220;
  const CENTRIFUGAL = 0.28;
  const TOTAL_LAPS = 3;
  const MAX_SPEED_UNITS = 15200; // maps to ~340 KM/H with boost
  const SPEED_TO_KMH = 320 / 13800;

  const BIKES = [
    {
      id: 'street400',
      name: 'Street 400',
      tag: 'BALANCED STARTER',
      price: 0,
      speedMult: 1.0,
      accelMult: 1.0,
      handleMult: 1.0,
      nitroMult: 1.0,
      stats: { speed: 58, accel: 60, handle: 68, nitro: 56 },
      palette: null, // uses selected livery
      wingScale: 1.0,
      exhaustGlow: '#00e5ff',
    },
    {
      id: 'viper600',
      name: 'Viper 600R',
      tag: 'STREET ROCKET',
      price: 300,
      speedMult: 1.07,
      accelMult: 1.12,
      handleMult: 1.08,
      nitroMult: 1.08,
      stats: { speed: 70, accel: 74, handle: 78, nitro: 68 },
      palette: { main: '#00a8ff', dark: '#034b78', accent: '#fde047', suit: '#0f172a', helmet: '#00a8ff', visor: '#fbbf24' },
      wingScale: 1.2,
      exhaustGlow: '#38bdf8',
    },
    {
      id: 'apex1000',
      name: 'Apex RR-1000',
      tag: 'TRACK WEAPON',
      price: 750,
      speedMult: 1.13,
      accelMult: 1.22,
      handleMult: 1.14,
      nitroMult: 1.18,
      stats: { speed: 82, accel: 85, handle: 86, nitro: 80 },
      palette: { main: '#84cc16', dark: '#27400d', accent: '#f8fafc', suit: '#111827', helmet: '#a3e635', visor: '#0f172a' },
      wingScale: 1.38,
      exhaustGlow: '#4ade80',
    },
    {
      id: 'phantomh2',
      name: 'Phantom H2',
      tag: 'SUPERCHARGED HYPERBIKE',
      price: 1500,
      speedMult: 1.2,
      accelMult: 1.3,
      handleMult: 1.18,
      nitroMult: 1.28,
      stats: { speed: 93, accel: 92, handle: 90, nitro: 92 },
      palette: { main: '#f43f5e', dark: '#1e1633', accent: '#00e5ff', suit: '#090714', helmet: '#1e1633', visor: '#f43f5e' },
      wingScale: 1.5,
      exhaustGlow: '#ff2e93',
    },
    {
      id: 'valkyriegp',
      name: 'Valkyrie GP',
      tag: 'CHAMPION PROTOTYPE',
      price: 2800,
      speedMult: 1.27,
      accelMult: 1.38,
      handleMult: 1.24,
      nitroMult: 1.36,
      stats: { speed: 100, accel: 100, handle: 98, nitro: 100 },
      palette: { main: '#f59e0b', dark: '#451a03', accent: '#fff7ed', suit: '#1c1917', helmet: '#fbbf24', visor: '#38bdf8' },
      wingScale: 1.65,
      exhaustGlow: '#ffd54f',
    },
  ];

  const MISSIONS = [
    { id: 'coins_15', title: 'Collect 15 golden coins', type: 'coins', target: 15, reward: 200 },
    { id: 'nearmiss_3', title: 'Score 3 near misses', type: 'nearmiss', target: 3, reward: 250 },
    { id: 'speed_260', title: 'Reach 260 KM/H', type: 'speed', target: 260, reward: 200 },
    { id: 'wheelie_3', title: 'Hold wheelie for 3 sec', type: 'wheelie', target: 3, reward: 300 },
    { id: 'coins_50', title: 'Collect 50 golden coins', type: 'coins', target: 50, reward: 450 },
    { id: 'podium_5', title: 'Finish Top 5 in Grand Prix', type: 'podium', target: 5, reward: 500 },
    { id: 'nearmiss_12', title: 'Score 12 near misses', type: 'nearmiss', target: 12, reward: 550 },
    { id: 'speed_330', title: 'Reach 330 KM/H', type: 'speed', target: 330, reward: 600 },
    { id: 'win_gp', title: 'Win 1st Place in Grand Prix', type: 'podium', target: 1, reward: 900 },
    { id: 'coins_120', title: 'Collect 120 golden coins', type: 'coins', target: 120, reward: 850 },
  ];

  const LIVERIES = {
    rosso: { main: '#ff3b30', dark: '#9e130c', accent: '#ffffff', suit: '#1f2937', helmet: '#ff3b30', visor: '#38bdf8' },
    cobalt: { main: '#00a8ff', dark: '#005187', accent: '#fde047', suit: '#0f172a', helmet: '#ffffff', visor: '#f59e0b' },
    volt: { main: '#a3e635', dark: '#3f6212', accent: '#111827', suit: '#18181b', helmet: '#a3e635', visor: '#0f172a' },
    stealth: { main: '#f43f5e', dark: '#1e1b2e', accent: '#00e5ff', suit: '#14121f', helmet: '#1e1b2e', visor: '#f43f5e' },
  };

  const RIVAL_PALETTES = [
    { main: '#f97316', dark: '#9a3412', helmet: '#fff7ed' },
    { main: '#38bdf8', dark: '#0369a1', helmet: '#e0f2fe' },
    { main: '#eab308', dark: '#854d0e', helmet: '#fef9c3' },
    { main: '#a855f7', dark: '#6b21a8', helmet: '#f3e8ff' },
    { main: '#10b981', dark: '#065f46', helmet: '#d1fae5' },
    { main: '#ec4899', dark: '#9d174d', helmet: '#fce7f3' },
    { main: '#e2e8f0', dark: '#475569', helmet: '#ef4444' },
    { main: '#22d3ee', dark: '#155e75', helmet: '#0f172a' },
  ];

  const BIOMES = [
    {
      name: 'GOLDEN COAST',
      skyTop: '#1c1b4b',
      skyMid: '#9a345a',
      skyBot: '#ff8a4c',
      sunColor: '#ffe07d',
      sunGlow: 'rgba(255, 168, 68, 0.52)',
      hillFar: '#3d2858',
      hillMid: '#5c2d50',
      hillNear: '#274c47',
      roadLight: '#3c404d',
      roadDark: '#333642',
      grassLight: '#1c7c54',
      grassDark: '#166544',
      rumbleLight: '#ff4b3e',
      rumbleDark: '#f8fafc',
      lane: '#f8fafc',
      fog: 'rgba(255, 138, 76, 0.24)',
      groundFill: '#145a3d',
      propType: 'palm',
      stars: false,
      skyline: false,
    },
    {
      name: 'ALPINE DUSK',
      skyTop: '#0f172a',
      skyMid: '#3730a3',
      skyBot: '#ec4899',
      sunColor: '#fde68a',
      sunGlow: 'rgba(236, 72, 153, 0.45)',
      hillFar: '#1e1b4b',
      hillMid: '#312e81',
      hillNear: '#1e3a4c',
      roadLight: '#3a4152',
      roadDark: '#2f3544',
      grassLight: '#285e5a',
      grassDark: '#1f4b48',
      rumbleLight: '#38bdf8',
      rumbleDark: '#f1f5f9',
      lane: '#e2e8f0',
      fog: 'rgba(129, 140, 248, 0.22)',
      groundFill: '#183c39',
      propType: 'pine',
      stars: true,
      skyline: false,
    },
    {
      name: 'NEON MIDNIGHT',
      skyTop: '#05040f',
      skyMid: '#130c34',
      skyBot: '#0e7490',
      sunColor: '#67e8f9',
      sunGlow: 'rgba(6, 182, 212, 0.45)',
      hillFar: '#0b0a1f',
      hillMid: '#141236',
      hillNear: '#161b33',
      roadLight: '#242736',
      roadDark: '#1d202d',
      grassLight: '#171c2b',
      grassDark: '#121624',
      rumbleLight: '#00e5ff',
      rumbleDark: '#ff2e93',
      lane: '#38bdf8',
      fog: 'rgba(14, 116, 144, 0.26)',
      groundFill: '#0e1220',
      propType: 'lamp',
      stars: true,
      skyline: true,
    },
  ];

  // ==================== DOM ====================
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const miniCanvas = document.getElementById('minimap-canvas');
  const miniCtx = miniCanvas.getContext('2d');
  const garageCanvas = document.getElementById('garage-canvas');
  const garageCtx = garageCanvas ? garageCanvas.getContext('2d') : null;

  const ui = {
    hud: document.getElementById('hud'),
    menu: document.getElementById('overlay-menu'),
    garage: document.getElementById('overlay-garage'),
    pause: document.getElementById('overlay-pause'),
    finish: document.getElementById('overlay-finish'),
    countdownOverlay: document.getElementById('countdown-overlay'),
    countdownText: document.getElementById('countdown-text'),
    banner: document.getElementById('hud-banner'),
    posLabel: document.getElementById('hud-pos-label'),
    pos: document.getElementById('hud-pos'),
    lapLabel: document.getElementById('hud-lap-label'),
    lap: document.getElementById('hud-lap'),
    timeLabel: document.getElementById('hud-time-label'),
    time: document.getElementById('hud-time'),
    scoreLabel: document.getElementById('hud-score-label'),
    score: document.getElementById('hud-score'),
    coins: document.getElementById('hud-coins'),
    speed: document.getElementById('hud-speed'),
    gear: document.getElementById('hud-gear'),
    rpmFill: document.getElementById('rpm-fill'),
    nitroFill: document.getElementById('hud-nitro-fill'),
    nitroPct: document.getElementById('hud-nitro-pct'),
    pillWheelie: document.getElementById('pill-wheelie'),
    pillOffroad: document.getElementById('pill-offroad'),
    pillBoost: document.getElementById('pill-boost'),
    comboPill: document.getElementById('combo-pill'),
    comboMult: document.getElementById('combo-mult'),
    biomeChip: document.getElementById('biome-chip'),
    minimapWrap: document.getElementById('minimap-wrap'),
    bestGp: document.getElementById('best-gp'),
    bestEndless: document.getElementById('best-endless'),
    bestCoins: document.getElementById('best-coins'),
    menuMissions: document.getElementById('menu-missions'),
    garageCoins: document.getElementById('garage-coins'),
    garageBikeName: document.getElementById('garage-bike-name'),
    garageBikeTag: document.getElementById('garage-bike-tag'),
    gstatSpeed: document.getElementById('gstat-speed'),
    gstatAccel: document.getElementById('gstat-accel'),
    gstatHandle: document.getElementById('gstat-handle'),
    gstatNitro: document.getElementById('gstat-nitro'),
    btnBikeAction: document.getElementById('btn-bike-action'),
    bikeList: document.getElementById('bike-list'),
    garageMissions: document.getElementById('garage-missions'),
    finishMissions: document.getElementById('finish-missions'),
    soundOn: document.getElementById('icon-sound-on'),
    soundOff: document.getElementById('icon-sound-off'),
    finishBadge: document.getElementById('finish-badge'),
    finishTitle: document.getElementById('finish-title'),
    recordBadge: document.getElementById('record-badge'),
    stat1Label: document.getElementById('stat-1-label'),
    stat1Val: document.getElementById('stat-1-val'),
    stat2Val: document.getElementById('stat-2-val'),
    stat3Val: document.getElementById('stat-3-val'),
    statCoinsVal: document.getElementById('stat-coins-val'),
    stat4Val: document.getElementById('stat-4-val'),
  };

  // ==================== STATE ====================
  const audio = new window.MotoAudio();
  let width = 1280;
  let height = 720;
  let dpr = 1;

  let mode = 'race'; // 'race' | 'endless'
  let selectedLivery = 'rosso';
  let state = 'menu'; // 'menu' | 'countdown' | 'racing' | 'paused' | 'finished'

  let segments = [];
  let trackLength = 0;
  let minimapPoints = [];
  let minimapBounds = { minX: -1, maxX: 1, minZ: -1, maxZ: 1 };

  let entities = []; // rivals or traffic
  let particles = [];
  let floatingTexts = [];

  // Player state
  let position = 0;
  let totalDistance = 0;
  let playerX = 0;
  let speed = 0;
  let steer = 0; // -1..1 visual lean
  let nitro = 100;
  let wheelie = 0; // 0..1
  let boostTimer = 0;
  let invulnTimer = 0;
  let crashTimer = 0;
  let shakeAmount = 0;
  let cameraRoll = 0;
  let speedLinePhase = 0;
  let offRoad = false;

  // Sky / parallax state
  let skyOffset = 0;
  let hillOffset = 0;
  let nearHillOffset = 0;
  let biomeIndex = 0;

  // Race / Endless metrics
  let lap = 1;
  let raceTime = 0;
  let endlessTimeLeft = 60;
  let countdownTimer = 0;
  let lastCountdownNum = -1;
  let score = 0;
  let runCoins = 0;
  let coinStreak = 0;
  let coinStreakTimer = 0;
  let coinSpin = 0;
  let topSpeedKmh = 0;
  let nearMissCount = 0;
  let combo = 0;
  let comboTimer = 0;
  let bannerTimer = 0;
  let nextCheckpointDist = 18000;
  let checkpointCount = 0;
  let playerPlace = 1;
  let wheelSpin = 0;
  let idleDemoPos = 0;

  const stars = Array.from({ length: 65 }, () => ({
    x: Math.random(),
    y: Math.random() * 0.44,
    r: 0.7 + Math.random() * 1.6,
    a: 0.35 + Math.random() * 0.65,
  }));

  const skylineBars = Array.from({ length: 34 }, (_, i) => ({
    x: i / 34,
    w: 0.02 + Math.random() * 0.024,
    h: 0.07 + Math.random() * 0.16,
    windows: Math.random() > 0.25,
  }));

  // Input state (keyboard + mobile gyroscope tilt + touch drag fallback)
  const keys = {
    left: false,
    right: false,
    up: false,
    down: false,
    nitro: false,
    wheelie: false,
  };
  const isTouchDevice = ('ontouchstart' in window) || navigator.maxTouchPoints > 0 || window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  let tiltEnabled = false;
  let tiltActive = false;
  let tiltSteer = 0; // -1..1 analog tilt from mobile gyroscope
  let tiltZero = null; // optional baseline calibration
  let touchDragActive = false;
  let touchStartX = 0;
  let touchStartY = 0;
  let touchDragSteer = 0;
  let touchHoldNitro = false;
  let touchBrake = false;
  let touchWheelie = false;
  const tiltHintEl = document.getElementById('tilt-hint');

  let wheelieTime = 0;
  let missionCheckTimer = 0;
  let runCompletedMissions = [];
  let previewBikeId = 'street400';
  let garageAnimId = null;

  // Persistence
  const STORAGE_KEY = 'apex_moto_records_v1';
  let records = {
    bestGpTime: null,
    bestEndlessScore: 0,
    totalCoins: 0,
    ownedBikes: ['street400'],
    selectedBike: 'street400',
    completedMissions: [],
    missionStats: { coins: 0, nearmiss: 0, maxSpeed: 0, wheelie: 0, bestPlace: 16 },
  };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved) {
      records = {
        ...records,
        ...saved,
        ownedBikes: Array.isArray(saved.ownedBikes) && saved.ownedBikes.length ? saved.ownedBikes : ['street400'],
        completedMissions: Array.isArray(saved.completedMissions) ? saved.completedMissions : [],
        missionStats: { ...records.missionStats, ...(saved.missionStats || {}) },
      };
    }
  } catch {}

  function getActiveBike() {
    return BIKES.find((b) => b.id === records.selectedBike) || BIKES[0];
  }

  function getPlayerLivery() {
    const bike = getActiveBike();
    return bike.palette || LIVERIES[selectedLivery];
  }

  function getMissionProgress(m) {
    const s = records.missionStats;
    if (m.type === 'coins') return s.coins || 0;
    if (m.type === 'nearmiss') return s.nearmiss || 0;
    if (m.type === 'speed') return Math.round(s.maxSpeed || 0);
    if (m.type === 'wheelie') return Math.round((s.wheelie || 0) * 10) / 10;
    if (m.type === 'podium') {
      return s.bestPlace && s.bestPlace <= m.target ? m.target : 0;
    }
    return 0;
  }

  function checkMissions(inRace = true) {
    let anyNew = false;
    for (let i = 0; i < MISSIONS.length; i++) {
      const m = MISSIONS[i];
      if (records.completedMissions.includes(m.id)) continue;
      const prog = getMissionProgress(m);
      const done = m.type === 'podium'
        ? (records.missionStats.bestPlace && records.missionStats.bestPlace <= m.target)
        : prog >= m.target;
      if (done) {
        records.completedMissions.push(m.id);
        records.totalCoins = (records.totalCoins || 0) + m.reward;
        runCompletedMissions.push(m);
        anyNew = true;
        if (inRace) {
          showBanner(`MISSION COMPLETE! +${m.reward} COINS`, 2.6);
          audio.playLap(true);
        }
      }
    }
    if (anyNew) {
      saveRecords();
      updateRecordsUI();
    }
  }

  function renderMissionsInto(container, maxCount = 3) {
    if (!container) return;
    const active = MISSIONS.filter((m) => !records.completedMissions.includes(m.id)).slice(0, maxCount);
    const list = active.length ? active : MISSIONS.slice(-2);
    container.innerHTML = list.map((m) => {
      const isDone = records.completedMissions.includes(m.id);
      const prog = isDone ? m.target : getMissionProgress(m);
      const pct = m.type === 'podium' ? (isDone ? 100 : 0) : clamp((prog / m.target) * 100, 0, 100);
      const progLabel = m.type === 'podium' ? (isDone ? 'DONE' : `TOP ${m.target}`) : `${Math.min(m.target, Math.floor(prog))}/${m.target}`;
      return `
        <div class="mission-row ${isDone ? 'done' : ''}">
          <div class="mission-top">
            <span class="mission-title">${isDone ? '✓ ' : ''}${m.title}</span>
            <span class="mission-reward">+${m.reward} 🪙</span>
          </div>
          <div class="mission-bar-wrap">
            <div class="mission-bar"><div style="width:${pct}%"></div></div>
            <span class="mission-prog-text">${progLabel}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  function saveRecords() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {}
  }

  function formatTime(sec) {
    const s = Math.max(0, sec);
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${rem < 10 ? '0' : ''}${rem.toFixed(1)}`;
  }

  function updateRecordsUI() {
    ui.bestGp.textContent = records.bestGpTime ? formatTime(records.bestGpTime) : '—';
    ui.bestEndless.textContent = Math.round(records.bestEndlessScore).toLocaleString();
    if (ui.bestCoins) ui.bestCoins.textContent = Math.round(records.totalCoins || 0).toLocaleString();
    if (ui.garageCoins) ui.garageCoins.textContent = Math.round(records.totalCoins || 0).toLocaleString();
    renderMissionsInto(ui.menuMissions, 3);
    renderMissionsInto(ui.garageMissions, 4);
  }

  function openGarage() {
    audio.init();
    ui.menu.classList.add('hidden');
    ui.finish.classList.add('hidden');
    ui.garage.classList.remove('hidden');
    previewBikeId = records.selectedBike || 'street400';
    renderGarage();
    startGaragePreviewLoop();
  }

  function closeGarage() {
    stopGaragePreviewLoop();
    ui.garage.classList.add('hidden');
    ui.menu.classList.remove('hidden');
    updateRecordsUI();
  }

  function renderGarage() {
    const bike = BIKES.find((b) => b.id === previewBikeId) || BIKES[0];
    const owned = records.ownedBikes.includes(bike.id);
    const equipped = records.selectedBike === bike.id;
    const canAfford = (records.totalCoins || 0) >= bike.price;

    if (ui.garageCoins) ui.garageCoins.textContent = Math.round(records.totalCoins || 0).toLocaleString();
    ui.garageBikeName.textContent = bike.name;
    ui.garageBikeTag.textContent = bike.tag;
    ui.gstatSpeed.style.width = `${bike.stats.speed}%`;
    ui.gstatAccel.style.width = `${bike.stats.accel}%`;
    ui.gstatHandle.style.width = `${bike.stats.handle}%`;
    ui.gstatNitro.style.width = `${bike.stats.nitro}%`;

    ui.btnBikeAction.classList.remove('locked', 'equipped', 'cant-afford');
    if (equipped) {
      ui.btnBikeAction.textContent = '✓ EQUIPPED';
      ui.btnBikeAction.classList.add('equipped');
    } else if (owned) {
      ui.btnBikeAction.textContent = 'EQUIP BIKE';
    } else {
      ui.btnBikeAction.textContent = `BUY • ${bike.price.toLocaleString()} COINS`;
      ui.btnBikeAction.classList.add('locked');
      if (!canAfford) ui.btnBikeAction.classList.add('cant-afford');
    }

    ui.bikeList.innerHTML = BIKES.map((b) => {
      const isOwned = records.ownedBikes.includes(b.id);
      const isEq = records.selectedBike === b.id;
      const sw = b.palette ? b.palette.main : LIVERIES[selectedLivery].main;
      return `
        <button class="bike-item ${b.id === previewBikeId ? 'active' : ''}" data-bike-id="${b.id}">
          <div class="bike-item-left">
            <span class="bike-swatch" style="background:${sw}"></span>
            <div>
              <div class="bike-item-name">${b.name}</div>
              <div class="bike-item-sub">${b.tag}</div>
            </div>
          </div>
          <span class="bike-item-badge ${isOwned ? 'owned' : 'price'}">${isEq ? 'EQUIPPED' : isOwned ? 'OWNED' : b.price + ' 🪙'}</span>
        </button>
      `;
    }).join('');

    ui.bikeList.querySelectorAll('.bike-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        previewBikeId = btn.dataset.bikeId;
        renderGarage();
      });
    });

    renderMissionsInto(ui.garageMissions, 4);
  }

  function startGaragePreviewLoop() {
    stopGaragePreviewLoop();
    const drawPreview = (t) => {
      if (ui.garage.classList.contains('hidden') || !garageCtx) return;
      const gw = garageCanvas.width;
      const gh = garageCanvas.height;
      garageCtx.clearRect(0, 0, gw, gh);
      // Soft spotlight pedestal
      const spot = garageCtx.createRadialGradient(gw / 2, gh - 26, 8, gw / 2, gh - 26, 110);
      spot.addColorStop(0, 'rgba(0, 229, 255, 0.35)');
      spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
      garageCtx.fillStyle = spot;
      garageCtx.beginPath();
      garageCtx.ellipse(gw / 2, gh - 26, 110, 24, 0, 0, Math.PI * 2);
      garageCtx.fill();

      const bike = BIKES.find((b) => b.id === previewBikeId) || BIKES[0];
      const liv = bike.palette || LIVERIES[selectedLivery];
      const sway = Math.sin(t * 0.0018) * 0.35;
      garageCtx.save();
      garageCtx.translate(gw / 2, gh - 28);
      garageCtx.scale(1.22, 1.22);
      drawSportBike(0, 0, 1, liv, sway, 0, false, bike.id === 'phantomh2' || bike.id === 'valkyriegp', t * 0.012, true);
      garageCtx.restore();
      garageAnimId = requestAnimationFrame(drawPreview);
    };
    garageAnimId = requestAnimationFrame(drawPreview);
  }

  function stopGaragePreviewLoop() {
    if (garageAnimId) {
      cancelAnimationFrame(garageAnimId);
      garageAnimId = null;
    }
  }

  // ==================== HELPERS ====================
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeIn = (a, b, p) => a + (b - a) * Math.pow(p, 2);
  const easeInOut = (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5);
  const percentRemaining = (n, total) => (n % total) / total;
  const rnd = (min, max) => min + Math.random() * (max - min);
  const rndChoice = (arr) => arr[Math.floor(Math.random() * arr.length)];

  function findSegment(z) {
    const len = segments.length;
    if (!len) return null;
    const idx = ((Math.floor(z / SEGMENT_LENGTH) % len) + len) % len;
    return segments[idx];
  }

  // ==================== TRACK BUILDER ====================
  function lastY() {
    return segments.length === 0 ? 0 : segments[segments.length - 1].p2.world.y;
  }

  function addSegment(curve, y) {
    const n = segments.length;
    segments.push({
      index: n,
      p1: { world: { y: lastY(), z: n * SEGMENT_LENGTH }, camera: {}, screen: {} },
      p2: { world: { y, z: (n + 1) * SEGMENT_LENGTH }, camera: {}, screen: {} },
      curve,
      sprites: [],
      coins: [],
      entities: [],
      boostPad: null, // -0.62, 0, or 0.62
      isStartFinish: false,
      clip: 0,
      alt: Math.floor(n / RUMBLE_LENGTH) % 2 === 0,
    });
  }

  function addRoad(enter, hold, leave, curve, hill = 0) {
    const startY = lastY();
    const endY = startY + Math.round(hill) * SEGMENT_LENGTH;
    const total = enter + hold + leave;
    for (let n = 0; n < enter; n++) {
      addSegment(easeIn(0, curve, n / enter), easeInOut(startY, endY, n / total));
    }
    for (let n = 0; n < hold; n++) {
      addSegment(curve, easeInOut(startY, endY, (enter + n) / total));
    }
    for (let n = 0; n < leave; n++) {
      addSegment(easeInOut(curve, 0, n / leave), easeInOut(startY, endY, (enter + hold + n) / total));
    }
  }

  function buildTrack() {
    segments = [];
    // Balanced, thrilling circuit with long straights, sweepers, S-curves, rolling hills & hairpins
    addRoad(0, 60, 0, 0, 0);               // Start/finish straight
    addRoad(25, 55, 25, 2.2, 22);          // Climbing right sweeper
    addRoad(25, 45, 25, 0, -18);           // Crest descent
    addRoad(30, 50, 30, -3.2, 16);         // Fast left bend
    addRoad(20, 30, 20, 3.8, -10);         // Chicane right
    addRoad(20, 30, 20, -3.6, 8);          // Chicane left
    addRoad(30, 70, 30, 0, 28);            // Hill climb straight
    addRoad(25, 40, 25, 4.4, -28);         // Downhill right sweeper
    addRoad(20, 55, 20, 0, -14);           // Coastal straight
    addRoad(35, 65, 35, -2.6, 20);         // Long sweeping left
    addRoad(25, 35, 25, 4.1, -24);         // Sharp canyon right
    addRoad(20, 45, 20, -2.4, 18);         // Flowing climb
    addRoad(20, 35, 20, 2.0, -18);         // Return hill drop
    addRoad(25, 70, 25, 0, 0);             // Final sprint back to start/finish

    // Gently close Y elevation to 0 on final segments so loop seam is completely invisible
    const endY = lastY();
    const fixLen = Math.min(80, segments.length);
    for (let i = 0; i < fixLen; i++) {
      const seg = segments[segments.length - fixLen + i];
      const t1 = i / fixLen;
      const t2 = (i + 1) / fixLen;
      seg.p1.world.y = lerp(seg.p1.world.y, 0, t1);
      seg.p2.world.y = lerp(seg.p2.world.y, 0, t2);
    }

    // Ensure loop start/end match exactly
    segments[segments.length - 1].p2.world.y = segments[0].p1.world.y;
    trackLength = segments.length * SEGMENT_LENGTH;

    // Mark start/finish banner & checkered line
    for (let i = 0; i < 6; i++) {
      segments[i].isStartFinish = true;
    }
    segments[2].sprites.push({ type: 'arch', offset: 0, scale: 1.0, label: 'MASBHA' });

    // Place highway checkpoint arches
    const cpCount = 3;
    for (let c = 1; c < cpCount; c++) {
      const idx = Math.floor((segments.length / cpCount) * c);
      segments[idx].sprites.push({ type: 'arch', offset: 0, scale: 1.0, label: c === 1 ? 'SECTOR 2' : 'SECTOR 3' });
    }

    // Place boost pads along exciting lanes
    const boostSpots = [45, 190, 340, 500, 680, 860, 1020, 1180];
    const lanes = [-0.6, 0, 0.6];
    boostSpots.forEach((idx, i) => {
      if (idx < segments.length - 10) {
        segments[idx].boostPad = lanes[i % lanes.length];
        segments[idx + 1].boostPad = lanes[i % lanes.length];
        segments[idx + 2].boostPad = lanes[i % lanes.length];
      }
    });

    // Place inviting ribbons of golden coins right in front of the player & along the track
    const coinLanes = [0, -0.42, 0.42, -0.64, 0.64];
    // Immediate starter trail visible straight ahead on the menu & start line
    for (let i = 12; i <= 36; i += 4) {
      segments[i].coins.push({ offset: 0, collected: false, phase: i * 0.45 });
    }
    for (let n = 60; n < segments.length - 20; n += 56) {
      const lane = coinLanes[Math.floor(n / 56) % coinLanes.length];
      const count = 6;
      for (let k = 0; k < count; k++) {
        const idx = n + k * 4;
        if (idx < segments.length - 10) {
          const weave = Math.sin(k * 0.55) * (Math.abs(segments[idx].curve) > 1.5 ? 0.14 : 0);
          segments[idx].coins.push({
            offset: clamp(lane + weave, -0.78, 0.78),
            collected: false,
            phase: (n + k * 4) * 0.35,
          });
        }
      }
    }

    // Place roadside props
    for (let n = 8; n < segments.length - 6; n += 5) {
      const seg = segments[n];
      if (Math.abs(seg.curve) > 2.2) {
        // Chevron warning signs on outside of sharp turns
        const signSide = seg.curve > 0 ? -1.45 : 1.45;
        seg.sprites.push({ type: 'chevron', offset: signSide, dir: seg.curve > 0 ? 1 : -1 });
      }
      if (n % 2 === 0) {
        seg.sprites.push({ type: 'flora', offset: -1.6 - Math.random() * 1.4, size: 0.9 + Math.random() * 0.45 });
        seg.sprites.push({ type: 'flora', offset: 1.6 + Math.random() * 1.4, size: 0.9 + Math.random() * 0.45 });
      }
      if (n % 45 === 0) {
        seg.sprites.push({ type: 'billboard', offset: Math.random() > 0.5 ? -2.0 : 2.0, variant: Math.floor(n / 45) % 4 });
      }
      if (n % 15 === 0 && Math.abs(seg.curve) < 1.5) {
        seg.sprites.push({ type: 'post', offset: -1.16 });
        seg.sprites.push({ type: 'post', offset: 1.16 });
      }
    }

    buildMinimap();
  }

  function buildMinimap() {
    let x = 0;
    let z = 0;
    let heading = 0;
    const pts = [];
    let minX = 0, maxX = 0, minZ = 0, maxZ = 0;

    for (let i = 0; i < segments.length; i += 6) {
      heading += segments[i].curve * 0.0155;
      x += Math.sin(heading);
      z -= Math.cos(heading);
      pts.push({ x, z, segIndex: i });
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }

    minimapPoints = pts;
    minimapBounds = { minX, maxX, minZ, maxZ };
  }

  // ==================== ENTITIES (RIVALS & TRAFFIC) ====================
  function spawnEntities() {
    entities = [];
    const laneChoices = [-0.66, -0.22, 0.22, 0.66];

    if (mode === 'race') {
      // 15 AI rival motorcycles spread ahead on the grid and circuit
      const numRivals = 15;
      for (let i = 0; i < numRivals; i++) {
        const z = 1800 + i * 2400 + rnd(0, 600);
        const offset = laneChoices[i % laneChoices.length] + rnd(-0.08, 0.08);
        const palette = RIVAL_PALETTES[i % RIVAL_PALETTES.length];
        const skill = 0.72 + (i / numRivals) * 0.3; // balanced competitive pack
        entities.push({
          kind: 'moto',
          z: z % trackLength,
          lap: 1,
          totalDist: z,
          offset: clamp(offset, -0.78, 0.78),
          targetOffset: clamp(offset, -0.78, 0.78),
          laneTimer: rnd(1.5, 4.5),
          speed: 0,
          maxSpeed: MAX_SPEED_UNITS * (0.68 + skill * 0.25),
          palette,
          lean: 0,
          nearMissed: false,
          num: 10 + i * 3,
        });
      }
    } else {
      // Endless Highway: dense mix of cars, trucks, and cruising motorcycles
      const count = 26;
      for (let i = 0; i < count; i++) {
        const z = (i * (trackLength / count) + rnd(200, 900)) % trackLength;
        const r = Math.random();
        const kind = r < 0.22 ? 'truck' : r < 0.42 ? 'moto' : 'car';
        const offset = laneChoices[Math.floor(Math.random() * laneChoices.length)];
        const palette = RIVAL_PALETTES[Math.floor(Math.random() * RIVAL_PALETTES.length)];
        entities.push({
          kind,
          z,
          lap: 1,
          totalDist: z,
          offset,
          targetOffset: offset,
          laneTimer: rnd(2.5, 6),
          speed: kind === 'truck' ? MAX_SPEED_UNITS * 0.3 : kind === 'car' ? MAX_SPEED_UNITS * 0.42 : MAX_SPEED_UNITS * 0.56,
          maxSpeed: kind === 'truck' ? MAX_SPEED_UNITS * 0.34 : kind === 'car' ? MAX_SPEED_UNITS * 0.46 : MAX_SPEED_UNITS * 0.6,
          palette,
          lean: 0,
          nearMissed: false,
          num: 1 + (i % 99),
        });
      }
    }
  }

  // ==================== PARTICLES & FLOATING TEXT ====================
  function emitParticle(x, y, vx, vy, color, size, life, gravity = 0) {
    particles.push({ x, y, vx, vy, color, size, life, maxLife: life, gravity });
    if (particles.length > 140) particles.shift();
  }

  function addFloatingText(text, x, y, color = '#ffe066', scale = 1) {
    floatingTexts.push({ text, x, y, color, scale, life: 0.95, maxLife: 0.95 });
  }

  function showBanner(text, duration = 1.9) {
    ui.banner.textContent = text;
    ui.banner.classList.add('show');
    bannerTimer = duration;
  }

  // ==================== GAME FLOW ====================
  function resetRace() {
    position = 0;
    totalDistance = 0;
    playerX = 0;
    speed = 0;
    steer = 0;
    nitro = 100;
    wheelie = 0;
    boostTimer = 0;
    invulnTimer = 0;
    crashTimer = 0;
    shakeAmount = 0;
    cameraRoll = 0;
    offRoad = false;
    lap = 1;
    raceTime = 0;
    endlessTimeLeft = 60;
    score = 0;
    runCoins = 0;
    coinStreak = 0;
    coinStreakTimer = 0;
    wheelieTime = 0;
    runCompletedMissions = [];
    topSpeedKmh = 0;
    nearMissCount = 0;
    combo = 0;
    comboTimer = 0;
    nextCheckpointDist = 28000;
    checkpointCount = 0;
    biomeIndex = mode === 'race' ? 0 : 0;
    skyOffset = 0;
    hillOffset = 0;
    nearHillOffset = 0;
    particles = [];
    floatingTexts = [];
    playerPlace = mode === 'race' ? 16 : 1;

    buildTrack();
    spawnEntities();
    updateBiomeUI();
    updateHUD();
  }

  function requestMotionPermission() {
    if (tiltEnabled) return;
    if (typeof DeviceOrientationEvent === 'undefined') return;
    const attach = () => {
      if (tiltEnabled) return;
      tiltEnabled = true;
      window.addEventListener('deviceorientation', handleDeviceOrientation, { passive: true });
    };
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      DeviceOrientationEvent.requestPermission()
        .then((res) => {
          if (res === 'granted') attach();
        })
        .catch(() => {});
    } else {
      attach();
    }
  }

  function handleDeviceOrientation(e) {
    if (e.gamma === null && e.beta === null) return;
    // Detect screen orientation so tilting phone LEFT always steers LEFT
    const angle = (screen.orientation && typeof screen.orientation.angle === 'number')
      ? screen.orientation.angle
      : (typeof window.orientation === 'number' ? window.orientation : 0);

    let raw = 0;
    if (angle === 90) {
      raw = e.beta || 0;
    } else if (angle === -90 || angle === 270) {
      raw = -(e.beta || 0);
    } else if (angle === 180) {
      raw = -(e.gamma || 0);
    } else {
      raw = e.gamma || 0; // Portrait default: negative = tilted left, positive = tilted right
    }

    if (tiltZero === null) tiltZero = raw;
    const rel = raw - tiltZero;
    const deadzone = 2.6;
    const maxTilt = 22;
    let norm = 0;
    if (Math.abs(rel) > deadzone) {
      norm = clamp((Math.abs(rel) - deadzone) / (maxTilt - deadzone), 0, 1) * Math.sign(rel);
    }
    tiltSteer = lerp(tiltSteer, norm, 0.35);
    tiltActive = true;
  }

  function startGame() {
    stopGaragePreviewLoop();
    audio.init();
    if (isTouchDevice) {
      requestMotionPermission();
      tiltZero = null; // recalibrate straight-ahead angle on each race start
      if (tiltHintEl) {
        tiltHintEl.textContent = 'TILT LEFT / RIGHT TO STEER • HOLD TO NITRO';
        tiltHintEl.classList.remove('hidden', 'fade');
        setTimeout(() => tiltHintEl.classList.add('fade'), 4000);
      }
    }
    resetRace();
    ui.menu.classList.add('hidden');
    ui.garage.classList.add('hidden');
    ui.pause.classList.add('hidden');
    ui.finish.classList.add('hidden');
    ui.hud.classList.remove('hidden');

    if (mode === 'race') {
      state = 'countdown';
      countdownTimer = 3.2;
      lastCountdownNum = 4;
      ui.countdownOverlay.classList.remove('hidden');
      ui.posLabel.textContent = 'POS';
      ui.lapLabel.textContent = 'LAP';
      ui.timeLabel.textContent = 'TIME';
      ui.scoreLabel.textContent = 'SCORE';
      ui.minimapWrap.classList.remove('hidden');
    } else {
      state = 'racing';
      countdownTimer = 0;
      ui.countdownOverlay.classList.add('hidden');
      ui.posLabel.textContent = 'DIST';
      ui.lapLabel.textContent = 'STAGE';
      ui.timeLabel.textContent = 'TIME LEFT';
      ui.scoreLabel.textContent = 'SCORE';
      ui.minimapWrap.classList.remove('hidden');
      showBanner('GO! SPLIT TRAFFIC FOR NITRO', 2.2);
      audio.playCountdown(true);
    }
  }

  function togglePause() {
    if (state === 'racing') {
      state = 'paused';
      ui.pause.classList.remove('hidden');
      audio.updateEngine(0, 1, false, false, false, false);
    } else if (state === 'paused') {
      state = 'racing';
      ui.pause.classList.add('hidden');
    }
  }

  function returnToMenu() {
    state = 'menu';
    ui.hud.classList.add('hidden');
    ui.pause.classList.add('hidden');
    ui.finish.classList.add('hidden');
    ui.countdownOverlay.classList.add('hidden');
    ui.menu.classList.remove('hidden');
    audio.updateEngine(0, 1, false, false, false, false);
    updateRecordsUI();
  }

  function finishRace() {
    state = 'finished';
    audio.updateEngine(0, 1, false, false, false, false);
    ui.hud.classList.add('hidden');
    ui.finish.classList.remove('hidden');

    let isNewRecord = false;
    if (mode === 'race') {
      const place = playerPlace;
      const ord = place === 1 ? 'ST' : place === 2 ? 'ND' : place === 3 ? 'RD' : 'TH';
      ui.finishBadge.textContent = place <= 3 ? 'PODIUM FINISH' : 'CHECKERED FLAG';
      ui.finishTitle.textContent = `${place}${ord} PLACE!`;
      ui.stat1Label.textContent = 'FINISH TIME';
      ui.stat1Val.textContent = formatTime(raceTime);

      const podiumBonus = Math.max(0, (17 - place) * 750);
      score += podiumBonus;

      if (!records.bestGpTime || (place === 1 && raceTime < records.bestGpTime) || (!records.bestGpTime && place <= 3)) {
        records.bestGpTime = raceTime;
        isNewRecord = true;
        saveRecords();
      }
      audio.playFinish(place <= 3);
    } else {
      ui.finishBadge.textContent = 'TIME UP';
      ui.finishTitle.textContent = `${(totalDistance / 10000).toFixed(1)} KM`;
      ui.stat1Label.textContent = 'SURVIVED';
      ui.stat1Val.textContent = formatTime(raceTime);

      if (score > records.bestEndlessScore) {
        records.bestEndlessScore = Math.round(score);
        isNewRecord = true;
        saveRecords();
      }
      audio.playFinish(score >= 5000);
    }

    records.totalCoins = (records.totalCoins || 0) + runCoins;
    if (mode === 'race') {
      records.missionStats.bestPlace = Math.min(records.missionStats.bestPlace || 16, playerPlace);
    }
    checkMissions(false);
    saveRecords();

    if (ui.finishMissions) {
      if (runCompletedMissions.length) {
        ui.finishMissions.classList.remove('hidden');
        ui.finishMissions.innerHTML = runCompletedMissions
          .map((m) => `<div>★ MISSION COMPLETE: ${m.title} (+${m.reward} COINS)</div>`)
          .join('');
      } else {
        ui.finishMissions.classList.add('hidden');
      }
    }

    ui.recordBadge.classList.toggle('hidden', !isNewRecord);
    ui.stat2Val.textContent = `${Math.round(topSpeedKmh)} KM/H`;
    ui.stat3Val.textContent = String(nearMissCount);
    if (ui.statCoinsVal) ui.statCoinsVal.textContent = String(runCoins);
    ui.stat4Val.textContent = Math.round(score).toLocaleString();
    updateRecordsUI();
  }

  function updateBiomeUI() {
    ui.biomeChip.textContent = BIOMES[biomeIndex].name;
  }

  // ==================== UPDATE LOOP ====================
  function update(dt) {
    // Menu attract-mode camera cruise
    if (state === 'menu') {
      coinSpin += dt * 4.5;
      idleDemoPos = (idleDemoPos + dt * 3600) % trackLength;
      position = idleDemoPos;
      const seg = findSegment(position);
      if (seg) {
        skyOffset = (skyOffset + seg.curve * 0.002 * dt * 60) % 1000;
        hillOffset = (hillOffset + seg.curve * 0.004 * dt * 60) % 1000;
        nearHillOffset = (nearHillOffset + seg.curve * 0.007 * dt * 60) % 1000;
      }
      wheelSpin += dt * 16;
      return;
    }

    if (state === 'paused' || state === 'finished') return;

    // Countdown handling
    if (state === 'countdown') {
      countdownTimer -= dt;
      const num = Math.ceil(countdownTimer);
      if (num !== lastCountdownNum) {
        lastCountdownNum = num;
        if (num >= 1 && num <= 3) {
          ui.countdownText.textContent = String(num);
          ui.countdownText.classList.remove('go');
          ui.countdownText.style.animation = 'none';
          void ui.countdownText.offsetWidth;
          ui.countdownText.style.animation = '';
          audio.playCountdown(false);
        } else if (num <= 0) {
          ui.countdownText.textContent = 'GO!';
          ui.countdownText.classList.add('go');
          ui.countdownText.style.animation = 'none';
          void ui.countdownText.offsetWidth;
          ui.countdownText.style.animation = '';
          audio.playCountdown(true);
          state = 'racing';
          setTimeout(() => ui.countdownOverlay.classList.add('hidden'), 650);
        }
      }
      // Revving engine slightly during countdown
      const revRatio = keys.up ? 0.34 : 0.08;
      audio.updateEngine(revRatio, 1, keys.up, false, false, true);
      return;
    }

    // Active racing!
    raceTime += dt;
    missionCheckTimer += dt;
    if (missionCheckTimer >= 0.4) {
      missionCheckTimer = 0;
      checkMissions(true);
    }
    coinSpin += dt * 5.2;
    if (coinStreakTimer > 0) {
      coinStreakTimer -= dt;
      if (coinStreakTimer <= 0) coinStreak = 0;
    }
    if (bannerTimer > 0) {
      bannerTimer -= dt;
      if (bannerTimer <= 0) ui.banner.classList.remove('show');
    }
    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) {
        combo = 0;
        ui.comboPill.classList.add('hidden');
      }
    }
    if (invulnTimer > 0) invulnTimer -= dt;
    if (crashTimer > 0) crashTimer -= dt;
    if (boostTimer > 0) boostTimer -= dt;
    shakeAmount = Math.max(0, shakeAmount - dt * 26);

    const playerSeg = findSegment(position + PLAYER_Z);
    const prevPos = position;
    const speedRatio = speed / MAX_SPEED_UNITS;

    const bike = getActiveBike();

    // Auto-accelerate on mobile/touch devices (no gas button needed!)
    const autoGas = isTouchDevice && !touchBrake && !keys.down;
    const gasPressed = keys.up || autoGas;
    const brakePressed = keys.down || touchBrake;

    // Nitro logic
    const wantsNitro = (keys.nitro || touchHoldNitro) && nitro > 2 && crashTimer <= 0 && speed > MAX_SPEED_UNITS * 0.18;
    const nitroActive = wantsNitro || boostTimer > 0;
    if (wantsNitro) {
      nitro = Math.max(0, nitro - dt * (32 / bike.nitroMult));
    } else if (!nitroActive) {
      // Passive recharge when riding fast or doing wheelie
      const recharge = ((speedRatio > 0.55 ? 5.5 : 2.2) + (wheelie > 0.3 ? 11 : 0)) * bike.nitroMult;
      nitro = Math.min(100, nitro + dt * recharge);
    }

    // Wheelie logic
    const canWheelie = (keys.wheelie || touchWheelie) && speedRatio > 0.25 && !offRoad && crashTimer <= 0;
    wheelie = lerp(wheelie, canWheelie ? 1 : 0, dt * (canWheelie ? 5.5 : 7.5));
    if (wheelie > 0.45) {
      score += dt * 180 * wheelie;
      wheelieTime += dt;
      records.missionStats.wheelie = (records.missionStats.wheelie || 0) + dt;
    }

    // Acceleration / Braking / Drag (scaled by active motorcycle!)
    const baseMax = MAX_SPEED_UNITS * bike.speedMult * (nitroActive ? 1.18 : 1.0);
    const accelRate = (nitroActive ? 9800 : 5400) * bike.accelMult;
    const brakeRate = 11500;
    const decelRate = 2900;

    if (crashTimer > 0) {
      speed = Math.max(0, speed - 7500 * dt);
    } else if (gasPressed || nitroActive) {
      // Slight torque drop-off near top speed
      const torque = 1.12 - Math.min(0.65, (speed / baseMax) * 0.55);
      speed += accelRate * torque * dt;
    } else if (brakePressed) {
      speed -= brakeRate * dt;
    } else {
      speed -= decelRate * dt;
    }

    // Off-road surface check
    offRoad = Math.abs(playerX) > 1.03;
    if (offRoad) {
      const offMax = MAX_SPEED_UNITS * 0.54;
      if (speed > offMax) speed -= 9800 * dt;
      shakeAmount = Math.max(shakeAmount, speedRatio * 3.8);
      if (Math.random() < 0.65 && speed > 1000) {
        emitParticle(
          width / 2 + rnd(-28, 28),
          height - 46 + rnd(-8, 8),
          rnd(-140, 140),
          rnd(-120, -30),
          biomeIndex === 2 ? '#64748b' : '#b7a98c',
          rnd(3, 7),
          0.35,
          260
        );
      }
    }

    speed = clamp(speed, 0, baseMax);
    const kmh = speed * SPEED_TO_KMH;
    if (kmh > topSpeedKmh) topSpeedKmh = kmh;
    if (kmh > (records.missionStats.maxSpeed || 0)) {
      records.missionStats.maxSpeed = kmh;
    }

    // Steering & lean physics (Keyboard + smooth analog Mobile Tilt + Drag fallback!)
    const keySteer = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    let steerInput = keySteer;
    if (keySteer === 0) {
      if (touchDragActive && Math.abs(touchDragSteer) > 0.04) {
        steerInput = touchDragSteer;
      } else if (tiltActive) {
        steerInput = tiltSteer;
      }
    }
    steerInput = clamp(steerInput, -1, 1);
    const steerAuthority = (0.35 + Math.min(1, speedRatio * 1.45) * 1.65) * bike.handleMult * (crashTimer > 0 ? 0.3 : 1);
    const dx = dt * 1.18 * steerAuthority;

    if (steerInput !== 0) {
      playerX += steerInput * dx;
    }

    // Centrifugal force pulls bike outward on curves
    playerX -= dx * speedRatio * playerSeg.curve * CENTRIFUGAL;
    playerX = clamp(playerX, -2.0, 2.0);

    // Smooth visual lean angle & subtle camera roll
    const targetLean = steerInput * clamp(0.45 + speedRatio * 0.7, 0, 1) + clamp(-playerSeg.curve * speedRatio * 0.08, -0.25, 0.25);
    steer = lerp(steer, clamp(targetLean, -1.15, 1.15), dt * 9.5);
    cameraRoll = lerp(cameraRoll, steer * 0.045, dt * 7);

    // Advance road position
    const distStep = speed * dt;
    position += distStep;
    totalDistance += distStep;
    wheelSpin += dt * (4 + speedRatio * 34);
    speedLinePhase += dt * (12 + speedRatio * 42);

    // Passive speed score
    score += distStep * 0.008 * (1 + combo * 0.15);

    // Boost pad trigger
    const curSeg = findSegment(position + PLAYER_Z);
    if (curSeg && curSeg.boostPad !== null && Math.abs(playerX - curSeg.boostPad) < 0.26) {
      if (boostTimer < 0.35) {
        audio.playBoostPad();
        addFloatingText('BOOST!', width / 2, height * 0.56, '#00e5ff', 1.25);
        nitro = Math.min(100, nitro + 18);
        score += 250;
      }
      boostTimer = 0.85;
      speed = Math.max(speed, MAX_SPEED_UNITS * 1.06);
      shakeAmount = Math.max(shakeAmount, 5.5);
    }

    // Coin collection across the player's current & adjacent segments
    const baseCoinSegIdx = findSegment(position + PLAYER_Z).index;
    for (let ds = -1; ds <= 1; ds++) {
      const cSeg = segments[(baseCoinSegIdx + ds + segments.length) % segments.length];
      if (!cSeg || !cSeg.coins.length) continue;
      for (let c = 0; c < cSeg.coins.length; c++) {
        const coin = cSeg.coins[c];
        if (coin.collected) continue;
        if (Math.abs(playerX - coin.offset) < 0.24) {
          coin.collected = true;
          runCoins += 1;
          records.missionStats.coins = (records.missionStats.coins || 0) + 1;
          coinStreak += 1;
          coinStreakTimer = 1.6;
          checkMissions(true);
          const pts = 100 + Math.min(200, combo * 25);
          score += pts;
          nitro = Math.min(100, nitro + 4);
          audio.playCoin(coinStreak);
          const screenX = width / 2 + (coin.offset - playerX) * 260;
          addFloatingText(`+${pts}`, clamp(screenX, 120, width - 120), height * 0.62, '#ffd54f', 0.95);
          for (let p = 0; p < 10; p++) {
            emitParticle(
              width / 2 + rnd(-18, 18),
              height - 82 + rnd(-14, 14),
              rnd(-180, 180),
              rnd(-190, -20),
              Math.random() > 0.3 ? '#ffd54f' : '#ffffff',
              rnd(2.5, 5.5),
              rnd(0.22, 0.42),
              340
            );
          }
        }
      }
    }

    // Parallax backgrounds scroll with curve
    skyOffset = (skyOffset + curSeg.curve * distStep * 0.0005) % 1000;
    hillOffset = (hillOffset + curSeg.curve * distStep * 0.001) % 1000;
    nearHillOffset = (nearHillOffset + curSeg.curve * distStep * 0.0018) % 1000;

    // Wrap track & handle laps / biome progression
    if (position >= trackLength) {
      position -= trackLength;
      // Respawn coins for the new lap
      for (let i = 0; i < segments.length; i++) {
        for (let c = 0; c < segments[i].coins.length; c++) {
          segments[i].coins[c].collected = false;
        }
      }
      if (mode === 'race') {
        if (lap < TOTAL_LAPS) {
          lap += 1;
          biomeIndex = (lap - 1) % BIOMES.length;
          updateBiomeUI();
          audio.playLap(lap === TOTAL_LAPS);
          showBanner(lap === TOTAL_LAPS ? 'FINAL LAP!' : `LAP ${lap} / ${TOTAL_LAPS}`, 2.1);
        } else {
          // Crossed finish line!
          finishRace();
          return;
        }
      } else {
        lap += 1;
        biomeIndex = (biomeIndex + 1) % BIOMES.length;
        updateBiomeUI();
      }
    }

    // Endless mode checkpoint & timer
    if (mode === 'endless') {
      endlessTimeLeft -= dt;
      if (totalDistance >= nextCheckpointDist) {
        checkpointCount += 1;
        nextCheckpointDist += 28000;
        const bonus = Math.max(12, 22 - checkpointCount);
        endlessTimeLeft += bonus;
        score += 1000;
        audio.playLap(false);
        showBanner(`CHECKPOINT! +${bonus}s`, 2.0);
        if (checkpointCount % 2 === 0) {
          biomeIndex = (biomeIndex + 1) % BIOMES.length;
          updateBiomeUI();
        }
      }
      if (endlessTimeLeft <= 0) {
        endlessTimeLeft = 0;
        finishRace();
        return;
      }
    }

    // Knee-slider sparks when leaning hard at high speed!
    if (Math.abs(steer) > 0.72 && speedRatio > 0.6 && !offRoad && crashTimer <= 0 && Math.random() < 0.55) {
      const side = steer > 0 ? 1 : -1;
      emitParticle(
        width / 2 + side * 44,
        height - 34,
        -side * rnd(70, 190),
        rnd(-90, -10),
        Math.random() > 0.35 ? '#fde047' : '#ff9800',
        rnd(1.8, 3.8),
        rnd(0.14, 0.28),
        320
      );
    }

    // Exhaust / nitro particles behind player bike
    if (nitroActive && speed > 1000) {
      const bx = width / 2 + steer * 16;
      const by = height - 48;
      emitParticle(bx + rnd(-10, 10), by, rnd(-45, 45), rnd(80, 180), Math.random() > 0.35 ? '#00e5ff' : '#ffffff', rnd(4, 9), 0.22);
      emitParticle(bx + rnd(-16, 16), by + 4, rnd(-60, 60), rnd(110, 220), '#ff9800', rnd(3, 6), 0.16);
    }

    // Update entities (AI rivals / traffic)
    updateEntities(dt, prevPos);

    // Update particles & floating texts
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
    }

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const t = floatingTexts[i];
      t.life -= dt;
      if (t.life <= 0) {
        floatingTexts.splice(i, 1);
        continue;
      }
      t.y -= dt * 78;
    }

    // Simulated 6-speed gearbox & audio
    const gear = speed < 150 ? 1 : clamp(Math.floor(speedRatio * 6) + 1, 1, 6);
    audio.updateEngine(speedRatio, gear, gasPressed || nitroActive, nitroActive, offRoad, true);

    updateHUD(gear, nitroActive, kmh);
  }

  function updateEntities(dt, prevPos) {
    let aheadCount = 0;

    for (let i = 0; i < entities.length; i++) {
      const e = entities[i];

      // AI steering / lane weaving
      e.laneTimer -= dt;
      if (e.laneTimer <= 0) {
        e.laneTimer = rnd(2.2, 5.2);
        const lanes = [-0.7, -0.24, 0.24, 0.7];
        e.targetOffset = lanes[Math.floor(Math.random() * lanes.length)] + rnd(-0.06, 0.06);
      }
      const prevOff = e.offset;
      e.offset = lerp(e.offset, e.targetOffset, dt * (e.kind === 'moto' ? 1.8 : 0.9));

      const seg = findSegment(e.z);
      const curveLean = seg ? clamp(-seg.curve * 0.14, -0.6, 0.6) : 0;
      e.lean = lerp(e.lean, clamp((e.offset - prevOff) * 14 + curveLean, -1, 1), dt * 6);

      // Speed control (rubber-banding in race mode keeps pack thrilling!)
      if (mode === 'race') {
        const distDiff = totalDistance - e.totalDist; // >0 means player ahead
        const rubber = clamp(distDiff / 14000, -0.14, 0.18);
        const cornerSlow = seg ? Math.max(0.76, 1 - Math.abs(seg.curve) * 0.04) : 1;
        const targetSpd = e.maxSpeed * cornerSlow * (1 + rubber);
        e.speed = lerp(e.speed, targetSpd, dt * 1.4);
      } else {
        e.speed = e.maxSpeed;
      }

      e.z += e.speed * dt;
      e.totalDist += e.speed * dt;
      if (e.z >= trackLength) {
        e.z -= trackLength;
        e.lap += 1;
        e.nearMissed = false;
      }

      if (mode === 'race' && e.totalDist > totalDistance) {
        aheadCount += 1;
      }

      // Compute relative distance ahead of player's bike
      let relZ = e.z - (position + PLAYER_Z);
      if (relZ < -trackLength / 2) relZ += trackLength;
      if (relZ > trackLength / 2) relZ -= trackLength;

      // Reset near-miss flag when far behind/ahead
      if (relZ > 1600 || relZ < -900) {
        e.nearMissed = false;
      }

      // Collision & Near-Miss detection (matched 1:1 to rendered road-unit widths)
      const hitHalfWidth = e.kind === 'truck' ? 0.16 : e.kind === 'car' ? 0.14 : 0.085;
      const nearWidth = hitHalfWidth + 0.19;

      if (relZ > -180 && relZ < 280) {
        const latDist = Math.abs(playerX - e.offset);
        if (latDist < hitHalfWidth && invulnTimer <= 0) {
          // Collision!
          const relSpeed = Math.max(0, speed - e.speed);
          const sideSwipe = latDist > hitHalfWidth * 0.55;
          if (sideSwipe && relSpeed < 4500) {
            // Glancing scrape with sparks
            const push = playerX < e.offset ? -0.22 : 0.22;
            playerX = clamp(playerX + push, -1.9, 1.9);
            speed = Math.max(speed * 0.82, 1200);
            shakeAmount = 8;
            invulnTimer = 0.45;
            audio.playCrash(0.55);
            spawnSparks(width / 2 + (playerX < e.offset ? 34 : -34), height - 95, 16);
          } else {
            // Heavy hit
            speed = Math.max(speed * 0.36, 900);
            const push = playerX < e.offset ? -0.34 : 0.34;
            playerX = clamp(playerX + push, -1.8, 1.8);
            crashTimer = 0.55;
            invulnTimer = 1.25;
            shakeAmount = 16;
            combo = 0;
            ui.comboPill.classList.add('hidden');
            audio.playCrash(1.0);
            spawnSparks(width / 2, height - 105, 28);
            addFloatingText('CRASH!', width / 2, height * 0.52, '#ff3b5c', 1.3);
          }
          e.nearMissed = true;
        } else if (!e.nearMissed && latDist >= hitHalfWidth && latDist < nearWidth && speed > MAX_SPEED_UNITS * 0.42 && relZ < 40) {
          // Thrilling NEAR MISS!
          e.nearMissed = true;
          nearMissCount += 1;
          records.missionStats.nearmiss = (records.missionStats.nearmiss || 0) + 1;
          checkMissions(true);
          combo = Math.min(10, combo + 1);
          comboTimer = 3.6;
          const pts = 250 * combo;
          score += pts;
          nitro = Math.min(100, nitro + 14);
          audio.playNearMiss(combo);
          addFloatingText(`NEAR MISS +${pts}`, width / 2 + (e.offset < playerX ? -75 : 75), height * 0.58, '#ffb703', 1 + combo * 0.04);
          ui.comboPill.classList.remove('hidden');
          ui.comboMult.textContent = `x${combo}`;
          // Re-trigger bump animation
          ui.comboPill.style.animation = 'none';
          void ui.comboPill.offsetWidth;
          ui.comboPill.style.animation = '';
        }
      }
    }

    if (mode === 'race') {
      playerPlace = aheadCount + 1;
    }
  }

  function spawnSparks(x, y, count) {
    for (let i = 0; i < count; i++) {
      emitParticle(
        x + rnd(-12, 12),
        y + rnd(-12, 12),
        rnd(-260, 260),
        rnd(-240, 40),
        Math.random() > 0.4 ? '#fde047' : '#ff5722',
        rnd(2.5, 5.5),
        rnd(0.22, 0.48),
        520
      );
    }
  }

  // ==================== HUD UPDATE ====================
  function updateHUD(gear = 1, nitroActive = false, kmh = 0) {
    if (mode === 'race') {
      ui.pos.innerHTML = `${playerPlace}<small>/16</small>`;
      ui.lap.innerHTML = `${Math.min(lap, TOTAL_LAPS)}<small>/${TOTAL_LAPS}</small>`;
      ui.time.textContent = formatTime(raceTime);
    } else {
      ui.pos.innerHTML = `${(totalDistance / 10000).toFixed(1)}<small>km</small>`;
      ui.lap.textContent = String(checkpointCount + 1);
      ui.time.textContent = formatTime(endlessTimeLeft);
      ui.time.style.color = endlessTimeLeft < 10 ? '#ff3b5c' : '#fff';
    }

    ui.score.textContent = Math.round(score).toLocaleString();
    if (ui.coins) ui.coins.textContent = String(runCoins);
    ui.speed.textContent = String(Math.round(kmh));
    ui.gear.textContent = kmh < 3 ? 'N' : String(gear);

    // Tachometer arc (length = 233)
    const speedRatio = clamp(speed / MAX_SPEED_UNITS, 0, 1.18);
    const gearMin = (gear - 1) / 6;
    const rpmNorm = clamp((speedRatio - gearMin) / (1 / 6 + 0.04), 0.05, 1);
    const arcLen = 233;
    const displayNorm = kmh < 4 ? 0.03 : clamp(0.18 + rpmNorm * 0.82, 0, 1);
    ui.rpmFill.style.strokeDashoffset = String(arcLen * (1 - displayNorm));
    ui.rpmFill.classList.toggle('hot', displayNorm > 0.86 && !nitroActive);
    ui.rpmFill.classList.toggle('nitro', nitroActive);

    ui.nitroFill.style.width = `${Math.round(nitro)}%`;
    ui.nitroPct.textContent = `${Math.round(nitro)}%`;

    ui.pillWheelie.classList.toggle('active', wheelie > 0.35);
    ui.pillOffroad.classList.toggle('active', offRoad);
    ui.pillBoost.classList.toggle('active', nitroActive);
  }

  // ==================== PROJECTION & RENDERING ====================
  function project(p, camX, camY, camZ) {
    p.camera.x = (p.world.x || 0) - camX;
    p.camera.y = p.world.y - camY;
    p.camera.z = p.world.z - camZ;
    p.screen.scale = CAMERA_DEPTH / Math.max(1, p.camera.z);
    p.screen.x = Math.round(width / 2 + (p.screen.scale * p.camera.x * width) / 2);
    p.screen.y = Math.round(height / 2 - (p.screen.scale * p.camera.y * height) / 2);
    p.screen.w = Math.round((p.screen.scale * ROAD_WIDTH * width) / 2);
  }

  function drawQuad(x1, y1, w1, x2, y2, w2, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x1 - w1, y1);
    ctx.lineTo(x2 - w2, y2);
    ctx.lineTo(x2 + w2, y2);
    ctx.lineTo(x1 + w1, y1);
    ctx.closePath();
    ctx.fill();
  }

  function drawBackground(biome, horizonY) {
    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, Math.max(horizonY + 40, height * 0.55));
    sky.addColorStop(0, biome.skyTop);
    sky.addColorStop(0.58, biome.skyMid);
    sky.addColorStop(1, biome.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Stars (Alpine & Midnight)
    if (biome.stars) {
      ctx.fillStyle = '#fff';
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        ctx.globalAlpha = s.a;
        const sx = ((s.x * width - skyOffset * 0.6) % width + width) % width;
        const sy = s.y * height;
        if (sy < horizonY) {
          ctx.beginPath();
          ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    // Glowing retro-synth sun / moon
    const sunX = width * 0.5 - ((skyOffset * 0.55) % (width * 0.4));
    const sunY = horizonY - Math.min(height * 0.14, 96);
    const sunR = Math.min(width, height) * 0.115;

    const glow = ctx.createRadialGradient(sunX, sunY, sunR * 0.3, sunX, sunY, sunR * 2.4);
    glow.addColorStop(0, biome.sunGlow);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * 2.4, 0, Math.PI * 2);
    ctx.fill();

    const sunGrad = ctx.createLinearGradient(sunX, sunY - sunR, sunX, sunY + sunR);
    sunGrad.addColorStop(0, '#fff7d6');
    sunGrad.addColorStop(0.5, biome.sunColor);
    sunGrad.addColorStop(1, biome.skyBot);
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();

    // Classic horizontal cut stripes on lower half of sun
    ctx.fillStyle = biome.skyBot;
    for (let i = 0; i < 4; i++) {
      const sy = sunY + sunR * (0.28 + i * 0.18);
      ctx.globalAlpha = 0.25 + i * 0.14;
      ctx.fillRect(sunX - sunR, sy, sunR * 2, 2 + i * 1.4);
    }
    ctx.globalAlpha = 1;

    // Far mountains
    drawMountainLayer(horizonY + 8, biome.hillFar, hillOffset * 1.2, 86, 0.0024, 0);
    // Mid mountains or city skyline
    if (biome.skyline) {
      drawSkyline(horizonY + 6, nearHillOffset * 1.8);
    } else {
      drawMountainLayer(horizonY + 12, biome.hillMid, nearHillOffset * 1.7, 56, 0.0042, 1.8);
    }
    // Near rolling hills
    drawMountainLayer(horizonY + 14, biome.hillNear, nearHillOffset * 2.5, 28, 0.006, 3.1);

    // Base ground fill below horizon
    ctx.fillStyle = biome.groundFill;
    ctx.fillRect(0, horizonY, width, height - horizonY + 10);
  }

  function drawMountainLayer(baseY, color, offset, amp, freq, phase) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, baseY + 60);
    const step = 28;
    for (let x = 0; x <= width + step; x += step) {
      const wx = x + offset * 4;
      const h =
        Math.sin(wx * freq + phase) * amp * 0.6 +
        Math.sin(wx * freq * 2.3 + phase * 1.4) * amp * 0.3 +
        Math.cos(wx * freq * 0.5) * amp * 0.2;
      ctx.lineTo(x, baseY - Math.max(0, h + amp * 0.45));
    }
    ctx.lineTo(width, baseY + 60);
    ctx.closePath();
    ctx.fill();
  }

  function drawSkyline(baseY, offset) {
    const scroll = ((offset * 3) % width + width) % width;
    for (let pass = -1; pass <= 1; pass++) {
      for (let i = 0; i < skylineBars.length; i++) {
        const b = skylineBars[i];
        const bx = b.x * width - scroll + pass * width;
        const bw = b.w * width;
        const bh = b.h * height;
        if (bx + bw < 0 || bx > width) continue;
        ctx.fillStyle = '#0f1026';
        ctx.fillRect(bx, baseY - bh, bw, bh + 18);
        if (b.windows) {
          ctx.fillStyle = i % 3 === 0 ? 'rgba(0, 229, 255, 0.45)' : 'rgba(255, 46, 147, 0.38)';
          for (let wy = baseY - bh + 8; wy < baseY - 6; wy += 12) {
            for (let wx = bx + 4; wx < bx + bw - 5; wx += 8) {
              if ((wx + wy) % 3 !== 0) {
                ctx.fillRect(wx, wy, 3, 5);
              }
            }
          }
        }
      }
    }
  }

  function drawRoadSegment(seg, biome) {
    const p1 = seg.p1.screen;
    const p2 = seg.p2.screen;

    // Grass / Shoulder
    ctx.fillStyle = seg.alt ? biome.grassLight : biome.grassDark;
    ctx.fillRect(0, p2.y, width, p1.y - p2.y + 1);

    // Rumble strips
    const r1 = p1.w * 1.15;
    const r2 = p2.w * 1.15;
    drawQuad(p1.x, p1.y, r1, p2.x, p2.y, r2, seg.alt ? biome.rumbleLight : biome.rumbleDark);

    // Asphalt surface
    drawQuad(p1.x, p1.y, p1.w, p2.x, p2.y, p2.w, seg.alt ? biome.roadLight : biome.roadDark);

    // Start / Finish checkered strip
    if (seg.isStartFinish) {
      const checks = 10;
      for (let i = 0; i < checks; i++) {
        const f0 = -1 + (2 * i) / checks;
        const f1 = -1 + (2 * (i + 1)) / checks;
        const isWhite = (i + seg.index) % 2 === 0;
        ctx.fillStyle = isWhite ? '#ffffff' : '#111827';
        ctx.beginPath();
        ctx.moveTo(p1.x + p1.w * f0, p1.y);
        ctx.lineTo(p2.x + p2.w * f0, p2.y);
        ctx.lineTo(p2.x + p2.w * f1, p2.y);
        ctx.lineTo(p1.x + p1.w * f1, p1.y);
        ctx.closePath();
        ctx.fill();
      }
    } else if (seg.alt) {
      // Crisp 4-lane dashed markings
      const laneW1 = p1.w * 0.022;
      const laneW2 = p2.w * 0.022;
      drawQuad(p1.x - p1.w * 0.36, p1.y, laneW1, p2.x - p2.w * 0.36, p2.y, laneW2, biome.lane);
      drawQuad(p1.x + p1.w * 0.36, p1.y, laneW1, p2.x + p2.w * 0.36, p2.y, laneW2, biome.lane);
      drawQuad(p1.x, p1.y, laneW1 * 0.85, p2.x, p2.y, laneW2 * 0.85, biome.lane);
    }

    // Glowing boost pad strip on lane
    if (seg.boostPad !== null) {
      const bx1 = p1.x + p1.w * seg.boostPad;
      const bx2 = p2.x + p2.w * seg.boostPad;
      const bw1 = p1.w * 0.16;
      const bw2 = p2.w * 0.16;
      drawQuad(bx1, p1.y, bw1, bx2, p2.y, bw2, seg.alt ? '#00e5ff' : '#38bdf8');
      drawQuad(bx1, p1.y, bw1 * 0.55, bx2, p2.y, bw2 * 0.55, '#e0f2fe');
    }

    // Atmospheric distance fog fade
    if (seg.fog > 0.02) {
      ctx.save();
      ctx.globalAlpha = seg.fog;
      ctx.fillStyle = biome.fog;
      ctx.fillRect(0, p2.y, width, p1.y - p2.y + 1);
      ctx.restore();
    }
  }

  // ==================== PROCEDURAL SPRITES ====================
  function drawSprite(sprite, seg, biome) {
    const p = seg.p1.screen;
    const scale = p.scale;
    const destX = p.x + scale * sprite.offset * ROAD_WIDTH * (width / 2);
    const destY = p.y;
    const unit = scale * width * 0.5 * 540; // visual world unit in screen pixels

    if (unit < 1.5 || destY > height + 200) return;

    ctx.save();
    // Clip sprites behind hill crests
    if (seg.clip < height) {
      ctx.beginPath();
      ctx.rect(0, 0, width, seg.clip);
      ctx.clip();
    }

    if (sprite.type === 'arch') {
      const roadW = p.w * 1.18;
      const archH = Math.min(height * 0.72, p.w * 0.78);
      const pillarW = Math.max(3, p.w * 0.09);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(p.x - roadW, destY - archH, pillarW, archH);
      ctx.fillRect(p.x + roadW - pillarW, destY - archH, pillarW, archH);
      // Crossbar banner
      const bannerH = Math.max(5, archH * 0.24);
      ctx.fillStyle = '#111827';
      ctx.fillRect(p.x - roadW, destY - archH, roadW * 2, bannerH);
      ctx.fillStyle = '#ff5722';
      ctx.fillRect(p.x - roadW, destY - archH + bannerH * 0.78, roadW * 2, Math.max(2, bannerH * 0.22));
      if (bannerH > 13) {
        ctx.fillStyle = '#ffffff';
        ctx.font = `700 italic ${Math.round(bannerH * 0.52)}px "Chakra Petch", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(sprite.label || 'APEX MOTO', p.x, destY - archH + bannerH * 0.42);
      }
    } else if (sprite.type === 'flora') {
      const s = unit * (sprite.size || 1);
      if (biome.propType === 'palm') {
        // Palm tree
        ctx.strokeStyle = '#6b4226';
        ctx.lineWidth = Math.max(1.5, s * 0.14);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(destX, destY);
        ctx.quadraticCurveTo(destX + s * 0.18, destY - s * 0.8, destX + s * 0.05, destY - s * 1.45);
        ctx.stroke();

        const tx = destX + s * 0.05;
        const ty = destY - s * 1.45;
        ctx.fillStyle = '#15803d';
        const fronds = [-1.1, -0.55, 0.55, 1.1, 0];
        fronds.forEach((a) => {
          ctx.beginPath();
          ctx.ellipse(tx + Math.sin(a) * s * 0.42, ty + Math.abs(a) * s * 0.12, s * 0.46, s * 0.12, a * 0.65, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (biome.propType === 'pine') {
        ctx.fillStyle = '#451a03';
        ctx.fillRect(destX - s * 0.07, destY - s * 0.35, s * 0.14, s * 0.35);
        ctx.fillStyle = '#0f4c3a';
        for (let t = 0; t < 3; t++) {
          const y0 = destY - s * (0.28 + t * 0.36);
          const w0 = s * (0.58 - t * 0.14);
          ctx.beginPath();
          ctx.moveTo(destX, y0 - s * 0.65);
          ctx.lineTo(destX - w0, y0);
          ctx.lineTo(destX + w0, y0);
          ctx.closePath();
          ctx.fill();
        }
      } else {
        // Neon streetlamp
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = Math.max(1.5, s * 0.08);
        ctx.beginPath();
        ctx.moveTo(destX, destY);
        ctx.lineTo(destX, destY - s * 1.55);
        ctx.lineTo(destX + (sprite.offset > 0 ? -s * 0.32 : s * 0.32), destY - s * 1.55);
        ctx.stroke();
        const lx = destX + (sprite.offset > 0 ? -s * 0.32 : s * 0.32);
        const ly = destY - s * 1.52;
        ctx.fillStyle = '#67e8f9';
        ctx.beginPath();
        ctx.arc(lx, ly, Math.max(2, s * 0.12), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (sprite.type === 'billboard') {
      const s = unit * 1.1;
      const bw = s * 1.3;
      const bh = s * 0.66;
      ctx.fillStyle = '#475569';
      ctx.fillRect(destX - bw * 0.32, destY - s * 1.2, s * 0.08, s * 1.2);
      ctx.fillRect(destX + bw * 0.24, destY - s * 1.2, s * 0.08, s * 1.2);
      const colors = ['#ff5722', '#00a8ff', '#a855f7', '#eab308'];
      const labels = ['MASBHA', 'NITRO', 'GP', 'TURBO'];
      ctx.fillStyle = colors[sprite.variant % colors.length];
      ctx.fillRect(destX - bw / 2, destY - s * 1.35 - bh * 0.4, bw, bh);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = Math.max(1, s * 0.04);
      ctx.strokeRect(destX - bw / 2, destY - s * 1.35 - bh * 0.4, bw, bh);
      if (bh > 16) {
        ctx.fillStyle = '#fff';
        ctx.font = `700 italic ${Math.round(bh * 0.44)}px "Chakra Petch", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(labels[sprite.variant % labels.length], destX, destY - s * 1.35 + bh * 0.1);
      }
    } else if (sprite.type === 'chevron') {
      const s = unit * 0.72;
      ctx.fillStyle = '#facc15';
      ctx.fillRect(destX - s * 0.35, destY - s * 0.9, s * 0.7, s * 0.56);
      ctx.fillStyle = '#111827';
      ctx.fillRect(destX - s * 0.06, destY - s * 0.34, s * 0.12, s * 0.34);
      ctx.beginPath();
      if (sprite.dir > 0) {
        ctx.moveTo(destX - s * 0.14, destY - s * 0.8);
        ctx.lineTo(destX + s * 0.2, destY - s * 0.62);
        ctx.lineTo(destX - s * 0.14, destY - s * 0.44);
      } else {
        ctx.moveTo(destX + s * 0.14, destY - s * 0.8);
        ctx.lineTo(destX - s * 0.2, destY - s * 0.62);
        ctx.lineTo(destX + s * 0.14, destY - s * 0.44);
      }
      ctx.closePath();
      ctx.fill();
    } else if (sprite.type === 'post') {
      const s = unit * 0.45;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(destX - s * 0.07, destY - s * 0.6, s * 0.14, s * 0.6);
      ctx.fillStyle = biome.propType === 'lamp' ? '#00e5ff' : '#ff5722';
      ctx.fillRect(destX - s * 0.08, destY - s * 0.52, s * 0.16, s * 0.14);
    }

    ctx.restore();
  }

  // ==================== MOTORCYCLE & VEHICLE ART ====================
  function drawSportBike(cx, baseY, scale, livery, lean, wheelieAmt, braking, nitroActive, wheelAngle, detailed = true) {
    ctx.save();
    ctx.translate(cx, baseY);
    ctx.scale(scale, scale);

    const leanShift = lean * 14;

    // 1. Soft multi-layered ground contact shadow + dynamic light reflection on asphalt
    const shadowGrad = ctx.createRadialGradient(leanShift * 0.6, 2, 4, leanShift * 0.6, 2, 48);
    shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0.68)');
    shadowGrad.addColorStop(0.55, 'rgba(0, 0, 0, 0.32)');
    shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.ellipse(leanShift * 0.6, 3, 48, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    if (detailed && (braking || nitroActive)) {
      const glowColor = nitroActive ? 'rgba(0, 229, 255, 0.36)' : 'rgba(255, 32, 64, 0.34)';
      const roadGlow = ctx.createRadialGradient(leanShift * 0.4, 2, 2, leanShift * 0.4, 2, 54);
      roadGlow.addColorStop(0, glowColor);
      roadGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = roadGlow;
      ctx.beginPath();
      ctx.ellipse(leanShift * 0.4, 4, 54, 15, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Lean pivot from rear tire contact patch
    ctx.rotate(lean * 0.36);

    const lift = wheelieAmt * 20;
    const mainColor = livery.main;
    const darkColor = livery.dark;
    const accentColor = livery.accent || '#f8fafc';
    const suitColor = livery.suit || '#181c26';
    const helmetColor = livery.helmet || '#f8fafc';
    const visorColor = livery.visor || '#0ea5e9';

    // 2. Sculpted rear racing slick tire with curved 3D rubber shading
    const tireGrad = ctx.createLinearGradient(-18, 0, 18, 0);
    tireGrad.addColorStop(0, '#07080b');
    tireGrad.addColorStop(0.18, '#171a22');
    tireGrad.addColorStop(0.42, '#2d3340');
    tireGrad.addColorStop(0.55, '#3b4252');
    tireGrad.addColorStop(0.82, '#151820');
    tireGrad.addColorStop(1, '#050608');
    ctx.fillStyle = tireGrad;
    roundRect(-16, -46, 32, 48, 12);
    ctx.fill();

    // Subtle rim pinstripe peeking at upper tire arc
    ctx.strokeStyle = mainColor;
    ctx.lineWidth = 1.6;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.moveTo(-14.5, -34);
    ctx.lineTo(-14.5, -14);
    ctx.moveTo(14.5, -34);
    ctx.lineTo(14.5, -14);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Animated diagonal tire sheen & rain-groove motion lines
    if (detailed) {
      ctx.save();
      roundRect(-15, -45, 30, 46, 11);
      ctx.clip();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
      ctx.lineWidth = 2.2;
      for (let i = -1; i < 6; i++) {
        const ty = -44 + ((wheelAngle * 18 + i * 10) % 48);
        ctx.beginPath();
        ctx.moveTo(-14, ty);
        ctx.quadraticCurveTo(0, ty - 4, 14, ty);
        ctx.stroke();
      }
      // Subtle center crown gloss reflection
      const crownGrad = ctx.createLinearGradient(-5, -46, 5, -46);
      crownGrad.addColorStop(0, 'rgba(255,255,255,0)');
      crownGrad.addColorStop(0.5, 'rgba(255,255,255,0.12)');
      crownGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = crownGrad;
      ctx.fillRect(-5, -46, 10, 48);
      ctx.restore();
    }

    // Rear mudguard / tire hugger
    ctx.fillStyle = '#11151d';
    ctx.beginPath();
    ctx.moveTo(-17, -42);
    ctx.quadraticCurveTo(0, -56, 17, -42);
    ctx.lineTo(15, -36);
    ctx.quadraticCurveTo(0, -47, -15, -36);
    ctx.closePath();
    ctx.fill();

    // 3. Machined Aluminum Swingarm, Brake Disc & Drive Chain
    const swingGrad = ctx.createLinearGradient(-22, -32, -14, -18);
    swingGrad.addColorStop(0, '#94a3b8');
    swingGrad.addColorStop(0.5, '#475569');
    swingGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = swingGrad;
    roundRect(-21.5, -36, 7, 22, 2.5);
    ctx.fill();
    roundRect(14.5, -36, 7, 22, 2.5);
    ctx.fill();

    if (detailed) {
      // Gold anodized axle nuts & rear sprocket/chain hint
      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.arc(-18.5, -22, 2.2, 0, Math.PI * 2);
      ctx.arc(18.5, -22, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-16.5, -30, 1.8, 12); // brake caliper edge
      ctx.fillRect(14.8, -32, 1.8, 14);
      // Rear license / race plate reflector
      ctx.fillStyle = '#111827';
      roundRect(-7, -37, 14, 7, 1.5);
      ctx.fill();
      ctx.fillStyle = '#ff3b30';
      ctx.fillRect(-4.5, -35.5, 9, 2.2);
    }

    // 4. Twin Upswept Carbon / Titanium Superbike Exhausts
    const exY = -34 - lift * 0.25;
    [-1, 1].forEach((side) => {
      const exX = side * 23;
      ctx.save();
      ctx.translate(exX, exY);
      ctx.rotate(side * 0.14);

      // Metallic titanium outer shell
      const exGrad = ctx.createLinearGradient(-6, 0, 6, 0);
      exGrad.addColorStop(0, '#334155');
      exGrad.addColorStop(0.32, '#cbd5e1');
      exGrad.addColorStop(0.62, '#64748b');
      exGrad.addColorStop(1, '#1e293b');
      ctx.fillStyle = exGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 6.2, 7.6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Carbon end-cap ring
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Inner bore glow
      ctx.fillStyle = nitroActive ? '#e0f2fe' : '#090b10';
      ctx.beginPath();
      ctx.ellipse(0, 0.5, 3.8, 4.6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Blazing Nitro Plasma Flame Jet with shock diamond core
      if (nitroActive) {
        const fl = 28 + Math.random() * 18;
        const fGrad = ctx.createLinearGradient(0, 2, 0, fl);
        fGrad.addColorStop(0, '#ffffff');
        fGrad.addColorStop(0.28, '#00e5ff');
        fGrad.addColorStop(0.75, 'rgba(0, 128, 255, 0.72)');
        fGrad.addColorStop(1, 'rgba(0, 229, 255, 0)');
        ctx.fillStyle = fGrad;
        ctx.beginPath();
        ctx.moveTo(-5.5, 2);
        ctx.lineTo(5.5, 2);
        ctx.lineTo(0, fl);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    });

    // Lift upper chassis on wheelie
    ctx.save();
    ctx.translate(0, -lift * 0.55);

    // 5. Aerodynamic Rear MotoGP Winglets (Side Aero Fins)
    ctx.fillStyle = '#0f141e';
    ctx.beginPath();
    ctx.moveTo(-25, -52);
    ctx.lineTo(-37, -56);
    ctx.lineTo(-35, -47);
    ctx.lineTo(-23, -44);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(25, -52);
    ctx.lineTo(37, -56);
    ctx.lineTo(35, -47);
    ctx.lineTo(23, -44);
    ctx.closePath();
    ctx.fill();

    // 6. Sculpted Superbike Belly Pan & Lower Fairing
    const lowerGrad = ctx.createLinearGradient(-26, -46, 26, -46);
    lowerGrad.addColorStop(0, '#090b10');
    lowerGrad.addColorStop(0.25, darkColor);
    lowerGrad.addColorStop(0.5, '#1e2430');
    lowerGrad.addColorStop(0.75, darkColor);
    lowerGrad.addColorStop(1, '#090b10');
    ctx.fillStyle = lowerGrad;
    ctx.beginPath();
    ctx.moveTo(-26, -45);
    ctx.lineTo(26, -45);
    ctx.lineTo(18, -32);
    ctx.lineTo(-18, -32);
    ctx.closePath();
    ctx.fill();

    // 7. Main Sculpted Rear Tail Cowling (3D multi-stop clearcoat gradient)
    const bodyGrad = ctx.createLinearGradient(-28, -68, 28, -42);
    bodyGrad.addColorStop(0, darkColor);
    bodyGrad.addColorStop(0.28, mainColor);
    bodyGrad.addColorStop(0.5, '#ffffff38');
    bodyGrad.addColorStop(0.52, mainColor);
    bodyGrad.addColorStop(0.84, mainColor);
    bodyGrad.addColorStop(1, darkColor);
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(-27, -46);
    ctx.quadraticCurveTo(-28, -66, -15, -76);
    ctx.lineTo(15, -76);
    ctx.quadraticCurveTo(28, -66, 27, -46);
    ctx.quadraticCurveTo(0, -40, -27, -46);
    ctx.closePath();
    ctx.fill();

    // Clean top highlight bevel on tail cowl
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-16, -73.5);
    ctx.lineTo(16, -73.5);
    ctx.stroke();

    // Center Racing Stripe & Ducktail Air Intakes
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.moveTo(-6, -75);
    ctx.lineTo(6, -75);
    ctx.lineTo(9, -46);
    ctx.lineTo(-9, -46);
    ctx.closePath();
    ctx.fill();

    // Dark side air ducts in tail fairing (Ducati/R1 style hollow vents)
    ctx.fillStyle = '#090b10';
    ctx.beginPath();
    ctx.moveTo(-17, -69);
    ctx.lineTo(-10, -72);
    ctx.lineTo(-12, -57);
    ctx.lineTo(-20, -56);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(17, -69);
    ctx.lineTo(10, -72);
    ctx.lineTo(12, -57);
    ctx.lineTo(20, -56);
    ctx.closePath();
    ctx.fill();

    // 8. Aggressive Split LED Boomerang Tail Lights (with intense Brake Bloom)
    ctx.save();
    if (braking) {
      ctx.shadowColor = '#ff1744';
      ctx.shadowBlur = 22;
    } else if (detailed) {
      ctx.shadowColor = '#ff2a4b';
      ctx.shadowBlur = 9;
    }
    ctx.strokeStyle = braking ? '#ff5252' : '#ff1744';
    ctx.lineWidth = braking ? 5.2 : 3.8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Left C-blade LED
    ctx.beginPath();
    ctx.moveTo(-22, -62);
    ctx.quadraticCurveTo(-18, -50, -6, -50);
    ctx.stroke();
    // Right C-blade LED
    ctx.beginPath();
    ctx.moveTo(22, -62);
    ctx.quadraticCurveTo(18, -50, 6, -50);
    ctx.stroke();
    // Bright inner filament core
    ctx.strokeStyle = braking ? '#fff5f5' : '#ff99a8';
    ctx.lineWidth = braking ? 2.2 : 1.4;
    ctx.beginPath();
    ctx.moveTo(-20, -60);
    ctx.quadraticCurveTo(-16, -51, -7, -51);
    ctx.moveTo(20, -60);
    ctx.quadraticCurveTo(16, -51, 7, -51);
    ctx.stroke();
    ctx.restore();

    // Micro amber turn signal accents on outer edge
    if (detailed) {
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-25.5, -51, 3.5, 2.2);
      ctx.fillRect(22, -51, 3.5, 2.2);
    }

    // 9. Carbon-fiber Seat Pad & Clip-on Handlebars + Aero Mirrors
    ctx.fillStyle = '#111318';
    ctx.beginPath();
    ctx.ellipse(0, -76, 14, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const barY = -85 - lift * 0.35;
    // Aerodynamic wing mirrors peeking past grips
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(-38, barY - 12, 8.5, 4.2, -0.25, 0, Math.PI * 2);
    ctx.ellipse(38, barY - 12, 8.5, 4.2, 0.25, 0, Math.PI * 2);
    ctx.fill();
    // Mirror glass sunset reflection
    if (detailed) {
      ctx.fillStyle = '#7dd3fc';
      ctx.beginPath();
      ctx.ellipse(-38, barY - 12, 6, 2.3, -0.25, 0, Math.PI * 2);
      ctx.ellipse(38, barY - 12, 6, 2.3, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    // Mirror stalks
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-27, barY - 2);
    ctx.lineTo(-35, barY - 10);
    ctx.moveTo(27, barY - 2);
    ctx.lineTo(35, barY - 10);
    ctx.stroke();

    // Clip-on bars
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 4.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-32, barY + 2);
    ctx.lineTo(-14, barY - 4);
    ctx.moveTo(32, barY + 2);
    ctx.lineTo(14, barY - 4);
    ctx.stroke();

    // Tinted double-bubble windscreen peeking over cockpit
    const windGrad = ctx.createLinearGradient(0, barY - 22, 0, barY - 2);
    windGrad.addColorStop(0, 'rgba(186, 230, 253, 0.65)');
    windGrad.addColorStop(1, 'rgba(15, 23, 42, 0.45)');
    ctx.fillStyle = windGrad;
    ctx.beginPath();
    ctx.arc(0, barY - 4, 15, Math.PI * 1.05, Math.PI * 1.95);
    ctx.closePath();
    ctx.fill();

    // 10. Articulated MotoGP Rider
    const rx = lean * 12;
    const tuck = nitroActive ? 11 : -wheelieAmt * 8;

    // Rider boots tucked onto rearsets
    [-1, 1].forEach((side) => {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(side * 22 + rx * 0.1, -43, 5.5, 8.5, side * -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = accentColor;
      ctx.fillRect(side * 22 + rx * 0.1 - 3, -46, 6, 2.5);
    });

    // Armored leather thighs & shins gripping fuel tank
    const legGrad = ctx.createLinearGradient(-26, -60, 26, -60);
    legGrad.addColorStop(0, '#090b10');
    legGrad.addColorStop(0.5, suitColor);
    legGrad.addColorStop(1, '#090b10');
    ctx.fillStyle = legGrad;
    ctx.beginPath();
    ctx.ellipse(-20 + rx * 0.25, -58, 9.5, 18, -0.32, 0, Math.PI * 2);
    ctx.ellipse(20 + rx * 0.25, -58, 9.5, 18, 0.32, 0, Math.PI * 2);
    ctx.fill();

    // Knee sliders (bright ceramic pucks)
    [-1, 1].forEach((side) => {
      const kx = side * 27 + rx * 0.18;
      const ky = -51;
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(kx, ky, 4.2, 5.8, side * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    });

    // Arms & Racing Gloves reaching forward to grips
    [-1, 1].forEach((side) => {
      const shoulderX = side * 19 + rx * 0.72;
      const shoulderY = -88 + tuck;
      const gripX = side * 27;
      const gripY = barY + 1;
      ctx.strokeStyle = suitColor;
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(shoulderX, shoulderY);
      ctx.quadraticCurveTo(side * 30 + rx * 0.35, (shoulderY + gripY) * 0.5 + 3, gripX, gripY);
      ctx.stroke();
      // Livery sleeve stripe
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(shoulderX, shoulderY + 1);
      ctx.lineTo(side * 27 + rx * 0.25, (shoulderY + gripY) * 0.5);
      ctx.stroke();
      // Racing glove knuckle cap
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(gripX, gripY, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.arc(gripX, gripY - 1, 2.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Fitted leather racing jacket torso with 3D lighting
    const torsoGrad = ctx.createLinearGradient(-22 + rx * 0.6, -90 + tuck, 22 + rx * 0.6, -70 + tuck);
    torsoGrad.addColorStop(0, '#0a0c12');
    torsoGrad.addColorStop(0.28, suitColor);
    torsoGrad.addColorStop(0.5, '#3b4252');
    torsoGrad.addColorStop(0.72, suitColor);
    torsoGrad.addColorStop(1, '#0a0c12');
    ctx.fillStyle = torsoGrad;
    ctx.beginPath();
    ctx.moveTo(-21 + rx * 0.62, -68 + tuck);
    ctx.quadraticCurveTo(-24 + rx * 0.72, -92 + tuck, -14 + rx * 0.78, -98 + tuck);
    ctx.lineTo(14 + rx * 0.78, -98 + tuck);
    ctx.quadraticCurveTo(24 + rx * 0.72, -92 + tuck, 21 + rx * 0.62, -68 + tuck);
    ctx.quadraticCurveTo(0 + rx * 0.65, -62 + tuck, -21 + rx * 0.62, -68 + tuck);
    ctx.closePath();
    ctx.fill();

    // Sculpted waist belt panel
    ctx.fillStyle = mainColor;
    ctx.beginPath();
    ctx.ellipse(rx * 0.62, -69 + tuck, 16, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Aerodynamic MotoGP Speed Hump on back
    const humpGrad = ctx.createLinearGradient(rx * 0.78 - 10, -96 + tuck, rx * 0.78 + 10, -76 + tuck);
    humpGrad.addColorStop(0, darkColor);
    humpGrad.addColorStop(0.42, mainColor);
    humpGrad.addColorStop(0.65, '#ffedd555');
    humpGrad.addColorStop(1, darkColor);
    ctx.fillStyle = humpGrad;
    ctx.beginPath();
    ctx.ellipse(rx * 0.78, -86 + tuck, 10.5, 16.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Crisp accent racing chevron on speed hump
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.moveTo(rx * 0.78, -94 + tuck);
    ctx.lineTo(rx * 0.78 + 5, -86 + tuck);
    ctx.lineTo(rx * 0.78, -89 + tuck);
    ctx.lineTo(rx * 0.78 - 5, -86 + tuck);
    ctx.closePath();
    ctx.fill();

    // Carbon shoulder armor cups
    [-1, 1].forEach((side) => {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.ellipse(side * 17.5 + rx * 0.72, -88 + tuck, 6, 4.8, side * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    });

    // 11. Glossy Full-Face MotoGP Helmet with Aero Spoiler & Iridescent Visor
    const hx = rx * 0.96;
    const hy = -111 + tuck * 1.15;

    // Neck base collar
    ctx.fillStyle = '#090b10';
    ctx.beginPath();
    ctx.ellipse(hx, hy + 13, 11, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Glossy sphere shell gradient
    const hGrad = ctx.createRadialGradient(hx - 6, hy - 8, 2, hx, hy, 19);
    hGrad.addColorStop(0, '#ffffff');
    hGrad.addColorStop(0.28, helmetColor);
    hGrad.addColorStop(0.78, helmetColor);
    hGrad.addColorStop(1, darkColor);
    ctx.fillStyle = hGrad;
    ctx.beginPath();
    ctx.arc(hx, hy, 17.5, 0, Math.PI * 2);
    ctx.fill();

    // Helmet aggressive center racing stripe + twin side arcs
    ctx.fillStyle = darkColor;
    ctx.beginPath();
    ctx.moveTo(hx - 3.5, hy - 17);
    ctx.lineTo(hx + 3.5, hy - 17);
    ctx.lineTo(hx + 2.2, hy + 12);
    ctx.lineTo(hx - 2.2, hy + 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = mainColor;
    ctx.beginPath();
    ctx.arc(hx, hy, 15.5, -Math.PI * 0.85, -Math.PI * 0.58);
    ctx.lineTo(hx - 5, hy - 3);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(hx, hy, 15.5, -Math.PI * 0.42, -Math.PI * 0.15);
    ctx.lineTo(hx + 5, hy - 3);
    ctx.closePath();
    ctx.fill();

    // Rear Helmet Aero Spoiler Fin
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.beginPath();
    ctx.moveTo(hx - 12, hy - 3);
    ctx.lineTo(hx, hy - 8);
    ctx.lineTo(hx + 12, hy - 3);
    ctx.lineTo(hx + 9, hy + 3);
    ctx.lineTo(hx, hy - 1);
    ctx.lineTo(hx - 9, hy + 3);
    ctx.closePath();
    ctx.fill();

    // Subtle air intake vents on top
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(hx - 7.5, hy - 13, 3, 4.5);
    ctx.fillRect(hx + 4.5, hy - 13, 3, 4.5);

    // Mirror-tinted side visor sheen peeking smoothly
    const visGrad = ctx.createLinearGradient(hx - 15, hy - 2, hx + 15, hy + 8);
    visGrad.addColorStop(0, visorColor);
    visGrad.addColorStop(0.5, '#0f172a');
    visGrad.addColorStop(1, visorColor);
    ctx.fillStyle = visGrad;
    ctx.beginPath();
    ctx.arc(hx, hy + 3, 14.2, Math.PI * 1.14, Math.PI * 1.86);
    ctx.closePath();
    ctx.fill();

    // Crisp glossy helmet clearcoat specular highlight
    if (detailed) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
      ctx.beginPath();
      ctx.ellipse(hx - 6.5, hy - 9.5, 4.8, 2.3, -0.55, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    ctx.restore();
  }

  function drawEntitySprite(e, seg) {
    const p = seg.p1.screen;
    const scale = p.scale;
    const destX = p.x + scale * e.offset * ROAD_WIDTH * (width / 2);
    const destY = p.y;
    const rw = p.w; // road half-width in screen pixels at this depth

    if (rw < 8 || destY > height + 160) return;

    ctx.save();
    if (seg.clip < height) {
      ctx.beginPath();
      ctx.rect(0, 0, width, seg.clip);
      ctx.clip();
    }

    if (e.kind === 'moto') {
      // Match sportbike width (~52px unscaled) to ~0.078 of road half-width
      const bikeScale = (rw * 0.078) / 52;
      drawSportBike(destX, destY, bikeScale, e.palette, e.lean, 0, false, false, wheelSpin, rw > 180);
    } else if (e.kind === 'car') {
      const w = rw * 0.24;
      const h = w * 0.55;
      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.fillRect(destX - w * 0.54, destY - h * 0.08, w * 1.08, h * 0.16);
      // Tires
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(destX - w * 0.48, destY - h * 0.24, w * 0.2, h * 0.24);
      ctx.fillRect(destX + w * 0.28, destY - h * 0.24, w * 0.2, h * 0.24);
      // Body
      ctx.fillStyle = e.palette.main;
      roundRect(destX - w / 2, destY - h * 0.68, w, h * 0.54, Math.max(2, h * 0.14));
      ctx.fill();
      // Roof cabin
      ctx.fillStyle = e.palette.dark;
      ctx.beginPath();
      ctx.moveTo(destX - w * 0.36, destY - h * 0.66);
      ctx.lineTo(destX - w * 0.24, destY - h * 1.05);
      ctx.lineTo(destX + w * 0.24, destY - h * 1.05);
      ctx.lineTo(destX + w * 0.36, destY - h * 0.66);
      ctx.closePath();
      ctx.fill();
      // Rear window
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.moveTo(destX - w * 0.3, destY - h * 0.68);
      ctx.lineTo(destX - w * 0.2, destY - h * 0.98);
      ctx.lineTo(destX + w * 0.2, destY - h * 0.98);
      ctx.lineTo(destX + w * 0.3, destY - h * 0.68);
      ctx.closePath();
      ctx.fill();
      // Tail lights
      ctx.fillStyle = '#ff2a4b';
      ctx.fillRect(destX - w * 0.45, destY - h * 0.52, w * 0.18, h * 0.13);
      ctx.fillRect(destX + w * 0.27, destY - h * 0.52, w * 0.18, h * 0.13);
    } else if (e.kind === 'truck') {
      const w = rw * 0.28;
      const h = w * 0.9;
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(destX - w * 0.54, destY - h * 0.05, w * 1.08, h * 0.1);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(destX - w * 0.46, destY - h * 0.15, w * 0.22, h * 0.15);
      ctx.fillRect(destX + w * 0.24, destY - h * 0.15, w * 0.22, h * 0.15);
      // Cargo box
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(destX - w / 2, destY - h, w, h * 0.86);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = Math.max(1, w * 0.025);
      ctx.strokeRect(destX - w / 2, destY - h, w, h * 0.86);
      // Colored stripe
      ctx.fillStyle = e.palette.main;
      ctx.fillRect(destX - w / 2, destY - h * 0.62, w, h * 0.14);
      // Tail lights
      ctx.fillStyle = '#ff2a4b';
      ctx.fillRect(destX - w * 0.44, destY - h * 0.26, w * 0.16, h * 0.06);
      ctx.fillRect(destX + w * 0.28, destY - h * 0.26, w * 0.16, h * 0.06);
    }

    ctx.restore();
  }

  function drawCoin(coin, seg) {
    if (coin.collected) return;
    const p = seg.p1.screen;
    const scale = p.scale;
    const destX = p.x + scale * coin.offset * ROAD_WIDTH * (width / 2);
    const rw = p.w;
    const r = Math.max(3, rw * 0.068);
    if (r < 3 || p.y > height + 120) return;

    const bob = Math.sin(coinSpin * 1.15 + coin.phase) * r * 0.42;
    const destY = p.y - r * 1.75 - bob;
    const spinW = Math.max(0.18, Math.abs(Math.cos(coinSpin + coin.phase)));

    ctx.save();
    if (seg.clip < height) {
      ctx.beginPath();
      ctx.rect(0, 0, width, seg.clip);
      ctx.clip();
    }

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.beginPath();
    ctx.ellipse(destX, p.y - r * 0.12, r * 0.85 * spinW, r * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft outer glow
    ctx.fillStyle = 'rgba(255, 213, 79, 0.28)';
    ctx.beginPath();
    ctx.arc(destX, destY, r * 1.48, 0, Math.PI * 2);
    ctx.fill();

    // Coin body (3D spin illusion)
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.ellipse(destX, destY, r * spinW, r, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffd54f';
    ctx.beginPath();
    ctx.ellipse(destX, destY, r * 0.78 * spinW, r * 0.78, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rim highlight
    ctx.strokeStyle = '#fff7b2';
    ctx.lineWidth = Math.max(1, r * 0.14);
    ctx.beginPath();
    ctx.ellipse(destX, destY, r * 0.92 * spinW, r * 0.92, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Inner emblem stripe when facing front
    if (spinW > 0.42 && r > 7) {
      ctx.fillStyle = '#b45309';
      ctx.font = `800 ${Math.round(r * 1.05)}px "Chakra Petch", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('$', destX, destY + 1);
    }

    ctx.restore();
  }

  function roundRect(x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  // ==================== MAIN RENDER ====================
  function render() {
    if (!segments.length) return;
    const biome = BIOMES[biomeIndex];

    ctx.save();
    // Apply subtle camera shake on crash/offroad/boost
    if (shakeAmount > 0.2 && state === 'racing') {
      ctx.translate(rnd(-shakeAmount, shakeAmount), rnd(-shakeAmount * 0.7, shakeAmount * 0.7));
    }

    // Subtle dynamic lean roll
    if (state !== 'menu') {
      ctx.translate(width / 2, height / 2);
      ctx.rotate(cameraRoll);
      ctx.translate(-width / 2, -height / 2);
    }

    const baseSegment = findSegment(position);
    const basePercent = percentRemaining(position, SEGMENT_LENGTH);
    const playerSegment = findSegment(position + PLAYER_Z);
    const playerPercent = percentRemaining(position + PLAYER_Z, SEGMENT_LENGTH);
    const playerY = lerp(playerSegment.p1.world.y, playerSegment.p2.world.y, playerPercent);

    // Dynamic horizon responds to hill slope
    const slope = (playerSegment.p2.world.y - playerSegment.p1.world.y) / SEGMENT_LENGTH;
    const horizonY = Math.round(height * 0.49 + slope * 130);

    drawBackground(biome, horizonY);

    // Project road segments front-to-back & draw road surface
    let maxy = height;
    let x = 0;
    let dx = -(baseSegment.curve * basePercent);

    const drawList = [];

    for (let n = 0; n < DRAW_DISTANCE; n++) {
      const seg = segments[(baseSegment.index + n) % segments.length];
      const looped = seg.index < baseSegment.index;
      seg.clip = maxy;
      seg.fog = Math.pow(n / DRAW_DISTANCE, 2.2) * 0.9;

      const camZ = position - (looped ? trackLength : 0);
      project(seg.p1, playerX * ROAD_WIDTH - x, playerY + CAMERA_HEIGHT, camZ);
      project(seg.p2, playerX * ROAD_WIDTH - x - dx, playerY + CAMERA_HEIGHT, camZ);

      x += dx;
      dx += seg.curve;

      if (seg.p1.camera.z <= CAMERA_DEPTH || seg.p2.screen.y >= seg.p1.screen.y || seg.p2.screen.y >= maxy) {
        continue;
      }

      drawRoadSegment(seg, biome);
      drawList.push(seg);
      maxy = seg.p2.screen.y;
    }

    // Group visible entities by their segment index for clean back-to-front painter's sort
    const entitiesBySeg = new Map();
    for (let i = 0; i < entities.length; i++) {
      const e = entities[i];
      const seg = findSegment(e.z);
      if (!seg) continue;
      if (!entitiesBySeg.has(seg.index)) entitiesBySeg.set(seg.index, []);
      entitiesBySeg.get(seg.index).push(e);
    }

    // Draw sprites and vehicles back-to-front
    for (let i = drawList.length - 1; i >= 0; i--) {
      const seg = drawList[i];
      for (let s = 0; s < seg.sprites.length; s++) {
        drawSprite(seg.sprites[s], seg, biome);
      }
      for (let c = 0; c < seg.coins.length; c++) {
        drawCoin(seg.coins[c], seg);
      }
      const list = entitiesBySeg.get(seg.index);
      if (list) {
        for (let k = 0; k < list.length; k++) {
          drawEntitySprite(list[k], seg);
        }
      }
    }

    // Draw player motorcycle in foreground (skip on menu overlay so road feels open & cinematic, or show cruising!)
    const nitroActive = ((keys.nitro || touchHoldNitro) && nitro > 2 && crashTimer <= 0) || boostTimer > 0;
    const bikeBlink = invulnTimer > 0 && Math.floor(invulnTimer * 16) % 2 === 0;
    if (!bikeBlink) {
      const bounce = state === 'racing' ? Math.sin(position * 0.02) * (speed / MAX_SPEED_UNITS) * (offRoad ? 6 : 2.2) : Math.sin(performance.now() * 0.004) * 2;
      const bikeScale = Math.min(1.62, Math.max(1.05, Math.min(width, height) / 490));
      drawSportBike(
        width / 2,
        height - 26 + bounce,
        bikeScale,
        getPlayerLivery(),
        state === 'menu' ? Math.sin(performance.now() * 0.0012) * 0.28 : steer,
        wheelie,
        (keys.down || touchBrake) && state === 'racing',
        nitroActive && state === 'racing',
        wheelSpin,
        true
      );
    }

    // Speed lines at high speed or Nitro
    const speedRatio = speed / MAX_SPEED_UNITS;
    if (state === 'racing' && (speedRatio > 0.78 || nitroActive)) {
      const intensity = nitroActive ? 0.48 : (speedRatio - 0.78) * 1.4;
      ctx.save();
      ctx.strokeStyle = nitroActive ? 'rgba(0, 229, 255, 0.55)' : 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = nitroActive ? 2.5 : 1.6;
      const lineCount = nitroActive ? 22 : 12;
      for (let i = 0; i < lineCount; i++) {
        const ang = (i / lineCount) * Math.PI * 2 + Math.floor(speedLinePhase) * 0.13;
        const r0 = Math.min(width, height) * (0.28 + ((i * 37) % 10) * 0.025);
        const r1 = r0 + 70 + intensity * 140;
        ctx.globalAlpha = intensity * (0.35 + ((i * 17) % 10) * 0.06);
        ctx.beginPath();
        ctx.moveTo(width / 2 + Math.cos(ang) * r0, height * 0.5 + Math.sin(ang) * r0 * 0.75);
        ctx.lineTo(width / 2 + Math.cos(ang) * r1, height * 0.5 + Math.sin(ang) * r1 * 0.75);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Particles
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Floating pop-up texts (NEAR MISS, BOOST, CRASH)
    for (let i = 0; i < floatingTexts.length; i++) {
      const t = floatingTexts[i];
      const alpha = clamp(t.life / t.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `700 italic ${Math.round(24 * t.scale)}px "Chakra Petch", sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(0,0,0,0.65)';
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
      ctx.restore();
    }

    ctx.restore();

    if (state !== 'menu') {
      renderMinimap();
    }
  }

  function renderMinimap() {
    const mw = miniCanvas.width;
    const mh = miniCanvas.height;
    miniCtx.clearRect(0, 0, mw, mh);

    if (!minimapPoints.length) return;
    const { minX, maxX, minZ, maxZ } = minimapBounds;
    const pad = 16;
    const spanX = Math.max(1, maxX - minX);
    const spanZ = Math.max(1, maxZ - minZ);
    const scale = Math.min((mw - pad * 2) / spanX, (mh - pad * 2) / spanZ);
    const ox = (mw - spanX * scale) / 2;
    const oz = (mh - spanZ * scale) / 2;

    const toMini = (pt) => ({
      x: ox + (pt.x - minX) * scale,
      y: oz + (pt.z - minZ) * scale,
    });

    // Track outline
    miniCtx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    miniCtx.lineWidth = 5;
    miniCtx.lineJoin = 'round';
    miniCtx.beginPath();
    minimapPoints.forEach((pt, idx) => {
      const m = toMini(pt);
      if (idx === 0) miniCtx.moveTo(m.x, m.y);
      else miniCtx.lineTo(m.x, m.y);
    });
    miniCtx.closePath();
    miniCtx.stroke();

    // Rival / nearby dots
    const mapSegToPt = (z) => {
      const ratio = ((z % trackLength) + trackLength) % trackLength / trackLength;
      const idx = Math.floor(ratio * minimapPoints.length) % minimapPoints.length;
      return toMini(minimapPoints[idx]);
    };

    for (let i = 0; i < entities.length; i++) {
      const pt = mapSegToPt(entities[i].z);
      miniCtx.fillStyle = mode === 'race' ? 'rgba(255, 183, 3, 0.85)' : 'rgba(148, 163, 184, 0.65)';
      miniCtx.beginPath();
      miniCtx.arc(pt.x, pt.y, 2.3, 0, Math.PI * 2);
      miniCtx.fill();
    }

    // Player dot
    const pPt = mapSegToPt(position);
    miniCtx.fillStyle = '#00e5ff';
    miniCtx.beginPath();
    miniCtx.arc(pPt.x, pPt.y, 4.5, 0, Math.PI * 2);
    miniCtx.fill();
    miniCtx.strokeStyle = '#ffffff';
    miniCtx.lineWidth = 1.6;
    miniCtx.stroke();
  }

  // ==================== LOOP & RESIZE ====================
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // ==================== INPUT BINDING ====================
  function setKey(code, down) {
    switch (code) {
      case 'ArrowLeft':
      case 'KeyA':
        keys.left = down;
        break;
      case 'ArrowRight':
      case 'KeyD':
        keys.right = down;
        break;
      case 'ArrowUp':
      case 'KeyW':
        keys.up = down;
        break;
      case 'ArrowDown':
      case 'KeyS':
        keys.down = down;
        break;
      case 'Space':
      case 'ShiftLeft':
      case 'ShiftRight':
        keys.nitro = down;
        break;
      case 'KeyE':
      case 'KeyZ':
        keys.wheelie = down;
        break;
      default:
        break;
    }
  }

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    if (e.code === 'KeyM' && !e.repeat) {
      toggleMute();
      return;
    }
    if ((e.code === 'KeyP' || e.code === 'Escape') && !e.repeat) {
      if (state === 'racing' || state === 'paused') togglePause();
      return;
    }
    if ((e.code === 'Enter' || e.code === 'Space') && !e.repeat && state === 'menu') {
      startGame();
      return;
    }
    if (e.code === 'Enter' && !e.repeat && state === 'finished') {
      startGame();
      return;
    }
    setKey(e.code, true);
  });

  window.addEventListener('keyup', (e) => {
    setKey(e.code, false);
  });

  window.addEventListener('blur', () => {
    Object.keys(keys).forEach((k) => (keys[k] = false));
    touchDragActive = false;
    touchDragSteer = 0;
    touchHoldNitro = false;
    touchBrake = false;
    touchWheelie = false;
  });

  // Button-free mobile touch gestures directly on the road canvas:
  // - Tilt phone LEFT / RIGHT to steer (gyroscope / accelerometer)
  // - Fallback drag LEFT / RIGHT if sensor unavailable
  // - Hold anywhere to trigger Nitro boost
  // - Swipe UP for Wheelie, swipe DOWN to Brake
  canvas.addEventListener('touchstart', (e) => {
    if (state !== 'racing') return;
    audio.init();
    requestMotionPermission();
    const t = e.touches[0];
    if (!t) return;
    touchStartX = t.clientX;
    touchStartY = t.clientY;
    touchDragActive = true;
    touchDragSteer = 0;
    touchHoldNitro = true;
    touchBrake = false;
    touchWheelie = false;
  }, { passive: true });

  canvas.addEventListener('touchmove', (e) => {
    if (state !== 'racing' || !touchDragActive) return;
    const t = e.touches[0];
    if (!t) return;
    const dx = t.clientX - touchStartX;
    const dy = t.clientY - touchStartY;
    // Only use drag steering if user drags noticeably or device has no tilt sensor
    if (!tiltActive || Math.abs(dx) > 18) {
      touchDragSteer = clamp(dx / Math.max(85, width * 0.2), -1, 1);
    }
    if (dy < -42) {
      touchWheelie = true;
      touchBrake = false;
    } else if (dy > 48) {
      touchBrake = true;
      touchHoldNitro = false;
      touchWheelie = false;
    } else {
      touchBrake = false;
      touchWheelie = false;
    }
  }, { passive: true });

  const endCanvasTouch = () => {
    touchDragActive = false;
    touchDragSteer = 0;
    touchHoldNitro = false;
    touchBrake = false;
    touchWheelie = false;
  };
  canvas.addEventListener('touchend', endCanvasTouch, { passive: true });
  canvas.addEventListener('touchcancel', endCanvasTouch, { passive: true });

  // UI Buttons
  function toggleMute() {
    const muted = audio.toggleMute();
    ui.soundOn.classList.toggle('hidden', muted);
    ui.soundOff.classList.toggle('hidden', !muted);
  }

  document.getElementById('btn-mute').addEventListener('click', () => {
    audio.init();
    toggleMute();
  });
  document.getElementById('btn-pause').addEventListener('click', togglePause);
  document.getElementById('btn-resume').addEventListener('click', togglePause);
  document.getElementById('btn-restart-pause').addEventListener('click', startGame);
  document.getElementById('btn-menu-pause').addEventListener('click', returnToMenu);
  document.getElementById('btn-start').addEventListener('click', startGame);
  document.getElementById('btn-play-again').addEventListener('click', startGame);
  document.getElementById('btn-menu-finish').addEventListener('click', returnToMenu);
  document.getElementById('btn-open-garage').addEventListener('click', openGarage);
  document.getElementById('btn-finish-garage').addEventListener('click', openGarage);
  document.getElementById('btn-close-garage').addEventListener('click', closeGarage);
  document.getElementById('btn-race-from-garage').addEventListener('click', startGame);
  document.getElementById('btn-bike-action').addEventListener('click', () => {
    const bike = BIKES.find((b) => b.id === previewBikeId) || BIKES[0];
    if (records.ownedBikes.includes(bike.id)) {
      records.selectedBike = bike.id;
      saveRecords();
      audio.playCoin(4);
      renderGarage();
    } else if ((records.totalCoins || 0) >= bike.price) {
      records.totalCoins -= bike.price;
      records.ownedBikes.push(bike.id);
      records.selectedBike = bike.id;
      saveRecords();
      audio.playLap(true);
      renderGarage();
    } else {
      audio.playCrash(0.35);
    }
  });

  // Mode selector
  document.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      mode = btn.dataset.mode;
    });
  });

  // Livery selector
  document.querySelectorAll('.livery-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.livery-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      selectedLivery = btn.dataset.livery;
    });
  });

  // Boot
  window.addEventListener('resize', resize);
  resize();
  buildTrack();
  spawnEntities();
  updateRecordsUI();
  requestAnimationFrame(loop);
})();
