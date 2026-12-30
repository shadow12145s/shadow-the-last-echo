// ParticleSystem — Pooled THREE.Points effects scaled by Low / Medium / High Android presets
export function createParticleSystem(THREE, mode, multiplier = 0.7) {
  const configs = {
    rain: { count: 420, size: 0.09, color: 0xbcd4f2, opacity: 0.55, span: 38, height: 18, speedY: -12.5, drift: 0.6 },
    fireflies: { count: 95, size: 0.16, color: 0xffd578, opacity: 0.85, span: 32, height: 4.5, speedY: 0.18, drift: 0.55 },
    dust: { count: 160, size: 0.11, color: 0xe6dcc8, opacity: 0.42, span: 28, height: 7.5, speedY: 0.08, drift: 0.35 },
    embers: { count: 140, size: 0.14, color: 0xff8c3a, opacity: 0.85, span: 28, height: 9.0, speedY: 1.4, drift: 0.8 },
    echo_motes: { count: 210, size: 0.15, color: 0x99d9ff, opacity: 0.78, span: 34, height: 11.0, speedY: 0.55, drift: 0.65 },
  };
  const cfg = configs[mode] || configs.dust;
  const count = Math.max(18, Math.round(cfg.count * Math.max(0.25, Math.min(1.0, multiplier))));
  const positions = new Float32Array(count * 3);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3 + 0] = (Math.random() - 0.5) * cfg.span;
    positions[i * 3 + 1] = Math.random() * cfg.height + 0.2;
    positions[i * 3 + 2] = (Math.random() - 0.5) * cfg.span;
    phases[i] = Math.random() * Math.PI * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: cfg.color,
    size: cfg.size,
    transparent: true,
    opacity: cfg.opacity,
    depthWrite: false,
    blending: mode === 'rain' ? THREE.NormalBlending : THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geo, mat);

  let elapsed = 0;
  return {
    object: points,
    update(dt) {
      elapsed += dt;
      const arr = geo.attributes.position.array;
      for (let i = 0; i < count; i++) {
        const ix = i * 3;
        arr[ix + 1] += cfg.speedY * dt;
        arr[ix + 0] += Math.sin(elapsed * 0.9 + phases[i]) * cfg.drift * dt;
        arr[ix + 2] += Math.cos(elapsed * 0.8 + phases[i]) * cfg.drift * dt;
        if (cfg.speedY < 0 && arr[ix + 1] < 0) arr[ix + 1] = cfg.height;
        if (cfg.speedY > 0 && arr[ix + 1] > cfg.height) arr[ix + 1] = 0.2;
      }
      geo.attributes.position.needsUpdate = true;
    },
    dispose() {
      geo.dispose();
      mat.dispose();
    },
  };
}
