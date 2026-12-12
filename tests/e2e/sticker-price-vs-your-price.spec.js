// Sticker Price vs Your Price (sticker-price-vs-your-price/): the example on first load, typing a college's costs,
// gift aid and loans with the results updating, renewable and one-time awards, bad amounts, the yearly increase,
// adding up to four colleges, removing, Reset, Start blank and Undo, the tabs by keyboard, Spanish (also switched in
// place without losing numbers), embed mode, privacy (local files only, nothing stored, the address never changes)
// and axe-core at laptop and phone sizes. Selects by role, id, label and text; fails on any console error or CSP
// violation (the `problems` fixture).
"use strict";
var fs = require("fs");
var {test, expect} = require("./fixtures");

var AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
var URL_PATH = "/sticker-price-vs-your-price/";
async function go(page, query) {
  await page.goto(URL_PATH + (query || ""));
  await page.waitForSelector("#zsa-spy-cards > li");
}
function cards(page) { return page.locator("#zsa-spy-cards > li"); }
function card(page, name) { return cards(page).filter({has: page.getByRole("heading", {level: 3, name: name, exact: true})}); }
function fact(scope, term) { return scope.locator("dt", {hasText: term}).locator("xpath=following-sibling::dd[1]"); }
async function audit(page, label) {
  await page.evaluate(AXE);
  var result = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(result.violations.map((v) => label + ": " + v.id + " " + v.nodes.map((n) => n.target.join(" ")).join(", "))).toEqual([]);
}
async function type(page, label, value) {
  var input = page.getByLabel(label, {exact: true});
  await input.fill(value);
  await input.blur();
}

test("the made-up example explains itself on first load", async ({page, problems}) => {
  void problems;
  await go(page);
  await expect(page.getByRole("heading", {level: 1})).toHaveText("Sticker Price vs Your Price");
  await expect(page.getByText("See how grants and scholarships change what a college really costs.")).toBeVisible();
  await expect(cards(page)).toHaveCount(3);
  await expect(page.locator("#zsa-spy-lead")).toHaveText("Lowest net price per year: Example Out-of-State University, at $19,600.");
  var out = card(page, "Example Out-of-State University");
  await expect(out.getByText("Lowest net price per year")).toBeVisible();
  await expect(out.getByText("$51,600 a year")).toBeVisible();
  await expect(out.getByText("$19,600 a year")).toBeVisible();
  await expect(fact(out, "Gift aid per year")).toHaveText("$32,000");
  await expect(fact(out, "Sticker price covered by gift aid")).toHaveText("62%");
  await expect(fact(out, "Four-year estimate")).toContainText("$132,875");
  await expect(out.getByText("Includes $15,000 of one-time aid that does not come back after year 1.")).toBeVisible();
  var state = card(page, "Example State University");
  await expect(state.getByText("Lowest four-year estimate")).toBeVisible();
  await expect(fact(state, "Four-year estimate")).toContainText("$94,515");
  var priv = card(page, "Example Private College");
  await expect(fact(priv, "Sticker price covered by gift aid")).toHaveText("70%");
  await expect(page.locator("#zsa-spy-insight")).toContainText("is not the lowest over four years (Example State University)");
  // Year by year adds up to the four-year estimate.
  await state.locator("summary", {hasText: "Year by year"}).click();
  var rows = state.locator("table tbody tr");
  await expect(rows).toHaveCount(5);
  await expect(rows.nth(4)).toHaveText(/Total\s*\$139,315\s*\$44,800\s*\$94,515/);
  // Loans and work-study are shown apart.
  var other = page.locator("#zsa-spy-other-list > li");
  await expect(other).toHaveCount(3);
  await expect(fact(other.nth(1), "Work-study offered")).toHaveText("$2,500");
  await expect(fact(other.nth(1), "Left to pay")).toHaveText("$12,800");
  await expect(page.getByText("Loans and work-study are not discounts, so they are not part of the net price.")).toBeVisible();
  // Where to get official numbers.
  await expect(page.getByText("Each college's Net Price Calculator.")).toBeVisible();
  await expect(page.getByRole("link", {name: "collegescorecard.ed.gov"})).toHaveAttribute("href", "https://collegescorecard.ed.gov/");
  await expect(page.getByRole("link", {name: "studentaid.gov"})).toHaveAttribute("href", "https://studentaid.gov/h/apply-for-aid/fafsa");
  await expect(page.getByText("These results are estimates, not offers.")).toBeVisible();
});

