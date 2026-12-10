<#
.SYNOPSIS
  Builds the frontend of THIS repository on your PC and deploys it to an IIS server
  over the admin share (\\<server>\<drive>$). The server needs no internet access.

.DESCRIPTION
  Frontend only: install + build with npm / pnpm / yarn, then robocopy the build output to
  the site folder. The API is deployed separately by the backend script, from the backend repo.

  Project-specific values live in deploy.config.psd1 next to this script (see deploy.md).
  Anything left empty there is detected from the repo.
  The currently checked-out branch is deployed, including uncommitted changes.

.EXAMPLE
  .\scripts\deploy\deploy.ps1
  .\scripts\deploy\deploy.ps1 -BuildOnly
  .\scripts\deploy\deploy.ps1 -SkipInstall
  .\scripts\deploy\deploy.ps1 -Config .\scripts\deploy\deploy.production.psd1
  .\scripts\deploy\deploy.ps1 -Server 192.168.0.90 -SkipHealthCheck
#>
[CmdletBinding()]
param(
    # Defaults to deploy.config.psd1 next to this script
    [string]$Config,
    # Repo to build; defaults to the config value, else the repo this script lives in
    [string]$Repo,
    # Optional overrides of the config file
    [ValidateSet('', 'smb', 'ssh')]
    [string]$Transport,
    [string]$Server,
    [string]$SitePath,
    # Folder inside SitePath the app is deployed to ('.' = site root)
    [string]$TargetSubdir,
    [int]$Port,
    # Full URL; overrides Server/Port/HealthPath for the health check
    [string]$HealthUrl,
    [int]$OfflineWaitSeconds = -1,
    [pscredential]$Credential,
    [switch]$SkipHealthCheck,
    # Don't run the install command (use the dependencies already installed)
    [switch]$SkipInstall,
    # Build only; do not connect to or change the server
    [switch]$BuildOnly
)

$ErrorActionPreference = 'Stop'

function Write-Step([string]$Message) {
    Write-Host ''
    Write-Host "==> $Message" -ForegroundColor Cyan
}

function Invoke-Native {
    param([string]$Exe, [string[]]$Arguments)
    # Exit codes are checked explicitly; don't treat stderr output as a terminating error
    $ErrorActionPreference = 'Continue'
    & $Exe @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Exe $($Arguments -join ' ') failed with exit code $LASTEXITCODE" }
}

function Invoke-Shell([string]$Command) {
    Write-Host "> $Command"
    # Exit codes are checked explicitly; don't treat stderr output as a terminating error
    $ErrorActionPreference = 'Continue'
    & cmd.exe /c $Command
    if ($LASTEXITCODE -ne 0) { throw "'$Command' failed with exit code $LASTEXITCODE" }
}

# Config value, or $Default when the key is missing or an empty string ($false is kept)
function Get-Setting {
    param([hashtable]$Hash, [string]$Key, $Default)
    if (-not $Hash -or -not $Hash.ContainsKey($Key)) { return $Default }
    $value = $Hash[$Key]
    if ($null -eq $value) { return $Default }
    if (($value -is [string]) -and $value -eq '') { return $Default }
    return $value
}

# Mirrors $Source to $Destination. $KeepDirs / $KeepFiles are paths relative to both folders;
# robocopy only honours a full-path exclusion on the side it names, so both sides are passed.
function Invoke-Robocopy {
    param([string]$Source, [string]$Destination, [string[]]$KeepDirs = @(), [string[]]$KeepFiles = @())
    $robocopyArgs = @($Source, $Destination, '/MIR', '/R:5', '/W:5', '/NP', '/NFL', '/NDL')
    $KeepDirs = @($KeepDirs | Where-Object { $_ })
    $KeepFiles = @($KeepFiles | Where-Object { $_ })
    if ($KeepDirs.Count -gt 0) {
        $robocopyArgs += '/XD'
        foreach ($rel in $KeepDirs) { $robocopyArgs += (Join-Path $Source $rel), (Join-Path $Destination $rel) }
    }
    if ($KeepFiles.Count -gt 0) {
        $robocopyArgs += '/XF'
        foreach ($rel in $KeepFiles) { $robocopyArgs += (Join-Path $Source $rel), (Join-Path $Destination $rel) }
    }
    foreach ($rel in $KeepDirs + $KeepFiles) { Write-Host "  keeping $rel" }
    $ErrorActionPreference = 'Continue'
    & robocopy @robocopyArgs
    # robocopy exit codes 0-7 mean success
    if ($LASTEXITCODE -ge 8) { throw "robocopy $Source -> $Destination failed with exit code $LASTEXITCODE" }
    $global:LASTEXITCODE = 0
}

