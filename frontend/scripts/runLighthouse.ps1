param(

    [ValidatePattern('^[a-zA-Z0-9][a-zA-Z0-9.-]*$')]
    [string]$Label = "lesson-30.1"

)

$ErrorActionPreference = "Stop"

# ========================================
# PROJECT CONFIGURATION
# ========================================

$projectRoot = (
    Resolve-Path (Join-Path $PSScriptRoot "..\..")
).Path

$frontendRoot = Join-Path $projectRoot "frontend"

$distDirectory = Join-Path $frontendRoot "dist"

$reportDirectory = Join-Path `
    $frontendRoot `
    "reports\performance\$Label"

$toolsDirectory = Join-Path `
    $env:LOCALAPPDATA `
    "PortfolioV2\LighthouseTools"

$packageDirectory = Join-Path `
    $toolsDirectory `
    "node_modules\lighthouse"

$packageFile = Join-Path `
    $packageDirectory `
    "package.json"

$frontendUrl = "http://localhost:5173"

$backendUrl = "http://localhost:5000"

$metadataFile = Join-Path `
    $reportDirectory `
    "lighthouse-run.json"

# ========================================
# REPORT GROUPS
# ========================================

$targets = @(

    @{
        Name = "home"
        Device = "mobile"
        Url = "$frontendUrl/"
        RequiredApis = @("/api/projects/featured")
    },

    @{
        Name = "projects"
        Device = "mobile"
        Url = "$frontendUrl/#/projects"
        RequiredApis = @("/api/projects")
    },

    @{
        Name = "about"
        Device = "mobile"
        Url = "$frontendUrl/#/about"
        RequiredApis = @(
            "/api/experiences",
            "/api/educations"
        )
    },

    @{
        Name = "case-study"
        Device = "mobile"
        Url = "$frontendUrl/#/projects/velora-coffee"
        RequiredApis = @(
            "/api/projects/velora-coffee"
        )
    },

    @{
        Name = "home"
        Device = "desktop"
        Url = "$frontendUrl/"
        RequiredApis = @("/api/projects/featured")
    }

)

$runsPerTarget = 3

$totalRuns = $targets.Count * $runsPerTarget

$completedRuns = 0

$generatedRuns = 0

$reusedRuns = 0

# ========================================
# HELPER: JSON OUTPUT
# ========================================

function Save-Json {

    param(
        [string]$Path,
        $Data
    )

    $json = $Data | ConvertTo-Json -Depth 10

    [System.IO.File]::WriteAllText(
        $Path,
        $json,
        [System.Text.UTF8Encoding]::new($false)
    )

}

# ========================================
# HELPER: FIND CHROME
# ========================================

function Find-Chrome {

    $candidates = @(

        $env:CHROME_PATH,

        "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",

        "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",

        "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"

    )

    foreach ($candidate in $candidates) {

        if (
            $candidate -and
            (Test-Path -LiteralPath $candidate -PathType Leaf)
        ) {

            return (
                Resolve-Path -LiteralPath $candidate
            ).Path

        }

    }

    throw "Google Chrome was not found. Install Chrome or configure CHROME_PATH."

}

# ========================================
# HELPER: BUILD FINGERPRINT
# ========================================

function Get-BuildFingerprint {

    param(
        [string]$Directory
    )

    $entries = @(

        Get-ChildItem `
            -LiteralPath $Directory `
            -Recurse `
            -File |

        Sort-Object FullName |

        ForEach-Object {

            $relativePath = $_.FullName.Substring(
                $Directory.Length + 1
            )

            $hash = (
                Get-FileHash `
                    -LiteralPath $_.FullName `
                    -Algorithm SHA256
            ).Hash

            "$relativePath=$hash"

        }

    )

    if ($entries.Count -eq 0) {

        throw "Production build contains no files."

    }

    $bytes = [System.Text.Encoding]::UTF8.GetBytes(
        ($entries -join "`n")
    )

    $sha = [System.Security.Cryptography.SHA256]::Create()

    try {

        return (
            [System.BitConverter]::ToString(
                $sha.ComputeHash($bytes)
            )
        ).Replace("-", "")

    }
    finally {

        $sha.Dispose()

    }

}

# ========================================
# HELPER: NORMALIZE HASH ROUTE
# ========================================

