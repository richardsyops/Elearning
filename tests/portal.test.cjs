const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const html = fs.readFileSync("portal.html", "utf8");
const js = fs.readFileSync("portal.js", "utf8");
const css = fs.readFileSync("portal.css", "utf8");

test("portal exposes catalogue, filters, learner dashboard and demo notice", () => {
  for (const token of ['id="catalogue"', 'id="dashboard"', 'id="course-search"', 'id="category-filter"', 'id="level-filter"', 'id="dashboard-courses"', 'Demo mode']) {
    assert.ok(html.includes(token), "portal includes " + token);
  }
});
test("portal loads the structured course data and demo store", () => {
  assert.match(html, /js\/demo-store\.js/);
  assert.match(js, /ElearningCourseRepository\.createRepository/);
  assert.match(js, /createStore/);
});
test("portal provides search, filters, sorting and accessible feedback regions", () => {
  assert.match(js, /addEventListener\("input",renderCatalogue\)/);
  assert.match(html, /aria-live="polite"/);
  assert.match(css, /@media\(max-width:560px\)/);
  assert.match(css, /:focus-visible/);
});
