import type { BlueprintFile } from '../blueprintFiles';

export const DOCS_AND_CONFIG_FILES: BlueprintFile[] = [
  {
    path: 'README.md',
    group: 'root',
    language: 'markdown',
    description: 'Maintained doc 1/6 — Overview, capabilities, exact folder structure, and quick start.',
    content: `# Draco Calculator

Multi-platform Flutter calculator suite built under the **CAGED_DRAGON** standard repository structure (Condition 05). Windows, Android, and Web share a single pure Dart calculation backend (\`FLUTTER/lib/backend/\`) while keeping each platform frontend strictly isolated under \`FLUTTER/lib/frontends/\`.

> **Scope note:** Offline-first build created per owner instruction with database, cloud sync, OAuth, and account-management features intentionally excluded.

## Capabilities

- **Frameless Floating Pill Keypad** — Tactile radial-pillow keys with pointer-origin ripple waves, spring-overshoot bounce, smooth 4×5 ↔ 5×7 scientific mode fade, \`inv\` toggle, and \`rad\`/\`deg\` highlights.
- **Expression Error Diagnostics** — Detects unmatched parentheses, duplicate/leading/trailing operators, invalid decimals, unsupported symbols, misspelled functions (e.g. \`sni\` → \`sin\`), and math domain errors (\`÷0\`, \`√(-x)\`, \`log(-x)\`, \`asin(2)\`, \`tan(90°)\`, negative/decimal factorial, overflow) with bilingual reasons, offending-character highlight, and one-click fixes.
- **Interactive Graphing Calculator + PNG Export** — Plots up to 6 color-coded functions with dashed derivative curve \`f'(x)\`, zoom/pan, \`RAD\`/\`DEG\`, auto Y-fit, presets, live equation error diagnostics, and high-resolution PNG snapshot export (2400×1500 Web / 3× \`RepaintBoundary\` Flutter).
- **Compact Unit & Financial Converters** — Temperature (°C, °F, K, °R), Pressure (8 units), Area (10 units), Length, Mass, Data, Time, Volume, Energy (smart scientific notation e.g. \`25 J → kWh = 6.9444e-6\`), Currency (offline rates), BMI, Age, Discount, Loan/EMI, and Percentage.
- **History Drawer** — Searchable local history (capped at 60 entries), live count badge, click-to-recall, copy, delete single item, and Clear All with Undo.
- **Themes & Languages** — Independent **Classic** (free) / **DRACO** theme families × **Light / Dark / Follow System**; complete offline **English (\`en\`)** and **தமிழ் (\`ta\`)** localization.
- **Floating Section Layout** — Fixed tiled Draco emblem backdrop, draggable resize handles, triple-tap maximize/restore, and Escape exit.

## Standard Repository Structure

\`\`\`
DRACO_CALCULATOR/
├── ASSETS/               # DRACO_CALCULATOR_OFFICIAL_LOGO.JPG (sample — replaceable), APP_ICON.PNG, FAVICON.PNG
├── FLUTTER/              # Complete Flutter codebase (android/, windows/, web/, ASSETS/, lib/, test/, integration_test/, DOCS/)
├── WEB/                  # Compiled Flutter Web codebase for Vercel
├── .gitignore
├── README.md             # Maintained doc 1/6
└── vercel.json
\`\`\`

## Quick Start

\`\`\`powershell
# Run locally from Downloads (Windows PowerShell 5.1+)
& (Join-Path $env:USERPROFILE 'Downloads\\DRACO_CALCULATOR_v4.ps1')
\`\`\`

Manual development commands:

\`\`\`bash
cd FLUTTER
flutter pub get
flutter run -d windows -t lib/main_windows.dart
flutter run -d android -t lib/main_android.dart
flutter run -d chrome  -t lib/main_web.dart
\`\`\`
`,
  },
  {
    path: '.gitignore',
    group: 'root',
    language: 'text',
    description: 'Excludes secrets, signing keys, caches, temp files, and installers while retaining WEB/.',
    content: `.env
.env.*
*.keystore
*.jks
key.properties
local.properties
FLUTTER/.dart_tool/
FLUTTER/.flutter-plugins*
FLUTTER/.packages
FLUTTER/build/
FLUTTER/windows/flutter/ephemeral/
*.apk
*.aab
*.exe
*.zip
!WEB/
`,
  },
  {
    path: 'vercel.json',
    group: 'root',
    language: 'json',
    description: 'Vercel SPA routing configuration serving WEB/ and preserving static assets.',
    content: `{
  "buildCommand": "",
  "outputDirectory": "WEB",
  "rewrites": [
    { "source": "/((?!assets/|icons/|manifest\\\\.json|favicon\\\\.).*)", "destination": "/index.html" }
  ]
}
`,
  },
  {
    path: 'FLUTTER/DOCS/ARCHITECTURE.md',
    group: 'docs',
    language: 'markdown',
    description: 'Maintained doc 2/6 — Exact repository structure, dependencies, isolation boundaries, and layout.',
    content: `# Architecture

## Standard Repository Layout (Condition 05)

\`\`\`
DRACO_CALCULATOR/
├── ASSETS/
│   ├── DRACO_CALCULATOR_OFFICIAL_LOGO.JPG
│   ├── APP_ICON.PNG
│   └── FAVICON.PNG
├── FLUTTER/
│   ├── DOCS/                       # 5 docs (+ root README.md = 6 total)
│   ├── android/                    # Gradle, Kotlin MainActivity, launcher mipmaps
│   ├── ASSETS/                     # Bundled DRACO_CALCULATOR_OFFICIAL_LOGO.JPG & APP_ICON.PNG
│   ├── integration_test/           # app_test.dart
│   ├── lib/
│   │   ├── backend/                # Pure Dart engine (7 files)
│   │   ├── shared/                 # Shared UI widgets (10 files)
│   │   ├── frontends/              # Isolated android/, windows/, web/ apps (zero cross-imports)
│   │   ├── main.dart               # Default platform dispatcher
│   │   ├── main_android.dart
│   │   ├── main_windows.dart
│   │   └── main_web.dart
│   ├── test/                       # Unit & widget tests (4 files)
│   ├── web/                        # Editable Flutter web source + icons
│   ├── windows/                    # CMake + Win32 C++ runner + app_icon.ico
│   ├── analysis_options.yaml
│   └── pubspec.yaml                # version: 4.0.0+4
├── WEB/                            # Production Flutter web output for Vercel
├── .gitignore
├── README.md
└── vercel.json
\`\`\`

> \`FLUTTER/pubspec.lock\` is intentionally generated fresh by \`flutter pub get\` during local setup so package checksums match the installed Flutter/Dart SDK.

## Isolation & Layout Rules

- **Primary product color (Condition 03):** Ember Orange \`#C2410C\` (light) / \`#F97316\` (dark).
- **Theme independence (Condition 02):** Classic / DRACO theme family and Light / Dark / Follow System appearance persist independently via \`shared_preferences\`.
- **Single header (Condition 12):** \`Menu · Calculator Modes · Expand Scientific <space> EN/தமிழ் · Theme/Mode\`. No desktop left sidebar rail; Calculator Modes live solely in the Modes popover.
- **Zero platform cross-imports (Condition 14):** \`frontends/android/\`, \`frontends/windows/\`, and \`frontends/web/\` never import each other.
- **Graphing PNG export:** High-resolution snapshot export (2400×1500 offscreen canvas in Web; 3× \`RepaintBoundary\` PNG capture in Flutter).
- **Scope exclusions (per request):** Account/OAuth/Supabase/cloud sync/multi-login/managed workspaces/DRACO Store/Admin/ACE/Seek/Payment layers are omitted.
`,
  },
  {
    path: 'FLUTTER/DOCS/DATABASE.md',
    group: 'docs',
    language: 'markdown',
    description: 'Maintained doc 3/6 — Local-only storage schema and recovery.',
    content: `# Database & Local Storage

**Status:** Cloud database intentionally excluded per user instruction. All state persists locally on-device via \`shared_preferences\`.

## Local Storage Keys

| Key | Purpose | Retention |
|---|---|---|
| \`draco_calculator_history_v1\` | JSON array of evaluated calculations | Capped at 60 items, inline Undo on Clear |
| \`draco_calculator_memory_v1\` | Numeric memory register (\`MC/MR/M+/M-/MS\`) | Persists across restarts |
| \`draco_pref_theme_family_v2\` | Classic vs. DRACO theme family | Device-specific |
| \`draco_pref_appearance_v2\` | Light / Dark / Follow System mode | Device-specific |
| \`draco_pref_language_v2\` | \`en\` / \`ta\` / \`system\` | Device-specific |
| \`draco_pref_reduced_motion_v2\` | Reduced-motion accessibility flag | Device-specific |
| \`draco_pref_text_scale_v2\` | Font scale multiplier (0.85–1.35) | Device-specific |

Temporary section dimensions, active focus mode, and open overlays stay in runtime memory only and reset on reload.
`,
  },
  {
    path: 'FLUTTER/DOCS/AUTHENTICATION.md',
    group: 'docs',
    language: 'markdown',
    description: 'Maintained doc 4/6 — Explicitly excluded per user request.',
    content: `# Authentication

**Status:** Intentionally excluded per user request. No OAuth, sign-in, account tables, client IDs, or secrets are bundled in this build.

Draco Calculator runs completely offline in local mode without requiring any account or network connection.
`,
  },
  {
    path: 'FLUTTER/DOCS/DEVELOPMENT.md',
    group: 'docs',
    language: 'markdown',
    description: 'Maintained doc 5/6 — Setup, tests, builds, lockfile note, and troubleshooting.',
    content: `# Development Guide

## Prerequisites (Local Windows Machine)

- Flutter SDK >= 3.24.0 / Dart >= 3.3.0
- Android SDK + JDK 17 (for Android APK builds)
- Visual Studio 2022 Build Tools with **Desktop development with C++** (for Windows EXE builds)

## Automated Build & Release (PowerShell 5.1+)

\`\`\`powershell
& (Join-Path $env:USERPROFILE 'Downloads\\DRACO_CALCULATOR_v4.ps1')
\`\`\`

## Manual Commands

\`\`\`bash
cd FLUTTER
flutter pub get        # Generates FLUTTER/pubspec.lock with exact SDK hashes
flutter analyze
flutter test
flutter build apk --release -t lib/main_android.dart
flutter build web --release -t lib/main_web.dart
flutter build windows --release -t lib/main_windows.dart
\`\`\`

## Installable Artifact Names (Condition 08)

- \`D:\\INSTALLABLES\\DRACO_CALCULATOR\\DRACO_CALCULATOR_4.apk\`
- \`D:\\INSTALLABLES\\DRACO_CALCULATOR\\DRACO_CALCULATOR-DESKTOP_4.exe\` (plus matching runner bundle directory)
- \`D:\\DRACO-PRODUCT\\DRACO_CALCULATOR\\WEB\\\` (production Vercel output)

## Native Scaffolding Notes

Complete \`android/\`, \`windows/\`, \`web/\`, \`assets/\`, and \`integration_test/\` source directories are included in \`DRACO_CALCULATOR_v4.zip\`. If Flutter generates missing wrapper files (\`gradlew\`, \`ephemeral/\`, etc.) locally, \`DRACO_CALCULATOR_v4.ps1\` runs \`flutter create\` safely while preserving \`lib/\`, \`assets/\`, \`test/\`, \`integration_test/\`, and custom manifests/icons.
`,
  },
  {
    path: 'FLUTTER/DOCS/CHANGELOG.md',
    group: 'docs',
    language: 'markdown',
    description: 'Maintained doc 6/6 — Release history and honest 31-condition verification table.',
    content: `# Changelog

## v4.0.0 (build 4)

- **Repository Structure Alignment (Owner Request):**
  - Renamed root folder \`ASSET/\` → \`ASSETS/\`.
  - Renamed official logo to \`ASSETS/DRACO_CALCULATOR_OFFICIAL_LOGO.JPG\` (sample artwork bundled; ready to swap later) and synced \`FLUTTER/ASSETS/DRACO_CALCULATOR_OFFICIAL_LOGO.JPG\` + \`FLUTTER/pubspec.yaml\`.
  - Root structure matches \`ASSETS/\`, \`FLUTTER/\`, \`WEB/\`, \`.gitignore\`, \`README.md\`, and \`vercel.json\`.
  - Bumped release & installer metadata to \`4.0.0+4\` (\`DRACO_CALCULATOR_v4.zip\`, \`DRACO_CALCULATOR_v4.ps1\`, \`DRACO_CALCULATOR_4.apk\`, \`DRACO_CALCULATOR-DESKTOP_4.exe\`).

## v3.0.0 (build 3)

- Added high-resolution Graphing PNG snapshot export (2400×1500 offscreen canvas Web / 3× \`RepaintBoundary\` Flutter).
- Added complete \`FLUTTER/android/\`, \`FLUTTER/windows/\`, \`FLUTTER/integration_test/app_test.dart\`, and \`FLUTTER/lib/main.dart\`.

## Verification Status (Conditions 01–31)

> Flutter/Dart SDK is not installed in the AI Studio web container. React/Vite web app, 14 backend unit tests, PNG export, and real binary asset bundling are verified here; native \`flutter pub get\`, \`flutter analyze\`, \`flutter test\`, \`integration_test\`, APK, EXE, and Flutter Web compilation remain **Unverified** until run locally via \`DRACO_CALCULATOR_v4.ps1\`.

| # | Condition | Status | Notes |
|---|---|---|---|
| 01 | Registered OAuth | Not applicable | Excluded per user request |
| 02 | Classic/DRACO & Light/Dark/System | Passed (web) / Unverified (Flutter run) | Implemented in \`draco_theme.dart\` & \`draco_prefs.dart\` |
| 03 | One primary brand color | Passed | Ember Orange \`#C2410C\` / \`#F97316\` across all platforms |
| 04 | Exactly six docs | Passed | Only \`README.md\` + 5 files in \`FLUTTER/DOCS/\` |
| 05 | Standard repo structure | Passed (source) | \`ASSETS/\` (\`DRACO_CALCULATOR_OFFICIAL_LOGO.JPG\`, \`APP_ICON.PNG\`, \`FAVICON.PNG\`), \`FLUTTER/\`, \`WEB/\`, \`.gitignore\`, \`README.md\`, \`vercel.json\`. \`pubspec.lock\` generated on local \`flutter pub get\` |
| 06 | Two versioned release files | Passed | \`DRACO_CALCULATOR_v4.zip\` & \`DRACO_CALCULATOR_v4.ps1\` |
| 07 | Run from Downloads PS 5.1+ | Passed (source) / Unverified (Windows run) | Uses \`$PSScriptRoot\`, strict exit-code checks |
| 08 | Automated release pipeline | Passed (source) / Unverified (local build) | Collects \`DRACO_CALCULATOR_4.apk\` & \`DRACO_CALCULATOR-DESKTOP_4.exe\`; manual Git push gate |
| 09 | Separate product accounts | Not applicable | Excluded per user request |
| 10 | Product profile first | Not applicable | Excluded per user request |
| 11 | Central services | Not applicable | Excluded per user request |
| 12 | Floating section layout & tiled logo | Passed (web) / Unverified (Flutter run) | \`TiledLogoBackdrop\`, frameless home, unified header |
| 13 | Drag expansion & triple-tap focus | Passed (web) / Unverified (Flutter run) | Runtime focus/expand/restore & drag resize |
| 14 | Isolated platforms, shared backend | Passed | Zero cross-imports across \`windows/\`, \`android/\`, \`web/\` |
| 15 | Platform storage | Passed (source) | Local \`shared_preferences\` only |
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
| 26 | Performance optimizations | Passed (source) | Cached \`CustomPainter\`, minimal rebuilds, reduced motion |
| 27 | Tamil & English everywhere | Passed (web) / Unverified (Flutter shaping run) | Full offline \`en\`/\`ta\` dictionary & diagnostics |
| 28 | Failure recovery | Passed | Diagnostic banner, wavy highlight, one-click fixes |
| 29 | Account removal/deletion/export | Not applicable | Excluded per user request |
| 30 | Permission at point of use | Passed (source) | Zero unnecessary runtime permissions |
| 31 | Searchable bilingual settings | Passed (source) | Non-account settings searchable in \`en\` & \`ta\` |
`,
  },
  {
    path: 'FLUTTER/pubspec.yaml',
    group: 'root',
    language: 'yaml',
    description: 'Flutter package manifest (version 4.0.0+4, assets, shared_preferences, integration_test).',
    content: `name: draco_calculator
description: Multi-platform Draco Calculator with isolated Android, Windows, and Web frontends sharing a single pure Dart backend.
publish_to: "none"
version: 4.0.0+4

environment:
  sdk: ">=3.3.0 <4.0.0"

dependencies:
  flutter:
    sdk: flutter
  shared_preferences: ^2.3.2

dev_dependencies:
  flutter_test:
    sdk: flutter
  integration_test:
    sdk: flutter
  flutter_lints: ^4.0.0

flutter:
  uses-material-design: true
  assets:
    - ASSETS/DRACO_CALCULATOR_OFFICIAL_LOGO.JPG
    - ASSETS/APP_ICON.PNG
`,
  },
  {
    path: 'FLUTTER/analysis_options.yaml',
    group: 'root',
    language: 'yaml',
    description: 'Strict Flutter lint configuration.',
    content: `include: package:flutter_lints/flutter.yaml

linter:
  rules:
    prefer_const_constructors: true
    prefer_final_locals: true
    avoid_print: true
    use_key_in_widget_constructors: true
`,
  },
  {
    path: 'FLUTTER/windows/CMakeLists.txt',
    group: 'windows',
    language: 'cmake',
    description: 'Root Windows desktop CMake build configuration invoking runner/.',
    content: `cmake_minimum_required(VERSION 3.14)
project(draco_calculator LANGUAGES CXX)

set(BINARY_NAME "draco_calculator")
cmake_policy(SET CMP0063 NEW)

set(CMAKE_INSTALL_RPATH "$ORIGIN/lib")

if(EXISTS "\${CMAKE_CURRENT_SOURCE_DIR}/flutter/CMakeLists.txt")
  set(FLUTTER_MANAGED_DIR "\${CMAKE_CURRENT_SOURCE_DIR}/flutter")
  add_subdirectory("\${FLUTTER_MANAGED_DIR}")
endif()

if(EXISTS "\${CMAKE_CURRENT_SOURCE_DIR}/runner/CMakeLists.txt")
  add_subdirectory("runner")
endif()
`,
  },
  {
    path: 'FLUTTER/android/app/src/main/AndroidManifest.xml',
    group: 'android',
    language: 'xml',
    description: 'Minimal offline Android launcher manifest (no unnecessary permissions).',
    content: `<manifest xmlns:android="http://schemas.android.com/apk/res/android">
  <application
    android:label="Draco Calculator"
    android:name="\${applicationName}"
    android:icon="@mipmap/ic_launcher">
    <activity
      android:name=".MainActivity"
      android:exported="true"
      android:launchMode="singleTop"
      android:theme="@style/LaunchTheme"
      android:configChanges="orientation|keyboardHidden|keyboard|screenSize|smallestScreenSize|locale|layoutDirection|fontScale|screenLayout|density|uiMode"
      android:hardwareAccelerated="true"
      android:windowSoftInputMode="adjustResize">
      <intent-filter>
        <action android:name="android.intent.action.MAIN" />
        <category android:name="android.intent.category.LAUNCHER" />
      </intent-filter>
    </activity>
    <meta-data
      android:name="flutterEmbedding"
      android:value="2" />
  </application>
</manifest>
`,
  },
  {
    path: 'FLUTTER/web/index.html',
    group: 'web',
    language: 'html',
    description: 'Flutter web source entry HTML wired to favicon.png and manifest.json.',
    content: `<!DOCTYPE html>
<html lang="en">
<head>
  <base href="$FLUTTER_BASE_HREF">
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="description" content="Draco Calculator — scientific, graphing, and converter suite." />
  <meta name="theme-color" content="#C2410C" />
  <title>Draco Calculator</title>
  <link rel="icon" type="image/png" href="favicon.png" />
  <link rel="apple-touch-icon" href="icons/Icon-192.png" />
  <link rel="manifest" href="manifest.json" />
</head>
<body>
  <script src="flutter_bootstrap.js" async></script>
</body>
</html>
`,
  },
  {
    path: 'FLUTTER/web/manifest.json',
    group: 'web',
    language: 'json',
    description: 'Flutter web PWA manifest referencing derived brand icons.',
    content: `{
  "name": "Draco Calculator",
  "short_name": "Draco",
  "start_url": ".",
  "display": "standalone",
  "background_color": "#0D1117",
  "theme_color": "#C2410C",
  "description": "Scientific, graphing, and converter calculator suite.",
  "icons": [
    { "src": "icons/Icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "icons/Icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
`,
  },
  {
    path: 'WEB/manifest.json',
    group: 'web',
    language: 'json',
    description: 'Production web output manifest slot (replaced by flutter build web locally).',
    content: `{
  "name": "Draco Calculator",
  "short_name": "Draco",
  "start_url": ".",
  "display": "standalone",
  "background_color": "#0D1117",
  "theme_color": "#C2410C",
  "icons": [
    { "src": "icons/Icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "icons/Icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
`,
  },
];
