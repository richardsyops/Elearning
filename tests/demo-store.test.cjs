const test = require("node:test");
const assert = require("node:assert/strict");
const courses = require("../data/courses.json");
const { STORAGE_KEY, createStore } = require("../js/demo-store.js");

function createMemoryStorage(initialValue) {
  const values = new Map();
  if (initialValue !== undefined) values.set(STORAGE_KEY, initialValue);
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); }
  };
}

test("new learners start with an empty, versioned state", () => {
  const store = createStore({ storage: createMemoryStorage(), courses });
  assert.deepEqual(store.getState(), { version: 1, enrollments: [], bookmarks: [] });
  assert.deepEqual(store.getDashboard(), []);
});

test("enrolling is idempotent and persists across store instances", () => {
  const storage = createMemoryStorage();
  const options = { storage, courses, now: () => "2026-12-07T10:00:00.000Z" };
  const store = createStore(options);
  store.enroll("web-foundations");
  store.enroll("web-foundations");
  assert.equal(store.getState().enrollments.length, 1);
  assert.equal(createStore(options).getDashboard()[0].enrolledAt, "2026-12-07T10:00:00.000Z");
});

test("lesson completion is validated, unique, and reflected in progress", () => {
  const store = createStore({ storage: createMemoryStorage(), courses });
  store.enroll("web-foundations");
  assert.deepEqual(store.completeLesson("web-foundations", "web-01"), {
    completed: 1, total: 4, percentage: 25
  });
  store.completeLesson("web-foundations", "web-01");
  assert.equal(store.getProgress("web-foundations").completed, 1);
  assert.throws(() => store.completeLesson("web-foundations", "not-a-lesson"), /Unknown lesson/);
});

test("learners cannot complete a lesson before enrolment", () => {
  const store = createStore({ storage: createMemoryStorage(), courses });
  assert.throws(
    () => store.completeLesson("web-foundations", "web-01"),
    /Enroll in this course/
  );
});

test("bookmarks toggle on and off without duplicates", () => {
  const store = createStore({ storage: createMemoryStorage(), courses });
  assert.equal(store.toggleBookmark("ui-ux-essentials"), true);
  assert.equal(store.toggleBookmark("ui-ux-essentials"), false);
  assert.deepEqual(store.getState().bookmarks, []);
});

test("unknown course identifiers are rejected", () => {
  const store = createStore({ storage: createMemoryStorage(), courses });
  assert.throws(() => store.enroll("missing-course"), /Unknown course/);
  assert.throws(() => store.toggleBookmark("missing-course"), /Unknown course/);
});

test("corrupt and stale saved state safely falls back to an empty state", () => {
  const corrupt = createStore({ storage: createMemoryStorage("{not-json"), courses });
  assert.deepEqual(corrupt.getState(), { version: 1, enrollments: [], bookmarks: [] });

  const stale = createStore({
    storage: createMemoryStorage(JSON.stringify({ version: 99, enrollments: [], bookmarks: [] })),
    courses
  });
  assert.deepEqual(stale.getState(), { version: 1, enrollments: [], bookmarks: [] });
});

test("saved progress ignores unknown courses and invalid lesson identifiers", () => {
  const saved = {
    version: 1,
    enrollments: [{
      courseId: "web-foundations",
      enrolledAt: "2026-12-01T00:00:00.000Z",
      completedLessons: ["web-01", "fake-lesson", "web-01"]
    }, { courseId: "removed-course", completedLessons: [] }],
    bookmarks: ["web-foundations", "removed-course"]
  };
  const store = createStore({ storage: createMemoryStorage(JSON.stringify(saved)), courses });
  assert.deepEqual(store.getState().enrollments[0].completedLessons, ["web-01"]);
  assert.deepEqual(store.getState().bookmarks, ["web-foundations"]);
});
