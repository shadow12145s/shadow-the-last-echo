# Android Export Preparation Report (GDevelop — Phase 02)

**APK Status:** **NOT GENERATED** (Phase 02 is foundation only — no dummy APK created).

## Available Export Paths
1. **GDevelop Cloud Build:** Paid tier required for automated mobile APK/AAB store exports beyond free restrictions (excluded per zero-paid rule).
2. **Free Local Cordova Manual Export (Recommended):** Export HTML5/Cordova package (`index.html`, `scripts/`, `scenes/`, `data/`, `assets/`) and compile in Google Colab using:
   - **OpenJDK 17** *(Colab currently has OpenJDK `21.0.13.1`)*
   - **Android SDK Command-Line Tools** *(not yet installed)*
   - **Apache Cordova CLI** (`cordova platform add android && cordova build android`) *(not yet installed)*
   - **Bundle Three.js locally** (`assets/vendor/three.module.js`) before offline APK export so the game works 100% offline with zero CDN dependency!
