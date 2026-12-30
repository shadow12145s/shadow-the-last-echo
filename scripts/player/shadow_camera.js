// ShadowCameraController — Stable third-person follow camera with boundary clamping & AABB collision pullback
// Reference (read-only Unity script): Camera/ShadowCameraController.cs

export class ShadowCameraController {
  constructor({
    worldBounds = { minX: -27, maxX: 27, minZ: -27, maxZ: 27 },
    minY = 1.25,
    maxY = 8.5,
    followDistance = 5.4,
    investigateDistance = 3.2,
    heightOffset = 1.75,
    lookAtHeight = 1.45,
    positionSmoothRate = 10.5,
    lookSmoothRate = 14.0,
    collisionPadding = 0.45,
  } = {}) {
    this.worldBounds = worldBounds;
    this.minY = minY;
    this.maxY = maxY;
    this.followDistance = followDistance;
    this.investigateDistance = investigateDistance;
    this.heightOffset = heightOffset;
    this.lookAtHeight = lookAtHeight;
    this.positionSmoothRate = positionSmoothRate;
    this.lookSmoothRate = lookSmoothRate;
    this.collisionPadding = collisionPadding;

    this.mode = 'explore'; // 'explore' | 'interact' | 'investigate'
    this.currentDistance = followDistance;
    this.position = { x: 0, y: 3.1, z: 17.2 };
    this.lookAt = { x: 0, y: 1.45, z: 12 };
    this._initialized = false;
  }

  setMode(mode) {
    if (['explore', 'interact', 'investigate'].includes(mode)) {
      this.mode = mode;
    }
  }

  snapToTarget(playerPos, cameraYaw, cameraPitch) {
    const desired = this._computeDesired(playerPos, cameraYaw, cameraPitch, []);
    this.position = { ...desired.position };
    this.lookAt = { ...desired.lookAt };
    this._initialized = true;
  }

  _computeDesired(playerPos, cameraYaw, cameraPitch, colliders) {
    const targetDist = this.mode === 'investigate' ? this.investigateDistance : this.mode === 'interact' ? 4.3 : this.followDistance;
    const pivot = {
      x: Number(playerPos?.x) || 0,
      y: (Number(playerPos?.y) || 0) + this.lookAtHeight,
      z: Number(playerPos?.z) || 0,
    };

    const cosP = Math.cos(cameraPitch);
    const sinP = Math.sin(cameraPitch);
    const dirX = -Math.sin(cameraYaw) * cosP;
    const dirY = sinP;
    const dirZ = -Math.cos(cameraYaw) * cosP;

    // Right-offset shoulder framing during investigation
    const rightX = -Math.cos(cameraYaw);
    const rightZ = Math.sin(cameraYaw);
    const shoulderOffset = this.mode === 'investigate' ? 0.55 : 0.0;

    let safeDist = targetDist;
    // Ray-step collision pullback against world AABB colliders (avoids wall clipping)
    const steps = 10;
    for (let i = 1; i <= steps; i++) {
      const t = (targetDist * i) / steps;
      const sx = pivot.x + dirX * t + rightX * shoulderOffset;
      const sz = pivot.z + dirZ * t + rightZ * shoulderOffset;
      if (this._pointInsideColliders(sx, sz, colliders)) {
        safeDist = Math.max(1.35, t - this.collisionPadding);
        break;
      }
    }

    const posX = Math.max(
      this.worldBounds.minX,
      Math.min(this.worldBounds.maxX, pivot.x + dirX * safeDist + rightX * shoulderOffset)
    );
    const posZ = Math.max(
      this.worldBounds.minZ,
      Math.min(this.worldBounds.maxZ, pivot.z + dirZ * safeDist + rightZ * shoulderOffset)
    );
    const posY = Math.max(
      this.minY,
      Math.min(this.maxY, (Number(playerPos?.y) || 0) + this.heightOffset + dirY * safeDist)
    );

    return {
      position: { x: posX, y: posY, z: posZ },
      lookAt: {
        x: pivot.x + rightX * (shoulderOffset * 0.35),
        y: this.mode === 'investigate' ? pivot.y - 0.15 : pivot.y,
        z: pivot.z + rightZ * (shoulderOffset * 0.35),
      },
      safeDist,
    };
  }

  _pointInsideColliders(x, z, colliders) {
    if (!Array.isArray(colliders)) return false;
    const pad = this.collisionPadding;
    for (const c of colliders) {
      if (x + pad > c.minX && x - pad < c.maxX && z + pad > c.minZ && z - pad < c.maxZ) {
        return true;
      }
    }
    return false;
  }

  update(dt, { playerPos, cameraYaw, cameraPitch, colliders = [] }) {
    const clampedDt = Math.max(0, Math.min(dt, 0.1));
    const desired = this._computeDesired(playerPos, cameraYaw, cameraPitch, colliders);
    this.currentDistance = desired.safeDist;

    if (!this._initialized) {
      this.position = { ...desired.position };
      this.lookAt = { ...desired.lookAt };
      this._initialized = true;
      return { position: this.position, lookAt: this.lookAt, distance: this.currentDistance };
    }

    const posAlpha = 1 - Math.exp(-this.positionSmoothRate * clampedDt);
    const lookAlpha = 1 - Math.exp(-this.lookSmoothRate * clampedDt);

    this.position.x += (desired.position.x - this.position.x) * posAlpha;
    this.position.y += (desired.position.y - this.position.y) * posAlpha;
    this.position.z += (desired.position.z - this.position.z) * posAlpha;

    // Guarantee final clamped position stays inside bounds
    this.position.x = Math.max(this.worldBounds.minX, Math.min(this.worldBounds.maxX, this.position.x));
    this.position.y = Math.max(this.minY, Math.min(this.maxY, this.position.y));
    this.position.z = Math.max(this.worldBounds.minZ, Math.min(this.worldBounds.maxZ, this.position.z));

    this.lookAt.x += (desired.lookAt.x - this.lookAt.x) * lookAlpha;
    this.lookAt.y += (desired.lookAt.y - this.lookAt.y) * lookAlpha;
    this.lookAt.z += (desired.lookAt.z - this.lookAt.z) * lookAlpha;

    return { position: this.position, lookAt: this.lookAt, distance: this.currentDistance };
  }
}
