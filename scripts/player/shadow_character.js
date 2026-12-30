// ShadowCharacter — Protagonist metadata, animation state machine & procedural pose solver
// Reference (read-only Unity scripts): PlayerAnimationController.cs, ShadowAnimationController.cs, AnimationStateData.cs

export const SHADOW_PROFILE = Object.freeze({
  id: 'char_shadow',
  name: 'SHADOW',
  age: 22,
  role: 'Main Protagonist',
  assetStatus: 'placeholder_procedural_3d',
  descriptionEn: 'Returns to Kaalvan Village after years away to uncover the truth behind the locked ancestral room and his father.',
  descriptionHi: 'कई वर्षों बाद पुश्तैनी बंद कमरे और अपने पिता के सच को जानने के लिए काल्वन गाँव लौटता है।'
});

export const CharacterAnimState = Object.freeze({
  IDLE: 'idle',
  WALK: 'walk',
  RUN: 'run',
  INTERACT: 'interact',
  INVESTIGATE: 'investigate',
});

export class ShadowCharacter {
  constructor(eventBus = null) {
    this.bus = eventBus;
    this.profile = SHADOW_PROFILE;
    this.state = CharacterAnimState.IDLE;
    this.previousState = CharacterAnimState.IDLE;
    this.stateTime = 0;
    this.interactDuration = 0.65;
    this.gaitPhase = 0;
    this.blendWeight = 0; // 0=idle, 0.5=walk, 1.0=run
    this.pose = this._createNeutralPose();
  }

  _createNeutralPose() {
    return {
      headPitch: 0,
      headYaw: 0,
      torsoLean: 0,
      torsoTwist: 0,
      armSwingL: 0,
      armSwingR: 0,
      elbowBendL: 0.12,
      elbowBendR: 0.12,
      legSwingL: 0,
      legSwingR: 0,
      kneeBendL: 0.04,
      kneeBendR: 0.04,
      hipOffsetY: 0,
      rightArmReach: 0,
    };
  }

  setState(nextState, { force = false } = {}) {
    if (!Object.values(CharacterAnimState).includes(nextState)) return false;
    if (this.state === nextState && !force) return false;
    // Prevent locomotion from breaking active investigation until explicitly exited
    if (
      this.state === CharacterAnimState.INVESTIGATE &&
      !force &&
      (nextState === CharacterAnimState.IDLE || nextState === CharacterAnimState.WALK || nextState === CharacterAnimState.RUN)
    ) {
      return false;
    }
    this.previousState = this.state;
    this.state = nextState;
    this.stateTime = 0;
    this.bus?.emit('player:stateChanged', { previous: this.previousState, current: this.state });
    return true;
  }

  triggerInteract(durationSeconds = 0.65) {
    if (this.state === CharacterAnimState.INVESTIGATE) return false;
    this.interactDuration = Math.max(0.25, Math.min(2.0, Number(durationSeconds) || 0.65));
    return this.setState(CharacterAnimState.INTERACT, { force: true });
  }

  enterInvestigation() {
    return this.setState(CharacterAnimState.INVESTIGATE, { force: true });
  }

  exitInvestigation() {
    if (this.state !== CharacterAnimState.INVESTIGATE) return false;
    return this.setState(CharacterAnimState.IDLE, { force: true });
  }

