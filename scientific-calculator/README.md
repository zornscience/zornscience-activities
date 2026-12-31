# Scientific Calculator Practice

Version: 1.2.13

On phones the normal keypad has 44 px targets, including 2nd and the direction pad. Calculator-only mode also reserves room for 2nd.

Version 1.2.13 fixes four results that were not what the real calculator gives. The 10ˣ key and the variable E no longer join the number typed before them: 5, 10ˣ, 2 is 5×10^(2) = 500 (it read 510^(2) = 260100), and 3, E, + 2 with 5 stored in E is 17 (it read 3E+2 = 300). The (−) key after a result starts a new entry, so (−) 4 is −4; only the − key continues from Ans. STO after a result stores the number shown instead of working the entry out again. FIX rounds a 5 up in the decimal number, so 1.005 to 2 places is 1.01 and 4.39865 to 4 places is 4.3987. Checked against the guide for the TI-30X IIS, whose keys this page follows.

Version 1.2.11 fixes four results. A sum that overflows (10^400+1) shows DOMAIN / OVERFLOW instead of 0. sin, cos and tan count an angle as exact (sin 180° = 0, tan 90° undefined) only to within floating-point rounding, so tan(89.9999999999°) is a large number instead of DOMAIN and sin(180.0000000001°) is a tiny number instead of 0. ►DMS rounds the seconds before splitting, so 12.99999999999 reads 13°0′0″ instead of 12°59′60″. ENG display works from the E form, so 5E-324 reads 4.940656458e-324 instead of Infinitye-324. The header ZornScience link goes to the Spanish home in Spanish.

Version 1.2.10 makes the keyboard shortcuts work only while the calculator has focus, so outside it the arrow keys scroll the page and typing changes nothing (WCAG 2.1.4). A click or tap anywhere on the calculator, Tab to one of its keys, or fullscreen gives it focus; a press on a key still leaves Enter as the calculator's ENTER. Starting a guided exercise no longer animates the scroll when the device asks for reduced motion.

Version 1.2.9 shows the empty History message ("Your work will appear here. Try your first calculation.") as page text instead of style sheet content, so Spanish pages show it in Spanish ("Tu trabajo aparecerá aquí. Haz tu primer cálculo."). It still hides once there is an entry and comes back after Clear history.

Version 1.2.8 fixes the random integer dialog (PRB, randint): an empty Minimum or Maximum was read as 0, so Generate with both fields empty closed the dialog and inserted 0. Both fields must now hold whole numbers, and the dialog stays open with its message until they do. 0 to 0 still gives 0.

Version 1.2.7 makes the square and reciprocal keys postfix, so 3, x², ! reads as (3²)! = 362,880, and stops nCr and nPr as soon as the result overflows, so a huge request such as 1E10 nCr 5E9 shows an overflow at once instead of freezing the page. Both inputs must now be safe integers.

Version 1.2.6 fixes a statistics entry problem: a line holding only spaces between data lines, or a missing cell such as "3," in two-variable data, was read as 0, so 4, a blank line and 6 gave a mean of 3.33. Blank lines are now skipped, and every cell must be a number (a missing one is refused with the same message as other bad values), in both statistics modes.

Version 1.2.5 fixed two problems. Small results are kept: the engine used to round every result under 1e-14 to 0, so 1E-15, 6.626E-34 or 1.602E-19 became 0 in the answer, Ans and history, and the fraction display could show a small value as 0. Only floating-point leftovers are 0 now: a sum or difference that cancels to within rounding of its terms (0.1+0.2-0.3), and sin, cos and tan at the angles where they are exactly 0 (sin 180°, cos 90°). And Enter on a key reached with Tab presses that key, as on any button (Space already did); it used to evaluate the expression instead. A mouse or touch press no longer leaves focus on a key, so Enter on the keyboard after clicking keys still evaluates.

Version 1.2.4 adds search engine tags to the page head: a canonical link to the clean activity address, English and Spanish hreflang links (Spanish is ?lang=es), and a English and Mexican Spanish meta description from `tools/seo-pages.js`. Run `node tools/build-seo.js` after changing them.

Version 1.2.3 adds an "About this activity" section above the footer: a short intro and links to the related zornscience.org lessons, in English and Mexican Spanish, from `shared/zsa-about.js`. It is hidden when the activity is embedded in a lesson.
Independent browser-local scientific calculator practice tool. Files are served directly from this folder by GitHub Pages. No accounts, analytics, server calculations, or external runtime dependencies.

Includes reference keypad placement, arithmetic with precedence and implicit multiplication, mixed fractions, powers and roots, logs, inverse and hyperbolic trigonometry, angle units and DMS, probability, 5 memory variables, scientific and engineering notation, fixed decimals, statistics and linear regression, coordinate conversion, history, keyboard input and six guided lessons.

This is an independently implemented practice aid, not a hardware or firmware emulator. Numeric rounding and advanced menu workflows differ from the physical calculator. The data and coordinate dialogs are adapted for web entry. No manufacturer marks or assets are included. Original visual design.

## Branding and fullscreen

Uses the shared ZornScience font, logo, navy headings, activity header, white panels, teal actions and footer. Fullscreen hides the surrounding practice interface and sizes all keys to the current viewport, including safe areas and landscape screens. Native fullscreen is requested from a user click; browsers without support receive the same calculator-only layout with their browser controls retained. Exit fullscreen, Escape or the browser fullscreen control restores practice without clearing the calculation. No orientation lock is required.

## Mexican Spanish

Use `?lang=es` or the shared EN / ES header links. English is the default and the fallback. `data.js` holds every student-facing string with its Mexican Spanish for `../shared/zsa-i18n.js`: the header, the practice panel, all six guided exercises and their step prompts and feedback, the history, the dialogs (instructions, data entry, coordinates, random integer and sharing) and their error messages, the menu prompts on the calculator display, and the spoken names of the arrow keys. Every sentence is one full template with placeholders, so Spanish keeps its own word order. Key labels stay as printed on a real scientific calculator (2nd, DRG, LOG, LN, SIN, COS, TAN, ENTER, DATA, STATVAR and so on), and so do menu items such as DEG, RAD, nPr, nCr and the statistics names, and the error words on the display (SYNTAX, DOMAIN, DIVIDE BY 0, DOMAIN / OVERFLOW, NO DATA, INSUFFICIENT DATA, ENTER OP + VALUE). Numbers, symbols and decimal points are unchanged, and the keypad, the keyboard and the dialogs accept exactly the same input in both languages. The share link carries `?lang=es` in Spanish. The language links reload the page, so the calculation and history start over. See `../SPANISH_TERMS.md` for choices beyond the supplied glossary.

## Changelog

- 1.2.0: Mexican Spanish with `?lang=es` and the shared EN / ES header links. English text is unchanged.
- 1.2.1: The error words on the calculator display stay in English in Spanish too, as a real calculator shows them.
- 1.2.2: The Spanish ready line under the calculator reads Cuando quieras.
