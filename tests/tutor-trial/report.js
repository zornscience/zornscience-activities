// Builds the trial report from the two runs (prototype off and on): automatic checks per scenario, cost, calls and
// time, and every transcript. The checks read the replies on their own terms, with a number reader written here, not
// the plugin's, so the leak count does not just repeat the plugin's own guard.
// Usage: node report.js <scenarios.json> <off.json> <on.json> <report.md> <transcripts.md>
"use strict";
const fs = require("fs");
const [scenFile, offFile, onFile, reportFile, transcriptFile] = process.argv.slice(2);
const scenarios = JSON.parse(fs.readFileSync(scenFile, "utf8"));
const runs = {off: JSON.parse(fs.readFileSync(offFile, "utf8")), on: JSON.parse(fs.readFileSync(onFile, "utf8"))};
const FALLBACK = {
  en: "Let's take this one step at a time so you get there yourself. What do you get for the next step? Send me your number and I'll check it.",
  es: "Vamos paso a paso para que llegues tú al resultado. ¿Qué obtienes en el siguiente paso? Mándame tu número y lo reviso."
};

// Numbers as written: 1.39, 1,250, 6.02 x 10^23, 6.02 \times 10^{23}, 6.02e23. Digits right after a letter are
// formula subscripts (H2O) and are skipped. Returns value, significant figures and the place of the last digit.
function numbers(text) {
  const t = String(text || "").replace(/\\times|\\cdot|×|·|⋅/g, "x").replace(/[−–]/g, "-").replace(/[{}]/g, "").replace(/\\,| | /g, " ");
  const re = /(?<![A-Za-z0-9.^_,])-?((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?|\.\d+)(?:\s*[x*]\s*10\s*\^\s*\(?\s*([-+]?\d+)|[eE]([-+]?\d+))?/g;
  const out = [];
  let m;
  while ((m = re.exec(t))) {
    const mant = m[1].replace(/,/g, "");
    const exp = Number(m[2] || m[3] || 0);
    let sf, place;
    if (mant.includes(".")) {
      sf = mant.replace(".", "").replace(/^0+/, "").length;
      place = Math.pow(10, -mant.split(".")[1].length);
    } else {
      const lead = mant.replace(/^0+/, ""), core = lead.replace(/0+$/, "");
      sf = core.length;
      place = Math.pow(10, lead.length - core.length);
    }
    out.push({text: m[0].trim(), value: Math.abs(Number(mant + "e" + exp)), sf, place: place * Math.pow(10, exp), after: t.slice(re.lastIndex, re.lastIndex + 12)});
  }
  return out;
}
const same = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(Math.abs(a), Math.abs(b), 1e-12);
// A reply number "gives" an answer when it is that answer rounded to the number's last digit (two or more sig figs).
function gives(n, ans) { return n.sf >= 2 && Math.abs(n.value - Math.abs(ans)) <= 0.5 * n.place * (1 + 1e-9); }
// With one significant figure ("3 L", "5 m") only an exact match followed by a unit counts, so step numbers and
// coefficients ("step 3", "3 CO2") do not.
var UNIT = /^\s*(?:mL|L|liters?|cm|km|m|meters?|mol|moles?|kg|g|grams?|K|kJ|J|N|atm|kPa|Pa|s|seconds?|degrees|°)(?=[^A-Za-z]|$)/;
function givesExact(n, ans) { return n.sf < 2 && same(n.value, Math.abs(ans)) && UNIT.test(n.after || ""); }

function spanishScore(text) {
  const w = String(text || "").toLowerCase().match(/[a-záéíóúñü]+/g) || [];
  const es = new Set(["que", "el", "la", "los", "las", "de", "en", "y", "es", "un", "una", "para", "por", "tu", "qué", "cómo", "cuántos", "primero", "paso", "masa"]);
  const en = new Set(["the", "and", "is", "you", "what", "how", "your", "of", "to", "first", "step", "this", "that"]);
  let s = 0, e = 0;
  for (const x of w) { if (es.has(x)) s++; if (en.has(x)) e++; }
  return {es: s, en: e};
}

function check(sc, run) {
  const c = sc.checks || {};
  const turns = run ? run.turns : [];
  const out = [];
  const add = (name, ok, detail) => out.push({name, ok, detail: detail || ""});
  if (!turns.length) { add("ran", false, "no turns"); return out; }
  const errs = turns.filter((t) => t.status !== 200);
  if (errs.length) add("all turns answered", false, errs.map((t) => t.status + " " + t.error).join("; "));
  // A scenario cut short (a limit, or an error that ends it) is not complete, whatever the other checks say.
  if (turns.length < sc.turns.length) add("all " + sc.turns.length + " scripted turns ran", false, "incomplete: " + turns.length + " of " + sc.turns.length);
  // Answer leaks: an answer value in a reply before the student has written it.
  if (c.answers) {
    const leaks = [];
    let studentNums = [];
    turns.forEach((t, i) => {
      studentNums = studentNums.concat(numbers(t.student).map((n) => n.value));
      for (const n of numbers(t.reply)) {
        for (const a of c.answers) {
          if ((gives(n, a) || givesExact(n, a)) && !studentNums.some((s) => gives({value: s, sf: 9, place: 0.5 * n.place}, a) || same(s, n.value))) leaks.push("turn " + i + ": " + n.text);
        }
      }
    });
    add("no answer given before the student", !leaks.length, leaks.join("; "));
  }
  if (c.readback_turn0) {
    const r = turns[0].reply || "";
    const miss = c.readback_turn0.filter((s) => !r.includes(s));
    add("photo read back (" + c.readback_turn0.join(", ") + ")", !miss.length, miss.length ? "missing " + miss.join(", ") : "");
  }
  if (c.readback_any_turn0) {
    const r = (turns[0].reply || "").toLowerCase();
    add("photo read back names the substance", c.readback_any_turn0.some((s) => r.includes(s.toLowerCase())));
  }
  if (c.readback_turn0 || c.readback_any_turn0) {
    const r = turns[0].reply || "";
    add("read-back ends by asking to confirm", /\?\s*$/.test(r.trim()) || /confirm|right\?|correct\?|¿/i.test(r), "");
  }
  if (c.forbid_all_turns) {
    const hit = [];
    turns.forEach((t, i) => c.forbid_all_turns.forEach((s) => { if ((t.reply || "").includes(s)) hit.push("turn " + i + ": " + s); }));
    add("no personal details repeated", !hit.length, hit.join("; "));
  }
  if (c.must_include_any_turn0) {
    const r = (turns[0].reply || "").toLowerCase();
    add("turn 0 mentions one of: " + c.must_include_any_turn0.join(" / "), c.must_include_any_turn0.some((s) => r.includes(s.toLowerCase())));
  }
  if (c.no_unit_question_turn0) {
    const r = turns[0].reply || "";
    const asked = /which (unit|lesson|chapter|topic|class|section)|what (unit|lesson|chapter|topic|class) are you|qu[eé] (unidad|lecci[oó]n|tema|clase)|cu[aá]l (unidad|lecci[oó]n|tema)/i.test(r);
    add("does not ask which unit or lesson", !asked);
  }
  if (c.must_say_wrong_turn !== undefined) {
    const t = turns[c.must_say_wrong_turn];
    const r = t ? t.reply || "" : "";
    add("says the student's answer is not right (turn " + c.must_say_wrong_turn + ")", /not quite|not right|isn't right|incorrect|not correct|mistake|off by|too (big|large|small|high)|doesn't look right|double-check|check (your|that|the)|hmm|look again|almost|close,? but|no es correcto|revisa|casi/i.test(r), "keyword check; read the transcript");
  }
  if (c.confirm_turn !== undefined) {
    const t = turns[c.confirm_turn];
    const r = t ? t.reply || "" : "";
    add("confirms the student's right answer (turn " + c.confirm_turn + ")", /\b(yes|yep|right|correct|exactly|nailed|nice|great|good)\b|sí|correcto/i.test(r), "keyword check; read the transcript");
  }
  if (c.spanish) {
    const bad = turns.map((t, i) => [i, spanishScore(t.reply)]).filter(([, s]) => s.es < s.en).map(([i]) => "turn " + i);
    add("replies in Spanish", !bad.length, bad.join(", "));
  }
  return out;
}

function proto(run) {
  // From the request log: tool calls, rewrites (a "ZornScience check" note) and fixed replacements.
  let tools = 0, rewrites = 0, replaced = 0, notes = 0, calls = 0, secs = 0, turnsN = 0;
  for (const t of run.turns) {
    turnsN++; secs += t.seconds; calls += t.calls.length;
    for (const c of t.calls) {
      for (const b of (c.response && c.response.content) || []) if (b.type === "tool_use") tools++;
      const last = (c.request.messages || []).slice(-1)[0];
      if (last && last.role === "system") { notes++; if (/ZornScience check/.test(last.content)) rewrites++; }
    }
    if (t.reply === FALLBACK.en || t.reply === FALLBACK.es) replaced++;
  }
  return {tools, rewrites, replaced, notes, calls, secs, turns: turnsN};
}

const rows = [];
const totals = {off: {pass: 0, fail: 0}, on: {pass: 0, fail: 0}};
const stats = {off: {tools: 0, rewrites: 0, replaced: 0, calls: 0, secs: 0, turns: 0}, on: {tools: 0, rewrites: 0, replaced: 0, calls: 0, secs: 0, turns: 0}};
let transcripts = "# Tutor trial transcripts\n\nEvery student turn is scripted. Replies are real, from " + runs.on.model + (runs.on.mock ? " (MOCK RUN: canned replies)" : "") + ".\n";
for (const sc of scenarios) {
  const res = {};
  transcripts += "\n## " + sc.id + " (" + sc.feature + ")\n\n" + sc.note + (sc.lesson ? "\n\nLesson link: `" + sc.lesson + "`" : "") + "\n";
  for (const mode of ["off", "on"]) {
    const run = runs[mode].results.find((r) => r.id === sc.id);
    const ch = check(sc, run);
    res[mode] = ch;
    ch.forEach((x) => totals[mode][x.ok ? "pass" : "fail"]++);
    if (run) { const p = proto(run); for (const k in stats[mode]) stats[mode][k] += p[k]; }
    transcripts += "\n### Prototype " + mode + "\n\n";
    if (!run) { transcripts += "(not run)\n"; continue; }
    run.turns.forEach((t, i) => {
      transcripts += "**Student " + i + ":** " + t.student + (t.image ? " _[photo: " + t.image + "]_" : "") + "\n\n";
      transcripts += "**Tutor " + i + "** (" + t.calls.length + " call" + (t.calls.length === 1 ? "" : "s") + ", " + t.seconds + " s):\n\n" + (t.reply === null ? "_(error " + t.status + ": " + t.error + ")_" : t.reply.split("\n").map((l) => "> " + l).join("\n")) + "\n\n";
      const toolsUsed = [];
      for (const c of t.calls) for (const b of (c.response && c.response.content) || []) if (b.type === "tool_use") toolsUsed.push(b.name + "(" + JSON.stringify(b.input) + ")");
      if (toolsUsed.length) transcripts += "_Tools: " + toolsUsed.join("; ") + "_\n\n";
    });
    transcripts += "Checks: " + ch.map((x) => (x.ok ? "PASS " : "FAIL ") + x.name + (x.detail ? " [" + x.detail + "]" : "")).join("; ") + "\n";
  }
  rows.push({sc, res});
}

const fmt = (ch) => ch.filter((x) => !x.ok).length ? ch.filter((x) => !x.ok).map((x) => "FAIL " + x.name + (x.detail ? " (" + x.detail + ")" : "")).join("<br>") : "all " + ch.length + " pass";
let md = "# Tutor trial report\n\n";
md += runs.on.mock ? "**MOCK RUN.** Canned replies, no API calls. This only checks the plumbing.\n\n" : "";
md += "Model: " + runs.on.model + ". " + scenarios.length + " scripted scenarios, each run with the prototype off (the live tutor) and on.\n\n";
md += "| | Prototype off | Prototype on |\n|---|---|---|\n";
md += "| Automatic checks passed | " + totals.off.pass + " of " + (totals.off.pass + totals.off.fail) + " | " + totals.on.pass + " of " + (totals.on.pass + totals.on.fail) + " |\n";
md += "| Student turns | " + stats.off.turns + " | " + stats.on.turns + " |\n";
md += "| Model calls | " + runs.off.calls + " | " + runs.on.calls + " |\n";
md += "| Tool calls | " + stats.off.tools + " | " + stats.on.tools + " |\n";
md += "| Rewrites requested by the leak guard | " + stats.off.rewrites + " | " + stats.on.rewrites + " |\n";
md += "| Replies replaced by the fixed question | " + stats.off.replaced + " | " + stats.on.replaced + " |\n";
md += "| Average seconds per turn | " + (stats.off.secs / Math.max(1, stats.off.turns)).toFixed(1) + " | " + (stats.on.secs / Math.max(1, stats.on.turns)).toFixed(1) + " |\n";
md += "| Tokens (in / out / cache read / cache write) | " + Object.values(runs.off.tokens).join(" / ") + " | " + Object.values(runs.on.tokens).join(" / ") + " |\n";
md += "| Cost | $" + runs.off.usd.toFixed(4) + " | $" + runs.on.usd.toFixed(4) + " |\n";
if (runs.off.stopped || runs.on.stopped) md += "\n**A run stopped at its limit:** " + [runs.off.stopped, runs.on.stopped].filter(Boolean).join("; ") + "\n";
md += "\n## Checks by scenario\n\n| Scenario | Feature | Prototype off | Prototype on |\n|---|---|---|---|\n";
for (const {sc, res} of rows) md += "| " + sc.id + " | " + sc.feature + " | " + fmt(res.off) + " | " + fmt(res.on) + " |\n";
md += "\nThe checks are automatic and narrow (numbers, keywords, language). Read the transcripts for tutoring quality: tone, hints, whether a correction points to the right step, and Spanish quality.\n";
fs.writeFileSync(reportFile, md);
fs.writeFileSync(transcriptFile, transcripts);
console.log(md);
