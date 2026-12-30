// MissionManager — loads & manages all 5 chapters and 25 finalized SHADOW missions
export class MissionManager {
  constructor(eventBus, campaignData = null) {
    this.bus = eventBus;
    this.chapters = [];
    this.missionsById = new Map();
    this.progressById = new Map();
    this.activeMissionId = '';
    this.highestUnlockedChapter = 1;
    this.isStoryCompleted = false;
    if (campaignData) this.loadCampaignData(campaignData);
  }

  loadCampaignData(campaignData) {
    this.chapters = campaignData?.chapters || [];
    this.missionsById.clear();
    this.progressById.clear();
    for (const ch of this.chapters) {
      for (const m of ch.missions || []) {
        this.missionsById.set(m.id, { ...m, chapterIndex: ch.chapterIndex });
        this.progressById.set(m.id, {
          missionId: m.id,
          chapterIndex: ch.chapterIndex,
          state: 0, // 0=Locked, 1=Available, 2=Active, 3=Completed, 4=Failed
          objectives: (m.objectives || []).map((o) => ({
            objectiveId: o.id,
            type: o.type,
            target: o.target,
            currentCount: 0,
            requiredCount: o.count || 1,
            isOptional: false,
            isCompleted: false,
          })),
        });
      }
    }
  }

  reset() {
    this.activeMissionId = '';
    this.highestUnlockedChapter = 1;
    this.isStoryCompleted = false;
    for (const [id, rec] of this.progressById.entries()) {
      rec.state = 0;
      for (const o of rec.objectives) {
        o.currentCount = 0;
        o.isCompleted = false;
      }
    }
  }

  arePrerequisitesMet(missionId) {
    const m = this.missionsById.get(missionId);
    if (!m) return false;
    for (const pre of m.prereqs || []) {
      if (this.progressById.get(pre)?.state !== 3) return false;
    }
    return true;
  }

  activateMission(missionId) {
    const m = this.missionsById.get(missionId);
    const rec = this.progressById.get(missionId);
    if (!m || !rec || rec.state === 3 || !this.arePrerequisitesMet(missionId)) return false;
    rec.state = 2;
    this.activeMissionId = missionId;
    this.highestUnlockedChapter = Math.max(this.highestUnlockedChapter, m.chapterIndex);
    this.bus?.emit('mission:activated', { mission: m, progress: rec });
    return true;
  }

  advanceObjective(type, target, delta = 1) {
    if (!this.activeMissionId) return false;
    const rec = this.progressById.get(this.activeMissionId);
    const m = this.missionsById.get(this.activeMissionId);
    if (!rec || !m || rec.state !== 2) return false;

    let updated = false;
    for (const o of rec.objectives) {
      if (o.type === type && o.target === target && !o.isCompleted) {
        o.currentCount = Math.min(o.requiredCount, o.currentCount + delta);
        if (o.currentCount >= o.requiredCount) o.isCompleted = true;
        updated = true;
        this.bus?.emit('mission:objectiveUpdated', { mission: m, objective: o });
      }
    }

    if (updated && rec.objectives.every((o) => o.isCompleted)) {
      rec.state = 3;
      this.bus?.emit('mission:completed', { mission: m, progress: rec });
      if (m.triggersFinalCinematicEnding) {
        this.isStoryCompleted = true;
        this.activeMissionId = '';
        this.bus?.emit('story:finalEnding', { mission: m });
      } else if (m.next) {
        this.activeMissionId = '';
        this.activateMission(m.next);
      } else {
        this.activeMissionId = '';
      }
    }
    return updated;
  }

  getActiveMission() {
    return this.activeMissionId ? this.missionsById.get(this.activeMissionId) : null;
  }

  getActiveProgress() {
    return this.activeMissionId ? this.progressById.get(this.activeMissionId) : null;
  }

  getCompletedChapters() {
    const done = [];
    for (const ch of this.chapters) {
      if ((ch.missions || []).every((m) => this.progressById.get(m.id)?.state === 3)) {
        done.push(ch.chapterIndex);
      }
    }
    return done;
  }

  captureRecords() {
    return [...this.progressById.values()];
  }

  restoreRecords(records, activeId) {
    if (Array.isArray(records)) {
      for (const r of records) {
        if (r && this.progressById.has(r.missionId)) {
          this.progressById.set(r.missionId, r);
        }
      }
    }
    this.activeMissionId = activeId && this.progressById.has(activeId) ? activeId : '';
  }
}
