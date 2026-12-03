"use strict";
var {test, expect} = require("@playwright/test");
test("all unknowns show consistent solid, solution, solvent and mechanical responses", async function ({page}) {
  var errors=[];page.on("pageerror",function(e){errors.push(e.message);});
  await page.goto("/chemical-bonding-lab/");
  for(var n=1;n<=5;n++) {
    await page.locator('[data-sample="'+n+'"]').click();
    await page.locator('[data-station="solid"]').click();
    await page.getByRole("button",{name:"Touch probes to solid",exact:true}).click();
    await expect(page.locator("#observation")).toContainText(n===1?"very high":"none");
    await page.locator('[data-station="water"]').click();
    for(var text of ["Weigh 0.10 g","Measure 50.0 mL water","Transfer to beaker","Stir with glass rod"]) await page.getByRole("button",{name:text,exact:true}).click();
    await page.getByRole("button",{name:"Immerse conductivity probe",exact:true}).click();
    await expect(page.locator("#observation")).toContainText("Liquid conductivity: "+(n===2?"high":"none"));
    await page.getByRole("button",{name:"Lift & rinse probe",exact:true}).click();
    await expect(page.locator("#observation")).toContainText("rinsed");
    await page.locator('[data-station="cyclohexane"]').click();
    for(var text2 of ["Measure 5.0 mL cyclohexane","Add solvent & spatula-tip solid","Stir & start observation","Advance to 5:00"]) await page.getByRole("button",{name:text2,exact:true}).click();
    await expect(page.locator("#observation")).toContainText(n===4?"violet solution":"remain");
    await page.locator('[data-station="malleability"]').click();
    await page.getByRole("button",{name:n===1?"Press with pestle":"Press with scoopula",exact:true}).click();
    await expect(page.locator("#observation")).toContainText(n===1?"malleable":"brittle",{timeout:5000});
  }
  expect(errors).toEqual([]);
  await expect(page.locator("svg parsererror")).toHaveCount(0);
  await expect(page.locator("textarea,input:not([readonly]):not([type=range])")).toHaveCount(0);
});
test("foil boat heating, cooling and interrupted experiments reset correctly", async function ({page}) {
  await page.goto("/chemical-bonding-lab/");
  await page.locator('[data-station="melting"]').click();
  await page.getByRole("button",{name:"Load all five portions",exact:true}).click();
  await page.getByRole("button",{name:"Switch on hot plate",exact:true}).click();
  await expect(page.getByRole("button",{name:"Lift boat with tongs",exact:true})).toBeDisabled();
  await expect(page.locator("#scene-detail")).toHaveText("300 °C",{timeout:20000});
  await expect(page.locator("#observation")).toContainText("Unknowns 2 and 5 remain solid");
  await expect(page.locator("#observation")).toContainText("decomposed");
  await page.getByRole("button",{name:"Lift boat with tongs",exact:true}).click();
  await expect(page.getByRole("button",{name:"Dispose of cooled boat",exact:true})).toBeDisabled();
  await page.getByRole("button",{name:"Dispose of cooled boat",exact:true}).click();
  await expect(page.getByRole("button",{name:"Load all five portions",exact:true})).toBeVisible();
  await page.locator('[data-station="cyclohexane"]').click();
  for(var text of ["Measure 5.0 mL cyclohexane","Add solvent & spatula-tip solid","Stir & start observation"]) await page.getByRole("button",{name:text,exact:true}).click();
  await page.locator('[data-station="appearance"]').click();
  await page.waitForTimeout(500);
  await expect(page.locator("#station-title")).toHaveText("Appearance");
  await expect(page.locator("#scene-content use").first()).toHaveAttribute("href","#dish");
});
test("header dialogs, keyboard, SVG and mobile layout", async function ({page}) {
  await page.goto("/chemical-bonding-lab/");
  await page.getByRole("button",{name:"Instructions",exact:true}).click();
  await expect(page.getByRole("dialog")).toBeVisible();await page.keyboard.press("Escape");
  await expect(page.getByRole("button",{name:"Instructions",exact:true})).toBeFocused();
  await page.getByRole("button",{name:"Share",exact:true}).click();
  await expect(page.locator("#share-url")).toHaveValue("https://activities.zornscience.org/chemical-bonding-lab/");
  await page.getByRole("button",{name:"Close share options",exact:true}).click();
  for(var width of [390,768,1366]) {
    await page.setViewportSize({width:width,height:850});
    for(var s of ["appearance","solid","melting","water","cyclohexane","malleability"]) {
      await page.locator('[data-station="'+s+'"]').click();
      expect(await page.evaluate(function(){return document.documentElement.scrollWidth<=innerWidth;})).toBe(true);
      await expect(page.locator("#scene-content")).not.toBeEmpty();
      expect(await page.locator("#scene-content").evaluate(function(el){return !el.querySelector("parsererror");})).toBe(true);
    }
  }  // At 320 px the page does not scroll sideways and each sample's icon and caption stay inside its button.
  await page.setViewportSize({width:320,height:850});
  for(var s2 of ["appearance","solid","melting","water","cyclohexane","malleability"]) {
    await page.locator('[data-station="'+s2+'"]').click();
    expect(await page.evaluate(function(){return document.documentElement.scrollWidth<=innerWidth;})).toBe(true);
  }
  expect(await page.locator("[data-sample]").evaluateAll(function(buttons){return buttons.every(function(b){var r=b.getBoundingClientRect();return Array.from(b.children).every(function(c){var q=c.getBoundingClientRect();return q.left>=r.left-0.5&&q.right<=r.right+0.5;});});})).toBe(true);
});

