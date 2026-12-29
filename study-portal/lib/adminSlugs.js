const ADMIN_SLUGS = new Set([
  "enrollmentmanager", "announcements", "formstracker", "user", "bulkuser", "config", "configurator",
  "questionaudit",
  "batch-creator", "attendance", "students", "support", "teacher-manager", "holidays",
  "play-admin", "mocks-editor", "test-generator", "rceditor", "wotd",
]);
if (!require("./myTest").OPEN_FOR_STUDENTS) ADMIN_SLUGS.add("make-test");
function visibleSlug(slug, type) { return type !== "admin" && ADMIN_SLUGS.has(slug) ? "dashboard" : slug; }
module.exports = { ADMIN_SLUGS, visibleSlug };
