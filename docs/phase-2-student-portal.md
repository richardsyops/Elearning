# Phase 2 — Public experience and student portal

## Delivered
- Added `portal.html` as the responsive student entry point.
- Added searchable course catalogue with category, level, and duration filters.
- Added local demo enrolment, bookmarking, and learner progress cards using the Phase 1 store.
- Added empty states, keyboard focus indicators, reduced-motion handling, and small-screen layouts.
- Clearly labels local browser persistence as demonstration-only.

## Test
Run `npm run verify` and inspect `portal.html` using a local web server. The page fetches `data/courses.json`; opening it directly with a `file://` URL will not work in browsers that block local fetch requests.

## Not production functionality
No real student identity, cross-device sync, cloud records, or production authentication is provided in this phase.
