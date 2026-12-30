// ChapterBuilder — Builds all 5 distinct playable 3D chapters of SHADOW: THE LAST ECHO
// Offline Three.js r170 bundle: ../assets/vendor/three.module.js (MIT License)
import { createPbrMaterial, createProceduralEnvMap, createReflectionSurface, createLightShaftApprox } from './render_pipeline.js';
import { createParticleSystem } from './particle_system.js';

export function getChapterEntities(chapterName) {
  switch (chapterName) {
    case 'KaalvanVillage':
      return [
        { id: 'npc_baba', type: 'npc', dialogueId: 'dlg_ch01_baba_welcome', x: -2.4, z: 6.4, titleEn: 'BABA', titleHi: 'बाबा' },
        { id: 'npc_meera_ch1', type: 'npc', dialogueId: 'dlg_ch01_meera_photo', x: 3.4, z: 4.5, titleEn: 'MEERA', titleHi: 'मीरा' },
        { id: 'pickup_rusty_key', type: 'pickup', itemId: 'ev_rusty_house_key', x: 2.3, z: -8.0, titleEn: 'Rusty House Key', titleHi: 'जंग लगी घर की चाबी' },
        { id: 'pickup_photo', type: 'pickup', itemId: 'ev_old_family_photo', x: -3.2, z: -7.5, titleEn: 'Old Photograph', titleHi: 'पुरानी तस्वीर' },
        { id: 'obj_courtyard', type: 'cutscene', cutsceneId: 'evt_ch01_memory_echo', x: 0.0, z: 1.5, titleEn: 'Childhood Courtyard', titleHi: 'बचपन का आँगन' },
        { id: 'puz_locked_room', type: 'puzzle', puzzleId: 'puz_ch01_locked_room', x: 0.0, z: -11.0, titleEn: 'Ancestral House Door', titleHi: 'पुश्तैनी घर का दरवाज़ा' },
        { id: 'puz_photo', type: 'puzzle', puzzleId: 'puz_ch01_photograph', x: -4.2, z: -2.2, titleEn: 'Examine Photo Symbol', titleHi: 'तस्वीर प्रतीक जांचें' },
        { id: 'obj_midnight_bell', type: 'bell', x: 7.5, z: -10.5, titleEn: 'Midnight Bell', titleHi: 'आधी रात की घंटी' },
        { id: 'portal_to_forest', type: 'portal', targetScene: 'WhisperingForest', x: 0.0, z: -21.0, titleEn: 'Enter Whispering Forest', titleHi: 'फुसफुसाते जंगल में जाएँ' },
      ];
    case 'WhisperingForest':
      return [
        { id: 'pickup_marker_1', type: 'pickup', itemId: 'ev_broken_trail_marker', x: -2.5, z: 6.5, titleEn: 'Broken Trail Marker', titleHi: 'टूटा हुआ मार्ग चिह्न' },
        { id: 'pickup_meera_letter', type: 'pickup', itemId: 'ev_meera_letter', x: 4.5, z: 2.0, titleEn: "Meera's Letter", titleHi: 'मीरा का पत्र' },
        { id: 'npc_meera_ch2', type: 'npc', dialogueId: 'dlg_ch02_meera_secret', x: -3.8, z: -2.0, titleEn: 'MEERA', titleHi: 'मीरा' },
        { id: 'npc_watcher', type: 'npc', dialogueId: 'dlg_ch02_watcher_reveal', x: 0.0, z: -13.5, titleEn: 'THE WATCHER', titleHi: 'द वॉचर' },
        { id: 'puz_markers', type: 'puzzle', puzzleId: 'puz_ch02_broken_markers', x: 2.2, z: 7.2, titleEn: 'Trail Marker Check', titleHi: 'मार्ग चिह्न जांच' },
        { id: 'puz_forest_path', type: 'puzzle', puzzleId: 'puz_ch02_forest_path', x: -1.5, z: -7.5, titleEn: 'Mist Trail Sequence', titleHi: 'धुंध मार्ग क्रम' },
        { id: 'puz_stone_symbol', type: 'puzzle', puzzleId: 'puz_ch02_stone_symbol', x: 5.5, z: -9.5, titleEn: 'Carved Forest Monolith', titleHi: 'जंगल का नक्काशीदार पत्थर' },
        { id: 'portal_to_mansion', type: 'portal', targetScene: 'ForgottenMansion', x: 0.0, z: -21.0, titleEn: 'Enter Forgotten Mansion', titleHi: 'भुलाई गई हवेली में जाएँ' },
      ];
    case 'ForgottenMansion':
      return [
        { id: 'pickup_diary', type: 'pickup', itemId: 'ev_fathers_diary', x: 0.0, z: 2.8, titleEn: "Father's Diary", titleHi: 'पिता की डायरी' },
        { id: 'pickup_tape', type: 'pickup', itemId: 'ev_tape_recording_01', x: -5.2, z: -4.5, titleEn: 'Hidden Recording', titleHi: 'छिपी हुई रिकॉर्डिंग' },
        { id: 'puz_basement', type: 'puzzle', puzzleId: 'puz_ch03_hidden_basement', x: 5.2, z: -4.5, titleEn: 'Basement Latch Mechanism', titleHi: 'तहखाना कुंडी यंत्र' },
        { id: 'puz_memory', type: 'puzzle', puzzleId: 'puz_ch03_memory_puzzle', x: -4.2, z: -10.5, titleEn: 'Memory Hall Puzzle', titleHi: 'स्मृति कक्ष पहेली' },
        { id: 'puz_recording', type: 'puzzle', puzzleId: 'puz_ch03_recording', x: 3.5, z: -10.5, titleEn: 'Analyze Hidden Recording', titleHi: 'छिपी रिकॉर्डिंग जांचें' },
        { id: 'portal_to_temple', type: 'portal', targetScene: 'AncientTemple', x: 0.0, z: -19.5, titleEn: 'Enter Ancient Temple', titleHi: 'प्राचीन मंदिर में जाएँ' },
      ];
    case 'AncientTemple':
      return [
        { id: 'npc_keeper', type: 'npc', dialogueId: 'dlg_ch04_keeper_confession', x: -3.2, z: 5.5, titleEn: 'THE KEEPER', titleHi: 'मंदिर का रखवाला' },
        { id: 'pickup_temple_key', type: 'pickup', itemId: 'item_rusted_temple_key', x: -4.5, z: 3.2, titleEn: 'Rusted Temple Key', titleHi: 'जंग लगी मंदिर की चाबी' },
        { id: 'pickup_rubbing', type: 'pickup', itemId: 'ev_temple_symbol_rubbing', x: 4.8, z: 2.0, titleEn: 'Ancient Symbol Rubbing', titleHi: 'प्राचीन प्रतीक छाप' },
        { id: 'puz_align', type: 'puzzle', puzzleId: 'puz_ch04_symbol_alignment', x: 0.0, z: -3.5, titleEn: 'Align Temple Pillars', titleHi: 'मंदिर के स्तंभ मिलाएँ' },
        { id: 'puz_chambers', type: 'puzzle', puzzleId: 'puz_ch04_three_chambers', x: -5.8, z: -9.5, titleEn: 'Three Chambers Relief', titleHi: 'तीन कक्ष नक्काशी' },
        { id: 'puz_mechanism', type: 'puzzle', puzzleId: 'puz_ch04_temple_mechanism', x: 5.8, z: -9.5, titleEn: 'Sanctum Key Lock', titleHi: 'गर्भगृह ताला' },
        { id: 'portal_to_echo', type: 'portal', targetScene: 'EchoChamber', x: 0.0, z: -20.0, titleEn: 'Enter Echo Chamber', titleHi: 'इको चैंबर में जाएँ' },
      ];
    case 'EchoChamber':
      return [
        { id: 'pickup_final_rec', type: 'pickup', itemId: 'ev_final_recording', x: -4.5, z: 5.0, titleEn: 'Final Recording', titleHi: 'अंतिम रिकॉर्डिंग' },
        { id: 'puz_final_rec', type: 'puzzle', puzzleId: 'puz_ch05_final_recording', x: 4.5, z: 5.0, titleEn: 'Listen to Final Recording', titleHi: 'अंतिम रिकॉर्डिंग सुनें' },
        { id: 'puz_reconstruct', type: 'puzzle', puzzleId: 'puz_ch05_memory_reconstruction', x: 0.0, z: 0.2, titleEn: 'Reconstruct Memories', titleHi: 'स्मृतियाँ पुनः जोड़ें' },
        { id: 'puz_last_mech', type: 'puzzle', puzzleId: 'puz_ch05_last_mechanism', x: 0.0, z: -9.5, titleEn: 'THE LAST MECHANISM', titleHi: 'द लास्ट यंत्र' },
      ];
    default:
      return [];
  }
}

