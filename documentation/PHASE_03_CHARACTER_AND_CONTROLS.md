# Phase 03 — Playable Character & Player Control System

Generated: `2026-12-30T08:31:14Z`  
Project: `/content/drive/MyDrive/SHADOW_GDEVELOP` (`version: 0.3.0`)  
Original Unity Project (READ-ONLY, untouched): `/content/drive/MyDrive/SHADOW_THE_LAST_ECHO`

## 1. Protagonist Definition (`scripts/player/shadow_character.js`)
- **Name:** `SHADOW` · **Age:** `22` · **Role:** `Main Protagonist`
- **Asset Status:** `placeholder_procedural_3d` (articulated low-poly humanoid with head/hair, scarf, torso jacket, upper+lower arms, legs, grounded contact shadow disc).
- **Animation States:** `idle`, `walk`, `run`, `interact`, `investigate`.
  - `interact` auto-returns to `idle` after `interactDuration` (`0.65s` default).
  - `investigate` locks locomotion until `exitInvestigation()` is called on modal close.
  - Procedural joint pose targets smoothly blend using exponential damping (`1 - exp(-k * dt)`).

## 2. Camera System (`scripts/player/shadow_camera.js`)
- Frame-rate-independent exponential smooth follow (zero jitter).
- World boundary clamping (`worldBounds` + `minY`/`maxY`).
- Ray-stepped AABB collision pullback against village huts, ancestral house, shrine, noticeboard, marker, and trees.
- Focus mode transitions: `explore` (`5.4m`), `interact` (`4.3m`), `investigate` (`3.2m` over-the-shoulder close-up).

## 3. Controls & Responsive Touch HUD (`index.html`)
- **Touch (Android):** Multi-touch virtual joystick (left thumb, independent `pointerId`), camera look swipe zone (right half, independent `pointerId`), **Run** hold button, context-sensitive **Interact/Inspect/Take** button, responsive `clamp()` + `env(safe-area-inset-*)` layout.
- **Keyboard (Dev Testing):** `WASD` / Arrow keys move, `Shift` Run, `E` / `Space` Interact, `Esc` Close inspection/menu, `L` English/Hindi toggle.
- **Investigation Modal:** Bilingual title, description, and clue note with Close button.

## 4. Unity C# Reference Mapping (Read-Only Reference Only)
| Unity C# Script (`SHADOW_THE_LAST_ECHO`) | GDevelop JS Module |
| :--- | :--- |
| `Player/ShadowPlayerController.cs` + `Input/ShadowPlayerInput.cs` | `scripts/player/player_manager.js` + `index.html` |
| `Camera/ShadowCameraController.cs` | `scripts/player/shadow_camera.js` |
| `Animations/PlayerAnimationController.cs` + `ShadowAnimationController.cs` | `scripts/player/shadow_character.js` |
| `Interactions/ShadowInteractionController.cs` + `InspectableObject.cs` + `InvestigationManager.cs` | `scripts/systems/interaction_manager.js` |

## 5. Known Limitations & Untested Runtime Items
- Three.js r170 is imported from jsDelivr CDN in `scenes/kaalvan_village_3d.js`; local bundling (`assets/vendor/`) is still required before offline APK builds.
- WebGL visual rendering, WebAudio hardware output, and physical Android multi-touch ergonomics have **not** yet been executed on a browser/phone.
- Real Android APK export is deferred (no dummy APK created).
