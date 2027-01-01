# Draco Calculator

Multi-platform Flutter calculator suite built under the **CAGED_DRAGON** standard repository structure (Condition 05). Windows, Android, and Web share a single pure Dart calculation backend (`FLUTTER/lib/backend/`) while keeping each platform frontend strictly isolated under `FLUTTER/lib/frontends/`.

> **Scope note:** Offline-first build created per owner instruction with database, cloud sync, OAuth, and account-management features intentionally excluded.

## Capabilities

- **Frameless Floating Pill Keypad** — Tactile radial-pillow keys with pointer-origin ripple waves, spring-overshoot bounce, smooth 4×5 ↔ 5×7 scientific mode fade, `inv` toggle, and `rad`/`deg` highlights.
- **Expression Error Diagnostics** — Detects unmatched parentheses, duplicate/leading/trailing operators, invalid decimals, unsupported symbols, misspelled functions (e.g. `sni` → `sin`), and math domain errors (`÷0`, `√(-x)`, `log(-x)`, `asin(2)`, `tan(90°)`, negative/decimal factorial, overflow) with bilingual reasons, offending-character highlight, and one-click fixes.
- **Interactive Graphing Calculator + PNG Export** — Plots up to 6 color-coded functions with dashed derivative curve `f'(x)`, zoom/pan, `RAD`/`DEG`, auto Y-fit, presets, live equation error diagnostics, and high-resolution PNG snapshot export (2400×1500 Web / 3× `RepaintBoundary` Flutter).
- **Compact Unit & Financial Converters** — Temperature (°C, °F, K, °R), Pressure (8 units), Area (10 units), Length, Mass, Data, Time, Volume, Energy (smart scientific notation e.g. `25 J → kWh = 6.9444e-6`), Currency (offline rates), BMI, Age, Discount, Loan/EMI, and Percentage.
- **History Drawer** — Searchable local history (capped at 60 entries), live count badge, click-to-recall, copy, delete single item, and Clear All with Undo.
- **Themes & Languages** — Independent **Classic** (free) / **DRACO** theme families × **Light / Dark / Follow System**; complete offline **English (`en`)** and **தமிழ் (`ta`)** localization.
- **Floating Section Layout** — Fixed tiled Draco emblem backdrop, draggable resize handles, triple-tap maximize/restore, and Escape exit.

## Standard Repository Structure

```
DRACO_CALCULATOR/
├── ASSETS/               # DRACO_CALCULATOR_OFFICIAL_LOGO.JPG (sample — replaceable), APP_ICON.PNG, FAVICON.PNG
├── FLUTTER/              # Complete Flutter codebase (android/, windows/, web/, ASSETS/, lib/, test/, integration_test/, DOCS/)
├── WEB/                  # Compiled Flutter Web codebase for Vercel
├── .gitignore
├── README.md             # Maintained doc 1/6
└── vercel.json
```

## Quick Start

```powershell
# Run locally from Downloads (Windows PowerShell 5.1+)
& (Join-Path $env:USERPROFILE 'Downloads\DRACO_CALCULATOR_v4.ps1')
```

Manual development commands:

```bash
cd FLUTTER
flutter pub get
flutter run -d windows -t lib/main_windows.dart
flutter run -d android -t lib/main_android.dart
flutter run -d chrome  -t lib/main_web.dart
```
