# Development Guide

## Prerequisites (Local Windows Machine)

- Flutter SDK >= 3.24.0 / Dart >= 3.3.0
- Android SDK + JDK 17 (for Android APK builds)
- Visual Studio 2022 Build Tools with **Desktop development with C++** (for Windows EXE builds)

## Automated Build & Release (PowerShell 5.1+)

```powershell
& (Join-Path $env:USERPROFILE 'Downloads\DRACO_CALCULATOR_v4.ps1')
```

## Manual Commands

```bash
cd FLUTTER
flutter pub get        # Generates FLUTTER/pubspec.lock with exact SDK hashes
flutter analyze
flutter test
flutter build apk --release -t lib/main_android.dart
flutter build web --release -t lib/main_web.dart
flutter build windows --release -t lib/main_windows.dart
```

## Installable Artifact Names (Condition 08)

- `D:\INSTALLABLES\DRACO_CALCULATOR\DRACO_CALCULATOR_4.apk`
- `D:\INSTALLABLES\DRACO_CALCULATOR\DRACO_CALCULATOR-DESKTOP_4.exe` (plus matching runner bundle directory)
- `D:\DRACO-PRODUCT\DRACO_CALCULATOR\WEB\` (production Vercel output)

## Native Scaffolding Notes

Complete `android/`, `windows/`, `web/`, `assets/`, and `integration_test/` source directories are included in `DRACO_CALCULATOR_v4.zip`. If Flutter generates missing wrapper files (`gradlew`, `ephemeral/`, etc.) locally, `DRACO_CALCULATOR_v4.ps1` runs `flutter create` safely while preserving `lib/`, `assets/`, `test/`, `integration_test/`, and custom manifests/icons.
