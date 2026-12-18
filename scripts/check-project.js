/* Lightweight, dependency-free structural checks for a clean StayScape checkout. */
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const root = path.resolve(__dirname, "..");
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");
const exists = (relative) => fs.existsSync(path.join(root, relative));

function check(condition, message) {
  assert.ok(condition, message);
  console.log(`✓ ${message}`);
}

const rootPackage = JSON.parse(read("package.json"));
const backendPackage = JSON.parse(read("backend/package.json"));
const seedData = require("../backend/data.js");
const server = read("backend/server.js");
const hotelsModel = read("backend/models/Hotel.js");
const reviewsModel = read("backend/models/Review.js");
const bookingsModel = read("backend/models/Booking.js");
const gitignore = read(".gitignore");

check(rootPackage.workspaces?.includes("backend"), "root npm workspace includes backend/");
check(["seed", "dev", "start", "check"].every((name) => Boolean(rootPackage.scripts?.[name])), "root npm scripts include seed, dev, start, and check");
check(backendPackage.scripts?.seed && backendPackage.scripts?.dev, "backend seed and dev scripts are configured");
check(seedData.hotels.length >= 10, `seed data contains ${seedData.hotels.length} hotels (10 required)`);
check(seedData.reviews.length > 0, "seed data contains guest reviews");

for (const [name, source] of [["Hotel", hotelsModel], ["Review", reviewsModel], ["Booking", bookingsModel]]) {
  const fields = (source.match(/\b(?:type|default|required|enum|min|max|lowercase|trim):/g) || []).length;
  check(fields >= 5, `${name} model defines multiple schema constraints/fields`);
}

for (const route of [
  'app.get("/api/hotels"',
  'app.get("/api/hotels/:id"',
  'app.post("/api/hotels"',
  'app.put("/api/hotels/:id"',
  'app.delete("/api/hotels/:id"',
  'app.get("/api/reviews"',
  'app.post("/api/reviews"',
]) check(server.includes(route), `API route exists: ${route.replace('app.', '').replace('"', "")}`);

check(server.includes("status: 400") || server.includes("fail(res, 400"), "API has 400-level validation responses");
check(server.includes("fail(res, 404"), "API has 404 not-found responses");
check(read("frontend/js/services/http.js").includes("fetch("), "front-end service layer uses fetch()");
check(fs.readdirSync(path.join(root, "frontend/pages")).filter((f) => f.endsWith(".html")).length >= 3, "front-end includes at least three additional pages");
check(gitignore.includes("node_modules/") && gitignore.includes(".env"), ".gitignore excludes dependencies and environment secrets");

for (const name of ["landing-light.png", "landing-dark.png", "listing-light.png", "listing-dark.png", "details-light.png", "details-dark.png", "manage-light.png", "manage-dark.png"]) {
  const file = path.join(root, "docs/screenshots", name);
  check(fs.existsSync(file) && fs.statSync(file).size > 10_000, `screenshot exists: docs/screenshots/${name}`);
}

console.log("\nStayScape structural checks passed. MongoDB runtime and API integration still require a running MongoDB service.");
