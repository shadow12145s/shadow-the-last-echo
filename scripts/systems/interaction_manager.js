// InteractionManager — Proximity + facing-priority detection, bilingual prompts & object investigation
// Reference (read-only Unity scripts): ShadowInteractionController.cs, InspectableObject.cs, InvestigationManager.cs

export class InteractionManager {
  constructor(eventBus = null, { maxDistance = 3.2 } = {}) {
    this.bus = eventBus;
    this.maxDistance = maxDistance;
    this.interactables = [];
    this.focused = null;
    this.activeInspection = null;
    this.examinedIds = new Set();
    this.collectedPickupIds = new Set();
  }

  setInteractables(list) {
    this.interactables = Array.isArray(list) ? list : [];
    this.focused = null;
  }

  reset() {
    this.focused = null;
    this.activeInspection = null;
    this.examinedIds.clear();
    this.collectedPickupIds.clear();
  }

  // Computes priority score combining proximity and whether SHADOW is facing the object
  updateFocus(playerPos, playerYaw) {
    if (!playerPos) return null;
    const fwdX = Math.sin(playerYaw || 0);
    const fwdZ = Math.cos(playerYaw || 0);

    let best = null;
    let bestScore = Infinity;

    for (const obj of this.interactables) {
      if (!obj || obj.disabled || this.collectedPickupIds.has(obj.id)) continue;
      const dx = obj.x - playerPos.x;
      const dz = obj.z - playerPos.z;
      const dist = Math.hypot(dx, dz);
      const allowedDist = Number(obj.interactRadius) || this.maxDistance;
      if (dist > allowedDist) continue;

      const dot = dist > 0.001 ? (dx / dist) * fwdX + (dz / dist) * fwdZ : 1;
      // Lower score = better candidate (facing forward reduces effective score)
      const priorityBias = (Number(obj.priority) || 0) * 0.25;
      const score = dist - dot * 0.55 - priorityBias;
      if (score < bestScore) {
        bestScore = score;
        best = obj;
      }
    }

    if (best?.id !== this.focused?.id) {
      this.focused = best;
      this.bus?.emit('interaction:focusChanged', best);
    }
    return this.focused;
  }

  execute(target = this.focused, { inventoryManager = null } = {}) {
    if (!target || target.disabled || this.collectedPickupIds.has(target.id)) {
      return { handled: false, reason: 'no_target' };
    }

    if (target.type === 'pickup') {
      if (target.itemId && inventoryManager) {
        const added = inventoryManager.addItem(target.itemId, 1);
        if (!added && !inventoryManager.hasItem(target.itemId)) {
          return { handled: false, reason: 'inventory_full', target };
        }
      }
      this.collectedPickupIds.add(target.id);
      this.examinedIds.add(target.id);
      this.focused = null;
      this.bus?.emit('interaction:focusChanged', null);
      this.bus?.emit('clue:discovered', { target, itemId: target.itemId || null });
      this.bus?.emit('interaction:executed', target);
      return { handled: true, action: 'pickup', target };
    }

    if (target.type === 'door' && target.requiredItemId) {
      const hasKey = !!inventoryManager?.hasItem(target.requiredItemId);
      this.examinedIds.add(target.id);
      this.bus?.emit('interaction:executed', target);
      return { handled: true, action: hasKey ? 'door_unlocked' : 'door_locked', target, unlocked: hasKey };
    }

    if (target.type === 'inspectable' || target.type === 'clue') {
      return this.openInspection(target);
    }

    this.examinedIds.add(target.id);
    this.bus?.emit('interaction:executed', target);
    return { handled: true, action: target.type || 'interact', target };
  }

  openInspection(target) {
    if (!target) return { handled: false, reason: 'no_target' };
    this.activeInspection = target;
    const isNew = !this.examinedIds.has(target.id);
    this.examinedIds.add(target.id);
    this.bus?.emit('investigation:opened', { target, isNew });
    this.bus?.emit('interaction:executed', target);
    return { handled: true, action: 'inspect', target, isNew };
  }

  closeInspection() {
    if (!this.activeInspection) return false;
    const closed = this.activeInspection;
    this.activeInspection = null;
    this.bus?.emit('investigation:closed', { target: closed });
    return true;
  }

  getExaminedIds() {
    return [...this.examinedIds];
  }

  restoreExaminedIds(ids) {
    this.examinedIds = new Set(Array.isArray(ids) ? ids : []);
  }
}