test("typing one college: costs, renewable and one-time aid, loans, bad amounts and the yearly increase", async ({page, problems}) => {
  void problems;
  await go(page);
  await page.getByRole("button", {name: "Start blank"}).click();
  await expect(page.getByRole("tab")).toHaveCount(1);
  await expect(page.getByRole("tab")).toHaveText("College 1");
  await expect(page.locator("#zsa-spy-lead")).toHaveText("Type the costs for at least one college to see its net price.");
  await expect(page.getByLabel("College name")).toBeFocused();
  await page.getByLabel("College name").fill("Joliet Junior College");
  await expect(page.getByRole("tab")).toHaveText("Joliet Junior College");
  await type(page, "Tuition", "12000");
  await expect(page.getByLabel("Tuition", {exact: true})).toHaveValue("12,000");
  await type(page, "Housing", "$8,000");
  var c = card(page, "Joliet Junior College");
  await expect(c.getByText("$20,000 a year")).toHaveCount(2); // no aid yet: sticker and net both $20,000
  await expect(page.locator("#zsa-spy-lead")).toHaveText("Joliet Junior College: net price $20,000 a year. Add another college to compare.");
  // A renewable federal award and a one-time outside award.
  await page.getByRole("button", {name: "Add an award to Federal grants"}).click();
  await expect(page.getByRole("group", {name: "Federal grants, award 1"}).getByLabel("Award name (optional)")).toBeFocused();
  await page.getByRole("group", {name: "Federal grants, award 1"}).getByLabel("Amount per year").fill("6000");
  await page.getByRole("button", {name: "Add an award to Outside scholarships"}).click();
  var outside = page.getByRole("group", {name: "Outside scholarships, award 1"});
  await outside.getByLabel("Amount per year").fill("4000");
  await outside.getByLabel("How long").selectOption({label: "One-time (first year only)"});
  // Year 1: 20,000 − 10,000 = 10,000. At 3%: 20,600 − 6,000, 21,218 − 6,000, 21,854.54 → 21,855 − 6,000.
  // 10,000 + 14,600 + 15,218 + 15,855 = 55,673.
  await expect(c.getByText("$10,000 a year")).toBeVisible();
  await expect(fact(c, "Gift aid per year")).toHaveText("$10,000");
  await expect(fact(c, "Sticker price covered by gift aid")).toHaveText("50%");
  await expect(fact(c, "Four-year estimate")).toContainText("$55,673");
  await expect(page.locator("#zsa-spy-mini")).toHaveText("This college: sticker price $20,000, gift aid $10,000, net price $10,000 a year.");
  // Making it renewable: 10,000 + 10,600 + 11,218 + 11,855 = 43,673.
  await outside.getByLabel("How long").selectOption({label: "Renewable (every year)"});
  await expect(fact(c, "Four-year estimate")).toContainText("$43,673");
  // The yearly increase: at 0%, 4 × 10,000 = 40,000.
  await type(page, "Yearly cost increase for the four-year estimate", "0");
  await expect(fact(c, "Four-year estimate")).toContainText("$40,000");
  await type(page, "Yearly cost increase for the four-year estimate", "20");
  await expect(page.locator("#zsa-spy-rate-error")).toHaveText("Use a number from 0 to 15.");
  await expect(page.getByLabel("Yearly cost increase for the four-year estimate")).toHaveAttribute("aria-invalid", "true");
  await type(page, "Yearly cost increase for the four-year estimate", "3");
  await expect(page.locator("#zsa-spy-rate-error")).toBeHidden();
  // Loans and work-study do not change the net price.
  await type(page, "Federal student loans", "5500");
  await type(page, "Work-study", "2000");
  await expect(c.getByText("$10,000 a year")).toBeVisible();
  var other = page.locator("#zsa-spy-other-list > li").first();
  await expect(fact(other, "Loans offered")).toContainText("$5,500");
  await expect(fact(other, "Left to pay")).toHaveText("$2,500");
  // A bad amount shows a message, leaves the college out of the comparison and stays after switching tabs.
  await type(page, "Fees", "abc");
  var fees = page.getByLabel("Fees", {exact: true});
  await expect(fees).toHaveAttribute("aria-invalid", "true");
  await expect(fees).toHaveAccessibleDescription("Type a dollar amount, like 12,500.");
  await type(page, "Fees", "-50");
  await expect(fees).toHaveAccessibleDescription("Amounts cannot be negative.");
  await page.getByRole("button", {name: "Add a college"}).click();
  await page.getByRole("tab", {name: "Joliet Junior College"}).click();
  await expect(page.getByLabel("Fees", {exact: true})).toHaveValue("-50");
  await expect(page.getByLabel("Fees", {exact: true})).toHaveAttribute("aria-invalid", "true");
  await type(page, "Fees", "1,500");
  await expect(page.getByLabel("Fees", {exact: true})).not.toHaveAttribute("aria-invalid", "true");
  await expect(c.getByText("$21,500 a year")).toBeVisible();
  // Removing an award.
  await outside.getByRole("button", {name: "Remove award 1 from Outside scholarships"}).click();
  await expect(page.getByRole("button", {name: "Add an award to Outside scholarships"})).toBeFocused();
  await expect(fact(c, "Gift aid per year")).toHaveText("$6,000");
});

