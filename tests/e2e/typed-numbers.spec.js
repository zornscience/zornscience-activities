"use strict";
// Typed answers in three labs: x 10^n, a typeset minus and comma thousands are read, wrong numbers stay wrong, and an entry
// that is not a number says what to type, in English and Spanish, on a laptop and on a phone.
const {test, expect} = require("@playwright/test");
const N = require("../../shared/zsa-number.js");
const COPY = {ek:require("../../equilibrium-k-lab/data.js"), re:require("../../reaction-energy-lab/data.js"), fe:require("../../free-energy-lab/data.js")};

for (const lang of ["en", "es"]) for (const [size, viewport] of [["laptop", {width:1366, height:768}], ["phone", {width:360, height:640}]]) {
  test.describe(lang + " " + size, () => {
    test.use({viewport});
    const words = (lab, s) => { const es = COPY[lab].es || COPY[lab].copy.es; return lang === "es" ? es[s] : s; };
    // Type each entry, press Check, read the feedback.
    async function answers(page, lab, box, button, feedback, list) {
      for (const [typed, message] of list) {
        await page.locator(box).fill(typed);
        await page.locator(button).click();
        await expect(page.locator(feedback), JSON.stringify(typed)).toHaveText(words(lab, message));
      }
      // The longest message fits the page.
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    }
    const q = lang === "es" ? "&lang=es" : "";

    test("Equilibrium K, K Rules: 0.0036 from K = 0.06 doubled", async ({page}) => {
      await page.goto("/equilibrium-k-lab/?mode=rules" + q);
      await page.locator("#rule-factor").selectOption("2");
      const no = "Try again. Apply the exponent to K.", yes = "Correct answer.";
      await page.locator("#rule-answer").fill("3.60e-3");
      const button = page.locator("#panel-rules button").first(), out = "#panel-rules button + p >> nth=0";
      await button.evaluate(b => { b.id = "rule-check"; });
      await answers(page, "ek", "#rule-answer", "#rule-check", out, [["3.60e-3", yes], ["", no], ["3.60 x 10^-3", yes], ["3.60 x 10^-2", no], ["3.60*10^-3", yes],
        ["0,0036", N.MESSAGES.comma], ["3.60 × 10^−3", yes], ["3.60 x 10 -3", N.MESSAGES.power], ["abc", N.MESSAGES.number], ["36", no]]);
    });

    test("Reaction Energy, stoichiometry: −1420 kJ from 25.6 g of methane", async ({page}) => {
      await page.goto("/reaction-energy-lab/?mode=stoich&rxn=ch4" + q);
      await page.locator("#stoich-mass").fill("25.6");
      await page.locator("#stoich-mass").blur();
      const no = "Use mass / molar mass / coefficient × ΔH.", yes = "Correct.";
      await answers(page, "re", "#stoich-answer", "#check-stoich", "#stoich-feedback", [["-1420", yes], ["1,420", no], ["−1,420", yes], ["-1.42 x 10^2", no], ["-1.42 x 10^3", yes],
        ["-1420 kJ", N.MESSAGES.number], ["-1,42", N.MESSAGES.comma], ["", no]]);
    });

    test("Free Energy, ΔG° to K: a message for every entry, and no old Correct answer left up", async ({page}) => {
      await page.goto("/free-energy-lab/?mode=k&case=haber" + q);
      const no = "Try again. Use kelvin and convert ΔG from kJ to J.", yes = "Correct answer.";
      await answers(page, "fe", "#k-answer", "#check-k", "#k-feedback", [["", N.MESSAGES.number], ["5.8 x 10^5", yes], ["abc", N.MESSAGES.number], ["580,000", yes], ["", N.MESSAGES.number],
        ["58,000", no], ["5,8 x 10^5", N.MESSAGES.comma], ["5.8 x 10^4", no], ["5.8*10^5", yes], ["5.8 x 10", N.MESSAGES.power]]);
      await page.goto("/free-energy-lab/?mode=dg" + q);
      await answers(page, "fe", "#dg-answer", "#check-dg", "#dg-feedback", [["", N.MESSAGES.number], ["-33,0", N.MESSAGES.comma]]);
    });
  });
}
