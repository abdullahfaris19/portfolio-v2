# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.


## Lesson 04 — Routing and Shared Layouts

- React Router with HashRouter
- Shared public header and footer
- Responsive navigation foundation
- Home, Projects and About pages
- Dynamic project case study routes
- Custom 404 page
- Admin portal foundation
- Development-only design preview
- Reusable navigation buttons
- Scroll position management


## Lesson 05 — Premium Animated Header

Implemented a responsive navigation system featuring:

- Floating glassmorphism header
- GSAP entrance animations
- Animated active-page indicator
- Scroll-aware header styling
- Responsive mobile navigation
- Animated hamburger button
- GitHub and LinkedIn integration
- Contact section navigation
- Keyboard accessibility
- Reduced-motion support
- Reusable navigation components


## Lesson 06 — Global Theme System

Implemented a responsive light and dark mode system.

Features:

- React Context theme management
- Reusable ThemeProvider
- Custom useTheme hook
- Animated GSAP theme toggle
- LocalStorage preference persistence
- Operating system theme detection
- Initial theme flash prevention
- Dynamic browser theme colour
- Desktop and mobile theme controls
- Theme-compatible AF personal branding
- Keyboard accessibility
- Reduced-motion support


## Lesson 07 — Premium Animated Hero

Implemented a premium responsive hero section
for the Abdullah Faris developer portfolio.

### Features

- Borderless opportunity status indicator
- Pulsing emerald status dot
- Cinematic GSAP text reveal animations
- Animated gradient typography
- CSS 3D rotating technology cube
- Six technology-themed cube faces
- Floating technology badges
- Mouse-responsive parallax
- Decorative orbital rings and particles
- Animated background grid
- Animation pause and resume controls
- Social media integration
- Smooth scroll navigation
- Light and dark mode compatibility
- Responsive mobile layout
- Reduced-motion accessibility

### Components

- Hero
- HeroContent
- HeroVisual
- TechCube
- HeroBackground
- ScrollIndicator

The CSS 3D visual provides the foundation for
the interactive Three.js scene in Lesson 08.


## Lesson 08 — Interactive 3D Elements

Implemented a real interactive 3D technology
cube using Three.js, React Three Fiber and Drei.

### Features

- Real WebGL 3D rendering
- Rounded technology cube geometry
- Glossy emerald materials
- Six programming technology icons
- Cinematic scene lighting
- Automatic camera rotation
- Smooth floating animation
- Drag-to-rotate interaction
- Pause and resume controls
- Light and dark mode compatibility
- Reduced-motion accessibility
- CSS fallback for unsupported devices
- Lazy loading and Suspense
- Viewport visibility optimization
- Browser tab visibility optimization
- Improved opportunity status pulse

### Technologies

- Three.js
- React Three Fiber
- Drei
- React Icons
- React Suspense
- IntersectionObserver API
- Page Visibility API



## Lesson 09 — Animated Technology Stack

Implemented an interactive technology stack
section with animated brand icons and
categorized technology filtering.

### Features

- 18 technologies across five categories
- Centralized technology data
- Interactive category filtering
- Dynamic technology result counter
- GSAP ScrollTrigger entrance animations
- Staggered filter transitions
- Magnetic icon hover effects
- Mouse-responsive card spotlights
- Animated hero technology orbit
- Counter-rotating technology badges
- Shared pause and resume controls
- Viewport and tab visibility detection
- Responsive technology grid
- Light and dark mode compatibility
- Reduced-motion accessibility

### Components

- TechnologyStack
- TechnologyCard
- TechnologyFilters
- TechnologyIcon
- HeroTechOrbit

Technology data is stored separately to
support future MongoDB and admin dashboard
integration.


## Lesson 10 — Bento Grid and Featured Projects

Implemented a responsive project showcase
using a premium Bento Grid layout.

### Features

- Centralized project data
- Dynamic featured project selection
- Featured project ordering
- Responsive Bento Grid
- Reusable project cards
- Project screenshot support
- Labelled fallback illustrations
- Lazy-loaded WebP images
- GSAP scroll reveal animations
- Interactive 3D card tilt
- Mouse-responsive spotlight
- Image zoom and shine effects
- Dynamic project status indicators
- Technology tags
- Project case study navigation
- Conditional GitHub and live demo links
- Light and dark mode compatibility
- Reduced-motion accessibility

