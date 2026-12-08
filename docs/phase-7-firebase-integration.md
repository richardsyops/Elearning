# Phase 7 — Firebase integration scaffold

## Prepared in this phase
- Firebase modular Web SDK adapter for Authentication, Firestore, and Storage.
- Email/password registration and login.
- New student accounts are created with `role: student` and `status: pending`; they cannot use the application until an administrator approves them.
- Published course catalogue reads and admin course create/update/delete methods.
- User-scoped enrolment and progress persistence.
- Pending-student listing and trusted administrator approval/rejection methods.
- Authenticated feedback submission.
- Restricted course asset uploads (JPG, PNG, WebP, PDF; under 10 MB).
- Firestore and Storage rules, Firebase CLI configuration, and setup instructions.
- Local Firebase configuration is ignored by Git. A safe example config contains placeholders only.

## Required owner setup
1. Create/select the Firebase project and register a web app.
2. Enable Email/Password Authentication, Firestore, and Storage.
3. Copy `firebase-config.example.js` to `firebase-config.js` and add the Firebase web app configuration.
4. Copy `.firebaserc.example` to `.firebaserc` and set the actual project ID.
5. Review and deploy Firestore/Storage rules.
6. Create the first administrator profile using a trusted Firebase Admin SDK environment. Do not grant admin roles from client-side code.
7. Run emulator tests for rules, account approval, ownership, and uploads before connecting production users.

## Security and integration boundary
This phase supplies the integration adapter and rules, but it does **not** connect to a live Firebase project. No Firebase project ID, web app configuration, service account, or credentials were supplied. The adapter has not been run against a live project or Firebase Emulator Suite. Treat it as an integration scaffold until those steps are completed.

Firebase client config is public application configuration, not a server credential. Never commit service-account JSON, private keys, or privileged server credentials.

## Before production
- Add Firebase Emulator Suite tests for every Firestore and Storage rule.
- Add an approval/rejection UI backed by the adapter's `listPendingStudents` and `reviewStudent` methods.
- Connect the existing portal, learning workspace, admin console, and engagement flows to Firebase repositories; they still use browser demo storage by default.
- Persist certificates through a trusted backend after validating completion and assessment attempts.
- Add privacy notice, retention policy, backups, monitoring, and abuse protection.
- Add automated end-to-end tests with separate test accounts.
