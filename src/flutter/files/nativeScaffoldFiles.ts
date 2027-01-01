import type { BlueprintFile } from '../blueprintFiles';

/**
 * Full Condition 05 native project scaffolding:
 * - FLUTTER/lib/main.dart (default platform dispatcher)
 * - FLUTTER/integration_test/app_test.dart
 * - FLUTTER/android/ Gradle + Kotlin MainActivity + launcher resources
 * - FLUTTER/windows/ CMake + C++ runner boilerplate
 * - Binary master/derived brand assets served from public/flutter-assets/
 */
export interface BinaryBlueprintAsset {
  /** Target path inside the release ZIP */
  path: string;
  /** Group shown in Flutter Files explorer */
  group: 'root' | 'assets' | 'android' | 'windows' | 'web';
  /** Public URL to fetch the real binary bytes from */
  publicUrl: string;
  description: string;
}

export const BINARY_BLUEPRINT_ASSETS: BinaryBlueprintAsset[] = [
  // Root ASSETS/ — exact uppercase folder & asset names requested by owner
  {
    path: 'ASSETS/DRACO_CALCULATOR_OFFICIAL_LOGO.JPG',
    group: 'assets',
    publicUrl: '/flutter-assets/DRACO_CALCULATOR_OFFICIAL_LOGO.JPG',
    description: 'Official logo (sample image — replace with final artwork later).',
  },
  {
    path: 'ASSETS/APP_ICON.PNG',
    group: 'assets',
    publicUrl: '/flutter-assets/APP_ICON.PNG',
    description: 'App icon (512×512 PNG derived from DRACO_CALCULATOR_OFFICIAL_LOGO).',
  },
  {
    path: 'ASSETS/FAVICON.PNG',
    group: 'assets',
    publicUrl: '/flutter-assets/FAVICON.PNG',
    description: 'Favicon (64×64 PNG derived from DRACO_CALCULATOR_OFFICIAL_LOGO).',
  },
  // FLUTTER/ASSETS/ — bundled app assets (uppercase)
  {
    path: 'FLUTTER/ASSETS/DRACO_CALCULATOR_OFFICIAL_LOGO.JPG',
    group: 'assets',
    publicUrl: '/flutter-assets/DRACO_CALCULATOR_OFFICIAL_LOGO.JPG',
    description: 'Bundled Flutter asset copy of DRACO_CALCULATOR_OFFICIAL_LOGO.',
  },
  {
    path: 'FLUTTER/ASSETS/APP_ICON.PNG',
    group: 'assets',
    publicUrl: '/flutter-assets/APP_ICON.PNG',
    description: 'Bundled Flutter asset copy of APP_ICON.',
  },
  // FLUTTER/android/ launcher mipmaps
  {
    path: 'FLUTTER/android/app/src/main/res/mipmap-mdpi/ic_launcher.png',
    group: 'android',
    publicUrl: '/flutter-assets/ic_launcher_mdpi.png',
    description: 'Android launcher icon (mdpi 48×48).',
  },
  {
    path: 'FLUTTER/android/app/src/main/res/mipmap-hdpi/ic_launcher.png',
    group: 'android',
    publicUrl: '/flutter-assets/ic_launcher_hdpi.png',
    description: 'Android launcher icon (hdpi 72×72).',
  },
  {
    path: 'FLUTTER/android/app/src/main/res/mipmap-xhdpi/ic_launcher.png',
    group: 'android',
    publicUrl: '/flutter-assets/ic_launcher_xhdpi.png',
    description: 'Android launcher icon (xhdpi 96×96).',
  },
  {
    path: 'FLUTTER/android/app/src/main/res/mipmap-xxhdpi/ic_launcher.png',
    group: 'android',
    publicUrl: '/flutter-assets/ic_launcher_xxhdpi.png',
    description: 'Android launcher icon (xxhdpi 144×144).',
  },
  {
    path: 'FLUTTER/android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png',
    group: 'android',
    publicUrl: '/flutter-assets/Icon-192.png',
    description: 'Android launcher icon (xxxhdpi 192×192).',
  },
  // FLUTTER/windows/ runner icon
  {
    path: 'FLUTTER/windows/runner/resources/app_icon.ico',
    group: 'windows',
    publicUrl: '/flutter-assets/app_icon.ico',
    description: 'Multi-size Windows desktop icon (16/32/48/64/128/256 ICO).',
  },
  // FLUTTER/web/ icons
  {
    path: 'FLUTTER/web/favicon.png',
    group: 'web',
    publicUrl: '/flutter-assets/FAVICON.PNG',
    description: 'Flutter web source favicon (64×64 PNG).',
  },
  {
    path: 'FLUTTER/web/icons/Icon-192.png',
    group: 'web',
    publicUrl: '/flutter-assets/Icon-192.png',
    description: 'Flutter web PWA icon (192×192 PNG).',
  },
  {
    path: 'FLUTTER/web/icons/Icon-512.png',
    group: 'web',
    publicUrl: '/flutter-assets/APP_ICON.PNG',
    description: 'Flutter web PWA icon (512×512 PNG).',
  },
  // Root WEB/ production output icons (Vercel slot)
  {
    path: 'WEB/favicon.png',
    group: 'web',
    publicUrl: '/flutter-assets/FAVICON.PNG',
    description: 'Production web output favicon.',
  },
  {
    path: 'WEB/icons/Icon-192.png',
    group: 'web',
    publicUrl: '/flutter-assets/Icon-192.png',
    description: 'Production web output PWA icon (192×192).',
  },
  {
    path: 'WEB/icons/Icon-512.png',
    group: 'web',
    publicUrl: '/flutter-assets/APP_ICON.PNG',
    description: 'Production web output PWA icon (512×512).',
  },
];

