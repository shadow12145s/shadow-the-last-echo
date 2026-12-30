// Central GameManager — state machine & full 5-chapter orchestration
export const GameState = Object.freeze({
  BOOT: 'boot',
  MAIN_MENU: 'main_menu',
  LOADING: 'loading',
  PLAYING: 'playing',
  PAUSED: 'paused',
  DIALOGUE: 'dialogue',
  INSPECTING: 'inspecting',
  PUZZLE: 'puzzle',
  CUTSCENE: 'cutscene',
  COMPLETED: 'completed',
});

export class GameManager {
  constructor({
    eventBus, i18n, sceneManager, playerManager, dialogueManager,
    missionManager, inventoryManager, puzzleManager = null,
    cutsceneManager = null, saveManager, audioManager,
    graphicsConfig = null, flashlight = null,
  }) {
    this.bus = eventBus;
    this.i18n = i18n;
    this.sceneManager = sceneManager;
    this.playerManager = playerManager;
    this.dialogueManager = dialogueManager;
    this.missionManager = missionManager;
    this.inventoryManager = inventoryManager;
    this.puzzleManager = puzzleManager;
    this.cutsceneManager = cutsceneManager;
    this.saveManager = saveManager;
    this.audioManager = audioManager;
    this.graphicsConfig = graphicsConfig;
    this.flashlight = flashlight;
    this.state = GameState.BOOT;
    this.currentChapter = 1;
    this.playTimeSeconds = 0;
  }

  init() {
    this.setState(GameState.MAIN_MENU);
    this.sceneManager?.loadScene('MainMenu');
    this.bus?.emit('game:initialized', { state: this.state });
  }

  setState(nextState) {
    if (this.state === nextState) return;
    const previous = this.state;
    this.state = nextState;
    const lockMovement = [
      GameState.MAIN_MENU, GameState.PAUSED, GameState.DIALOGUE,
      GameState.INSPECTING, GameState.PUZZLE, GameState.CUTSCENE,
      GameState.LOADING, GameState.COMPLETED,
    ].includes(nextState);
    this.playerManager?.setInputLocked(lockMovement);
    this.bus?.emit('game:stateChanged', { previous, current: nextState });
  }

  startNewGame() {
    this.playTimeSeconds = 0;
    this.currentChapter = 1;
    this.inventoryManager?.reset();
    this.dialogueManager?.reset();
    this.missionManager?.reset();
    this.puzzleManager?.reset();
    this.cutsceneManager?.reset();
    this.flashlight?.reset();
    this.missionManager?.activateMission('ch01_m01_the_arrival');
    this.sceneManager?.loadScene('KaalvanVillage');
    this.setState(GameState.PLAYING);
    this.audioManager?.setBiome('KaalvanVillage');
    this.saveManager?.saveToSlot(0, this.captureSnapshot(0, true));
  }

  continueGame(slotIndex = 0) {
    const res = this.saveManager?.loadFromSlot(slotIndex);
    if (!res || !res.success || !res.data) {
      return { success: false, reason: res?.error || 'no_save' };
    }
    this.applySnapshot(res.data);
    this.sceneManager?.loadScene(res.data.player?.sceneName || 'KaalvanVillage');
    this.setState(res.data.isStoryCompleted ? GameState.COMPLETED : GameState.PLAYING);
    return { success: true, fromBackup: !!res.fromBackup, data: res.data };
  }

  togglePause() {
    if (this.state === GameState.PLAYING) {
      this.setState(GameState.PAUSED);
      this.saveManager?.tryAutosave(this.captureSnapshot(0, true));
    } else if (this.state === GameState.PAUSED) {
      this.setState(GameState.PLAYING);
    }
  }

  tick(dt) {
    if (this.state === GameState.PLAYING && dt > 0) {
      this.playTimeSeconds += dt;
    }
  }

