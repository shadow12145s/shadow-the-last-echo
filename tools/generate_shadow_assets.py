import os
import wave
import math
import json
import hashlib
import urllib.request
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.environ.get('SHADOW_ROOT', os.getcwd())
assert os.path.isdir(ROOT), f'Missing SHADOW_GDEVELOP: {ROOT}'

for sub in ('assets/vendor', 'assets/textures', 'assets/audio', 'assets/ui', 'documentation'):
    os.makedirs(os.path.join(ROOT, sub), exist_ok=True)

def sha12(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()[:12]

inventory = []

# ============================================================
# 1. OFFLINE THREE.JS r170 VENDOR BUNDLE (MIT License)
# ============================================================
def fetch_url(url, out_path):
    req = urllib.request.Request(url, headers={'User-Agent': 'SHADOW-Asset-Bundler/1.0'})
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = resp.read()
    with open(out_path, 'wb') as f:
        f.write(data)
    return len(data)

three_urls = [
    ('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js', 'assets/vendor/three.module.js', 'Three.js r170 ES Module (MIT)'),
    ('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.core.js', 'assets/vendor/three.core.js', 'Three.js r170 Core Module (MIT)'),
    ('https://cdn.jsdelivr.net/npm/three@0.170.0/LICENSE', 'assets/vendor/THREE_LICENSE_MIT.txt', 'Three.js MIT License'),
]
for url, rel, note in three_urls:
    out_p = os.path.join(ROOT, rel)
    try:
        sz = fetch_url(url, out_p)
        inventory.append((rel, sz, sha12(out_p), 'MIT License (three.js)', note))
        print(f'VENDOR_OK: {rel} ({sz} bytes)')
    except Exception as e:
        print(f'VENDOR_WARN: {rel} -> {e}')

# Verify if three.module.js references ./three.core.js and check it exists
tm_path = os.path.join(ROOT, 'assets/vendor/three.module.js')
if os.path.isfile(tm_path):
    tm_txt = open(tm_path, 'r', encoding='utf-8', errors='ignore').read(4096)
    print('THREE_IMPORTS_CORE:', 'three.core.js' in tm_txt)

# ============================================================
# 2. ORIGINAL PROCEDURAL PBR TEXTURES (Albedo + Normal + Roughness)
# ============================================================
rng = np.random.default_rng(20261230)

def tileable_fbm(size=256, octaves=4, base_freq=4, seed_offset=0):
    local_rng = np.random.default_rng(1337 + seed_offset)
    acc = np.zeros((size, size), dtype=np.float32)
    amp = 0.5
    norm = 0.0
    for o in range(octaves):
        freq = base_freq * (2 ** o)
        grid = local_rng.random((freq, freq), dtype=np.float32)
        # Tileable bilinear upscale via PIL
        img = Image.fromarray((grid * 255).astype(np.uint8), mode='L')
        img_up = img.resize((size, size), Image.BICUBIC)
        acc += (np.asarray(img_up, dtype=np.float32) / 255.0) * amp
        norm += amp
        amp *= 0.5
    out = acc / max(norm, 1e-6)
    return (out - out.min()) / max(out.max() - out.min(), 1e-6)

def height_to_normal(h, strength=3.0):
    dx = np.roll(h, -1, axis=1) - np.roll(h, 1, axis=1)
    dy = np.roll(h, -1, axis=0) - np.roll(h, 1, axis=0)
    nx = -dx * strength
    ny = -dy * strength
    nz = np.ones_like(h)
    length = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-6
    rgb = np.stack([(nx / length) * 0.5 + 0.5, (ny / length) * 0.5 + 0.5, (nz / length) * 0.5 + 0.5], axis=-1)
    return Image.fromarray(np.clip(rgb * 255, 0, 255).astype(np.uint8), mode='RGB')

def save_img(img, rel, desc):
    p = os.path.join(ROOT, rel)
    img.save(p, optimize=True)
    inventory.append((rel, os.path.getsize(p), sha12(p), 'Original Procedural (CC0)', desc))

def make_pbr(name, c_dark, c_light, octaves=4, base_freq=4, seed=1, strength=3.5, rough_lo=0.65, rough_hi=0.96, stripe_axis=None, block_grid=False, size=256):
    h = tileable_fbm(size, octaves=octaves, base_freq=base_freq, seed_offset=seed)
    if stripe_axis == 'x':
        wave_pat = 0.5 + 0.5 * np.sin(np.linspace(0, 2 * math.pi * 14, size, endpoint=False))[None, :]
        h = np.clip(h * 0.65 + wave_pat * 0.35, 0, 1)
    elif stripe_axis == 'y':
        wave_pat = 0.5 + 0.5 * np.sin(np.linspace(0, 2 * math.pi * 16, size, endpoint=False))[:, None]
        h = np.clip(h * 0.65 + wave_pat * 0.35, 0, 1)
    if block_grid:
        yy, xx = np.mgrid[0:size, 0:size]
        row = yy // 64
        offset = (row % 2) * 32
        mortar = ((yy % 64) < 3) | (((xx + offset) % 64) < 3)
        h = np.where(mortar, h * 0.25, np.clip(h * 0.8 + 0.2, 0, 1))
    d = np.array(c_dark, dtype=np.float32)
    l = np.array(c_light, dtype=np.float32)
    albedo_arr = d[None, None, :] * (1 - h[:, :, None]) + l[None, None, :] * h[:, :, None]
    save_img(Image.fromarray(np.clip(albedo_arr, 0, 255).astype(np.uint8), mode='RGB'), f'assets/textures/{name}_albedo.png', f'PBR albedo for {name}')
    save_img(height_to_normal(h, strength=strength), f'assets/textures/{name}_normal.png', f'PBR normal map for {name}')
    rough = rough_lo + (1 - h) * (rough_hi - rough_lo)
    save_img(Image.fromarray(np.clip(rough * 255, 0, 255).astype(np.uint8), mode='L'), f'assets/textures/{name}_roughness.png', f'PBR roughness map for {name}')

make_pbr('mud', (44, 35, 27), (96, 76, 56), seed=10, strength=3.8, rough_lo=0.72, rough_hi=0.98)
make_pbr('plaster', (92, 72, 58), (156, 128, 102), seed=20, strength=2.6, rough_lo=0.78, rough_hi=0.96)
make_pbr('thatch', (62, 42, 26), (126, 86, 48), seed=30, strength=4.5, stripe_axis='x', rough_lo=0.84, rough_hi=0.99)
make_pbr('wood', (48, 31, 20), (108, 72, 46), seed=40, strength=3.2, stripe_axis='y', rough_lo=0.45, rough_hi=0.82)
make_pbr('bark', (36, 28, 22), (78, 60, 44), seed=50, strength=5.0, stripe_axis='x', rough_lo=0.85, rough_hi=0.99)
make_pbr('stone', (68, 62, 54), (138, 122, 98), seed=60, strength=4.2, block_grid=True, rough_lo=0.58, rough_hi=0.92)
make_pbr('forest_floor', (22, 34, 24), (58, 74, 46), seed=70, strength=3.5, rough_lo=0.80, rough_hi=0.98)
make_pbr('obsidian', (18, 22, 34), (58, 66, 92), seed=80, strength=2.8, block_grid=True, rough_lo=0.18, rough_hi=0.52)

# Soft radial contact shadow PNG
sz = 128
yy, xx = np.mgrid[0:sz, 0:sz]
rr = np.sqrt(((xx - sz / 2) / (sz / 2)) ** 2 + ((yy - sz / 2) / (sz / 2)) ** 2)
alpha = np.clip((1 - rr) ** 2.2, 0, 1) * 165
cs = np.zeros((sz, sz, 4), dtype=np.uint8)
cs[:, :, 3] = alpha.astype(np.uint8)
save_img(Image.fromarray(cs, mode='RGBA'), 'assets/textures/contact_shadow.png', 'Soft radial contact shadow disc')

# ============================================================
# 3. ORIGINAL APP ICON (512x512) & SPLASH SCREEN (1280x720)
# ============================================================
def make_icon(size=512):
    yy, xx = np.mgrid[0:size, 0:size]
    cx, cy = size / 2, size / 2
    r = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) / (size * 0.72)
    bg = np.zeros((size, size, 3), dtype=np.float32)
    bg[:, :, 0] = 10 + (1 - np.clip(r, 0, 1)) * 28
    bg[:, :, 1] = 14 + (1 - np.clip(r, 0, 1)) * 34
    bg[:, :, 2] = 28 + (1 - np.clip(r, 0, 1)) * 56
    img = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8), mode='RGB')
    draw = ImageDraw.Draw(img)
    # Concentric echo rings
    for rad, col, w in [(205, (244, 211, 140), 7), (168, (186, 138, 66), 4), (132, (112, 168, 200), 3)]:
        draw.ellipse([cx - rad, cy - rad, cx + rad, cy + rad], outline=col, width=w)
    # Stylized temple arch / silhouette
    draw.polygon([(cx, 92), (cx + 76, 202), (cx - 76, 202)], fill=(235, 194, 114))
    draw.rectangle([cx - 60, 202, cx + 60, 384], fill=(22, 28, 44), outline=(244, 211, 140), width=5)
    # Hooded protagonist silhouette inside glowing doorway
    draw.pieslice([cx - 32, 224, cx + 32, 294], 180, 360, fill=(244, 211, 140))
    draw.polygon([(cx, 240), (cx + 38, 380), (cx - 38, 380)], fill=(12, 16, 28))
    draw.ellipse([cx - 16, 244, cx + 16, 276], fill=(235, 210, 168))
    # Crescent moon accent
    draw.ellipse([cx + 96, 86, cx + 152, 142], fill=(244, 211, 140))
    draw.ellipse([cx + 112, 78, cx + 166, 132], fill=(22, 30, 52))
    save_img(img, 'assets/ui/icon_512.png', 'Original Android launcher icon 512x512')

