# Polyatomic Ion Trainer

Version: 2.3.1

Version 2.3.1 gives the small label the flashcard's navy text on both faces. It stays visible in landscape. Disabled rating buttons keep their gray background and use darker text. The quiz and the card sequence are unchanged.

Version 2.3.0 gives play and results a dark arena look for teens: glowing progress bar, a flame chip when the quiz streak reaches 2, a pop or shake on each answer (off with reduced motion) and a star rank on the results (Ion Master 90% and up, Fully Charged 70%, Charging Up 40%, First Try). Questions, scoring and Spanish terms are unchanged.

Version 2.2.3 corrects the search description and the landing page card: practice is untimed by default, with an optional 20-second-per-question challenge (there is no five-minute race).

Version 2.2.2 adds search engine tags to the page head: a canonical link to the clean activity address, English and Spanish hreflang links (Spanish is ?lang=es), and a English and Mexican Spanish meta description from `tools/seo-pages.js`. Run `node tools/build-seo.js` after changing them.

Version 2.2.1 adds an "About this activity" section above the footer: a short intro and links to the related zornscience.org lessons, in English and Mexican Spanish, from `shared/zsa-about.js`. It is hidden when the activity is embedded in a lesson.

Flashcards and individual four-choice quiz practice for the exact 17 shaded ions on the Common Polyatomic Ions classroom chart. Excludes all seven unshaded ions from cards, questions, answer choices, and reference. Includes alternate names and acetate notation. No introduction band; uses the shared ZornScience logo, Inter font, and navy/blue styles.

Options start collapsed and expand by tap or keyboard. On phones, settings stack vertically with 48px controls.

Choose both directions, formula + charge → name, or name → complete formula + charge. Study all ions, either negative charge group, ammonium/phosphate, or the chlorine family.

Flashcards require recall before flipping, then self-rating. Practice-again cards return after up to three intervening cards. A session ends when all queued cards are marked recalled. End session shows progress at any time. Ratings include repeated cards.

Quiz covers each selected ion once, gives feedback after each response, prevents duplicate scoring, and ends with accuracy, points and best streak. Untimed is default. Optional 20-second questions use a wall-clock deadline; timed-out questions count as incorrect and feedback remains until Next. Correct answers earn 100 points independent of speed. Review missed ions starts a new session using just the missed set. Quiz choices draw from the 17 shaded ions so even two-ion sets have four distinct answers.

Reference lists all 17 shaded ions with aliases and highlights useful family patterns. Students are encouraged to retrieve before revealing and revisit on another day. State stays in the tab; no accounts or stored student data. This is individual practice, without multiplayer rooms or leaderboards.

Keyboard: Tab/Enter/Space operate flashcards and controls; keys 1-4 select quiz answers. Corrections use text and symbols as well as color. Responsive phone layout preserves 44px targets. Share uses the canonical public activity URL, retaining only ?lang=es when selected. It excludes preview addresses, all other parameters, and fragments.

Flashcards show a Question/Answer badge, an explicit Show answer control, and the original prompt above the revealed answer. Recall controls stay visible and become available after revealing: Still learning repeats the card; I knew it advances. The progress bar counts recalled ions out of the selected set.

## Mexican Spanish

Use `?lang=es` or the shared EN / ES header links. English is the fallback. All student text, feedback and accessible labels use the activity's `data.js`; the Periodic Table generator keeps its source translations in `tools/spanish.json`. Scientific symbols, formulas, numeric values and decimal points stay unchanged. See `../SPANISH_TERMS.md` for choices beyond the supplied glossary.