test("solvent observation timer preserves keyboard focus on its advance control", async ({page}) => {
  await page.clock.install();
  await page.goto("/chemical-bonding-lab/");
  await page.locator('[data-sample="4"]').click();
  await page.locator('[data-station="cyclohexane"]').click();
  for (const name of ["Measure 5.0 mL cyclohexane", "Add solvent & spatula-tip solid", "Stir & start observation"]) {
    await page.getByRole("button", {name, exact: true}).click();
  }
  const advance = page.getByRole("button", {name: "Advance to 5:00", exact: true});
  await advance.focus();
  await page.clock.runFor(300);
  const clock = page.getByRole("progressbar", {name: "Solvent observation time"});
  expect(await clock.evaluate(progress => progress.value)).toBeGreaterThan(0);
  await expect(advance).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#observation")).toHaveText(/violet solution.*five simulated minutes/);
});

test("solvent observation keeps keyboard focus at the bench when it finishes, and leaves focus elsewhere alone", async ({page}) => {
  await page.clock.install();
  await page.goto("/chemical-bonding-lab/");
  async function start() {
    await page.locator('[data-station="cyclohexane"]').click();
    for (const name of ["Measure 5.0 mL cyclohexane", "Add solvent & spatula-tip solid", "Stir & start observation"]) {
      await page.getByRole("button", {name, exact: true}).click();
    }
  }
  const repeat = page.getByRole("button", {name: "Repeat with fresh portion", exact: true});
  // Finished early with the keyboard: focus moves to the next action, not to the page.
  await start();
  await page.getByRole("button", {name: "Advance to 5:00", exact: true}).focus();
  await page.keyboard.press("Enter");
  await expect(repeat).toBeFocused();
  // Finished on its own while the advance control has focus: the same.
  await repeat.click();
  await start();
  await page.getByRole("button", {name: "Advance to 5:00", exact: true}).focus();
  await page.clock.runFor(11000);
  await expect(page.locator("#observation")).toHaveText(/five simulated minutes/);
  await expect(repeat).toBeFocused();
  // Finished on its own while focus is elsewhere on the page: focus stays there.
  await repeat.click();
  await start();
  await page.locator("#reset").focus();
  await page.clock.runFor(11000);
  await expect(page.locator("#observation")).toHaveText(/five simulated minutes/);
  await expect(page.locator("#reset")).toBeFocused();
});

