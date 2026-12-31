# Photo Measurer: testing

Version: 1.0.0

Run from the repository root: `node --test tests/unit/photo-measurer.test.js` and `npx playwright test tests/e2e/photo-measurer.spec.js`.

## Unit tests (tests/unit/photo-measurer.test.js)

- Rf: known strips at any angle, spots beside the center line, and photos taken at a slant. The marker ink picture, tilted 16°, gives back the four Rf values it was drawn with.
- Color: the sample pictures give back their known concentrations. An independent model camera checks the accuracy that the page claims, shows why the paper squares are needed, and shows that too-dark and curved data get no answer.
- Photo checks: glare, a shadow, an edge, dark paper, a too-dark solution, an unknown outside the known solutions.
- Photo sizes from a thumbnail to 200 megapixels, zoom limits, typed numbers (including a decimal comma), number formats, and a table that is safe to open in a spreadsheet.
- Every English string has Mexican Spanish with the same placeholders. Versions, dashes, page rules and wiring.

## Browser tests (tests/e2e/photo-measurer.spec.js)

Every test fails on a console error or warning, a page error or a CSP violation.

- Rf mode: the example strip, a new strip by taps, drag, undo, remove, the ruler, the answers.
- Color mode: every container tapped, the estimate, the photo check, the answers, a typed concentration.
- The same work with only the keyboard, with focus kept while marks move.
- The student's own photo: a PNG, a large JPEG, a JPEG turned by its EXIF tag, a file that is not a photo.
- Copy data, Download CSV and Download marked photo.
- Phone, Chromebook and laptop sizes with no sideways scrolling and no controls under 44 px, in both languages.
- Spanish, embed mode and the back link.

The tool is also in the shared accessibility (axe, English and Spanish), about, header, offline and language tests.

## By hand

- On a phone: open a photo from the camera, tap, drag a mark with a finger, pinch to zoom, and scroll the page past the photo.
- With a screen reader: place a strip from the keyboard and listen to the Rf value.
- With real solutions: photograph a blank, five known solutions and one more that you treat as the unknown, and compare the estimate with its true concentration.
