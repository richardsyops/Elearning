(() => {
  "use strict";
  const container = document.getElementById("featured-courses");
  if (!container) return;

  function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  function showCourses(courses) {
    container.replaceChildren();
    courses.slice(0, 3).forEach((course) => {
      const card = makeElement("article", "course-card featured-course");
      const image = document.createElement("img");
      image.className = "course-image";
      image.src = course.thumbnail || "Book-Hand.webp";
      image.alt = course.title + " course";
      image.loading = "lazy";

      const tag = makeElement("span", "featured-tag", course.category + " · " + course.level);
      const title = makeElement("h3", "", course.title);
      const description = makeElement("p", "", course.description);
      const meta = makeElement("div", "meta");
      meta.append(
        makeElement("span", "", course.instructor),
        makeElement("span", "", course.lessons.length + " lessons"),
        makeElement("span", "", course.durationMinutes + " min")
      );
      const link = makeElement("a", "featured-link", "Explore course →");
      link.href = "portal.html#catalogue";
      card.append(image, tag, title, description, meta, link);
      container.append(card);
    });
  }

  fetch("data/courses.json")
    .then((response) => {
      if (!response.ok) throw new Error("Course catalogue is unavailable.");
      return response.json();
    })
    .then((courses) => {
      if (!Array.isArray(courses) || courses.length === 0) throw new Error("No courses are available yet.");
      showCourses(courses.filter((course) => (course.status || "published") === "published"));
    })
    .catch((error) => {
      container.replaceChildren(makeElement("p", "featured-empty", "The course preview is temporarily unavailable. Visit the student portal to browse learning paths."));
      console.error(error);
    });
})();