test("an amount that cannot be read leaves its college out of the ranking, in English and Spanish, until it is fixed", async ({page, problems}) => {
  void problems;
  await go(page);
  var lead = page.locator("#zsa-spy-lead");
  // The typo "49,OOO" (letter O) in the private college's tuition would count as $0 and make it look cheapest.
  await page.getByRole("tab", {name: "Example Private College"}).click();
  await type(page, "Tuition", "49,OOO");
  await expect(page.getByLabel("Tuition", {exact: true})).toHaveAttribute("aria-invalid", "true");
  await expect(lead).toHaveText("Lowest net price per year: Example Out-of-State University, at $19,600. Not compared until an amount is fixed: Example Private College.");
  var priv = card(page, "Example Private College");
  await expect(priv).toContainText("Results incomplete. To see them, fix: Tuition.");
  await expect(priv.locator(".zsa-spy-badge")).toHaveCount(0);
  await expect(priv.locator("dl, table, .zsa-spy-bars")).toHaveCount(0);
  await expect(page.locator(".zsa-spy-badge")).toHaveCount(2);
  await expect(card(page, "Example Out-of-State University").getByText("Lowest net price per year")).toBeVisible();
  await expect(page.locator("#zsa-spy-mini")).toHaveText("This college: results incomplete. To see them, fix: Tuition.");
  await expect(page.locator("#zsa-spy-other-list > li").nth(1)).toContainText("Results incomplete. To see them, fix: Tuition.");
  await expect(page.locator("#zsa-spy-live")).toContainText("Not compared until an amount is fixed: Example Private College.");
  // A second bad amount, in an award, is named too. Another tab still shows the message beside the comparison.
  var award = page.getByRole("group", {name: "From the college, award 2"}).getByLabel("Amount per year");
  await award.fill("10,5OO");
  await expect(priv).toContainText("To see them, fix: Tuition and From the college, award 2.");
  await page.getByRole("tab", {name: "Example State University"}).click();
  await expect(priv).toContainText("Results incomplete.");
  await expect(lead).toContainText("Not compared until an amount is fixed: Example Private College.");
  // The button opens the college's tab at the first field to fix, with the typed text kept.
  await priv.getByRole("button", {name: "Go to Tuition"}).click();
  await expect(page.getByRole("tab", {name: "Example Private College"})).toHaveAttribute("aria-selected", "true");
  await expect(page.getByLabel("Tuition", {exact: true})).toBeFocused();
  await expect(page.getByLabel("Tuition", {exact: true})).toHaveValue("49,OOO");
  // Spanish, switched in place: the same message, the typed text kept.
  await page.getByRole("link", {name: "ES Español"}).click();
  var privEs = card(page, "Universidad Privada de Ejemplo");
  await expect(privEs).toContainText("Resultados incompletos. Para verlos, corrige: Colegiatura y De la universidad (ayuda institucional), ayuda 2.");
  await expect(privEs.getByRole("button", {name: "Ir a Colegiatura"})).toBeVisible();
  await expect(lead).toContainText("Sin comparar hasta que corrijas una cantidad: Universidad Privada de Ejemplo.");
  await expect(page.getByLabel("Colegiatura", {exact: true})).toHaveValue("49,OOO");
  await audit(page, "es incomplete");
  await page.getByRole("link", {name: "EN English"}).click();
  // Fixing both amounts brings the college back into the ranking with its real numbers.
  await type(page, "Tuition", "49,000");
  await expect(priv).toContainText("Results incomplete.");
  await page.getByRole("group", {name: "From the college, award 2"}).getByLabel("Amount per year").fill("10,500");
  await expect(lead).toHaveText("Lowest net price per year: Example Out-of-State University, at $19,600.");
  await expect(priv.getByText("Results incomplete.")).toHaveCount(0);
  await expect(fact(priv, "Gift aid per year")).toHaveText("$48,700");
  await expect(page.locator("#zsa-spy-mini")).toHaveText("This college: sticker price $69,500, gift aid $48,700, net price $20,800 a year.");
  // A bad loan amount only stops the loans part for that college; the ranking stays.
  await type(page, "Work-study", "2,5OO");
  await expect(page.locator("#zsa-spy-other-list > li").nth(1)).toContainText("Results incomplete. To see them, fix: Work-study.");
  await expect(priv.getByText("Results incomplete.")).toHaveCount(0);
  await expect(lead).toHaveText("Lowest net price per year: Example Out-of-State University, at $19,600.");
});

