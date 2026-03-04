$exclude = @(
    "node_modules",
    ".venv",
    "venv",
    "__pycache__",
    ".git",
    ".vscode",
    "dist",
    "coverage",
    "*.log",
    "*.pyc",
    "skillverse.db" # Exclude local DB to keep it clean
)

$source = Get-Location
$timestamp = Get-Date -Format "yyyyMMdd_HHmm"
$destination = "SkillVerse_Project_$timestamp.zip"
$tempDir = Join-Path $env:TEMP ("SkillVerse_Export_$timestamp")

Write-Host "Preparing to zip project..." -ForegroundColor Cyan
Write-Host "Source: $source"
Write-Host "Destination: $destination"
Write-Host "Excluding: $($exclude -join ', ')" -ForegroundColor Yellow

# Create temp directory
New-Item -ItemType Directory -Path $tempDir -Force | Out-Null

# Copy files excluding patterns
Get-ChildItem -Path $source -Recurse | ForEach-Object {
    $path = $_.FullName
    $relPath = $path.Substring($source.Path.Length + 1)
    
    # Check if path matches any exclude pattern
    $shouldExclude = $false
    foreach ($pattern in $exclude) {
        if ($relPath -like "*$pattern*" -or $_.Name -like "$pattern") {
            $shouldExclude = $true
            break
        }
    }
    
    if (-not $shouldExclude) {
        $destPath = Join-Path $tempDir $relPath
        if ($_.PSIsContainer) {
            New-Item -ItemType Directory -Path $destPath -Force | Out-Null
        } else {
            Copy-Item -Path $path -Destination $destPath -Force
        }
    }
}

# Zip the temp directory
Compress-Archive -Path "$tempDir\*" -DestinationPath $destination -Force

# Cleanup
Remove-Item -Path $tempDir -Recurse -Force

Write-Host "✅ Project zipped successfully: $destination" -ForegroundColor Green
