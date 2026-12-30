// RenderPipeline — Offline Three.js PBR material helper, soft shadows, procedural HDRI-style PMREM env map,
// reflection approximation (MeshPhysicalMaterial clearcoat/envMap) & atmospheric layered fog/light shafts.
// Honest note: Volumetric light shafts and planar reflections are optimized real-time approximations for Android WebGL.

export function createPbrMaterial(THREE, texLoader, name, {
  repeatX = 1, repeatY = 1, color = 0xffffff,
  metalness = 0.05, roughness = 0.85, normalScale = 0.8,
  transparent = false, opacity = 1.0,
} = {}) {
  const mat = new THREE.MeshStandardMaterial({ color, metalness, roughness, transparent, opacity });
  if (!texLoader || !name) return mat;

  const configure = (tex, isSRGB = false) => {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  try {
    mat.map = configure(texLoader.load(`assets/textures/${name}_albedo.png`), true);
    mat.normalMap = configure(texLoader.load(`assets/textures/${name}_normal.png`), false);
    mat.normalScale.set(normalScale, normalScale);
    if (!['thatch', 'bark'].includes(name)) {
      mat.roughnessMap = configure(texLoader.load(`assets/textures/${name}_roughness.png`), false);
    }
  } catch {
    // Keep solid PBR fallback color if texture load fails
  }
  return mat;
}

export function createProceduralEnvMap(THREE, renderer, topColor, midColor, bottomColor) {
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envScene = new THREE.Scene();
    const geo = new THREE.SphereGeometry(20, 16, 12);
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 64);
    grad.addColorStop(0.0, topColor);
    grad.addColorStop(0.55, midColor);
    grad.addColorStop(1.0, bottomColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sky = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide }));
    envScene.add(sky);
    const rt = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    geo.dispose();
    tex.dispose();
    return rt.texture;
  } catch {
    return null;
  }
}

export function createReflectionSurface(THREE, width, depth, color, enabled = true) {
  // Reflection approximation: glossy MeshPhysicalMaterial driven by procedural PMREM envMap (NOT native planar render-target reflection)
  if (!enabled) {
    return new THREE.Mesh(
      new THREE.PlaneGeometry(width, depth),
      new THREE.MeshStandardMaterial({ color, roughness: 0.38, metalness: 0.25, transparent: true, opacity: 0.72 })
    );
  }
  return new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.08,
      metalness: 0.65,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      reflectivity: 0.9,
      transparent: true,
      opacity: 0.78,
    })
  );
}

export function createLightShaftApprox(THREE, color, height = 10, radiusBottom = 2.6, opacity = 0.09) {
  // Simulated additive light-shaft cone (NOT native ray-marched volumetric lighting)
  const geo = new THREE.ConeGeometry(radiusBottom, height, 12, 1, true);
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const cone = new THREE.Mesh(geo, mat);
  cone.position.y = height / 2;
  return cone;
}
