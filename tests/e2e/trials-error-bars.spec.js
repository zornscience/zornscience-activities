// Trials and Error Bars in the browser: the practice sets, typing a student's own trials (bad cells, one trial, blanks),
// undo, pasting from a spreadsheet, the three error bars, comparing two groups, straightening a curve to read its slope
// with units, the EN / ES switch keeping typed data, downloads, phone sizes, axe-core and embed mode. The math has its
// own tests in tests/unit/trials-error-bars.test.js.
"use strict";
const fs = require("fs");
const {test, expect} = require("./fixtures");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const id = name => "#zsa-teb-" + name;

async function open(page, query, size) {
  if (size) await page.setViewportSize(size);
  await page.goto("/trials-error-bars/" + (query || ""));
  await expect(page.locator(id("chart") + " svg")).toBeVisible();
}
const cell = (page, row, trial) => page.locator('[data-row="' + (row - 1) + '"][data-col="' + (trial - 1) + '"]');
const graph = page => page.locator(id("chart") + " svg");
// Types rows of [name, trial, trial, ...] into an empty table.
async function own(page, fields, rows) {
  await page.getByRole("button", {name: "Use my own data"}).click();
  for (const [key, value] of Object.entries(fields)) await page.locator(id(key)).fill(value);
  for (let i = 0; i < rows.length; i++) {
    if (i > 2) await page.locator(id("add-row")).click();
    for (let j = 0; j < rows[i].length; j++) await cell(page, i + 1, j).fill(rows[i][j]);
  }
}
const straighten = page => page.getByRole("button", {name: "Straighten a curve", exact: true}).click();
const tile = (page, name) => page.locator(id("gallery")).getByRole("button", {name, exact: true}).click();

test("opens on the lesson's plants: averages, error bars, a real difference and a caption", async ({page, problems}) => {
  void problems;
  await open(page);
  const control = page.locator(id("table-body") + " tr").first();
  await expect(control.locator("th, td")).toHaveText(["Control", "5", "13.0", "1.6", "0.71", "11.6 to 14.4"]);
  await expect(page.locator(id("table-body") + " tr").nth(1).locator("th, td")).toHaveText(["Fertilizer", "5", "16.0", "1.4", "0.63", "14.7 to 17.3"]);
  await expect(page.locator(id("verdict-title"))).toHaveText("The bars do not overlap");
  await expect(page.locator(id("caption"))).toHaveText("Figure 1. Mean plant height by treatment. Each mean is from 5 trials, and error bars show ±2 SE. Made-up practice data.");
  await expect(graph(page)).toHaveAttribute("aria-label", /Control, x̄ = 13\.0 cm, ±2 SE: 11\.6 to 14\.4, n = 5/);
  await expect(graph(page)).toContainText("Made-up practice data");
  await page.locator(id("math") + " summary").click();
  await expect(page.locator(id("math-steps"))).toContainText("x̄ = Σx ÷ n = 65 ÷ 5 = 13.0 cm");
  await expect(page.locator(id("math-steps"))).toContainText("√(10.00 ÷ 4) = 1.581 ≈ 1.6 cm");
  await page.locator(id("math-pick")).selectOption("1");
  await expect(page.locator(id("math-steps"))).toContainText("80 ÷ 5 = 16.0 cm");
});

test("the error bars switch between ±2 SE, ±1 SE and ±1 s, and the page says what each one shows", async ({page, problems}) => {
  void problems;
  await open(page);
  await page.getByLabel("±1 SE").check({force: true});
  await expect(graph(page)).toHaveAttribute("aria-label", /±1 SE: 12\.3 to 13\.7/);
  await expect(page.locator(id("reading"))).toContainText("from sample to sample");
  await page.getByLabel("±1 s", {exact: true}).check({force: true});
  await expect(graph(page)).toHaveAttribute("aria-label", /±1 s: 11\.4 to 14\.6/);
  await expect(page.locator(id("reading"))).toContainText("how spread out the trials are");
  await expect(page.locator(id("caption"))).toContainText("error bars show ±1 s");
  // The comparison does not move: it always uses ±2 SE.
  await expect(page.locator(id("verdict-title"))).toHaveText("The bars do not overlap");
  await page.getByLabel("Each trial").uncheck();
  await expect(graph(page)).not.toContainText("Each trial");
});

