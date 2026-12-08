# Phase 4 — Demo identity and role-aware journeys

## Delivered
- Student and administrator demo profile selection.
- Browser-local session persistence and sign-out/switch-profile controls.
- Role-specific navigation targets.
- Validation of role identifiers and defensive handling of malformed storage.
- Clear warnings that demo identity is not authentication and is not secure.

## Test
Run `npm run verify`. Open `account.html`, choose a demo profile, and confirm it routes to the matching workspace. Switch or sign out from the account page.

## Security boundary
This feature intentionally contains no password collection, identity verification, authorization enforcement, or server session. Browser storage can be edited by its user. It must never protect real student or administrator data.
