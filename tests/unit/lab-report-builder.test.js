// Lab Report Builder: the report's data and how a saved one is cleaned, the table reader, the checks for missing parts
// in English and Spanish, the bridge, the exports (rich text, plain text and the Word file, unzipped here), where the
// report is kept and how it is erased, proof that it is never sent, and the English and Spanish words.
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const model = require("../../lab-report-builder/model.js");
const doc = require("../../lab-report-builder/doc.js").use(model);
const content = require("../../lab-report-builder/content.js");
const copy = require("../../lab-report-builder/copy.js");

const DIR = path.join(__dirname, "..", "..", "lab-report-builder");
const read = (f) => fs.readFileSync(path.join(DIR, f), "utf8");
const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
function report() {
  const s = model.blank();
  s.mode = "full"; s.text.title = "Pendulum Length & Period <1>";
  s.text.question = "How does the length of a pendulum affect its period?";
  s.text.prediction = "If the length increases, then the period increases because the bob travels farther.";
  s.text.procedure = "The time for 10 swings was measured with a stopwatch in 3 trials.";
  s.text.calculations = "Average = (1.40 s + 1.42 s) \u00F7 2 = 1.41 s";
  s.text.claim = "As the length increased, the period increased.";
  s.evidence = ["When the length was 50 cm, the period was 1.42 s.", "When the length was 100 cm, the period was 2.01 s."];
  s.text.idea = "The equation T = 2\u03C0\u221A(L/g) shows that the period depends on the square root of the length.";
  s.text.link = "Doubling L multiplied T by about 1.4, so the data fit the equation. H\u2082O and m/s\u00B2 are fine.";
  s.text.error = "Reaction time may have made each period too high. Next time, a photogate could be used.";
  s.table = {caption: "Period at each length", head: ["Length (cm)", "Period (s)"], rows: [["50", "1.42"], ["100", "2.01"]]};
  s.pics = [{src: PNG, w: 800, h: 400, caption: "Period and length", alt: "The curve rises."}];
  return s;
}
const keys = (s, id) => model.check(s, id).map((f) => f.key);
const labels = (es) => ({report: "Lab Report", table: es ? "Tabla" : "Table", figure: es ? "Figura" : "Figure", sections: Object.fromEntries(model.ORDER.map((id) => [id, es ? copy.es[content.sections[id].heading] : content.sections[id].heading]))});

test("lrb: a short report has 5 parts, a full one has the lab worksheet's sections in order, and Change parts adds or drops only the optional ones", () => {
  const s = model.blank();
  assert.deepEqual(model.sections(s), ["question", "data", "claim", "evidence", "reasoning"]);
  s.mode = "full";
  assert.deepEqual(model.sections(s), ["question", "prediction", "procedure", "data", "calculations", "claim", "evidence", "reasoning", "error"]);
  s.extra.background = s.extra.sources = true; s.extra.calculations = false;
  assert.deepEqual(model.sections(s), ["question", "background", "prediction", "procedure", "data", "claim", "evidence", "reasoning", "error", "sources"]);
  assert.ok(model.isEmpty(model.blank()));
  assert.ok(!model.isEmpty(report()));
});

test("lrb: a finished report has nothing missing, and an empty one says so once for each part", () => {
  const s = report();
  model.sections(s).forEach((id) => { assert.deepEqual(keys(s, id), [], id); assert.equal(model.status(s, id), "done", id); });
  const b = model.blank(); b.mode = "full";
  model.sections(b).forEach((id) => { assert.deepEqual(keys(b, id), ["empty"], id); assert.equal(model.status(b, id), "empty", id); });
});