test("straighten the pendulum: pick the straight graph and read 4π²/g with its units", async ({page, problems}) => {
  void problems;
  await open(page);
  await straighten(page);
  await expect(page.locator(id("need-text"))).toHaveText("Straightening needs a number for x in every row.");
  await expect(page.locator(id("slope-box"))).toBeHidden();
  await page.getByRole("button", {name: "Try the pendulum"}).click();
  await expect(page.locator(id("gallery") + " button")).toHaveCount(9);
  await expect(page.locator(id("slope"))).toHaveText("1.37 s/m");
  await tile(page, "y² vs. x");
  await expect(page.locator(id("slope"))).toHaveText("4.02 s²/m");
  await expect(page.locator(id("r2"))).toHaveText("0.99998");
  await expect(page.locator(id("equation"))).toContainText("Period² = 4.02 × Length");
  await expect(page.locator(id("caption"))).toContainText("Period² vs. length. Each mean is from 4 trials");
  await expect(page.locator(id("gallery")).getByRole("button", {name: "y² vs. x"})).toBeFocused();
  // Any other pair of axes.
  await page.getByText("Choose your own axes").click();
  await page.getByLabel("y-axis").selectOption("ln");
  await page.getByLabel("x-axis").selectOption("ln");
  await expect(page.locator(id("equation"))).toHaveText("ln(Period) = 0.498 × ln(Length) + 0.695");
  await expect(page.locator(id("slope-unit"))).toHaveText("This slope has no units.");
  // The other sets.
  await page.getByRole("button", {name: "Fading dye"}).click();
  await tile(page, "ln y vs. x");
  await expect(page.locator(id("slope"))).toHaveText("−0.0202 s⁻¹");
  await page.getByRole("button", {name: "Squeezed gas"}).click();
  await tile(page, "y vs. 1/x");
  await expect(page.locator(id("slope"))).toHaveText("2030 kPa·mL");
});

test("going back to Averages puts the slope away, and the caption counts only the points on the graph", async ({page, problems}) => {
  void problems;
  await open(page);
  await own(page, {xname: "Dose", xunit: "mg", yname: "Rate", yunit: "bpm"}, [["0", "5"], ["1", "9", "10", "11"], ["2", "7", "8", "9"], ["3", "6", "7", "8"]]);
  await straighten(page);
  await expect(page.locator(id("slope-card"))).toBeVisible();
  await expect(page.locator(id("caption"))).toContainText("Each mean is from 1 to 3 trials");
  await tile(page, "y vs. 1/x");
  await expect(page.locator(id("straight-note"))).toHaveText("Left out, because this math has no answer there: Dose = 0.");
  await expect(page.locator(id("caption"))).toContainText("Each mean is from 3 trials");
  await page.getByRole("button", {name: "Averages", exact: true}).click();
  await expect(page.locator(id("slope-card"))).toBeHidden();
  await page.getByRole("button", {name: "Plants"}).click();
  await expect(page.locator(id("slope-card"))).toBeHidden();
  await expect(page.locator(id("details"))).toBeVisible();
});

test("a student's own numbers: units, one trial, blanks, text and commas, and a point with no logarithm", async ({page, problems}) => {
  void problems;
  await open(page);
  await own(page, {xname: "Dose", xunit: "mg", yname: "Rate", yunit: "bpm"}, [["0", "70", "74", "72"], ["10", "80", "", "abc"], ["20", "91", "1,5", "95"]]);
  await expect(page.locator(id("problems"))).toContainText("Not a number, so left out for now: 10, trial 3: “abc”; 20, trial 2: “1,5”");
  await expect(cell(page, 2, 3)).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator(id("table-body") + " tr").nth(1).locator("td")).toHaveText(["1", "80", /needs 2 trials/, /needs 2 trials/, /needs 2 trials/]);
  await expect(page.locator(id("few"))).toHaveText("One trial has no spread, so 10 mg gets no error bar. Add another trial.");
  await cell(page, 2, 3).fill("84");
  await expect(page.locator(id("problems"))).toContainText("Write decimals with a point, like 1.5.");
  await cell(page, 3, 2).fill("93");
  await expect(page.locator(id("problems"))).toBeHidden();
  await expect(page.locator(id("caption"))).toHaveText("Figure 1. Mean rate vs. dose. Each mean is from 2 to 3 trials, and error bars show ±2 SE.");
  await straighten(page);
  await expect(page.locator(id("slope"))).toHaveText(/^1\.\d\d bpm\/mg$/);
  await tile(page, "y vs. 1/x");
  await expect(page.locator(id("straight-note"))).toHaveText("Left out, because this math has no answer there: Dose = 0.");
  await page.locator(id("xunit")).fill("°C");
  await expect(page.locator(id("straight-note"))).toContainText("Change temperatures to kelvins first.");
  await page.locator(id("yunit")).fill("");
  await expect(page.locator(id("slope-unit"))).toHaveText("Type both units to see the units of the slope.");
});

