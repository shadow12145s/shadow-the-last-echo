// Atmospheric low-poly 3D Kaalvan Village (Three.js r170, mobile-optimized placeholder geometry)
// Phase 03 upgrades: articulated SHADOW humanoid (Age 22 protagonist placeholder), grounded blob shadow,
// procedural limb animation driven by ShadowCharacter.pose, ShadowCameraController integration, and clue props.
export async function mountKaalvanVillage3D(container, playerManager, onFallback) {
  let THREE;
  try {
    THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
  } catch (err) {
    onFallback?.(String(err));
    return null;
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b1220);
  scene.fog = new THREE.FogExp2(0x111a2e, 0.03);

  const camera = new THREE.PerspectiveCamera(58, container.clientWidth / Math.max(1, container.clientHeight), 0.1, 140);
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  // Lighting: moonlit key + cool sky hemisphere + soft rim backlight
  scene.add(new THREE.HemisphereLight(0x7590c8, 0x1e1916, 0.95));
  const moon = new THREE.DirectionalLight(0xcddcff, 1.25);
  moon.position.set(16, 26, 12);
  scene.add(moon);
  const rim = new THREE.DirectionalLight(0x5278b8, 0.5);
  rim.position.set(-14, 9, -16);
  scene.add(rim);

  // Ground + dirt path
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80, 1, 1),
    new THREE.MeshStandardMaterial({ color: 0x26241f, roughness: 0.95 })
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  const path = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 46),
    new THREE.MeshStandardMaterial({ color: 0x3b3126, roughness: 1.0 })
  );
  path.rotation.x = -Math.PI / 2;
  path.position.y = 0.02;
  scene.add(path);

  // Low-poly Indian village huts + ancestral house (matching AABB colliders)
  const colliders = [];
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x6b5344, roughness: 0.9 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x4b2a22, roughness: 0.85 });
  const lanternMat = new THREE.MeshBasicMaterial({ color: 0xffc266 });

  function addHouse(id, x, z, w, h, d, hasLantern = true) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    base.position.y = h / 2;
    g.add(base);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, h * 0.65, 4), roofMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = h + h * 0.31;
    g.add(roof);
    if (hasLantern) {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), lanternMat);
      lamp.position.set(0, h * 0.62, d / 2 + 0.16);
      g.add(lamp);
      const pl = new THREE.PointLight(0xffb35c, 2.3, 12);
      pl.position.set(0, h * 0.65, d / 2 + 0.65);
      g.add(pl);
    }
    g.position.set(x, 0, z);
    scene.add(g);
    colliders.push({ id, minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
  }

  addHouse('hut_west_1', -8.5, 4, 4.6, 3.0, 4.0, true);
  addHouse('hut_east_1', 8.5, 2, 4.2, 2.8, 3.8, true);
  addHouse('hut_west_2', -9.0, -7, 4.8, 3.2, 4.2, false);
  addHouse('ancestral_house', 0, -14, 7.6, 4.4, 5.4, true);

  // Village Shrine + Midnight Bell landmark
  const shrineBase = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.1, 0.7, 6), new THREE.MeshStandardMaterial({ color: 0x5c5852, roughness: 0.9 }));
  shrineBase.position.set(7.5, 0.35, -10.5);
  scene.add(shrineBase);
  const bell = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.9, 8), new THREE.MeshStandardMaterial({ color: 0xd4a44d, metalness: 0.6, roughness: 0.35 }));
  bell.position.set(7.5, 2.0, -10.5);
  scene.add(bell);
  const bellLight = new THREE.PointLight(0xffb054, 1.9, 10);
  bellLight.position.set(7.5, 2.4, -10.5);
  scene.add(bellLight);
  colliders.push({ id: 'shrine', minX: 6.1, maxX: 8.9, minZ: -11.9, maxZ: -9.1 });

  // Phase 03 Investigation props (clearly marked placeholders)
  // 1) Weathered Village Noticeboard
  const boardGroup = new THREE.Group();
  const postMat = new THREE.MeshStandardMaterial({ color: 0x4b3526, roughness: 0.95 });
  const boardPostL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.8, 0.14), postMat);
  boardPostL.position.set(-0.6, 0.9, 0);
  const boardPostR = boardPostL.clone();
  boardPostR.position.x = 0.6;
  const boardPanel = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.85, 0.1), new THREE.MeshStandardMaterial({ color: 0x806a52, roughness: 0.9 }));
  boardPanel.position.set(0, 1.45, 0);
  boardGroup.add(boardPostL, boardPostR, boardPanel);
  boardGroup.position.set(3.8, 0, 5.2);
  boardGroup.rotation.y = -0.35;
  scene.add(boardGroup);
  colliders.push({ id: 'noticeboard', minX: 3.1, maxX: 4.5, minZ: 4.8, maxZ: 5.6 });

  // 2) Ancient Stone Marker
  const marker = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65, 0), new THREE.MeshStandardMaterial({ color: 0x4d545e, roughness: 0.95 }));
  marker.scale.set(0.85, 1.55, 0.65);
  marker.position.set(-5.2, 0.9, -2.5);
  scene.add(marker);
  const runeGlow = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.24, 6), new THREE.MeshBasicMaterial({ color: 0x7fd4e6, side: THREE.DoubleSide }));
  runeGlow.position.set(-5.2, 1.15, -2.06);
  scene.add(runeGlow);
  colliders.push({ id: 'stone_marker', minX: -5.8, maxX: -4.6, minZ: -3.0, maxZ: -2.0 });

  // 3) Dropped Rusty House Key pickup (removed once collected)
  const keyMesh = new THREE.Mesh(
    new THREE.TorusGeometry(0.16, 0.045, 6, 12),
    new THREE.MeshStandardMaterial({ color: 0xf0ba59, metalness: 0.8, roughness: 0.3, emissive: 0x4a3008 })
  );
  keyMesh.position.set(2.4, 0.32, -8.2);
  scene.add(keyMesh);

  // Low-poly trees surrounding Kaalvan Village
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 1.0 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x1e3828, roughness: 0.95 });
  const treeCoords = [
    [-14, 12], [-15, -2], [-14, -14], [-6, -21], [5, -21], [15, -13], [14, -3], [14, 10], [10, 14], [-10, 15],
  ];
  for (const [tx, tz] of treeCoords) {
    const t = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 3.0, 6), trunkMat);
    trunk.position.y = 1.5;
    t.add(trunk);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(1.9, 4.2, 7), leafMat);
    crown.position.y = 4.5;
    t.add(crown);
    t.position.set(tx, 0, tz);
    scene.add(t);
    colliders.push({ id: `tree_${tx}_${tz}`, minX: tx - 0.55, maxX: tx + 0.55, minZ: tz - 0.55, maxZ: tz + 0.55 });
  }

  // Soft contact shadow helper (fast & reliable on low-end Android WebGL)
  function createContactShadow(radius = 0.6) {
    const geo = new THREE.CircleGeometry(radius, 18);
    const mat = new THREE.MeshBasicMaterial({ color: 0x05070c, transparent: true, opacity: 0.48, depthWrite: false });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.03;
    return mesh;
  }

  // NPC Placeholder: BABA
  const babaGroup = new THREE.Group();
  const babaBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.95, 4, 8), new THREE.MeshStandardMaterial({ color: 0xd99b52 }));
  babaBody.position.y = 0.85;
  babaGroup.add(babaBody);
  babaGroup.add(createContactShadow(0.55));
  babaGroup.position.set(-2.3, 0, 6.2);
  scene.add(babaGroup);

  // Articulated SHADOW playable character rig (Age 22 protagonist placeholder)
  const playerGroup = new THREE.Group();
  const shadowDisc = createContactShadow(0.62);
  playerGroup.add(shadowDisc);

  const rigRoot = new THREE.Group();
  playerGroup.add(rigRoot);

  const jacketMat = new THREE.MeshStandardMaterial({ color: 0x1c2738, roughness: 0.65 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: 0x9b3e2f, roughness: 0.85 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x151821, roughness: 0.8 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc99c7c, roughness: 0.7 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x141214, roughness: 0.9 });

  const hipsPivot = new THREE.Group();
  hipsPivot.position.y = 0.86;
  rigRoot.add(hipsPivot);

  const torsoPivot = new THREE.Group();
  hipsPivot.add(torsoPivot);

  const torsoMesh = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.64, 0.28), jacketMat);
  torsoMesh.position.y = 0.34;
  torsoPivot.add(torsoMesh);

  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.055, 6, 12), scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.66;
  torsoPivot.add(scarf);

  const headPivot = new THREE.Group();
  headPivot.position.y = 0.72;
  torsoPivot.add(headPivot);
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 12), skinMat);
  headMesh.position.y = 0.16;
  headPivot.add(headMesh);
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hairCap.position.y = 0.18;
  headPivot.add(hairCap);

  function createArm(sideSign) {
    const shoulder = new THREE.Group();
    shoulder.position.set(sideSign * 0.33, 0.6, 0);
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.32, 0.14), jacketMat);
    upper.position.y = -0.16;
    shoulder.add(upper);
    const elbow = new THREE.Group();
    elbow.position.y = -0.32;
    const fore = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 0.12), skinMat);
    fore.position.y = -0.14;
    elbow.add(fore);
    shoulder.add(elbow);
    torsoPivot.add(shoulder);
    return { shoulder, elbow };
  }
  const armL = createArm(-1);
  const armR = createArm(1);

  function createLeg(sideSign) {
    const hip = new THREE.Group();
    hip.position.set(sideSign * 0.14, 0.0, 0);
    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.18), pantsMat);
    thigh.position.y = -0.21;
    hip.add(thigh);
    const knee = new THREE.Group();
    knee.position.y = -0.42;
    const shin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.44, 0.16), pantsMat);
    shin.position.y = -0.22;
    knee.add(shin);
    hip.add(knee);
    hipsPivot.add(hip);
    return { hip, knee };
  }
  const legL = createLeg(-1);
  const legR = createLeg(1);

  scene.add(playerGroup);

  // Diegetic ground ring under currently focused interactable object
  const focusRing = new THREE.Mesh(
    new THREE.RingGeometry(0.65, 0.82, 24),
    new THREE.MeshBasicMaterial({ color: 0xf4d38c, transparent: true, opacity: 0.78, side: THREE.DoubleSide })
  );
  focusRing.rotation.x = -Math.PI / 2;
  focusRing.position.y = 0.05;
  focusRing.visible = false;
  scene.add(focusRing);

  playerManager.setWorldColliders(colliders);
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
    update(dt) {
      elapsed += dt;
      playerGroup.position.set(playerManager.position.x, 0, playerManager.position.z);
      playerGroup.rotation.y = playerManager.yaw;

      // Apply ShadowCharacter procedural pose
      const p = playerManager.animationPose;
      hipsPivot.position.y = 0.86 + p.hipOffsetY;
      torsoPivot.rotation.x = p.torsoLean;
      torsoPivot.rotation.y = p.torsoTwist;
      headPivot.rotation.x = p.headPitch;
      headPivot.rotation.y = p.headYaw;

      armL.shoulder.rotation.x = p.armSwingL;
      armL.elbow.rotation.x = -p.elbowBendL;
      armR.shoulder.rotation.x = p.armSwingR;
      armR.elbow.rotation.x = -p.elbowBendR;

      legL.hip.rotation.x = p.legSwingL;
      legL.knee.rotation.x = p.kneeBendL;
      legR.hip.rotation.x = p.legSwingR;
      legR.knee.rotation.x = p.kneeBendR;

      // Floating key shimmer & visibility sync
      const keyCollected = playerManager.interactionManager?.collectedPickupIds?.has('pickup_rusty_key');
      keyMesh.visible = !keyCollected;
      if (keyMesh.visible) {
        keyMesh.rotation.y = elapsed * 2.2;
        keyMesh.position.y = 0.34 + Math.sin(elapsed * 3.0) * 0.08;
      }

      // Focus ring under nearest interactable
      const focus = playerManager.focusedInteractable;
      if (focus) {
        focusRing.visible = true;
        focusRing.position.x = focus.x;
        focusRing.position.z = focus.z;
        const pulse = 1 + Math.sin(elapsed * 5.0) * 0.08;
        focusRing.scale.set(pulse, pulse, 1);
      } else {
        focusRing.visible = false;
      }

      // Drive Three.js camera directly from stable ShadowCameraController
      const camState = playerManager.cameraController;
      camera.position.set(camState.position.x, camState.position.y, camState.position.z);
      camera.lookAt(camState.lookAt.x, camState.lookAt.y, camState.lookAt.z);

      renderer.render(scene, camera);
    },
    dispose() {
      window.removeEventListener('resize', resize);
      renderer.dispose();
    },
  };
}
