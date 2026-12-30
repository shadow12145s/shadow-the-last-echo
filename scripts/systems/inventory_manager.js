// InventoryManager — items, evidence, clues & stacking backed by SHADOW_STORY_ITEMS_AND_CLUES.json
export class InventoryManager {
  constructor(eventBus, catalogData = null, maxSlots = 24) {
    this.bus = eventBus;
    this.maxSlots = maxSlots;
    this.catalog = new Map();
    this.slots = [];
    this.evidenceIds = new Set();
    this.acquireCounter = 0;
    if (catalogData) this.loadCatalog(catalogData);
  }

  loadCatalog(catalogData) {
    this.catalog.clear();
    for (const item of catalogData?.items || []) {
      this.catalog.set(item.itemId, item);
    }
  }

  reset() {
    this.slots = [];
    this.evidenceIds.clear();
    this.acquireCounter = 0;
  }

  addItem(itemId, quantity = 1) {
    const def = this.catalog.get(itemId);
    if (!def || quantity <= 0) return false;
    const maxStack = def.maxStackSize || 1;
    const existing = this.slots.find((s) => s.itemId === itemId);
    if (existing) {
      if (maxStack <= 1 || existing.quantity >= maxStack) return false;
      existing.quantity = Math.min(maxStack, existing.quantity + quantity);
    } else {
      if (this.slots.length >= this.maxSlots) return false;
      this.acquireCounter++;
      this.slots.push({
        itemId,
        quantity: Math.min(maxStack, quantity),
        acquiredOrder: this.acquireCounter,
        hasBeenInspected: false,
        isPinned: !!def.isImportantClue,
      });
    }
    this.evidenceIds.add(itemId);
    this.bus?.emit('inventory:itemAdded', { item: def, quantity });
    return true;
  }

  removeItem(itemId, quantity = 1) {
    const idx = this.slots.findIndex((s) => s.itemId === itemId);
    if (idx < 0 || quantity <= 0) return false;
    this.slots[idx].quantity -= quantity;
    if (this.slots[idx].quantity <= 0) this.slots.splice(idx, 1);
    this.bus?.emit('inventory:itemRemoved', { itemId, quantity });
    return true;
  }

  hasItem(itemId, minQty = 1) {
    const s = this.slots.find((x) => x.itemId === itemId);
    return !!s && s.quantity >= minQty;
  }

  captureSlots() {
    return this.slots.map((s) => ({ ...s }));
  }

  captureEvidenceIds() {
    return [...this.evidenceIds];
  }

  restoreSlots(slots, acquireCounter = 0, evidenceIds = []) {
    this.slots = Array.isArray(slots) ? slots.map((s) => ({ ...s })) : [];
    this.acquireCounter = Number(acquireCounter) || 0;
    this.evidenceIds = new Set(Array.isArray(evidenceIds) ? evidenceIds : []);
  }
}