test("lrb: the checks find a blank, a missing unit, a number that is not in the table, an opinion and human error, and leave good writing alone", () => {
  const s = report();
  s.text.claim = "As ___ increased, the period increased.";
  assert.ok(keys(s, "claim").includes("blank")); assert.equal(model.status(s, "claim"), "started");
  s.text.claim = "I think the period got longer because the string is long.";
  assert.deepEqual(keys(s, "claim"), ["opinion", "claim-because", "first-person"]);
  s.text.claim = "Does the period change?";
  assert.ok(keys(s, "claim").includes("claim-question"));
  s.text.claim = "Mass made no difference.";
  assert.ok(keys(s, "claim").includes("claim-topic"));
  s.evidence = ["The period went up a lot."];
  assert.deepEqual(keys(s, "evidence"), ["evidence-number", "evidence-one"]);
  s.evidence = ["When the length was 50 cm, the period was 1.42.", "At 100 cm it was 2.10 s."];
  assert.deepEqual(model.check(s, "evidence"), [{key: "evidence-unit", where: "evidence", values: {n: "1.42"}}, {key: "evidence-table", where: "evidence", values: {n: "2.10"}}]);
  // A result worked out from the data, a trial's number, a small count and a formula are not typos.
  s.evidence = ["The average period was 1.715 s in 3 trials.", "Table 1 shows 2.01 s for H2O in Trial 2."];
  assert.deepEqual(keys(s, "evidence"), []);
  s.text.error = "Human error.";
  assert.deepEqual(keys(s, "error"), ["error-human", "error-direction", "error-improve"]);
  s.text.idea = "As the length increased, the period increased."; s.text.claim = "As the length increased, the period increased.";
  assert.ok(keys(s, "reasoning").includes("idea-repeat"));
  s.text.procedure = "The bob was pulled back and let go.";
  assert.deepEqual(keys(s, "procedure"), ["procedure-amounts"]);
  s.table.head = ["Length", "Period (s)"]; s.table.rows[1][1] = ""; s.table.caption = "";
  assert.deepEqual(model.check(s, "data").map((f) => [f.key, f.values.name || f.values.n]), [["data-unit", "Length"], ["data-gap", 2], ["data-caption", undefined]]);
});

test("lrb: numbers are read the way students write them, and a sentence frame that is filled in passes its own check", () => {
  const bare = (t) => model.numbers(t).filter((n) => !n.unit && !n.label).map((n) => n.raw);
  ["The pressure was 1,200 kPa.", "It was 12,3 \u00B0C.", "It was 12.3 \u00B1 0.2 \u00B0C.", "The speed was 3.0 \u00D7 10\u2078 m/s.", "The final pH was 7.2.", "The pH rose from 3.1 to 7.2.", "The rises were 12.3, 12.1 and 4.1 \u00B0C.", "On day 5, it grew 3 cm.",
    "In test tube 3, 5 mL was used.", "Trials 1, 2, and 3 gave 5 s.", "Los ensayos 1, 2 y 3 dieron 5 s.", "The ratio was 1:3.", "The volume was 25cm3.", "2H2O and CO2"].forEach((t) => assert.deepEqual(bare(t), [], t));
  assert.deepEqual(bare("The mass was 5."), ["5"]); assert.deepEqual(bare("The mass was 5, and it fell."), ["5"]);
  assert.deepEqual(model.numbers("1,200 kPa, 12,3 cm, 0,500 g").map((n) => n.value), [1200, 12.3, .5]);
  ["1,200", "12,3", "-4.5", "3.0 \u00D7 10\u2078"].forEach((t) => assert.ok(model.isNumber(t), t)); assert.ok(!model.isNumber("1,2,3"));
  assert.equal(model.valueWithUnit({head: ["Pressure (kPa)"], rows: [["1,200"]]}, 0, 0), "1,200 kPa");
  // A number rounded from the table is not a typo.
  const r = report(); r.evidence = ["The period was 1.4 s at 50 cm.", "It was 2.01 s at 100 cm."]; assert.deepEqual(keys(r, "evidence"), []);
  [false, true].forEach((es) => {
    const s = report(), fill = (f) => (es ? copy.es[f] : f).replace(/___/g, "luz");
    content.sections.reasoning.linkFrames.forEach((f) => { s.text.link = fill(f); assert.deepEqual(keys(s, "reasoning"), [], fill(f)); });
    content.sections.claim.frames.forEach((f) => { s.text.claim = fill(f); assert.deepEqual(keys(s, "claim").filter((k) => k !== "claim-topic"), [], fill(f)); });
    content.sections.prediction.frames.forEach((f) => { s.text.prediction = fill(f); assert.deepEqual(keys(s, "prediction"), [], fill(f)); });
  });
  ["This made the volume too large. It could be fixed.", "This underestimated the mass. It could be fixed.", "Sali\u00F3 demasiado grande. Se puede repetir."].forEach((t) => { r.text.error = t; assert.deepEqual(keys(r, "error"), [], t); });
});

