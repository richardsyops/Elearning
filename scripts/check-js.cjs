const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const root = process.cwd();
const files = [];
function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(target);
    else if (entry.isFile() && entry.name.endsWith(".js")) files.push(target);
  }
}
walk(root);
const errors = [];
for (const file of files) {
  try { execFileSync(process.execPath, ["--check", file], { stdio: "pipe" }); }
  catch (error) { errors.push(path.relative(root, file) + ": " + (error.stderr || error.message).toString()); }
}
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log("JavaScript syntax check passed: " + files.length + " files.");
