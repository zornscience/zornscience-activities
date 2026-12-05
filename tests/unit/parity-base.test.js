// The parity script's base revision (tests/parity/parity.js, audit finding D-01): it reaches git as one argument and
// never passes through a shell, so ordinary branch names with parentheses work and shell syntax in a name is inert.
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const {execFileSync} = require("node:child_process");
const {extractBase} = require("../parity/parity.js");

function repo() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "zsa-parity-repo-"));
  const git = (...a) => execFileSync("git", a, {cwd: dir, stdio: "pipe"});
  git("init", "-q");
  fs.writeFileSync(path.join(dir, "page.html"), "base page\n");
  git("add", "page.html");
  git("-c", "user.name=Test", "-c", "user.email=test@example.com", "commit", "-q", "-m", "base");
  return {dir, git};
}

test("a branch name with parentheses or shell syntax is one revision, and nothing in it runs", () => {
  const r = repo();
  const names = ["fix(parens)", "x$(touch${IFS}pwned)", "y`touch${IFS}pwned2`", "z;touch${IFS}pwned3"];
  for (const name of names) {
    execFileSync("git", ["check-ref-format", "refs/heads/" + name]);
    r.git("branch", name);
    const out = fs.mkdtempSync(path.join(os.tmpdir(), "zsa-parity-out-"));
    extractBase(name, out, r.dir);
    assert.equal(fs.readFileSync(path.join(out, "page.html"), "utf8"), "base page\n", name);
  }
  for (const f of ["pwned", "pwned2", "pwned3"]) assert.ok(!fs.existsSync(path.join(r.dir, f)) && !fs.existsSync(f), f + " must not exist");
});

test("the default kind of base (a remote-style ref or a commit id) still works", () => {
  const r = repo();
  r.git("update-ref", "refs/remotes/origin/main", "HEAD");
  const id = r.git("rev-parse", "HEAD").toString().trim();
  for (const base of ["origin/main", id]) {
    const out = fs.mkdtempSync(path.join(os.tmpdir(), "zsa-parity-out-"));
    extractBase(base, out, r.dir);
    assert.ok(fs.existsSync(path.join(out, "page.html")), base);
  }
});

test("a missing base or one that looks like an option stops with a clear message", () => {
  const r = repo();
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "zsa-parity-out-"));
  assert.throws(() => extractBase("origin/no-such-branch", out, r.dir), /is not in this repository/);
  assert.throws(() => extractBase("--output=/tmp/x", out, r.dir), /needs a branch, tag or commit/);
  assert.throws(() => extractBase("", out, r.dir), /needs a branch, tag or commit/);
  assert.deepEqual(fs.readdirSync(out), []);
});
