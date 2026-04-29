param(
    [ValidateSet("Scan", "Plan")]
    [string]$Mode = "Scan",

    [string]$Root = "C:\",

    [string]$OutputPath = ".\c-drive-cleanup-report.json",

    [int]$LargeFileThresholdGB = 1,

    [int]$TopFolders = 80,

    [int]$LargeFiles = 80
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Continue"

$cleanupTargets = @(
    [PSCustomObject]@{
        Id = "user-temp"
        Path = "$env:LOCALAPPDATA\Temp"
        Name = "Current user temp"
        Risk = "low"
        Mode = "remove-children"
        Description = "Temporary files created by installers, extractors, browsers, and apps for the current Windows user."
        Recommendation = "Usually a good first cleanup target. Close apps first, then run in dry-run mode before deletion."
    },
    [PSCustomObject]@{
        Id = "windows-temp"
        Path = "$env:WINDIR\Temp"
        Name = "Windows temp"
        Risk = "medium"
        Mode = "remove-children"
        Description = "System-level temporary files. Some entries can be locked while installers, updates, or services are running."
        Recommendation = "Clean only when Windows Update and installers are idle. Keep dry-run on first."
    },
    [PSCustomObject]@{
        Id = "windows-update-cache"
        Path = "$env:WINDIR\SoftwareDistribution\Download"
        Name = "Windows Update download cache"
        Risk = "medium"
        Mode = "remove-children"
        Description = "Downloaded Windows Update packages. This can be recreated by Windows when needed."
        Recommendation = "Clean only after updates are completed and no reboot is pending."
    },
    [PSCustomObject]@{
        Id = "thumbnail-cache"
        Path = "$env:LOCALAPPDATA\Microsoft\Windows\Explorer"
        Name = "Explorer thumbnail cache"
        Risk = "low"
        Mode = "thumbcache-only"
        Description = "Windows Explorer thumbnail database files such as thumbcache_*.db."
        Recommendation = "Low-risk cleanup. Thumbnails will be rebuilt when folders are opened again."
    },
    [PSCustomObject]@{
        Id = "crash-dumps"
        Path = "$env:LOCALAPPDATA\CrashDumps"
        Name = "User crash dumps"
        Risk = "medium"
        Mode = "remove-children"
        Description = "Crash dump files written when apps fail. They can be large but may help debugging recent crashes."
        Recommendation = "Delete only if you do not need to debug recent application crashes."
    },
    [PSCustomObject]@{
        Id = "recycle-bin"
        Path = "$Root`$Recycle.Bin"
        Name = "Recycle Bin storage"
        Risk = "low"
        Mode = "recycle-bin"
        Description = "Files already moved to the Recycle Bin."
        Recommendation = "Review the Recycle Bin before cleaning because deletion becomes much harder to undo."
    }
)

function ConvertTo-SafeFullPath {
    param([string]$Path)
    try {
        return [System.IO.Path]::GetFullPath([Environment]::ExpandEnvironmentVariables($Path))
    }
    catch {
        return $Path
    }
}

function Get-PathProfile {
    param([string]$Path)

    $normalized = (ConvertTo-SafeFullPath $Path).TrimEnd("\")
    $name = Split-Path -Leaf $normalized
    $lower = $normalized.ToLowerInvariant()

    if ($lower -match "\\windows$" -or $lower -match "\\program files( \(x86\))?$" -or $lower -match "\\programdata$") {
        return [PSCustomObject]@{
            Risk = "high"
            Description = "Core Windows or application installation area."
            Recommendation = "Do not delete manually. Uninstall apps or use official Windows cleanup tools instead."
        }
    }
    if ($lower -match "\\users$") {
        return [PSCustomObject]@{
            Risk = "high"
            Description = "User profiles, desktop files, downloads, app data, and documents."
            Recommendation = "Drill into a specific user folder first. Do not bulk delete the whole Users folder."
        }
    }
    if ($name -in @("hiberfil.sys", "pagefile.sys", "swapfile.sys", "bootmgr")) {
        return [PSCustomObject]@{
            Risk = "critical"
            Description = "Windows boot, hibernation, or virtual memory file."
            Recommendation = "Never delete manually. Change Windows settings if you know exactly what you are doing."
        }
    }
    if ($lower -match "\\windows\.old$") {
        return [PSCustomObject]@{
            Risk = "medium"
            Description = "Previous Windows installation backup."
            Recommendation = "Can be large, but use Windows Disk Cleanup or Storage Sense so rollback rules stay correct."
        }
    }
    if ($lower -match "\\downloads$|\\desktop$|\\videos$|\\pictures$") {
        return [PSCustomObject]@{
            Risk = "medium"
            Description = "Personal user content area."
            Recommendation = "Sort and review manually. Move valuable files before deleting anything."
        }
    }

    return [PSCustomObject]@{
        Risk = "medium"
        Description = "Unclassified C drive item."
        Recommendation = "Inspect contents before action. Treat as review-only unless it matches a known cache or temp path."
    }
}

function Measure-PathSafe {
    param(
        [string]$Path,
        [string]$Mode = "all"
    )

    $result = [PSCustomObject]@{
        SizeBytes = 0L
        FileCount = 0
        AccessDeniedCount = 0
        Exists = $false
    }

    if (-not (Test-Path -LiteralPath $Path)) {
        return $result
    }

    $result.Exists = $true
    $errors = @()

    try {
        $items = if ($Mode -eq "thumbcache-only") {
            Get-ChildItem -LiteralPath $Path -Force -File -Filter "thumbcache_*.db" -ErrorAction SilentlyContinue -ErrorVariable +errors
        } else {
            Get-ChildItem -LiteralPath $Path -Force -Recurse -File -ErrorAction SilentlyContinue -ErrorVariable +errors
        }

        foreach ($item in $items) {
            $result.SizeBytes += [int64]$item.Length
            $result.FileCount += 1
        }
    }
    catch {
        $result.AccessDeniedCount += 1
    }

    $result.AccessDeniedCount += $errors.Count
    return $result
}

function Get-TopFolderReport {
    param([string]$RootPath)

    $items = Get-ChildItem -LiteralPath $RootPath -Force -ErrorAction SilentlyContinue
    $rows = New-Object System.Collections.Generic.List[object]

    foreach ($item in $items) {
        $profile = Get-PathProfile -Path $item.FullName
        if ($item.PSIsContainer) {
            $measurement = Measure-PathSafe -Path $item.FullName
            $size = $measurement.SizeBytes
            $count = $measurement.FileCount
            $denied = $measurement.AccessDeniedCount
        } else {
            $size = [int64]$item.Length
            $count = 1
            $denied = 0
        }

        $rows.Add([PSCustomObject]@{
            Name = $item.Name
            Path = $item.FullName
            SizeBytes = $size
            FileCount = $count
            AccessDeniedCount = $denied
            Risk = $profile.Risk
            Description = $profile.Description
            Recommendation = $profile.Recommendation
            LastWriteTime = $item.LastWriteTimeUtc.ToString("o")
        })
    }

    return $rows | Sort-Object SizeBytes -Descending | Select-Object -First $TopFolders
}

function Get-LargeFileReport {
    param([string]$RootPath)

    $threshold = [int64]$LargeFileThresholdGB * 1GB
    $errors = @()
    $files = Get-ChildItem -LiteralPath $RootPath -Force -Recurse -File -ErrorAction SilentlyContinue -ErrorVariable +errors |
        Where-Object { $_.Length -ge $threshold } |
        Sort-Object Length -Descending |
        Select-Object -First $LargeFiles

    $rows = foreach ($file in $files) {
        $profile = Get-PathProfile -Path $file.FullName
        [PSCustomObject]@{
            Name = $file.Name
            Path = $file.FullName
            SizeBytes = [int64]$file.Length
            FileCount = 1
            AccessDeniedCount = 0
            Risk = $profile.Risk
            Description = $profile.Description
            Recommendation = $profile.Recommendation
            LastWriteTime = $file.LastWriteTimeUtc.ToString("o")
        }
    }

    return [PSCustomObject]@{
        Rows = @($rows)
        AccessDeniedCount = $errors.Count
    }
}

function Get-CleanupTargetReport {
    $rows = foreach ($target in $cleanupTargets) {
        $measurement = Measure-PathSafe -Path $target.Path -Mode $target.Mode
        [PSCustomObject]@{
            Id = $target.Id
            Name = $target.Name
            Path = $target.Path
            SizeBytes = $measurement.SizeBytes
            FileCount = $measurement.FileCount
            AccessDeniedCount = $measurement.AccessDeniedCount
            Risk = $target.Risk
            Mode = $target.Mode
            Description = $target.Description
            Recommendation = $target.Recommendation
        }
    }

    return $rows | Sort-Object SizeBytes -Descending
}

function New-CDriveReport {
    $safeRoot = ConvertTo-SafeFullPath $Root
    if (-not $safeRoot.EndsWith("\")) {
        $safeRoot = "$safeRoot\"
    }

    Write-Host "[scan] Measuring top-level C drive items. This can take several minutes on large disks..."
    $top = @(Get-TopFolderReport -RootPath $safeRoot)

    Write-Host "[scan] Looking for large files..."
    $large = Get-LargeFileReport -RootPath $safeRoot

    Write-Host "[scan] Estimating strict allowlist cleanup targets..."
    $cleanup = @(Get-CleanupTargetReport)

    $measured = ($top | Measure-Object -Property SizeBytes -Sum).Sum
    if ($null -eq $measured) { $measured = 0 }
    $denied = (($top | Measure-Object -Property AccessDeniedCount -Sum).Sum + $large.AccessDeniedCount + ($cleanup | Measure-Object -Property AccessDeniedCount -Sum).Sum)
    if ($null -eq $denied) { $denied = 0 }

    return [PSCustomObject]@{
        Schema = "disk-sweep-command-center.c-drive-report.v1"
        GeneratedAt = (Get-Date).ToUniversalTime().ToString("o")
        ComputerName = $env:COMPUTERNAME
        UserName = "$env:USERDOMAIN\$env:USERNAME"
        Root = $safeRoot
        Parameters = [PSCustomObject]@{
            LargeFileThresholdGB = $LargeFileThresholdGB
            TopFolders = $TopFolders
            LargeFiles = $LargeFiles
        }
        Summary = [PSCustomObject]@{
            MeasuredBytes = [int64]$measured
            AccessDeniedCount = [int]$denied
        }
        CleanupTargets = $cleanup
        TopFolders = $top
        LargeFiles = @($large.Rows)
    }
}

if ($Mode -eq "Plan") {
    Write-Host "Plan mode is intentionally report-only in this version. Use Mode Scan and review the exported JSON in the web UI."
}

$report = New-CDriveReport
$resolvedOutput = ConvertTo-SafeFullPath $OutputPath
$outputDir = Split-Path -Parent $resolvedOutput
if ($outputDir -and -not (Test-Path -LiteralPath $outputDir)) {
    New-Item -ItemType Directory -Force -Path $outputDir | Out-Null
}

$json = $report | ConvertTo-Json -Depth 8
[System.IO.File]::WriteAllText($resolvedOutput, $json, [System.Text.UTF8Encoding]::new($false))
Write-Host "[done] Report written to $resolvedOutput"