test("an empty table says what to do instead of drawing an empty graph", async ({page, problems}) => {
  void problems;
  await open(page);
  await page.getByRole("button", {name: "Use my own data"}).click();
  await expect(page.locator(id("xname"))).toBeFocused();
  await expect(graph(page)).toContainText("Your graph appears here as you type.");
  await expect(page.getByRole("button", {name: "Download graph"})).toBeDisabled();
  await cell(page, 1, 1).fill("5");
  await expect(graph(page)).not.toContainText("Your graph appears");
  await expect(page.locator(id("few"))).toContainText("One trial has no spread");
  // A long name gets the width of the row once it is typed.
  await cell(page, 1, 0).fill("Sandy soil with compost");
  await cell(page, 1, 2).focus();
  expect(await cell(page, 1, 0).evaluate(n => n.scrollWidth <= n.clientWidth)).toBe(true);
});

test("rows and trials: Enter starts a row, arrows move, removing and replacing can be undone", async ({page, problems}) => {
  void problems;
  await open(page);
  await cell(page, 2, 1).focus();
  await page.keyboard.press("ArrowUp");
  await expect(cell(page, 1, 1)).toBeFocused();
  await cell(page, 2, 0).focus();
  await page.keyboard.press("Enter");
  await expect(cell(page, 3, 0)).toBeFocused();
  await page.keyboard.type("Compost");
  await cell(page, 3, 1).fill("19");
  await page.locator(id("add-trial")).click();
  await expect(cell(page, 1, 6)).toBeFocused();
  await page.getByRole("button", {name: "Remove Compost"}).click();
  await expect(page.locator(id("undo-bar"))).toContainText("Compost removed.");
  await expect(page.locator(id("rows") + " > *")).toHaveCount(2);
  await page.getByRole("button", {name: "Undo"}).click();
  await expect(cell(page, 3, 0)).toHaveValue("Compost");
  await expect(cell(page, 3, 1)).toHaveValue("19");
  // An example never wipes typed data for good.
  await page.getByRole("button", {name: "Fading dye"}).click();
  await expect(page.locator(id("undo-bar"))).toContainText("Your data was replaced by an example.");
  await page.getByRole("button", {name: "Undo"}).click();
  await expect(cell(page, 3, 0)).toHaveValue("Compost");
  await expect(page.locator(id("yname"))).toHaveValue("Plant height");
});

test("cells copied from a spreadsheet paste into the table or the paste box", async ({page, problems}) => {
  void problems;
  await open(page);
  await page.getByText("Paste from a spreadsheet").click();
  await page.locator(id("paste-text")).fill("only one column\n1\n2");
  await page.getByRole("button", {name: "Use this table"}).click();
  await expect(page.locator(id("paste-error"))).toContainText("Paste at least two columns");
  await page.locator(id("paste-text")).fill("Length (m)\tTrial 1\tTrial 2\n0.2\t0.90\t0.92\n0.4\t1.26\t1.28\n0.6\t1.54\t1.56");
  await page.getByRole("button", {name: "Use this table"}).click();
  await expect(page.locator(id("xname"))).toHaveValue("Length");
  await expect(page.locator(id("xunit"))).toHaveValue("m");
  await expect(page.locator(id("rows") + " > *")).toHaveCount(3);
  // Straight into the grid, from the cell that has focus.
  await cell(page, 3, 1).focus();
  await cell(page, 3, 1).evaluate(c => {
    const data = new DataTransfer(); data.setData("text/plain", "1.50\t1.60\t1.55\n1.78\t1.80\t1.79\n");
    c.dispatchEvent(new ClipboardEvent("paste", {clipboardData: data, bubbles: true, cancelable: true}));
  });
  await expect(cell(page, 3, 3)).toHaveValue("1.55");
  await expect(cell(page, 4, 2)).toHaveValue("1.80");
  await expect(page.locator(id("problems"))).toContainText("Row 4 needs a number for Length.");
  await page.getByRole("button", {name: "Undo"}).click();
  await expect(cell(page, 3, 1)).toHaveValue("1.54");
});

