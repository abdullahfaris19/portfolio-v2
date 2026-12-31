# Portfolio V2.0 — Performance Baseline

## Lesson 30.1

This document records the application performance
baseline before route-level and animation optimization.

## Previous Build Measurements

| Asset | Raw size (KB) | Gzip size (KB) |
|---|---:|---:|
| Main JavaScript | 788.47 | 245.02 |
| TechnologyScene | 975.32 | 258.73 |
| Global CSS | 217.57 | 38.13 |

## Dependency Security

- Previous frontend audit: 2 moderate vulnerabilities
- Backend audit: 0 reported vulnerabilities
- Updated frontend audit: Pending verification
- Root dependency audit: Pending verification

## Measurement Configuration

- Frontend: Vite production build
- Preview URL: http://localhost:5173
- Backend: local Express server
- Database: MongoDB Atlas
- Content mode: API
- Mobile Lighthouse runs: 3 per page
- Desktop Lighthouse runs: 3 for Home
- Report aggregation: median

## Bundle Baseline

| Metric | Measured value |
|---|---|
| Total JavaScript | Pending |
| Static entry JavaScript | Pending |
| Static entry CSS | Pending |
| Static entry gzip size | Pending |
| Large JavaScript chunks | Pending |

## Lighthouse Baseline

| Page | Device | Performance | Accessibility | Best Practices | SEO |
|---|---|---:|---:|---:|---:|
| Home | Mobile | Pending | Pending | Pending | Pending |
| Projects | Mobile | Pending | Pending | Pending | Pending |
| About | Mobile | Pending | Pending | Pending | Pending |
| Velora Coffee | Mobile | Pending | Pending | Pending | Pending |
| Home | Desktop | Pending | Pending | Pending | Pending |

## Performance Targets

- Mobile performance score: 90+
- Accessibility score: 95+
- Best Practices score: 95+
- SEO score: 95+
- LCP: 2.5 seconds or less
- TBT: 200 milliseconds or less
- CLS: 0.1 or less

## Report Generation

npm run perf:build
npm run perf:bundle
npm run perf:lighthouse

Generated reports are stored locally in
frontend/reports/performance/.

The generated report directory is excluded from Git.

## Next Optimization Phase

Lesson 30.2 — Route-Based Lazy Loading
and JavaScript Code Splitting.