test("lrb: a heading such as Trial 1 still needs a unit, and Trial, Day or a unit in the table's title does not", () => {
  const s = report(); s.table = {caption: "Mass of each sample", head: ["Day", "Trial 1"], rows: [["1", "2.5"], ["2", "2.6"]]};
  assert.deepEqual(model.check(s, "data").map((f) => [f.key, f.values.name]), [["data-unit", "Trial 1"]]);
  s.table.caption = "Mass of each sample (g)"; assert.deepEqual(keys(s, "data"), []);
  s.table = {caption: "Mass", head: ["Trial", "Percent error"], rows: [["1", "2.5"]]}; assert.deepEqual(keys(s, "data"), []);
});

test("lrb: the checks read Spanish the same way", () => {
  const s = report();
  s.text.question = "\u00BFC\u00F3mo afecta la longitud de un p\u00E9ndulo a su periodo?";
  s.text.claim = "Cuando aument\u00F3 la longitud, aument\u00F3 el periodo."; assert.deepEqual(keys(s, "claim"), []);
  s.text.claim = "Creo que el periodo aument\u00F3 porque la cuerda es larga."; assert.deepEqual(keys(s, "claim").slice(0, 2), ["opinion", "claim-because"]);
  s.text.prediction = "Si aumenta la longitud, entonces aumenta el periodo porque recorre m\u00E1s distancia."; assert.deepEqual(keys(s, "prediction"), []);
  s.text.idea = "La ecuaci\u00F3n T = 2\u03C0\u221A(L/g) relaciona el periodo con la longitud."; s.text.link = "Al duplicar L, T aument\u00F3, as\u00ED que los datos coinciden."; assert.deepEqual(keys(s, "reasoning"), []);
  s.text.error = "El tiempo de reacci\u00F3n pudo hacer que cada periodo saliera demasiado alto. La pr\u00F3xima vez, se podr\u00EDa usar una fotocompuerta."; assert.deepEqual(keys(s, "error"), []);
  s.text.error = "Error humano."; assert.ok(keys(s, "error").includes("error-human"));
});

test("lrb: every strong example passes its own check, in both languages, and every weak claim, evidence and error example does not", () => {
  const cloth = (es) => {
    const s = model.blank(), w = (t) => es ? copy.es[t] : t; s.mode = "full"; s.extra.background = s.extra.sources = true; s.text.title = "x";
    ["question", "background", "prediction", "procedure", "calculations", "claim", "error", "sources"].forEach((id) => { s.text[id] = w(content.sections[id].strong); });
    const parts = w(content.sections.reasoning.strong).split(". "); s.text.idea = parts[0] + "."; s.text.link = parts.slice(1).join(". ");
    s.evidence = [w(content.sections.evidence.strong)];
    return s;
  };
  [false, true].forEach((es) => {
    const s = cloth(es);
    model.ORDER.filter((id) => id !== "data").forEach((id) => assert.deepEqual(keys(s, id).filter((k) => k !== "evidence-one"), [], (es ? "es " : "en ") + id));
    ["claim", "error"].forEach((id) => { s.text[id] = es ? copy.es[content.sections[id].weak] : content.sections[id].weak; assert.notDeepEqual(keys(s, id), [], id); });
  });
});