### Components

- FeaturedProjects
- ProjectCard
- ProjectPreview
- ProjectStatus

### Project Images

Project screenshots are stored in:

frontend/public/images/projects/

The project data structure is prepared
for future MongoDB and CMS integration.



## Lesson 11 — Projects Page and Filtering

Implemented a premium interactive project
gallery using reusable project components.

### Features

- Responsive Projects page
- Animated page introduction
- Dynamic project statistics
- Real-time project search
- Category filtering
- Technology filtering
- Combined search and filters
- Featured-first sorting
- Alphabetical sorting
- Grid and list layouts
- Dynamic results counter
- Removable active filter chips
- Reset filters functionality
- Custom empty results state
- GSAP gallery animations
- URL-based filter persistence
- Browser navigation support
- Light and dark mode compatibility
- Keyboard accessibility
- Reduced-motion support

### New Components

- ProjectsHeader
- ProjectFilters
- ProjectResults
- ProjectGallery
- ProjectsEmptyState

### Hooks and Utilities

- useProjectFilters
- projectFilters.js

### Reused Components

- ProjectCard
- ProjectPreview
- ProjectStatus

### URL Parameters

- q: Search query
- category: Project category
- tech: Technology
- sort: Sorting method
- view: Gallery layout

The project gallery uses centralized mock
data and is prepared for future backend
and CMS integration.



## Lesson 12 — Project Case Studies

Implemented dynamic and responsive project
case study pages for the portfolio.

### Projects

- Inventory and Warehouse Management
- Velora Coffee
- Thaibah Center
- Studio Management System

### Features

- Dynamic slug-based project details
- Premium animated case study hero
- Project metadata and technology tags
- Project overview, problem and solution
- Feature Bento Grid
- Development status indicators
- Dynamic architecture diagrams
- Screenshot gallery
- Accessible native dialog image lightbox
- Keyboard image navigation
- Technology stack breakdown
- Development timeline
- Challenges and solutions
- Learning outcomes
- Sticky section navigation
- Active section tracking
- Reading progress indicator
- Previous and next project navigation
- GSAP scroll-triggered animations
- Light and dark mode compatibility
- Reduced-motion support
- Responsive layouts
- Invalid project fallback
- Future case study fallback

### Data Structure

Project summaries remain in projects.js.

Detailed project content is maintained
in caseStudies.js.

Both data sources are connected using
the unique project slug.

### Screenshot Assets

Screenshots are stored under:

frontend/public/projects/case-studies/

Gallery entries are configured in
caseStudies.js after actual screenshots
are prepared.

### Development Status

Implemented and planned functionality
are documented separately.

The case study data remains local and
is prepared for future CMS integration.



## Lesson 13 — About and Education

Implemented a responsive, animated About page featuring:

- Professional introduction and personal biography.
- Profile photograph with monogram fallback.
- Reusable personal profile and education data.
- Interactive strengths Bento Grid.
- GSAP-powered magnetic icons and spotlight effects.
- Animated education timeline.
- Qualifications and academic achievements.
- Career goals and professional interests.
- Email, GitHub and LinkedIn integration.
- Responsive light and dark mode support.
- Reduced-motion accessibility support.
- Existing contact anchor compatibility.

### Technologies

React, GSAP, ScrollTrigger, Lucide React, React Icons and CSS.

### Data structure

- `frontend/src/data/profile.js`
- `frontend/src/data/education.js`

The data is currently stored locally and structured for future backend and admin dashboard integration.

### Route

`/#/about`

### Feature branch

`feature/about-education`

## Lesson 14 — Internship Experience Timeline

Implemented a responsive professional experience section within the existing About page.

### Features

- Data-driven professional experience timeline.
- Big Brains full-stack development internship profile.
- Organization logo with initials fallback.
- Internship duration and status indicators.
- Related portfolio project case study integration.
- Expandable experience cards with GSAP animations.
- Internship responsibilities and learning outcomes.
- Development milestones and calculated milestone progress.
- Technology badges and professional skills.
- Separation of completed work and planned development.
- Responsive light and dark mode support.
- Keyboard accessibility and reduced-motion support.
- ScrollTrigger position recalculation after card expansion.

### Technologies