test("a yearly increase that cannot be read hides only the four-year outputs", async ({page, problems}) => {
  void problems;
  await go(page);
  var state = card(page, "Example State University");
  await type(page, "Yearly cost increase for the four-year estimate", "3,5");
  await expect(page.locator("#zsa-spy-rate-error")).toHaveText("Type a percent, like 3.");
  // No four-year number, badge, insight or year table while it cannot be read; first-year results stay.
  await expect(fact(state, "Four-year estimate")).toHaveText("Not shownFix the yearly cost increase above to see it.");
  await expect(page.getByText("Lowest four-year estimate")).toHaveCount(0);
  await expect(page.locator("#zsa-spy-insight")).toBeHidden();
  await expect(page.locator("#zsa-spy-cards details")).toHaveCount(0);
  await expect(page.locator("#zsa-spy-lead")).toHaveText("Lowest net price per year: Example Out-of-State University, at $19,600.");
  await expect(card(page, "Example Out-of-State University").getByText("Lowest net price per year")).toBeVisible();
  await page.getByRole("link", {name: "ES Español"}).click();
  await expect(fact(card(page, "Universidad Estatal de Ejemplo"), "Estimación de cuatro años")).toHaveText("No se muestraCorrige arriba el aumento anual de los costos para verla.");
  await page.getByRole("link", {name: "EN English"}).click();
  await type(page, "Yearly cost increase for the four-year estimate", "3.5");
  // 33,300 at 3.5%: 33,300, 34,465.5 → 34,466, 35,671.79 → 35,672, 36,920.30 → 36,920; minus 11,200 a year:
  // 22,100 + 23,266 + 24,472 + 25,720 = 95,558.
  await expect(fact(state, "Four-year estimate")).toContainText("$95,558");
  await expect(state.getByText("Lowest four-year estimate")).toBeVisible();
  await expect(page.locator("#zsa-spy-cards details")).toHaveCount(3);
});

