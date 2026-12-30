// ShadowFlashlight — Handheld exploration flashlight with battery & subtle supernatural flicker
export class ShadowFlashlight {
  constructor(eventBus = null) {
    this.bus = eventBus;
    this.enabled = false;
    this.battery = 100;
    this.maxBattery = 100;
    this.drainPerSecond = 0.9;
    this.rechargePerSecond = 2.8;
    this.flickerIntensity = 1.0;
    this._time = 0;
  }

  toggle() {
    this.enabled = !this.enabled;
    this.bus?.emit('flashlight:toggled', { enabled: this.enabled, battery: this.battery });
    return this.enabled;
  }

  setEnabled(on) {
    this.enabled = !!on;
  }

  reset() {
    this.enabled = false;
    this.battery = this.maxBattery;
    this.flickerIntensity = 1.0;
  }

  update(dt, spookyZone = false) {
    const cdt = Math.max(0, Math.min(dt, 0.1));
    this._time += cdt;

    if (this.enabled) {
      this.battery = Math.max(12, this.battery - this.drainPerSecond * cdt); // emergency dim floor so player is never soft-locked
      if (this.battery <= 22 || spookyZone) {
        const wave = Math.sin(this._time * 27) * Math.sin(this._time * 11.3);
        this.flickerIntensity = wave > 0.72 ? 0.55 : 0.92 + 0.08 * Math.sin(this._time * 6.5);
      } else {
        this.flickerIntensity = 1.0;
      }
    } else {
      this.battery = Math.min(this.maxBattery, this.battery + this.rechargePerSecond * cdt);
      this.flickerIntensity = 0;
    }
    return this.getEffectiveIntensity();
  }

  getEffectiveIntensity() {
    if (!this.enabled) return 0;
    const batteryScale = this.battery < 20 ? 0.58 : 1.0;
    return 3.4 * batteryScale * this.flickerIntensity;
  }
}