React, GSAP, ScrollTrigger, Lucide React, React Icons and CSS.

### Data source

`frontend/src/data/experience.js`

Experience records are currently stored locally and structured for future backend and admin dashboard integration.

### Route

`/#/about#experience`

### Feature branch

`feature/experience-timeline`

### Privacy

Private internship repository links and confidential business information are not included in the public portfolio.

## Lesson 15 — CV and Social Links

Implemented a professional profile section within the existing About page.

### Features

- Downloadable PDF curriculum vitae.
- Native PDF resume preview modal.
- Animated CSS document illustration.
- PDF availability and file signature checking.
- Resume file metadata and availability indicators.
- GitHub and LinkedIn profile cards.
- Email integration and clipboard functionality.
- Optional Fiverr profile support.
- Centralized personal profile configuration.
- GSAP and ScrollTrigger entrance animations.
- Responsive light and dark mode support.
- Keyboard accessibility and reduced-motion support.
- Graceful handling of unavailable resume files.

### Configuration

`frontend/src/config/profile.js`

Personal profile information, resume settings and social links are maintained through a centralized configuration file.

### Resume location

`frontend/public/documents/abdullah-faris-cv.pdf`

Replace this file to update the downloadable resume.

### Route

`/#/about#professional-profile`

### Feature branch

`feature/cv-social-links`

### Technologies

React, GSAP, ScrollTrigger, Lucide React, React Icons, CSS, Fetch API, Clipboard API and the native HTML dialog element.

### Future integration

Profile and resume configuration will be connected to the backend and admin dashboard in upcoming lessons.

### Contact Form

- Responsive contact form with reusable components.
- Client-side validation and accessible error messages.
- Inquiry categories for internships, employment,
  freelance projects and collaborations.
- Message character counter and submission loading state.
- GSAP animations and light/dark theme support.
- Centralized professional contact information.
- Simulated contact service for frontend development.
- Express API and MongoDB integration planned for Lesson 25.

Note: Contact form submissions are currently simulated.
No messages are transmitted or stored.

### Motion and Animation System

- GSAP-powered page entrance transitions.
- Global scroll progress indicator.
- Floating back-to-top button with circular progress.
- Reusable scroll reveal component.
- Centralized animation configuration.
- Route-aware scroll management.
- Browser history scroll restoration.
- Reduced-motion accessibility support.
- Responsive light and dark theme styling.
- Animation and event listener cleanup.
- RequestAnimationFrame-based scroll updates.



## Backend Architecture

The backend is built with Node.js and Express.js
using a modular REST API architecture.

### Backend Features

- Centralized environment validation using Zod.
- Standardized API responses and errors.
- Global error-handling middleware.
- Helmet HTTP security headers.
- Configurable CORS origin validation.
- API rate limiting.
- Request body size protection.
- Centralized API routing.
- Graceful server shutdown.
- Native Node.js watch mode.
- Automated integration and unit testing.

### Available API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | / | Backend welcome response |
| GET | /api | API information |
| GET | /api/health | Application health status |

### Backend Testing

Run from the project root:

npm run test:backend

Run from the backend directory:

npm test

The test suite covers API responses, CORS,
security headers, malformed requests, request
size limits, rate limiting and utility classes.

### Database

MongoDB Atlas integration is planned for Lesson 19.


## MongoDB Atlas Integration

Portfolio V2.0 uses MongoDB Atlas as its cloud database
and Mongoose as its Object Data Modeling library.

### Database Features

- Secure environment-based database configuration
- Centralized Mongoose connection management
- Configurable connection pooling
- Database connection timeout handling
- Database health and readiness checks
- Graceful database disconnection
- Automated database unit tests
- Independent live database diagnostics
- Frontend API and database status monitoring

### Environment Variables

| Variable | Description |
|---|---|
| MONGODB_URI | MongoDB Atlas connection URI |
| MONGODB_DB_NAME | Application database name |
| MONGODB_MAX_POOL_SIZE | Maximum connection pool size |
| MONGODB_SERVER_SELECTION_TIMEOUT_MS | Connection timeout |

Create backend/.env using backend/.env.example.

Never commit actual database credentials.

### Database Health Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/health | API health and database connection status |
| GET | /api/health/ready | Database reachability and API readiness |