test("up to four colleges, tabs by keyboard, remove, Reset, Start blank and Undo", async ({page, problems}) => {
  void problems;
  await go(page);
  var add = page.getByRole("button", {name: "Add a college"});
  await add.click();
  await expect(page.getByRole("tab")).toHaveCount(4);
  await expect(page.getByRole("tab", {name: "College 4"})).toHaveAttribute("aria-selected", "true");
  await expect(add).toBeDisabled();
  await expect(page.getByText("You can compare up to 4 colleges.")).toBeVisible();
  await expect(card(page, "College 4").getByText("Type this college's costs to see its results.")).toBeVisible();
  // Arrow keys, Home and End move between tabs; one Tab stop.
  await page.getByRole("tab", {name: "College 4"}).focus();
  await page.keyboard.press("Home");
  await expect(page.getByRole("tab", {name: "Example State University"})).toBeFocused();
  await expect(page.getByRole("tab", {name: "Example State University"})).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", {name: "Example Private College"})).toHaveAttribute("aria-selected", "true");
  await expect(page.getByLabel("College name")).toHaveValue("Example Private College");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("tab", {name: "College 4"})).toBeFocused();
  await expect(page.getByRole("tabpanel")).toHaveAccessibleName("College 4");
  // Remove, then Undo.
  await page.getByRole("button", {name: "Remove this college"}).click();
  await expect(page.getByRole("tab")).toHaveCount(3);
  await expect(add).toBeEnabled();
  await expect(page.getByText("Removed College 4.")).toBeVisible();
  await page.getByRole("button", {name: "Undo"}).click();
  await expect(page.getByRole("tab")).toHaveCount(4);
  // Start blank, Undo brings everything back.
  await page.getByRole("button", {name: "Start blank"}).click();
  await expect(page.getByRole("tab")).toHaveCount(1);
  await expect(page.getByRole("button", {name: "Remove this college"})).toBeDisabled();
  await page.getByRole("button", {name: "Undo"}).click();
  await expect(page.getByRole("tab")).toHaveCount(4);
  await expect(cards(page)).toHaveCount(4);
  // Reset after an edit returns the example; Undo returns the edit.
  await page.getByRole("tab", {name: "Example State University"}).click();
  await type(page, "Tuition", "1");
  await page.getByRole("button", {name: "Reset to the example"}).click();
  await expect(page.getByRole("tab")).toHaveCount(3);
  await expect(page.getByLabel("Tuition", {exact: true})).toHaveValue("12,800");
  await expect(page.getByRole("button", {name: "Undo"})).toBeFocused();
  await page.getByRole("button", {name: "Undo"}).click();
  await expect(page.getByRole("tab")).toHaveCount(4);
  await page.getByRole("tab", {name: "Example State University"}).click();
  await expect(page.getByLabel("Tuition", {exact: true})).toHaveValue("1");
  // The live region announces the result after a change.
  await expect(page.locator("#zsa-spy-live")).toHaveText(/^Lowest net price per year: /);
});

