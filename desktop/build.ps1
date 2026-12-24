# Build in .build first, then optionally publish beside the existing HTML.
[CmdletBinding()]
param(
    [string]$Zig = $env:CHUSOVOY_ZIG,
    [switch]$Bake,
    [switch]$Publish,
    [switch]$Check
)
$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
$Stage = Join-Path $Root '.build/dec19-desktop'
$Output = Join-Path $Root 'Чусовой.exe'
$Data = Join-Path $Root 'Чусовой — данные'
$Viewer = Join-Path $Stage 'app.exe'
$Files = @('guide.bin','land.bin','hills.bin','town.bin','extras.bin','paths.bin','forest.bin',
    'raster.raw','textures.raw','addtex.raw','plan.raw','peak.raw','west.raw','motion.raw','interior.bin','verge.bin')
function Invoke-DesktopBuildTool([string]$Tool, [string[]]$Options) {
    & $Tool @Options
    if ($LASTEXITCODE -ne 0) { throw "Failed ($LASTEXITCODE) $Tool $Options" }
}
function Test-ChusovoyViewer([string]$Exe, [string]$TestMode) {
    $Result = Start-Process -FilePath $Exe -WorkingDirectory $Stage -ArgumentList $TestMode -WindowStyle Hidden -Wait -PassThru
    $Log = if ($TestMode -eq '--verify') { 'desktop-check.log' } else { 'desktop-bench.log' }
    Get-Content -LiteralPath (Join-Path $Stage $Log) -Tail 8
    if ($Result.ExitCode -ne 0) { throw "Desktop $TestMode failed $($Result.ExitCode)" }
}
if (!$Zig) {
    $Zig = Join-Path $Root '.build/dec19-load/toolchain/ziglang/zig.exe'
    if (!(Test-Path -LiteralPath $Zig)) { $Zig = (Get-Command zig.exe).Source }
}
$OriginalCache = $env:ZIG_GLOBAL_CACHE_DIR
$OriginalLocal = $env:ZIG_LOCAL_CACHE_DIR
$env:ZIG_GLOBAL_CACHE_DIR = Join-Path $Root '.build/dec19-load/zig-cache'
$env:ZIG_LOCAL_CACHE_DIR = Join-Path $Stage 'zig-local'
$Common = @('c++','-target','x86_64-windows-gnu','-std=c++20','-fno-exceptions','-fno-rtti',
    '-O2','-DNDEBUG','-Wno-pragma-pack','-g0')
$Libraries = @('-ld3d11','-ldxgi','-ld3dcompiler_47','-ldwrite','-ld2d1','-lgdi32','-luser32','-lwinmm',
    '-lole32','-lshell32','-lwindowscodecs','-luuid')
Push-Location -LiteralPath $Root
try {
    [void](New-Item -Path $Stage -ItemType Directory -Force)
    if ($Bake) {
        Invoke-DesktopBuildTool python @('-X','utf8','desktop/extract.py')
        Invoke-DesktopBuildTool python @('-X','utf8','desktop/extract.py','extra')
        Invoke-DesktopBuildTool python @('-X','utf8','desktop/extract.py','motion')
        Invoke-DesktopBuildTool python @('-X','utf8','desktop/horizon.py')
        Invoke-DesktopBuildTool $Zig ($Common + @('desktop/pack.cpp','-o','.build/dec19-desktop/pack.exe'))
        Push-Location -LiteralPath $Stage
        try { Invoke-DesktopBuildTool (Join-Path $Stage 'pack.exe') @() }
        finally { Pop-Location }
        Invoke-DesktopBuildTool python @('-X','utf8','desktop/catalogue.py')
        Invoke-DesktopBuildTool python @('-X','utf8','desktop/verges.py')
        Invoke-DesktopBuildTool python @('-X','utf8','desktop/house.py')
        Invoke-DesktopBuildTool $Zig (($Common -replace '^-O2$','-O3') + @('desktop/light.cpp','-o','.build/dec19-desktop/light.exe'))
        Push-Location -LiteralPath $Stage
        try { Invoke-DesktopBuildTool (Join-Path $Stage 'light.exe') @() }
        finally { Pop-Location }
    }
    Invoke-DesktopBuildTool node @('--disable-warning=MODULE_TYPELESS_PACKAGE_JSON','desktop/plot19.mjs')
    Invoke-DesktopBuildTool python @('-X','utf8','desktop/resources.py')
    Invoke-DesktopBuildTool $Zig @('rc','.build/dec19-desktop/native.rc','.build/dec19-desktop/native.res')
    Invoke-DesktopBuildTool $Zig ($Common + $Libraries + @('-Wl,--subsystem,windows','desktop/app.cpp',
        '.build/dec19-desktop/native.res','-o','.build/dec19-desktop/app.exe'))
    if ($Publish) {
        [void](New-Item -Path $Data -ItemType Directory -Force)
        # Recompiling just the application must work after cleaning the bake cache.
        # Copy a new world only from a complete export, never combine two generations.
        $CopyMap = $Bake -or !(Test-Path -LiteralPath (Join-Path $Data 'town.bin'))
        $SourceFolder = if ($CopyMap) { $Stage } else { $Data }
        if (!$CopyMap) {
            # Code-only updates can still load older maps without these effects.
            $Files = $Files | Where-Object {
                $_ -notin 'interior.bin','verge.bin','peak.raw','west.raw' -or (Test-Path -LiteralPath (Join-Path $Data $_))
            }
        }
        foreach ($Name in $Files) {
            $Source = Get-Item -LiteralPath (Join-Path $SourceFolder $Name)
            if (!$Source.Length) { throw "Empty map file $Name" }
        }
        foreach ($Name in $Files) {
            if (!$CopyMap) { break }
            $Source = Get-Item -LiteralPath (Join-Path $Stage $Name)
            $Destination = Join-Path $Data $Name
            $Existing = Get-Item -LiteralPath $Destination -ErrorAction SilentlyContinue
            if ($Existing -and $Existing.Length -eq $Source.Length -and
                $Existing.LastWriteTimeUtc -eq $Source.LastWriteTimeUtc) { continue }
            Copy-Item -LiteralPath $Source.FullName -Destination $Destination -Force
            if ((Get-Item -LiteralPath $Destination).Length -ne $Source.Length) { throw "Incomplete map file $Name" }
        }
        Copy-Item -LiteralPath $Viewer -Destination $Output -Force
        $Viewer = $Output
        Write-Host $Output
    }
    if ($Check) {
        Test-ChusovoyViewer $Viewer '--verify'
        Test-ChusovoyViewer $Viewer '--bench'
    }
} finally {
    Pop-Location
    $env:ZIG_GLOBAL_CACHE_DIR = $OriginalCache
    $env:ZIG_LOCAL_CACHE_DIR = $OriginalLocal
}