The readiness endpoint returns HTTP 200 when the
database is ready and HTTP 503 when unavailable.

### Database Diagnostics

Run a live MongoDB connection check:

```bash
npm run db:check
```

Run automated backend tests:

```bash
npm run test:backend
```

Automated tests do not require a live MongoDB connection.

### Database Security

- Database credentials are stored in ignored .env files.
- Database users should follow least-privilege access.
- MongoDB Atlas network access should be restricted.
- Sensitive connection strings must not appear in logs.

### Development Progress

Lesson 19: MongoDB Atlas integration.


## Database Models

Portfolio V2.0 uses Mongoose schemas to manage
dynamic portfolio content in MongoDB Atlas.

### Collections

| Collection | Purpose |
|---|---|
| projects | Portfolio projects and case studies |
| skills | Technical skills and categories |
| experiences | Professional experience and internships |
| educations | Academic qualifications |
| users | Administrator accounts |
| messages | Contact form submissions |
| profiles | Personal information and website settings |

### Model Features

- Schema-level field validation
- Automatic creation and update timestamps
- Unique project and skill slugs
- Unique administrator email addresses
- Draft, published and archived content states
- Reusable media metadata schemas
- Project references in experience records
- Configurable content display order
- Sensitive administrator field protection
- Database indexes for common queries

### Database Commands

Check MongoDB connectivity:

```bash
npm run db:check
```

Initialize collections and verify database operations:

```bash
npm run db:models
```

Run automated backend tests:

```bash
npm run test:backend
```

The live model diagnostic creates a temporary draft
project, verifies CRUD operations and removes the
diagnostic record.

Run it only against the development database.

### Security

Administrator authentication and password hashing
are implemented in Lesson 23.

Public API endpoints must return only approved
public fields and published content.

Database credentials must never be committed.

### Development Progress

Lesson 20: Database models.

## Project REST API

The Project API provides public portfolio content
and administrative project management operations.

### Public Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/projects | Published projects |
| GET | /api/projects/featured | Featured projects |
| GET | /api/projects/:slug | Project details |

### Administrative Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/admin/projects | List all projects |
| GET | /api/admin/projects/:id | Project details |
| POST | /api/admin/projects | Create draft |
| PATCH | /api/admin/projects/:id | Update project |
| PATCH | /api/admin/projects/:id/publish | Publish |
| PATCH | /api/admin/projects/:id/archive | Archive |
| PATCH | /api/admin/projects/:id/draft | Return to draft |
| DELETE | /api/admin/projects/:id | Delete archived project |

### API Features

- Zod request validation
- Mongoose document validation
- Search and category filtering
- Pagination and sorting
- Featured project retrieval
- Duplicate slug handling
- Draft, published and archived content states
- Optimistic concurrency protection
- Explicit public field selection
- Protected administrative endpoints

### Administrator Security

Administrative routes require a valid JWT session
and an active administrator account. State-changing
requests also require the session CSRF token and
the configured trusted origin.

The former development-key authentication has
been removed.

### Testing

Run automated backend tests:

```bash
npm run test:backend
```

Verify database connectivity:

```bash
npm run db:check
```

Run live Project API verification with temporary administrator credentials:

```bash
npm run api:check
```

The live API diagnostic creates and removes
temporary development data.

Do not run it against production databases.

### Development Progress

Lesson 21: Project CRUD REST API.

## Content Management APIs

The backend provides REST APIs for managing
portfolio skills, professional experience,
and education qualifications.

### Public Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/skills | Published skills |
| GET | /api/skills/grouped | Skills grouped by category |
| GET | /api/experiences | Published experience |
| GET | /api/educations | Published education |

### Administrative Resources

- /api/admin/skills
- /api/admin/experiences
- /api/admin/educations

Each administrative resource supports:

- Paginated listing
- Individual record retrieval
- Draft creation
- Record updates
- Publishing
- Archiving
- Returning records to draft
- Archived record deletion

### Publication Workflow

Draft -> Published -> Archived

Published and archived records can be
returned to draft.

Only published records are exposed
through public content endpoints.

### Validation and Security

- Strict Zod request validation
- Mongoose document validation
- Writable field allowlists
- Public response field allowlists
- Pagination and filtering
- Duplicate skill slug protection
- Employment date validation
- Education year validation
- Related project reference validation
- Archive-before-delete protection
- JWT administrator authentication
- Session-bound CSRF protection

