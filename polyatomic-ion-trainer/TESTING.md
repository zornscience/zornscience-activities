# Validation

Version: 2.3.1

## Flashcard contrast

Run `npx playwright test tests/e2e/polyatomic-card-contrast.spec.js` in Chromium. The test uses a fixed shuffle in both languages for each direction and mixed practice. It checks the question, answer, return flip, next card, repeat and review. It checks visibility and calculates contrast from the rendered foreground and background for the label, badge, prompt, answer, subscripts, superscripts, flip hint and rating controls. The minimum is 4.5:1, including disabled rating captions. The test finishes transitions before measuring colors and makes no assumptions about text dimensions.

- Unit checks: 17 shaded-ion chart, charge-group counts, hydrogen carbonate, aliases, four unique choices, both question directions, complete finite quiz coverage, duplicate-answer lock, missed-ion tracking.
- Browser checks: flashcard flip, practice-again queue, completion, missed review, quiz selection and keyboard answers, timeout feedback, mobile overflow, runtime errors.
- Share checks: default, English, Spanish, and unsupported language parameters, using the shared `i18n.url`. Only Spanish retains ?lang=es. Input, email, social links, clipboard, and device sharing exclude all other parameters and fragments.

## Spanish verification

`tests/unit/i18n.test.js` and `tests/e2e/i18n.spec.js` cover the shared module and Spanish interface, including dynamic views, accessible text and generated share links. The Ion Charge Trainer test completes a full round with hints, wrong answers and a completion code. The language toggle intentionally adds header controls.
