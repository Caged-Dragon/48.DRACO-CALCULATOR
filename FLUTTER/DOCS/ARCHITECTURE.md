# Architecture

## Repository layout

```text
DRACO_CALCULATOR/
├── FLUTTER/                        # Editable Flutter source project
│   ├── ASSETS/                     # App icon and official logo
│   ├── DOCS/
│   ├── android/
│   ├── windows/
│   ├── web/                        # Flutter Web source shell
│   ├── integration_test/
│   ├── lib/
│   │   ├── backend/                # Shared Dart calculation and preference logic
│   │   ├── frontends/              # Isolated Android, Windows, and Web frontends
│   │   └── shared/                 # Shared Flutter UI
│   ├── test/
│   └── pubspec.yaml
├── WEB/                            # Compiled Flutter Web release output (generated)
├── BUILD_DRACO_CALCULATOR.ps1
├── KEY_SETUP.md
├── .gitignore
├── README.md
└── vercel.json
```

`FLUTTER/ASSETS/` holds the product logo and app icon. The build script writes the compiled website to `WEB/` and installers to `WEB/downloads/`.

## Platform isolation

- `lib/backend/` contains the shared calculation engine, diagnostics, localization, models, and preferences.
- `lib/frontends/android/`, `lib/frontends/windows/`, and `lib/frontends/web/` contain platform-specific app shells.
- `lib/shared/` contains reusable UI and layout components.
- Each platform has a dedicated entrypoint: `main_android.dart`, `main_windows.dart`, and `main_web.dart`.

## Build output

`FLUTTER/web/` is editable Flutter Web source. `WEB/` is not source; it must contain the generated output of `flutter build web --release -t lib/main_web.dart`. Run `BUILD_DRACO_CALCULATOR.ps1 -Target Web` (Windows) at the repository root to create/update that output. Only a generated `WEB/` folder should be deployed.

## Runtime scope

The application is offline-first and uses `shared_preferences` for local state. Authentication, cloud sync, OAuth, and remote database services are intentionally out of scope for this build.