Administrator credentials, JWT signing secrets
and MongoDB credentials must never be committed
to version control.

### Testing

Run automated backend tests:

```bash
npm run test:backend
```

Run database connectivity diagnostics:

```bash
npm run db:check
```

Run live content API diagnostics:

```bash
npm run db:content
```

Live diagnostics require the development backend
to be running and temporary administrator credentials.

Diagnostic records use unique identifiers
and are removed after testing.

### Lesson 22

Skills, Experience and Education REST APIs,
reusable CRUD architecture, validation,
publication workflows and database diagnostics.

## Lesson 23 - Administrator Authentication

- Passwords are hashed with bcrypt.
- JWT sessions expire after 30 minutes by default.
- Sessions use HTTP-only, SameSite cookies and Secure cookies in production.
- Administrative writes require a trusted origin and a session-bound CSRF token.
- Logout increments the administrator token version, revoking prior sessions.
- Public registration is disabled; create the administrator using the local bootstrap script.

| Method | Endpoint |
|--------|----------|
| POST | /api/auth/login |
| GET | /api/auth/me |
| POST | /api/auth/logout |

### Local diagnostics

Configure a private JWT_SECRET and JWT_TTL_SECONDS in backend/.env.
Create the administrator with npm run admin:create from backend.

For live diagnostics, supply PORTFOLIO_ADMIN_EMAIL and
PORTFOLIO_ADMIN_PASSWORD as temporary process environment variables.
Never save the password in a tracked file or command history.

From the project root, run npm run db:auth, npm run api:check,
and npm run db:content sequentially against the development database.
The auth and content diagnostics require the local server to be running.
Project diagnostics start their own temporary loopback server.
Each diagnostic logs out its session, which revokes other existing sessions
for that administrator.
Run npm run test:backend for the automated test suite.


## Professional Administrator Dashboard

Lesson 25 introduces a protected content management
dashboard for Portfolio V2.0.

### Features

- Responsive and collapsible navigation
- Administrator account menu and secure logout
- Live MongoDB record counts
- Project publication statistics
- Recently updated projects
- API and database health monitoring
- Paginated administrator content previews
- Loading, error and empty states
- GSAP animations
- Light and dark theme support

### Dashboard API

GET /api/admin/dashboard

A valid administrator session is required.

The dashboard endpoint provides a read-only summary
of projects, skills, experience and education.

### Frontend Route

/#/admin/dashboard

### Testing

npm run test:backend
npm run lint
npm run build

### Development Progress

Lesson 25: Professional Administrator Dashboard.


## Lesson 26 — Project Management CRUD Interface

Implemented a database-connected React administration
interface for portfolio project management.

### Features

- Create and edit portfolio projects
- Search, filtering, sorting and pagination
- Draft, publish and archive workflow
- Permanent deletion of archived projects
- Featured project management
- GitHub, live demo and documentation links
- Project case study editing
- Client-side form validation
- Confirmation dialogs
- Responsive light and dark mode interface
- Cookie-based administrator authentication
- CSRF-protected mutation requests
- Automated frontend form tests

### Administrative routes

- /#/admin/projects
- /#/admin/projects/new
- /#/admin/projects/:id/edit

### Frontend tests

Run:

node --test frontend/tests/projectForm.test.js

### Next steps

Implement secure project image uploads and gallery
management, followed by public portfolio data integration.


### Lesson 27 — Part 3: React Image Uploader

- Protected project media management page
- Drag-and-drop image selection
- Local image previews
- JPEG, PNG and WebP validation
- Cover and gallery image uploads
- Alternative text support
- Upload progress and cancellation
- Cloudinary and MongoDB integration
- CSRF-protected multipart requests
- Media revision conflict protection
- Archived project read-only protection
- Responsive light and dark mode styling
- Automated frontend image validation tests


### Lesson 27 — Part 4: Advanced Gallery Management

Implemented complete project media management:

- Drag-and-drop gallery reordering
- Accessible gallery position controls
- Alternative text editing
- Gallery-to-cover image selection
- Cover and gallery image removal
- Full-size image lightbox
- Confirmation dialogs
- Media revision conflict protection
- Concurrent mutation prevention
- Archived project read-only protection
- Authenticated and CSRF-protected requests
- Responsive light and dark mode interface
- Automated gallery ordering tests