export async function mountChapter3D(container, chapterName, { playerManager, graphicsConfig, flashlight, onFallback }) {
  let THREE;
  try {
    THREE = await import('../assets/vendor/three.module.js');
  } catch (err) {
    try {
      THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
    } catch {
      onFallback?.(String(err));
      return null;
    }
  }

  const preset = graphicsConfig?.preset || {
    resolutionScale: 1.0, antialias: false, shadowsEnabled: true, shadowMapSize: 1024,
    shadowDistance: 24, fogDensityMult: 1.0, particleMultiplier: 0.7, reflectionsEnabled: true,
    lightShaftsEnabled: true, envMapEnabled: true, exposure: 1.12,
  };

  const themeMap = {
    KaalvanVillage: { bg: 0x0b1220, fog: 0x111a2e, fogD: 0.028, env: ['#12203f', '#243356', '#1c1714'], hemi: [0x7b96cc, 0x261d17, 0.9], key: [0xcfdfff, 1.35], particles: 'rain', groundTex: 'mud', shaftColor: 0x7ca2dc },
    WhisperingForest: { bg: 0x071311, fog: 0x0e241f, fogD: 0.04, env: ['#0e2a24', '#1d3b32', '#101610'], hemi: [0x598c78, 0x131a14, 0.85], key: [0x9bd6bf, 1.1], particles: 'fireflies', groundTex: 'forest_floor', shaftColor: 0x6ac7aa },
    ForgottenMansion: { bg: 0x120f10, fog: 0x1e1816, fogD: 0.032, env: ['#2b201b', '#3a2c24', '#14100d'], hemi: [0x8b7462, 0x1f1712, 0.85], key: [0xf2c896, 1.25], particles: 'dust', groundTex: 'wood', shaftColor: 0xffd296 },
    AncientTemple: { bg: 0x160e08, fog: 0x291a10, fogD: 0.03, env: ['#3b2210', '#5a361a', '#1c130c'], hemi: [0xd49658, 0x2a1a10, 0.9], key: [0xffbc70, 1.4], particles: 'embers', groundTex: 'stone', shaftColor: 0xffa64a },
    EchoChamber: { bg: 0x080c1c, fog: 0x0f1832, fogD: 0.025, env: ['#152554', '#274074', '#080a16'], hemi: [0x88b4ff, 0x181c30, 1.0], key: [0xaed8ff, 1.45], particles: 'echo_motes', groundTex: 'obsidian', shaftColor: 0x8bd3ff },
  };
  const theme = themeMap[chapterName] || themeMap.KaalvanVillage;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(theme.bg);
  scene.fog = new THREE.FogExp2(theme.fog, theme.fogD * preset.fogDensityMult);

  const camera = new THREE.PerspectiveCamera(58, Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight), 0.1, 150);
  const renderer = new THREE.WebGLRenderer({ antialias: !!preset.antialias, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = preset.exposure;
  renderer.shadowMap.enabled = !!preset.shadowsEnabled;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5) * preset.resolutionScale);
  renderer.setSize(container.clientWidth || window.innerWidth, Math.max(1, container.clientHeight || window.innerHeight));
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const texLoader = new THREE.TextureLoader();
  if (preset.envMapEnabled) {
    const env = createProceduralEnvMap(THREE, renderer, theme.env[0], theme.env[1], theme.env[2]);
    if (env) scene.environment = env;
  }

  scene.add(new THREE.HemisphereLight(theme.hemi[0], theme.hemi[1], theme.hemi[2]));
  const keyLight = new THREE.DirectionalLight(theme.key[0], theme.key[1]);
  keyLight.position.set(16, 26, 12);
  keyLight.castShadow = !!preset.shadowsEnabled;
  if (keyLight.castShadow) {
    keyLight.shadow.mapSize.set(preset.shadowMapSize, preset.shadowMapSize);
    const d = preset.shadowDistance;
    keyLight.shadow.camera.left = -d; keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d; keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0008;
  }
  scene.add(keyLight);
  const rim = new THREE.DirectionalLight(theme.shaftColor, 0.45);
  rim.position.set(-14, 10, -18);
  scene.add(rim);

  // Ground PBR surface
  const groundMat = createPbrMaterial(THREE, texLoader, theme.groundTex, { repeatX: 12, repeatY: 12 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(78, 78), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const colliders = [];
  const addBox = (id, x, z, w, h, d, mat, y = h / 2, collide = true) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = !!preset.shadowsEnabled;
    mesh.receiveShadow = true;
    scene.add(mesh);
    if (collide) colliders.push({ id, minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
    return mesh;
  };

  const plasterMat = createPbrMaterial(THREE, texLoader, 'plaster', { repeatX: 2, repeatY: 2 });
  const thatchMat = createPbrMaterial(THREE, texLoader, 'thatch', { repeatX: 2, repeatY: 2 });
  const woodMat = createPbrMaterial(THREE, texLoader, 'wood', { repeatX: 2, repeatY: 2, roughness: 0.6 });
  const barkMat = createPbrMaterial(THREE, texLoader, 'bark', { repeatX: 1, repeatY: 2 });
  const stoneMat = createPbrMaterial(THREE, texLoader, 'stone', { repeatX: 2, repeatY: 2 });
  const obsidianMat = createPbrMaterial(THREE, texLoader, 'obsidian', { repeatX: 2, repeatY: 2, metalness: 0.45, roughness: 0.25 });
  const leafMat = new THREE.MeshStandardMaterial({ color: chapterName === 'WhisperingForest' ? 0x163223 : 0x1e3828, roughness: 0.92 });
  const lanternGlow = new THREE.MeshBasicMaterial({ color: 0xffc46b });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xdca84a, metalness: 0.78, roughness: 0.26 });

  const addTree = (x, z, scale = 1) => {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.26 * scale, 0.42 * scale, 3.2 * scale, 6), barkMat);
    trunk.position.y = 1.6 * scale;
    trunk.castShadow = !!preset.shadowsEnabled;
    g.add(trunk);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(1.9 * scale, 4.4 * scale, 7), leafMat);
    crown.position.y = 4.6 * scale;
    crown.castShadow = !!preset.shadowsEnabled;
    g.add(crown);
    g.position.set(x, 0, z);
    scene.add(g);
    colliders.push({ id: `tree_${x}_${z}`, minX: x - 0.55 * scale, maxX: x + 0.55 * scale, minZ: z - 0.55 * scale, maxZ: z + 0.55 * scale });
  };

  const addLantern = (x, y, z, color = 0xffb35c, intensity = 2.4) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, y, 6), woodMat);
    post.position.set(x, y / 2, z);
    scene.add(post);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), lanternGlow);
    bulb.position.set(x, y, z);
    scene.add(bulb);
    const pl = new THREE.PointLight(color, intensity, 12);
    pl.position.set(x, y + 0.1, z);
    scene.add(pl);
  };

  const animatedProps = [];

  if (chapterName === 'KaalvanVillage') {
    const path = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 48), createPbrMaterial(THREE, texLoader, 'mud', { repeatX: 2, repeatY: 12, color: 0xbba48a }));
    path.rotation.x = -Math.PI / 2; path.position.y = 0.02; path.receiveShadow = true; scene.add(path);

    const addHut = (id, x, z, w, h, d) => {
      addBox(id, x, z, w, h, d, plasterMat);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, h * 0.65, 4), thatchMat);
      roof.rotation.y = Math.PI / 4; roof.position.set(x, h + h * 0.31, z); roof.castShadow = !!preset.shadowsEnabled; scene.add(roof);
      addLantern(x, h * 0.72, z + d / 2 + 0.35);
    };
    addHut('hut_w1', -8.8, 5, 4.6, 3.0, 4.0);
    addHut('hut_e1', 8.8, 3, 4.4, 2.9, 3.9);
    addHut('hut_w2', -9.2, -6.5, 4.8, 3.2, 4.2);
    addHut('ancestral', 0, -14.2, 7.8, 4.6, 5.6);

    // Rain puddle (reflection approximation)
    const puddle = createReflectionSurface(THREE, 4.5, 3.2, 0x263856, preset.reflectionsEnabled);
    puddle.rotation.x = -Math.PI / 2; puddle.position.set(0.8, 0.03, 5.0); scene.add(puddle);

    // Midnight Bell Shrine
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.1, 0.7, 6), stoneMat);
    base.position.set(7.5, 0.35, -10.5); scene.add(base);
    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.9, 8), goldMat);
    bell.position.set(7.5, 2.0, -10.5); scene.add(bell);
    addLantern(7.5, 2.5, -10.5, 0xffaa50, 2.6);
    colliders.push({ id: 'shrine', minX: 6.1, maxX: 8.9, minZ: -11.9, maxZ: -9.1 });
    for (const [tx, tz] of [[-14, 12], [-15, -2], [-14, -14], [-6, -22], [6, -22], [15, -13], [14, -3], [14, 10], [10, 14], [-10, 15]]) addTree(tx, tz);
  } else if (chapterName === 'WhisperingForest') {
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2;
      const rad = 11 + (i % 3) * 4.5;
      const tx = Math.cos(ang) * rad;
      const tz = Math.sin(ang) * rad - 3;
      if (Math.abs(tx) < 2.8 && tz < -14) continue; // Keep portal corridor open
      addTree(tx, tz, 1.0 + (i % 3) * 0.25);
    }
    // Forest gate arch & ancient monolith
    addBox('gate_l', -3.2, 10, 1.1, 4.4, 1.1, stoneMat);
    addBox('gate_r', 3.2, 10, 1.1, 4.4, 1.1, stoneMat);
    addBox('gate_top', 0, 10, 7.6, 0.85, 1.2, stoneMat, 4.6, false);
    const mono = new THREE.Mesh(new THREE.DodecahedronGeometry(0.9, 0), stoneMat);
    mono.scale.set(0.85, 2.2, 0.7); mono.position.set(5.5, 1.3, -9.5); scene.add(mono);
    const rune = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.45, 16), new THREE.MeshBasicMaterial({ color: 0x6ff2d2, side: THREE.DoubleSide }));
    rune.position.set(5.5, 1.5, -8.8); scene.add(rune); animatedProps.push((t) => { rune.rotation.z = t * 0.9; });
    addLantern(-2.5, 2.2, 6.5, 0x7fd4ba, 2.0);
    addLantern(0, 2.4, -18.5, 0x89f0c8, 2.2);
  } else if (chapterName === 'ForgottenMansion') {
    // Reflective wood floor sheen approx + walls + pillars + central study table
    const floorSheen = createReflectionSurface(THREE, 18, 28, 0x3b2a20, preset.reflectionsEnabled);
    floorSheen.rotation.x = -Math.PI / 2; floorSheen.position.set(0, 0.03, -4); scene.add(floorSheen);
    addBox('wall_w', -10.5, -4, 0.8, 6.0, 30, plasterMat);
    addBox('wall_e', 10.5, -4, 0.8, 6.0, 30, plasterMat);
    addBox('wall_n', 0, -21, 22, 6.0, 0.8, plasterMat);
    for (const px of [-6.5, 6.5]) {
      for (const pz of [5, -4, -13]) addBox(`pil_${px}_${pz}`, px, pz, 0.9, 5.5, 0.9, woodMat);
    }
    addBox('study_table', 0, 1.2, 3.8, 0.9, 1.6, woodMat);
    addLantern(-5.2, 2.1, -4.5, 0xffb366, 2.4);
    addLantern(5.2, 2.1, -4.5, 0xffb366, 2.4);
    addLantern(0, 2.8, -17.5, 0xffc478, 2.6);
  } else if (chapterName === 'AncientTemple') {
    // Reflective sanctum water basin approx + carved pillared mandapa + glowing braziers + three chambers
    const basin = createReflectionSurface(THREE, 7.2, 7.2, 0x20404c, preset.reflectionsEnabled);
    basin.rotation.x = -Math.PI / 2; basin.position.set(0, 0.03, -3.5); scene.add(basin);
    for (const px of [-6.5, -2.5, 2.5, 6.5]) {
      addBox(`tp_${px}_a`, px, 2.5, 0.95, 5.2, 0.95, stoneMat);
      addBox(`tp_${px}_b`, px, -11.5, 0.95, 5.8, 0.95, stoneMat);
    }
    addBox('chamber_w', -8.8, -9.5, 1.4, 4.4, 6.5, stoneMat);
    addBox('chamber_e', 8.8, -9.5, 1.4, 4.4, 6.5, stoneMat);
    addBox('sanctum_back', 0, -21.5, 20, 6.8, 1.2, stoneMat);
    for (const [bx, bz] of [[-4, 4], [4, 4], [-5, -9], [5, -9], [0, -16]]) {
      addLantern(bx, 1.65, bz, 0xff9238, 3.0);
    }
  } else if (chapterName === 'EchoChamber') {
    // Surreal mirror pool floor approximation + giant rotating Echo Resonance Ring + memory pillars
    const pool = createReflectionSurface(THREE, 24, 24, 0x101c3a, preset.reflectionsEnabled);
    pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.03, -4); scene.add(pool);
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.18, 10, 48), goldMat);
    outerRing.position.set(0, 4.2, -9.5); scene.add(outerRing);
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.12, 8, 36), new THREE.MeshBasicMaterial({ color: 0x8bd3ff }));
    innerRing.position.set(0, 4.2, -9.5); scene.add(innerRing);
    animatedProps.push((t) => { outerRing.rotation.z = t * 0.35; innerRing.rotation.x = t * 0.55; });
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      addBox(`echo_p_${i}`, Math.cos(ang) * 9.5, Math.sin(ang) * 9.5 - 4, 1.0, 5.2, 1.0, obsidianMat);
    }
    addLantern(0, 3.5, -9.5, 0x99dcff, 3.8);
  }

  // Atmospheric additive light-shaft cones (approximation, disabled on Low preset)
  if (preset.lightShaftsEnabled) {
    for (const [sx, sz] of [[-4, -3], [4, -9], [0, -15]]) {
      const shaft = createLightShaftApprox(THREE, theme.shaftColor, 12, 2.8, 0.075);
      shaft.position.set(sx, 5.8, sz);
      scene.add(shaft);
    }
  }

  // Soft contact shadow texture
  let contactTex = null;
  try { contactTex = texLoader.load('assets/textures/contact_shadow.png'); } catch {}
  const makeShadowDisc = (rad = 0.65) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(rad * 2, rad * 2),
      contactTex
        ? new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false })
        : new THREE.MeshBasicMaterial({ color: 0x05070c, transparent: true, opacity: 0.45, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2; m.position.y = 0.04;
    return m;
  };

  // Build entity visuals (NPCs, pickups, portals, puzzle markers)
  const entities = getChapterEntities(chapterName);
  const entityMeshes = new Map();
  for (const e of entities) {
    const g = new THREE.Group();
    if (e.type === 'npc') {
      const bodyCol = e.id.includes('watcher') ? 0x161a24 : e.id.includes('meera') ? 0x9e3a4a : e.id.includes('keeper') ? 0xc26e2d : 0xd99b52;
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.98, 4, 8), new THREE.MeshStandardMaterial({ color: bodyCol, roughness: 0.72 }));
      body.position.y = 0.86; body.castShadow = !!preset.shadowsEnabled; g.add(body);
      g.add(makeShadowDisc(0.58));
    } else if (e.type === 'pickup') {
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), new THREE.MeshStandardMaterial({ color: 0xffcf6a, emissive: 0x6b460a, metalness: 0.7, roughness: 0.25 }));
      orb.position.y = 0.52; g.add(orb);
      animatedProps.push((t) => { orb.rotation.y = t * 2.1; orb.position.y = 0.52 + Math.sin(t * 3.0) * 0.1; });
    } else if (e.type === 'portal') {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.12, 8, 28), new THREE.MeshBasicMaterial({ color: 0x7fd4ff }));
      arch.position.y = 1.65; g.add(arch);
      animatedProps.push((t) => { arch.rotation.z = t * 0.8; });
    } else if (e.type === 'puzzle' || e.type === 'cutscene') {
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 0.9, 6), stoneMat);
      ped.position.y = 0.45; g.add(ped);
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), new THREE.MeshBasicMaterial({ color: 0x7ee3ff }));
      gem.position.y = 1.25; g.add(gem);
      animatedProps.push((t) => { gem.rotation.y = -t * 1.8; });
    }
    g.position.set(e.x, 0, e.z);
    scene.add(g);
    entityMeshes.set(e.id, g);
  }

  // Articulated SHADOW playable protagonist rig (Age 22)
  const playerGroup = new THREE.Group();
  playerGroup.add(makeShadowDisc(0.65));
  const rigRoot = new THREE.Group();
  playerGroup.add(rigRoot);

  const jacketMat = new THREE.MeshStandardMaterial({ color: 0x1c2738, roughness: 0.65 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: 0x9b3e2f, roughness: 0.85 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x151821, roughness: 0.8 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc99c7c, roughness: 0.7 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x141214, roughness: 0.9 });

  const hipsPivot = new THREE.Group(); hipsPivot.position.y = 0.86; rigRoot.add(hipsPivot);
  const torsoPivot = new THREE.Group(); hipsPivot.add(torsoPivot);
  const torsoMesh = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.64, 0.28), jacketMat);
  torsoMesh.position.y = 0.34; torsoMesh.castShadow = !!preset.shadowsEnabled; torsoPivot.add(torsoMesh);
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.055, 6, 12), scarfMat);
  scarf.rotation.x = Math.PI / 2; scarf.position.y = 0.66; torsoPivot.add(scarf);

  const headPivot = new THREE.Group(); headPivot.position.y = 0.72; torsoPivot.add(headPivot);
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 12), skinMat); headMesh.position.y = 0.16; headPivot.add(headMesh);
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat); hairCap.position.y = 0.18; headPivot.add(hairCap);

  const makeArm = (s) => {
    const sh = new THREE.Group(); sh.position.set(s * 0.33, 0.6, 0);
    const up = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.32, 0.14), jacketMat); up.position.y = -0.16; sh.add(up);
    const el = new THREE.Group(); el.position.y = -0.32;
    const fo = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 0.12), skinMat); fo.position.y = -0.14; el.add(fo);
    sh.add(el); torsoPivot.add(sh);
    return { shoulder: sh, elbow: el };
  };
  const armL = makeArm(-1); const armR = makeArm(1);

  const makeLeg = (s) => {
    const hip = new THREE.Group(); hip.position.set(s * 0.14, 0, 0);
    const th = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.18), pantsMat); th.position.y = -0.21; hip.add(th);
    const kn = new THREE.Group(); kn.position.y = -0.42;
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.44, 0.16), pantsMat); sh.position.y = -0.22; kn.add(sh);
    hip.add(kn); hipsPivot.add(hip);
    return { hip, knee: kn };
  };
  const legL = makeLeg(-1); const legR = makeLeg(1);

  // Player Flashlight SpotLight
  const spotLight = new THREE.SpotLight(0xfff0cc, 0, 18, Math.PI / 5.2, 0.45, 1.4);
  spotLight.position.set(0.25, 1.45, 0.2);
  const spotTarget = new THREE.Object3D();
  spotTarget.position.set(0, 1.1, 8.0);
  playerGroup.add(spotLight, spotTarget);
  spotLight.target = spotTarget;

  scene.add(playerGroup);

  // Focus ring under nearest interactable
  const focusRing = new THREE.Mesh(new THREE.RingGeometry(0.65, 0.85, 24), new THREE.MeshBasicMaterial({ color: 0xf4d38c, transparent: true, opacity: 0.82, side: THREE.DoubleSide }));
  focusRing.rotation.x = -Math.PI / 2; focusRing.position.y = 0.06; focusRing.visible = false; scene.add(focusRing);

  const particles = createParticleSystem(THREE, theme.particles, preset.particleMultiplier);
  scene.add(particles.object);

  playerManager.setWorldColliders(colliders);
  playerManager.setInteractables(entities);

  let elapsed = 0;
  const resize = () => {
    const w = container.clientWidth || window.innerWidth;
    const h = Math.max(1, container.clientHeight || window.innerHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', resize);

  return {
    entities,
    update(dt) {
      elapsed += dt;
      for (const fn of animatedProps) fn(elapsed);
      particles.update(dt);

      playerGroup.position.set(playerManager.position.x, 0, playerManager.position.z);
      playerGroup.rotation.y = playerManager.yaw;

      const p = playerManager.animationPose;
      hipsPivot.position.y = 0.86 + p.hipOffsetY;
      torsoPivot.rotation.x = p.torsoLean;
      torsoPivot.rotation.y = p.torsoTwist;
      headPivot.rotation.x = p.headPitch;
      headPivot.rotation.y = p.headYaw;
      armL.shoulder.rotation.x = p.armSwingL; armL.elbow.rotation.x = -p.elbowBendL;
      armR.shoulder.rotation.x = p.armSwingR; armR.elbow.rotation.x = -p.elbowBendR;
      legL.hip.rotation.x = p.legSwingL; legL.knee.rotation.x = p.kneeBendL;
      legR.hip.rotation.x = p.legSwingR; legR.knee.rotation.x = p.kneeBendR;

      // Sync flashlight intensity
      spotLight.intensity = flashlight ? flashlight.getEffectiveIntensity() : 0;

      // Hide collected pickups
      for (const e of entities) {
        if (e.type === 'pickup') {
          const m = entityMeshes.get(e.id);
          if (m) m.visible = !playerManager.interactionManager?.collectedPickupIds?.has(e.id);
        }
      }

      const focus = playerManager.focusedInteractable;
      if (focus) {
        focusRing.visible = true;
        focusRing.position.x = focus.x; focusRing.position.z = focus.z;
        const pulse = 1 + Math.sin(elapsed * 5.0) * 0.08;
        focusRing.scale.set(pulse, pulse, 1);
      } else {
        focusRing.visible = false;
      }

      const cam = playerManager.cameraController;
      camera.position.set(cam.position.x, cam.position.y, cam.position.z);
      camera.lookAt(cam.lookAt.x, cam.lookAt.y, cam.lookAt.z);

      renderer.render(scene, camera);
    },
    dispose() {
      window.removeEventListener('resize', resize);
      particles.dispose();
      renderer.dispose();
    },
  };
}
