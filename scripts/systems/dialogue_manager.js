// DialogueManager — sequential bilingual conversations (BABA, MEERA, THE WATCHER, etc.)
export class DialogueManager {
  constructor(eventBus, i18n) {
    this.bus = eventBus;
    this.i18n = i18n;
    this.activeDialogue = null;
    this.activeIndex = -1;
    this.completedIds = new Set();
  }

  get isActive() {
    return !!this.activeDialogue;
  }

  get activeLine() {
    if (!this.activeDialogue || this.activeIndex < 0) return null;
    return this.activeDialogue.lines[this.activeIndex] || null;
  }

  reset() {
    this.activeDialogue = null;
    this.activeIndex = -1;
    this.completedIds.clear();
  }

  startDialogue(dialogue) {
    if (!dialogue || !Array.isArray(dialogue.lines) || dialogue.lines.length === 0) return false;
    if (dialogue.oneShot && this.completedIds.has(dialogue.id)) return false;
    this.activeDialogue = dialogue;
    this.activeIndex = 0;
    this.bus?.emit('dialogue:started', dialogue);
    this.bus?.emit('dialogue:line', { dialogue, line: this.activeLine, index: 0 });
    return true;
  }

  advance() {
    if (!this.activeDialogue) return false;
    this.activeIndex++;
    if (this.activeIndex >= this.activeDialogue.lines.length) {
      return this.finish(false);
    }
    this.bus?.emit('dialogue:line', { dialogue: this.activeDialogue, line: this.activeLine, index: this.activeIndex });
    return true;
  }

  skip() {
    if (!this.activeDialogue || this.activeDialogue.skippable === false) return false;
    return this.finish(true);
  }

  finish(skipped = false) {
    const done = this.activeDialogue;
    if (!done) return false;
    this.completedIds.add(done.id);
    this.activeDialogue = null;
    this.activeIndex = -1;
    this.bus?.emit('dialogue:ended', { dialogue: done, skipped });
    return true;
  }

  captureCompletedIds() {
    return [...this.completedIds];
  }

  restoreCompletedIds(ids) {
    this.completedIds = new Set(Array.isArray(ids) ? ids : []);
  }
}