Cloudinary assets are not automatically deleted when
project media references are removed.

### Lesson 28.1 — Skills Management CRUD Interface

- Complete authenticated Skills Manager
- Database-driven skill records
- Skill creation, editing and deletion
- Draft, published and archived workflow
- Search, pagination and filtering
- Featured skill management
- Display ordering
- Backend-generated skill field configuration
- Reusable secure content administration API
- CSRF-protected content mutations
- Responsive light and dark mode design
- Automated frontend validation tests

Generate the frontend skill configuration:

    cd backend
    node scripts/exportSkillOptions.js


### Lesson 28.3 — Education Management

Implemented a secure administrative interface for
managing educational qualifications.

Features:

- Education creation, editing and deletion
- Backend-generated education form configuration
- Start and end year validation
- Qualification type and study status management
- Institution logo and credential URL support
- Search, filtering, sorting and pagination
- Draft, publish and archive workflows
- Authenticated API integration with CSRF protection
- Responsive light and dark mode support
- Automated frontend and backend schema validation

The education configuration can be regenerated using:

node backend/scripts/exportEducationOptions.js

The education form tests can be executed using:

node --test frontend/tests/educationForm.test.js


### Lesson 28.4.1 — Public Data Infrastructure

Implemented a reusable public data layer for
database-powered portfolio content.

Features:

- Anonymous, read-only public API service
- Public endpoint and query parameter validation
- Project, skill, experience and education adapters
- Consistent pagination format
- Safe media and external URL handling
- 30-second in-memory cache
- Duplicate request prevention
- Least recently used cache eviction
- Request invalidation and timeout handling
- Reusable React data-fetching hook
- Loading skeletons, empty states and error states
- Window-focus revalidation and manual refresh
- Automated tests and live API diagnostics

No existing public page components have been
replaced during this part.

Run the public content tests:

node --test frontend/tests/publicContent.test.js

Run the live public content diagnostic:

node frontend/scripts/checkPublicContent.js



### Lesson 28.4.2 — Dynamic Project Integration

- Dynamic featured projects from the public REST API.
- Public project catalogue with cached multi-page retrieval.
- Project adapters compatible with existing card designs.
- Cloudinary cover image and gallery image support.
- Search, category and technology filters.
- Sorting, pagination and URL-based state.
- Responsive grid and list views.
- GSAP animation preservation.
- Accessible loading, error and empty states.
- Dynamic project overview routes in API preview mode.
- Automated project catalogue regression tests.

#### Content source configuration

The original static project content remains the default
until production data migration is completed.

Set VITE_PUBLIC_PROJECTS_SOURCE=api locally to preview
published MongoDB project content.

The existing project data, images and case studies
remain preserved.


### Lesson 28.4.3 — Dynamic Project Case Studies

- MongoDB-powered individual project case study pages.
- Shared static and dynamic case study layout.
- Structured case study data adapters.
- Dynamic architecture diagrams and development timelines.
- Cloudinary cover and screenshot gallery integration.
- Accessible image lightbox with keyboard navigation.
- Dynamic section navigation and reading progress.
- Previous and next published project navigation.
- GSAP animations and reduced-motion support.
- Loading, error and unavailable-project states.
- Safe URL handling and optional content validation.
- Automated case study adapter tests.

The existing static project data remains preserved until
the production data migration phase.


## Lesson 28.4.4 — Dynamic Technology Stack Integration

### Features

- MongoDB-powered technology stack
- Public grouped skills API integration
- Existing public content caching
- Automatic technology icon mapping
- Custom HTTPS technology icon support
- Cloudinary image compatibility
- Broken image fallback
- Dynamic category filtering
- Featured technology filtering
- Skill level presentation
- Admin-controlled display order
- GSAP animation preservation
- Loading, error and empty states
- Reduced motion accessibility
- Automated technology adapter tests

### Data source

Static technology data remains the default.

To enable API-powered technologies during development:

    $env:VITE_PUBLIC_SKILLS_SOURCE = "api"
    npm.cmd run dev

To restore the existing static technologies:

    Remove-Item Env:VITE_PUBLIC_SKILLS_SOURCE

### Public endpoint

    GET /api/skills/grouped

