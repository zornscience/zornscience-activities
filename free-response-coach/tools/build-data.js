// Writes the Free-Response Coach's data files (data-chem.js, data-bio.js, data-phys.js) from the plain text questions in
// tools/src/ (ID.en.txt and ID.es.txt). Nothing in a tools/ folder is published.
//   Write the files:  node free-response-coach/tools/build-data.js
//   Check only:       node free-response-coach/tools/build-data.js --check
// Text format, one item per line:
//   # Title                          the first line
//   text                             a paragraph of the introduction or of the part's question
//   @fig name | text alternative     a figure from figs.js
//   @table ... @end                  rows with cells separated by ;;  (the first row is the header)
//   --- A.i                          starts a part
//   +1 tag | what earns the point    one rubric point. tag: calc, why, data, draw, plan or know
//   ~y ...  ~n ...  ~w ...           an answer that earns it, a near miss, and why the near miss misses
//   = text  or  =@fig name | text    a line of the full sample answer
//   ! text                           Watch for (the last line)
// Markup in text: *italic*, _{subscript}, ^{superscript}, <b>task verb</b>.
"use strict";
var fs = require("fs");
var path = require("path");
var SRC = path.join(__dirname, "src"), OUT = path.join(__dirname, "..");
var TAGS = ["calc", "why", "data", "draw", "plan", "know"];
var COURSES = {
  chem: {path: "/science/ap-chemistry/", units: [
    ["unit-1-atomic-structure-and-properties", "Atomic Structure and Properties", "Estructura atómica y propiedades"],
    ["unit-2-compound-structure-and-properties", "Compound Structure and Properties", "Estructura y propiedades de los compuestos"],
    ["unit-3-properties-of-substances-and-mixtures", "Properties of Substances and Mixtures", "Propiedades de sustancias y mezclas"],
    ["unit-4-chemical-reactions", "Chemical Reactions", "Reacciones químicas"],
    ["unit-5-kinetics", "Kinetics", "Cinética"],
    ["unit-6-thermochemistry", "Thermochemistry", "Termoquímica"],
    ["unit-7-equilibrium", "Equilibrium", "Equilibrio"],
    ["unit-8-acids-and-bases", "Acids and Bases", "Ácidos y bases"],
    ["unit-9-thermodynamics-and-electrochemistry", "Thermodynamics and Electrochemistry", "Termodinámica y electroquímica"]]},
  bio: {path: "/science/college-biology/", units: [
    ["unit-1-chemistry-of-life", "Chemistry of Life", "Química de la vida"],
    ["unit-2-cells", "Cells", "Células"],
    ["unit-3-cellular-energetics", "Cellular Energetics", "Energética celular"],
    ["unit-4-cell-communication-and-cell-cycle", "Cell Communication and Cell Cycle", "Comunicación celular y ciclo celular"],
    ["unit-5-heredity", "Heredity", "Herencia"],
    ["unit-6-gene-expression-and-regulation", "Gene Expression and Regulation", "Expresión y regulación de los genes"],
    ["unit-7-natural-selection", "Natural Selection", "Selección natural"],
    ["unit-8-ecology", "Ecology", "Ecología"]]},
  phys: {path: "/science/physics-1/", units: [
    ["unit-1-kinematics", "Kinematics", "Cinemática"],
    ["unit-2-force-and-translational-dynamics", "Force and Translational Dynamics", "Fuerza y dinámica traslacional"],
    ["unit-3-work-energy-and-power", "Work, Energy, and Power", "Trabajo, energía y potencia"],
    ["unit-4-linear-momentum", "Linear Momentum", "Cantidad de movimiento lineal"],
    ["unit-5-torque-and-rotational-dynamics", "Torque and Rotational Dynamics", "Torca y dinámica rotacional"],
    ["unit-6-energy-and-momentum-of-rotating-systems", "Energy and Momentum of Rotating Systems", "Energía y cantidad de movimiento de sistemas que giran"],
    ["unit-7-oscillations", "Oscillations", "Oscilaciones"],
    ["unit-8-fluids", "Fluids", "Fluidos"]]}
};
// The kind of question, and the minutes a question of that kind gets on the exam (exam time shared out by points).
var KINDS = {long: 23, short: 9, blong: 24, bshort: 10, mr: 24, tbr: 28, lab: 24, qqt: 19};
var TYPE = {
  chem: ["short", "short", "long", "short", "long", "short", "short", "long", "short"],
  bio: ["bshort", "blong", "blong", "bshort", "bshort", "bshort", "bshort", "bshort"],
  phys: ["mr", "tbr", "qqt", "lab", "mr", "qqt", "tbr", "lab"]
};