function Get-Route {

    param(
        [string]$Url
    )

    if ([string]::IsNullOrWhiteSpace($Url)) {

        throw "Missing report URL."

    }

    $uri = [System.Uri]$Url

    if (
        $uri.Scheme -ne "http" -or
        $uri.Host -ne "localhost" -or
        $uri.Port -ne 5173
    ) {

        throw "Unexpected Lighthouse origin: $Url"

    }

    if ($uri.Fragment.Length -gt 1) {

        return $uri.Fragment.Substring(1)

    }

    return $uri.AbsolutePath

}

# ========================================
# HELPER: VALIDATE REPORT
# ========================================

function Test-LighthouseReport {

    param(
        [string]$Path,
        $Target,
        [string]$ExpectedVersion
    )

    if (-not (Test-Path -LiteralPath $Path)) {

        throw "Report file is missing: $Path"

    }

    $report = Get-Content `
        -LiteralPath $Path `
        -Raw `
        -Encoding UTF8 |

        ConvertFrom-Json

    if ($report.runtimeError) {

        throw "Lighthouse runtime error: $($report.runtimeError.code)"

    }

    if (
        $report.lighthouseVersion -ne $ExpectedVersion
    ) {

        throw "Lighthouse version mismatch."

    }

    if (
        $report.configSettings.formFactor -ne $Target.Device
    ) {

        throw "Incorrect mobile or desktop configuration."

    }

    if (
        $report.configSettings.throttlingMethod -ne "simulate"
    ) {

        throw "Unexpected Lighthouse throttling configuration."

    }

    $expectedRoute = Get-Route $Target.Url

    $requestedRoute = Get-Route $report.requestedUrl

    $displayedUrl = $report.finalDisplayedUrl

    if (-not $displayedUrl) {

        $displayedUrl = $report.finalUrl

    }

    $actualRoute = Get-Route $displayedUrl

    if (
        $requestedRoute -cne $expectedRoute -or
        $actualRoute -cne $expectedRoute
    ) {

        throw "Incorrect audited route. Expected $expectedRoute, received $actualRoute."

    }

    # Validate all four category scores.

    $categories = @(

        "performance",
        "accessibility",
        "best-practices",
        "seo"

    )

    foreach ($category in $categories) {

        $categoryResult = $report.categories.$category

        if ($null -eq $categoryResult) {

            throw "Missing Lighthouse category: $category"

        }

        $score = $categoryResult.score

        if (
            $null -eq $score -or
            $score -lt 0 -or
            $score -gt 1
        ) {

            throw "Invalid Lighthouse score: $category"

        }

    }

    # Check the public content API requests.
    # Expected anonymous authentication responses
    # are not treated as public content failures.

    $successfulPaths = @()

    foreach (
        $request in @(
            $report.audits.'network-requests'.details.items
        )
    ) {

        if (-not $request.url) {

            continue

        }

        try {

            $requestUri = [System.Uri]$request.url

        }
        catch {

            continue

        }

        if (
            $requestUri.Host -notin @(
                "localhost",
                "127.0.0.1"
            ) -or
            $requestUri.Port -ne 5000
        ) {

            continue

        }

        $requestPath = $requestUri.AbsolutePath.TrimEnd("/")

        if (
            $requestPath -notmatch '^/api/(projects|skills|experiences|educations)(/|$)'
        ) {

            continue

        }

        if ($request.statusCode -ge 400) {

            throw "Public API failure: $requestPath returned HTTP $($request.statusCode)."

        }

        if (
            $request.statusCode -ge 200 -and
            $request.statusCode -lt 300
        ) {

            $successfulPaths += $requestPath

        }

    }

    foreach ($requiredApi in $Target.RequiredApis) {

        if ($requiredApi -notin $successfulPaths) {

            throw "Required dynamic content request was not verified: $requiredApi"

        }

    }

    return [PSCustomObject]@{

        Performance = [Math]::Round(
            $report.categories.performance.score * 100
        )

        Accessibility = [Math]::Round(
            $report.categories.accessibility.score * 100
        )

        BestPractices = [Math]::Round(
            $report.categories.'best-practices'.score * 100
        )

        SEO = [Math]::Round(
            $report.categories.seo.score * 100
        )

    }

}

# ========================================
# START AUTOMATION
# ========================================

$previousChromePath = $env:CHROME_PATH

Push-Location $projectRoot

try {

    Write-Host ""
    Write-Host "===================================" -ForegroundColor Cyan
    Write-Host "Portfolio V2 Automated Lighthouse"
    Write-Host "===================================" -ForegroundColor Cyan
    Write-Host "Report label: $Label"
    Write-Host "Required measurements: $totalRuns"
    Write-Host ""

    # ====================================
    # VERIFY TOOLS
    # ====================================

    if (-not (Test-Path -LiteralPath $packageFile)) {

        throw "Lighthouse CLI is not installed in the tooling directory."

    }

    $package = Get-Content `
        -LiteralPath $packageFile `
        -Raw |
        ConvertFrom-Json

    $lighthouseVersion = $package.version

    $cliPath = Join-Path `
        $packageDirectory `
        $package.bin.lighthouse

    if (-not (Test-Path -LiteralPath $cliPath)) {

        throw "Lighthouse CLI entry point not found."

    }

    $chromePath = Find-Chrome

    $env:CHROME_PATH = $chromePath

    $chromeVersion = (
        Get-Item -LiteralPath $chromePath
    ).VersionInfo.ProductVersion

    Write-Host "[PASS] Lighthouse $lighthouseVersion" -ForegroundColor Green
    Write-Host "[PASS] Chrome $chromeVersion" -ForegroundColor Green

    # ====================================
    # VERIFY BACKEND
    # ====================================

    $health = Invoke-RestMethod `
        -Uri "$backendUrl/api/health/ready" `
        -TimeoutSec 20

    if (
        -not $health.success -or
        -not $health.data.database.connected -or
        -not $health.data.database.reachable
    ) {

        throw "Backend database is not ready."

    }

    Write-Host "[PASS] Backend and database ready" -ForegroundColor Green

    # ====================================
    # VERIFY PRODUCTION BUILD
    # ====================================

    $indexFile = Join-Path `
        $distDirectory `
        "index.html"

    if (-not (Test-Path -LiteralPath $indexFile)) {

        throw "Production build missing. Run npm.cmd run perf:build."

    }

    $preview = Invoke-WebRequest `
        -Uri "$frontendUrl/" `
        -UseBasicParsing `
        -TimeoutSec 20

    if (
        $preview.StatusCode -ne 200 -or
        $preview.Content -match '/@vite/client'
    ) {

        throw "Expected a production preview, not the Vite dev server."

    }

    $localIndex = Get-Content `
        -LiteralPath $indexFile `
        -Raw `
        -Encoding UTF8

    $entryScript = [regex]::Match(
        $localIndex,
        'src="([^"]+\.js)"'
    )

    if (
        -not $entryScript.Success -or
        -not $preview.Content.Contains(
            $entryScript.Groups[1].Value
        )
    ) {

        throw "Preview does not match the current production build."

    }

    Write-Host "[PASS] Production preview verified" -ForegroundColor Green

    # ====================================
    # VERIFY PUBLISHED CONTENT
    # ====================================

    & node frontend/scripts/checkPublicContent.js

    if ($LASTEXITCODE -ne 0) {

        throw "Public content diagnostics failed."

    }

    # ====================================
    # PREPARE REPORT DIRECTORY
    # ====================================

    New-Item `
        -ItemType Directory `
        -Path $reportDirectory `
        -Force | Out-Null

    $buildFingerprint = Get-BuildFingerprint `
        -Directory $distDirectory

    $metadata = [ordered]@{

        schemaVersion = 1

        label = $Label

        mode = "cli-headless"

        lighthouseVersion = $lighthouseVersion

        chromeVersion = $chromeVersion

        buildFingerprint = $buildFingerprint

        throttlingMethod = "simulate"

        runsPerTarget = $runsPerTarget

        createdAt = (Get-Date).ToUniversalTime().ToString("o")

    }

    # ====================================
    # PROTECT EXISTING BASELINE
    # ====================================

    if (Test-Path -LiteralPath $metadataFile) {

        $previousMetadata = Get-Content `
            -LiteralPath $metadataFile `
            -Raw |
            ConvertFrom-Json

        $comparisonFields = @(

            "schemaVersion",
            "label",
            "mode",
            "lighthouseVersion",
            "chromeVersion",
            "buildFingerprint",
            "throttlingMethod",
            "runsPerTarget"

        )

        foreach ($field in $comparisonFields) {

            if (
                $previousMetadata.$field -ne $metadata[$field]
            ) {

                throw "Existing baseline configuration changed: $field. Do not mix measurements."

            }

        }

        Write-Host "[PASS] Existing automation baseline verified" -ForegroundColor Green

    }
    else {

        # Do not mix manual reports
        # with new automated reports.

        foreach ($target in $targets) {

            for (
                $run = 1;
                $run -le $runsPerTarget;
                $run++
            ) {

                $existingName = "$($target.Name)-$($target.Device)-$run.json"

                $existingPath = Join-Path `
                    $reportDirectory `
                    $existingName

                if (Test-Path -LiteralPath $existingPath) {

                    throw "Existing report found without automation metadata: $existingName. Back up the earlier report before starting."

                }

            }

        }

        Save-Json `
            -Path $metadataFile `
            -Data $metadata

        Write-Host "[PASS] New automation baseline created" -ForegroundColor Green

    }

    # ====================================
    # RUN ALL LIGHTHOUSE AUDITS
    # ====================================

    foreach ($target in $targets) {

        for (
            $run = 1;
            $run -le $runsPerTarget;
            $run++
        ) {

            $filename = "$($target.Name)-$($target.Device)-$run.json"

            $outputPath = Join-Path `
                $reportDirectory `
                $filename

            $currentRun = $completedRuns + 1

            Write-Host ""
            Write-Host "-----------------------------------" -ForegroundColor Cyan
            Write-Host "Measurement $currentRun of $totalRuns"
            Write-Host "Page: $($target.Name)"
            Write-Host "Device: $($target.Device)"
            Write-Host "Run: $run"
            Write-Host "-----------------------------------" -ForegroundColor Cyan

            # Resume valid completed measurements.

            if (Test-Path -LiteralPath $outputPath) {

                $scores = Test-LighthouseReport `
                    -Path $outputPath `
                    -Target $target `
                    -ExpectedVersion $lighthouseVersion

                $reusedRuns++

                Write-Host "[REUSED] $filename" -ForegroundColor Yellow

            }
            else {

                # Save to a temporary filename first.
                # Promote it only after validation.

                $uniqueId = [Guid]::NewGuid().ToString("N")

                $pendingPath = Join-Path `
                    $reportDirectory `
                    "$filename.$uniqueId.pending.json"

                $cliArguments = @(

                    $target.Url,

                    "--output=json",

                    "--output-path=$pendingPath",

                    "--only-categories=performance,accessibility,best-practices,seo",

                    "--chrome-flags=--headless",

                    "--throttling-method=simulate",

                    "--quiet"

                )

                # Default Lighthouse configuration
                # emulates a mobile device.

                if ($target.Device -eq "desktop") {

                    $cliArguments += "--preset=desktop"

                }

                & node $cliPath @cliArguments

                if ($LASTEXITCODE -ne 0) {

                    throw "Lighthouse execution failed for $filename."

                }

                $scores = Test-LighthouseReport `
                    -Path $pendingPath `
                    -Target $target `
                    -ExpectedVersion $lighthouseVersion

                Move-Item `
                    -LiteralPath $pendingPath `
                    -Destination $outputPath

                $generatedRuns++

                Write-Host "[SAVED] $filename" -ForegroundColor Green

            }

            $scores | Format-List

            $completedRuns++

            $percent = [Math]::Round(
                ($completedRuns / $totalRuns) * 100
            )

            Write-Progress `
                -Activity "Automated Lighthouse baseline" `
                -Status "$completedRuns of $totalRuns complete" `
                -PercentComplete $percent

            if ($completedRuns -lt $totalRuns) {

                Start-Sleep -Seconds 3

            }

        }

    }

    Write-Progress `
        -Activity "Automated Lighthouse baseline" `
        -Completed

    # ====================================
    # GENERATE MEDIAN SUMMARY
    # ====================================

    Write-Host ""
    Write-Host "Generating Lighthouse summary..." -ForegroundColor Cyan

    & node `
        frontend/scripts/performanceBaseline.js `
        lighthouse `
        $Label

    if ($LASTEXITCODE -ne 0) {

        throw "Lighthouse summary generation failed."

    }

    $summaryFile = Join-Path `
        $reportDirectory `
        "lighthouse-summary.json"

    if (-not (Test-Path -LiteralPath $summaryFile)) {

        throw "Lighthouse summary file was not generated."

    }

    Write-Host ""
    Write-Host "===================================" -ForegroundColor Green
    Write-Host "LIGHTHOUSE AUTOMATION COMPLETED"
    Write-Host "===================================" -ForegroundColor Green

    Write-Host "New reports: $generatedRuns"
    Write-Host "Reused reports: $reusedRuns"
    Write-Host "Completed reports: $completedRuns/$totalRuns"
    Write-Host "Summary: $summaryFile"

}
finally {

    if ($null -eq $previousChromePath) {

        Remove-Item Env:CHROME_PATH `
            -ErrorAction SilentlyContinue

    }
    else {

        $env:CHROME_PATH = $previousChromePath

    }

    Pop-Location

}