Only published skills are available through the public API.

### Automated testing

    node --test frontend/tests/technologyAdapter.test.js

Existing portfolio layouts, hero technology animations,
static technology data and public routes are preserved.


## Lesson 28.4.5 — Dynamic Professional Experience Timeline

### Features

- Public MongoDB experience API integration
- Cached and validated public experience data
- ISO employment date formatting
- Current and completed employment status
- Company logo support with initials fallback
- Company website links
- Location and work mode presentation
- Dynamic responsibilities and achievements
- Shared technology icons
- Published related project resolution
- Multiple related projects per experience
- Expandable experience cards
- GSAP timeline animation preservation
- Experience pagination
- Loading, error and empty states
- Reduced motion support
- Optional legacy internship detail mapping
- Automated adapter tests

### Data source

Static experience data remains the default.

Enable the API experience timeline:

    $env:VITE_PUBLIC_EXPERIENCES_SOURCE = "api"
    npm.cmd run dev

### Public endpoint

    GET /api/experiences?page=1&limit=50&sort=display-order

### Testing

    node --test frontend/tests/experienceAdapter.test.js

Existing internship milestones, learning outcomes,
planned technologies and static experience records
remain preserved.



## Lesson 28.4.6 — Dynamic Education and Qualifications

### Features

- Published MongoDB education records
- Shared education catalog and caching
- Automatic education pagination
- Dynamic academic status and period formatting
- Degree, diploma, certificate and school support
- Completed qualification cards
- Academic grades and achievements
- Safe HTTPS credential links
- Original education icon mapping
- GSAP animation preservation
- Loading, error and empty states
- Reduced-motion accessibility
- Automated education integration tests

### Enable dynamic education

    $env:VITE_PUBLIC_EDUCATIONS_SOURCE = "api"
    npm.cmd run dev

### Public endpoint

    GET /api/educations?page=1&limit=50&sort=display-order

### Automated testing

    node --test frontend/tests/educationAdapter.test.js

### Content preservation

All original static academic records and qualification
cards remain available by default.

## Lesson 28.4 — Dynamic Frontend Integration

Completed integrations:

1. Public content API services and caching
2. Featured projects and searchable project gallery
3. Dynamic project case studies
4. Animated technology stack
5. Professional experience timeline
6. Education and qualifications

Dynamic and static content sources can be configured
independently. Real content migration is performed
before production deployment.


## Lesson 29.1 — Static Content Audit and Migration Architecture

### Features

- Read-only static content inventory
- Project and case study relationship mapping
- Qualification and education relationship mapping
- Stable source identities
- SHA-256 source fingerprints
- Static duplicate detection
- Existing database record detection
- Draft, published and archived record inspection
- Local media availability checks
- Unsafe media path rejection
- Read-only MongoDB integration
- Database collection and field allowlists
- Migration review reports
- Automated migration audit tests

### Offline audit

    npm run migration:audit

### Database dry run

Configure temporary environment variables:

    MIGRATION_READONLY_URI
    MIGRATION_DB_NAME

Use a dedicated read-only MongoDB account.

Run:

    npm run migration:dry-run

### Automated testing

    node --test backend/tests/migrationAudit.test.js

### Safety

The audit does not insert, update, delete or publish records.
It does not upload images or modify static portfolio data.

Actual migration requires separate validation, approval
and controlled draft creation in subsequent lessons.

## Lesson 29.2 — Project and Case Study Migration

Existing static projects can be migrated into MongoDB
using the protected administrator API.

### Features

- Validated static project mapping
- Existing case study metadata preservation
- Structured architecture and timeline migration
- Duplicate slug and title detection
- Live database identity verification
- Unique database index verification
- Approval fingerprints
- Draft-only record creation
- Local pre-migration backup
- Cloudinary media migration
- Non-destructive re-execution

### Commands

npm run migration:projects:plan

npm run migration:projects:dry-run

npm run migration:projects:apply

npm run migration:projects:media

The apply and media commands require administrator
authentication and the matching dry-run approval
fingerprint.

Migration does not automatically publish records,
overwrite existing project content, replace existing
media or activate the public API-based portfolio.

## Lesson 29.3 — Technology Skills Migration

The existing static technology stack can be migrated into
MongoDB through the authenticated administrator API.

### Features

