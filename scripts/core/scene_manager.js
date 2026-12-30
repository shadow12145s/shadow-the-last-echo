// SceneManager — manages MainMenu and chapter scenes cleanly
export const KNOWN_SCENES = Object.freeze([
  'MainMenu',
  'KaalvanVillage',
  'WhisperingForest',
  'ForgottenMansion',
  'AncientTemple',
  'EchoChamber',
]);

export class SceneManager {
  constructor(eventBus) {
    this.bus = eventBus;
    this.currentScene = 'MainMenu';
    this.history = [];
  }

  loadScene(sceneName) {
    if (!KNOWN_SCENES.includes(sceneName)) {
      throw new Error(`Unknown scene: ${sceneName}`);
    }
    const previous = this.currentScene;
    if (previous && previous !== sceneName) {
      this.history.push(previous);
    }
    this.currentScene = sceneName;
    this.bus?.emit('scene:changed', { previous, current: sceneName });
    return sceneName;
  }
}
