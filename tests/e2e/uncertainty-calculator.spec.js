"use strict";
// Uncertainty Calculator in a browser: the example, typed readings, the round handles, Find my ±, the two rules, the
// 300 labs, build your own, copying, the language switch in place, and the layout and accessibility at four widths.
// Expected numbers are worked out by hand here (20.21/16.0 = 1.263125, ±(0.049% + 3.125%) = 0.0401).
const {test, expect} = require("@playwright/test");
const id = name => "#zsa-unc-" + name;
const words = page => page.locator(id("answer")).innerText().then(s => s.replace(/\s+/g, " ").trim());
const answer = (page, text) => expect.poll(() => words(page)).toBe(text);
const PATH = "/uncertainty-calculator/";
const errors = page => { const list = []; page.on("pageerror", e => list.push(e.message)); page.on("console", m => { if (m.type() === "error") list.push(m.text()); }); return list; };

test("the glycerin example is ready to use, and typing changes the answer, the bar, the steps and the report", async ({page}) => {
  const problems = errors(page);
  await page.goto(PATH);
  await answer(page, "1.26 ± 0.04 g/mL");
  await expect(page.locator(id("share-note"))).toHaveText("Volume matters most. Improve that one first.");
  await expect(page.locator(id("steplist") + " > li")).toHaveCount(4);
  await expect(page.locator(id("steplist"))).toContainText("0.0006 + 0.0395 = 0.0401");
  await page.locator(id("m-u")).fill("1");
  // 1/20.21 = 4.948%, with 3.125%: 8.07% of 1.2631 = 0.1020
  await answer(page, "1.26 ± 0.10 g/mL");
  await expect(page.locator(id("share-note"))).toContainText("Mass matters most");
  await expect(page.locator(id("reporttext"))).toContainText("The density is 1.26 ± 0.10 g/mL (±8.1%).");
  await expect(page.locator(id("m-u"))).toBeFocused();
  await page.locator(id("reset")).click();
  await answer(page, "1.26 ± 0.04 g/mL");
  expect(problems).toEqual([]);
});
test("each lab opens from its button and its ?lab= link, and keeps what was typed when you come back", async ({page}) => {
  const expected = {density: "1.26 ± 0.04 g/mL", yield: "88% ± 2%", molarity: "0.999 ± 0.007 mol/L", speed: "1.25 ± 0.04 m/s", gravity: "9.80 ± 0.07 m/s²", heat: "1400 ± 200 J", own: "60.0 ± 1.7 cm²"};
  for (const [lab, text] of Object.entries(expected)) {
    await page.goto(PATH + "?lab=" + lab);
    await answer(page, text);
    await expect(page.locator(id("lab-" + lab))).toHaveAttribute("aria-pressed", "true");
  }
  await page.goto(PATH);
  await page.locator(id("V-value")).fill("17.0");
  const typed = await words(page);
  await page.locator(id("lab-speed")).click();
  await expect(page.locator(id("lab-speed"))).toBeFocused();
  await answer(page, "1.25 ± 0.04 m/s");
  await page.locator(id("lab-density")).click();
  await expect(page.locator(id("V-value"))).toHaveValue("17.0");
  await answer(page, typed);
});
test("Find my ± fills in a tool, blocks tools that cannot take the reading, reaches the challenge and hints at matching places", async ({page}) => {
  await page.goto(PATH);
  const open = page.getByRole("button", {name: /^Find my ±\s+Volume$/}), dialog = page.locator(id("tools"));
  await open.click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", {name: /^10 mL cylinder/})).toHaveAttribute("aria-disabled", "true");
  await expect(dialog.getByRole("button", {name: /volumetric flask/})).toContainText("Only measures 100 mL.");
  await dialog.getByRole("button", {name: /^10 mL cylinder/}).click({force: true});
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", {name: /^Buret/}).click();
  await expect(dialog).toBeHidden();
  await expect(open).toBeFocused();
  await expect(page.locator(id("V-u"))).toHaveValue("0.05");
  await expect(page.locator(id("goal"))).toContainText("You got it under 2%. Volume was the one to fix.");
  await expect(page.locator(id("V-note"))).toContainText("Write the reading as 16.00, to match your ±.");
  await page.locator(id("V-value")).fill("16.00");
  await expect(page.locator(id("V-note"))).not.toContainText("Write the reading");
  await open.click();
  await dialog.getByRole("textbox").fill("2");
  await expect(dialog.getByRole("button", {name: "Use ±1 mL"})).toBeVisible();
  await dialog.getByRole("button", {name: "It has a display"}).click();
  await dialog.getByRole("button", {name: "Use ±2 mL"}).click();
  await expect(page.locator(id("V-u"))).toHaveValue("2");
});
test("the round handle changes a ± by dragging and from the keyboard", async ({page}) => {
  await page.goto(PATH);
  const handle = page.getByRole("slider", {name: "± of Volume"}), u = page.locator(id("V-u"));
  await handle.scrollIntoViewIfNeeded();
  const box = await handle.boundingBox(), x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x - 40, y, {steps: 8});
  const small = Number(await u.inputValue());
  expect(small).toBeLessThan(0.5); expect(small).toBeGreaterThan(0.2);
  await page.mouse.move(x, y, {steps: 8}); await page.mouse.up();
  expect(Number(await u.inputValue())).toBeCloseTo(0.5, 5);
  await handle.focus();
  await page.keyboard.press("ArrowRight"); await expect(u).toHaveValue("0.6");
  await page.keyboard.press("ArrowLeft"); await page.keyboard.press("ArrowLeft"); await expect(u).toHaveValue("0.4");
  await expect(handle).toHaveAttribute("aria-valuetext", "±0.4 mL");
  await page.keyboard.press("Home"); await expect(u).toHaveValue("0");
  await expect(handle).toBeFocused();
});
test("the square rule gives a smaller ±, says so, and the report names it", async ({page}) => {
  await page.goto(PATH + "?lab=yield");
  await answer(page, "88% ± 2%");
  await page.locator(id("rule-square")).click();
  // sqrt(0.7874² + 0.7874² + 0.6944²) = 1.312
  await answer(page, "88.2% ± 1.3%");
  await expect(page.locator(id("rule-note"))).toContainText("college lab rule");
  await expect(page.locator(id("reporttext"))).toContainText("combined the changes with the square rule");
  await expect(page.locator(id("steplist"))).toContainText("√(");
});
test("300 labs drop as dots inside the ±, at once with reduced motion", async ({page}) => {
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto(PATH + "?lab=gravity");
  await page.locator(id("repeat")).click();
  await expect(page.locator(".zsa-unc-dot")).toHaveCount(300);
  const text = await page.locator(id("repeat-note")).innerText();
  expect(Number(text.match(/^(\d+) of 300/)[1])).toBeGreaterThan(290);
  await page.locator(id("t-u")).fill("0.06");
  await expect(page.locator(".zsa-unc-dot")).toHaveCount(0);
});
test("build your own: letters, keys, units, errors in words, and nothing typed runs as code", async ({page}) => {
  const problems = errors(page);
  await page.goto(PATH + "?lab=own");
  const formula = page.locator(id("formula")), wrong = page.locator(id("formula-error"));
  await formula.fill("A+Z"); await expect(wrong).toHaveText("There is no measurement called Z.");
  await formula.fill("(A+B"); await expect(wrong).toContainText("Check your parentheses");
  await formula.fill("window.x=1"); await expect(wrong).not.toHaveText("");
  expect(await page.evaluate(() => typeof window.x)).toBe("undefined");
  await formula.fill("");
  await page.locator(id("keys")).getByRole("button", {name: "A", exact: true}).click();
  await page.locator(id("keys")).getByRole("button", {name: "squared"}).click();
  await expect(formula).toHaveValue("A²");
  // 12.0² = 144, 2(12.0)(0.1) = 2.4
  await answer(page, "144 ± 2 cm²");
  // 0.1/12.0 = 0.8333%, counted twice = 1.667%
  await expect(page.locator(id("steplist"))).toContainText("2 times 0.83% ≈ 1.7%");
  await expect(page.locator(id("steplist"))).toContainText("counts twice");
  await expect(page.locator(id("B-note"))).toContainText("Not in your formula yet.");
  await page.locator(id("add")).click();
  await expect(page.locator(id("C-name"))).toBeFocused();
  await page.locator(id("C-name")).fill("Mass"); await page.locator(id("C-value")).fill("3.2"); await page.locator(id("C-unit")).selectOption("g");
  await formula.fill("A+C"); await expect(wrong).toHaveText("You can't add or subtract cm and g.");
  await formula.fill("C/A");
  await page.locator(id("C-u")).fill("0.1");
  // 3.2/12 = 0.26667; 3.125% + 0.8333% = 3.958% = 0.01056
  await answer(page, "0.267 ± 0.011 g/cm");
  await page.getByRole("button", {name: "Remove Mass"}).click();
  await expect(page.locator(id("C-value"))).toHaveCount(0);
  await expect(wrong).toHaveText("There is no measurement called C.");
  expect(problems).toEqual([]);
});
test("temperatures in °C and K are not mixed, and a very tiny ± does not freeze the page", async ({page}) => {
  const problems = errors(page);
  await page.goto(PATH + "?lab=heat");
  const start = await page.locator(id("answer")).textContent();
  await page.locator(id("T2-value")).fill("301.15"); await page.locator(id("T2-unit")).selectOption("K");
  await expect(page.locator(id("answer"))).toHaveText("Some temperatures are in °C and some are in K. Use the same one for all of them.");
  await page.locator(id("T1-value")).fill("294.65"); await page.locator(id("T1-unit")).selectOption("K");
  await expect(page.locator(id("answer"))).toHaveText(start);
  await page.goto(PATH + "?lab=own");
  await page.locator(id("A-value")).fill("1"); await page.locator(id("formula")).fill("A"); await page.locator(id("A-u")).fill("1e-16");
  await expect(page.locator(id("plot")).locator("svg")).toHaveCount(1);
  await page.locator(id("A-u")).fill("0.1"); await expect(page.locator(id("answer"))).toContainText("1.0");
  expect(problems).toEqual([]);
});
test("a ready-made lab can be turned into your own formula with its readings", async ({page}) => {
  await page.goto(PATH + "?lab=molarity");
  await page.locator(id("makeown")).click();
  await expect(page.locator(id("formula"))).toBeFocused();
  await answer(page, "0.999 ± 0.007 mol/L");
  await expect(page.locator(id("V-value"))).toHaveValue("0.1000");
  await expect(page.locator(id("V-unit"))).toHaveValue("L");
});
test("awkward readings: empty, comma, negative ±, zero and a bottom that could be zero", async ({page}) => {
  await page.goto(PATH);
  const v = page.locator(id("V-value")), u = page.locator(id("V-u")), note = page.locator(id("V-note"));
  const strip = page.locator(".zsa-unc-stripart").nth(1), drawn = await strip.getAttribute("viewBox");
  await v.fill(""); await expect(note).toHaveText("Type a number."); await expect(page.locator(id("answer"))).toHaveText("Type a reading for Volume to see your answer.");
  await v.fill("1,6"); await expect(note).toHaveText("Write decimals with a point, like 1.5."); await expect(v).toHaveAttribute("aria-invalid", "true");
  await v.fill("0"); await expect(page.locator(id("answer"))).toHaveText("The formula divides by zero.");
  await v.fill("0.4"); await expect(page.locator(id("meaning"))).toContainText("so it could be zero"); await expect(page.locator(id("repeat"))).toBeDisabled();
  await v.fill("16.0"); await expect(strip).toHaveAttribute("viewBox", drawn); // back at full width after an empty box hid it
  await u.fill("-1"); await expect(note).toHaveText("A ± can't be negative.");
  await u.fill(""); await expect(note).toContainText("counts as exact");
  await answer(page, "1.2631 ± 0.0006 g/mL");
  await u.fill("3"); await page.locator(id("V-mode")).selectOption("%"); await expect(u).toHaveValue("18.8");
});
test("readings that matter equally show equal shares", async ({page}) => {
  await page.goto(PATH + "?lab=heat");
  await expect(page.locator(id("share"))).toContainText("Final temperature49%Starting temperature49%Mass of water1%");
  await expect(page.locator(id("share-note"))).toHaveText("Final temperature and Starting temperature matter most, equally.");
});
test("the accepted value is compared with the range", async ({page}) => {
  await page.goto(PATH);
  await expect(page.locator(id("accepted-note"))).toContainText("It agrees.");
  await page.locator(id("accepted")).fill("1.40");
  await expect(page.locator(id("accepted-note"))).toContainText("It doesn't agree. 1.40 is outside your range, 1.22 to 1.30.");
  await expect(page.locator(id("accepted-note"))).toContainText("Percent error: 9.8%");
  // The same mass in kilograms and volume in liters: the density stays in g/mL, so 1.26 is still a fair comparison.
  await page.goto(PATH);
  await page.locator(id("m-unit")).selectOption("kg"); await page.locator(id("m-value")).fill("0.02021"); await page.locator(id("m-u")).fill("0.00001");
  await page.locator(id("V-unit")).selectOption("L"); await page.locator(id("V-value")).fill("0.0160"); await page.locator(id("V-u")).fill("0.0005");
  await answer(page, "1.26 ± 0.04 g/mL");
  await expect(page.locator(id("accepted-note"))).toContainText("It agrees.");
  await page.goto(PATH + "?lab=gravity");
  await page.locator(id("t-unit")).selectOption("ms"); await page.locator(id("t-value")).fill("17950"); await page.locator(id("t-u")).fill("50");
  await answer(page, "9.80 ± 0.07 m/s²");
  await expect(page.locator(id("accepted-note"))).toContainText("It agrees.");
});
test("copy for my report copies the three sentences, and selects them when copying is refused", async ({page}) => {
  await page.goto(PATH);
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", {configurable: true, value: {writeText: async s => { document.documentElement.dataset.copied = s; }}}));
  await page.locator(id("copy")).click();
  await expect(page.locator(id("copied"))).toHaveText("Copied. Paste it into your lab report.");
  expect(await page.locator("html").getAttribute("data-copied")).toBe("The density is 1.26 ± 0.04 g/mL (±3.2%). The biggest source of uncertainty was this reading: volume. I changed each reading by its ±, one at a time, and added the changes.");
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", {configurable: true, value: {writeText: async () => { throw Error("no"); }}}));
  await page.locator(id("copy")).click();
  await expect(page.locator(id("copied"))).toContainText("Ctrl+C");
  expect(await page.evaluate(() => String(getSelection()))).toContain("The density is");
});
test("switching to Spanish keeps the readings and leaves no English behind in any lab", async ({page}) => {
  await page.goto(PATH);
  await page.locator(id("V-value")).fill("17.0");
  await page.getByRole("link", {name: "ES Español"}).click();
  await expect(page.locator("h1")).toHaveText("Calculadora de incertidumbre");
  await expect(page.locator(id("V-value"))).toHaveValue("17.0");
  const english = /\b(the|your|you|with|and|reading|mass|volume|time|length|answer|density|heat|speed|tool|mark|half|between|adds?|square|repeat|find|range|water|temperature|formula is|swing|balance|cylinder|beaker|clock)\b/i;
  for (const lab of ["density", "yield", "molarity", "speed", "gravity", "heat", "own"]) {
    await page.locator(id("lab-" + lab)).click();
    for (const rule of ["square", "add"]) {
      await page.locator(id("rule-" + rule)).click();
      const text = await page.locator("main").evaluate(main => {
        const out = [], walk = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
        while (walk.nextNode()) if (!walk.currentNode.parentElement.closest("script,style,.zsa-languages")) out.push(walk.currentNode.textContent);
        main.querySelectorAll("[aria-label],[aria-valuetext],[placeholder]").forEach(n => { if (!n.closest(".zsa-languages")) for (const a of ["aria-label", "aria-valuetext", "placeholder"]) if (n.hasAttribute(a)) out.push(n.getAttribute(a)); });
        return out.join("\n");
      });
      expect(text, lab).not.toMatch(english);
    }
    if (lab === "own") continue;
    await page.locator(".zsa-unc-find").first().click();
    await expect(page.locator(id("tools"))).toBeVisible();
    expect(await page.locator(id("tools")).innerText()).not.toMatch(english);
    await page.locator(id("tools-close")).click();
  }
});
test("instructions and sharing: the link carries no readings", async ({page}) => {
  await page.goto(PATH + "?lab=heat");
  await page.getByRole("button", {name: "Instructions", exact: true}).click();
  await expect(page.getByRole("dialog")).toContainText("Nothing is saved or sent");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", {name: "Instructions", exact: true})).toBeFocused();
  await page.getByRole("button", {name: "Share activity"}).click();
  await expect(page.getByRole("dialog").getByRole("textbox")).toHaveValue(/^https:\/\/activities\.zornscience\.org\/uncertainty-calculator\/$/);
});
test("embedded in a lesson, the tool works without the site header and footer", async ({page}) => {
  await page.goto(PATH + "?embed=1&lab=speed");
  await expect(page.locator("main")).toHaveClass(/zsa--embedded/);
  await expect(page.getByRole("link", {name: "ZornScience home"})).toBeHidden();
  await answer(page, "1.25 ± 0.04 m/s");
});
for (const width of [320, 360, 390, 768, 1366]) for (const lang of ["en", "es"]) test("layout and accessibility at " + width + " px (" + lang + ")", async ({page}) => {
  test.setTimeout(120000);
  await page.setViewportSize({width, height: width === 1366 ? 657 : 780});
  await page.goto(PATH + "?lang=" + lang);
  await page.addScriptTag({url: "/node_modules/axe-core/axe.min.js"});
  const check = async state => {
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), state + ": sideways scroll").toBeLessThanOrEqual(0);
    const small = await page.locator("main").evaluate(main => Array.from(main.querySelectorAll("button,select,input,summary,[role=slider]")).filter(n => n.getClientRects().length && getComputedStyle(n).visibility !== "hidden").map(n => [n.id || n.getAttribute("aria-label") || n.textContent, n.getBoundingClientRect()]).filter(([, r]) => r.height < 43.5 || r.width < 43.5).map(([n, r]) => n + " " + Math.round(r.width) + "x" + Math.round(r.height)));
    expect(small, state + ": small targets").toEqual([]);
    const cut = await page.locator("main").evaluate(main => Array.from(main.querySelectorAll("button,label,h2,h3,.zsa-unc-answer,.zsa-unc-work,.zsa-unc-card")).filter(n => n.getClientRects().length && !n.closest(".zsa-unc-labs") && n.getBoundingClientRect().right > innerWidth + 1).map(n => n.textContent.slice(0, 40)));
    expect(cut, state + ": past the edge").toEqual([]);
    // The phone answer bar floats over whatever is under it while scrolling, so sizes are measured with the bar at rest above the answer.
    const found = await page.evaluate(async () => { if (!document.querySelector("dialog[open]")) document.getElementById("zsa-unc-stage").scrollIntoView(); return (await axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}})).violations.map(v => v.id + ": " + v.nodes.map(n => n.target.join(" ")).join(", ")); });
    expect(found, state).toEqual([]);
  };
  for (const lab of ["density", "yield", "gravity", "heat", "own"]) { await page.locator(id("lab-" + lab)).click(); await check(lab); }
  await page.locator(id("formula")).fill("A+"); await check("formula error");
  await page.locator(id("lab-density")).click(); await page.locator(".zsa-unc-find").last().click(); await expect(page.locator(id("tools"))).toBeVisible(); await check("Find my ±");
  await page.locator(id("tools-close")).click();
  await page.locator(id("V-value")).fill("1,6"); await check("reading error");
});
test("on a phone the answer stays in sight while typing and its bar jumps to the full answer", async ({page}) => {
  await page.setViewportSize({width: 390, height: 780});
  await page.goto(PATH);
  const bar = page.locator(id("peek"));
  await expect(bar).toBeInViewport();
  await expect(bar).toContainText("1.26 ± 0.04 g/mL");
  await bar.click();
  await expect(page.locator(id("answer"))).toBeInViewport();
});
test("high contrast mode keeps the pressed choices, the ranges and the handles visible", async ({page}) => {
  await page.emulateMedia({forcedColors: "active"});
  await page.goto(PATH);
  const pressed = await page.locator(id("rule-add")).evaluate(n => getComputedStyle(n).backgroundColor), other = await page.locator(id("rule-square")).evaluate(n => getComputedStyle(n).backgroundColor);
  expect(pressed).not.toBe(other);
  await expect(page.locator(".zsa-unc-blur").last()).toBeVisible();
  await expect(page.locator(".zsa-unc-knob").last()).toBeVisible();
});
