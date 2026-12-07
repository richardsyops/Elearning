# eLearning LMS implementation roadmap

## Product direction

Turn the existing multi-page eLearning website into a full Learning Management System (LMS). Build and validate a working local demonstration first. Connect Firebase only after the demo workflows and data model have been reviewed.

The existing public pages and visual identity remain in place while the LMS is introduced incrementally.

## Delivery rules

- Every phase starts from a dedicated Git branch.
- Each phase has a defined scope and automated checks.
- No phase is merged into `main` until the owner has reviewed and tested it.
- Demo data is clearly labelled; no demo interaction may imply that a real account, payment, email, certificate, or server record exists.
- Never commit Firebase credentials or other secrets.
- Keep the site usable on mobile networks and low-powered devices.

## Phases

### Phase 1 — LMS foundation and demo data (implemented)

- Define structured course and lesson data.
- Add a versioned browser-storage demo store.
- Support enrolment, bookmarks, lesson completion, and progress calculations at the data layer.
- Validate persisted data and recover safely from corrupt or outdated demo state.
- Add unit tests and document the product architecture.

**Acceptance:** the store passes tests for enrolment, persistence, progress, bookmarks, validation, and recovery. No Firebase dependency.

### Phase 2 — Public experience and student portal (implemented) UI

- Refresh the public homepage and course catalogue.
- Add course search, category and level filters, and course detail views.
- Build a responsive student dashboard and saved-course view.
- Add clear demo-mode labels and empty states.
- Standardise shared navigation, layout, typography, and accessibility.

**Acceptance:** all primary navigation and catalogue interactions work on desktop and mobile; existing pages remain reachable.

### Phase 3 — Learning experience (implemented)

- Add lesson workspace with reading, video-placeholder, and project lesson types.
- Add lesson navigation and completion controls.
- Resume the learner's last activity.
- Show course progress and completion states.
- Add realistic demo assessments with score feedback.

**Acceptance:** a learner can enrol, open a course, complete lessons, refresh, and see progress retained in the same browser.

### Phase 4 — Demo identity and role-aware journeys (implemented)

- Add clearly labelled demo sign-in and registration flows.
- Provide seeded student and administrator demo personas.
- Add profile settings and protected-route behaviour within the demo boundary.
- Keep demo identity separate from production authentication.

**Acceptance:** demo personas see the correct role-specific screens; no credentials are represented as production-secure authentication.

### Phase 5 — Administration and content management (implemented)

- Build admin dashboard and course CRUD workflows.
- Manage course categories, instructors, lessons, and publication status.
- Add student/enrolment overview and basic reporting.
- Validate inputs and confirm destructive actions.

**Acceptance:** administrators can create and edit demo courses and lessons, and students see published course data.

### Phase 6 — Assessments, certificates, and engagement (implemented)

- Add quizzes and assignment submission demonstrations.
- Add score summaries and course completion rules.
- Generate clearly marked demo certificates.
- Add announcements, notifications, and feedback flows.

**Acceptance:** assessment results and completion states persist in demo storage and cannot be mistaken for official credentials.

### Phase 7 — Firebase integration and production hardening (integration scaffold prepared; live connection pending)

- Integrate Firebase Authentication, Firestore, and Storage.
- Define user roles and enforce authorization in Firestore Security Rules.
- Move demo data through a reviewed seed/migration process.
- Add server-side or trusted-environment validation for privileged operations.
- Add monitoring, privacy documentation, backups, and deployment checks.

**Acceptance:** security rules are tested, secrets are configured outside source control, critical user journeys pass end-to-end tests, and production data is separated from demo data.

## Architecture decisions

- Keep the initial application dependency-light: semantic HTML, CSS, and vanilla JavaScript.
- Keep course content in structured JSON while building the demo.
- Use a small storage adapter so the UI is not coupled directly to localStorage; Firebase can replace the adapter in Phase 7.
- Treat localStorage as a demonstration convenience only. It is not secure, synchronised, or suitable for production student records.
- Do not add payment processing until enrolment, content rights, pricing, refunds, and security requirements are defined.

## Current limitations

Phase 1 supplies the data foundation only. It does not yet provide a complete student interface, real authentication, cloud persistence, video hosting, email delivery, payments, or production administration.