  update(dt, { speed = 0, walkSpeed = 2.6, runSpeed = 5.4, inputLocked = false } = {}) {
    const clampedDt = Math.max(0, Math.min(dt, 0.1));
    this.stateTime += clampedDt;

    // Timed interact action auto-returns to idle when finished
    if (this.state === CharacterAnimState.INTERACT && this.stateTime >= this.interactDuration) {
      this.setState(CharacterAnimState.IDLE, { force: true });
    }

    // Automatic locomotion transitions when not locked in interact/investigate
    if (this.state !== CharacterAnimState.INVESTIGATE && this.state !== CharacterAnimState.INTERACT) {
      if (inputLocked || speed < 0.15) {
        this.setState(CharacterAnimState.IDLE);
      } else if (speed >= Math.max(walkSpeed * 1.25, runSpeed * 0.7)) {
        this.setState(CharacterAnimState.RUN);
      } else {
        this.setState(CharacterAnimState.WALK);
      }
    }

    // Smooth locomotion blend weight
    const targetBlend = this.state === CharacterAnimState.RUN ? 1 : this.state === CharacterAnimState.WALK ? 0.5 : 0;
    const blendRate = 1 - Math.exp(-10 * clampedDt);
    this.blendWeight += (targetBlend - this.blendWeight) * blendRate;

    // Advance gait phase smoothly
    const cycleRate = this.state === CharacterAnimState.RUN ? 10.5 : this.state === CharacterAnimState.WALK ? 6.2 : 1.7;
    this.gaitPhase += clampedDt * cycleRate;

    // Build target procedural pose
    const target = this._createNeutralPose();
    const s = Math.sin(this.gaitPhase);
    const c = Math.cos(this.gaitPhase);

    if (this.state === CharacterAnimState.IDLE) {
      target.hipOffsetY = s * 0.014;
      target.torsoLean = 0.02 + s * 0.01;
      target.headPitch = s * 0.025;
      target.headYaw = Math.sin(this.gaitPhase * 0.45) * 0.07;
      target.armSwingL = 0.03 * s;
      target.armSwingR = -0.03 * s;
    } else if (this.state === CharacterAnimState.WALK) {
      const amp = 0.44;
      target.legSwingL = s * amp;
      target.legSwingR = -s * amp;
      target.kneeBendL = Math.max(0.05, -c * 0.35);
      target.kneeBendR = Math.max(0.05, c * 0.35);
      target.armSwingL = -s * 0.34;
      target.armSwingR = s * 0.34;
      target.elbowBendL = 0.28;
      target.elbowBendR = 0.28;
      target.torsoLean = 0.07;
      target.torsoTwist = s * 0.06;
      target.hipOffsetY = Math.abs(c) * 0.035;
    } else if (this.state === CharacterAnimState.RUN) {
      const amp = 0.82;
      target.legSwingL = s * amp;
      target.legSwingR = -s * amp;
      target.kneeBendL = Math.max(0.08, -c * 0.72);
      target.kneeBendR = Math.max(0.08, c * 0.72);
      target.armSwingL = -s * 0.72;
      target.armSwingR = s * 0.72;
      target.elbowBendL = 0.88;
      target.elbowBendR = 0.88;
      target.torsoLean = 0.24;
      target.torsoTwist = s * 0.11;
      target.hipOffsetY = Math.abs(c) * 0.075;
    } else if (this.state === CharacterAnimState.INTERACT) {
      const reachWave = Math.sin(Math.min(1, this.stateTime / this.interactDuration) * Math.PI);
      target.rightArmReach = reachWave;
      target.armSwingR = -1.05 * reachWave;
      target.elbowBendR = 0.35 + 0.25 * (1 - reachWave);
      target.torsoLean = 0.18 * reachWave;
      target.headPitch = 0.16 * reachWave;
      target.torsoTwist = -0.14 * reachWave;
    } else if (this.state === CharacterAnimState.INVESTIGATE) {
      const breathe = Math.sin(this.gaitPhase * 0.8);
      target.torsoLean = 0.26 + breathe * 0.015;
      target.headPitch = 0.32 + breathe * 0.02;
      target.headYaw = Math.sin(this.gaitPhase * 0.5) * 0.14;
      target.armSwingR = -0.78;
      target.elbowBendR = 0.65;
      target.armSwingL = -0.22;
      target.elbowBendL = 0.45;
      target.hipOffsetY = -0.09 + breathe * 0.01;
      target.kneeBendL = 0.22;
      target.kneeBendR = 0.22;
      target.rightArmReach = 0.65;
    }

    const smooth = 1 - Math.exp(-14 * clampedDt);
    for (const k of Object.keys(this.pose)) {
      this.pose[k] += (target[k] - this.pose[k]) * smooth;
    }
    return this.pose;
  }

  getSnapshot() {
    return {
      id: this.profile.id,
      name: this.profile.name,
      age: this.profile.age,
      role: this.profile.role,
      state: this.state,
      previousState: this.previousState,
      blendWeight: this.blendWeight,
      assetStatus: this.profile.assetStatus,
    };
  }
}
