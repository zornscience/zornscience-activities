# Shared files and the activity engine

```
shared/
  zsa-base.css        design tokens and base components (scoped to .zsa)
  zsa-header.css      opt-in compact activity headers; excludes ACT and Periodic Table
  zsa-header.js       accessible Instructions and Share dialogs for activities without their own
  zsa-activity.css    activity layout and every engine component (load after zsa-base.css)
  zsa-embed.js        ?embed=1 mode and zsa:resize messages
  zsa-redirect.js     retired addresses (act-science, ionic-formula-builder): opens the new activity with the old link's lang, embed or codes
  zsa-engine.js       the activity engine
  zsa-track.js        the trainers' progress track and small drawing helpers (Ion Charge Trainer, Periodic Trends, Lewis builder)
  zsa-track.css       the track, the dark drawing stage and the animations on a right or a missed answer
  zsa-practice-model.js numeric practice checking, units, precision, shuffling and lesson links; exact numbers, reading typed answers and judging for generated sets
  zsa-practice.js     question-set practice sessions, interface, feedback and results
  zsa-formula.js      typed equations for practice questions (q.type "formula"): reads what was typed and compares it as algebra with exact fractions; only on pages that load it
  zsa-practice.css    responsive question-set practice layout, scoped to .zsa-practice
  zsa-codes.js        completion codes: the activity registry, writing and reading codes
  zsa-about.css       styles for the "About this activity" section, in the page's own colors (its words are in tools/about-data.js)
  zsa-labkit.js       the seeded Biology labs' shared pieces (Pedigree Detective, Codon Translator and Mutation Lab): word banks and
                      sentence cards for claim, evidence and reasoning, the Copy my data panel, the safe back link, a fresh seed
                      and the in-place language switch
  fonts/              Inter (SIL OFL 1.1), subset to the features the site uses (see "The font" below)
```

The engine runs everything the activities have in common. A new activity is mostly a data file plus a small script with its steps and misconception rules. The Ion Charge Trainer runs on it (the retired Ionic Formula Builder did too). A working example is in [`templates/starter/`](../templates/starter/).

## Activity headers

Non-ACT activities other than Periodic Table load `zsa-header.css` after their activity styles. Use `data-zsa-header` on the header, `data-zsa-header-row` on its flex row, `data-zsa-header-identity` on the logo/title group, `data-zsa-header-brand` on the home link, and `data-zsa-header-tools` on the controls. The shared styles set a 44px logo frame, 34px logo image, Inter title, and 44px Instructions and Share buttons. Phone layouts wrap the controls beneath the title. Keep activity-specific IDs and classes for existing event handlers and fullscreen behavior.

Keep explanations inside Instructions, the short intro and lesson links in the "About this activity" section just above the footer (see below), and functional controls and equations in the workspace. Do not add an intro banner or a second brand-name line above the title. Activities without existing dialog handlers can load `zsa-header.js` and use `data-zsa-dialog-open` with a dialog ID and `data-zsa-dialog-close` on its close button. Native dialogs support Escape, contain keyboard focus, and return focus to the opener. The shared Share dialog copies a clean activity URL and provides an email link without including student state. The URL (with `?lang=es` on a Spanish page) and the mail subject (the page title) are made again each time the dialog opens and each time Copy link or Email is used, so they follow an activity that switches language in place.

## About this activity

Every activity page students land on ends with a short "About this activity" section just above its footer: one or two sentences on what the student does and learns, and links to the related lessons on zornscience.org with their course. It gives visitors who arrive from search, a listing site or a shared link the context the lesson page would have given them, and links them back to the lesson.

