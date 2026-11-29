# Verification

Version: 1.0.0

- `tests/unit/nuclear-stability.test.js`: the stable set equals an independent list of the 45 stable nuclides of Z = 1 to 20; carbon-14, tritium, nitrogen-13, beryllium-8, potassium-40 and calcium-48 get the right status and reason; element names; every challenge target has the status its explanation claims.
- `tests/e2e/nuclear-stability.spec.js`: buttons and typed counts, limits, element changes and announcements, the nuclide symbol label, the six challenges with wrong checks, a hint and Show me, the summary and restart, Spanish messages and the Spanish lesson link, the share link, `from=` and embed mode, no sideways scroll from 320 to 1920 px in both languages, axe with zero violations.
- `tests/e2e/labs-a11y.spec.js` covers it automatically (axe at two sizes in both languages, Tab order and focus, the Instructions dialog).
- Checked by eye in Chromium at 1280 px and 390 px in English and Spanish.
