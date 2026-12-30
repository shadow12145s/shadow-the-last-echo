// GraphicsConfig — Scalable Low / Medium / High rendering presets for Android devices
export const GRAPHICS_PRESETS = Object.freeze({
  low: Object.freeze({
    id: 'low',
    labelEn: 'Low (Battery Saver)',
    labelHi: 'कम (बैटरी बचत)',
    resolutionScale: 0.75,
    antialias: false,
    shadowsEnabled: false,
    shadowMapSize: 512,
    shadowDistance: 16,
    fogDensityMult: 1.12,
    particleMultiplier: 0.35,
    reflectionsEnabled: false,
    lightShaftsEnabled: false,
    envMapEnabled: true,
    exposure: 1.05,
  }),
  medium: Object.freeze({
    id: 'medium',
    labelEn: 'Medium (Balanced)',
    labelHi: 'मध्यम (संतुलित)',
    resolutionScale: 1.0,
    antialias: false,
    shadowsEnabled: true,
    shadowMapSize: 1024,
    shadowDistance: 24,
    fogDensityMult: 1.0,
    particleMultiplier: 0.7,
    reflectionsEnabled: true,
    lightShaftsEnabled: true,
    envMapEnabled: true,
    exposure: 1.12,
  }),
  high: Object.freeze({
    id: 'high',
    labelEn: 'High (Cinematic)',
    labelHi: 'उच्च (सिनेमैटिक)',
    resolutionScale: 1.25,
    antialias: true,
    shadowsEnabled: true,
    shadowMapSize: 2048,
    shadowDistance: 32,
    fogDensityMult: 0.92,
    particleMultiplier: 1.0,
    reflectionsEnabled: true,
    lightShaftsEnabled: true,
    envMapEnabled: true,
    exposure: 1.18,
  }),
});

export const PRESET_ORDER = ['low', 'medium', 'high'];

export class GraphicsConfig {
  constructor(initialPreset = 'medium') {
    this.presetId = GRAPHICS_PRESETS[initialPreset] ? initialPreset : 'medium';
  }

  get preset() {
    return GRAPHICS_PRESETS[this.presetId] || GRAPHICS_PRESETS.medium;
  }

  setPreset(id) {
    if (GRAPHICS_PRESETS[id]) {
      this.presetId = id;
      return true;
    }
    return false;
  }

  getQualityIndex() {
    return Math.max(0, PRESET_ORDER.indexOf(this.presetId));
  }

  setByIndex(idx) {
    const id = PRESET_ORDER[Math.max(0, Math.min(PRESET_ORDER.length - 1, Number(idx) || 1))];
    this.presetId = id;
    return this.preset;
  }
}
