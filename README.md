# eLearning LMS

A responsive eLearning website being developed into a full Learning Management System (LMS). The project currently uses semantic HTML, CSS, and vanilla JavaScript. Development follows a demo-first approach: core learning journeys are built and tested locally before production Firebase services are connected.

## Current public pages
- Home — platform introduction and featured learning content
- About — platform overview
- Courses — existing course catalogue page
- Pages — supporting platform content
- Contact — contact information and front-end demo form

## LMS implementation

The phased implementation plan is documented in [docs/implementation-roadmap.md](docs/implementation-roadmap.md).

Phase 1 introduces:
- Structured sample courses and lessons in `data/courses.json`
- A versioned local demo store in `js/demo-store.js`
- Demo enrolment, bookmarks, lesson completion, and progress calculations
- Recovery from corrupt or outdated local demo state
- Automated tests for the demo data layer

The demo store uses browser storage only when integrated into a browser page. It is not production authentication or cloud persistence.

## Run locally

Use any static web server. With Node.js installed:

```bash
npx serve .
```

Then open the local URL printed by the server.

## Quality checks

```bash
npm run verify
```

The checks validate required pages, responsive metadata, page titles, local asset references, core enhancement hooks, and the LMS demo store.

## Important limitations

This project is still a front-end demonstration. Demo enrolments and progress are stored only in the current browser when the store is used by a page. They are not secure, synchronised, or available across devices. There is no production authentication, cloud database, video hosting, email delivery, payment processing, or live admin system yet. Do not collect real student data until Firebase services, access controls, privacy terms, and security rules are implemented and tested.
