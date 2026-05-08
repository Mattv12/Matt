$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$venvPython = Join-Path $repoRoot ".venv\Scripts\python.exe"
$pythonCommand = if (Test-Path $venvPython) { $venvPython } else { "python" }

Push-Location $repoRoot
try {
    Write-Host "Running backend smoke tests..." -ForegroundColor Cyan
    & $pythonCommand -m unittest discover -s backend\tests -p "test_*.py"
    if ($LASTEXITCODE -ne 0) {
        throw "Backend smoke tests failed."
    }

    Write-Host "Running frontend typecheck..." -ForegroundColor Cyan
    Push-Location (Join-Path $repoRoot "frontend")
    try {
        npm run typecheck
        if ($LASTEXITCODE -ne 0) {
            throw "Frontend typecheck failed."
        }
    }
    finally {
        Pop-Location
    }
}
finally {
    Pop-Location
}