test("lrb: first person is found without mistaking iodine, Part I or miles for it", () => {
  ["I measured it.", "We measured it.", "This was my result.", "Usamos agua y nosotros medimos.", "Este fue mi resultado."].forEach((t) => assert.ok(model.firstPerson(t), t));
  ["Part I of the lab was repeated.", "I\u2082 was added.", "I and Br react.", "It traveled 3 mi in one hour.", "Se midi\u00F3 la masa."].forEach((t) => assert.ok(!model.firstPerson(t), t));
});

test("lrb: a pasted table is read from a spreadsheet or a CSV file, one value is not a table, and what does not fit is reported", () => {
  assert.deepEqual(model.parseTable("Time (s)\tHeight (cm)\r\n0\t1.5\r\n1\t2.5\r\n"), [["Time (s)", "Height (cm)"], ["0", "1.5"], ["1", "2.5"]]);
  assert.deepEqual(model.parseTable('a,b\n"1,000",2\n"say ""hi""",3'), [["a", "b"], ["1,000", "2"], ['say "hi"', "3"]]);
  assert.deepEqual(model.parseTable("1\n2\n3"), [["1"], ["2"], ["3"]]);
  assert.equal(model.parseTable("12.5"), null); assert.equal(model.parseTable("Red, white"), null); assert.equal(model.parseTable(""), null);
  assert.deepEqual(model.parseTable("1,200\n1,350"), [["1,200"], ["1,350"]]); assert.deepEqual(model.parseTable("It turned blue, then clear\nBubbles formed, and it got hot").length, 2); assert.equal(model.parseTable("It turned blue, then clear\nBubbles formed, and it got hot")[0].length, 1);
  // A long observation is kept whole, and a very long one says that it was cut.
  const note = "The solution turned from clear to cloudy white and small bubbles formed on the metal", kept = model.placeRows(model.blank().table, [[note], ["x".repeat(400)]], 0, 0);
  assert.equal(kept.table.rows[0][0], note); assert.equal(kept.cut, true); assert.equal(model.placeRows(model.blank().table, [[note]], 0, 0).cut, false);
  const placed = model.placeRows(model.blank().table, [["A", "B", "C", "D"], ["1", "2", "3", "4"]], -1, 0);
  assert.deepEqual(placed.table.head, ["A", "B", "C", "D"]); assert.deepEqual(placed.table.rows[0], ["1", "2", "3", "4"]); assert.equal(placed.cut, false);
  const big = model.placeRows(model.blank().table, Array.from({length: 60}, (x, i) => Array.from({length: 12}, () => String(i))), 0, 0);
  assert.equal(big.cut, true); assert.equal(big.table.rows.length, model.LIMIT.rows); assert.equal(big.table.head.length, model.LIMIT.cols);
  const t = report().table;
  assert.equal(model.valueWithUnit(t, 0, 1), "1.42 s");
  assert.equal(model.valueWithUnit({head: ["Error (%)"], rows: [["4.5"]]}, 0, 0), "4.5%");
});

