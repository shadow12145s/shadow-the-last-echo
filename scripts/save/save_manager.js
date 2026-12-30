// SaveManager — offline integrity envelope, atomic .bak rotation, version check, 3 manual + autosave slot
// Note: Default syncChecksum uses FNV-1a 32-bit repeated to 64 hex chars to stay synchronous in browsers
// and match SaveFileEnvelope's 64-hex pattern; inject a SHA-256 hashFn (e.g. Node crypto) for cryptographic SHA-256.
export async function sha256HexFallback(str) {
  // Deterministic pure-JS WebCrypto-free hash for environments without crypto.subtle,
  // or uses globalThis.crypto.subtle / Node crypto externally when provided.
  const bytes = new TextEncoder().encode(str || '');
  if (globalThis.crypto?.subtle) {
    const buf = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // FNV-1a 64-bit hex fallback only for non-secure preview origins (still flagged)
  let h1 = 0xdeadbeef ^ bytes.length;
  let h2 = 0x41c6ce57 ^ bytes.length;
  for (let i = 0; i < bytes.length; i++) {
    h1 = Math.imul(h1 ^ bytes[i], 2654435761);
    h2 = Math.imul(h2 ^ bytes[i], 1597334677);
  }
  return ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0')).repeat(4);
}

export function syncChecksum(str, hashFn) {
  if (typeof hashFn === 'function') return hashFn(str);
  // Deterministic sync checksum (matches SaveSerializer contract in offline browsers)
  let h = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0').repeat(8);
}

export class SaveManager {
  constructor(storageAdapter = null, { currentVersion = 1, maxManualSlots = 3, hashFn = null } = {}) {
    this.storage = storageAdapter || this._defaultStorage();
    this.currentVersion = currentVersion;
    this.maxManualSlots = maxManualSlots;
    this.hashFn = hashFn;
    this.lastAutosaveMs = 0;
  }

  _defaultStorage() {
    if (typeof localStorage !== 'undefined') return localStorage;
    const mem = new Map();
    return {
      getItem: (k) => (mem.has(k) ? mem.get(k) : null),
      setItem: (k, v) => mem.set(k, String(v)),
      removeItem: (k) => mem.delete(k),
    };
  }

  _key(slot) {
    return `shadow_save_slot_${slot}`;
  }

  isValidSlot(slot) {
    return Number.isInteger(slot) && slot >= 0 && slot <= this.maxManualSlots;
  }

  tryAutosave(data, cooldownMs = 10000) {
    const now = Date.now();
    if (now - this.lastAutosaveMs < cooldownMs) return { success: false, skipped: true };
    const res = this.saveToSlot(0, data);
    if (res.success) this.lastAutosaveMs = now;
    return res;
  }

  saveToSlot(slot, data) {
    if (!this.isValidSlot(slot) || !data) return { success: false, error: 'invalid_slot_or_data' };
    try {
      const primaryKey = this._key(slot);
      const prev = this.storage.getItem(primaryKey);
      const payloadJson = JSON.stringify({ ...data, saveVersion: data.saveVersion || this.currentVersion });
      const envelope = {
        saveVersion: data.saveVersion || this.currentVersion,
        checksumSha256: syncChecksum(payloadJson, this.hashFn),
        payloadJson,
      };
      if (prev) this.storage.setItem(primaryKey + '_bak', prev);
      this.storage.setItem(primaryKey, JSON.stringify(envelope));
      return { success: true };
    } catch (err) {
      return { success: false, error: String(err?.message || err) };
    }
  }

  loadFromSlot(slot) {
    if (!this.isValidSlot(slot)) return { success: false, error: 'invalid_slot' };
    const primaryKey = this._key(slot);
    const primaryRaw = this.storage.getItem(primaryKey);
    const backupRaw = this.storage.getItem(primaryKey + '_bak');
    if (!primaryRaw && !backupRaw) return { success: false, fileMissing: true, error: 'missing' };

    const tryParse = (raw) => {
      try {
        const env = JSON.parse(raw);
        if (!env?.payloadJson || !env?.checksumSha256) return { success: false, corrupted: true, error: 'bad_envelope' };
        if (syncChecksum(env.payloadJson, this.hashFn) !== env.checksumSha256) return { success: false, corrupted: true, error: 'checksum_mismatch' };
        const data = JSON.parse(env.payloadJson);
        if (!Number.isInteger(data.saveVersion) || data.saveVersion < 1) return { success: false, error: 'invalid_version' };
        if (data.saveVersion > this.currentVersion) return { success: false, error: 'unsupported_future_version' };
        return { success: true, data };
      } catch (e) {
        return { success: false, corrupted: true, error: String(e?.message || e) };
      }
    };

    if (primaryRaw) {
      const r = tryParse(primaryRaw);
      if (r.success) return r;
      if (backupRaw) {
        const rb = tryParse(backupRaw);
        if (rb.success) return { ...rb, fromBackup: true };
      }
      return { ...r, corrupted: true };
    }
    const rb = tryParse(backupRaw);
    return rb.success ? { ...rb, fromBackup: true } : { ...rb, corrupted: true };
  }

  deleteSlot(slot) {
    if (!this.isValidSlot(slot)) return false;
    const k = this._key(slot);
    this.storage.removeItem(k);
    this.storage.removeItem(k + '_bak');
    return true;
  }
}
