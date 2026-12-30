import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { EventBus } from '../scripts/core/event_bus.js';
import { I18n } from '../scripts/core/i18n.js';
import { GraphicsConfig } from '../scripts/core/graphics_config.js';
import { SceneManager, KNOWN_SCENES } from '../scripts/core/scene_manager.js';
import { GameManager, GameState } from '../scripts/core/game_manager.js';
import { ShadowCharacter, CharacterAnimState } from '../scripts/player/shadow_character.js';
import { ShadowCameraController } from '../scripts/player/shadow_camera.js';
import { ShadowFlashlight } from '../scripts/player/flashlight.js';
import { PlayerManager } from '../scripts/player/player_manager.js';
import { InteractionManager } from '../scripts/systems/interaction_manager.js';
import { DialogueManager } from '../scripts/systems/dialogue_manager.js';
import { MissionManager } from '../scripts/systems/mission_manager.js';
import { InventoryManager } from '../scripts/systems/inventory_manager.js';
import { PuzzleManager } from '../scripts/systems/puzzle_manager.js';
import { CutsceneManager } from '../scripts/systems/cutscene_manager.js';
import { SaveManager } from '../scripts/save/save_manager.js';
import { AudioManager } from '../scripts/audio/audio_manager.js';
import { CHAPTER_META, DIALOGUES, CUTSCENES } from '../scripts/systems/story_data.js';
import { getChapterEntities } from '../scenes/chapter_builder.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`PASS: ${name}`);
}

const project = readJson('project.json');
const campaign = readJson('data/SHADOW_CAMPAIGN_25_MISSIONS.json');
const items = readJson('data/SHADOW_STORY_ITEMS_AND_CLUES.json');
const puzzlesData = readJson('data/SHADOW_STORY_PUZZLES.json');
const audioCatalog = readJson('data/SHADOW_AUDIO_CUE_CATALOG.json');
const ext = readJson('extensions/shadow_core_extension.json');
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('GDevelop project.json v1.0.0 contains MainMenu + all 5 chapter layouts', () => {
  assert.equal(project.properties.version, '1.0.0');
  assert.equal(project.properties.orientation, 'landscape');
  assert.deepEqual(project.layouts.map(l => l.name), [
    'MainMenu', 'KaalvanVillage', 'WhisperingForest', 'ForgottenMansion', 'AncientTemple', 'EchoChamber'
  ]);
});

test('All 5 JSON datasets intact (25 missions, 9 items, 14 puzzles, 5 audio biomes, 1 ending)', () => {
  assert.equal(campaign.chapters.length, 5);
  assert.equal(campaign.chapters.reduce((n, c) => n + c.missions.length, 0), 25);
  assert.equal(campaign.endingCount, 1);
  assert.equal(items.items.length, 9);
  assert.equal(puzzlesData.puzzles.length, 14);
  assert.equal(Object.keys(audioCatalog.biomes).length, 5);
});

test('Extension descriptor & event JSONs reference existing files & layouts', () => {
  assert.equal(ext.version, '1.0.0');
  for (const mod of ext.modules) assert.ok(fs.existsSync(path.join(root, mod)), `Missing module: ${mod}`);
  for (const ch of CHAPTER_META) {
    assert.ok(KNOWN_SCENES.includes(ch.scene));
    assert.ok(fs.existsSync(path.join(root, `events/${ch.scene.toLowerCase()}_events.json`)));
  }
});

test('All 5 chapters have populated entities, valid dialogues, puzzles & cutscenes', () => {
  for (const ch of CHAPTER_META) {
    const ents = getChapterEntities(ch.scene);
    assert.ok(ents.length >= 4, `${ch.scene} must contain interactive entities`);
    for (const e of ents) {
      if (e.type === 'npc') assert.ok(DIALOGUES[e.dialogueId], `Missing dialogue ${e.dialogueId}`);
      if (e.type === 'cutscene') assert.ok(CUTSCENES[e.cutsceneId], `Missing cutscene ${e.cutsceneId}`);
    }
    assert.ok(CUTSCENES[`intro_ch0${ch.index}`], `Missing intro cutscene for ch${ch.index}`);
  }
  assert.equal(CUTSCENES.final_cinematic_ending.isFinalEnding, true);
});

test('GraphicsConfig Low / Medium / High presets scale resolution, shadows & particles', () => {
  const g = new GraphicsConfig('low');
  assert.equal(g.preset.shadowsEnabled, false);
  g.setPreset('medium');
  assert.equal(g.preset.shadowMapSize, 1024);
  g.setPreset('high');
  assert.equal(g.preset.shadowMapSize, 2048);
  assert.ok(g.preset.particleMultiplier === 1.0);
});

test('ShadowFlashlight toggle, drain floor, flicker & recharge', () => {
  const fl = new ShadowFlashlight(new EventBus());
  assert.equal(fl.toggle(), true);
  for (let i = 0; i < 200; i++) fl.update(0.1, true);
  assert.ok(fl.battery >= 12, 'Flashlight must maintain emergency dim floor');
  assert.ok(fl.getEffectiveIntensity() > 0);
  fl.toggle();
  fl.update(0.1);
  assert.equal(fl.getEffectiveIntensity(), 0);
});