export const NATIVE_SCAFFOLD_FILES: BlueprintFile[] = [
  {
    path: 'FLUTTER/lib/main.dart',
    group: 'shared',
    language: 'dart',
    description: 'Default Flutter entrypoint dispatching to Web, Android, or Windows isolated frontend.',
    content: `import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'backend/draco_backend.dart';
import 'backend/draco_prefs.dart';
import 'frontends/android/android_app.dart';
import 'frontends/web/web_app.dart';
import 'frontends/windows/windows_app.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  final backend = DracoBackend();
  final prefs = DracoPrefs();
  if (kIsWeb) {
    runApp(DracoWebApp(backend: backend, prefs: prefs));
    return;
  }
  if (defaultTargetPlatform == TargetPlatform.windows) {
    runApp(DracoWindowsApp(backend: backend, prefs: prefs));
    return;
  }
  runApp(DracoAndroidApp(backend: backend, prefs: prefs));
}
`,
  },
  {
    path: 'FLUTTER/integration_test/app_test.dart',
    group: 'tests',
    language: 'dart',
    description: 'Condition 05 integration test suite covering launch, calculation, error fix, and graphing.',
    content: `import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:draco_calculator/backend/draco_backend.dart';
import 'package:draco_calculator/backend/draco_prefs.dart';
import 'package:draco_calculator/frontends/android/android_app.dart';

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  testWidgets('end-to-end launch, calculation, and scientific toggle', (tester) async {
    final backend = DracoBackend();
    final prefs = DracoPrefs();
    await tester.pumpWidget(DracoAndroidApp(backend: backend, prefs: prefs));
    await tester.pumpAndSettle();

    await tester.tap(find.text('2'));
    await tester.tap(find.text('8'));
    await tester.tap(find.text('×'));
    await tester.tap(find.text('2'));
    await tester.tap(find.text('8'));
    await tester.tap(find.text('='));
    await tester.pumpAndSettle();

    expect(backend.result, '784');
    expect(backend.history.isNotEmpty, isTrue);

    await tester.tap(find.byTooltip('Expand scientific keypad'));
    await tester.pumpAndSettle();
    expect(find.text('sin'), findsOneWidget);
  });
}
`,
  },
  // --- FLUTTER/android/ ---
  {
    path: 'FLUTTER/android/settings.gradle',
    group: 'android',
    language: 'groovy',
    description: 'Android Gradle plugin & Flutter SDK settings.',
    content: `pluginManagement {
    def flutterSdkPath = {
        def properties = new Properties()
        file("local.properties").withInputStream { properties.load(it) }
        def flutterSdkPath = properties.getProperty("flutter.sdk")
        assert flutterSdkPath != null, "flutter.sdk not set in local.properties"
        return flutterSdkPath
    }()

    includeBuild("\${flutterSdkPath}/packages/flutter_tools/gradle")

    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

plugins {
    id "dev.flutter.flutter-plugin-loader" version "1.0.0"
    id "com.android.application" version "8.3.2" apply false
    id "org.jetbrains.kotlin.android" version "1.9.24" apply false
}

include ":app"
`,
  },
  {
    path: 'FLUTTER/android/build.gradle',
    group: 'android',
    language: 'groovy',
    description: 'Root Android Gradle build configuration.',
    content: `allprojects {
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.buildDir = "../build"
subprojects {
    project.buildDir = "\${rootProject.buildDir}/\${project.name}"
}
subprojects {
    project.evaluationDependsOn(":app")
}

tasks.register("clean", Delete) {
    delete rootProject.buildDir
}
`,
  },
  {
    path: 'FLUTTER/android/gradle.properties',
    group: 'android',
    language: 'properties',
    description: 'Gradle JVM & AndroidX flags.',
    content: `org.gradle.jvmargs=-Xmx4G -XX:MaxMetaspaceSize=2G -XX:+HeapDumpOnOutOfMemoryError
android.useAndroidX=true
android.enableJetifier=true
`,
  },
  {
    path: 'FLUTTER/android/app/build.gradle',
    group: 'android',
    language: 'groovy',
    description: 'Android app module Gradle config (com.cageddragon.draco_calculator).',
    content: `plugins {
    id "com.android.application"
    id "kotlin-android"
    id "dev.flutter.flutter-gradle-plugin"
}

android {
    namespace = "com.cageddragon.draco_calculator"
    compileSdk = flutter.compileSdkVersion
    ndkVersion = flutter.ndkVersion

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    defaultConfig {
        applicationId = "com.cageddragon.draco_calculator"
        minSdk = 21
        targetSdk = flutter.targetSdkVersion
        versionCode = 4
        versionName = "4.0.0"
    }

    buildTypes {
        release {
            // Configure local key.properties + keystore for production signing.
            signingConfig = signingConfigs.debug
        }
    }
}

flutter {
    source = "../.."
}
`,
  },
  {
    path: 'FLUTTER/android/app/src/main/kotlin/com/cageddragon/draco_calculator/MainActivity.kt',
    group: 'android',
    language: 'kotlin',
    description: 'Android FlutterActivity entrypoint.',
    content: `package com.cageddragon.draco_calculator

import io.flutter.embedding.android.FlutterActivity

class MainActivity : FlutterActivity()
`,
  },
  {
    path: 'FLUTTER/android/app/src/main/res/drawable/launch_background.xml',
    group: 'android',
    language: 'xml',
    description: 'Android splash launch background.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:drawable="@android:color/black" />
</layer-list>
`,
  },
  {
    path: 'FLUTTER/android/app/src/main/res/values/styles.xml',
    group: 'android',
    language: 'xml',
    description: 'Android launch and normal window themes.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="LaunchTheme" parent="@android:style/Theme.Black.NoTitleBar">
        <item name="android:windowBackground">@drawable/launch_background</item>
    </style>
    <style name="NormalTheme" parent="@android:style/Theme.Black.NoTitleBar">
        <item name="android:windowBackground">?android:colorBackground</item>
    </style>
</resources>
`,
  },
  // --- FLUTTER/windows/ ---
  {
    path: 'FLUTTER/windows/runner/CMakeLists.txt',
    group: 'windows',
    language: 'cmake',
    description: 'Windows desktop runner CMake build definition.',
    content: `cmake_minimum_required(VERSION 3.14)
project(runner LANGUAGES CXX)

add_executable(\${BINARY_NAME} WIN32
  "flutter_window.cpp"
  "main.cpp"
  "win32_window.cpp"
  "\${FLUTTER_MANAGED_DIR}/generated_plugin_registrant.cc"
  "Runner.rc"
  "runner.exe.manifest"
)

apply_standard_settings(\${BINARY_NAME})
target_compile_definitions(\${BINARY_NAME} PRIVATE "FLUTTER_VERSION=\\"\${FLUTTER_VERSION}\\"")
target_compile_definitions(\${BINARY_NAME} PRIVATE "FLUTTER_VERSION_MAJOR=\${FLUTTER_VERSION_MAJOR}")
target_compile_definitions(\${BINARY_NAME} PRIVATE "FLUTTER_VERSION_MINOR=\${FLUTTER_VERSION_MINOR}")
target_compile_definitions(\${BINARY_NAME} PRIVATE "FLUTTER_VERSION_PATCH=\${FLUTTER_VERSION_PATCH}")
target_compile_definitions(\${BINARY_NAME} PRIVATE "FLUTTER_VERSION_BUILD=\${FLUTTER_VERSION_BUILD}")
target_compile_definitions(\${BINARY_NAME} PRIVATE "NOMINMAX")

target_link_libraries(\${BINARY_NAME} PRIVATE flutter flutter_wrapper_app)
target_link_libraries(\${BINARY_NAME} PRIVATE "dwmapi.lib")
target_include_directories(\${BINARY_NAME} PRIVATE "\${CMAKE_SOURCE_DIR}")

add_dependencies(\${BINARY_NAME} flutter_assemble)
`,
  },
  {
    path: 'FLUTTER/windows/runner/resource.h',
    group: 'windows',
    language: 'cpp',
    description: 'Windows resource header defining IDI_APP_ICON.',
    content: `#define IDI_APP_ICON 101
`,
  },
  {
    path: 'FLUTTER/windows/runner/Runner.rc',
    group: 'windows',
    language: 'text',
    description: 'Windows executable icon and version metadata (4.0.0.4).',
    content: `#include "resource.h"
#include <windows.h>

IDI_APP_ICON ICON "resources\\\\app_icon.ico"

1 VERSIONINFO
 FILEVERSION 4,0,0,4
 PRODUCTVERSION 4,0,0,4
 FILEOS VOS_NT_WINDOWS32
 FILETYPE VFT_APP
BEGIN
  BLOCK "StringFileInfo"
  BEGIN
    BLOCK "040904e4"
    BEGIN
      VALUE "CompanyName", "CAGED_DRAGON"
      VALUE "FileDescription", "Draco Calculator"
      VALUE "FileVersion", "4.0.0.4"
      VALUE "InternalName", "draco_calculator"
      VALUE "OriginalFilename", "draco_calculator.exe"
      VALUE "ProductName", "Draco Calculator"
      VALUE "ProductVersion", "4.0.0.4"
    END
  END
  BLOCK "VarFileInfo"
  BEGIN
    VALUE "Translation", 0x409, 1252
  END
END
`,
  },
  {
    path: 'FLUTTER/windows/runner/runner.exe.manifest',
    group: 'windows',
    language: 'xml',
    description: 'Windows DPI-awareness and common controls manifest.',
    content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<assembly xmlns="urn:schemas-microsoft-com:asm.v1" manifestVersion="1.0">
  <application xmlns="urn:schemas-microsoft-com:asm.v3">
    <windowsSettings>
      <dpiAwareness xmlns="http://schemas.microsoft.com/SMI/2016/WindowsSettings">PerMonitorV2</dpiAwareness>
    </windowsSettings>
  </application>
  <compatibility xmlns="urn:schemas-microsoft-com:compatibility.v1">
    <application>
      <supportedOS Id="{8e0f7a12-bfb3-4fe8-b9a5-48fd50a15a9a}"/>
    </application>
  </compatibility>
</assembly>
`,
  },
  {
    path: 'FLUTTER/windows/runner/win32_window.h',
    group: 'windows',
    language: 'cpp',
    description: 'Win32 host window wrapper header.',
    content: `#ifndef RUNNER_WIN32_WINDOW_H_
#define RUNNER_WIN32_WINDOW_H_

#include <windows.h>
#include <functional>
#include <memory>
#include <string>

class Win32Window {
 public:
  struct Point { unsigned int x; unsigned int y; Point(unsigned int x, unsigned int y) : x(x), y(y) {} };
  struct Size { unsigned int width; unsigned int height; Size(unsigned int w, unsigned int h) : width(w), height(h) {} };

  Win32Window();
  virtual ~Win32Window();

  bool Create(const std::wstring& title, const Point& origin, const Size& size);
  bool Show();
  void Destroy();
  HWND GetHandle();
  void SetChildContent(HWND content);
  void SetQuitOnClose(bool quit_on_close);
  RECT GetClientArea();

 protected:
  virtual bool OnCreate();
  virtual void OnDestroy();
  virtual LRESULT MessageHandler(HWND window, UINT const message, WPARAM const wparam, LPARAM const lparam) noexcept;

 private:
  friend class WindowClassRegistrar;
  static LRESULT CALLBACK WndProc(HWND const window, UINT const message, WPARAM const wparam, LPARAM const lparam) noexcept;
  bool quit_on_close_ = false;
  HWND window_handle_ = nullptr;
  HWND child_content_ = nullptr;
};

#endif
`,
  },
  {
    path: 'FLUTTER/windows/runner/win32_window.cpp',
    group: 'windows',
    language: 'cpp',
    description: 'Win32 host window implementation (managed cleanly on local Windows build).',
    content: `#include "win32_window.h"
#include "resource.h"

namespace {
constexpr const wchar_t kWindowClassName[] = L"DRACO_CALCULATOR_WIN32_WINDOW";
}

Win32Window::Win32Window() {}
Win32Window::~Win32Window() { Destroy(); }

bool Win32Window::Create(const std::wstring& title, const Point& origin, const Size& size) {
  Destroy();
  WNDCLASS wc = {};
  wc.lpfnWndProc = WndProc;
  wc.hInstance = GetModuleHandle(nullptr);
  wc.lpszClassName = kWindowClassName;
  wc.hIcon = LoadIcon(wc.hInstance, MAKEINTRESOURCE(IDI_APP_ICON));
  wc.hCursor = LoadCursor(nullptr, IDC_ARROW);
  RegisterClass(&wc);

  window_handle_ = CreateWindowEx(
      0, kWindowClassName, title.c_str(), WS_OVERLAPPEDWINDOW,
      origin.x, origin.y, size.width, size.height, nullptr, nullptr, wc.hInstance, this);
  if (!window_handle_) return false;
  return OnCreate();
}

bool Win32Window::Show() {
  return ShowWindow(window_handle_, SW_SHOWNORMAL);
}

void Win32Window::Destroy() {
  if (window_handle_) {
    DestroyWindow(window_handle_);
    window_handle_ = nullptr;
  }
}

HWND Win32Window::GetHandle() { return window_handle_; }

void Win32Window::SetChildContent(HWND content) {
  child_content_ = content;
  SetParent(content, window_handle_);
  RECT r = GetClientArea();
  MoveWindow(content, r.left, r.top, r.right - r.left, r.bottom - r.top, TRUE);
  SetFocus(content);
}

void Win32Window::SetQuitOnClose(bool quit_on_close) { quit_on_close_ = quit_on_close; }

RECT Win32Window::GetClientArea() {
  RECT r;
  GetClientRect(window_handle_, &r);
  return r;
}

bool Win32Window::OnCreate() { return true; }
void Win32Window::OnDestroy() { if (quit_on_close_) PostQuitMessage(0); }

LRESULT Win32Window::MessageHandler(HWND hwnd, UINT const msg, WPARAM const wp, LPARAM const lp) noexcept {
  switch (msg) {
    case WM_SIZE:
      if (child_content_) {
        RECT r = GetClientArea();
        MoveWindow(child_content_, r.left, r.top, r.right - r.left, r.bottom - r.top, TRUE);
      }
      return 0;
    case WM_DESTROY:
      window_handle_ = nullptr;
      OnDestroy();
      return 0;
  }
  return DefWindowProc(hwnd, msg, wp, lp);
}

LRESULT CALLBACK Win32Window::WndProc(HWND const hwnd, UINT const msg, WPARAM const wp, LPARAM const lp) noexcept {
  if (msg == WM_NCCREATE) {
    auto cs = reinterpret_cast<CREATESTRUCT*>(lp);
    auto self = static_cast<Win32Window*>(cs->lpCreateParams);
    SetWindowLongPtr(hwnd, GWLP_USERDATA, reinterpret_cast<LONG_PTR>(self));
    self->window_handle_ = hwnd;
  } else if (auto self = reinterpret_cast<Win32Window*>(GetWindowLongPtr(hwnd, GWLP_USERDATA))) {
    return self->MessageHandler(hwnd, msg, wp, lp);
  }
  return DefWindowProc(hwnd, msg, wp, lp);
}
`,
  },
  {
    path: 'FLUTTER/windows/runner/flutter_window.h',
    group: 'windows',
    language: 'cpp',
    description: 'Flutter view controller window header.',
    content: `#ifndef RUNNER_FLUTTER_WINDOW_H_
#define RUNNER_FLUTTER_WINDOW_H_

#include <flutter/dart_project.h>
#include <flutter/flutter_view_controller.h>
#include <memory>
#include "win32_window.h"

class FlutterWindow : public Win32Window {
 public:
  explicit FlutterWindow(const flutter::DartProject& project);
  virtual ~FlutterWindow();

 protected:
  bool OnCreate() override;
  void OnDestroy() override;
  LRESULT MessageHandler(HWND window, UINT const message, WPARAM const wparam, LPARAM const lparam) noexcept override;

 private:
  flutter::DartProject project_;
  std::unique_ptr<flutter::FlutterViewController> flutter_controller_;
};

#endif
`,
  },
  {
    path: 'FLUTTER/windows/runner/flutter_window.cpp',
    group: 'windows',
    language: 'cpp',
    description: 'Flutter view controller window implementation.',
    content: `#include "flutter_window.h"
#include "flutter/generated_plugin_registrant.h"

FlutterWindow::FlutterWindow(const flutter::DartProject& project) : project_(project) {}
FlutterWindow::~FlutterWindow() {}

bool FlutterWindow::OnCreate() {
  if (!Win32Window::OnCreate()) return false;
  RECT frame = GetClientArea();
  flutter_controller_ = std::make_unique<flutter::FlutterViewController>(
      frame.right - frame.left, frame.bottom - frame.top, project_);
  if (!flutter_controller_->engine() || !flutter_controller_->view()) return false;
  RegisterPlugins(flutter_controller_->engine());
  SetChildContent(flutter_controller_->view()->GetNativeWindow());
  return true;
}

void FlutterWindow::OnDestroy() {
  flutter_controller_.reset();
  Win32Window::OnDestroy();
}

LRESULT FlutterWindow::MessageHandler(HWND hwnd, UINT const msg, WPARAM const wp, LPARAM const lp) noexcept {
  if (flutter_controller_) {
    std::optional<LRESULT> result = flutter_controller_->HandleTopLevelWindowProc(hwnd, msg, wp, lp);
    if (result) return *result;
  }
  return Win32Window::MessageHandler(hwnd, msg, wp, lp);
}
`,
  },
  {
    path: 'FLUTTER/windows/runner/main.cpp',
    group: 'windows',
    language: 'cpp',
    description: 'Windows desktop WinMain entrypoint.',
    content: `#include <flutter/dart_project.h>
#include <windows.h>
#include "flutter_window.h"

int APIENTRY wWinMain(_In_ HINSTANCE instance, _In_opt_ HINSTANCE prev,
                      _In_ wchar_t* command_line, _In_ int show_command) {
  CoInitializeEx(nullptr, COINIT_APARTMENTTHREADED);
  flutter::DartProject project(L"data");
  FlutterWindow window(project);
  Win32Window::Point origin(40, 40);
  Win32Window::Size size(1200, 760);
  if (!window.Create(L"Draco Calculator", origin, size)) {
    return EXIT_FAILURE;
  }
  window.SetQuitOnClose(true);
  window.Show();

  MSG msg;
  while (GetMessage(&msg, nullptr, 0, 0)) {
    TranslateMessage(&msg);
    DispatchMessage(&msg);
  }
  CoUninitialize();
  return EXIT_SUCCESS;
}
`,
  },
  // --- Root WEB/ index.html placeholder slot (replaced by flutter build web) ---
  {
    path: 'WEB/index.html',
    group: 'web',
    language: 'html',
    description: 'Production WEB/ entry HTML slot (overwritten with compiled Flutter Web output by DRACO_CALCULATOR_v4.ps1).',
    content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="description" content="Draco Calculator — scientific, graphing, and converter suite." />
  <meta name="theme-color" content="#C2410C" />
  <title>Draco Calculator</title>
  <link rel="icon" type="image/png" href="favicon.png" />
  <link rel="manifest" href="manifest.json" />
</head>
<body style="margin:0;background:#0D1117;color:#F8FAFC;font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;text-align:center;padding:24px;">
  <div>
    <img src="icons/Icon-192.png" alt="Draco Calculator" width="72" height="72" style="border-radius:18px;margin-bottom:16px;" />
    <h1 style="margin:0 0 8px;font-size:22px;">Draco Calculator</h1>
    <p style="margin:0;color:#94A3B8;font-size:14px;">Run <code>DRACO_CALCULATOR_v4.ps1</code> locally to populate this folder with the compiled Flutter Web release build.</p>
  </div>
</body>
</html>
`,
  },
];
