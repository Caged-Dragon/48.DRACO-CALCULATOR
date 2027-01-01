[CmdletBinding()]
param(
    [string]$ProjectRoot = '',
    [string]$KeyRoot = 'D:\PRODUCT_KEYS\DRACO-CALCULATOR',
    [ValidateSet('All', 'Web', 'Android', 'Windows')]
    [string]$Target = 'All',
    [switch]$SkipChecks,
    [switch]$RequireAndroidSigning,
    [switch]$KeepBuildCache
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'

if (-not $ProjectRoot) {
    $ProjectRoot = if (Test-Path -LiteralPath (Join-Path $PSScriptRoot 'FLUTTER\pubspec.yaml')) { $PSScriptRoot } else { 'D:\DRACO-PRODUCT\48.DRACO-CALCULATOR' }
}

# -----------------------------------------------------------------------------
# Draco Calculator build locations (defaults are the requested D: drive paths).
# Override with parameters only if the project is moved to another location.
# -----------------------------------------------------------------------------
$FlutterRoot = Join-Path $ProjectRoot 'FLUTTER'
$WebOutputRoot = Join-Path $ProjectRoot 'WEB'

$FlutterBuildRoot = Join-Path $FlutterRoot 'build'
$AndroidKeyProperties = Join-Path $KeyRoot 'key.properties'

function Write-Step {
    param([string]$Message)
    Write-Host "`n==> $Message" -ForegroundColor Cyan
}

function Invoke-Flutter {
    param(
        [Parameter(Mandatory = $true)][string[]]$Arguments,
        [Parameter(Mandatory = $true)][string]$StepName
    )

    Write-Step $StepName
    & $script:FlutterExecutable @Arguments
    if ($LASTEXITCODE -ne 0) {
        throw "Flutter command failed ($LASTEXITCODE): flutter $($Arguments -join ' ')"
    }
}

function Copy-DirectoryContents {
    param(
        [Parameter(Mandatory = $true)][string]$Source,
        [Parameter(Mandatory = $true)][string]$Destination
    )

    if (-not (Test-Path -LiteralPath $Source -PathType Container)) {
        throw "Build output directory was not found: $Source"
    }
    if (-not (Test-Path -LiteralPath $Destination -PathType Container)) {
        New-Item -ItemType Directory -Path $Destination -Force | Out-Null
    }

    Get-ChildItem -LiteralPath $Destination -Force | Remove-Item -Recurse -Force
    Get-ChildItem -LiteralPath $Source -Force | ForEach-Object {
        Copy-Item -LiteralPath $_.FullName -Destination $Destination -Recurse -Force
    }
}

function Get-PropertyValue {
    param(
        [Parameter(Mandatory = $true)][string]$Path,
        [Parameter(Mandatory = $true)][string]$Name
    )

    $line = Get-Content -LiteralPath $Path | Where-Object {
        $_ -match "^\s*$([Regex]::Escape($Name))\s*="
    } | Select-Object -First 1

    if ($null -eq $line) { return $null }
    $value = ($line -replace '^\s*[^=]+\s*=\s*', '').Trim()
    return $value.Trim('"').Trim("'")
}

# Validate the exact repository location and expected Flutter source tree.
if (-not (Test-Path -LiteralPath $ProjectRoot -PathType Container)) {
    throw "Project folder not found: $ProjectRoot`nExtract the corrected repository to this exact location, or pass -ProjectRoot with its location."
}
if (-not (Test-Path -LiteralPath (Join-Path $FlutterRoot 'pubspec.yaml') -PathType Leaf)) {
    throw "Flutter project file was not found: $(Join-Path $FlutterRoot 'pubspec.yaml')"
}

$FlutterCommand = Get-Command flutter -ErrorAction SilentlyContinue
if (-not $FlutterCommand) {
    throw 'Flutter SDK was not found on PATH. Install Flutter, add flutter\bin to PATH, and reopen PowerShell.'
}
$script:FlutterExecutable = if ($FlutterCommand.Source) { $FlutterCommand.Source } else { $FlutterCommand.Path }
if (-not $script:FlutterExecutable) { $script:FlutterExecutable = 'flutter' }

# flutter pub get is needed even when optional static checks are skipped.
if (-not $SkipChecks) {
    Push-Location $FlutterRoot
    try {
        Invoke-Flutter -Arguments @('pub', 'get') -StepName 'Resolve Flutter dependencies'
        # The current Flutter analyzer treats info-level findings as fatal by default.
        # Keep warnings and errors fatal, but allow info-only deprecation notices to pass.
        Invoke-Flutter -Arguments @('analyze', '--no-fatal-infos', '--fatal-warnings') -StepName 'Run Flutter static analysis (warnings/errors remain fatal)'
        Invoke-Flutter -Arguments @('test') -StepName 'Run Flutter tests'
    }
    finally {
        Pop-Location
    }
}
else {
    Push-Location $FlutterRoot
    try {
        Invoke-Flutter -Arguments @('pub', 'get') -StepName 'Resolve Flutter dependencies'
    }
    finally {
        Pop-Location
    }
    Write-Warning 'Flutter analyze and test were skipped because -SkipChecks was supplied.'
}

# Kept only when a build output was not copied anywhere else.
$KeepOutputs = [bool]$KeepBuildCache
$VersionLine = Select-String -LiteralPath (Join-Path $FlutterRoot 'pubspec.yaml') -Pattern '^version:\s*([0-9.]+)' | Select-Object -First 1
$AppVersion = $VersionLine.Matches[0].Groups[1].Value

$DownloadRoot = Join-Path $WebOutputRoot 'downloads'
New-Item -ItemType Directory -Path $DownloadRoot -Force | Out-Null
$Apks = @(
    @{ Key = 'android';     File = 'DRACO-CALCULATOR-arm64.apk'; Abi = 'arm64-v8a' },
    @{ Key = 'android32';   File = 'DRACO-CALCULATOR-arm32.apk'; Abi = 'armeabi-v7a' },
    @{ Key = 'androidLite'; File = 'DRACO-CALCULATOR-lite.apk';  Abi = $null })
$InstallerNames = @($Apks | ForEach-Object { $_.File }) + 'DRACO-CALCULATOR-DESKTOP.exe'
$WindowsInstallerPath = Join-Path $DownloadRoot 'DRACO-CALCULATOR-DESKTOP.exe'

# Keep WEB/downloads limited to the named installer artifacts plus its manifest.
Get-ChildItem -LiteralPath $DownloadRoot -File -ErrorAction SilentlyContinue |
    Where-Object { $_.Name -match '\.(apk|exe)$' -and $_.Name -notin $InstallerNames } |
    Remove-Item -Force

# -----------------------------------------------------------------------------
# WEB: build directly into the requested project WEB deployment directory.
# -----------------------------------------------------------------------------
if ($Target -in @('All', 'Web')) {
    Push-Location $FlutterRoot
    try {
        Invoke-Flutter -Arguments @('build', 'web', '--release', '-t', 'lib/main_web.dart') -StepName 'Build Flutter Web release'
    }
    finally {
        Pop-Location
    }

    $BuiltWebRoot = Join-Path $FlutterBuildRoot 'web'
    if (-not (Test-Path -LiteralPath (Join-Path $BuiltWebRoot 'index.html') -PathType Leaf)) {
        throw "Flutter Web build did not produce index.html under: $BuiltWebRoot"
    }
    # Preserve the canonical installer directory while refreshing Flutter's web output.
    $PreservedDownloads = Join-Path ([System.IO.Path]::GetTempPath()) ('DracoCalculator-Downloads-' + [Guid]::NewGuid().ToString('N'))
    if (Test-Path -LiteralPath $DownloadRoot -PathType Container) {
        Copy-Item -LiteralPath $DownloadRoot -Destination $PreservedDownloads -Recurse -Force
    }
    Copy-DirectoryContents -Source $BuiltWebRoot -Destination $WebOutputRoot
    if (-not (Test-Path -LiteralPath (Join-Path $WebOutputRoot 'index.html') -PathType Leaf)) {
        throw "Compiled Web codebase was not copied to the requested location: $WebOutputRoot"
    }
    New-Item -ItemType Directory -Path $DownloadRoot -Force | Out-Null
    if (Test-Path -LiteralPath $PreservedDownloads -PathType Container) {
        Get-ChildItem -LiteralPath $PreservedDownloads -Force | ForEach-Object {
            Copy-Item -LiteralPath $_.FullName -Destination $DownloadRoot -Recurse -Force
        }
        Remove-Item -LiteralPath $PreservedDownloads -Recurse -Force
    }
    # Flutter loads CanvasKit from Google's CDN by default, so these are never served.
    foreach ($unused in @('canvaskit', 'flutter.js.map', '.last_build_id')) {
        $path = Join-Path $WebOutputRoot $unused
        if (Test-Path -LiteralPath $path) { Remove-Item -LiteralPath $path -Recurse -Force }
    }
    Write-Host "Compiled Flutter Web codebase: $WebOutputRoot" -ForegroundColor Green
}

# -----------------------------------------------------------------------------
# ANDROID: sign with the private key in PRODUCT_KEYS when configured.
# If no key.properties exists, Flutter uses the Android debug signing key. The
# resulting artifacts are for internal testing only, not public distribution.
# -----------------------------------------------------------------------------
if ($Target -in @('All', 'Android')) {
    New-Item -ItemType Directory -Path $KeyRoot -Force | Out-Null
    $hasProductionSigning = Test-Path -LiteralPath $AndroidKeyProperties -PathType Leaf

    if ($hasProductionSigning) {
        $storeFileValue = Get-PropertyValue -Path $AndroidKeyProperties -Name 'storeFile'
        if ([string]::IsNullOrWhiteSpace($storeFileValue)) {
            throw "key.properties is missing storeFile: $AndroidKeyProperties"
        }
        $resolvedStoreFile = if ([System.IO.Path]::IsPathRooted($storeFileValue)) {
            $storeFileValue
        } else {
            Join-Path $KeyRoot $storeFileValue
        }
        if (-not (Test-Path -LiteralPath $resolvedStoreFile -PathType Leaf)) {
            throw "The Android signing keystore referenced by key.properties was not found: $resolvedStoreFile"
        }
        $requiredProperties = @('storePassword', 'keyPassword', 'keyAlias')
        foreach ($propertyName in $requiredProperties) {
            if ([string]::IsNullOrWhiteSpace((Get-PropertyValue -Path $AndroidKeyProperties -Name $propertyName))) {
                throw "key.properties is missing required property '$propertyName': $AndroidKeyProperties"
            }
        }
        $env:DRACO_CALCULATOR_KEY_PROPERTIES = $AndroidKeyProperties
        Write-Host "Production Android signing enabled using key files in: $KeyRoot" -ForegroundColor Green
    }
    else {
        Remove-Item Env:\DRACO_CALCULATOR_KEY_PROPERTIES -ErrorAction SilentlyContinue
        if ($RequireAndroidSigning) {
            throw "Production Android signing was required, but key.properties is missing: $AndroidKeyProperties"
        }
        Write-Warning "No Android signing configuration found at $AndroidKeyProperties. Android release artifacts will use the debug signing key and must not be published."
    }

    Push-Location $FlutterRoot
    try {
        Invoke-Flutter -Arguments @('build', 'apk', '--release', '--split-per-abi', '--target-platform', 'android-arm,android-arm64', '--split-debug-info=build/symbols', '-t', 'lib/main_android.dart') -StepName 'Build Android APK'
    }
    finally {
        Pop-Location
    }

    $ApkRoot = Join-Path $FlutterBuildRoot 'app\outputs\flutter-apk'
    foreach ($apk in $Apks) {
        $published = Join-Path $DownloadRoot $apk.File
        if (Test-Path -LiteralPath $published) { Remove-Item -LiteralPath $published -Force }
    }

    if ($hasProductionSigning) {
        foreach ($apk in ($Apks | Where-Object { $_.Abi })) {
            $built = Join-Path $ApkRoot "app-$($apk.Abi)-release.apk"
            if (-not (Test-Path -LiteralPath $built)) { throw "Android APK was not produced: $built" }
            Copy-Item -LiteralPath $built -Destination (Join-Path $DownloadRoot $apk.File) -Force
        }

        # Lite: a small WebView app, built with the Gradle wrapper Flutter just created.
        if (-not $env:JAVA_HOME) {
            $studioJava = Join-Path $env:ProgramFiles 'Android\Android Studio\jbr'
            if (Test-Path -LiteralPath $studioJava) { $env:JAVA_HOME = $studioJava }
        }
        $LiteRoot = Join-Path $ProjectRoot 'LITE'
        Copy-Item -LiteralPath (Join-Path $FlutterRoot 'android\local.properties') -Destination $LiteRoot -Force
        $env:DRACO_CALCULATOR_KEY_PROPERTIES = $AndroidKeyProperties
        Write-Host "`n==> Build Android Lite APK" -ForegroundColor Cyan
        & (Join-Path $FlutterRoot 'android\gradlew.bat') -p $LiteRoot assembleRelease
        if ($LASTEXITCODE -ne 0) { throw 'Lite APK build failed.' }
        Copy-Item -LiteralPath (Join-Path $LiteRoot 'build\outputs\apk\release\lite-release.apk') `
            -Destination (Join-Path $DownloadRoot 'DRACO-CALCULATOR-lite.apk') -Force
        Remove-Item -LiteralPath (Join-Path $LiteRoot 'build'), (Join-Path $LiteRoot '.gradle') -Recurse -Force -ErrorAction SilentlyContinue
        foreach ($apk in $Apks) {
            $size = (Get-Item -LiteralPath (Join-Path $DownloadRoot $apk.File)).Length / 1MB
            Write-Host ("  {0}: {1:N1} MB" -f $apk.File, $size) -ForegroundColor Green
        }
    }
    else {
        $KeepOutputs = $true
        Write-Warning "Debug-signed test APKs kept in $ApkRoot (not copied into WEB, Lite not built)."
    }
}

# -----------------------------------------------------------------------------
# WINDOWS: package the desktop build directly as the single website Setup EXE.
# -----------------------------------------------------------------------------
if ($Target -in @('All', 'Windows')) {
    # A CMake cache left by an earlier failed configure must not be reused.
    $StaleCMake = Join-Path $FlutterBuildRoot 'windows'
    if (Test-Path -LiteralPath $StaleCMake) { Remove-Item -LiteralPath $StaleCMake -Recurse -Force }

    Push-Location $FlutterRoot
    try {
        Invoke-Flutter -Arguments @('build', 'windows', '--release', '-t', 'lib/main_windows.dart') -StepName 'Build Windows desktop release'
    }
    finally {
        Pop-Location
    }

    $WindowsReleaseCandidates = @(
        (Join-Path $FlutterBuildRoot 'windows\x64\runner\Release'),
        (Join-Path $FlutterBuildRoot 'windows\runner\Release')
    )
    $WindowsReleaseRoot = $WindowsReleaseCandidates | Where-Object {
        Test-Path -LiteralPath (Join-Path $_ 'draco_calculator.exe') -PathType Leaf
    } | Select-Object -First 1

    if (-not $WindowsReleaseRoot) {
        throw "Windows release files were not found. Checked: $($WindowsReleaseCandidates -join '; ')"
    }

    $WindowsStageRoot = Join-Path ([System.IO.Path]::GetTempPath()) ('DracoCalculator-Windows-' + [Guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path $WindowsStageRoot -Force | Out-Null
    Copy-DirectoryContents -Source $WindowsReleaseRoot -Destination $WindowsStageRoot

    # Bundle the Visual C++ runtime so the app starts on PCs without it.
    foreach ($dll in @('msvcp140.dll', 'vcruntime140.dll', 'vcruntime140_1.dll')) {
        $systemDll = Join-Path $env:SystemRoot "System32\$dll"
        if (Test-Path -LiteralPath $systemDll) { Copy-Item -LiteralPath $systemDll -Destination $WindowsStageRoot -Force }
        else { Write-Warning "$dll was not found; the installer will rely on the target PC having it." }
    }

    # Build a real setup EXE when Inno Setup is installed. The browser can download
    # it, but Windows still requires the user to approve/launch the installer.
    $Iscc = (Get-Command ISCC.exe -ErrorAction SilentlyContinue).Source
    if (-not $Iscc) {
        $KnownIscc = Join-Path ([Environment]::GetFolderPath('ProgramFilesX86')) 'Inno Setup 6\ISCC.exe'
        if (Test-Path -LiteralPath $KnownIscc -PathType Leaf) { $Iscc = $KnownIscc }
        if (-not $Iscc) {
            $UserIscc = Join-Path $env:LOCALAPPDATA 'Programs\Inno Setup 6\ISCC.exe'
            if (Test-Path -LiteralPath $UserIscc) { $Iscc = $UserIscc }
        }
    }
    if ($Iscc) {
        $IssPath = Join-Path $env:TEMP 'DracoCalculator-Setup.iss'
        $SetupOutput = $WindowsInstallerPath
        $Iss = @'
#define AppName "Draco Calculator"
#define AppVersion "APP_VERSION"
#define AppPublisher "CAGED_DRAGON"
#define AppExeName "draco_calculator.exe"
[Setup]
AppId={{A7C0B9D4-1B4A-4D0C-8F6E-5A2C1A0C0001}
AppName={#AppName}
AppVersion={#AppVersion}
AppPublisher={#AppPublisher}
DefaultDirName={autopf}\CAGED_DRAGON\Draco Calculator
DefaultGroupName=Draco Calculator
SetupIconFile=APP_ICON_PATH
OutputDir=.
OutputBaseFilename=DRACO-CALCULATOR-DESKTOP
Compression=lzma2
SolidCompression=yes
ArchitecturesInstallIn64BitMode=x64
UninstallDisplayIcon={app}\{#AppExeName}
[Files]
Source: "WINDOWS_STAGE\*"; DestDir: "{app}"; Flags: recursesubdirs ignoreversion
[Icons]
Name: "{group}\Draco Calculator"; Filename: "{app}\{#AppExeName}"
Name: "{autodesktop}\Draco Calculator"; Filename: "{app}\{#AppExeName}"; Tasks: desktopicon
[Tasks]
Name: "desktopicon"; Description: "Create a desktop shortcut"; GroupDescription: "Additional icons:"
[Run]
Filename: "{app}\{#AppExeName}"; Description: "Launch Draco Calculator"; Flags: postinstall nowait skipifsilent
'@
        $Iss = $Iss.Replace('WINDOWS_STAGE', $WindowsStageRoot.Replace('\','/')).Replace('APP_VERSION', $AppVersion).Replace('APP_ICON_PATH', (Join-Path $FlutterRoot 'windows\runner\resources\app_icon.ico')).Replace('OutputDir=.', ('OutputDir=' + $DownloadRoot.Replace('\','/')))
        Set-Content -LiteralPath $IssPath -Value $Iss -Encoding UTF8
        & $Iscc $IssPath
        if ($LASTEXITCODE -ne 0 -or -not (Test-Path -LiteralPath $SetupOutput -PathType Leaf)) {
            throw 'Inno Setup failed to create the Windows installer EXE.'
        }
        Write-Host "Windows installer: $SetupOutput" -ForegroundColor Green
    } else {
        if (Test-Path -LiteralPath $WindowsInstallerPath) { Remove-Item -LiteralPath $WindowsInstallerPath -Force }
        $KeepOutputs = $true
        Write-Warning "Unpackaged Windows app kept at $WindowsReleaseRoot"
        Write-Warning 'Inno Setup 6 was not found. No Windows EXE was published. Install Inno Setup 6 and rerun the Windows build.'
    }
    if (Test-Path -LiteralPath $WindowsStageRoot) { Remove-Item -LiteralPath $WindowsStageRoot -Recurse -Force }
}

# Tell the website which installers exist and how big they are.
$InstallerManifest = [ordered]@{ publisher = 'CAGED_DRAGON' }
$entries = @(@{ Key = 'windows'; File = 'DRACO-CALCULATOR-DESKTOP.exe' }) + $Apks
foreach ($entry in $entries) {
    $path = Join-Path $DownloadRoot $entry.File
    $ready = Test-Path -LiteralPath $path -PathType Leaf
    $size = if ($ready) { [Math]::Round((Get-Item -LiteralPath $path).Length / 1MB, 1) } else { 0 }
    $InstallerManifest[$entry.Key] = @{ available = [bool]$ready; file = $entry.File; sizeMB = $size }
}
$InstallerManifest | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath (Join-Path $DownloadRoot 'installers.json') -Encoding UTF8

# Remove build/ and .dart_tool/ (hundreds of MB, including the second copy of the website).
if (-not $KeepOutputs) {
    Push-Location $FlutterRoot
    try { Invoke-Flutter -Arguments @('clean') -StepName 'Remove temporary build output' }
    finally { Pop-Location }
}

Write-Host ''
Write-Host 'DRACO CALCULATOR BUILD FINISHED' -ForegroundColor Green
Write-Host "Project:       $ProjectRoot"
Write-Host "Web output:    $WebOutputRoot"
Write-Host "Installers:    $DownloadRoot (named installer files only)"
Write-Host "Signing keys:  $KeyRoot"
Write-Host 'Keep the PRODUCT_KEYS folder private. Never commit or share key.properties or keystore files.'
