# Verification

Version: 1.2.1

- `tests/unit/nuclear-stability.test.js`: the stable set equals an independent list of the 45 stable nuclides of Z = 1 to 20; carbon-14, tritium, nitrogen-13, beryllium-8, potassium-40 and calcium-48 get the right status and reason; element names; every challenge target has the status its explanation claims.
- `tests/unit/nuclear-stability-labcheck.test.js`: every Lab check choice as the brief and the live lab give it, in English and Spanish; the right answers against the stable list and the decays worked in the test (not the model's own classify); every setup and wrong move inside the lab's range; one right choice, four different values and labels, feedback for each wrong choice and no unfilled slot in both languages; no question uses or names a challenge's nucleus; Spanish for every Lab check string with the same slots and the shared labels word for word; the NSLC entry (id 43, 15 payload characters) and all 32 first-try patterns with every Show me count through the checker, and the README example code; NSLC is a new prefix; the `zsa-ns:request-lab` hook (model, the screen's own formats, a setup that only sets the counts); the scripts, the stylesheet and the one new mount `#zsa-nslc-check`.
- `tests/e2e/nuclear-stability.spec.js`: buttons and typed counts, limits, element changes and announcements, the nuclide symbol label, the six challenges with wrong checks, a hint and Show me, the summary and restart, Spanish messages and the Spanish lesson link, the share link, `from=` and embed mode, no sideways scroll from 320 to 1920 px in both languages, axe with zero violations.
- `tests/e2e/nuclear-stability.spec.js` also covers dragging a ball into the nucleus, a tap, dragging a particle out, and the Explore / Challenges switch.
- `tests/e2e/nuclear-stability-labcheck.spec.js`: the whole Lab check answered with the lab's own + and − buttons in English and Spanish, reading the name, the label and Neutrons per proton after each step, with a wrong try and a Show me, and a valid NSLC code with the right per-question results; every wrong move gives the label in its choice; each wrong choice's feedback, Start over and the code in the teacher checker; Set up the lab leaves the challenges and their progress alone; without `?check=1` the Lab check is closed and the lab and its challenges work as before (both languages); layout, 44 px targets and axe at 360 and 1366 px in both languages. Every test fails on console errors or warnings, page errors, CSP violations and Lab check text without Spanish.
- `tests/e2e/labs-a11y.spec.js` covers it automatically (axe at two sizes in both languages, Tab order and focus, the Instructions dialog).
- Checked by eye in Chromium at 1280 px and 390 px in English and Spanish.

## Results for 1.1.0 (November 30, 2026)

```
npm run test:unit                                  1011 passed, 0 failed (9 in nuclear-stability-labcheck.test.js)
nuclear-stability-labcheck.spec.js,
  nuclear-stability.spec.js, labs-a11y.spec.js
  and i18n.spec.js                                  344 passed, 0 failed
node tools/build-about.js --check                   up to date
node tools/build-seo.js --check                     up to date
```