function figure(text, where) {
  var m = text.match(/^@fig (\S+) \| (.+)$/);
  if (!m) throw new Error(where + ": cannot read " + text);
  return {fig: m[1], alt: m[2]};
}
function parse(text, where) {
  var out = {title: "", intro: [], parts: [], watch: ""}, blocks = out.intro, part = null, point = null, table = null;
  text.split("\n").forEach(function (line, i) {
    var at = where + " line " + (i + 1);
    if (!line) return;
    if (table) {
      if (line === "@end") { blocks.push({table: table}); table = null; }
      else table.push(line.split(";;").map(function (c) { return c.trim(); }));
      return;
    }
    if (i === 0) { out.title = line.replace(/^# /, ""); return; }
    if (line === "@table") { table = []; return; }
    if (line.indexOf("--- ") === 0) { part = {id: line.slice(4), ask: [], points: [], sample: []}; out.parts.push(part); blocks = part.ask; return; }
    if (line.indexOf("+1 ") === 0) {
      var m = line.match(/^\+1 (\w+) \| (.+)$/);
      if (!m || TAGS.indexOf(m[1]) < 0) throw new Error(at + ": " + line);
      point = {tag: m[1], text: m[2]}; part.points.push(point); return;
    }
    if (line.charAt(0) === "~") {
      var key = {y: "yes", n: "no", w: "why"}[line.charAt(1)], value = line.slice(3);
      if (!key || point[key]) throw new Error(at + ": " + line);
      point[key] = value.indexOf("@fig ") === 0 ? figure(value, at) : value; return;
    }
    if (line.indexOf("=@fig ") === 0) { part.sample.push(figure(line.slice(1), at)); return; }
    if (part && line.indexOf("= ") === 0) { part.sample.push(line.slice(2)); return; }
    if (line.indexOf("! ") === 0) { out.watch = line.slice(2); return; }
    blocks.push(line.indexOf("@fig ") === 0 ? figure(line, at) : line);
  });
  return out;
}
// Both languages must have the same parts, points, tags and figures.
function shape(q) {
  function f(b) { return typeof b === "string" ? "t" : b.fig || "table" + b.table.length + "x" + b.table[0].length; }
  return JSON.stringify([q.intro.map(f), q.watch ? 1 : 0, q.parts.map(function (p) {
    return [p.id, p.ask.map(f), p.points.map(function (o) { return [o.tag, f(o.yes), f(o.no), f(o.why)]; }), p.sample.map(f)];
  })]);
}
function build() {
  var files = {};
  Object.keys(COURSES).forEach(function (course) {
    var c = COURSES[course];
    var list = c.units.map(function (unit, i) {
      var id = course + (i + 1), q = {id: id, course: course, unit: i + 1, kind: TYPE[course][i].replace(/^b(?=short|long)/, ""),
        minutes: KINDS[TYPE[course][i]], url: "https://zornscience.org" + c.path + unit[0] + "/", unitName: {en: unit[1], es: unit[2]}};
      ["en", "es"].forEach(function (lang) { q[lang] = parse(fs.readFileSync(path.join(SRC, id + "." + lang + ".txt"), "utf8"), id + "." + lang); });
      if (shape(q.en) !== shape(q.es)) throw new Error(id + ": English and Spanish do not match\n" + shape(q.en) + "\n" + shape(q.es));
      return q;
    });
    files["data-" + course + ".js"] = "// Written by free-response-coach/tools/build-data.js from tools/src/. Do not edit by hand.\n" +
      "(function () {\n  \"use strict\";\n  var questions = " + JSON.stringify(list, null, 1).replace(/\n\s*/g, "\n").replace(/([[{,])\n/g, "$1\n") + ";\n" +
      "  if (typeof module === \"object\" && module.exports) { module.exports = questions; return; }\n" +
      "  var root = document.querySelector('[data-zsa-activity=\"free-response-coach\"]');\n" +
      "  if (root) root.addEventListener(\"zsa:request-" + course + "\", function (event) { event.detail.receive(questions); }, {once: true});\n}());\n";
  });
  return files;
}
module.exports = {build: build, parse: parse, TAGS: TAGS};
if (require.main === module) {
  var files = build(), stale = Object.keys(files).filter(function (f) {
    var p = path.join(OUT, f);
    return !fs.existsSync(p) || fs.readFileSync(p, "utf8") !== files[f];
  });
  if (process.argv.indexOf("--check") >= 0) {
    if (stale.length) { console.error("Out of date: " + stale.join(", ")); process.exit(1); }
  } else stale.forEach(function (f) { fs.writeFileSync(path.join(OUT, f), files[f]); console.log("wrote " + f); });
}
