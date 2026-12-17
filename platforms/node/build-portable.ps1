param(
    [string]$OutputDirectory = "$PSScriptRoot\dist\CodingChampions-Portable",
    [switch]$WithoutPython,
    [string]$PythonExecutable = ""
)

$ErrorActionPreference = "Stop"
$node = Get-Command node -ErrorAction Stop
$repoRoot = (Resolve-Path "$PSScriptRoot\..\..").Path

if (Test-Path -LiteralPath $OutputDirectory) {
    throw "Output already exists: $OutputDirectory. Remove it or select a new output directory."
}

New-Item -ItemType Directory -Path "$OutputDirectory\runtime" -Force | Out-Null
New-Item -ItemType Directory -Path "$OutputDirectory\platforms\node" -Force | Out-Null

Copy-Item -LiteralPath $node.Source -Destination "$OutputDirectory\runtime\node.exe"
Copy-Item -LiteralPath "$PSScriptRoot\server.js" -Destination "$OutputDirectory\platforms\node\server.js"
Copy-Item -LiteralPath "$PSScriptRoot\python_runner.py" -Destination "$OutputDirectory\platforms\node\python_runner.py"
Copy-Item -LiteralPath "$PSScriptRoot\package.json" -Destination "$OutputDirectory\platforms\node\package.json"
Copy-Item -LiteralPath "$PSScriptRoot\start.cmd" -Destination $OutputDirectory

if (-not $WithoutPython) {
    $pythonPath = if ($PythonExecutable) { (Resolve-Path -LiteralPath $PythonExecutable).Path } else { (Get-Command python -ErrorAction Stop).Source }
    $pythonHome = (& $pythonPath -c "import sys; print(sys.base_prefix)").Trim()
    $pythonTarget = "$OutputDirectory\runtime\python"
    New-Item -ItemType Directory -Path $pythonTarget -Force | Out-Null

    Copy-Item -LiteralPath $pythonPath -Destination "$pythonTarget\python.exe"
    Get-ChildItem -LiteralPath $pythonHome -File |
        Where-Object { $_.Name -like "python*.dll" -or $_.Name -like "vcruntime*.dll" } |
        Copy-Item -Destination $pythonTarget
    if (Test-Path -LiteralPath "$pythonHome\DLLs") {
        Copy-Item -LiteralPath "$pythonHome\DLLs" -Destination "$pythonTarget\DLLs" -Recurse
    }

    $excluded = @(
        "$pythonHome\Lib\site-packages",
        "$pythonHome\Lib\test",
        "$pythonHome\Lib\tkinter",
        "$pythonHome\Lib\idlelib",
        "$pythonHome\Lib\ensurepip",
        "$pythonHome\Lib\turtledemo"
    )
    $libSource = "$pythonHome\Lib"
    $libTarget = "$pythonTarget\Lib"
    Get-ChildItem -LiteralPath $libSource -Recurse -File | Where-Object {
        $file = $_.FullName
        -not ($excluded | Where-Object { $file.StartsWith($_, [StringComparison]::OrdinalIgnoreCase) })
    } | ForEach-Object {
        $relative = $_.FullName.Substring($libSource.Length).TrimStart("\")
        $destination = Join-Path $libTarget $relative
        $directory = Split-Path -Parent $destination
        if (-not (Test-Path -LiteralPath $directory)) {
            New-Item -ItemType Directory -Path $directory -Force | Out-Null
        }
        Copy-Item -LiteralPath $_.FullName -Destination $destination
    }
    Write-Host "Bundled restricted Python runtime from: $pythonHome"
}

$appFiles = @("data.js", "script.js", "style.css", "challenge.html", "projects.html", "profile.html", "shop.html", "index.html")
foreach ($file in $appFiles) { Copy-Item -LiteralPath "$repoRoot\$file" -Destination $OutputDirectory }
Copy-Item -LiteralPath "$repoRoot\styles" -Destination "$OutputDirectory\styles" -Recurse
Copy-Item -LiteralPath "$repoRoot\v2" -Destination "$OutputDirectory\v2" -Recurse

Write-Host "Portable Windows folder created at: $OutputDirectory"
Write-Host "Copy that folder to another Windows computer and double-click start.cmd."