test("a real college's published costs fill in only the costs, cite the source and date, and can be undone", async ({page, problems}) => {
  void problems;
  await go(page);
  await page.getByRole("button", {name: "Start blank"}).click();
  // Aid typed first stays when the costs are filled.
  await page.getByRole("button", {name: "Add an award to Federal grants"}).click();
  await type(page, "Amount per year", "5000");
  var pick = page.getByLabel("Start from a real college's published costs");
  var fill = page.getByRole("button", {name: "Fill in costs"});
  await expect(pick).toHaveAccessibleDescription(/Fills in only the costs, from the college's own 2026-27 cost of attendance\./);
  // Nothing chosen: a message at the field, and focus goes there.
  await fill.click();
  await expect(page.getByText("Choose a college first.")).toBeVisible();
  await expect(pick).toBeFocused();
  await expect(pick).toHaveAttribute("aria-invalid", "true");
  await pick.selectOption({label: "Joliet Junior College"});
  await expect(page.getByText("Choose a college first.")).toBeHidden();
  await fill.click();
  await expect(fill).toBeFocused();
  await expect(page.getByLabel("College name")).toHaveValue("Joliet Junior College");
  await expect(page.getByRole("tab", {name: "Joliet Junior College"})).toHaveAttribute("aria-selected", "true");
  for (var [label, value] of [["Tuition", "3,540"], ["Fees", "1,050"], ["Housing", "5,426"], ["Food", ""], ["Books and supplies", "1,800"],
    ["Transportation", "2,070"], ["Personal expenses", "2,680"]]) await expect(page.getByLabel(label, {exact: true})).toHaveValue(value);
  await expect(page.getByLabel("Amount per year")).toHaveValue("5,000");
  var note = page.locator(".zsa-spy-source");
  await expect(note.locator("#zsa-spy-source-text")).toHaveText("These are Joliet Junior College's published 2026-27 costs. For an in-district student living with family. Checked December 11, 2026.");
  await expect(note.getByText("The college gives housing and food as one amount, so it is all under Housing and Food is $0.")).toBeVisible();
  await expect(note.getByText("Left out: federal loan fees ($52), which you pay only if you borrow.")).toBeVisible();
  await expect(note.getByText("When your aid offer comes, use its numbers instead.")).toBeVisible();
  await expect(note.getByRole("link", {name: "Joliet Junior College cost of attendance"})).toHaveAttribute("href", "https://jjc.edu/getting-started/pay-school");
  var jjc = card(page, "Joliet Junior College");
  await expect(jjc.getByText("$16,566 a year")).toBeVisible();
  await expect(fact(jjc, "Gift aid per year")).toHaveText("$5,000");
  await expect(jjc.getByText("Published 2026-27 costs, checked December 11, 2026.")).toBeVisible();
  await expect(page.locator("#zsa-spy-live")).toHaveText("Joliet Junior College: net price $11,566 a year. Add another college to compare.");
  await audit(page, "en 1366 published");
  // Undo returns the blank costs and name.
  await expect(page.getByText("Filled in the published costs for Joliet Junior College.")).toBeVisible();
  await page.getByRole("button", {name: "Undo"}).click();
  await expect(page.getByLabel("Tuition", {exact: true})).toHaveValue("");
  await expect(page.getByLabel("College name")).toHaveValue("");
  await expect(page.locator(".zsa-spy-source")).toHaveCount(0);
  // Fill again, then change a cost: the note and the card say it was changed. A name the student typed is kept.
  await page.getByLabel("College name").fill("My JJC plan");
  await page.getByLabel("Start from a real college's published costs").selectOption("niu");
  await page.getByRole("button", {name: "Fill in costs"}).click();
  await expect(page.getByLabel("College name")).toHaveValue("My JJC plan");
  await expect(page.getByLabel("Tuition", {exact: true})).toHaveValue("11,010");
  await type(page, "Housing", "9000");
  await expect(page.locator("#zsa-spy-source-text")).toHaveText(/^Started from Northern Illinois University's published 2026-27 costs, then changed\. For an Illinois resident living on campus\./);
  await expect(card(page, "My JJC plan").getByText("Started from published 2026-27 costs, then changed.")).toBeVisible();
});

test("Start with real colleges loads the four Illinois colleges' published costs, in English and Spanish", async ({page, problems}) => {
  void problems;
  await go(page);
  await page.getByRole("button", {name: "Start with real colleges"}).click();
  await expect(page.getByRole("tab")).toHaveCount(4);
  await expect(page.getByRole("button", {name: "Undo"})).toBeFocused();
  await expect(page.getByText("Started with 4 real colleges' published costs. Your numbers were cleared.")).toBeVisible();
  await expect(page.getByRole("button", {name: "Add a college"})).toBeDisabled();
  await expect(page.locator("#zsa-spy-lead")).toHaveText("Lowest net price per year: Joliet Junior College, at $16,566.");
  for (var [name, price] of [["Joliet Junior College", "$16,566"], ["Northern Illinois University", "$33,798"],
    ["University of Illinois Chicago", "$41,946"], ["University of Illinois Urbana-Champaign", "$37,992"]]) {
    await expect(card(page, name).getByText(price + " a year").first()).toBeVisible();
  }
  await page.getByRole("tab", {name: "University of Illinois Urbana-Champaign"}).click();
  await expect(page.getByLabel("Transportation", {exact: true})).toHaveValue("");
  await expect(page.locator(".zsa-spy-source").getByText("The college counts transportation in its other expenses, so Personal expenses includes it and Transportation is $0.")).toBeVisible();
  await expect(page.locator(".zsa-spy-source").getByText(/Left out: federal loan fees/)).toHaveCount(0);
  await page.getByRole("button", {name: "Undo"}).click();
  await expect(page.getByRole("tab", {name: "Example State University"})).toBeVisible();
  // Spanish: the college names stay in English (proper names), everything else is in Spanish.
  await go(page, "?lang=es");
  await page.getByRole("button", {name: "Empezar con universidades reales"}).click();
  await expect(page.locator("#zsa-spy-lead")).toHaveText("Precio neto más bajo por año: Joliet Junior College, con $16,566.");
  await expect(page.locator("#zsa-spy-source-text")).toHaveText("Estos son los costos publicados de Joliet Junior College para 2026-27. Para un estudiante del distrito que vive con su familia. Revisado el 11 de diciembre de 2026.");
  await expect(page.getByRole("link", {name: "Costo de asistencia de Joliet Junior College"}).locator("xpath=following-sibling::span[1]")).toHaveText(" (en inglés)");
  await expect(card(page, "Joliet Junior College").getByText("Costos publicados para 2026-27, revisados el 11 de diciembre de 2026.")).toBeVisible();
  await expect(page.getByLabel("Empieza con los costos publicados de una universidad real")).toHaveValue("jjc");
  await audit(page, "es 1366 published");
  // Switching language in place keeps the published colleges and turns the note into English.
  await page.getByRole("link", {name: "EN English"}).click();
  await expect(page.locator("#zsa-spy-source-text")).toHaveText(/Checked December 11, 2026\.$/);
  await expect(page.getByRole("tab")).toHaveCount(4);
});

test("Spanish: interface, example and money in Mexican Spanish, and switching language keeps the numbers", async ({page, problems}) => {
  void problems;
  await go(page, "?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveTitle("Precio de lista frente a tu precio | ZornScience");
  await expect(page.getByRole("heading", {level: 1})).toHaveText("Precio de lista frente a tu precio");
  await expect(page.locator("#zsa-spy-lead")).toHaveText("Precio neto más bajo por año: Universidad de Ejemplo de Otro Estado, con $19,600.");
  await expect(card(page, "Universidad Estatal de Ejemplo").getByText("Estimación de cuatro años más baja")).toBeVisible();
  await expect(page.getByLabel("Colegiatura", {exact: true})).toHaveValue("12,800");
  await expect(page.getByRole("group", {name: "Subvenciones estatales, ayuda 1"}).getByLabel("Nombre de la ayuda (opcional)")).toHaveValue("Subvención MAP de Illinois");
  await expect(page.getByRole("link", {name: "collegescorecard.ed.gov"}).locator("xpath=following-sibling::span[1]")).toHaveText(" (en inglés)");
  // No English left outside names, links, and the brand.
  var text = await page.locator("main").evaluate((m) => {
    var clone = m.cloneNode(true);
    clone.querySelectorAll("script, noscript, [data-zsa-about], .zsa-languages, a[data-zsa-spy-external]").forEach((n) => n.remove());
    return clone.innerText;
  });
  ["Sticker price", "Net price", "Gift aid", "Tuition", "Remove", "Add a", "Year by year", "Example", "Lowest", "Loans offered", "a year"]
    .forEach((w) => expect(text, w).not.toContain(w));
  // Switch to English in place: the typed numbers stay, the untouched example names follow the language.
  await page.getByLabel("Colegiatura", {exact: true}).fill("15000");
  await page.getByLabel("Nombre de la universidad").fill("Mi universidad");
  await page.getByRole("link", {name: "EN English"}).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page).toHaveURL(/sticker-price-vs-your-price\/$/);
  await expect(page.getByRole("heading", {level: 1})).toHaveText("Sticker Price vs Your Price");
  await expect(page.getByLabel("Tuition", {exact: true})).toHaveValue("15,000");
  await expect(page.getByLabel("College name")).toHaveValue("Mi universidad");
  await expect(page.getByRole("tab", {name: "Example Private College"})).toBeVisible();
  await expect(page.getByText("Results are estimates.")).toBeVisible();
  await expect(page.getByRole("link", {name: "collegescorecard.ed.gov"}).locator("xpath=following-sibling::span")).toHaveCount(0);
  await page.getByRole("link", {name: "ES Español"}).click();
  await expect(page.getByLabel("Colegiatura", {exact: true})).toHaveValue("15,000");
  await expect(page.getByRole("link", {name: "collegescorecard.ed.gov"}).locator("xpath=following-sibling::span[1]")).toHaveText(" (en inglés)");
  await audit(page, "es 1366");
});

test("privacy: local files only, nothing stored, the address never changes, the share link is clean", async ({page, problems}) => {
  void problems;
  var outside = [];
  page.on("request", (r) => { if (!r.url().startsWith("http://127.0.0.1")) outside.push(r.url()); });
  await go(page);
  await page.getByRole("button", {name: "Start blank"}).click();
  await page.getByLabel("College name").fill("Private Test");
  await type(page, "Tuition", "40000");
  await page.getByRole("button", {name: "Add an award to From the college"}).click();
  await page.getByRole("group", {name: "From the college, award 1"}).getByLabel("Amount per year").fill("20000");
  await expect(page).toHaveURL(/sticker-price-vs-your-price\/$/);
  var stored = await page.evaluate(() => ({local: localStorage.length, session: sessionStorage.length, cookie: document.cookie}));
  expect(stored).toEqual({local: 0, session: 0, cookie: ""});
  expect(outside).toEqual([]);
  await page.getByRole("button", {name: "Share activity"}).click();
  await expect(page.locator("#zsa-header-share-url")).toHaveValue("https://activities.zornscience.org/sticker-price-vs-your-price/");
  await page.keyboard.press("Escape");
  // A reload starts over with the example: nothing was kept.
  await page.reload();
  await page.waitForSelector("#zsa-spy-cards > li");
  await expect(page.getByRole("tab")).toHaveCount(3);
});

test("share after an in-place language switch: the field, Copy link and Email link all use the language showing", async ({page, context, problems}) => {
  void problems;
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await go(page);
  // Keep the mail app closed: the Email link is followed only as far as its click handlers.
  await page.evaluate(() => document.addEventListener("click", (e) => { if (e.target.closest("[data-zsa-share-email]")) e.preventDefault(); }));
  var EN = "https://activities.zornscience.org/sticker-price-vs-your-price/", ES = EN + "?lang=es";
  function mail(title, url) { return "mailto:?subject=" + encodeURIComponent(title) + "&body=" + encodeURIComponent(url); }
  var email = page.locator("[data-zsa-share-email]");
  async function share(es, url) {
    await page.getByRole("button", {name: es ? "Compartir actividad" : "Share activity"}).click();
    await expect(page.locator("#zsa-header-share-url")).toHaveValue(url);
    await expect(email).toHaveAttribute("href", mail(await page.title(), url));
    await page.getByRole("button", {name: es ? "Copiar enlace" : "Copy link"}).click();
    await expect(page.locator("[data-zsa-share-status]")).toHaveText(es ? "Enlace copiado." : "Link copied.");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(url);
    await email.click();
    await expect(email).toHaveAttribute("href", mail(await page.title(), url));
    await page.keyboard.press("Escape");
  }
  await share(false, EN);
  await page.getByRole("link", {name: "ES Español", exact: true}).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await share(true, ES);
  await page.getByRole("link", {name: "EN English", exact: true}).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await share(false, EN);
  // A switch while the dialog is open: Copy link and Email still take the language showing when they are used.
  await page.getByRole("button", {name: "Share activity"}).click();
  await page.evaluate(() => document.querySelector('.zsa-languages a[lang="es-MX"]').click());
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await page.locator("[data-zsa-share-copy]").click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(ES);
  await email.click();
  await expect(email).toHaveAttribute("href", mail(await page.title(), ES));
  expect(await page.title()).toMatch(/^Precio de lista/);
});

test("layout and accessibility: phone and laptop, 44 px targets, no sideways scroll, axe-core", async ({page, problems}) => {
  void problems;
  await go(page);
  await audit(page, "en 1366");
  for (var width of [320, 390]) {
    await page.setViewportSize({width: width, height: 760});
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), "no sideways scroll at " + width).toBe(true);
    var small = await page.locator("main button:visible, main input:visible, main select:visible, main summary:visible").evaluateAll((els) =>
      els.filter((e) => !e.closest("dialog")).map((e) => [e.id || e.textContent.trim().slice(0, 30), Math.round(e.getBoundingClientRect().height)]).filter((x) => x[1] < 44));
    expect(small, "targets under 44 px at " + width).toEqual([]);
  }
  await audit(page, "en 320");
  // An error state and an open year table also pass.
  await type(page, "Tuition", "abc");
  await page.locator("#zsa-spy-cards summary").first().click();
  await audit(page, "en 320 error");
});

test("embed mode hides the site chrome and the back link only shows for zornscience.org pages", async ({page, problems}) => {
  void problems;
  await go(page, "?embed=1");
  await expect(page.locator(".zsa-footer")).toBeHidden();
  await expect(page.locator("[data-zsa-about]")).toBeHidden();
  await expect(page.getByRole("heading", {level: 1})).toBeVisible();
  await expect(cards(page)).toHaveCount(3);
  await go(page, "?from=" + encodeURIComponent("https://zornscience.org/students/after-high-school/paying-for-college/"));
  await expect(page.locator("#zsa-spy-back")).toBeVisible();
  await expect(page.locator("#zsa-spy-back")).toHaveAttribute("href", "https://zornscience.org/students/after-high-school/paying-for-college/");
  await go(page, "?from=" + encodeURIComponent("https://example.com/"));
  await expect(page.locator("#zsa-spy-back")).toBeHidden();
});
