## Automated Lighthouse Testing

Lighthouse CLI is installed separately from application dependencies.

Run the automated baseline with:

powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "frontend/scripts/runLighthouse.ps1"

The automation generates:

- 3 mobile Home measurements
- 3 mobile Projects measurements
- 3 mobile About measurements
- 3 mobile case study measurements
- 3 desktop Home measurements

Reports are validated before being saved.

The final summary uses the median of three runs for each page
and device combination.

Generated reports remain local and are excluded from Git.