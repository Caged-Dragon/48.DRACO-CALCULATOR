# DRACO CALCULATOR

**Publisher: CAGED_DRAGON**

DRACO Calculator is an offline-first Flutter calculator for Android, Windows and the web. The shared Dart backend powers scientific evaluation, graphing, conversions, history and bilingual English/தமிழ் interfaces. No account, profile or cloud database is required.

## Build quickly

Requirements: Flutter 3.50+, Android SDK/JDK 17+ for Android, Visual Studio with Desktop development with C++ for Windows, and Inno Setup 6 to produce a Windows Setup.exe.

From the repository root:

```powershell
Set-Location FLUTTER
flutter pub get
flutter analyze --no-fatal-infos --fatal-warnings
flutter test
flutter build web --release -t lib/main_web.dart
flutter build apk --release -t lib/main_android.dart
flutter build windows --release -t lib/main_windows.dart
```

Or run the release automation from any PowerShell directory:

```powershell
.\BUILD_DRACO_CALCULATOR.ps1
```

The release script builds the website in `WEB/` and publishes only the two installer files directly in `WEB/downloads/`: `DRACO-CALCULATOR.apk` and `DRACO-CALCULATOR-DESKTOP.exe`. Temporary Windows staging files are kept outside the repository and removed after packaging. No duplicate APK, AAB, EXE or portable ZIP is copied into the codebase.

## Android signing

For a publishable APK, place a private keystore and `key.properties` outside the repository under `D:\PRODUCT_KEYS\DRACO-CALCULATOR`. Use `-RequireAndroidSigning` to stop the build unless production signing is configured. Never commit the keystore or passwords. A debug-signed APK is for testing only and is not exposed by the website installer links.

## Website installation popup

The website's **Install app** popup downloads `WEB/downloads/DRACO-CALCULATOR.apk` for Android or `WEB/downloads/DRACO-CALCULATOR-DESKTOP.exe` for Windows. Each option is enabled only when its real installer exists and `WEB/downloads/installers.json` marks it available. Android installation and Windows setup both require the user to open the downloaded file and approve the operating system's installer prompt. Browsers intentionally do not let a website silently launch an EXE or APK after download. The website also supports normal browser/PWA installation where the browser offers it.

## Size

The release script runs `flutter clean` after a successful build (use `-KeepBuildCache` to skip it). `WEB/canvaskit/` is not kept because Flutter loads CanvasKit from Google's CDN, so the website needs internet access to start.

## Project layout

- `FLUTTER/`: complete Flutter source, platform runners, assets, tests and documentation.
- `WEB/`: deployable Flutter web output, installer popup and the two canonical installer filenames under `WEB/downloads/` (only after successful builds).
- `FLUTTER/ASSETS/`: app icon and official logo.
- `BUILD_DRACO_CALCULATOR.ps1`: local multi-platform build automation.
- `vercel.json`: web deployment routing.

## License

All product branding and supplied assets remain the property of their respective owners. Add the appropriate distribution license before public redistribution.
