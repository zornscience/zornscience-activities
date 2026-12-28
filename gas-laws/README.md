# Gas Laws Sandbox
Version: 1.2.3

The temperature and volume captions use system colors and repaint on palette changes even when paused. The graph uses the same palette.

Version 1.2.2 sends the ZornScience links in the header and the footer to the Spanish home page (zornscience.org/es/) when the lab is in Spanish. The lab itself is unchanged.

Version 1.2.1 stops the particle animation loop when it has nothing to do. Before, it redrew the chamber and every particle 60 times a second even while paused. Now the loop runs only while the particles move and the chamber is in view: when paused, the still picture is drawn when something changes (a control, the language, a resize), and when the chamber is scrolled fully out of view nothing is drawn until it is back. The canvas and its context are looked up once, and expired wall flashes are removed in place. Measured at a 4x CPU slowdown, paused or off screen main thread work drops from about 145 ms per second to almost none. The model, readouts, graph, Lab check and completion code are unchanged.

Version 1.2.0 adds a Lab check: five multiple-choice questions answered while using the lab, with feedback on each wrong choice, retries, Show me after two wrong tries, and a completion code (prefix `GALC`, registry id 34 in `shared/zsa-codes.js`, an extended id). Only the Lab check issues a completion code. `?check=1` opens it; without it the Lab check is a closed section below the graph and the lab works as before. Set up the lab chooses the question's law and puts the gas in its starting state (through the `zsa-gs:request-lab` event in `activity.js`, which also hands over the model and the readout format), and undoes any typed values. The student then types the question's value in a number box, presses Enter and reads the readouts. The PV = nRT model moved from `activity.js` to `model.js`, so the lab and `labcheck.js` use one copy; `labcheck.js` fills every number in the questions from it, so no answer is written in the code. Nothing random touches a readout (only the decorative particles use Math.random). The questions are in `data.js` (`check`), in English and Mexican Spanish, and the EN / ES toggle rebuilds the Lab check in the new language (its answers start over). The printed Lab check sheet and key are `claude/chem-gas-laws-lab-check.pdf` and `claude/chem-gas-laws-lab-check-key.pdf`. The rest of the lab and its science are unchanged.

Version 1.1.2 adds search engine tags to the page head: a canonical link to the clean activity address, English and Spanish hreflang links (Spanish is ?lang=es), and a English and Mexican Spanish meta description from `tools/seo-pages.js`. Run `node tools/build-seo.js` after changing them.

Version 1.1.1 adds an "About this activity" section above the footer: a short intro and links to the related zornscience.org lessons, in English and Mexican Spanish, from `shared/zsa-about.js`. It is hidden when the activity is embedded in a lesson.

Four ideal gas law modes share the same full-precision PV = nRT model, coupled control limits, particle illustration and live graph. English and Mexican Spanish copy is in `data.js`. `?lang=es` selects Spanish; the shared EN / ES header toggle changes language without resetting the law, values or paused state.

## Change in 1.1.0: separate files

Version 1.0.0 was a single self-contained `index.html` with its CSS and JavaScript embedded and authorized by CSP hashes. Nick approved splitting it into separate files: `activity.css`, `activity.js` and `data.js` are now local versioned files, so this activity can load the shared `shared/zsa-i18n.js` and use the standard self-only CSP like the other activities. The static tests check it with the same rules as every other page. No runtime dependencies or outside requests. Chemical notation, units, decimal points, controls and model calculations are unchanged.

ZornScience. CC BY-NC-SA 4.0.