test("compare two groups: overlap is not proof of a real difference, and the two picks never match", async ({page, problems}) => {
  void problems;
  await open(page);
  await cell(page, 2, 1).fill("11"); await cell(page, 2, 3).fill("12");
  await expect(page.locator(id("verdict-title"))).toHaveText("The bars overlap");
  await expect(page.locator(id("verdict-text"))).toContainText("The data do not support a real difference.");
  await page.getByRole("button", {name: "Pendulum"}).click();
  await page.getByLabel("Second group").selectOption({label: "1.00 m"});
  await expect(page.locator(id("ranges") + " svg")).toHaveAttribute("aria-label", /0\.20 m: 0\.80 to 1\.00 s; 1\.00 m: 1\.89 to 2\.12 s/);
  await page.getByLabel("First group").selectOption({label: "1.00 m"});
  await expect(page.getByLabel("Second group")).toHaveValue("0");
});

test("EN / ES switches in place, so typed data stays, and the Spanish is complete", async ({page, problems}) => {
  void problems;
  await open(page);
  await own(page, {xname: "Dose", yname: "Rate"}, [["Low", "7.1", "7.4"], ["High", "9.2", "9.6"]]);
  await page.locator(".zsa-languages").getByRole("link", {name: /ES/}).click();
  await expect(page.locator("html")).toHaveAttribute("lang", /^es/);
  await expect(page.getByRole("heading", {level: 1})).toHaveText("Ensayos y barras de error");
  await expect(cell(page, 2, 2)).toHaveValue("9.6");
  await expect(cell(page, 2, 2)).toHaveAttribute("aria-label", "High, ensayo 2");
  await expect(page.locator(id("caption"))).toHaveText("Figura 1. Media de rate según dose. Cada media es de 2 ensayos y las barras de error muestran ±2 EE.");
  await page.getByRole("button", {name: "Péndulo"}).click();
  await page.getByRole("button", {name: "Enderezar una curva", exact: true}).click();
  await tile(page, "y² contra x");
  await expect(page.locator(id("slope-words"))).toHaveText("Por cada 1 m más de longitud, hay 4.02 s² más de periodo².");
  await expect(page.locator(".zsa-teb-other a")).toHaveAttribute("href", /virtual-lab-graphing\/\?lang=es$/);
  await page.locator(".zsa-languages").getByRole("link", {name: /EN/}).click();
  await expect(page.locator(id("slope-words"))).toHaveText("When length goes up by 1 m, period² goes up by 4.02 s².");
});

test("the graph, table, data and caption go into a lab report", async ({page, problems}) => {
  void problems;
  await open(page);
  await page.getByLabel("Graph title").fill("Fertilizer and plant height");
  let download = page.waitForEvent("download");
  await page.getByRole("button", {name: "Download graph"}).click();
  let file = await download, bytes = fs.readFileSync(await file.path());
  expect(file.suggestedFilename()).toBe("fertilizer-and-plant-height.png");
  expect(bytes.subarray(1, 4).toString()).toBe("PNG");
  expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1920, 1240]);
  expect(bytes.length).toBeGreaterThan(20000);
  download = page.waitForEvent("download");
  await page.getByRole("button", {name: "Download data (CSV)"}).click();
  file = await download;
  const lines = fs.readFileSync(await file.path(), "utf8").replace(/^\ufeff/, "").split("\r\n");
  expect(lines[0]).toBe("Treatment,Trial 1,Trial 2,Trial 3,Trial 4,Trial 5,Mean (cm),s,SE,2 SE");
  expect(lines[1]).toBe("Control,12,15,14,11,13,13,1.58113883008,0.707106781187,1.41421356237");
  // Without clipboard access the text is shown and selected instead.
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", {configurable: true, value: undefined}));
  await page.getByRole("button", {name: "Copy table"}).click();
  await expect(page.locator(id("plain"))).toContainText("Control\t12\t15\t14\t11\t13\t13.0\t1.6\t0.71\t1.4");
  await page.getByRole("button", {name: "Copy caption"}).click();
  await expect(page.locator(id("report-status"))).toContainText("Selected. Press Ctrl+C");
  expect(await page.evaluate(() => getSelection().toString())).toContain("Figure 1. Mean plant height by treatment.");
});

