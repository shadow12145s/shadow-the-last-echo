// PuzzleManager — Loads & validates all 14 finalized puzzles from data/SHADOW_STORY_PUZZLES.json
import { PUZZLE_UI_CONFIG } from './story_data.js';

export class PuzzleManager {
  constructor(eventBus = null, puzzleData = null) {
    this.bus = eventBus;
    this.puzzlesById = new Map();
    this.solvedIds = new Set();
    this.activePuzzleId = null;
    if (puzzleData) this.loadPuzzleData(puzzleData);
  }

  loadPuzzleData(puzzleData) {
    this.puzzlesById.clear();
    for (const p of puzzleData?.puzzles || []) {
      const uiCfg = PUZZLE_UI_CONFIG[p.puzzleId] || { kind: 'symbol', options: ['Align'], answerIndex: 0 };
      this.puzzlesById.set(p.puzzleId, { ...p, ...uiCfg });
    }
  }

  reset() {
    this.solvedIds.clear();
    this.activePuzzleId = null;
  }

  isSolved(puzzleId) {
    return this.solvedIds.has(puzzleId);
  }

  getPuzzle(puzzleId) {
    return this.puzzlesById.get(puzzleId) || null;
  }

  openPuzzle(puzzleId) {
    const p = this.getPuzzle(puzzleId);
    if (!p) return null;
    this.activePuzzleId = puzzleId;
    this.bus?.emit('puzzle:opened', p);
    return p;
  }

  closePuzzle() {
    if (!this.activePuzzleId) return false;
    const id = this.activePuzzleId;
    this.activePuzzleId = null;
    this.bus?.emit('puzzle:closed', { puzzleId: id });
    return true;
  }

  attemptSolve(puzzleId, answer, { inventoryManager = null } = {}) {
    const p = this.getPuzzle(puzzleId);
    if (!p) return { success: false, reason: 'unknown_puzzle' };
    if (this.solvedIds.has(puzzleId)) return { success: true, alreadySolved: true, puzzle: p };

    let ok = false;
    if (p.kind === 'evidence') {
      const reqs = p.requiredItemId ? [p.requiredItemId] : (p.requiredEvidenceIds || []);
      ok = reqs.every((id) => !!inventoryManager?.hasItem(id));
      if (!ok) return { success: false, reason: 'missing_evidence', puzzle: p };
    } else if (p.kind === 'symbol') {
      ok = Number(answer) === Number(p.answerIndex);
    } else if (p.kind === 'sequence') {
      ok = Array.isArray(answer) &&
        answer.length === p.solution.length &&
        answer.every((v, idx) => Number(v) === Number(p.solution[idx]));
    } else {
      ok = true;
    }

    if (!ok) {
      this.bus?.emit('puzzle:failed', { puzzle: p });
      return { success: false, reason: 'wrong_answer', puzzle: p };
    }

    this.solvedIds.add(puzzleId);
    this.activePuzzleId = null;
    this.bus?.emit('puzzle:solved', { puzzle: p });
    return { success: true, puzzle: p };
  }

  captureSolvedIds() {
    return [...this.solvedIds];
  }

  restoreSolvedIds(ids) {
    this.solvedIds = new Set(Array.isArray(ids) ? ids : []);
  }
}
