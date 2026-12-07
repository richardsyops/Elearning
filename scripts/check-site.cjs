const fs = require("node:fs");
const path = require("node:path");
const root = process.cwd();
const pages = ["index.html", "Courses.html", "contact.html", "pages.html", "elearning about (2).html", "portal.html", "learn.html", "account.html", "admin.html", "engagement.html", "firebase-setup.html"];
const errors = [];
for (const page of pages) {
  const file = path.join(root, page);
  if (!fs.existsSync(file)) { errors.push("Missing page: " + page); continue; }
  const html = fs.readFileSync(file, "utf8");
  if (!/<html[^>]*lang=/i.test(html)) errors.push(page + ": missing document language");
  if (!/<meta[^>]+name=["']viewport["']/i.test(html)) errors.push(page + ": missing viewport");
  if (!/<title>[^<]+<\/title>/i.test(html)) errors.push(page + ": missing title");
  if (!/href=["'][^"']+\.css["']/.test(html)) errors.push(page + ": missing stylesheet");
  const links = [...html.matchAll(/(?:href|src)=["']([^"'#]+)["']/g)].map(match => match[1]);
  for (const link of links) {
    if (/^(https?:|mailto:|tel:|data:|javascript:)/i.test(link)) continue;
    const target = path.resolve(root, decodeURIComponent(link.split("?")[0]));
    if (!target.startsWith(root + path.sep) && target !== root) errors.push(page + ": unsafe local path " + link);
    else if (!fs.existsSync(target)) errors.push(page + ": missing local asset " + link);
  }
}
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log("Site check passed: " + pages.length + " pages and all referenced local assets exist.");