- Migration of 18 legacy technologies
- Administrator-configured proficiency levels
- Original icon and display order preservation
- Theme-aware technology colors
- Category mapping and alias normalization
- Duplicate detection across publication states
- Database and unique index verification
- Approved dry-run migration
- Non-destructive draft creation
- Local pre-migration content backup
- Automated public visibility verification

### Migration commands

npm run migration:skills:plan

npm run migration:skills:dry-run

npm run migration:skills:apply

All proficiency levels must be configured in
backend/scripts/migration/skillLevels.json.

Migration never automatically publishes records or overwrites
existing skills.

## Lesson 29.4 — Internship and Professional Experience Migration

The existing Big Brains internship is migrated into MongoDB
through the authenticated administrator REST API.

### Features

- Validated internship data migration
- Current employment date preservation
- Responsibility migration
- Completed milestone migration
- Actual technology stack preservation
- Related project ObjectId resolution
- Live database verification
- Draft-only publication workflow
- Duplicate identity detection
- Local migration locking
- Secure approval fingerprints
- Local pre-migration content backup
- Public API visibility verification

### Commands

npm run migration:experiences:plan

npm run migration:experiences:dry-run

npm run migration:experiences:apply

The existing legacy detail registry preserves rich internship
presentation information not represented in the core MongoDB schema.

Migration does not publish records or activate the dynamic
public experience timeline automatically.


### Lesson 29.5 — Education and Qualifications Migration

- Migrated four existing education records into MongoDB.
- Preserved original academic descriptions and achievements.
- Preserved expected graduation and completion years.
- Linked three qualification cards to their education records.
- Retained precise legacy qualification dates.
- Implemented duplicate detection and migration approval.
- Verified authenticated draft creation and public API protection.
- Added 23 backend migration tests.
- Added 8 frontend legacy education tests.
- Preserved all existing public portfolio designs and GSAP animations.

#### Migration commands

    npm run migration:educations:plan
    npm run migration:educations:dry-run
    npm run migration:educations:apply

All migrated records remain drafts until the publication
and activation phase.



## Dynamic Content Migration and Publication

Portfolio V2 now supports database-driven public content.

### Migrated and Published Content

- 4 portfolio projects with individual case studies
- 18 technology skills
- 1 professional internship experience
- 4 education records
- 3 qualifications derived from education records

### Publication Security

- Authenticated administrator sessions
- CSRF-protected administrative operations
- Pre-publication database audit
- Duplicate prevention
- SHA256 release approval
- Publication journal and rollback protection
- Public API verification
- Unrelated drafts preserved

### Dynamic Development Configuration

Set the following variables in frontend/.env.local:

VITE_PUBLIC_PROJECTS_SOURCE=api
VITE_PUBLIC_SKILLS_SOURCE=api
VITE_PUBLIC_EXPERIENCES_SOURCE=api
VITE_PUBLIC_EDUCATIONS_SOURCE=api

Production activation is configured separately.


## Production Deployment

Portfolio V2.0 is deployed as a combined React and Express
application.

### Hosting

- Render Web Service
- MongoDB Atlas
- Cloudinary
- GitHub release branch

### Production build

npm run build:production

### Production startup

npm run start:production

The hosting platform provides the public HTTPS origin.

The production build automatically activates MongoDB-backed
projects, skills, experiences and education records.

### Security

- HTTPS
- Secure HTTP-only authentication cookies
- CSRF protection
- Existing administrator authorization
- API rate limiting
- Helmet security headers
- Environment-based secret management
- Restricted MongoDB network access

The production health endpoint is available at /healthz.



## Production Deployment

Portfolio V2.0 uses Vercel for production hosting.

### Architecture

- React and Vite frontend hosted on Vercel.
- Express REST API deployed as a Node.js Vercel Function.
- MongoDB Atlas for persistent portfolio content.
- Cloudinary for optimized project images.
- Same-origin authentication using secure HTTP-only cookies.
- CSRF protection and administrator authorization.

### Production Commands

- `npm run build:vercel`
- `npm run test:vercel`

### Media Uploads

JPEG, PNG and WebP images smaller than 4 MiB
are supported through the Vercel API.

### Security

Production secrets are configured through Vercel
Environment Variables and must never be committed.

The original GitHub Pages portfolio is maintained
independently of this deployment.