make_icon(512)

def make_splash(w=1280, h=720):
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.sqrt(((xx - w / 2) / (w * 0.55)) ** 2 + ((yy - h * 0.45) / (h * 0.6)) ** 2)
    arr = np.zeros((h, w, 3), dtype=np.float32)
    arr[:, :, 0] = 8 + (1 - np.clip(d, 0, 1)) * 34
    arr[:, :, 1] = 12 + (1 - np.clip(d, 0, 1)) * 40
    arr[:, :, 2] = 24 + (1 - np.clip(d, 0, 1)) * 66
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), mode='RGB')
    draw = ImageDraw.Draw(img)
    cx, cy = w // 2, h // 2 - 20
    for rad, col in [(220, (80, 96, 128)), (160, (140, 120, 82)), (110, (244, 211, 140))]:
        draw.ellipse([cx - rad, cy - rad, cx + rad, cy + rad], outline=col, width=2)
    img = img.filter(ImageFilter.GaussianBlur(radius=0.5))
    save_img(img, 'assets/ui/splash_1280x720.png', 'Original splash backdrop 1280x720')

make_splash()

# ============================================================
# 4. ORIGINAL PROCEDURAL AUDIO LIBRARY (16-bit Mono 22050Hz WAV)
# ============================================================
SR = 22050