test("nothing typed is stored or sent", async ({page, problems}) => {
  void problems;
  await open(page);
  await page.waitForLoadState("networkidle");
  const sent = [];
  page.on("request", r => { if (!r.url().startsWith("data:")) sent.push(r.url()); });
  await own(page, {xname: "Secret group"}, [["A", "1", "2"], ["B", "3", "4"]]);
  await straighten(page);
  expect(sent).toEqual([]);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length)).toBe(0);
  await page.reload();
  await expect(page.locator(id("xname"))).toHaveValue("Treatment");
});

for (const lang of ["en", "es"]) for (const size of [{width: 320, height: 640}, {width: 390, height: 844}, {width: 768, height: 1024}, {width: 1366, height: 768}]) {
  test("fits at " + size.width + " px and passes axe in both views (" + lang + ")", async ({page, problems}) => {
    void problems;
    await open(page, lang === "es" ? "?lang=es" : "", size);
    for (const step of ["averages", "dye", "straighten"]) {
      if (step === "dye") await page.locator('[data-example="dye"]').first().click();
      if (step === "straighten") { await page.locator(id("view-straighten")).click(); await page.locator('[data-tile="5"]').click(); await page.waitForTimeout(800); }
      expect(await page.evaluate(() => document.documentElement.scrollWidth), step).toBeLessThanOrEqual(size.width);
      const small = await page.locator("main button:visible, main select:visible, main input[type=text]:visible, main summary:visible, .zsa-teb-checks label:visible").evaluateAll(list =>
        list.filter(n => !n.closest("[data-zsa-about], [data-zsa-header]") && n.getBoundingClientRect().height < 43.5).map(n => n.id || n.textContent));
      expect(small, step).toEqual([]);
      await page.evaluate(AXE);
      const found = await page.evaluate(async () => (await window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}})).violations.map(v => v.id + " " + v.nodes.map(n => n.target.join(" ")).slice(0, 4).join(", ")));
      expect(found, step).toEqual([]);
    }
    // The table sits beside the graph on a laptop, under it on a phone, and below the slope while straightening.
    const order = await page.evaluate(() => ["stage", "slope-card", "data"].map(n => document.getElementById("zsa-teb-" + n).getBoundingClientRect().top));
    expect(order[0]).toBeLessThan(order[1]); expect(order[1]).toBeLessThan(order[2]);
    await page.locator(id("view-averages")).click();
    const tops = await page.evaluate(() => ["stage", "data"].map(n => document.getElementById("zsa-teb-" + n).getBoundingClientRect().top));
    if (size.width >= 1000) expect(Math.abs(tops[0] - tops[1])).toBeLessThan(2); else expect(tops[0]).toBeLessThan(tops[1]);
  });
}

test("the whole graph and its buttons fit the first screen of a Chromebook", async ({page, problems}) => {
  void problems;
  await open(page, "", {width: 1366, height: 768});
  const box = await page.locator(id("stage")).boundingBox();
  expect(box.y + box.height).toBeLessThanOrEqual(768);
});

test("with reduced motion a straightened graph appears at once", async ({page, problems}) => {
  void problems;
  await page.emulateMedia({reducedMotion: "reduce"});
  await open(page);
  await page.getByRole("button", {name: "Pendulum"}).click();
  await straighten(page);
  await tile(page, "y² vs. x");
  const first = await graph(page).innerHTML();
  await page.waitForTimeout(400);
  expect(await graph(page).innerHTML()).toBe(first);
});

test("a tooltip names the point under the pointer", async ({page, problems}) => {
  void problems;
  await open(page);
  const box = await graph(page).boundingBox(), at = await graph(page).evaluate(svg => { const r = svg.querySelectorAll("rect")[1].getBoundingClientRect(), s = svg.getBoundingClientRect(); return [r.x + r.width / 2 - s.x, r.y + r.height / 2 - s.y]; });
  await page.mouse.move(box.x + at[0], box.y + at[1]);
  await expect(page.locator("[data-zsa-tip]")).toContainText("Control");
  await expect(page.locator("[data-zsa-tip]")).toContainText("±2 SE: 11.6 to 14.4");
  await page.mouse.move(5, 5);
  await expect(page.locator("[data-zsa-tip]")).toHaveCount(0);
});

test("embed mode hides the site's chrome and keeps the tool", async ({page, problems}) => {
  void problems;
  await open(page, "?embed=1");
  await expect(page.locator("main")).toHaveClass(/zsa--embedded/);
  await expect(page.locator("footer")).toBeHidden();
  await page.getByRole("button", {name: "Pendulum"}).click();
  await expect(page.locator(id("table-body") + " tr")).toHaveCount(5);
});
