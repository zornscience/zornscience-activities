// The answer keys from the labs' teacher notes are kept out of this public repository (teachers request them; the
// originals are in a teachers-only Drive folder). To check a key against its lab, save it as teacher-keys/<lab>.md,
// which git ignores. Without the file, keyHas() passes and keyMatch() does nothing, so the rest of each test still runs
// and CI never needs the keys; tests/unit/site-build.test.js reports which keys were present.
"use strict";
const fs = require("node:fs"), path = require("node:path"), assert = require("node:assert/strict");
const DIR = path.join(__dirname, "..", "..", "teacher-keys");
const teacherKey = lab => {
  const file = path.join(DIR, lab + ".md");
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
};
const keyHas = (key, s) => key === null || key.includes(s);
const keyMatch = (key, re, message) => { if (key !== null) assert.match(key, re, message); };
module.exports = {DIR, teacherKey, keyHas, keyMatch};