function Resolve-ConfigPath([string]$Path) {
    if ([System.IO.Path]::IsPathRooted($Path)) { return $Path }
    return [System.IO.Path]::GetFullPath((Join-Path $configDir $Path))
}

# Existing files under $Root matching the (wildcard) patterns, as paths relative to $Root
function Get-KeptFiles([string]$Root, [string[]]$Patterns) {
    foreach ($pattern in @($Patterns | Where-Object { $_ })) {
        $dir = Split-Path $pattern -Parent
        Get-Item -Path (Join-Path $Root $pattern) -ErrorAction SilentlyContinue |
            Where-Object { -not $_.PSIsContainer } |
            ForEach-Object { if ($dir) { Join-Path $dir $_.Name } else { $_.Name } }
    }
}

# Prints the branch/commit being deployed
function Show-Source([string]$Path) {
    $ErrorActionPreference = 'Continue'
    $branch = (& git -C $Path rev-parse --abbrev-ref HEAD 2>$null)
    if ($LASTEXITCODE -ne 0) { Write-Host "source : $Path (not a git repo)"; $global:LASTEXITCODE = 0; return }
    $commit = (& git -C $Path log -1 --format='%h %s')
    Write-Host "source : $Path"
    Write-Host "branch : $branch @ $commit"
    if (& git -C $Path status --porcelain) {
        Write-Warning 'This repo has uncommitted changes; they will be deployed too'
    }
}

# Walks up from $Start to the first folder that holds a package.json
function Find-RepoRoot([string]$Start) {
    $dir = Get-Item -LiteralPath $Start
    while ($dir) {
        if (Test-Path (Join-Path $dir.FullName 'package.json')) { return $dir.FullName }
        $dir = $dir.Parent
    }
    throw "Could not find a package.json above $Start; set 'Repo' in the config or pass -Repo"
}

function Get-PackageJson([string]$Root) {
    $path = Join-Path $Root 'package.json'
    if (-not (Test-Path $path)) { throw "package.json not found in $Root; is this the frontend repo?" }
    return Get-Content $path -Raw | ConvertFrom-Json
}

# npm / pnpm / yarn, from the lock file that is present
function Get-PackageManager([string]$Root) {
    if (Test-Path (Join-Path $Root 'pnpm-lock.yaml')) { return @{ Install = 'pnpm install'; Run = 'pnpm run'; Lock = 'pnpm-lock.yaml' } }
    if (Test-Path (Join-Path $Root 'yarn.lock')) { return @{ Install = 'yarn install'; Run = 'yarn run'; Lock = 'yarn.lock' } }
    return @{ Install = 'npm install'; Run = 'npm run'; Lock = 'package-lock.json' }
}

