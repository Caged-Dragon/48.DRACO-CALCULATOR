# Changelog

## v4.0.0 (build 4)

- **Repository Structure Alignment (Owner Request):**
  - Renamed root folder `ASSET/` → `ASSETS/`.
  - Renamed official logo to `ASSETS/DRACO_CALCULATOR_OFFICIAL_LOGO.JPG` (sample artwork bundled; ready to swap later) and synced `FLUTTER/ASSETS/DRACO_CALCULATOR_OFFICIAL_LOGO.JPG` + `FLUTTER/pubspec.yaml`.
  - Root structure matches `ASSETS/`, `FLUTTER/`, `WEB/`, `.gitignore`, `README.md`, and `vercel.json`.
  - Bumped release & installer metadata to `4.0.0+4` (`DRACO_CALCULATOR_v4.zip`, `DRACO_CALCULATOR_v4.ps1`, `DRACO_CALCULATOR_4.apk`, `DRACO_CALCULATOR-DESKTOP_4.exe`).

## v3.0.0 (build 3)

- Added high-resolution Graphing PNG snapshot export (2400×1500 offscreen canvas Web / 3× `RepaintBoundary` Flutter).
- Added complete `FLUTTER/android/`, `FLUTTER/windows/`, `FLUTTER/integration_test/app_test.dart`, and `FLUTTER/lib/main.dart`.

## Verification Status (Conditions 01–31)

> Flutter/Dart SDK is not installed in the AI Studio web container. React/Vite web app, 14 backend unit tests, PNG export, and real binary asset bundling are verified here; native `flutter pub get`, `flutter analyze`, `flutter test`, `integration_test`, APK, EXE, and Flutter Web compilation remain **Unverified** until run locally via `DRACO_CALCULATOR_v4.ps1`.

| # | Condition | Status | Notes |
|---|---|---|---|
| 01 | Registered OAuth | Not applicable | Excluded per user request |
| 02 | Classic/DRACO & Light/Dark/System | Passed (web) / Unverified (Flutter run) | Implemented in `draco_theme.dart` & `draco_prefs.dart` |
| 03 | One primary brand color | Passed | Ember Orange `#C2410C` / `#F97316` across all platforms |
| 04 | Exactly six docs | Passed | Only `README.md` + 5 files in `FLUTTER/DOCS/` |
| 05 | Standard repo structure | Passed (source) | `ASSETS/` (`DRACO_CALCULATOR_OFFICIAL_LOGO.JPG`, `APP_ICON.PNG`, `FAVICON.PNG`), `FLUTTER/`, `WEB/`, `.gitignore`, `README.md`, `vercel.json`. `pubspec.lock` generated on local `flutter pub get` |
| 06 | Two versioned release files | Passed | `DRACO_CALCULATOR_v4.zip` & `DRACO_CALCULATOR_v4.ps1` |
| 07 | Run from Downloads PS 5.1+ | Passed (source) / Unverified (Windows run) | Uses `$PSScriptRoot`, strict exit-code checks |
| 08 | Automated release pipeline | Passed (source) / Unverified (local build) | Collects `DRACO_CALCULATOR_4.apk` & `DRACO_CALCULATOR-DESKTOP_4.exe`; manual Git push gate |
| 09 | Separate product accounts | Not applicable | Excluded per user request |
| 10 | Product profile first | Not applicable | Excluded per user request |
| 11 | Central services | Not applicable | Excluded per user request |
| 12 | Floating section layout & tiled logo | Passed (web) / Unverified (Flutter run) | `TiledLogoBackdrop`, frameless home, unified header |
| 13 | Drag expansion & triple-tap focus | Passed (web) / Unverified (Flutter run) | Runtime focus/expand/restore & drag resize |
| 14 | Isolated platforms, shared backend | Passed | Zero cross-imports across `windows/`, `android/`, `web/` |
| 15 | Platform storage | Passed (source) | Local `shared_preferences` only |
| 16 | Gaming profile | Not applicable | Productivity calculator, not a game |
| 17 | Tech choice (Flutter app) | Passed (source) | Single Flutter codebase for Android, Windows, Web |
| 18 | Five logins & delegation | Not applicable | Excluded per user request |
| 19 | Account-aware routes | Not applicable | Local navigation only |
| 20 | Shareable profile | Not applicable | Excluded per user request |
| 21 | DRACO Store publishing | Not applicable | Excluded per user request |
| 22 | Offline-first operation | Passed | 100% offline engine, graph, PNG export, converters, i18n |
| 23 | Recoverable deletion | Passed | History Clear All inline Undo restore |
| 24 | Protect accounts/sessions | Not applicable | Excluded per user request |
| 25 | Notification center | Not applicable | Excluded per user request |
| 26 | Performance optimizations | Passed (source) | Cached `CustomPainter`, minimal rebuilds, reduced motion |
| 27 | Tamil & English everywhere | Passed (web) / Unverified (Flutter shaping run) | Full offline `en`/`ta` dictionary & diagnostics |
| 28 | Failure recovery | Passed | Diagnostic banner, wavy highlight, one-click fixes |
| 29 | Account removal/deletion/export | Not applicable | Excluded per user request |
| 30 | Permission at point of use | Passed (source) | Zero unnecessary runtime permissions |
| 31 | Searchable bilingual settings | Passed (source) | Non-account settings searchable in `en` & `ta` |
