# eLearning LMS

A demo-first Learning Management System built on the existing eLearning website. The current front end uses semantic HTML, CSS, and vanilla JavaScript. It includes student learning flows, local demo administration, assessments, and a Firebase integration scaffold.

## Start locally

Run the project through a local web server because the course catalogue is loaded as JSON:

```bash
npx serve .
```

Open the local URL and use these pages:

| Page | Purpose |
|---|---|
| `index.html` | Public website |
| `Courses.html` | Existing public course page |
| `portal.html` | Student dashboard and course catalogue |
| `learn.html?course=web-foundations` | Course learning workspace |
| `account.html` | Select a demo student or admin profile |
| `admin.html` | Demo course management |
| `engagement.html` | Assessments, feedback, announcements, demo certificates |
| `firebase-setup.html` | Firebase setup guide and configuration status |

## Demo workflows

- Browse, search, filter, and sort the sample course catalogue.
- Enrol in courses and save bookmarks.
- Open lessons, navigate the curriculum, and mark lessons complete.
- Resume the last lesson and view progress.
- Select seeded student/admin demo identities.
- Create, edit, publish, unpublish, and delete demo courses.
- Review demo enrolments.
- Complete knowledge checks; a 70% score is required to pass.
- Print a demo certificate after completing all lessons and passing the quiz.
- Submit feedback stored locally in the current browser.

Demo enrolments, identities, course edits, quiz attempts, and feedback are stored in localStorage. They are not secure, synchronised, or suitable for real student records.

## Quality checks

```bash
npm run verify
```

This checks all public/LMS pages, local assets, responsive metadata, and JavaScript syntax, then runs the automated test suite.

## Firebase integration

The repository includes:
- Firebase modular Web SDK adapter for Authentication, Firestore, and Storage.
- Firestore and Storage security rules.
- A safe web-app config template.
- Firebase CLI configuration and setup documentation.

See [Firebase setup](firebase-setup.html) and [the integration notes](docs/phase-7-firebase-integration.md).

**Live Firebase is not connected yet.** Copy `firebase-config.example.js` to the ignored local file `firebase-config.js`, configure your own Firebase project, deploy and test the rules with the Emulator Suite, and then complete the UI migration from local demo storage to Firebase. Never commit service-account credentials or private keys.

## Architecture and roadmap

See [docs/implementation-roadmap.md](docs/implementation-roadmap.md) for the seven-phase plan and [docs/phase-7-firebase-integration.md](docs/phase-7-firebase-integration.md) for production prerequisites.

## Current production limitations

- No live authentication or cloud persistence in the student/admin UI yet.
- No hosted video provider, real email/notifications, payments, or official credentials.
- Firebase rules have not been run in the Emulator Suite or against a live project.
- Demo role checks are not security boundaries.
- Production privacy, retention, backup, monitoring, and incident response still need to be completed.