test('ShadowCharacter, PlayerManager, Camera & Interaction integration', () => {
  const bus = new EventBus();
  const im = new InteractionManager(bus, { maxDistance: 3.5 });
  const pm = new PlayerManager(bus, { interactionManager: im });
  assert.equal(pm.character.profile.name, 'SHADOW');
  assert.equal(pm.character.profile.age, 22);
  pm.setWorldColliders([{ id: 'wall', minX: -3, maxX: 3, minZ: 7, maxZ: 9 }]);
  pm.position = { x: 0, y: 0, z: 10 };
  pm.cameraYaw = Math.PI;
  pm.setSprintHeld(true);
  pm.setMoveInput(0, 1);
  for (let i = 0; i < 12; i++) pm.step(0.05);
  assert.ok(pm.position.z > 9.0);
  pm.setWorldColliders([]);
  pm.setInteractables([{ id: 'note', type: 'clue', x: 0, z: 8.5, titleEn: 'N', titleHi: 'न', descEn: 'D', descHi: 'व' }]);
  pm.step(0.05);
  pm.interact();
  assert.equal(pm.characterState, CharacterAnimState.INVESTIGATE);
  assert.equal(pm.cameraController.mode, 'investigate');
  im.closeInspection();
  pm.exitInvestigation();
  assert.equal(pm.characterState, CharacterAnimState.IDLE);
});

test('FULL E2E: Collect all 9 items, solve all 14 puzzles & complete all 25 missions to single ending', () => {
  const bus = new EventBus();
  const inv = new InventoryManager(bus, items);
  const puz = new PuzzleManager(bus, puzzlesData);
  const mm = new MissionManager(bus, campaign);
  const cut = new CutsceneManager(bus);

  // Collect all 9 story items
  for (const item of items.items) {
    assert.equal(inv.addItem(item.itemId, 1), true, `Failed to collect ${item.itemId}`);
  }
  assert.equal(inv.slots.length, 9);

  // Solve ALL 14 puzzles with real solutions / inventory evidence
  for (const pd of puzzlesData.puzzles) {
    const p = puz.getPuzzle(pd.puzzleId);
    let ans = null;
    if (p.kind === 'symbol') ans = p.answerIndex;
    else if (p.kind === 'sequence') ans = p.solution;
    const res = puz.attemptSolve(pd.puzzleId, ans, { inventoryManager: inv });
    assert.equal(res.success, true, `Failed to solve puzzle ${pd.puzzleId}: ${res.reason}`);
  }
  assert.equal(puz.solvedIds.size, 14);

  // Progress through ALL 25 missions sequentially to reach the single finalized cinematic ending
  assert.equal(mm.activateMission('ch01_m01_the_arrival'), true);
  let safety = 0;
  while (mm.activeMissionId && safety < 40) {
    safety++;
    const active = mm.getActiveMission();
    for (const o of active.objectives) {
      mm.advanceObjective(o.type, o.target, o.count || 1);
    }
  }
  assert.equal(mm.isStoryCompleted, true, 'Campaign must reach single finalized ending');
  assert.equal(mm.getCompletedChapters().length, 5);
  assert.equal(cut.play('final_cinematic_ending'), true);
  while (cut.isActive) cut.advance();
  assert.equal(cut.playedIds.has('final_cinematic_ending'), true);
});

test('Save/Load round-trip persists chapter, puzzles, inventory, graphics & audio across slots', () => {
  const bus = new EventBus();
  const i18n = new I18n('en');
  const gfx = new GraphicsConfig('high');
  const sm = new SceneManager(bus);
  const pm = new PlayerManager(bus);
  const dm = new DialogueManager(bus, i18n);
  const mm = new MissionManager(bus, campaign);
  const inv = new InventoryManager(bus, items);
  const puz = new PuzzleManager(bus, puzzlesData);
  const sav = new SaveManager();
  const am = new AudioManager();
  const gm = new GameManager({ eventBus: bus, i18n, sceneManager: sm, playerManager: pm, dialogueManager: dm, missionManager: mm, inventoryManager: inv, puzzleManager: puz, saveManager: sav, audioManager: am, graphicsConfig: gfx });
  gm.startNewGame();
  sm.loadScene('AncientTemple');
  gm.currentChapter = 4;
  inv.addItem('item_rusted_temple_key', 1);
  puz.attemptSolve('puz_ch04_temple_mechanism', null, { inventoryManager: inv });
  assert.equal(sav.saveToSlot(2, gm.captureSnapshot(2, false)).success, true);

  inv.reset(); puz.reset(); gfx.setPreset('low');
  const loaded = gm.continueGame(2);
  assert.equal(loaded.success, true);
  assert.equal(gm.currentChapter, 4);
  assert.equal(inv.hasItem('item_rusted_temple_key'), true);
  assert.equal(puz.isSolved('puz_ch04_temple_mechanism'), true);
  assert.equal(gfx.presetId, 'high');
});

test('AudioManager category volumes, mute & dialogue ducking', () => {
  const am = new AudioManager();
  am.setVolumes({ master: 0.5, ambient: 0.8 });
  am.setAmbientDuck(0.5);
  assert.ok(Math.abs(am.getEffectiveVolume('ambient') - 0.2) < 1e-6);
  am.setMuted(true);
  assert.equal(am.getEffectiveVolume('ambient'), 0);
});

test('index.html exposes complete menu, loading, pause, puzzle, cutscene, completion & touch UI contracts', () => {
  for (const needle of [
    'id="mainMenu"', 'id="loadingScreen"', 'id="pauseMenu"', 'id="journalModal"',
    'id="savesModal"', 'id="settingsModal"', 'id="puzzleModal"', 'id="completionScreen"',
    'id="joystick"', 'id="lookZone"', 'id="runBtn"', 'id="lightBtn"', 'id="interactBtn"',
    'id="dialoguePanel"', 'id="cutsceneBar"', 'data-gfx="low"', 'data-gfx="high"', 'KeyF', 'KeyI', 'Escape'
  ]) {
    assert.ok(indexHtml.includes(needle), `Missing UI contract: ${needle}`);
  }
});

console.log(`ALL_TESTS_PASSED: ${passed}`);