# Build output folder, in this order:
#   --output-path in the build script  ->  outputPath in angular.json  ->  dist
# Angular 17+ puts the browser bundle in an extra 'browser' subfolder.
function Find-BuildOutput([string]$Root, $PackageJson) {
    $candidates = @()
    $buildScript = $null
    if ($PackageJson.scripts) { $buildScript = $PackageJson.scripts.build }
    if ($buildScript -and $buildScript -match '--output-path[= ]+([^\s"]+)') { $candidates += $Matches[1] }

    $angularJson = Join-Path $Root 'angular.json'
    if (Test-Path $angularJson) {
        $ng = Get-Content $angularJson -Raw | ConvertFrom-Json
        foreach ($project in $ng.projects.PSObject.Properties) {
            $options = $project.Value.architect.build.options
            if (-not $options) { continue }
            $outputPath = $options.outputPath
            if ($outputPath -is [string]) { $candidates += $outputPath }
            elseif ($outputPath -and $outputPath.base) { $candidates += $outputPath.base }
        }
    }
    $candidates += 'dist'

    foreach ($candidate in $candidates) {
        $full = [System.IO.Path]::GetFullPath((Join-Path $Root ($candidate -replace '/', '\')))
        if (-not (Test-Path $full)) { continue }
        $browser = Join-Path $full 'browser'
        if (Test-Path (Join-Path $browser 'index.html')) { return $browser }
        if (Get-ChildItem -LiteralPath $full -File -ErrorAction SilentlyContinue | Select-Object -First 1) { return $full }
    }
    throw "Build output not found in $Root (looked for $($candidates -join ', ')); set 'OutputDir' in the config"
}

# ---------------------------------------------------------------- remote (ssh) helpers
function ConvertTo-PsLiteral($Value) {
    "'" + ([string]$Value -replace "'", "''") + "'"
}

function ConvertTo-PsArrayLiteral([string[]]$Values) {
    $items = @($Values | Where-Object { $_ })
    if ($items.Count -eq 0) { return '@()' }
    '@(' + (($items | ForEach-Object { ConvertTo-PsLiteral $_ }) -join ', ') + ')'
}

# Builds the script that runs on the server: unzip, mirror into the site, health check.
# Every value is injected as a literal, so the script needs no arguments but -Zip.
function New-RemoteDeployScript {
    param(
        [string]$Zip, [string]$Staging, [string]$Site, [string]$Target,
        [string[]]$KeepDirs, [string[]]$KeepFiles,
        [bool]$UseAppOffline, [int]$OfflineWait, [string]$HealthUrl
    )
    $header = @(
        'param([string]$Zip)'
        "if (-not `$Zip) { `$Zip = $(ConvertTo-PsLiteral $Zip) }"
        "`$staging       = $(ConvertTo-PsLiteral $Staging)"
        "`$site          = $(ConvertTo-PsLiteral $Site)"
        "`$target        = $(ConvertTo-PsLiteral $Target)"
        "`$keepDirs      = $(ConvertTo-PsArrayLiteral $KeepDirs)"
        "`$keepFiles     = $(ConvertTo-PsArrayLiteral $KeepFiles)"
        "`$useAppOffline = `$$($UseAppOffline.ToString().ToLower())"
        "`$offlineWait   = $OfflineWait"
        "`$healthUrl     = $(ConvertTo-PsLiteral $HealthUrl)"
    ) -join "`r`n"
    return $header + "`r`n" + $remoteDeployBody
}

# Runs on the server through 'powershell -File'. Mirrors $staging into $target with the same
# keep lists as a local deploy, then checks the site from the server itself.
$remoteDeployBody = @'

$ErrorActionPreference = 'Stop'
if (-not (Test-Path $zip)) { throw "Uploaded package not found: $zip" }
if (-not (Test-Path $site)) { throw "Site folder not found on the server: $site" }

if (Test-Path $staging) { Remove-Item $staging -Recurse -Force }
New-Item -ItemType Directory -Force -Path $staging | Out-Null
Add-Type -AssemblyName System.IO.Compression.FileSystem
[System.IO.Compression.ZipFile]::ExtractToDirectory($zip, $staging)
New-Item -ItemType Directory -Force -Path $target | Out-Null

# robocopy only honours a full-path exclusion on the side it names, so both sides are passed
$xd = @()
foreach ($rel in $keepDirs) {
    $xd += (Join-Path $staging $rel), (Join-Path $target $rel)
    Write-Host "  keeping $rel"
}
$xf = @()
foreach ($pattern in $keepFiles) {
    $dir = Split-Path $pattern -Parent
    Get-Item -Path (Join-Path $target $pattern) -ErrorAction SilentlyContinue |
        Where-Object { -not $_.PSIsContainer } |
        ForEach-Object {
            $rel = if ($dir) { Join-Path $dir $_.Name } else { $_.Name }
            $xf += (Join-Path $staging $rel), (Join-Path $target $rel)
            Write-Host "  keeping $rel"
        }
}

$appOffline = Join-Path $site 'app_offline.htm'
if ($useAppOffline) {
    Write-Host 'Taking site offline'
    Set-Content $appOffline '<html><body>Site is updating...</body></html>'
    # A copy into the site root must not remove the offline page mid-deploy
    if ($target -eq $site) { $xf += (Join-Path $staging 'app_offline.htm'), $appOffline }
    Start-Sleep -Seconds $offlineWait
}
try {
    Write-Host "Copying to $target"
    $rcArgs = @($staging, $target, '/MIR', '/R:5', '/W:5', '/NP', '/NFL', '/NDL')
    if ($xd.Count -gt 0) { $rcArgs += '/XD'; $rcArgs += $xd }
    if ($xf.Count -gt 0) { $rcArgs += '/XF'; $rcArgs += $xf }
    $ErrorActionPreference = 'Continue'
    & robocopy @rcArgs
    $code = $LASTEXITCODE
    $global:LASTEXITCODE = 0
    $ErrorActionPreference = 'Stop'
    # robocopy exit codes 0-7 mean success
    if ($code -ge 8) { throw "robocopy failed with exit code $code" }
} finally {
    if ($useAppOffline) {
        Write-Host 'Bringing site back online'
        Remove-Item $appOffline -Force -ErrorAction SilentlyContinue
    }
    Remove-Item $staging -Recurse -Force -ErrorAction SilentlyContinue
    Remove-Item $zip -Force -ErrorAction SilentlyContinue
}
Write-Host 'REMOTE-COPY-OK'

if ($healthUrl) {
    Write-Host "Health check $healthUrl"
    $healthy = $false
    for ($i = 1; $i -le 10 -and -not $healthy; $i++) {
        try {
            $healthy = (Invoke-WebRequest $healthUrl -UseBasicParsing -TimeoutSec 15).StatusCode -eq 200
        } catch {
            Write-Host "  attempt $i failed: $($_.Exception.Message)"
            Start-Sleep -Seconds 5
        }
    }
    if (-not $healthy) { throw "Health check failed on the server: $healthUrl" }
    Write-Host 'REMOTE-HEALTH-OK'
}
Remove-Item $PSCommandPath -Force -ErrorAction SilentlyContinue
'@

# ---------------------------------------------------------------- config
$scriptDir = if ($PSScriptRoot) { $PSScriptRoot } else { Split-Path -Parent $MyInvocation.MyCommand.Definition }
if (-not $Config) { $Config = Join-Path $scriptDir 'deploy.config.psd1' }
if (Test-Path $Config) {
    $Config = (Resolve-Path $Config).Path
    $configDir = Split-Path $Config -Parent
    $cfg = Import-PowerShellDataFile $Config
} else {
    if ($PSBoundParameters.ContainsKey('Config')) { throw "Config file not found: $Config" }
    Write-Warning "No config file at $Config; using the command line and repo detection only"
    $configDir = $scriptDir
    $cfg = @{}
}

if ($Transport) { $cfg.Transport = $Transport }
if ($PSBoundParameters.ContainsKey('Server')) { $cfg.Server = $Server }
if ($PSBoundParameters.ContainsKey('SitePath')) { $cfg.SitePath = $SitePath }
if ($PSBoundParameters.ContainsKey('TargetSubdir')) { $cfg.TargetSubdir = $TargetSubdir }
if ($PSBoundParameters.ContainsKey('Port')) { $cfg.Port = $Port }
if ($PSBoundParameters.ContainsKey('Repo')) { $cfg.Repo = $Repo }
if ($OfflineWaitSeconds -ge 0) { $cfg.OfflineWaitSeconds = $OfflineWaitSeconds }

if (-not $BuildOnly) {
    foreach ($key in 'Server', 'SitePath') {
        if (-not (Get-Setting $cfg $key $null)) { throw "'$key' is missing in $Config (or pass -$key)" }
    }
}

$repoRoot = Get-Setting $cfg 'Repo' $null
if ($repoRoot) { $repoRoot = Resolve-ConfigPath $repoRoot } else { $repoRoot = Find-RepoRoot $scriptDir }
if (-not (Test-Path $repoRoot)) { throw "Repo folder not found: $repoRoot" }
$repoRoot = (Resolve-Path $repoRoot).Path

$name = Get-Setting $cfg 'Name' (Split-Path $repoRoot -Leaf)
$workDir = Join-Path $env:LOCALAPPDATA "iis-deploy\$name"
New-Item -ItemType Directory -Force -Path $workDir | Out-Null

$targetSubdir = Get-Setting $cfg 'TargetSubdir' ''
if ($targetSubdir -eq '.') { $targetSubdir = '' }

Write-Step "Deploying frontend '$name'"
Show-Source $repoRoot

# ---------------------------------------------------------------- build
$packageJson = Get-PackageJson $repoRoot
$packageManager = Get-PackageManager $repoRoot
$installCommand = Get-Setting $cfg 'InstallCommand' $packageManager.Install
$buildCommand = Get-Setting $cfg 'BuildCommand' "$($packageManager.Run) build"
$lockFile = Get-Setting $cfg 'InstallLockFile' $packageManager.Lock
$checkDir = Get-Setting $cfg 'InstallCheckDir' 'node_modules'
if (-not (Get-Setting $cfg 'BuildCommand' $null) -and -not ($packageJson.scripts -and $packageJson.scripts.build)) {
    throw "package.json in $repoRoot has no 'build' script; set 'BuildCommand' in the config"
}

Write-Step "Building $($packageJson.name)"
Push-Location $repoRoot
try {
    if ($installCommand -and $SkipInstall) {
        if ($checkDir -and -not (Test-Path $checkDir)) {
            throw "-SkipInstall was given but '$checkDir' does not exist in $repoRoot; run once without -SkipInstall"
        }
        Write-Host "Skipping '$installCommand' (-SkipInstall)"
    } elseif ($installCommand) {
        $needInstall = $true
        $hashFile = Join-Path $workDir 'install.hash'
        $lockHash = $null
        if ($lockFile -and (Test-Path $lockFile)) {
            $lockHash = (Get-FileHash $lockFile).Hash
            $checkDirOk = (-not $checkDir) -or (Test-Path $checkDir)
            $needInstall = -not ($checkDirOk -and (Test-Path $hashFile) -and (Get-Content $hashFile) -eq $lockHash)
        }
        if ($needInstall) {
            Invoke-Shell $installCommand
            if ($lockHash) { Set-Content $hashFile $lockHash }
        } else {
            Write-Host "$lockFile unchanged, skipping '$installCommand'"
        }
    }
    Invoke-Shell $buildCommand
} finally {
    Pop-Location
}

$outputDir = Get-Setting $cfg 'OutputDir' $null
if ($outputDir) {
    $buildOut = [System.IO.Path]::GetFullPath((Join-Path $repoRoot $outputDir))
    if (-not (Test-Path $buildOut) -or -not (Get-ChildItem $buildOut -ErrorAction SilentlyContinue | Select-Object -First 1)) {
        throw "Build output not found in $buildOut"
    }
} else {
    $buildOut = Find-BuildOutput $repoRoot $packageJson
}
Write-Host "Build output: $buildOut"

if ($BuildOnly) {
    Write-Host ''
    Write-Host "Output: $buildOut"
    Write-Host 'Build finished (-BuildOnly, nothing deployed).' -ForegroundColor Green
    return
}
# ---------------------------------------------------------------- deploy
$transport = ([string](Get-Setting $cfg 'Transport' 'smb')).ToLower()
if ($transport -notin 'smb', 'ssh') { throw "'Transport' must be smb or ssh, not '$transport'" }
$useAppOffline = [bool](Get-Setting $cfg 'UseAppOffline' $false)
$offlineWait = [int](Get-Setting $cfg 'OfflineWaitSeconds' 10)
$keepDirs = @(@(Get-Setting $cfg 'KeepDirs' @()) | Where-Object { $_ })
$keepFiles = @(@(Get-Setting $cfg 'KeepFiles' @()) | Where-Object { $_ })

# Paths as seen ON the server
$sitePath = $cfg.SitePath
$targetPath = if ($targetSubdir) { Join-Path $sitePath $targetSubdir } else { $sitePath }

# Where the health check runs: 'local' = from this PC, 'server' = over SSH on the server
$healthFrom = ([string](Get-Setting $cfg 'HealthFrom' 'auto')).ToLower()
if ($healthFrom -eq 'auto') { $healthFrom = if ($transport -eq 'ssh') { 'server' } else { 'local' } }
if ($healthFrom -eq 'server' -and $transport -ne 'ssh') { throw "'HealthFrom = server' needs Transport = ssh" }
$healthEnabled = [bool](Get-Setting $cfg 'HealthCheck' $false) -and -not $SkipHealthCheck
$portPart = if ($cfg.Port -and $cfg.Port -ne 80) { ":$($cfg.Port)" } else { '' }
$healthUrl = if ($HealthUrl) { $HealthUrl } else {
    $healthHost = if ($healthFrom -eq 'server') { 'localhost' } else { $cfg.Server }
    "http://$healthHost$portPart$(Get-Setting $cfg 'HealthPath' '/')"
}

if ($transport -eq 'smb') {
    # ------------------------------------------------------------ over the admin share
    # C:\inetpub\wwwroot\app -> \\server\c$\inetpub\wwwroot\app
    $shareRoot = "\\$($cfg.Server)\$($sitePath.Substring(0, 1).ToLower())`$"
    $remoteSite = $shareRoot + $sitePath.Substring(2)
    $remoteTarget = if ($targetSubdir) { Join-Path $remoteSite $targetSubdir } else { $remoteSite }

    Write-Step "Connecting to $shareRoot"
    if (-not (Test-Path $shareRoot)) {
        if (-not $Credential) { $Credential = Get-Credential -Message "Admin account on $($cfg.Server) (e.g. $($cfg.Server)\Administrator)" }
        $password = $Credential.GetNetworkCredential().Password
        & net use $shareRoot $password "/user:$($Credential.UserName)" /persistent:no | Out-Null
        if ($LASTEXITCODE -ne 0) {
            throw "Could not connect to $shareRoot. The admin share needs TCP 445 open all the way to the server; over the internet use Transport = 'ssh' instead (see deploy.md)."
        }
    }
    New-Item -ItemType Directory -Force -Path $remoteTarget | Out-Null

    $appOffline = Join-Path $remoteSite 'app_offline.htm'
    if ($useAppOffline) {
        Write-Step 'Taking site offline'
        Set-Content $appOffline '<html><body>Site is updating...</body></html>'
    }
    try {
        if ($useAppOffline) { Start-Sleep -Seconds $offlineWait }

        Write-Step "Copying frontend to $remoteTarget"
        $xf = @(Get-KeptFiles $remoteTarget $keepFiles)
        # A copy into the site root must not remove the offline page mid-deploy
        if ($useAppOffline -and -not $targetSubdir) { $xf += 'app_offline.htm' }
        Invoke-Robocopy -Source $buildOut -Destination $remoteTarget -KeepDirs $keepDirs -KeepFiles $xf
    } finally {
        if ($useAppOffline) {
            Write-Step 'Bringing site back online'
            Remove-Item $appOffline -ErrorAction SilentlyContinue
        }
    }
} else {
    # ------------------------------------------------------------ over SSH
    $ssh = Get-Setting $cfg 'Ssh' @{}
    $sshHost = Get-Setting $ssh 'Host' $cfg.Server
    $sshUser = Get-Setting $ssh 'User' 'Administrator'
    $sshPort = [int](Get-Setting $ssh 'Port' 22)
    $sshKey = Get-Setting $ssh 'KeyFile' ''
    $sshOptions = @(@(Get-Setting $ssh 'Options' @()) | Where-Object { $_ })
    # Remote scratch folder, forward slashes for scp
    $remoteTemp = ([string](Get-Setting $ssh 'RemoteTemp' 'C:/Windows/Temp')).TrimEnd('/', '\') -replace '\\', '/'

    $sshArgs = @('-p', "$sshPort") + $sshOptions
    $scpArgs = @('-P', "$sshPort") + $sshOptions
    if ($sshKey) {
        $sshArgs += @('-i', $sshKey)
        $scpArgs += @('-i', $sshKey)
    }
    $sshTarget = '{0}@{1}' -f $sshUser, $sshHost
    $remoteZip = "$remoteTemp/$name-deploy.zip"
    $remoteScriptPath = "$remoteTemp/$name-deploy.ps1"

    # The remote command line is not quoted, so these paths must not contain spaces
    if ("$remoteZip$remoteScriptPath" -match '\s') {
        throw "'Name' and Ssh.RemoteTemp must not contain spaces (remote path: $remoteScriptPath)"
    }

    Write-Step 'Packing the build output'
    # scp keeps the file name, so name the local files exactly as they land on the server
    $zipLocal = Join-Path $workDir "$name-deploy.zip"
    $scriptLocal = Join-Path $workDir "$name-deploy.ps1"
    if (Test-Path $zipLocal) { Remove-Item $zipLocal -Force }
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    [System.IO.Compression.ZipFile]::CreateFromDirectory($buildOut, $zipLocal)
    Write-Host "  $zipLocal ($([math]::Round((Get-Item $zipLocal).Length / 1MB, 1)) MB)"

    Set-Content -Path $scriptLocal -Encoding UTF8 -Value (New-RemoteDeployScript `
            -Zip ($remoteZip -replace '/', '\') `
            -Staging "$($remoteTemp -replace '/', '\')\$name-deploy" `
            -Site $sitePath `
            -Target $targetPath `
            -KeepDirs $keepDirs `
            -KeepFiles $keepFiles `
            -UseAppOffline $useAppOffline `
            -OfflineWait $offlineWait `
            -HealthUrl $(if ($healthEnabled -and $healthFrom -eq 'server') { $healthUrl } else { '' }))

    Write-Step "Uploading to ${sshTarget}:$remoteTemp"
    Invoke-Native scp ($scpArgs + @($zipLocal, $scriptLocal, ('{0}:{1}/' -f $sshTarget, $remoteTemp)))

    # One command, so a password is asked for at most twice (scp + ssh). Use a key to avoid both.
    $remoteCommand = 'powershell -NoProfile -NonInteractive -ExecutionPolicy Bypass -File {0} -Zip {1}' -f `
        ($remoteScriptPath -replace '/', '\'), ($remoteZip -replace '/', '\')
    Write-Step "Deploying on $sshHost"
    Invoke-Native ssh ($sshArgs + @($sshTarget, $remoteCommand))
}

# ---------------------------------------------------------------- verify
if ($healthEnabled -and $healthFrom -eq 'local') {
    Write-Step "Health check $healthUrl"
    $healthy = $false
    for ($i = 1; $i -le 10 -and -not $healthy; $i++) {
        try {
            $healthy = (Invoke-WebRequest $healthUrl -UseBasicParsing -TimeoutSec 15).StatusCode -eq 200
        } catch {
            Write-Host "  attempt $i failed: $($_.Exception.Message)"
            Start-Sleep -Seconds 5
        }
    }
    if (-not $healthy) { throw "Health check failed: $healthUrl" }
}

Write-Host ''
Write-Host 'Frontend deployment finished.' -ForegroundColor Green