- **One source.** The words and links live in `tools/about-data.js`, a Node-only module the browser never loads: a lesson catalog (course, path, English title and the official Spanish title from Style Kit Appendix A or the live Spanish page) and, for each activity folder, its intro in English and Mexican Spanish and its lesson keys, most specific first. `tools/build-about.js` and the tests read it. Never edit the section in a page by hand.
- **Written into the page.** `node tools/build-about.js` writes the section into each registered page between `<!-- zsa-about -->` and `<!-- /zsa-about -->`, just above the last `<footer>` (or at the end of `<main>`), and adds `zsa-about.css` with the page's version to the end of `<head>`. The section reads in English without JavaScript. On a page with Spanish (one that loads `zsa-i18n.js`), the tool also writes the Mexican Spanish next to the English: `data-zsa-es` on the heading, the intro, the "Related lessons" label, each lesson link and each course name, `data-zsa-es-href` on each link (the `/es/` twin of the lesson), and `data-zsa-lang` on the section. The page loads no script for the section; an old `zsa-about.js` tag is removed. Bump the activity's version first, then run the tool. `node tools/build-about.js --check` fails if a page is out of date, and the browser test runs the same check.
- **Spanish.** `zsa-i18n.js` swaps that text in: it follows the page language (`<html lang>`), so the section switches to Mexican Spanish with `?lang=es` and when an activity switches language in place, and back to English on a switch to English (the English is the page's own text, kept when the page loads). The section's `lang` follows too. It works the same way for any element marked with `data-zsa-es` or `data-zsa-es-href` in the body, like the `data-zsa-es` description in the head (see `tools/build-seo.js`). Pages without Spanish (the ACT activities, which do not load `zsa-i18n.js`) get no Spanish and keep the section in English.
- **Embedded.** It carries `data-zsa-chrome`, so `zsa-embed.js` hides it with `?embed=1`, because a lesson page that embeds the activity already introduces it. `zsa-i18n.js` hides it too, for the pages that do not load `zsa-embed.js` (Gas Laws and the Scientific Calculator).
- **Adding an activity.** Add its entry (and any new lessons) to `tools/about-data.js`, check each lesson URL and its `/es/` twin on zornscience.org, bump the version and run the tool. `tests/e2e/about.spec.js` fails if a page with a version is missing from the registry; the teacher checker, the Chemistry lab chooser and the starter template are deliberately left out.
- **Layout.** The section is at most 760 px wide and takes the page's text color, so it reads on light and dark pages. On pages whose root has no side padding, the entry's `wrap` names a class that lines it up with the footer (ACT uses `zsa-act-wrap`, Gas Laws uses `zsa-about-wrap`).

## What the engine does

- **Rounds.** A mixed round built from quotas ("at least 3 metals"), single-item practice from the picker, and Practice my misses. A step answered wrong twice, or finished with Show me, schedules one repeat of that item with at least two other items in between. Near the end of a round it adds filler items to keep that gap, and it never adds more than 3 extra items. Single practice and review items never schedule a repeat. Every missed item, even one wrong attempt, is listed under Keep practicing.
- **First-try counts.** Counted per step, or per step and variant, on original items only. Hints do not lose the first try, Show me always does, and review items never count.
- **Steps.** One step at a time. The question is the fieldset legend. A step has one part or two, and each part is a group of answer buttons, optionally in its own fieldset with a legend.
- **Tap to check.** A one-part step checks as soon as an answer is picked. A two-part step checks once both parts are picked, in either order. A wrong pick is marked ✗, gets `aria-disabled` and the hidden text "(tried, not correct)", and cannot be picked again. In a two-part step only the wrong part is cleared. Every check is an attempt.
- **Keyboard.** Each answer group is one Tab stop (roving tabindex). Arrow keys, Home and End move focus without choosing, and Enter or Space chooses. Focus does not move on first load. Each new item focuses its heading, a finished step focuses the next step's first choice, then the item summary heading, then "Round complete".
- **Feedback.** The activity's classifier returns feedback keys and the wrong parts, and the engine shows the messages after "↻ Not yet.". A key with no message gets the general fallback ("Use a hint and try again."). Hint gives two levels and then stays focusable but `aria-disabled`. Show me appears after two wrong attempts in a step. Each finished step becomes a chip in the answer trail (✓ correct, → shown), and its explanation stays above the next step. Everything is announced through the polite live region.
- **Periodic table.** The main-group table is always visible. It marks the current element or elements, highlights hint group columns, and can show ion charges above the columns on a reserved line, so its height never changes.
- **Completion code.** The summary of a full mixed round shows a completion code with a Copy code button (see [Completion codes](#completion-codes)). Single practice, Practice my misses and an unfinished round give no code.
- **Layout.** On screens narrower than 900 px, a new step scrolls so the strip is at the top when the step would not fit, and new feedback or a hint scrolls into view. Neither happens in embed mode.

## Trainer visuals (zsa-track.js)

The three engine trainers draw what each step means: the Ion Charge Trainer's Bohr model, the Periodic Trends cards and table overlay, and the Lewis builder's stage and shape preview. They share `zsa-track.js` and `zsa-track.css`, loaded after `zsa-engine.js` and `zsa-activity.css`. The engine itself does not change.

- **Progress track.** `track.progress({id, template})` returns `{node, sink, template, load, miss, complete}`. Pass `track.template` to the engine as `labels.progress` and return `track.sink` from `renderStrip` as `progress`: the engine writes the numbers into the sink, and the track writes the activity's own sentence (`template`, the same words as before) into a `p` with the given id, followed by one pip per item and one bar per step. The sentence keeps its id and text, so tests and screen readers read it as before; the pips are `aria-hidden`. They are the question-set practice engine's pips (see Session header below): the same height, rounding, fill, stripes, ring and breathing, and the same `data-state` names (`current`, `correct`, `missed` or empty on a question pip; `current`, `done` or empty on a step bar; `data-zsa-review` on a review item, which is hollow until it is reached). Only the accent color differs: `--zsa-track-accent` is the trainers' blue, and the practice pages use their teal. `tests/unit/track-css.test.js` fails if the two stylesheets or scripts drift apart, so change both together. Call `load()` in `renderStrip`, `miss()` on a wrong answer or Show me, and `complete()` in `summary`.
- **Reacting to answers.** An activity wraps its `classify`: a right answer is remembered for the drawing's next stage, a miss calls `track.replay(element, "is-nudge")`. The engine's `marks(entry, stepsDone)` hook, called after every finished step, is where each drawing moves to its next stage. A stage reached without a right answer was shown with Show me: no celebration, and the item's pip is striped red.
- **Animations are decoration.** Every state is drawn as it is and the animation only plays the change, so `prefers-reduced-motion` (which `zsa-base.css` turns into no animation) loses nothing. Animations never fade text (axe would read its contrast mid-fade) and never move or resize a button (the layout tests measure them right after each tap). Nothing calls `Math.random`, so seeded rounds stay the same.
- **Helpers.** `svg(tag, attrs, cls)` and `label(attrs, text, cls)` draw with `createElementNS`, `replay(el, cls)` starts a CSS animation again, `later(fn)` runs after the engine's own changes for this answer, and `reduced()` reads the reduced motion setting.

## Making a new activity

1. Copy `templates/starter/` to a new folder named with the activity slug, such as `balancing-equations/`. Pick a three-letter code (`beq`) and replace `sta` and `starter` throughout: ids are `zsa-<code>-…`, activity classes are `zsa-<code>-…`, and `data-zsa-activity` is the slug.
2. Put the items and every string a student sees in `data.js`. Text can hold `{slots}` filled with `zsa.fill`. `{Slot}` with a capital letter fills the slot with a capital first letter.
3. In `activity.js`, write `step`, `classify` and the text hooks (below). Keep science and wording in the data file and logic in the script.
4. Add only the strip and any answer-grid sizes to `activity.css`. Shared classes are `zsa-…`. Use them rather than copying styles.
5. Write `README.md` (purpose, content table, misconception map, keyboard notes, changelog) and `TESTING.md` (what was checked). Set the version in the meta tag and on every `?v=` query string.
6. Add the activity to the landing page `index.html`, and to `tests/support/activities.js` and `tests/support/reference.js` so the browser tests cover it (see `TESTING.md` at the root).
7. Register the activity for completion codes in `shared/zsa-codes.js` (see [Completion codes](#completion-codes)) and add its link to the list on `check/index.html` and in `TEACHERS.md`.
8. Run `node tools/build-offline.js`, which writes the install manifest link and the offline script (`shared/zsa-offline.js`) into the new page's head. Nothing else is needed for offline use: the published service worker (`sw.js`) gets a bundle for every activity folder when the site is built. See [Offline use](../README.md#offline-use).

### Page skeleton

The page needs these ids, with `<prefix>` such as `zsa-beq`: `<prefix>-work` (the question area), `<prefix>-live` (the polite live region), `<prefix>-table` and `<prefix>-table-note` (the periodic table), `<prefix>-options` (the Practice options `<details>`), and an element for the strip. Load, in order: `zsa-base.css`, `zsa-activity.css`, the activity CSS, then `zsa-embed.js`, `zsa-engine.js`, `zsa-codes.js`, `data.js`, the activity script, all with `defer`. The page also needs `<meta name="zsa-version">`: the completion code records its major and minor version.

### The script

```js
var activity = zsa.create(root, {
  prefix: "zsa-beq", strip: "zsa-beq-strip", labels: {...},
  pool: data.items, key: function (item) { return item.id; },
  round: {quotas: [{test: isMetal, min: 3}, {test: isNonmetal, min: 3}], size: 10},
  table: {groups: data.groups, rows: data.table},
  marks: function (entry, stepsDone) { return {marked: [entry.item.symbol]}; },
  renderStrip: function (entry, stripEl) { /* fill it */ return {heading: h2, progress: p}; },
  steps: 2,
  step: function (entry, s) { return {question: "...", parts: [...]}; },
  classify: function (entry, s, picks) { return null; /* or {keys: [...], wrong: [...]} */ },
  message: function (entry, key, result) { return "..."; },
  hint: function (entry, s, level) { return "..."; },
  trail: function (entry, s) { return "..."; },
  explain: function (entry, s) { return "..."; },
  summary: function (entry) { return [node]; },
  stats: [["0", "Step 1 label"], ["1", "Step 2 label"]],
  reminder: function (item) { return "..."; },
  missesRound: function (missedItems, variantOf) { return [{item: ...}]; }
});
activity.start(activity.mixed(), "mixed", true); // true: quiet first load, no focus move
```

An **entry** is `{item, variant, review}`. `variant` is optional and lets one item be asked more than one way. The retired Ionic Formula Builder used it for the direction: name to formula or formula to name.

| Hook | Returns |
|---|---|
| `round` | `{quotas, size, variants}` for `zsa.buildRound`, or a function returning entries. Quotas run in order. Each shuffles the items that pass its `test` and are not chosen yet, and takes enough that at least `min` chosen items pass the test (no `test` counts every item). A quota's `variant` is fixed for the items it adds. `size` fills the rest at random. `variants: [["a", 6], ["b", 4]]` gives items without a variant one of these, until each has its count. |
| `fillerVariant(item)` | Variant for a review filler (optional). |
| `stepCount(entry)` | Number of steps, read when each item loads. Use `steps: n` when it is fixed. |
| `step(entry, s)` | `{question, parts, pair, build, hintGroups}`. Each part is `{name, values: [[value, label], ...], modifier, legend}`. `modifier` adds the class `zsa-choices--<modifier>` to size the grid. `legend` puts the part in its own fieldset. `pair: true` sets two parts side by side from 360 px. `build: {node, update(picks)}` is a live preview above the parts (picks are `null` until chosen). `hintGroups` are highlighted in the table while a hint is shown. Called when the step is shown, so shuffles happen then. |
| `classify(entry, s, picks)` | `null` when right. Otherwise `{keys, wrong, slots}`: feedback keys in display order, the names of the parts to clear, and anything `message` needs. A correct answer must be checked first. |
| `message(entry, key, result)` | Text for one key. Return nothing to use the general fallback. |
| `hint(entry, s, level)` | Hint 0 (general method) and hint 1 (specific to the item). |
| `trail(entry, s)`, `explain(entry, s)` | The answer chip and the explanation for a finished step. |
| `marks(entry, stepsDone)` | `{marked: [symbols], charges: {group: signed charge}}` for the table. Set `table.charges: true` to reserve the charge line. |
| `summary(entry)` | Nodes for the item summary card, between its heading and Next button. |
| `statKey(entry, s)`, `stats` | First-try count keys (default: the step number as a string) and `[key, label]` lines for the round summary. A line with no items in the round is left out. |
| `reminder(item)` | The item's line under Keep practicing. |
| `missesRound(items, variantOf)` | Entries for Practice my misses. `variantOf(item)` is the variant each item was last missed in. |

Text can be a string or a list of segments. A segment is a string or a token from `zsa.token(buildVisual, spoken)`, which shows `buildVisual()` (hidden from screen readers) and gives screen readers `spoken` instead. Use tokens for formulas, charges and sums.

Helpers on `zsa`: `node`, `button`, `cap`, `shuffle`, `chargeLabel` (2+, 3− with a true minus sign), `fill`, `join`, `compose`, `render`, `speak`, `token`, `buildRound`, `createQueue`, `periodicTable`.

### Labels

The engine's words have English defaults (`zsa.LABELS`). Pass every word your activity says differently in `labels`: `next`, `complete`, `singleDone`, `firstTry`, `itemLabel`, `singleLabel` and `currentMark` are usually activity-specific. The progress line is one full template, `progress` (default `"{label} {number} of {total} · Step {step} of {steps}"`), so a translation can reorder its words. Keep them in `data.js` so all student-facing text is in one file. The completion code words (`codeLabel`, `copyCode`, `codeCopied`, `codeSelected`, `codeReady`, `codeNote`) are the same in every activity and use the defaults.

## Completion codes

A full mixed round ends with a completion code that students paste into a Google Classroom assignment. There are no logins, names, storage, servers or network requests, so the code itself carries the result. Teachers read codes on the checker page, `check/` ([TEACHERS.md](../TEACHERS.md)).

### What students see

The round summary of a full mixed round, right under "Round complete", shows "Completion code", the code in a large monospace box, a Copy code button and the line "Paste this code into your Google Classroom assignment." The live region says "Round complete. Completion code ready." Screen readers get the code from a visually hidden copy with a space between characters and a pause between groups ("I C T, K 6 Q Y, ..."), so it is read one character at a time. Copy code uses the Clipboard API. If that is not available or fails, it selects the code and tries the browser's copy command, then says either "Code copied." or "The code is selected. Press Ctrl+C, or Command+C on a Mac, to copy it."

There is no code for single practice, Practice my misses or an unfinished round, for a round started with any type other than `"mixed"` (Periodic Trends Practice starts a round of one trend as `"trend"`, so it gives no code), for an activity that is not registered, or when the result does not fit the activity's registered layout (then the summary is exactly as before).

Activities with codes: the Ion Charge Trainer (`ICT`), the Ionic Formula Builder (`IFB`, retired; its codes still check), Periodic Trends Practice (`PTR`), the Lewis Structure and VSEPR Builder (`LVB` with the octet rule, `LVA` with the AP setting), the Gas Laws and KMT Lab (`GAS` for its Investigations, `GLC` for its Lab check), the Atwood Machine Lab check (`ALC`, for example `ALC-03EV-SG02-2F0H-8A9`) the Simple Pendulum Lab check (`PLC`, for example `PLC-02R2-SG02-2F0S-9CD`), the Hooke’s Law & Harmonic Motion Lab check (`HLC`, for example `HLC-0378-SG02-2F0S-AGV`) the Inclined Plane & Friction Lab check (`ILC`, registry id 11, for example `ILC-0378-SG02-2F0H-B0Q`) the Collision Carts Lab check (`CLC`, registry id 12, for example `CLC-02R2-SG02-2F0H-CRZ`) the Projectile Motion Vector Lab Lab check (`PRLC`, registry id 13, for example `PRLC-0378-SG02-2F0H-DRT`; the prefix is four letters because `PLC` is the Simple Pendulum) and the Snell’s Law & Refraction Lab check (`SLC`, registry id 14, for example `SLC-0378-SG02-2F0H-ECX`), and the Standing Waves on a String Lab check (`STLC`, registry id 15, for example `STLC-0378-SG02-2F0H-F6K`; the prefix is `STLC` because `SLC` is the Snell’s Law check). Ids 1 to 15 are used and ids 16 to 31 are reserved by the first-group lab check briefs. Chemistry lab checks in use: the Calorimetry & Enthalpy Lab check (`CALC`, registry id 20, for example `CALC-0378-SG02-2F11-MQG`; the prefix is `CALC` because `CLC` is Collision Carts), the Gravimetric Analysis Lab check (`GRLC`, registry id 21, for example `GRLC-01SP-SG02-2F0H-NWC`; the prefix is `GRLC` because `GLC` is the Gas Laws and KMT Lab check), the Metals, Nonmetals & Metalloids Lab check (`MLC`, registry id 22, for example `MLC-0378-SG02-2F0H-P11`), the Chemical Bonding Lab check (`CHLC`, registry id 23, for example `CHLC-0378-SG02-2F0H-QRT`; the prefix is `CHLC` because `CLC` is Collision Carts), the Electrochemistry Cell Builder Lab check (`ELLC`, registry id 25, for example `ELLC-0378-SG02-2F19-SKK`; the prefix is `ELLC` because `ELC` is the Equipotential lab check), the Net Ionic Reactions Lab check (`NLC`, registry id 24, for example `NLC-0378-SG02-2F0H-R8K`), the Equilibrium Sandbox Lab check (`EQLC`, registry id 26, for example `EQLC-0378-SG02-2F11-T55`; the prefix is `EQLC` because `ELC` is the Equipotential lab check), the Iodine Clock Lab check (`IOLC`, registry id 27, for example `IOLC-03EV-SG00-2K0H-VT9`), the pH & Buffer Lab check (`PBLC`, registry id 29, for example `PBLC-0378-SG02-2F0H-X95`), the Reaction Energy Lab check (`RLC`, registry id 28, for example `RLC-0378-SG02-2F0H-WQE`), the Equilibrium Constant Lab check (`EKLC`, registry id 30, for example `EKLC-0378-SG02-2F0H-Y54`; the prefix is `EKLC` because `ELC` is the Equipotential lab check), the Free Energy Lab check (`FRLC`, registry id 31, for example `FRLC-03EV-SG00-2K8H-Z11`; the prefix is `FRLC` because `FLC` is the Faraday lab check), the Beer's Law Spectrophotometer Lab check (`BLC`, registry id 32, for example `BLC-0378-SG02-2F0H-000G-1`; an extended id, so two characters longer), the Virtual Flame Test Lab check (`FLLC`, registry id 33, for example `FLLC-0378-SG02-2F0H-010S-R`; the prefix is `FLLC` because `FLC` is the Faraday lab check; an extended id, so two characters longer), the Gas Laws Sandbox Lab check (`GALC`, registry id 34, for example `GALC-03EV-SG02-2K8H-020S-Z`; the prefix is `GALC` because `GLC` is the Gas Lab and `GAS` an older code; an extended id, so two characters longer), the Kinetics and Collision Theory Sandbox Lab check (`KLC`, registry id 35, for example `KLC-0378-SG02-2K0H-030K-V`; an extended id, so two characters longer), the Limiting Reactant Visualizer Lab check (`LLC`, registry id 36, for example `LLC-01SP-SG02-2K8H-040K-K`; an extended id, so two characters longer), the Solutions Lab check (`SOLC`, registry id 37, for example `SOLC-0378-SG02-2K09-0508-V`; the prefix is `SOLC` because `SLC` is the Snell's Law check; an extended id, so two characters longer), the Virtual Titration Simulator Lab check (`TLC`, registry id 38, for example `TLC-0378-SG02-2F0H-060K-B`; an extended id, so two characters longer), the Molar Mass Trap Lab check (`MMLC`, registry id 42, for example `MMLC-0378-SG02-2K8S-0A02-R`; the prefix is `MMLC` because `MLC` is the Metals lab check; an extended id, so two characters longer), the Nuclear Stability Model Lab check (`NSLC`, registry id 43, for example `NSLC-03EV-SG02-2K89-0B0V-K`; the prefix is `NSLC` because `NLC` is the Net Ionic Reactions Lab check; an extended id, so two characters longer), the Crucible Oxide Lab check (`COLC`, registry id 44, for example `COLC-0378-SG02-2KG1-0C0V-5`; the prefix is `COLC` because `CLC` is Collision Carts; an extended id, so two characters longer). The Isotope Sorting Lab check (`ISLC`, registry id 41, for example `ISLC-0378-SG02-2F0H-090C-A`) is the first activity past id 31; its codes are two characters longer (see Ids past 31 below and `claude/lab-check-code-format-brief.md`).

### Format

```
ICT-K6QY-0C22-7S11-86
^^^ prefix (2 to 4 letters, one per activity)
    ^^^^ ^^^^ ^^^^ payload, 12 characters for this activity
                   ^^ 2 check characters
```

The characters after the prefix are Crockford base 32: `0123456789ABCDEFGHJKMNPQRSTVWXYZ`, with no I, L, O or U. Reading is forgiving: lowercase is fine, hyphens are optional, and I or L read as 1 and O reads as 0. The code is shown in groups of 4.

### Field layout

The payload is one whole number in mixed radix, written in base 32 with the most significant digit first. Fields from least significant (the last payload character) to most significant:

| Field | Range | Notes |
|---|---|---|
| Activity id | 0 to 31 | From the registry. Exactly the last payload character. 0 means an extended id (below). |
| Extended id | 0 to 1023 | Only for ids 32 to 1055: id − 32, exactly the two payload characters before the activity character. Not there for ids 1 to 31. |
| Major version | 0 to 7 | From `<meta name="zsa-version">`. |
| Minor version | 0 to 31 | Patch versions are not recorded. |
| Day | 0 to 8191 | Days since 2026-01-01, the calendar day in America/Chicago from the device clock (through 2048-06-05). |
| Show me uses | 0 to 63 | In the whole round, review items included. 63 means 63 or more. |
| Hints used | 0 to 127 | Every Hint press that showed a hint, review items included. 127 means 127 or more. |
| One total per totals group | 0 to maxItems | How many original items had those steps. |
| One first-try count per stat | 0 to its total | As on the round summary. |

The number of original items is the sum of the totals of the activity's `items` groups. A code is as long as the largest possible payload for that activity needs; for the Ion Charge Trainer and the Ionic Formula Builder (4 stats, 2 totals groups, 10 items) that is 12 characters, about 60 bits. Periodic Trends Practice (3 stats, 1 totals group, 9 items) needs 11, and the Lewis builder (7 stats, 6 totals groups, 6 items) 16, so its codes are `LVB-` plus 16 payload and 2 check characters.

### Ids past 31

The activity field holds 32 values and id 0 was never used, so 0 marks an extended id: the next field (1,024 values) holds the id minus 32. Both sizes are powers of 32, so the activity is still exactly the last payload character and the extended id exactly the two before it. Codes for ids 1 to 31 are unchanged: same fields, same length and the same check characters (checked on 11,644 random results against the old `zsa-codes.js`). A code for an id from 32 to 1055 is two characters longer; a five-question lab check code is the prefix plus 15 payload and 2 check characters. An older checker that does not know the id reads such a code as Unknown activity, never as another activity. The decision and the id assignments for the second-group labs are in `claude/lab-check-code-format-brief.md`.

### Check characters

The first check character is a sum over the prefix letters (A = 0 to Z = 25) and the payload characters, each multiplied by a weight in GF(32). The weights come from a key written in `zsa-codes.js`. Every weight is at least 2 and differs from its neighbors, so one wrong character and any swap of two different neighbors always change the sum. With the prefix check (a swap across the first hyphen gives a prefix that does not match the activity), every one-character change and every swap of two neighbors is caught; the unit tests try every such edit on 500 codes. The second check character is a hash of the key and the characters, which catches most other edits: in the tests, 11 of about 37,000 random two-character edits (about 1 in 3,400) passed. The checker also rejects fields out of range.

**Honesty note.** The key is in the published JavaScript. The check stops typos and casual editing, such as changing one character to raise a score. It does not stop a determined student who reads the source and makes a code by hand, and it is not secure in any cryptographic sense. A code also does not say who earned it: there are no names, a code can be shared, and two students with the same results on the same day get the same code. The date comes from the device clock. Treat a code as a record of practice, not proof.

### Registering an activity

Add an entry to `ACTIVITIES` in `zsa-codes.js` and load `zsa-codes.js` on the activity page:

```js
{id:7, prefix:"BEQ", slug:"balancing-equations", name:"Balancing Equations", maxItems:10,
  stats:[["0", "Count atoms"], ["1", "Pick coefficients"]],   // the keys and labels of the round summary's stats
  totals:[["0", "1"]],                                        // stat keys that always share a total
  items:[0]}                                                  // the totals groups that add up to the original items
```

- `id` is 1 to 1055 (ids 32 and up take the extended field; see the id table in `claude/lab-check-code-format-brief.md`) and `prefix` is 2 to 4 capital letters. Both must be new and are never reused, even after an activity is retired. A prefix must not be the start of another prefix (codes pasted without hyphens are found by their prefix).
- An activity whose setting should be recorded registers one entry per setting with the same `slug` and a `setting` label, which the checker shows after the name ("Lewis Structure and VSEPR Builder (AP setting)"). Found by slug, the first entry is used; the activity asks for another by its prefix. The Lewis builder runs one engine copy per setting and answers each copy's `zsa:request-codes` itself, with the module's `encode` wrapped to pass `activity: "LVA"` or `"LVB"` (see `lewis-vsepr/builder.js`). The code format does not change.
- `stats` lists the activity's `stats` keys in the same order, with the labels from its `data.js` (the unit tests compare them).
- `maxItems` is the round size. A round with more original items gets no code.
- Once codes are in use, never change an entry: the checker reads every code with the current entry. If the stats, totals or round size change, register a new id and prefix.
- Add the activity to the list on `check/index.html` and in `TEACHERS.md`, and to `tests/unit/codes.test.js` (the label check).

## House rules

- No build step, no dependencies, no network calls, storage, cookies, analytics or globals. Completion codes keep to this: the code is computed in the page and copied by the student. Each script is a strict IIFE, and data and the engine reach the activity through one-use events on its root.
- No `innerHTML`, inline scripts or inline styles. Every page uses the same Content-Security-Policy. Drawings use SVG through `createElementNS`; sizes come from SVG attributes and classes, never from style attributes.
- Charges are written number first with the Unicode minus sign (2−). No en or em dashes.
- 44 by 44 px targets, visible focus, and nothing that moves focus on first load.
- Changes to `shared/` affect every activity. Run the whole test suite and `npm run parity` before merging one, and bump each activity's version so browsers fetch the new files.

## Activity languages

`zsa-i18n.js` is opt-in. Load it before an activity's `data.js`, then ask for its API with `zsa:request-i18n` on the activity root. Configure it once with `{title:englishTitle, es:{englishText:spanishText}}`. English is the default; only `?lang=es` selects Mexican Spanish and sets `html[lang=es-MX]`.

The module translates initial static text and accessible attributes, sets the document title, adds EN / ES links to the shared header tools (or the activity header), and carries language on local activity links. It does not watch or rewrite subsequent DOM changes. Keep all English and Spanish strings in `data.js`; dynamic renderers use `api.text(text, values)` with `{placeholder}` interpolation or receive localized data. `api.localize(data)` maps exact string values recursively, leaving object keys alone. Preserve enum values used by behavior when localizing data. The Periodic Table generator emits its Spanish source from `tools/spanish.json` into `data.js`.

`api.url(href)` keeps the language on generated activity and share URLs without adding it to outside websites. Switch links preserve current URL parameters. Activities normally navigate when switching. Gas Laws installs `api.onChange(language)` to render again in place and retain its simulation state. Language is never inferred from the browser or saved in storage.

Switching normally reloads the page, so work kept only in memory is lost. An activity says when that would happen with `api.guard(fn)`: while any registered `fn()` returns true, an EN / ES link asks first, in a modal dialog in the page's language ("Switch to Spanish? The page will reload in Spanish, and your answers so far will be lost.", or the Mexican Spanish in `LEAVE`). Stay has the first focus and, like Escape, keeps the page and returns focus to the link; Switch follows the link. `guard` returns a function that removes the guard. The shared engines register their own: the question-set practice engine while a set is under way and has an answer, checked or only typed or chosen (a value, a unit, an equation or a selected choice), and its results are not showing, the trainer engine (`zsa-engine.js`) while a round has a checked answer or Show me and has not finished, and the Lab check while a question has been answered and the check is not complete, and after it is complete until its completion code has been copied (Copy code, or any copy from the code field). A guard may return `"code"` instead of `true` when only an uncopied completion code is at risk; the question then says the code will be lost (`LEAVE[lang].code`). A tool whose work is entered data rather than answers returns `"data"`, and the question says the data will be lost (`LEAVE[lang].data`); Virtual Lab Graphing does this once its table, a label or the paste box has something in it. Answers at risk from any guard take precedence. With no guard, or nothing at risk, the link reloads at once; a link with Ctrl, Command, Shift or Alt opens normally; the language already showing does nothing. Activities with `api.onChange` switch in place and never ask. Nothing is stored to carry work across the reload.

New terminology beyond Style Kit sections 4 to 6 is recorded in `SPANISH_TERMS.md`. Formulas, symbols, charges, units and decimal points stay unchanged.

## Question-set practice engine

The 24 AP Chemistry and Quantitative Skills practice sets use `zsa-practice-model.js`, `zsa-practice.js` and `zsa-practice.css`. This engine submits one answer per question and scores a set. It is separate from the step-based `zsa-engine.js`, which is unchanged.

`zsa-practice-model.js` exports `parse(raw)`, `inspect(question, raw, unit)`, `shuffle(items, random)`, `makeSet(questions, topic, random)` and `lessonLink(from, language)` in Node. In the browser it provides the same API through `zsa:request-model` on roots with `data-zsa-practice`. No browser globals are created. The optional random function makes shuffles reproducible in tests.

Numeric inspection preserves the original rules: invalid numbers and missing units are not scored; exact counts use strict equality; other values use the authored absolute tolerance plus a floating point rounding allowance proportional to the answer. The selected unit ID must match exactly. A typed suffix must also match, including the existing English and Spanish aliases. There is no conversion between units. `precisionOK` reports significant figures or decimal places separately, so a correct value with the right unit still earns its point. Trailing integer zeros without a decimal point are nonsignificant. The model never changes the bank or its choices.

`lessonLink` accepts only the exact `https://zornscience.org` origin, without credentials. Invalid inputs fall back to the AP Chemistry course. Spanish selects the `/es/` twin and English removes that prefix. Paths, queries and fragments are retained. The engine reads `from=` only for that backlink, never for a request.

`zsa-practice.js` owns set state, the topic cards and the unit dropdown, question and choice order, validation, feedback text, focus, scoring, topic results, missed-question review and Try again. It uses the existing `zsa-i18n.js` API for interface text and `?lang=es`, plus the bank's paired authored content. Existing `data.js` translation tables are preserved unchanged. It derives the first topic and mixed-set size from the bank. No unit number, topic count, question count, or scientific drawing is built into it. The start cards are the one part written ahead of time: `tools/build-practice.js` writes them into each page from its `data.js` and the engine (see Start cards below), and the engine attaches to them.

### Add Unit 4 with two runtime files

1. Create `apchem-unit4-practice/` with `index.html` and `data.js`. Use Unit 1's page as the markup template. Replace its unit-specific title, descriptions, reference, activity slug and `zsa-u1` IDs/classes with the new unit's content and `zsa-u4`. Keep the `zsa-practice` classes. No new engine script, model, stylesheet or registry entry is needed. Once `data.js` exists, run `node tools/build-practice.js` to write the start cards into the page, and run it again whenever the topics, their titles or summaries, or a generator change.
2. Set the root to `<main class="zsa zsa-u4 zsa-practice" data-zsa-activity="apchem-unit4-practice" data-zsa-practice="zsa-u4">`. The `data-zsa-practice` value is the ID prefix; the activity slug remains the data and i18n event target. Every referenced ID below starts with that prefix and a hyphen.
3. In `data.js`, provide `{topics, questions, units, copy}`. Topics are `{id, title:{en, es}}`; units are `{id, label:{en, es}}`. Every question has `id`, the full `topic` ID, `type`, paired `prompt` and `explanation`. Multiple choice adds `choices:[{text:{en, es}, why:{en, es}}]` and the original zero-based `answer` index. Numeric questions add `value`, `display`, `unit`, absolute `tolerance` and `precision:{exact:true}`, `{sf:n}` or `{decimals:n}`. The bank supplies tolerances, the engine checks them. Full topic strings such as `4.10` remain distinct from `4.1`.
4. Use a strict IIFE, export the bank through `module.exports` for tests, and return when `document` is absent. In the browser, find the new activity root, dispatch `zsa:request-i18n` and call the received API's `configure(copy)`, then answer `zsa:request-data` with `event.detail.receive(bank)`. Copy Unit 1's event plumbing and interface translation entries, then author the unit-specific `copy.title`, static text and paired questions. Do not translate enum values or unit IDs.
5. Load CSS in this order: `../shared/zsa-base.css`, `../shared/zsa-practice.css`, any optional unit diagram CSS, `../shared/zsa-header.css`. Load deferred scripts in this order: `../shared/zsa-embed.js`, `../shared/zsa-i18n.js`, `data.js`, `../shared/zsa-practice-model.js`, `../shared/zsa-practice.js`, `../shared/zsa-header.js`. Preserve the CSP and use the same version on the page, all `?v=` values, README and TESTING. Keep the original header dialogs, language controls and footer.
6. Add `README.md`, `TESTING.md` and independent question audits and browser coverage. Run the full suite and parity. If the activity should appear in the directory, add its directory entry separately from the engine.

### Page contract and diagrams

The setup IDs are `setup`, `topic` (a `<fieldset class="zsa-practice-skills">` holding its legend and cards between `<!-- zsa-practice-cards -->` markers, written by `tools/build-practice.js`; a new page can start with just a `<legend>`) and `start`. The question IDs are `play`, `position`, `score` (both inside a `zsa-sr-only` status block), `progress` (an empty `<div class="zsa-practice-track" aria-hidden="true">` for the pips), `count`, `streak`, `topic-name`, `question`, `answer`, `choices`, `options`, `numeric`, `precision`, `value`, `unit`, `error`, `feedback`, `check`, `next`. The result IDs are `results`, `results-title`, `ring`, `total`, `best`, `breakdown-title`, `breakdown`, `misses`, `retry`, `choose`, `review`. Copy the blocks from any practice page. The footer needs `back`. Keep `setup-title`, `number-help` and the original `aria-labelledby` / `aria-describedby` relationships from the template. Keep the question and results headings focusable with `tabindex="-1"`, the error's alert role, the feedback live region, labels and native form controls.

Common class suffixes are `small`, `settings`, `status`, `options`, `entry`, `error`, `feedback`, `total`, `breakdown`, `actions`, `reference`, with `zsa-practice-` before each name. The engine creates `zsa-practice-option` and `zsa-practice-review-item`. Existing unit classes and IDs are retained for compatibility. Atomic-mass grids use a class ending in `-masses`, including `zsa-practice-masses`.

Keep reference content and accessible inline SVGs in the unit's `index.html`. A drawing container can declare `data-zsa-practice-visual="curve"` and start `hidden`. The engine shows it when the current question has a truthy `curve` property, and hides it for the next question otherwise. Any question flag name works, so another diagram needs no engine change. The drawing's title, description, visible labels and caption remain unit content, translated by the existing copy table. Use a small scoped stylesheet for drawing-specific sizes, strokes and labels, as in Units 2 and 3's `diagrams.css`. Do not put science-specific geometry or styles in the shared engine. Authored question text supports only `<sub>` and `<sup>`; everything else stays text, with no HTML injection.

### Interface (engine 1.1)

The engine draws the interface in the bench labs' style (white 14 px cards with the soft lab shadow on a `#f6f8fb` page, teal `#187566` actions, the `#387ee0` focus ring), so the sets look like the rest of the site. All of it is built with `createElement` and `createElementNS`; there is no `innerHTML`, inline style or storage.

- **Start cards.** `#PREFIX-topic` holds one card per topic and a Mixed review card, first and full width. Each card is a `<label>` around a real `<input type="radio" name="PREFIX-topic">`, so Tab enters the group once, arrow keys move the choice, and screen readers hear a radio group. The input is named by the card title (an AP title keeps its CED number as a badge) and described by a line about the topic and its question count. The line is `topic.summary` (`{en, es}`) when the bank has one (AP Units 5 to 9 have one per topic, about 90 characters at most, written from the topic's questions); otherwise it is derived from the data: counts of typed and multiple-choice questions for a fixed bank, or the kinds of question its generators ask (sampled with a seeded generator, never the page's `Math.random`). The icon is chosen from the English title by a short keyword table in the engine and is decorative.
- **Start cards in the HTML.** The cards are in each page's HTML, in English, so they are there at first paint and the Start button, the reference and the About section below them never move when the scripts arrive (the engine used to build them after the page was shown: on a 390 px phone over slow 4G with a 4x slower CPU, English pages shifted by 0.12 to 0.35 and now by 0.003). `tools/build-practice.js` writes them between `<!-- zsa-practice-cards -->` markers inside the fieldset, from the page's `data.js` and the engine's `startMarkup` (the same tree of elements the engine builds, as HTML); `node tools/build-practice.js --check` fails on a page that is out of date (`tests/unit/practice-cards.test.js`). The first topic's radio is `checked` and every card radio has `autocomplete="off"`, so a reload starts on the first topic as before. A generated skill without a summary carries the kinds of question it asks in `data-zsa-kinds` (`numeric`, `units`, `formula`, `mc`), sampled by the tool exactly as the engine used to, so the page no longer makes sample questions when it starts. In English the engine only checks that each card's value, name, line and count still say what the bank says (no sample questions; the kinds come from `data-zsa-kinds`) and attaches to them, keeping a choice made before it started. In Spanish it builds them again in Spanish from the bank and the stored kinds, keeping the choice; a page without cards, or with cards that no longer match its bank, gets them built the same way (sampling only what is not stored). No space is held for the longer Spanish words, so English cards keep their own height; on a Spanish page the cards can grow a little when the Spanish is written, and the static text above them (the title and the intro) moves when `zsa-i18n.js` translates it.
- **Session header.** One pip per question in `#PREFIX-progress`, each with `data-state` `current`, `correct`, `missed` or empty (missed pips are also striped, so they differ without color). The engine trainers draw the same pips (`zsa-track.css`); keep the two in step (`tests/unit/track-css.test.js`). `#PREFIX-count` shows `3 / 8`; the spoken "Question 3 of 8" and the score stay in the visually hidden `position` and `score`. A streak of right answers in a row is kept in memory for the current set only and shown from 2.
- **Feedback.** The verdict draws a check or a cross, the correct answer is briefly highlighted, and the bank's messages follow unchanged. "Show the steps" is a `<details>` inside the feedback that numbers the sentences of the explanation (split after `.`, `?` or `!` before a capital letter, with a space kept between steps so the text reads exactly as authored). It opens by itself after a miss. Opening it sets the feedback's `aria-live` to `off`, so the whole feedback is not read again; the next question sets it back to `polite`.
- **Results.** A score ring (decorative; the sentence in `total` is unchanged), the best streak, a bar per topic in `breakdown` (each item still reads "Title: 3/4"), then Practice my misses (only when something was missed; it asks the same questions again in a new order), New numbers for a generated bank or Try again for a fixed one, and Choose a skill or Choose a topic, which returns focus to the chosen card. Each missed question is a `<details>` with the correct answer and its steps.
- **Motion.** Pips fill, the check draws, cards and the feedback glow or slide briefly, and the ring and bars grow. Nothing moves the text's contrast, and `prefers-reduced-motion: reduce` stops every animation and transition; the still page shows the same states.
- **Words.** The engine's new words are in `M.engineEs` (merged into `M.interfaceEs`). The engine uses them before a page's own table, then the page's table, then `M.interfaceEs`, so the fixed AP banks needed no data change for them. `tests/unit/practice-engine.test.js` checks that every string the engine passes to `t()` has Spanish on all 24 pages.

### Confidence rating (engine 1.2)

Every question-set page gets an optional "How sure are you?" row from the engine, with no page or data change: a `<fieldset id="PREFIX-sure" class="zsa-practice-sure">` inserted in the answer form just before `#PREFIX-error`, with a legend ("How sure are you?" and an "Optional" tag) and three real radios named `PREFIX-sure` (values `guess`, `fair`, `very`; labels Guessing, Fairly sure, Very sure). It is the first tier of the two-tier question work; a second tier (choosing a reason) will be added set by set with its own data.

- **Optional.** Check works with or without a rating, so answering, scoring and every existing test path are unchanged. Each new question starts with no rating; Check locks the fieldset and keeps the chosen pill shown.
- **In memory only.** The rating is stored with the answer in the set's `records` (`{question, correct, sure}`) and is gone when the set ends or the page closes. Nothing is stored or sent.
- **Feedback.** A wrong answer rated Very sure adds a note after the verdict (a sure wrong answer usually means a mixed-up idea, so read the steps closely); a right answer rated Guessing adds a note to read the steps so it sticks. Other combinations add nothing.
- **Results.** `#PREFIX-sure-summary` (created by the engine after `#PREFIX-breakdown`, labelled by its "How sure you were" heading) shows one bar per rating the student used with "n of total correct", then either "Wrong but very sure: n. Start your review with these." or, when every Very sure answer was right, a line saying so. It is hidden when no question was rated. In the review list, wrong Very sure questions come first with a "Very sure" badge in their summary. Practice my misses still shuffles the missed questions.
- **Words.** In `M.engineEs`, gender-neutral in Spanish (see `SPANISH_TERMS.md`).
- **Tests.** `tests/e2e/practice-ui.spec.js` covers the group, its names and order, the notes, the locking, the results and badge, the keyboard, axe, 44 px targets, no storage, and a set with no ratings.

### Generated question sets (Quantitative Skills)

The Quantitative Skills practice pages (`qs-…-practice/`) use the same engine with a bank that makes new questions for every set. Everything below is opt-in: it runs only for a bank with a `generate` function and for questions with a `check` object, so the fixed AP banks behave exactly as before.

- **Load order.** `zsa-embed.js`, `zsa-i18n.js`, `zsa-practice-model.js`, then `data.js`, `zsa-practice.js`, `zsa-header.js`. The model comes before the data because the data file builds its bank with it.
- **Data file.** A strict IIFE that exports `build(M)` in Node (`require("qs-x/data.js")(M)`) and, in the browser, asks the root for the model (`zsa:request-model`), builds the bank, configures i18n with `bank.copy` and answers `zsa:request-data`. `M.generatedBank({topics, generators, perTopic, mixedSize, lesson, copy})` returns `{topics, generators, perTopic, mixedSize, lesson, copy, generate(topic, M, random), rebuild(id)}`; `copy.es` is merged over `M.interfaceEs`, the Spanish for the engine's own words.
- **Generators.** `{key, topic, make(random) -> params, build(params) -> question}`. Params are strings, so a question's id is `key|param|…` and `rebuild(id)` makes the same question again (the browser tests rebuild what is on screen). A set cycles through a topic's generators and never repeats an id; Mixed review spreads `mixedSize` across the topics.
- **Numeric questions** carry `answer` (the exact value: a decimal string, E notation or a fraction "n/d"), `precision` (`{sf}`, `{decimals}` or `{exact:true}`), `check` (`{sf:"strict" | "advice", form:"sci" | "plain" | "any", unit:"required" | "optional"}`), `unit` (the symbol shown, or null), `accept` (every spelling of the unit, symbols and names in both languages), optional `traps` (`[{answer, note:{en, es}}]`, wrong values from known mistakes with their own feedback), `instruction` (the line under the question, or null to hide it when choosing the precision is the skill), `answerText` (the answer as shown, with sub and sup) and `display` (the answer as a student would type it, for tests). Multiple-choice questions are the same as in fixed banks, with the key first (`answer:0`; the engine shuffles).
- **Engine.** For a `check` question the unit menu is hidden (the unit is typed after the number), the line under the question is the bank's instruction, and `M.judge` replaces `M.inspect`. A decimal comma, a power of ten without its exponent, or a missing required unit gets its own message and is not scored. The back link falls back to `bank.lesson`.
- **Judging** (`M.judge`) uses exact fractions, never floating point, so ties round half up as the lessons teach (1.15 × 3.0 is 3.45 and rounds to 3.5). `M.read` accepts 0.0045, 45,000, 4.5e-3, 4.5 x 10^-3, 4.5×10^(−3), 4.5 * 10**-3, 4.5x10-3, 4.5 × 10⁻³ and 10^-6, with a unit after the number with or without a space. An answer over 200 characters or with a power of ten past 10^1000 or 10^-1000 is read as not a number, so it gets the ordinary message instead of slow or failing exact arithmetic. A value is right when it equals the correctly rounded answer, or has more digits (within one unit of their last digit) that round to it; fewer digits that are the exact answer rounded there are "rounded too far". Significant figures count by the lessons' rules: zeros at the end of a number with no decimal point do not count, and the note says to use scientific notation. Units compare by symbol with their case (mL is not ML), with cm3, cm^3 and cm³ alike and the micro sign and Greek mu alike; spelled-out names ignore case. Every note comes back in English and Spanish.
- **Typed equations** (`q.type "formula"`, opt-in per page; used by Rearranging Equations Practice). The page loads `../shared/zsa-formula.js` after `zsa-practice-model.js` and adds the block `#PREFIX-formula` with `#PREFIX-formula-hint`, `#PREFIX-equation` (a text input) and `#PREFIX-formula-help`; the engine finds the reader with a `zsa:request-formula` event and ignores formula questions on pages without it. A question carries `instruction` (the hint, bilingual, shown above the field) and `formula: {target, variables: [{name, spellings}], answer, traps: [{expr, note}]}`: `answer` is the right-hand side of the key, and each trap is a known wrong right-hand side with its feedback. The student types an equation with the target alone on one side (either side). `zsa-formula.js` reads it, evaluates both sides with exact fractions at 14 fixed sets of numbers and compares with the key, so `d = vt`, `d = tv`, `d = v × t`, `t = 1/v × d` and `v = d ÷ t` are right and `d = v/t` is not. Letters side by side multiply; the longest spelling wins (`vf` is one letter); case matters. Answers that cannot be read, name an unknown letter or do not isolate the target are not scored: the engine shows `F.messages[reason]` (English, filled from `values`; the page adds the Spanish to its `copy.es`) and keeps the question open. A wrong answer matching a trap gets that trap's note, `q/mΔT` gets a note asking for parentheses, anything else gets the general note.
- **Tests.** `tests/support/qs-reference.js` is an independent reference (decimal strings, digit rounding, long division); `tests/support/qs-checks.js` checks what every generated question shares; `tests/support/qs-activities.js` lists the pages for `tests/e2e/qs-practice.spec.js`.

## Reusable lab checks

`zsa-labcheck.js` and `zsa-labcheck.css` add an optional, in-memory question runner outside a lab's tabs. Load both as versioned local assets. Ask the activity root for `zsa:request-labcheck`, then call `api.create(root, options)`. Supply an empty `mount` element, localized `labels`, a `questions` array, a registered completion-code `activity` prefix, the activity `version`, an `open` boolean, and `setup(question)`. No engine, storage, network requests or global variables are needed. The completion-code event supports multiple consumers on one activity root so the lab check and an existing engine can coexist.

Each question is data: `{id, title, question, choices, feedback, explanation}`. `id` is its registered stat key. Each choice is `[value, label, feedbackKey]`, with exactly one `null` feedback key for the correct choice. Wrong keys resolve through `feedback`. Values must be unique within a question. The runner uses shuffled display indexes in the DOM. Supply any lab-specific starting state or view in additional fields for the setup callback. Setup restores the starting state; it must leave the question's requested experiment to the student. Numeric text should be resolved through the lab's physics model and formatters before calling `create`. See `gas-lab/labcheck.js` for the adapter and `gas-lab/data.js` for the complete pilot data.

`labels` supplies `title`, `progress` (`{current}`, `{total}`), `setupButton`, `setupDone`, `check`, `show`, `previous`, `next`, `restart`, `restarted`, `correctChoice`, `correct` (`{explanation}`), `retry` (`{feedback}`), `shown` (`{explanation}`), `score` (`{score}`, `{total}`), `completion`, and `codeNote`, and optionally `copyCode`, `codeCopied` and `codeSelected` (without them the runner uses the trainer engine's words, in Mexican Spanish on a Spanish page). Every label and question sentence is a complete localized template. Another lab can reuse the runner by supplying this data and its setup callback, with a new completion-code registry entry. Gas-specific computations stay in the adapter.

Only the current question is rendered, after the native details section opens. Previous and Next do not require an answer. Choice order is shuffled on each visit or reopening. A wrong answer keeps the question active, with its own feedback. After two misses, Show me marks the correct choice and completes it as missed. Only a correct first submission earns a point. Answers, attempts and Show me uses survive navigation and closing the section. Start over clears them all. Once every question is complete, a stable completion code records each question's first-try result and the Show me count. The code sits in a read-only field that selects itself on focus, followed by a Copy code button that works like the trainers': the Clipboard API first, then the code selected in its field (and the browser's own copy command), with "Code copied." or how to copy it by hand under the button and in the live region. Each question gets one total in its registry entry; those totals add up to the item count.

## The font

`fonts/InterVariable.woff2` is Inter 4 (variable: weight 100 to 900, optical size 14 to 32) with every character kept and the alternate letter shapes the site never turns on removed: 86 KB instead of 102 KB. It was made from the original InterVariable.woff2 with fontTools (`pip install fonttools brotli`):

```
pyftsubset InterVariable.woff2 --unicodes='*' --flavor=woff2 --notdef-outline --name-IDs='*' --name-languages='*' \
  --layout-features='calt,locl,kern,tnum,pnum,cv05,cv08,case,frac,numr,dnom,sups,subs,sinf,ordn,zero' --output-file=InterVariable.woff2
```

The kept features are the ones browsers apply by default (`calt`, `locl`, `kern`), the ones the stylesheets ask for (`tnum` through `font-variant-numeric`, `cv05` and `cv08` in the periodic table, Lewis structures and periodic trends), and the numeric forms. If a stylesheet starts using another OpenType feature (for example `ss01` or `cv11`), subset again from the original Inter release with that feature added. Screenshots of every page in English and Spanish at 1366 and 390 px were identical before and after the subset.
