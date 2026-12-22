# Test Policy Checker

Version: 1.0.6

A map of the United States. A student chooses a state (on the map, in the State list, or with the small-state buttons) and sees every public four-year university in it that admits first-year students, with its ACT and SAT policy for students starting college in fall 2027. Search finds a school by name in every state, and the Policy filter shows one kind of policy and writes the number of matching schools on each state. The page always shows: "Policies change every admissions cycle. Confirm on the college's page before you apply."

Each school shows:

1. Its policy: Test required, Test optional, Test free (scores not considered), Test flexible (a score is one way to qualify; a GPA or class rank also qualifies), Varies (depends on GPA, program or applicant type), Not confirmed, or No first-year admission.
2. The tests it accepts (ACT or SAT; ACT, SAT or CLT; and so on). A note appears when the page names only the ACT or prefers one test.
3. One short exception line, if there is one.
4. Whether the page names fall 2027, an earlier year, or no year.
5. A link to the college's own admissions page that was checked, and the date checked.

Linked from the zornscience.org After High School section: the Four-Year Colleges page and the Tools section of the hub (English and Spanish).

## Data: one Google Sheet

The only data source is the Google Sheet "ZornScience Test Policies" in the ZornScience Drive folder (tab "Policies"; the tab "How to update" explains every column and allowed value). The map never holds school data of its own.

To update (the yearly recheck each September):

1. Edit the Sheet.
2. File > Download > Comma-separated values, saved over `test-policy-checker/policies.csv`.
3. `node test-policy-checker/tools/build-data.js` writes `data.js`. It stops with a message naming the row on any problem (unknown value, missing Spanish exception, an exception over 120 characters, an en or em dash, a URL that is not https).
4. `npm test`, then open a pull request.

Columns: State, School, Campus type, Policy category, Tests accepted, Exceptions, Source URL, Date checked, Status, Notes, Cycle, Exceptions (Spanish), ACT or SAT only. Cycle is one of Fall 2027, Email 2027 (confirmed by email, the linked page does not state it), Fall 2026, Earlier term or Not stated. Notes are for the recheck and are not shown to students.

Research rules used for the 2026-11-23 data: each school's own official admissions page was the source (state system pages only as a cross-check; never rankings or aggregators). "verified" means the page was loaded and states the policy. Two schools (Missouri Southern State and Fairmont State) are verified from two independent tools quoting the same official page when the page would not load here; their Notes say so. Everything else that could not be confirmed is "Not confirmed", with what was found in Notes.

## Map

`map.js` is generated once by `tools/build-map.mjs` from us-atlas 3.0.1 (US Census Bureau cartographic boundaries, public domain; ISC license packaging), projected to Albers USA with Alaska and Hawaii inset. The build writes each outline as relative steps, leaving out repeated points and one-point islands (they draw nothing), and adds the box around Hawaii's islands that takes a click, so the page never has to measure a shape. Nine states too small to tap (CT, DC, DE, MA, MD, NH, NJ, RI, VT) also have buttons under the map. The map is one Tab stop: the arrow keys move to the nearest state in that direction, Home and End to the first and last, and Enter or Space chooses. Focus is a thick orange outline.

## Accessibility

- Every policy has a text label and its own mark shape; the colors are the Okabe-Ito colorblind-safe set. The map shading for a chosen policy is one blue scale with the count written on each state.
- Every control is a native select, search box or button, with a visible label. Touch targets are at least 44 px.
- The results heading and a polite live region say what was chosen. Links to college pages open in a new tab and say so to screen readers.

## Mexican Spanish

`?lang=es` or the EN / ES header links. `copy.js` holds every interface string with its Spanish; the data holds the Spanish exception for every school and the Spanish state names (Fundéu and RAE forms, Style Kit section 6). School names stay in English, and links to college pages say "(en inglés)".

## Privacy

No accounts, storage, analytics or network requests. The view is kept only in the address (`?state=`, `?policy=`, `?q=`).

## Changelog

- 1.0.0: First version, data checked November 23, 2026 (541 schools: 523 verified, 18 not confirmed).
- 1.0.1: Faster search and map, with the same schools, words and look. Typing in the search box updates the list once the keys pause, not on every key, and the address only when typing stops. Each school's card is built once and reused, cards far below the screen are not drawn until they come near it, and the map is redrawn only when the state or policy changes. `map.js` is a quarter smaller (58 KB instead of 76 KB, and 18 KB compressed instead of 28 KB). Typing "university" on a slow phone (CPU slowed 4 times) went from about 340 ms per key to under 30 ms, and showing every test optional school from 240 ms to about 60 ms.
- 1.0.2: Searching for an abbreviation such as A&M finds that school, not every name with the letters. "A&M" became two one-letter words that matched anywhere in a name, so it listed 176 of the 541 schools (Alabama State, Auburn University at Montgomery). A search with a one-letter word now matches its words in order as whole words ("a m" is in Texas A&M University), and otherwise each word must start a word of the name. Other searches match anywhere in a name, as before.
- 1.0.3: Data recheck on December 2, 2026 of the 18 schools that were not confirmed, on each school's own admissions page. Eight now have a policy: Grambling State (test required, ACT or SAT), Peru State (test optional), UT Tyler (test optional, named for 2027-2028 on the official viewbook), SUNY Fredonia (test optional, from the Sheet's November 27 recheck), Kean University (Kean Jersey City), which replaces New Jersey City University (test optional, ACT or SAT), and Hunter, City Tech and York (test optional, from CUNY's Test Optional Policy page, which says the Spring 2027 and Fall 2027 applications are open). 531 of 541 schools are verified and 10 stay Not confirmed, each with the reason in Notes (a bot check, a certificate error, a 404, or a page with no Fall 2027 statement; Medgar Evers' own FAQ contradicts CUNY's policy page).
- 1.0.4: Spanish follows Style Kit v1.69: rango de clase replaces lugar en la clase on the page, and the Spanish exceptions in data.js (rebuilt from the Test Policies Sheet, Dec 1 update) say rango de clase and escuelas no acreditadas. No English or layout change.
- 1.0.5: Two schools confirmed by their admissions offices in email replies (December 2 and 3, 2026) to Nick's question about Fall 2027. Nevada State University is test free: scores are used only for English and math placement, and students without scores take a placement survey. LSU Shreveport is test required (ACT or SAT) for first-time freshmen under 25; applicants 25 or older and Jumpstart students are exempt, and the ACT composite counts for scholarships. Their Cycle is Email 2027, so each card says the office confirmed the rule by email for fall 2027 and that the linked page does not state it. 533 of 541 schools are verified and 8 stay Not confirmed.
- 1.0.6: Recheck on December 21, 2026 of three schools whose official pages differ. University of Illinois Chicago stays test optional and now names fall 2027, links to its Test Optional FAQ, and says scores count only if they help and that merit scholarships do not need them. Purdue West Lafayette and Purdue Indianapolis stay test required, and the card now says Purdue expects a score and that a student who could not take a test can still apply through the Common App. Both Purdue rows keep their November 23 date, because the recheck read the pages through web search only. The counts do not change. The line above the results now gives the first and last dates checked, not only the newest one, because most schools were last checked on November 23.
