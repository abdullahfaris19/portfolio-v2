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


## Lesson 30.2 — Route-Based JavaScript Code Splitting

### Implemented

- Route-level React lazy loading
- Shared dynamic import promises
- Public and admin Suspense boundaries
- Responsive loading skeletons
- Navigation-intent preloading
- Data-saving connection support
- Keyboard-accessible preloading
- Route loading error recovery
- Scroll restoration compatibility
- Existing GSAP page transitions preserved

### Automated verification

- 18 additional route-loading unit tests
- Frontend regression testing
- Backend regression testing
- ESLint verification
- Production build verification
- Vite manifest inspection
- 15 Lighthouse performance audits

### Reports

Baseline:
frontend/reports/performance/lesson-30.1/

Optimized:
frontend/reports/performance/lesson-30.2/

### Security and data preservation

Existing authentication, authorization, public API adapters,
MongoDB records and Cloudinary media remain unchanged.

### Performance results

Record the measured JavaScript and Lighthouse comparisons here.