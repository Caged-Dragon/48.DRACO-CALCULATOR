import { BACKEND_FILES } from './files/backendFiles';
import { DOCS_AND_CONFIG_FILES } from './files/docsAndConfig';
import {
  BINARY_BLUEPRINT_ASSETS,
  NATIVE_SCAFFOLD_FILES,
  type BinaryBlueprintAsset,
} from './files/nativeScaffoldFiles';
import { PLATFORM_FILES } from './files/platformFiles';
import { SHARED_UI_FILES } from './files/sharedUiFiles';
import { TEST_FILES } from './files/testFiles';

export interface BlueprintFile {
  path: string;
  group: 'root' | 'docs' | 'assets' | 'backend' | 'shared' | 'windows' | 'android' | 'web' | 'tests';
  language: string;
  description: string;
  content: string;
}

export type { BinaryBlueprintAsset };
export { BINARY_BLUEPRINT_ASSETS };

export const RELEASE_STEM = 'DRACO_CALCULATOR';
export const RELEASE_VERSION = 4;

export const POWERSHELL_RELEASE_SCRIPT = `<#
.SYNOPSIS
  DRACO_CALCULATOR_v4.ps1 - Local build, release & launch script (Windows PowerShell 5.1+).
.DESCRIPTION
  Configured paths:
    Project root:      D:\\DRACO-PRODUCT\\48.DRACO-CALCULATOR
    Output installers: D:\\INSTALLABLES\\48.DRACO-CALCULATOR
    Signing keys:      D:\\PRODUCT_KEYS\\DRACO-CALCULATOR
    Compiled web out:  D:\\DRACO-PRODUCT\\48.DRACO-CALCULATOR\\WEB
#>
[CmdletBinding()]
param(
  [string]\$TargetRoot = 'D:\\DRACO-PRODUCT\\48.DRACO-CALCULATOR',
  [string]\$InstallablesRoot = 'D:\\INSTALLABLES\\48.DRACO-CALCULATOR',
  [string]\$KeyRoot = 'D:\\PRODUCT_KEYS\\DRACO-CALCULATOR',
  [string]\$WebOutRoot = 'D:\\DRACO-PRODUCT\\48.DRACO-CALCULATOR\\WEB',
  [string]\$ZipPath = '',
  [switch]\$SkipExtract,
  [switch]\$SkipAndroid,
  [switch]\$SkipWindows,
  [switch]\$SkipWeb,
  [switch]\$SkipTests,
  [switch]\$NoLaunch,
  [switch]\$AutoConfirm
)

\$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

\$ProductStem = 'DRACO_CALCULATOR'
\$Version = 4
if ([string]::IsNullOrWhiteSpace(\$ZipPath)) {
  \$ZipPath = Join-Path \$PSScriptRoot "\${ProductStem}_v\${Version}.zip"
}

function Invoke-Step {
  param(
    [Parameter(Mandatory)][string]\$Label,
    [Parameter(Mandatory)][scriptblock]\$Command
  )
  Write-Host ""
  Write-Host "==> \$Label" -ForegroundColor Cyan
  & \$Command
  if (\$LASTEXITCODE -ne 0) {
    throw "Step failed (exit code \$LASTEXITCODE): \$Label"
  }
}

Write-Host "=== Draco Calculator v\$Version - Local Build & Execute ===" -ForegroundColor Yellow
Write-Host "Project:    \$TargetRoot"
Write-Host "Installers: \$InstallablesRoot"
Write-Host "Keys:       \$KeyRoot"
Write-Host "Web Output: \$WebOutRoot"

# Stage 1: Preflight
Write-Host ""
Write-Host "=== Stage 1: Preflight ===" -ForegroundColor Cyan
foreach (\$tool in @('flutter', 'dart')) {
  if (-not (Get-Command \$tool -ErrorAction SilentlyContinue)) {
    throw "Required tool missing on PATH: \$tool"
  }
}
Invoke-Step -Label 'Check Flutter SDK' -Command { flutter --version }

\$StageDir = Join-Path ([System.IO.Path]::GetTempPath()) ("draco_calc_v\${Version}_" + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path \$StageDir | Out-Null

try {
  # Stage 2: Extract ZIP into project (unless -SkipExtract)
  if (-not \$SkipExtract) {
    if (-not (Test-Path -LiteralPath \$ZipPath)) {
      throw "Archive not found: \$ZipPath (pass -ZipPath <file> or -SkipExtract if already unpacked in \$TargetRoot)"
    }
    Write-Host ""
    Write-Host "=== Stage 2: Extract & Validate Archive ===" -ForegroundColor Cyan
    Expand-Archive -LiteralPath \$ZipPath -DestinationPath \$StageDir -Force
    foreach (\$req in @(
      'README.md',
      '.gitignore',
      'vercel.json',
      'ASSETS\\DRACO_CALCULATOR_OFFICIAL_LOGO.JPG',
      'ASSETS\\APP_ICON.PNG',
      'ASSETS\\FAVICON.PNG',
      'FLUTTER\\pubspec.yaml',
      'FLUTTER\\DOCS\\ARCHITECTURE.md',
      'FLUTTER\\DOCS\\DATABASE.md',
      'FLUTTER\\DOCS\\AUTHENTICATION.md',
      'FLUTTER\\DOCS\\DEVELOPMENT.md',
      'FLUTTER\\DOCS\\CHANGELOG.md',
      'FLUTTER\\integration_test\\app_test.dart',
      'WEB\\index.html'
    )) {
      if (-not (Test-Path -LiteralPath (Join-Path \$StageDir \$req))) {
        throw "Archive validation failed: missing \$req"
      }
    }

    if ((Test-Path -LiteralPath \$TargetRoot) -and (-not \$AutoConfirm)) {
      \$reply = Read-Host "Sync into existing \$TargetRoot (preserving .git, .env, *.jks, *.keystore, key.properties)? [y/N]"
      if (\$reply -notin @('y', 'Y', 'yes', 'YES')) {
        throw "Cancelled by user before modifying \$TargetRoot."
      }
    }

    New-Item -ItemType Directory -Path \$TargetRoot -Force | Out-Null
    \$robocopyArgs = @(
      \$StageDir,
      \$TargetRoot,
      '/E',
      '/XD', '.git', '.dart_tool', 'build', 'ephemeral',
      '/XF', '.env', '*.jks', '*.keystore', 'key.properties', 'local.properties', '*.apk', '*.exe',
      '/NFL', '/NDL', '/NJH', '/NJS', '/NP'
    )
    robocopy @robocopyArgs | Out-Null
    if (\$LASTEXITCODE -ge 8) {
      throw "Robocopy sync failed with exit code \$LASTEXITCODE"
    }
    \$global:LASTEXITCODE = 0
    Write-Host "Synced source into \$TargetRoot" -ForegroundColor Green
  }

  \$FlutterDir = Join-Path \$TargetRoot 'FLUTTER'
  if (-not (Test-Path -LiteralPath (Join-Path \$FlutterDir 'pubspec.yaml'))) {
    throw "FLUTTER\\pubspec.yaml not found under \$TargetRoot"
  }

  # Stage 2b: Apply Android signing key from D:\\PRODUCT_KEYS\\DRACO-CALCULATOR if available
  \$androidDir = Join-Path \$FlutterDir 'android'
  \$keyPropsSrc = Join-Path \$KeyRoot 'key.properties'
  if ((-not \$SkipAndroid) -and (Test-Path -LiteralPath \$KeyRoot)) {
    if (Test-Path -LiteralPath \$keyPropsSrc) {
      Copy-Item -LiteralPath \$keyPropsSrc -Destination (Join-Path \$androidDir 'key.properties') -Force
      Write-Host "Loaded key.properties from \$KeyRoot (values not printed)." -ForegroundColor Green
    } else {
      \$foundKs = Get-ChildItem -LiteralPath \$KeyRoot -File -ErrorAction SilentlyContinue |
        Where-Object { \$_.Extension -in @('.jks', '.keystore') } |
        Select-Object -First 1
      if (\$foundKs) {
        Write-Host "Keystore detected at \$(\$foundKs.FullName). Add key.properties in \$KeyRoot to enable automatic release signing." -ForegroundColor Yellow
      } else {
        Write-Host "No key.properties or keystore found in \$KeyRoot; using Gradle default signingConfig." -ForegroundColor Yellow
      }
    }
  } else {
    Write-Host "Signing key folder not found (\$KeyRoot); continuing with Gradle default signingConfig." -ForegroundColor Yellow
  }

  Push-Location \$FlutterDir
  try {
    # Ensure native wrapper files exist without overwriting custom source/assets
    \$needScaffold = @()
    if ((-not \$SkipAndroid) -and (-not (Test-Path -LiteralPath (Join-Path \$FlutterDir 'android\\gradlew.bat')))) {
      \$needScaffold += 'android'
    }
    if ((-not \$SkipWindows) -and (-not (Test-Path -LiteralPath (Join-Path \$FlutterDir 'windows\\flutter\\CMakeLists.txt')))) {
      \$needScaffold += 'windows'
    }
    if (\$needScaffold.Count -gt 0) {
      \$platArg = \$needScaffold -join ','
      \$backupDir = Join-Path \$StageDir '_draco_preserve'
      New-Item -ItemType Directory -Path \$backupDir -Force | Out-Null
      foreach (\$rel in @(
        'lib',
        'ASSETS',
        'test',
        'integration_test',
        'DOCS',
        'pubspec.yaml',
        'android\\app\\src\\main\\AndroidManifest.xml',
        'android\\app\\src\\main\\res',
        'android\\key.properties',
        'windows\\runner\\resources\\app_icon.ico',
        'web'
      )) {
        \$src = Join-Path \$FlutterDir \$rel
        if (Test-Path -LiteralPath \$src) {
          \$dst = Join-Path \$backupDir \$rel
          New-Item -ItemType Directory -Path (Split-Path \$dst -Parent) -Force | Out-Null
          Copy-Item -LiteralPath \$src -Destination \$dst -Recurse -Force
        }
      }
      Invoke-Step -Label "Generate missing Flutter native wrappers (\$platArg)" -Command {
        flutter create --platforms=\$platArg --project-name draco_calculator --org com.cageddragon .
      }
      foreach (\$rel in @(
        'android\\app\\src\\main\\AndroidManifest.xml',
        'android\\app\\src\\main\\res',
        'android\\key.properties',
        'windows\\runner\\resources\\app_icon.ico',
        'web'
      )) {
        \$bkp = Join-Path \$backupDir \$rel
        if (Test-Path -LiteralPath \$bkp) {
          \$dst = Join-Path \$FlutterDir \$rel
          if (Test-Path -LiteralPath \$bkp -PathType Container) {
            Copy-Item -LiteralPath (Join-Path \$bkp '*') -Destination \$dst -Recurse -Force
          } else {
            Copy-Item -LiteralPath \$bkp -Destination \$dst -Force
          }
        }
      }
    }

    # Stage 3 & 4: Dependencies, Analysis & Tests
    Write-Host ""
    Write-Host "=== Stage 3 & 4: Pub Get, Analyze & Test ===" -ForegroundColor Cyan
    Invoke-Step -Label 'flutter pub get' -Command { flutter pub get }
    if (-not \$SkipTests) {
      Invoke-Step -Label 'flutter analyze' -Command { flutter analyze }
      Invoke-Step -Label 'flutter test' -Command { flutter test }
    }

    New-Item -ItemType Directory -Path \$InstallablesRoot -Force | Out-Null
    \$exeToLaunch = \$null

    # Android Release APK
    if (-not \$SkipAndroid) {
      Invoke-Step -Label 'Build Android Release APK' -Command {
        flutter build apk --release -t lib/main_android.dart
      }
      \$apkSrc = Join-Path \$FlutterDir 'build\\app\\outputs\\flutter-apk\\app-release.apk'
      if (-not (Test-Path -LiteralPath \$apkSrc)) {
        throw "APK output not found at \$apkSrc"
      }
      \$apkDst = Join-Path \$InstallablesRoot "\${ProductStem}_\${Version}.apk"
      Copy-Item -LiteralPath \$apkSrc -Destination \$apkDst -Force
      Write-Host "Collected APK: \$apkDst" -ForegroundColor Green
    }

    # Flutter Web Release -> D:\\DRACO-PRODUCT\\48.DRACO-CALCULATOR\\WEB
    if (-not \$SkipWeb) {
      Invoke-Step -Label 'Build Flutter Web Release' -Command {
        flutter build web --release -t lib/main_web.dart
      }
      \$webSrc = Join-Path \$FlutterDir 'build\\web'
      if (-not (Test-Path -LiteralPath \$webSrc)) {
        throw "Web output not found at \$webSrc"
      }
      New-Item -ItemType Directory -Path \$WebOutRoot -Force | Out-Null
      robocopy \$webSrc \$WebOutRoot /MIR /NFL /NDL /NJH /NJS /NP | Out-Null
      if (\$LASTEXITCODE -ge 8) {
        throw "Failed copying Web build to \$WebOutRoot (exit code \$LASTEXITCODE)"
      }
      \$global:LASTEXITCODE = 0
      Write-Host "Published compiled Web build: \$WebOutRoot" -ForegroundColor Green
    }

    # Windows Desktop Release -> D:\\INSTALLABLES\\48.DRACO-CALCULATOR
    if (-not \$SkipWindows) {
      Invoke-Step -Label 'Build Windows Desktop Release' -Command {
        flutter build windows --release -t lib/main_windows.dart
      }
      \$winSrc = Join-Path \$FlutterDir 'build\\windows\\x64\\runner\\Release'
      if (-not (Test-Path -LiteralPath \$winSrc)) {
        \$winSrc = Join-Path \$FlutterDir 'build\\windows\\runner\\Release'
      }
      if (-not (Test-Path -LiteralPath \$winSrc)) {
        throw "Windows release bundle not found under build\\windows"
      }
      \$winBundleDst = Join-Path \$InstallablesRoot "\${ProductStem}-DESKTOP_\${Version}"
      New-Item -ItemType Directory -Path \$winBundleDst -Force | Out-Null
      robocopy \$winSrc \$winBundleDst /MIR /NFL /NDL /NJH /NJS /NP | Out-Null
      if (\$LASTEXITCODE -ge 8) {
        throw "Failed copying Windows bundle (exit code \$LASTEXITCODE)"
      }
      \$global:LASTEXITCODE = 0
      \$bundleExe = Join-Path \$winBundleDst 'draco_calculator.exe'
      if (Test-Path -LiteralPath \$bundleExe) {
        \$flatExe = Join-Path \$InstallablesRoot "\${ProductStem}-DESKTOP_\${Version}.exe"
        Copy-Item -LiteralPath \$bundleExe -Destination \$flatExe -Force
        \$exeToLaunch = \$bundleExe
        Write-Host "Collected Windows EXE + bundle: \$bundleExe" -ForegroundColor Green
      }
    }

    # Stage 5: Execute built desktop app (keeps DLLs/data folder beside exe)
    if ((-not \$NoLaunch) -and \$exeToLaunch -and (Test-Path -LiteralPath \$exeToLaunch)) {
      Write-Host ""
      Write-Host "==> Launching Draco Calculator Desktop: \$exeToLaunch" -ForegroundColor Cyan
      Start-Process -FilePath \$exeToLaunch -WorkingDirectory (Split-Path \$exeToLaunch -Parent)
    }
  } finally {
    Pop-Location
  }

  Write-Host ""
  Write-Host "=== Build Complete ===" -ForegroundColor Green
  Write-Host "Project:    \$TargetRoot"
  Write-Host "Web Output: \$WebOutRoot"
  Write-Host "Installers: \$InstallablesRoot"
  Write-Host ""
  Write-Host "Manual Git check (before pushing):" -ForegroundColor Yellow
  Write-Host "  cd \$TargetRoot"
  Write-Host "  git status"
  Write-Host "  git diff --stat"
  Write-Host "  git add ."
  Write-Host "  git commit -m 'chore(release): Draco Calculator v\$Version'"
  Write-Host "  git push origin main"
} finally {
  if (Test-Path -LiteralPath \$StageDir) {
    Remove-Item -LiteralPath \$StageDir -Recurse -Force
  }
}
`;

export const FLUTTER_BLUEPRINT_FILES: BlueprintFile[] = [
  ...DOCS_AND_CONFIG_FILES,
  ...BACKEND_FILES,
  ...SHARED_UI_FILES,
  ...PLATFORM_FILES,
  ...NATIVE_SCAFFOLD_FILES,
  ...TEST_FILES,
];
