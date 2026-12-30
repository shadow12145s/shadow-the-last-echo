// UIManager — Main Menu, HUD, Dialogue, Investigation Modal, State/Stamina Telemetry & Touch Controls
export class UIManager {
  constructor(i18n) {
    this.i18n = i18n;
    this.elements = {};
  }

  bind(elementMap) {
    this.elements = elementMap || {};
  }

  showMenu(visible) {
    if (this.elements.mainMenu) this.elements.mainMenu.style.display = visible ? 'flex' : 'none';
    if (this.elements.hud) this.elements.hud.style.display = visible ? 'none' : 'block';
  }

  updateMission(mission, progress) {
    if (!this.elements.missionTitle || !this.elements.missionObj) return;
    if (!mission) {
      this.elements.missionTitle.textContent = '';
      this.elements.missionObj.textContent = '';
      return;
    }
    this.elements.missionTitle.textContent = this.i18n.pick(mission.titleEn, mission.titleHi);
    const firstOpen = progress?.objectives?.find((o) => !o.isCompleted);
    this.elements.missionObj.textContent = firstOpen ? `• ${firstOpen.type}: ${firstOpen.target}` : '✓';
  }

  updatePlayerHud({ state = 'idle', staminaRatio = 1, itemCount = 0 } = {}) {
    if (this.elements.stateBadge) {
      this.elements.stateBadge.textContent = String(state).toUpperCase();
    }
    if (this.elements.staminaFill) {
      const pct = Math.max(0, Math.min(100, Math.round(staminaRatio * 100)));
      this.elements.staminaFill.style.width = `${pct}%`;
      this.elements.staminaFill.style.background = pct < 25 ? '#e05a4f' : '#f4d38c';
    }
    if (this.elements.itemCount) {
      this.elements.itemCount.textContent = `${itemCount}`;
    }
  }

  updateRunButton(active) {
    const btn = this.elements.runBtn;
    if (!btn) return;
    btn.classList.toggle('active', !!active);
  }

  showInteractPrompt(target) {
    const btn = this.elements.interactBtn;
    if (!btn) return;
    if (target) {
      btn.style.display = 'inline-flex';
      const label = target.type === 'inspectable' || target.type === 'clue'
        ? this.i18n.pick('Inspect', 'जांचें')
        : target.type === 'pickup'
          ? this.i18n.pick('Take', 'उठाएँ')
          : this.i18n.t('interact');
      btn.textContent = `${label}: ${this.i18n.pick(target.titleEn, target.titleHi)}`;
    } else {
      btn.style.display = 'none';
    }
  }

  showDialogue(line) {
    const panel = this.elements.dialoguePanel;
    if (!panel) return;
    if (!line) {
      panel.style.display = 'none';
      return;
    }
    panel.style.display = 'block';
    if (this.elements.dialogueSpeaker) {
      this.elements.dialogueSpeaker.textContent = this.i18n.pick(line.speakerEn, line.speakerHi);
    }
    if (this.elements.dialogueText) {
      this.elements.dialogueText.textContent = this.i18n.pick(line.en, line.hi);
    }
  }

  showInvestigation(target) {
    const panel = this.elements.inspectPanel;
    if (!panel) return;
    if (!target) {
      panel.style.display = 'none';
      return;
    }
    panel.style.display = 'block';
    if (this.elements.inspectTitle) {
      this.elements.inspectTitle.textContent = this.i18n.pick(target.titleEn, target.titleHi);
    }
    if (this.elements.inspectDesc) {
      this.elements.inspectDesc.textContent = this.i18n.pick(target.descEn, target.descHi);
    }
    if (this.elements.inspectMeta) {
      const clueTag = target.clueNoteEn
        ? this.i18n.pick(target.clueNoteEn, target.clueNoteHi)
        : this.i18n.pick('Placeholder inspection entry (Phase 03).', 'प्लेसहोल्डर निरीक्षण विवरण (चरण 03)।');
      this.elements.inspectMeta.textContent = clueTag;
    }
  }

  showToast(message) {
    const el = this.elements.toast;
    if (!el) return;
    el.textContent = message;
    el.style.opacity = '1';
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => { el.style.opacity = '0'; }, 2800);
  }
}
