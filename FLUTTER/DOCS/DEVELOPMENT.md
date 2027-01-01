# Development Guide

## Prerequisites

- Flutter SDK 3.24 or newer (Dart 3.3 or newer).
- Android builds: Android SDK + JDK 17.
- Windows desktop builds: Visual Studio 2022 with the **Desktop development with C++** workload.

## Initial setup

From the repository root, sync the canonical artwork into the Flutter package:

```powershell
Copy-Item .\ASSETS\DRACO_CALCULATOR_OFFICIAL_LOGO.JPG .\FLUTTER\ASSETS\DRACO_CALCULATOR_OFFICIAL_LOGO.JPG -Force
Copy-Item .\ASSETS\APP_ICON.PNG .\FLUTTER\ASSETS\APP_ICON.PNG -Force
```

Then run from `FLUTTER/`:

```bash
flutter pub get
flutter analyze
flutter test
```

Commit the generated `pubspec.lock` for reproducible dependency resolution.

## Run platform entrypoints

```bash
flutter run -d chrome -t lib/main_web.dart
flutter run -d android -t lib/main_android.dart
flutter run -d windows -t lib/main_windows.dart
```

## Web release build

On the Windows development machine, run `BUILD_DRACO_CALCULATOR.ps1` from the repository root. It synchronizes the canonical root-level logo/icon assets, runs `flutter pub get`, `flutter analyze`, and `flutter test`, builds with `lib/main_web.dart`, and copies the release files to `D:\DRACO-PRODUCT\48.DRACO-CALCULATOR\WEB`.

Run `.\BUILD_DRACO_CALCULATOR.ps1 -Target Web|Android|Windows|All`. Android release signing reads `D:\PRODUCT_KEYS\DRACO-CALCULATOR\key.properties`; installers are written to `WEB/downloads/`.

Manual equivalent (from `FLUTTER/`):

```bash
flutter pub get
flutter analyze
flutter test
flutter build web --release -t lib/main_web.dart
```

Then copy the contents of `FLUTTER/build/web/` to the repository's `WEB/` folder.

## Native release builds

```bash
flutter build apk --release -t lib/main_android.dart
flutter build windows --release -t lib/main_windows.dart
```

Flutter generates machine-specific files such as `android/local.properties` and platform ephemeral build configuration. Keep those local files out of source control. Gradle wrapper scripts and `gradle/wrapper/gradle-wrapper.jar`, when generated, are project build-tool files and should be committed.
