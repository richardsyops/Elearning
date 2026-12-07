(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const catalogue = $("#catalogue-courses");
  const dashboard = $("#dashboard-courses");
  const search = $("#course-search");
  const category = $("#category-filter");
  const level = $("#level-filter");
  const sort = $("#sort-filter");
  let courses = [];
  let store;

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  }
  function minutes(value) {
    const hours = Math.floor(value / 60);
    const mins = value % 60;
    return hours ? hours + "h " + (mins ? mins + "m" : "") : mins + "m";
  }
  function courseCard(course, enrolled) {
    const state = store.getState();
    const progress = enrolled ? store.getProgress(course.id) : null;
    const bookmarked = state.bookmarks.includes(course.id);
    return `<article class="course-card">
      <div class="course-tags"><span class="tag">${escapeHtml(course.category)}</span><span class="tag">${escapeHtml(course.level)}</span></div>
      <h3>${escapeHtml(course.title)}</h3><p>${escapeHtml(course.description)}</p>
      <div class="course-meta"><span>${escapeHtml(course.instructor)}</span><span>${minutes(course.durationMinutes)}</span><span>${course.lessons.length} lessons</span></div>
      ${enrolled ? `<div class="progress-label"><span>Course progress</span><strong>${progress.percentage}%</strong></div><div class="progress-track" aria-label="${progress.percentage}% complete"><span style="width:${progress.percentage}%"></span></div><div class="card-actions" style="margin-top:14px"><a class="continue-link" href="learn.html?course=${encodeURIComponent(course.id)}">Continue learning →</a></div>` : `<div class="card-actions"><button class="enrol-button" data-enrol="${escapeHtml(course.id)}">Enrol in course</button><button class="bookmark-button" data-bookmark="${escapeHtml(course.id)}" aria-pressed="${bookmarked}">${bookmarked ? "Saved" : "Save course"}</button></div>`}
    </article>`;
  }
  function renderDashboard() {
    const enrolled = store.getDashboard();
    $("#enrolled-count").textContent = enrolled.length;
    $("#dashboard-summary").textContent = enrolled.length ? enrolled.length + " active learning path" + (enrolled.length === 1 ? "" : "s") : "No courses yet";
    $("#dashboard-empty").hidden = enrolled.length > 0;
    dashboard.innerHTML = enrolled.map(item => courseCard(item.course, true)).join("");
  }
  function renderCatalogue() {
    const query = search.value.trim().toLowerCase();
    let visible = courses.filter(course => {
      const text = [course.title,course.description,course.category,course.instructor].join(" ").toLowerCase();
      return text.includes(query) && (category.value === "all" || course.category === category.value) && (level.value === "all" || course.level === level.value);
    });
    if (sort.value === "duration") visible.sort((a,b) => a.durationMinutes-b.durationMinutes);
    else visible.sort((a,b) => a.title.localeCompare(b.title));
    $("#course-count").textContent = visible.length + " of " + courses.length + " courses";
    $("#catalogue-empty").hidden = visible.length > 0;
    catalogue.innerHTML = visible.map(course => courseCard(course, false)).join("");
  }
  function populateFilters() {
    [...new Set(courses.map(course => course.category))].sort().forEach(value => category.add(new Option(value,value)));
    [...new Set(courses.map(course => course.level))].sort().forEach(value => level.add(new Option(value,value)));
  }
  document.addEventListener("click", event => {
    const enrol = event.target.closest("[data-enrol]");
    const bookmark = event.target.closest("[data-bookmark]");
    try {
      if (enrol) store.enroll(enrol.dataset.enrol);
      if (bookmark) store.toggleBookmark(bookmark.dataset.bookmark);
      if (enrol || bookmark) { renderDashboard(); renderCatalogue(); }
    } catch (error) { window.alert(error.message); }
  });
  [search,category,level,sort].forEach(control => control.addEventListener("input",renderCatalogue));
  fetch("data/courses.json").then(response => {
    if (!response.ok) throw new Error("Course catalogue could not be loaded.");
    return response.json();
  }).then(data => {
    if (!Array.isArray(data)) throw new Error("Course catalogue has an invalid format.");
    courses = data;
    store = window.ElearningDemoStore.createStore({storage:window.localStorage,courses});
    populateFilters(); renderCatalogue(); renderDashboard();
    $("#year").textContent = new Date().getFullYear();
  }).catch(error => {
    catalogue.innerHTML = '<p class="empty-state">The course catalogue could not load. Run this site through a local web server, not directly from a file.</p>';
    $("#course-count").textContent = "Unavailable";
    console.error(error);
  });
})();