test("lrb: a report read back from storage or a file is cleaned: only known text, small PNG or JPEG pictures, and no surprises", () => {
  const s = report();
  assert.deepEqual(model.clean(JSON.parse(JSON.stringify(s))), s);
  [null, 5, "x", [], {}, {v: 2}].forEach((bad) => assert.equal(model.clean(bad), null));
  const odd = model.clean({v: 1, mode: "evil", step: "claims", support: 9, text: {claim: ["x"], title: "a\u0000b", nope: "x"}, evidence: "x", table: {head: [1, "ok"], rows: ["x", [null, "2"]]}, ticks: {claim: ["yes", true]},
    pics: [{src: "https://example.com/a.png", w: 5, h: 5}, {src: "data:image/svg+xml;base64,AAAA", w: 5, h: 5}, {src: "javascript:alert(1)", w: 5, h: 5}, {src: PNG, w: 1e9, h: 5}, {src: PNG, w: 5, h: 5, caption: 7}]});
  assert.equal(odd.mode, "cer"); assert.equal(odd.step, "question"); assert.equal(odd.support, "frames"); assert.equal(odd.text.claim, ""); assert.equal(odd.text.title, "ab"); assert.equal("nope" in odd.text, false);
  assert.deepEqual(odd.evidence, ["", ""]); assert.deepEqual(odd.table.head, ["", "ok"]); assert.deepEqual(odd.table.rows, [["", ""], ["", "2"]]); assert.deepEqual(odd.ticks.claim, [false, true]);
  assert.deepEqual(odd.pics, [{src: PNG, w: 5, h: 5, caption: "", alt: ""}]);
  // A name from Object's own prototype is not a field.
  assert.equal(model.clean(JSON.parse('{"v":1,"__proto__":{"mode":"full"},"text":{"__proto__":{"claim":"x"}}}')).text.claim, "");
});

test("lrb: the bridge follows the argument, says when reasoning has no evidence under it, and is crossed only when every part is there", () => {
  const s = model.blank(), line = () => model.bridge(s).line;
  assert.equal(line(), "start");
  s.text.question = "How?"; assert.equal(line(), "data");
  s.table.rows[0][0] = "1"; assert.equal(line(), "ready");
  s.text.claim = "It rose."; assert.equal(line(), "piers");
  s.text.idea = "A law."; assert.equal(line(), "sag");
  s.evidence = ["It was 5 s.", "When ___ was 2"]; assert.equal(line(), "link"); assert.equal(model.bridge(s).evidence, 1, "a frame with a blank is not a pier yet");
  s.text.idea = ""; assert.equal(line(), "deck");
  s.text.link = "So it rose."; assert.equal(line(), "idea");
  s.text.idea = "A law."; assert.equal(line(), "across");
  Object.keys(content.lines).forEach((k) => assert.ok(["start", "data", "ready", "claim", "piers", "deck", "idea", "link", "sag", "across"].includes(k), k));
});

test("lrb: subscripts and superscripts are typed, undone, and become real ones in the report", () => {
  assert.equal(model.shift("2", "sub"), "\u2082"); assert.equal(model.shift("2-", "sup"), "\u00B2\u207B"); assert.equal(model.shift("\u2082", "sub"), "2"); assert.equal(model.shift("\u2082", "sup"), "\u00B2");
  // The 4 of a sulfate stays a subscript when its charge is typed after it, and the 10 of a power stays full size.
  [["SO4", "sub", 1], ["SO\u20842-", "sup", 2], ["1.0 \u00D7 10-3", "sup", 2], ["3.0 \u00D7 105", "sup", 1], ["m\u2082", "sup", 1], ["SO\u2084\u00B2\u207B", "sup", 3], ["abc", "sub", 0]].forEach((x) => assert.equal(model.reach(x[0], x[1]), x[2], x[0]));
  assert.deepEqual(model.runs("H\u2082O m\u00B2"), [{text: "H", kind: ""}, {text: "2", kind: "sub"}, {text: "O m", kind: ""}, {text: "2", kind: "sup"}]);
});