def write_wav(rel, samples, desc):
    p = os.path.join(ROOT, rel)
    pcm = np.clip(samples, -1.0, 1.0)
    data = (pcm * 32767.0).astype('<i2')
    with wave.open(p, 'wb') as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(data.tobytes())
    inventory.append((rel, os.path.getsize(p), sha12(p), 'Original Procedural (CC0)', desc))

def lowpass_smooth(x, alpha=0.08):
    # Fast vectorized smoothing using convolution kernel
    k = max(3, int(1.0 / alpha))
    kernel = np.hanning(k)
    kernel /= kernel.sum()
    return np.convolve(x, kernel, mode='same')

def fade_edges(x, ms=120):
    n = min(len(x) // 4, int(SR * ms / 1000))
    if n > 0:
        w = np.linspace(0, 1, n)
        x = x.copy()
        x[:n] *= w
        x[-n:] *= w[::-1]
    return x

def make_ambience(name, dur, base_hz, overtone_hz, wind_alpha, wind_amp, pulse_hz, desc):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    noise = np.random.default_rng(hash(name) & 0xFFFF).normal(0, 1, len(t))
    wind = lowpass_smooth(noise, wind_alpha) * wind_amp
    mod = 0.72 + 0.28 * np.sin(2 * math.pi * pulse_hz * t)
    drone = 0.16 * np.sin(2 * math.pi * base_hz * t) + 0.08 * np.sin(2 * math.pi * overtone_hz * t)
    sig = fade_edges((wind * mod + drone * mod) * 0.78, ms=350)
    write_wav(f'assets/audio/{name}.wav', sig, desc)

make_ambience('amb_kaalvan', 5.0, 55.0, 110.2, 0.045, 0.45, 0.20, 'Kaalvan Village night wind & distant drone loop')
make_ambience('amb_forest', 5.0, 48.0, 72.5, 0.06, 0.52, 0.28, 'Whispering Forest rustling breeze loop')
make_ambience('amb_mansion', 5.0, 41.2, 82.6, 0.025, 0.36, 0.14, 'Forgotten Mansion indoor hollow ambience loop')
make_ambience('amb_temple', 5.0, 65.4, 98.1, 0.03, 0.30, 0.12, 'Ancient Temple resonant stone drone loop')
make_ambience('amb_echo', 5.0, 82.4, 164.9, 0.035, 0.25, 0.32, 'Echo Chamber ethereal harmonic shimmer loop')

# Haunting mystery BGM loop (D minor pentatonic slow motif)
dur_bgm = 8.0
t = np.linspace(0, dur_bgm, int(SR * dur_bgm), endpoint=False)
notes = [(0.0, 146.83), (2.0, 174.61), (4.0, 164.81), (6.0, 130.81)]
bgm = np.zeros_like(t)
for st, hz in notes:
    dt = np.maximum(0, t - st)
    env = np.where((t >= st) & (t < st + 2.5), np.exp(-dt * 1.15) * (1 - np.exp(-dt * 18)), 0.0)
    bgm += env * (0.20 * np.sin(2 * math.pi * hz * dt) + 0.07 * np.sin(2 * math.pi * hz * 2 * dt))
bgm += 0.07 * np.sin(2 * math.pi * 73.42 * t)
write_wav('assets/audio/bgm_mystery.wav', fade_edges(bgm, ms=400), 'Original D-minor mystery background music loop')

# Footsteps (dirt / wood / stone)
for surf, alpha, pitch in [('dirt', 0.14, 120), ('wood', 0.22, 195), ('stone', 0.32, 340)]:
    tf = np.linspace(0, 0.22, int(SR * 0.22), endpoint=False)
    n = np.random.default_rng(pitch).normal(0, 1, len(tf))
    thump = np.sin(2 * math.pi * pitch * tf * np.exp(-tf * 14)) * np.exp(-tf * 26)
    scuff = lowpass_smooth(n, alpha) * np.exp(-tf * 22) * 0.85
    write_wav(f'assets/audio/sfx_footstep_{surf}.wav', fade_edges((thump * 0.45 + scuff * 0.45), ms=15), f'Footstep SFX ({surf})')

# Bell chime
tb = np.linspace(0, 2.8, int(SR * 2.8), endpoint=False)
bell = (
    0.42 * np.sin(2 * math.pi * 220 * tb) * np.exp(-tb * 1.1) +
    0.26 * np.sin(2 * math.pi * 440.8 * tb) * np.exp(-tb * 1.6) +
    0.18 * np.sin(2 * math.pi * 659.2 * tb) * np.exp(-tb * 2.2) +
    0.10 * np.sin(2 * math.pi * 880 * tb) * np.exp(-tb * 3.0)
)
write_wav('assets/audio/sfx_bell.wav', fade_edges(bell, ms=40), 'Deep bronze midnight/temple bell SFX')

# Door creak / latch
td = np.linspace(0, 0.85, int(SR * 0.85), endpoint=False)
creak_f = 165 + 75 * np.sin(2 * math.pi * 2.4 * td)
door = (0.35 * np.sin(2 * math.pi * np.cumsum(creak_f) / SR) + 0.15 * np.random.default_rng(9).normal(0, 1, len(td)) * np.exp(-td * 12)) * np.exp(-td * 2.1)
write_wav('assets/audio/sfx_door.wav', fade_edges(door, ms=30), 'Heavy wooden door unlock/creak SFX')

# Pickup discovery chime
tp = np.linspace(0, 0.9, int(SR * 0.9), endpoint=False)
pick = (
    0.32 * np.sin(2 * math.pi * 523.25 * tp) * np.exp(-tp * 3.5) +
    0.26 * np.sin(2 * math.pi * 659.25 * np.maximum(0, tp - 0.08)) * np.where(tp >= 0.08, np.exp(-(tp - 0.08) * 3.2), 0) +
    0.22 * np.sin(2 * math.pi * 783.99 * np.maximum(0, tp - 0.16)) * np.where(tp >= 0.16, np.exp(-(tp - 0.16) * 2.8), 0)
)
write_wav('assets/audio/sfx_pickup.wav', fade_edges(pick, ms=20), 'Evidence/item discovery chime SFX')

# Puzzle solved chord
tz = np.linspace(0, 1.5, int(SR * 1.5), endpoint=False)
puz = (
    0.26 * np.sin(2 * math.pi * 293.66 * tz) +
    0.22 * np.sin(2 * math.pi * 440.0 * tz) +
    0.20 * np.sin(2 * math.pi * 587.33 * tz) +
    0.16 * np.sin(2 * math.pi * 739.99 * tz)
) * np.exp(-tz * 1.8) * (1 - np.exp(-tz * 25))
write_wav('assets/audio/sfx_puzzle_solve.wav', fade_edges(puz, ms=30), 'Puzzle solved harmonic chord SFX')

# UI click
tu = np.linspace(0, 0.09, int(SR * 0.09), endpoint=False)
uic = 0.35 * np.sin(2 * math.pi * 640 * tu) * np.exp(-tu * 48)
write_wav('assets/audio/sfx_ui_click.wav', fade_edges(uic, ms=8), 'Tactile UI click SFX')

# Tape recording hiss + voice-like echo cadence
tr = np.linspace(0, 1.8, int(SR * 1.8), endpoint=False)
hiss = lowpass_smooth(np.random.default_rng(77).normal(0, 1, len(tr)), 0.35) * 0.14
pulse = (0.5 + 0.5 * np.sin(2 * math.pi * 2.2 * tr)) * np.sin(2 * math.pi * 190 * tr) * 0.16
write_wav('assets/audio/sfx_recording_static.wav', fade_edges(hiss + pulse, ms=80), 'Tape recording atmospheric static SFX')

# Write ASSET_AND_LICENSE_INVENTORY.md
total_bytes = sum(x[1] for x in inventory)
lines = [
    '# SHADOW: THE LAST ECHO — Asset & License Inventory',
    '',
    f'Total Generated / Bundled Assets: **{len(inventory)}** (`{total_bytes:,}` bytes / `{total_bytes/1024/1024:.2f}` MiB)',
    '',
    '| Path | Bytes | SHA-256 (prefix) | License | Description |',
    '| :--- | ---: | :--- | :--- | :--- |',
]
for rel, sz, h, lic, desc in sorted(inventory):
    lines.append(f'| `{rel}` | {sz:,} | `{h}` | {lic} | {desc} |')
lines.append('')
lines.append('> **Note:** All PBR textures, app icon, splash artwork, ambient loops, BGM, and SFX are 100% original procedural assets owned by the project (no copyrighted third-party media). Three.js r170 is bundled locally under the MIT License.')
inv_path = os.path.join(ROOT, 'documentation/ASSET_AND_LICENSE_INVENTORY.md')
with open(inv_path, 'w', encoding='utf-8') as f:
    f.write('\n'.join(lines) + '\n')

print(f'ASSETS_COMPLETE: count={len(inventory)} bytes={total_bytes}')
