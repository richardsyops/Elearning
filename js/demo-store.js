(function (root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ElearningDemoStore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const STORAGE_KEY = "elearning-demo-state-v1";
  const STATE_VERSION = 1;

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function createStore(options) {
    const config = options || {};
    const storage = config.storage || null;
    const courses = Array.isArray(config.courses) ? config.courses : [];
    const now = typeof config.now === "function" ? config.now : () => new Date().toISOString();
    const courseById = new Map(courses.map((course) => [course.id, course]));
    let state = loadState();

    function emptyState() {
      return { version: STATE_VERSION, enrollments: [], bookmarks: [] };
    }

    function normaliseState(value) {
      if (!value || value.version !== STATE_VERSION ||
          !Array.isArray(value.enrollments) || !Array.isArray(value.bookmarks)) {
        return emptyState();
      }

      const enrollments = value.enrollments
        .filter((item) => item && courseById.has(item.courseId))
        .map((item) => {
          const course = courseById.get(item.courseId);
          const validLessonIds = new Set(course.lessons.map((lesson) => lesson.id));
          return {
            courseId: item.courseId,
            enrolledAt: typeof item.enrolledAt === "string" ? item.enrolledAt : now(),
            completedLessons: [...new Set(
              (Array.isArray(item.completedLessons) ? item.completedLessons : [])
                .filter((id) => validLessonIds.has(id))
            )]
          };
        });

      return {
        version: STATE_VERSION,
        enrollments,
        bookmarks: [...new Set(value.bookmarks.filter((id) => courseById.has(id)))]
      };
    }

    function loadState() {
      if (!storage || typeof storage.getItem !== "function") return emptyState();
      try {
        const saved = storage.getItem(STORAGE_KEY);
        return saved ? normaliseState(JSON.parse(saved)) : emptyState();
      } catch (_error) {
        return emptyState();
      }
    }

    function persist() {
      if (!storage || typeof storage.setItem !== "function") return;
      storage.setItem(STORAGE_KEY, JSON.stringify(state));
    }

    function getEnrollment(courseId) {
      return state.enrollments.find((item) => item.courseId === courseId) || null;
    }

    function getCourse(courseId) {
      return courseById.get(courseId) || null;
    }

    function getProgress(courseId) {
      const course = getCourse(courseId);
      if (!course) throw new Error("Unknown course: " + courseId);
      const enrollment = getEnrollment(courseId);
      const total = course.lessons.length;
      const completed = enrollment ? enrollment.completedLessons.length : 0;
      return {
        completed,
        total,
        percentage: total === 0 ? 0 : Math.round((completed / total) * 100)
      };
    }

    function getState() {
      return clone(state);
    }

    function enroll(courseId) {
      if (!getCourse(courseId)) throw new Error("Unknown course: " + courseId);
      if (!getEnrollment(courseId)) {
        state.enrollments.push({ courseId, enrolledAt: now(), completedLessons: [] });
        persist();
      }
      return getState();
    }

    function completeLesson(courseId, lessonId) {
      const course = getCourse(courseId);
      if (!course) throw new Error("Unknown course: " + courseId);
      if (!course.lessons.some((lesson) => lesson.id === lessonId)) {
        throw new Error("Unknown lesson: " + lessonId);
      }
      const enrollment = getEnrollment(courseId);
      if (!enrollment) throw new Error("Enroll in this course before completing lessons.");
      if (!enrollment.completedLessons.includes(lessonId)) {
        enrollment.completedLessons.push(lessonId);
        persist();
      }
      return getProgress(courseId);
    }

    function toggleBookmark(courseId) {
      if (!getCourse(courseId)) throw new Error("Unknown course: " + courseId);
      const index = state.bookmarks.indexOf(courseId);
      const bookmarked = index === -1;
      if (bookmarked) state.bookmarks.push(courseId);
      else state.bookmarks.splice(index, 1);
      persist();
      return bookmarked;
    }

    function getDashboard() {
      return state.enrollments.map((enrollment) => {
        const course = getCourse(enrollment.courseId);
        return {
          course: clone(course),
          enrolledAt: enrollment.enrolledAt,
          progress: getProgress(enrollment.courseId)
        };
      });
    }

    function reset() {
      state = emptyState();
      persist();
      return getState();
    }

    return {
      getState,
      getDashboard,
      getProgress,
      enroll,
      completeLesson,
      toggleBookmark,
      reset
    };
  }

  return { STORAGE_KEY, STATE_VERSION, createStore };
});
