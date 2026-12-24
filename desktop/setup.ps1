# Pack the published viewer and its map into one installer for a GitHub release.
[CmdletBinding()]
param(
    [string]$Zig = $env:CHUSOVOY_ZIG,
    [string]$Out = '',
    [switch]$StubOnly
)
$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
$Stage = Join-Path $Root '.build/release'
if (!$Out) { $Out = Join-Path $Stage 'Chusovoy-Setup-1.1.0.exe' }
if (!$Zig) { $Zig = Join-Path $Root '.build/dec19-load/toolchain/ziglang/zig.exe' }
[void](New-Item -Path $Stage -ItemType Directory -Force)
$OriginalCache = $env:ZIG_GLOBAL_CACHE_DIR
$OriginalLocal = $env:ZIG_LOCAL_CACHE_DIR
$env:ZIG_GLOBAL_CACHE_DIR = Join-Path $Root '.build/dec19-load/zig-cache'
$env:ZIG_LOCAL_CACHE_DIR = Join-Path $Stage 'zig-local'
Push-Location -LiteralPath $Stage
try {
    Copy-Item -LiteralPath (Join-Path $Root '.build/dec19-desktop/city.ico') -Destination 'city.ico' -Force
    [IO.File]::WriteAllText((Join-Path $Stage 'setup.manifest'), @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<assembly xmlns="urn:schemas-microsoft-com:asm.v1" manifestVersion="1.0">
<dependency><dependentAssembly><assemblyIdentity type="win32" name="Microsoft.Windows.Common-Controls" version="6.0.0.0" processorArchitecture="*" publicKeyToken="6595b64144ccf1df" language="*"/></dependentAssembly></dependency>
<trustInfo xmlns="urn:schemas-microsoft-com:asm.v3"><security><requestedPrivileges><requestedExecutionLevel level="asInvoker" uiAccess="false"/></requestedPrivileges></security></trustInfo>
<compatibility xmlns="urn:schemas-microsoft-com:compatibility.v1"><application><supportedOS Id="{8e0f7a12-bfb3-4fe8-b9a5-48fd50a15a9a}"/></application></compatibility>
<application xmlns="urn:schemas-microsoft-com:asm.v3"><windowsSettings><dpiAware xmlns="http://schemas.microsoft.com/SMI/2005/WindowsSettings">true</dpiAware><longPathAware xmlns="http://schemas.microsoft.com/SMI/2016/WindowsSettings">true</longPathAware></windowsSettings></application>
</assembly>
'@)
    [IO.File]::WriteAllText((Join-Path $Stage 'setup.rc'), @'
// Chusovoy setup
#pragma code_page(65001)
1 ICON "city.ico"
1 24 "setup.manifest"
1 VERSIONINFO
  FILEVERSION 1,1,0,0
  PRODUCTVERSION 1,1,0,0
  FILEOS 0x40004
  FILETYPE 1
BEGIN
  BLOCK "StringFileInfo"
  BEGIN
    BLOCK "041904B0"
    BEGIN
      VALUE "FileDescription", "Чусовой · Установка"
      VALUE "ProductName", "Чусовой"
      VALUE "FileVersion", "1.1.0"
      VALUE "ProductVersion", "1.1.0"
    END
  END
  BLOCK "VarFileInfo"
  BEGIN
    VALUE "Translation", 0x419, 1200
  END
END
'@)
    & $Zig rc setup.rc setup.res
    if ($LASTEXITCODE -ne 0) { throw 'Installer resources failed' }
    & $Zig c++ -target x86_64-windows-gnu -std=c++20 -fno-exceptions -fno-rtti -O2 -DNDEBUG -g0 -municode `
        '-Wl,--subsystem,windows' ../../desktop/setup.cpp setup.res -lcomctl32 -lshell32 -lole32 -luuid `
        -lbcrypt -ladvapi32 -luser32 -o setup.exe
    if ($LASTEXITCODE -ne 0) { throw 'Installer build failed' }
    if (!$StubOnly) {
        $Pack = Start-Process -FilePath (Join-Path $Stage 'setup.exe') -WindowStyle Hidden -Wait -PassThru -ArgumentList @(
            '--pack', "`"$Out`"", "`"$Root`"")
        if ($Pack.ExitCode -ne 0) { throw "Packing failed ($($Pack.ExitCode))" }
        Get-Item -LiteralPath $Out | Select-Object FullName, Length
        (Get-FileHash -LiteralPath $Out -Algorithm SHA256).Hash.ToLower()
    }
} finally {
    Pop-Location
    $env:ZIG_GLOBAL_CACHE_DIR = $OriginalCache
    $env:ZIG_LOCAL_CACHE_DIR = $OriginalLocal
}
