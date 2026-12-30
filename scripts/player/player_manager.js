// PlayerManager — SHADOW movement, walk/run/sprint, stamina, camera & character state integration
// Preserves full Phase 02 API while adding Phase 03 ShadowCharacter + ShadowCameraController + InteractionManager hooks.
import { ShadowCharacter, CharacterAnimState } from './shadow_character.js';
import { ShadowCameraController } from './shadow_camera.js';

export class PlayerManager {
  constructor(eventBus, { character = null, cameraController = null, interactionManager = null } = {}) {
    this.bus = eventBus;
    this.character = character || new ShadowCharacter(eventBus);
    this.cameraController = cameraController || new ShadowCameraController();
    this.interactionManager = interactionManager || null;

    this.position = { x: 0, y: 0, z: 12 };
    this.velocity = { x: 0, z: 0 };
    this.yaw = Math.PI; // Facing toward village center (-Z)
    this.cameraYaw = Math.PI;
    this.cameraPitch = 0.28;
    this.cameraSensitivity = 1.5;

    this.radius = 0.42;
    this.walkSpeed = 2.6;
    this.runSpeed = 4.5;
    this.sprintSpeed = 6.8;
    this.stamina = 100;
    this.maxStamina = 100;
    this.exhausted = false;
    this.speed = 0;

    this.moveInput = { x: 0, y: 0 };
    this.sprintHeld = false;
    this.runToggled = false;
    this.inputLocked = false;
    this.interactDistance = 3.2;
    this.activeCheckpointId = 'cp_village_start';
    this.focusedInteractable = null;
    this.worldBounds = { minX: -26, maxX: 26, minZ: -26, maxZ: 26 };
    this.colliders = []; // Array of { id, minX, maxX, minZ, maxZ }
    this.interactables = []; // Array of { id, type, x, z, titleEn, titleHi, onInteract? }

    this.cameraController.snapToTarget(this.position, this.cameraYaw, this.cameraPitch);
  }

  get isRunning() {
    return this.sprintHeld || this.runToggled;
  }

  get characterState() {
    return this.character.state;
  }

  get animationPose() {
    return this.character.pose;
  }

  setMoveInput(x, y) {
    const mag = Math.hypot(x, y);
    if (mag > 1) {
      this.moveInput.x = x / mag;
      this.moveInput.y = y / mag;
    } else if (mag < 0.08) {
      this.moveInput.x = 0;
      this.moveInput.y = 0;
    } else {
      this.moveInput.x = x;
      this.moveInput.y = y;
    }
  }

  addLookDelta(dx, dy) {
    if (this.inputLocked) return;
    this.cameraYaw -= dx * 0.005 * this.cameraSensitivity;
    this.cameraPitch = Math.max(-0.18, Math.min(0.92, this.cameraPitch + dy * 0.004 * this.cameraSensitivity));
  }

  setSprintHeld(held) {
    this.sprintHeld = !!held;
  }

  setRunToggled(enabled) {
    this.runToggled = !!enabled;
  }

  toggleRun() {
    this.runToggled = !this.runToggled;
    return this.runToggled;
  }

  setInputLocked(locked) {
    this.inputLocked = !!locked;
    if (this.inputLocked) {
      this.clearInputs();
    }
  }

  clearInputs() {
    this.moveInput.x = 0;
    this.moveInput.y = 0;
    this.sprintHeld = false;
    this.speed = 0;
    this.velocity.x = 0;
    this.velocity.z = 0;
  }

  setWorldColliders(colliders) {
    this.colliders = Array.isArray(colliders) ? colliders : [];
  }

  setInteractables(interactables) {
    this.interactables = Array.isArray(interactables) ? interactables : [];
    if (this.interactionManager) {
      this.interactionManager.setInteractables(this.interactables);
    }
  }

  enterInvestigation() {
    this.setInputLocked(true);
    this.cameraController.setMode('investigate');
    this.character.enterInvestigation();
  }

  exitInvestigation() {
    this.character.exitInvestigation();
    this.cameraController.setMode('explore');
    this.setInputLocked(false);
  }

  startInteractAnimation(duration = 0.65) {
    this.character.triggerInteract(duration);
    this.cameraController.setMode('interact');
  }