test("lrb: the copied report has headings, one table and the picture, every character a student typed is escaped, and the plain text pastes as a table", () => {
  const list = doc.blocks(report(), labels()), html = doc.html(list, "en");
  assert.deepEqual(list.filter((b) => b.type === "heading").map((b) => b.text), ["Question", "Prediction", "Procedure", "Data", "Calculations", "Claim", "Evidence", "Reasoning", "Sources of Error"]);
  assert.match(html, /<h1>Pendulum Length &amp; Period &lt;1&gt;<\/h1>/);
  assert.equal((html.match(/<h2>/g) || []).length, 9); assert.equal((html.match(/<table/g) || []).length, 1); assert.equal((html.match(/<th scope="col"/g) || []).length, 2);
  assert.match(html, /<img src="data:image\/png;base64,[^"]+" alt="The curve rises\." width="560" height="280">/);
  assert.match(html, /H<sub>2<\/sub>O and m\/s<sup>2<\/sup>/);
  const s = report(); s.text.claim = '<img src=x onerror="alert(1)">'; s.table.rows[0][0] = "<script>"; s.pics[0].alt = '" onload="x';
  const nasty = doc.html(doc.blocks(s, labels()), "en");
  assert.doesNotMatch(nasty, /<img src=x|<script|" onload=/);
  assert.match(doc.text(list), /Length \(cm\)\tPeriod \(s\)\n50\t1\.42\n100\t2\.01/);
  // The table's own number is not doubled, and a control character pasted from slides cannot break the Word file.
  const twice = report(); twice.table.caption = "Table 1. Period at each length"; twice.pics[0].caption = "Figura 2: Periodo"; twice.text.claim = "It\u0007 rose.\u000BIt fell.";
  assert.deepEqual(doc.blocks(twice, labels()).filter((b) => b.type === "caption").map((b) => b.text), ["Table 1. Period at each length", "Figure 1. Periodo"]);
  assert.doesNotMatch(Buffer.from(doc.docx(doc.blocks(twice, labels()), "en")).toString("utf8").split("<w:document")[1].split("</w:document>")[0], /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/);
  // Empty parts stay out of the report, and an untitled one still has a title.
  const bare = model.blank(); bare.text.claim = "It rose.";
  assert.deepEqual(doc.blocks(bare, labels()), [{type: "title", text: "Lab Report"}, {type: "heading", text: "Claim"}, {type: "text", text: "It rose."}]);
});

function unzip(bytes) {
  const b = Buffer.from(bytes), out = {};
  let at = 0;
  while (b.readUInt32LE(at) === 0x04034b50) {
    const size = b.readUInt32LE(at + 18), name = b.readUInt16LE(at + 26), extra = b.readUInt16LE(at + 28), start = at + 30 + name + extra;
    assert.equal(b.readUInt16LE(at + 8), 0, "stored, not compressed");
    out[b.subarray(at + 30, at + 30 + name).toString("utf8")] = b.subarray(start, start + size); at = start + size;
  }
  assert.equal(b.readUInt32LE(at), 0x02014b50, "then the central directory");
  assert.equal(b.readUInt16LE(b.length - 12), Object.keys(out).length);
  return out;
}
test("lrb: the Word file is a sound zip with real headings, a table with a header row, the picture with its description, and the page's language", () => {
  const files = unzip(doc.docx(doc.blocks(report(), labels()), "en")), xml = files["word/document.xml"].toString("utf8");
  ["[Content_Types].xml", "_rels/.rels", "word/_rels/document.xml.rels", "word/styles.xml", "word/document.xml", "word/media/image1.png"].forEach((f) => assert.ok(files[f], f));
  assert.equal(files["word/media/image1.png"].toString("base64"), PNG.split(",")[1]);
  assert.equal((xml.match(/w:val="Heading1"/g) || []).length, 9); assert.equal((xml.match(/w:val="Title"/g) || []).length, 1); assert.equal((xml.match(/<w:tblHeader\/>/g) || []).length, 1);
  assert.match(xml, /descr="The curve rises\."/); assert.match(xml, /<w:vertAlign w:val="subscript"\/>/); assert.match(xml, /Pendulum Length &amp; Period &lt;1&gt;/);
  // Every tag that opens closes.
  const open = []; for (const m of xml.replace(/<\?[^>]*\?>/g, "").matchAll(/<(\/?)([\w:]+)[^>]*?(\/?)>/g)) { if (m[3]) continue; if (m[1]) assert.equal(open.pop(), m[2]); else open.push(m[2]); }
  assert.deepEqual(open, []);
  const es = unzip(doc.docx(doc.blocks(report(), labels(true)), "es"));
  assert.match(es["word/styles.xml"].toString("utf8"), /es-MX/); assert.match(es["word/document.xml"].toString("utf8"), /Razonamiento/);
  assert.equal(doc.fileName("Per\u00EDodo de un p\u00E9ndulo: \u00BFqu\u00E9 cambia?", "x"), "periodo-de-un-pendulo-que-cambia"); assert.equal(doc.fileName("\u2026", "lab-report"), "lab-report");
});

function keeper(options) {
  const store = () => { const m = new Map(); return {m, getItem: (k) => m.has(k) ? m.get(k) : null, setItem(k, v) { if (options && options.max && v.length > options.max) throw new Error("full"); m.set(k, v); }, removeItem: (k) => m.delete(k)}; };
  const device = store(), tab = store(), clock = {now: 1e12};
  let api;
  const root = {addEventListener(name, fn) { fn({detail: {receive(v) { api = v; }}}); }};
  const win = {addEventListener() {}};
  Object.defineProperty(win, "localStorage", {get() { if (options && options.blocked) throw new Error("blocked"); return device; }});
  Object.defineProperty(win, "sessionStorage", {get() { if (options && options.blocked) throw new Error("blocked"); return tab; }});
  vm.runInNewContext(read("keep.js"), {window: win, document: {querySelector: () => root}, Date: {now: () => clock.now}, JSON, Number, Object});
  return {api, device: device.m, tab: tab.m, clock};
}
test("lrb: the report is kept in one place in this browser, a shared computer keeps it in the tab only, and Erase leaves nothing", () => {
  const k = keeper();
  assert.equal(k.api.load(), null);
  assert.equal(k.api.save({v: 1, pics: []}, false), "yes");
  assert.deepEqual([...k.device.keys()], [k.api.KEY]); assert.equal(k.tab.size, 0);
  assert.equal(k.api.load().shared, false);
  // A tab on a shared computer saves without touching a report another tab keeps; ticking the box moves its own.
  k.api.save({v: 1, pics: []}, true); assert.equal(k.device.size, 1); k.api.erase(false);
  assert.equal(k.device.size, 0, "the copy that others could open is gone"); assert.deepEqual([...k.tab.keys()], [k.api.KEY]); assert.equal(k.api.load().shared, true);
  // Erase in a shared tab leaves a report that another tab keeps in the browser.
  k.api.save({v: 1, pics: []}, false); k.api.erase(true); assert.equal(k.tab.size, 0); assert.equal(k.device.size, 1);
  k.api.erase(false); assert.equal(k.device.size + k.tab.size, 0); assert.equal(k.api.load(), null);
});
test("lrb: a kept report is erased after 30 days without a change, pictures that do not fit are left out, and blocked storage is reported", () => {
  const k = keeper(); k.api.save({v: 1}, false);
  k.clock.now += 29 * 864e5; assert.ok(k.api.load());
  k.clock.now += 2 * 864e5; assert.equal(k.api.load(), null); assert.equal(k.device.size, 0);
  const small = keeper({max: 200});
  assert.equal(small.api.save({v: 1, text: "kept", pics: ["x".repeat(500)]}, false), "text");
  assert.deepEqual(JSON.parse(JSON.stringify(small.api.load().report)), {v: 1, text: "kept", pics: []});
  assert.equal(small.api.save({v: 1, text: "x".repeat(500), pics: []}, false), "no");
  const blocked = keeper({blocked: true}); assert.equal(blocked.api.load(), null); assert.equal(blocked.api.save({v: 1}, false), "no"); blocked.api.erase(false);
});

test("lrb: the writing is never sent or put in the address, only keep.js touches storage, and the boxes keep it from a browser's spelling service", () => {
  const files = fs.readdirSync(DIR).filter((f) => f.endsWith(".js"));
  const banned = /indexedDB|caches\.|document\.cookie|\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|navigator\.share|history\.(push|replace)State|location\.(hash|search|href|assign|replace)\s*=|\.submit\s*\(|new Image\b|postMessage|\.innerHTML/;
  files.concat("index.html").forEach((f) => assert.doesNotMatch(read(f), banned, f));
  files.filter((f) => f !== "keep.js").forEach((f) => assert.doesNotMatch(read(f), /localStorage|sessionStorage/, f));
  const html = read("index.html");
  assert.match(html, /connect-src 'none'/); assert.match(html, /form-action 'none'/); assert.doesNotMatch(html, /<form/);
  assert.match(html, /Your report is kept only in this browser, on this device\. It is not sent to ZornScience or to your teacher\./);
  assert.match(read("builder.js"), /box\.spellcheck = false/);
  assert.doesNotMatch(read("model.js"), /new Date|Date\.now|Math\.random/);
});

test("lrb: every word has Mexican Spanish with the same placeholders, none is unused, and the frames hold no science", () => {
  const need = new Set(["Link copied.", "Link selected. Copy it with Ctrl+C or Command+C.", "Lab Report Builder"]), js = read("builder.js");
  for (const m of js.matchAll(/\bt\("((?:[^"\\]|\\.)*)"/g)) need.add(JSON.parse('"' + m[1] + '"'));
  const gather = (from, to) => { const a = js.indexOf(from); assert.ok(a > 0, from); for (const m of js.slice(a, js.indexOf(to, a)).matchAll(/"((?:[^"\\]|\\.)*)"/g)) need.add(m[1]); };
  gather("var STEPS = {", "}[copied]"); gather("var STATUS = {", "};");
  [/\["frames", "(Starters)"\], \["example", "(Example)"\], \["check", "(Check)"\]/, /\["frames", "(Sentence frames)"\], \["words", "(Connecting words)"\], \["none", "(On my own)"\]/, /\["weak", "(Not there yet)"\], \["strong", "(Strong)"\]/, /\["data", "(Data)"\], \["claim", "(Claim)"\]/].forEach((re) => { const m = re.exec(js); assert.ok(m, String(re)); m.slice(1).forEach((w) => need.add(w)); });
  for (const m of /\[\["\u00B0", [^\n]+?\]\]/.exec(js)[0].matchAll(/\["[^"]+", "([^"]+)"\]/g)) need.add(m[1]);
  const walk = (v) => { if (typeof v === "string") { if (/\p{L}|_/u.test(v)) need.add(v); } else Object.values(v).forEach(walk); };
  walk(content);
  const html = read("index.html").replace(/^[\s\S]*?<main/, "<main").replace(/<noscript>[\s\S]*?<\/noscript>|<!-- zsa-about -->[\s\S]*?<!-- \/zsa-about -->/g, "");
  for (const m of html.matchAll(/(?:aria-label|placeholder|title)="([^"]+)"/g)) need.add(m[1]);
  html.replace(/<[^>]+>/g, "\u0001").split("\u0001").forEach((s) => { if (s.trim()) need.add(s.trim()); });
  ["ZornScience", "CC BY-NC-SA 4.0"].forEach((same) => need.delete(same));
  assert.deepEqual([...need].filter((k) => !(k in copy.es)), [], "without Spanish");
  assert.deepEqual(Object.keys(copy.es).filter((k) => !need.has(k)), [], "not used");
  const holes = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
  Object.keys(copy.es).forEach((k) => { assert.equal(holes(copy.es[k]), holes(k), k); assert.doesNotMatch(copy.es[k], /[\u2013\u2014]|\b(usted|ustedes|su maestro)\b/i, k); assert.equal(/___/.test(k), /___/.test(copy.es[k]), k); });
  model.ORDER.forEach((id) => {
    const s = content.sections[id]; assert.equal(s.checks.length, 3, id);
    s.frames.concat(s.linkFrames || []).forEach((f) => { assert.match(f, /___/, f); assert.doesNotMatch(f, /energy|force|atom|mass|cell|light|temperature|heat/i, f); });
  });
});
