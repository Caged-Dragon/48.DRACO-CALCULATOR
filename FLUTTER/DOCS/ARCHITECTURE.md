# Architecture

## Standard Repository Layout (Condition 05)

```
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
```

> `FLUTTER/pubspec.lock` is intentionally generated fresh by `flutter pub get` during local setup so package checksums match the installed Flutter/Dart SDK.

## Isolation & Layout Rules

- **Primary product color (Condition 03):** Ember Orange `#C2410C` (light) / `#F97316` (dark).
- **Theme independence (Condition 02):** Classic / DRACO theme family and Light / Dark / Follow System appearance persist independently via `shared_preferences`.
- **Single header (Condition 12):** `Menu · Calculator Modes · Expand Scientific <space> EN/தமிழ் · Theme/Mode`. No desktop left sidebar rail; Calculator Modes live solely in the Modes popover.
- **Zero platform cross-imports (Condition 14):** `frontends/android/`, `frontends/windows/`, and `frontends/web/` never import each other.
- **Graphing PNG export:** High-resolution snapshot export (2400×1500 offscreen canvas in Web; 3× `RepaintBoundary` PNG capture in Flutter).
- **Scope exclusions (per request):** Account/OAuth/Supabase/cloud sync/multi-login/managed workspaces/DRACO Store/Admin/ACE/Seek/Payment layers are omitted.
