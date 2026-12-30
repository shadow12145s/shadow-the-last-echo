# Unity C# (72 Scripts) → GDevelop JS Architecture Mapping

Generated: `2026-12-30T08:31:09Z`  
Original Unity Project (READ-ONLY, untouched): `/content/drive/MyDrive/SHADOW_THE_LAST_ECHO`

| Original Unity Domain (Scripts) | GDevelop / JS Target Module | Phase 02 Status |
| :--- | :--- | :--- |
| `Core` (1) | `scripts/core/event_bus.js`, `scripts/core/i18n.js`, `scripts/core/game_manager.js`, `scripts/core/scene_manager.js` | **Implemented & tested (Node)** |
| `Input` (1) + `Player` (2) + `Camera` (1) | `scripts/player/player_manager.js` + `scenes/kaalvan_village_3d.js` | **Implemented & movement/collision tested** |
| `Dialogue` (4) + `Characters` (2) | `scripts/systems/dialogue_manager.js` | **Core engine implemented & tested** |
| `Missions` (6) + `Story` (1) | `scripts/systems/mission_manager.js` (loads 5 chapters / 25 missions JSON) | **Implemented & tested** |
| `Inventory` (6) + `Interactions` (7) | `scripts/systems/inventory_manager.js` (loads 9 items JSON) | **Core implemented & tested** |
| `SaveSystem` (9) | `scripts/save/save_manager.js` (checksum envelope, `.bak`, version check) | **Implemented & tested** |
| `Audio` (8) | `scripts/audio/audio_manager.js` (WebAudio procedural wind/chime + 5 volumes) | **Foundation implemented & unit tested** |
| `UI` (9) | `scripts/ui/ui_manager.js` + `index.html` (mobile touch HUD, EN/HI) | **Foundation implemented** |
| `Puzzles` (8) + `Animations` (7) | Planned Phase 03/04 (`SHADOW_STORY_PUZZLES.json` already copied into `data/`) | **Data copied; runtime queued** |