  captureSnapshot(slotIndex = 0, isAutosave = false) {
    const sceneName = this.sceneManager?.currentScene || 'KaalvanVillage';
    return {
      saveVersion: 1,
      metadata: {
        slotIndex,
        isAutosave,
        saveVersion: 1,
        savedAtUtcIso: new Date().toISOString(),
        playTimeSeconds: this.playTimeSeconds,
        chapterIndex: this.currentChapter,
        chapterTitle: `Chapter ${this.currentChapter}`,
        activeMissionId: this.missionManager?.activeMissionId || '',
        checkpointId: this.playerManager?.activeCheckpointId || `cp_ch${this.currentChapter}`,
        sceneName,
      },
      player: {
        ...(this.playerManager?.captureState() || { position: { x: 0, y: 0, z: 12 }, yawDegrees: 180 }),
        sceneName: sceneName === 'MainMenu' ? 'KaalvanVillage' : sceneName,
      },
      activeCheckpoint: this.playerManager?.captureCheckpoint(this.currentChapter, this.missionManager?.activeMissionId || '') || {},
      currentChapterIndex: this.currentChapter,
      highestUnlockedChapter: Math.max(this.currentChapter, this.missionManager?.highestUnlockedChapter || 1),
      isStoryCompleted: !!this.missionManager?.isStoryCompleted,
      completedChapters: this.missionManager?.getCompletedChapters() || [],
      activeMissionId: this.missionManager?.activeMissionId || '',
      missionRecords: this.missionManager?.captureRecords() || [],
      completedDialogueIds: this.dialogueManager?.captureCompletedIds() || [],
      inventoryAcquireCounter: this.inventoryManager?.acquireCounter || 0,
      inventorySlots: this.inventoryManager?.captureSlots() || [],
      collectedEvidenceIds: this.inventoryManager?.captureEvidenceIds() || [],
      consumedKeyIds: [],
      clueDiscoveryHistory: this.inventoryManager?.captureEvidenceIds() || [],
      reviewedClueIds: [],
      pinnedClueIds: [],
      examinedObjectIds: this.playerManager?.interactionManager?.getExaminedIds?.() || [],
      completedInvestigationPuzzleIds: this.puzzleManager?.captureSolvedIds() || [],
      discoveredConnectionIds: [],
      puzzleStates: [],
      solvedPuzzleIds: this.puzzleManager?.captureSolvedIds() || [],
      settings: {
        language: this.i18n?.language === 'hi' ? 1 : 0,
        qualityTierIndex: this.graphicsConfig?.getQualityIndex() ?? 1,
        masterVolume: this.audioManager?.volumes.master ?? 1,
        musicVolume: this.audioManager?.volumes.music ?? 0.55,
        sfxVolume: this.audioManager?.volumes.sfx ?? 0.9,
        ambientVolume: this.audioManager?.volumes.ambient ?? 0.72,
        cameraSensitivity: this.playerManager?.cameraSensitivity ?? 1.5,
      },
    };
  }

  applySnapshot(data) {
    if (!data) return;
    this.playTimeSeconds = Math.max(0, data.metadata?.playTimeSeconds || 0);
    this.currentChapter = Math.min(5, Math.max(1, data.currentChapterIndex || 1));
    this.missionManager?.restoreRecords(data.missionRecords, data.activeMissionId);
    if (this.missionManager) {
      if (Number.isInteger(data.highestUnlockedChapter)) {
        this.missionManager.highestUnlockedChapter = Math.max(1, Math.min(5, data.highestUnlockedChapter));
      }
      if (typeof data.isStoryCompleted === 'boolean') {
        this.missionManager.isStoryCompleted = data.isStoryCompleted;
      }
    }
    this.dialogueManager?.restoreCompletedIds(data.completedDialogueIds);
    this.inventoryManager?.restoreSlots(data.inventorySlots, data.inventoryAcquireCounter, data.collectedEvidenceIds);
    this.puzzleManager?.restoreSolvedIds(data.solvedPuzzleIds);
    this.playerManager?.interactionManager?.restoreExaminedIds?.(data.examinedObjectIds);
    this.playerManager?.restoreState(data.player);
    if (this.i18n) this.i18n.setLanguage(data.settings?.language === 1 ? 'hi' : 'en');
    if (this.graphicsConfig && data.settings) this.graphicsConfig.setByIndex(data.settings.qualityTierIndex ?? 1);
    if (this.audioManager && data.settings) {
      this.audioManager.setVolumes({
        master: data.settings.masterVolume ?? 1,
        music: data.settings.musicVolume ?? 0.55,
        sfx: data.settings.sfxVolume ?? 0.9,
        ambient: data.settings.ambientVolume ?? 0.72,
      });
    }
    if (this.playerManager && typeof data.settings?.cameraSensitivity === 'number') {
      this.playerManager.cameraSensitivity = Math.max(0.5, Math.min(3.0, data.settings.cameraSensitivity));
    }
  }
}
