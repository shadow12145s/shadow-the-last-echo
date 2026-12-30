# SHADOW: THE LAST ECHO — Graphics & Rendering Architecture (v1.0.0)

Generated: `2026-12-30T08:31:20Z`  
Renderer: **Three.js r170 (bundled locally offline under `assets/vendor/`) inside GDevelop/Cordova Android WebView**

| Visual Target | Actual Implementation | Honest Classification |
| :--- | :--- | :--- |
| **PBR Materials** | `MeshStandardMaterial` with procedural tileable `albedo`, `normalMap`, and `roughnessMap` PNGs (`mud`, `plaster`, `thatch`, `wood`, `bark`, `stone`, `forest_floor`, `obsidian`) | **Native Three.js PBR** |
| **Soft Shadows** | `DirectionalLight` + `THREE.PCFSoftShadowMap` scaled by preset (`Low`: off + contact shadow disc, `Medium`: 1024px, `High`: 2048px) | **Native Soft Shadows** |
| **HDRI-Style Environment Lighting** | Procedural sky-gradient equirectangular texture compiled via `THREE.PMREMGenerator` into `scene.environment` per chapter | **Procedural IBL Approximation (no external .hdr file)** |
| **Planar Reflection** | Glossy `MeshPhysicalMaterial` (`clearcoat: 1.0`, `metalness: 0.65`, `roughness: 0.08`) driven by `scene.environment` on rain puddles, mansion floor & Echo pool | **Reflection Approximation (NOT native render-target planar reflection)** |
| **Volumetric Fog / Light Shafts** | `THREE.FogExp2` per chapter + additive translucent `ConeGeometry` god-ray shafts (disabled on `Low`) | **Atmospheric Fog & Light-Shaft Approximation (NOT ray-marched volumetric rendering)** |
| **Particle System** | Pooled `THREE.Points` (`rain`, `fireflies`, `dust`, `embers`, `echo_motes`), count scaled by `Low`/`Medium`/`High` | **Native GPU Points Particles** |
| **Color Grading** | `ACESFilmicToneMapping` + per-chapter CSS filter grading & edge vignette tint | **Real-Time Tone Mapping + CSS Post-Grade** |
