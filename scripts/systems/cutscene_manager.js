// CutsceneManager — Plays chapter intros, story echoes & the single finalized cinematic ending
import { CUTSCENES } from './story_data.js';

export class CutsceneManager {
  constructor(eventBus = null) {
    this.bus = eventBus;
    this.active = null;
    this.lineIndex = -1;
    this.playedIds = new Set();
  }

  get isActive() {
    return !!this.active;
  }

  get activeLine() {
    if (!this.active || this.lineIndex < 0) return null;
    return this.active.lines[this.lineIndex] || null;
  }

  reset() {
    this.active = null;
    this.lineIndex = -1;
    this.playedIds.clear();
  }

  play(cutsceneId, { force = false } = {}) {
    const c = CUTSCENES[cutsceneId];
    if (!c || !c.lines?.length) return false;
    if (!force && this.playedIds.has(cutsceneId)) return false;
    this.active = c;
    this.lineIndex = 0;
    this.bus?.emit('cutscene:started', c);
    this.bus?.emit('cutscene:line', { cutscene: c, line: this.activeLine, index: 0 });
    return true;
  }

  advance() {
    if (!this.active) return false;
    this.lineIndex++;
    if (this.lineIndex >= this.active.lines.length) {
      return this.finish(false);
    }
    this.bus?.emit('cutscene:line', { cutscene: this.active, line: this.activeLine, index: this.lineIndex });
    return true;
  }

  skip() {
    if (!this.active) return false;
    return this.finish(true);
  }

  finish(skipped = false) {
    const done = this.active;
    if (!done) return false;
    this.playedIds.add(done.id);
    this.active = null;
    this.lineIndex = -1;
    this.bus?.emit('cutscene:ended', { cutscene: done, skipped });
    return true;
  }
}