  step(dt) {
    if (dt <= 0) return;
    const clampedDt = Math.min(dt, 0.1);

    if (this.inputLocked) {
      this.speed = 0;
      this.velocity.x = 0;
      this.velocity.z = 0;
      this.character.update(clampedDt, { speed: 0, walkSpeed: this.walkSpeed, runSpeed: this.runSpeed, inputLocked: true });
      this.cameraController.update(clampedDt, {
        playerPos: this.position,
        cameraYaw: this.cameraYaw,
        cameraPitch: this.cameraPitch,
        colliders: this.colliders,
      });
      return;
    }

    const mag = Math.hypot(this.moveInput.x, this.moveInput.y);
    const moving = mag > 0.01;
    const running = moving && this.isRunning && !this.exhausted;

    if (running) {
      this.stamina = Math.max(0, this.stamina - 22 * clampedDt);
      if (this.stamina <= 0.1) this.exhausted = true;
    } else {
      this.stamina = Math.min(this.maxStamina, this.stamina + 18 * clampedDt);
      if (this.exhausted && this.stamina >= 25) this.exhausted = false;
    }

    // Smooth analog speed mapping: gentle stick tilt walks, full tilt brisk-walks/runs
    const baseWalk = this.walkSpeed + (this.runSpeed - this.walkSpeed) * Math.max(0, Math.min(1, (mag - 0.35) / 0.65));
    const targetSpeed = moving ? (running ? this.sprintSpeed : baseWalk) * Math.min(1, mag) : 0;
    const accelAlpha = 1 - Math.exp(-(moving ? 14 : 18) * clampedDt);
    this.speed += (targetSpeed - this.speed) * accelAlpha;

    if (moving) {
      // Camera-relative planar movement (Three.js right-handed: right = forward x up)
      const fwdX = Math.sin(this.cameraYaw);
      const fwdZ = Math.cos(this.cameraYaw);
      const rightX = -Math.cos(this.cameraYaw);
      const rightZ = Math.sin(this.cameraYaw);

      let dirX = fwdX * this.moveInput.y + rightX * this.moveInput.x;
      let dirZ = fwdZ * this.moveInput.y + rightZ * this.moveInput.x;
      const dLen = Math.hypot(dirX, dirZ) || 1;
      dirX /= dLen;
      dirZ /= dLen;

      const targetYaw = Math.atan2(dirX, dirZ);
      let diff = targetYaw - this.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.yaw += diff * (1 - Math.exp(-12 * clampedDt));

      this.velocity.x = dirX * this.speed;
      this.velocity.z = dirZ * this.speed;
      const nextX = this.position.x + this.velocity.x * clampedDt;
      const nextZ = this.position.z + this.velocity.z * clampedDt;

      // Axis-separated sliding collision against AABBs
      if (!this._hitsCollider(nextX, this.position.z)) {
        this.position.x = nextX;
      } else {
        this.velocity.x = 0;
      }
      if (!this._hitsCollider(this.position.x, nextZ)) {
        this.position.z = nextZ;
      } else {
        this.velocity.z = 0;
      }

      this.position.x = Math.max(this.worldBounds.minX, Math.min(this.worldBounds.maxX, this.position.x));
      this.position.z = Math.max(this.worldBounds.minZ, Math.min(this.worldBounds.maxZ, this.position.z));
    } else {
      this.velocity.x *= Math.exp(-16 * clampedDt);
      this.velocity.z *= Math.exp(-16 * clampedDt);
    }

    // Update character animation state machine & procedural pose
    this.character.update(clampedDt, {
      speed: this.speed,
      walkSpeed: this.walkSpeed,
      runSpeed: this.runSpeed,
      inputLocked: false,
    });
    if (this.character.state !== CharacterAnimState.INTERACT && this.cameraController.mode === 'interact') {
      this.cameraController.setMode('explore');
    }

    // Update stable follow camera
    this.cameraController.update(clampedDt, {
      playerPos: this.position,
      cameraYaw: this.cameraYaw,
      cameraPitch: this.cameraPitch,
      colliders: this.colliders,
    });

    this._updateInteractionFocus();
  }

  _hitsCollider(x, z) {
    const r = this.radius;
    for (const c of this.colliders) {
      if (x + r > c.minX && x - r < c.maxX && z + r > c.minZ && z - r < c.maxZ) {
        return true;
      }
    }
    return false;
  }

  _updateInteractionFocus() {
    if (this.interactionManager) {
      this.focusedInteractable = this.interactionManager.updateFocus(this.position, this.yaw);
      return;
    }
    let best = null;
    let bestDist = this.interactDistance;
    for (const obj of this.interactables) {
      if (!obj || obj.disabled) continue;
      const dist = Math.hypot(obj.x - this.position.x, obj.z - this.position.z);
      if (dist <= bestDist) {
        bestDist = dist;
        best = obj;
      }
    }
    if (best?.id !== this.focusedInteractable?.id) {
      this.focusedInteractable = best;
      this.bus?.emit('interaction:focusChanged', best);
    }
  }

  interact(options = {}) {
    if (this.inputLocked || !this.focusedInteractable) return null;
    const target = this.focusedInteractable;
    if (this.interactionManager) {
      const res = this.interactionManager.execute(target, options);
      if (res.action === 'inspect') {
        this.enterInvestigation();
      } else {
        this.startInteractAnimation(0.55);
      }
      return target;
    }
    this.startInteractAnimation(0.55);
    this.bus?.emit('interaction:executed', target);
    return target;
  }

  captureState() {
    return {
      sceneName: 'KaalvanVillage',
      position: { x: this.position.x, y: this.position.y, z: this.position.z },
      yawDegrees: (this.yaw * 180) / Math.PI,
    };
  }

  captureCheckpoint(chapterIndex, missionId) {
    return {
      checkpointId: this.activeCheckpointId,
      chapterIndex,
      missionId,
      sceneName: 'KaalvanVillage',
      position: { x: this.position.x, y: this.position.y, z: this.position.z },
      yawDegrees: (this.yaw * 180) / Math.PI,
      activatedAtUtcIso: new Date().toISOString(),
    };
  }

  restoreState(slice) {
    if (!slice?.position) return;
    this.position.x = Number(slice.position.x) || 0;
    this.position.y = Number(slice.position.y) || 0;
    this.position.z = Number(slice.position.z) || 12;
    this.yaw = ((Number(slice.yawDegrees) || 180) * Math.PI) / 180;
    this.cameraYaw = this.yaw;
    this.cameraController.snapToTarget(this.position, this.cameraYaw, this.cameraPitch);
  }
}