test("melting point readout: every unknown has a real melting point, before, during and after heating, and the data name the bonding", async ({page}) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto("/chemical-bonding-lab/");
  await expect(page.locator("[data-sample]")).toHaveCount(5);
  await page.locator('[data-station="melting"]').click();
  await expect(page.locator("#sample-badge")).toHaveText("ALL FIVE UNKNOWNS");
  await expect(page.locator("#interaction table")).toHaveCount(0);
  // Readable before any heating.
  await page.getByRole("button", {name: "Read melting points", exact: true}).click();
  await expect(page.locator("#observation")).toHaveText("Melting point readout: Unknown 1, 232 °C. Unknown 2, 661 °C. Unknown 3, 203 °C, and it decomposes. Unknown 4, 114 °C. Unknown 5, 1710 °C.");
  const table = page.locator("#interaction table");
  await expect(table.locator("caption")).toHaveText("Melting points of the five unknowns");
  await expect(table.locator("thead th")).toHaveText(["Unknown", "Melting point"]);
  await expect(table.locator("tbody tr")).toHaveText(["1232 °C", "2661 °C", "3203 °C (decomposes)", "4114 °C", "51710 °C"]);
  // The table stays while the plate heats, and the hot plate leaves Unknown 5 and Unknown 2 unchanged.
  await page.getByRole("button", {name: "Load all five portions", exact: true}).click();
  await expect(table).toHaveCount(1);
  await page.getByRole("button", {name: "Switch on hot plate", exact: true}).click();
  await expect(page.locator("#scene-detail")).toHaveText("300 °C", {timeout: 20000});
  await expect(page.locator("#observation")).toContainText("Unknowns 2 and 5 remain solid up to 300 °C");
  await expect(table).toHaveCount(1);
  await page.getByRole("button", {name: "Hide melting points", exact: true}).click();
  await expect(table).toHaveCount(0);
  await expect(page.locator("#observation")).toHaveText("The melting point readout is hidden.");
  // Changing the station or unknown starts fresh: the readout is closed again.
  await page.getByRole("button", {name: "Read melting points", exact: true}).click();
  await page.locator('[data-station="appearance"]').click();
  await page.locator('[data-station="melting"]').click();
  await expect(table).toHaveCount(0);
  await expect(page.locator('[data-sample="5"]')).toHaveAttribute("aria-pressed", "false");
  expect(errors).toEqual([]);
  await expect(page.locator("svg parsererror")).toHaveCount(0);
});

test("five sample buttons fit at every width and the readout fits without sideways scrolling", async ({page}) => {
  for (const lang of ["", "?lang=es"]) {
    await page.goto("/chemical-bonding-lab/" + lang);
    for (const width of [320, 360, 390, 768, 1024, 1366]) {
      await page.setViewportSize({width, height: 850});
      await page.locator('[data-station="melting"]').click();
      await page.getByRole("button", {name: lang ? "Lee los puntos de fusión" : "Read melting points", exact: true}).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), width + lang).toBe(true);
      const boxes = await page.locator("[data-sample]").evaluateAll(bs => bs.map(b => { const r = b.getBoundingClientRect(); return {w: Math.round(r.width), h: Math.round(r.height), inside: Array.from(b.children).every(c => { const q = c.getBoundingClientRect(); return q.left >= r.left - 0.5 && q.right <= r.right + 0.5; })}; }));
      expect(boxes.length).toBe(5);
      expect(boxes.every(b => b.w >= 44 && b.h >= 44 && b.inside), width + lang + JSON.stringify(boxes)).toBe(true);
      expect(await page.locator("#interaction table").evaluate(t => t.getBoundingClientRect().right <= innerWidth)).toBe(true);
      await page.locator('[data-station="appearance"]').click();
    }
  }
});
