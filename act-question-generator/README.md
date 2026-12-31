# ACT Question Generator

Version: 1.2.9

Version 1.2.9 fixes wording in 145 questions. No correct answer or choice order changed.

- Pronoun clarity (10): the sentence to revise is now unclear. It was the correct answer, word for word.
- Restrictive clauses (4): the items are things that can be damaged, set aside and repaired, such as desk lamps, not storm drains or interviews.
- Geometric series (10): every choice is written as money, such as $937.50. One lone "937.5" stood out as the answer.
- Film drying (20): the study measures water removed, not dry film mass, which more drying cannot raise.
- Five studies of built items, such as a sound barrier (100): they no longer mention equal starting samples, and the question about them asks why all other conditions were kept the same.
- Trigonometry (1): an explanation no longer says "3/5 = 3/5."

Version 1.2.8: The small label above the study tip is larger on phones. No questions changed.

Version 1.2.7 writes whole-number Math choices without ".0" (for example 15, not 15.0) in the unit conversion, mixture and geometric series questions. The extra ".0" on some choices could give away the answer. No question, correct answer or choice order changed.

Version 1.2.6 makes the retry after a timed-out question file work in Chrome. Since 1.2.5 a file that has not arrived in 20 seconds counts as failed and the subject can be chosen again, but the retry asked for the same address, and Chromium held it behind the stalled request, so the page stayed on "Loading Math questions…". A retry now has its own address (`&try=2`, `&try=3`, ...).

Version 1.2.5 gives a subject bank request a 20 second deadline. A bank that never answers now ends with the "could not load" message, and choosing the subject again asks again; a late answer from the abandoned request is ignored.

Version 1.2.4 loads one subject's questions at a time. The bank was one 913 KB file (55 KB compressed) with all three subjects, loaded before the page could be used. `tools/build-bank.py` now writes `bank-english.js`, `bank-math.js` and `bank-science.js` without indentation (123 to 360 KB each, 16 to 19 KB compressed), and the page loads a subject's file the first time that subject is chosen. If it cannot load, the page says so and the subject can be chosen again. The questions, choices, answers and order are exactly the same. For Node, `tools/bank.js` joins the three files.

Version 1.2.3 reshuffles the answer choices so the correct letter no longer repeats across subjects. `tools/build-bank.py` seeded each shuffle with the question's position alone, so question N had the same correct letter in English, Math and Science. The seed now names the subject. No question, choice or correct answer changed, only the order of the choices. The script also writes `bank.js` as UTF-8 on every system and runs with `python -I`.

Version 1.2.2 adds search engine tags to the page head: a canonical link to the clean activity address, and a meta description from `tools/seo-pages.js`. Run `node tools/build-seo.js` after changing them.

Version 1.2.1 adds an "About this activity" section above the footer: a short intro and links to the related zornscience.org lessons, in English and Mexican Spanish, from `shared/zsa-about.js`. It is hidden when the activity is embedded in a lesson.

A standalone, untimed practice tool for ZornScience. Choose English, Math, or Science; answer one random multiple-choice question at a time; check a choice or reveal the answer without attempting it. Every answer includes an explanation.

The header uses the ZornScience logo and shared navy/blue palette. **Instructions** opens a keyboard-accessible dialog. **Share** offers a canonical public link, Copy link, Email, and device sharing when supported; it never shares answers or session state.

## Independence

This activity has its own bank, shuffle logic, interface, and styles. It does not load, change, or share state with `act/`, its testing engine, scoring, practice codes, WordPress history plugin, or question banks. It uses the shared base stylesheet, font, ZornScience logo, and optional iframe resize helper. There are no API calls, accounts, scores, timers, or runtime dependencies.

Each subject has a separate shuffled queue of 400 questions. Switching subjects preserves each queue during the page session. Each queue reshuffles after all 400 questions are drawn; the first question in a new pass cannot repeat the last question of the previous pass. Reloading starts a new session.

## Question bank

`bank-english.js`, `bank-math.js` and `bank-science.js` contain 1,200 original ACT-style practice items, not licensed or official ACT items. Each item has four choices, a zero-based answer index, a skill, and an explanation. English uses short editing and rhetorical tasks. Math covers 40 skill families. Science uses 10 original trend studies, 10 competing-model studies, and 10 new factorial studies with questions about isolated effects, interaction, controls, and uncertainty. No external passage or figure is needed.

The original 200 questions in each subject are preserved. The October expansion adds 100 standard and 100 harder questions per subject. Harder questions carry an internal difficulty tag and display “Challenge” beside the skill. Difficulty is an editorial judgment, not a calibrated ACT score level. Structured variants of skill families and questions sharing original passages or datasets are included; these are not 400 unrelated full passages per subject.

The added scenarios, datasets, wording, and explanations were authored for ZornScience without importing published question banks. Automated checks reject duplicate context/prompt pairs and duplicate answer choices within this bank. Global exclusivity cannot be established: common mathematical structures and grammar rules may resemble material published independently elsewhere. These questions are publicly accessible once deployed, so third-party copying cannot be prevented by this generator.

Rebuild with Python 3, from any directory:

```
python /absolute/path/to/act-question-generator/tools/build-bank.py
```

The authoring script checks counts, distinct choices, and distinct context/prompt pairs and deterministically distributes correct answers among the choice positions. The browser loads the materialized bank, one subject's file the first time that subject is chosen; it does not generate answers or require an AI service.

## Hosting and WordPress embedding

Deploy the folder alongside `shared/` and `favicon.png` using the repository's existing GitHub Pages process. Its intended URL after deployment is:

`https://activities.zornscience.org/act-question-generator/`

In a WordPress Custom HTML block, use:

```html
<iframe
  src="https://activities.zornscience.org/act-question-generator/?embed=1"
  title="ACT Question Generator: English, Math, and Science"
  width="100%"
  height="1200"
  style="border:0; display:block;"
  loading="lazy">
</iframe>
```

`?embed=1` hides the logo link, Share controls, and footer while leaving the activity title and Instructions button available. The existing shared embed helper sends `zsa:resize` messages to `https://zornscience.org`; a parent resize listener may use them. Without a listener, the fixed-height iframe remains scrollable. WordPress must permit iframe markup for the editor adding it.

## Verification

```
node --test tests/unit/act-question-generator.test.js
npx playwright test tests/e2e/act-question-generator.spec.js
```

The activity supports keyboard controls, native radio groups, visible focus, live feedback, narrow screens, and local-only execution. Content Security Policy prevents external connections.
