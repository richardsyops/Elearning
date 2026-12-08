const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const pages = ["index.html", "Courses.html", "contact.html", "pages.html", "elearning about (2).html", "portal.html", "learn.html", "account.html", "admin.html", "engagement.html", "firebase-setup.html"];
test("all primary pages exist and declare responsive metadata", () => {
  for (const page of pages) {
    assert.ok(fs.existsSync(page), page + " exists");
    const html = fs.readFileSync(page, "utf8");
    assert.match(html, /<meta[^>]+name=["']viewport["']/i, page + " has viewport");
    assert.match(html, /<title>[^<]+<\/title>/i, page + " has title");
  }
});
test("shared stylesheet and progressive enhancement script exist", () => {
  assert.ok(fs.existsSync("styles.css"));
  assert.ok(fs.existsSync("app.js"));
  const js = fs.readFileSync("app.js", "utf8");
  assert.match(js, /aria-expanded/);
  assert.match(js, /reportValidity/);
});
