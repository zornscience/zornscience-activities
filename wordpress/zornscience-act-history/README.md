# ZornScience ACT Practice History (WordPress plugin)
Version: 1.6.5

Saves ACT Practice scores under anonymous six-character practice codes, each with a four-digit PIN, so a student can see how their scores change over time without making an account. Teachers can make a class set of codes and PINs on the ACT Practice page. It runs on zornscience.org and is used by the ACT Practice page at https://activities.zornscience.org/act/.

## Codes and PINs
- A new code is six capital letters and digits without look-alikes (no I, O, 0 or 1), so there are about a billion possible codes. No code looks like a number in scientific notation (such as 234E56), so a spreadsheet keeps every code as written. Its PIN is four digits, from 1000 to 9999 (none starts with 0, which a spreadsheet would drop).
- **The code and PIN are shown to the student once**, when the code is made, with a warning to write them down or take a picture. The page never shows them again. A teacher's class set (below) is the other way to get codes.
- **A history opens, and a score is saved, only when the code and PIN match.** A student who mistypes a code (or a PIN) is not let into the test with it and cannot see or add to anyone else's history.
- **An unknown code and a wrong PIN get exactly the same answer** ("That code and PIN do not match."), so no one can find out which codes exist.
- **After 10 wrong PINs for one code in an hour, that code locks for the rest of the hour**, even with the right PIN. Other codes are not affected.
- **How PINs are stored:** each PIN is stored twice. A one-way hash (PHP `password_hash`, like a website password) is what the code and PIN are checked against. A copy encrypted with libsodium (included in WordPress) lets an administrator look up a forgotten PIN on the admin page. The encryption key comes from the site's secret keys in `wp-config.php`, not from the database, so a copy of the database alone does not reveal PINs. If those keys are ever changed, PINs can no longer be shown; Make a new PIN still works. Codes made before version 1.3.0 have only the hash, so their PINs cannot be shown.

## Picking up an unfinished practice
While a student with a code works, the ACT Practice page saves the practice in progress: which passages or questions it uses (by id), the answers, flags, the question on screen and the time used (and, in a full ACT, the finished sections). Logging in again with the code and PIN offers to pick it up. It is saved under the code with `POST /codes/{code}/progress` (which needs the PIN, like saving a score), returned when the code is opened, and cleared when the practice is finished or the student chooses Start over. A saved practice older than 7 days is not offered. Each save is at most 20,000 characters, is checked for its shape (`v: 1` and a `section` or `full` part, or pending results, nothing else), and is never shown on the admin page.

Since 1.5.0, two things keep a student's work from being lost:
- **Saves apply in order.** Each save carries the page's random session id and a number that rises with every save. The plugin applies a save only if it comes from another page load than the last one applied, or has a higher number, in one conditional update. An older save that arrives late (a slow network, two requests at once) cannot replace newer answers or undo a clear. Between two tabs or devices, the latest save wins. A save the plugin did not apply returns `{saved: false, stale: true}`; a database error returns 500 instead of reporting success.
- **A tab that has not seen the latest save cannot overwrite it (1.6.0).** Every write of the saved progress, a clear included, raises the code's revision (`progress_rev`), which the open route and each save return. A save from another page load is applied only if it carries the current revision (`rev`); otherwise it is refused with `superseded: true` and the current revision, so an older tab cannot bring back a section another tab finished or undo what it cleared. A page's own saves are still ordered by `seq`. Pages without `rev` (ACT Practice 1.11.4 and before) save as in 1.5.0, but only over progress that another page without `rev` wrote (1.6.1, below).
- **A retried class set request gets the same set (1.6.2).** `POST /class-lists` takes an optional `request`, a random id (16 to 64 letters, digits, `-` or `_`) that ACT Practice 1.11.7 makes for each class set a teacher means. For an hour, another request with the same id and count gets the same codes and PINs back (200, `again: true`) without making or counting more codes and without using the hourly class set limit, so a retry after a lost answer does not leave the teacher with two sets. Only the codes are kept, in a transient named by a keyed hash of the id; the class name is not kept (a retry's PDF and file name use the name it sends), and the PINs are opened from their sealed boxes. A MySQL named lock per id (`GET_LOCK`, released when the request ends or its connection drops) makes this atomic: while one request with an id is running, another with the same id gets 409 `zsa_act_making`, so two requests can never both make a set for one id. Where `GET_LOCK` is unavailable the request goes on without the lock. If any code of the set has been deleted, or its PIN cannot be opened, the id makes a new set.
- **A tab left open from before an update cannot overwrite an updated tab (1.6.1).** A page without `rev` cannot see revisions, so in 1.6.0 a tab opened before the update could still bring back a practice that an updated tab had finished or cleared. Each write now records whether its page sent `rev` (`progress_revd`). Once a page with `rev` has saved or cleared the progress, a save without `rev` is refused with `superseded: true`. ACT Practice 1.11.4 ignores the answer, so that tab keeps working but its saves are not applied; reloading it loads the current page, which opens the code at the latest revision and saves again.
- **A delete and a save cannot overlap (1.6.5).** Saving a score holds the code's lock (a MySQL named lock) from its check that the code exists to its insert, and deleting a code (one code, the daily purge, Delete inactive codes now, Delete all codes and scores) takes the same lock first. So a save in flight finishes before the delete, and its score is deleted with the code; a save that starts after the delete finds the code gone and records nothing. The purge checks again under the lock that the code is still unused, so a code a student just saved to is kept. Before 1.6.5 a score saved at the moment its code was deleted could be left in the database with no code (Codex review 2, 2E-01). If a save keeps the lock past the wait (a few seconds), the delete leaves that code alone and says so.
- **Saved progress holds only the documented fields (1.6.4).** The progress route rebuilds each saved section and full ACT from an allowlist (section key, mode, question and passage ids, answers 0 to 3, flags, question on screen, time used, warned and time-up flags; for a full ACT, its section keys, sets, finished sections and next section). An unknown key, free text, a nested object or an out-of-range value is refused with 400, so nothing a student or a stale page types can be stored under a code.
- **Saves of one code run one at a time (1.6.3).** A retry that overlapped the first try (a slow answer, then a resend with the same result id) could find no row yet and add a second one, and two saves near the limit could both pass it. `POST /codes/{code}/attempts` now takes a MySQL named lock per code (`GET_LOCK`, waiting up to 5 seconds, released when the save ends or its connection drops) and checks the result id, checks the attempt limit against the count as it is then, inserts and counts, all under the lock. A save that still cannot get the lock after 5 seconds gets 503 `zsa_act_saving`, which the page treats like any failed save: the result stays pending and is sent again. Where `GET_LOCK` is unavailable the save goes on without the lock. No table changes: older duplicate rows, if any, are left as they are.
- **A finished result is kept until its save is confirmed.** When a section ends, the page puts the result in the saved progress (`pending`: up to 10 results, each `{id, attempt}`) before it sends the score, and takes it out once the score is saved. If the save fails and the page is closed, the next time the code is opened the page sends the result again without asking. Each result has a random id, and a result saved again with the same id is recorded once, so a retry after a save went through but its answer was lost does not add a second attempt.

## Class sets for teachers
On the ACT Practice page, **For teachers > Make class codes** (https://activities.zornscience.org/act/#teachers) is open to anyone, with no login:

1. The teacher enters the **Number of students** (1 to 50) and, if they like, a **Class name** such as Period 3 Chemistry.
2. They select **Make class codes**. It takes a few seconds.
3. The page lists the codes and PINs and offers two downloads, with the warning to download both before leaving, since the list is not shown again:
   - **PDF to print:** the ZornScience logo and name, the class name and date, how students use the codes, and a table with a row per student: number, code, PIN, and blank **Last name** and **First name** columns to fill in. The header repeats on every page, and each page ends with the ACT trademark notice and a page number.
   - **CSV file:** a `Code,PIN` header, then the code in the first column and the PIN in the second.

Students choose **Yes, I have a code and PIN** and type the code and PIN from their row. No names are sent to or stored on zornscience.org; the class name is used only in the files and is not saved. Class codes are ordinary codes: history, the 10-try lock, PIN lookup and the yearly purge all work the same way. If a teacher loses the list, an administrator can still look up each code's PIN.

## Limits, so no one can make codes without end
Making a code takes a moment of server work (hashing its PIN), so the plugin limits how many can be made. Each request is checked before any code is made, cheapest check first, and a refused request costs almost nothing:

| Limit | Default | What happens |
|---|---|---|
| Students in one class set | 50 | A larger number is refused. |
| Class sets from one network address in an hour | 5 | The teacher is asked to try again in an hour. A school usually shares one address, so its teachers share these. |
| New codes in any 24 hours, for the whole site | 2,000 | Students' own codes and class sets together. Past the limit, no new codes are made until older ones are more than 24 hours old ("Try again tomorrow"). Existing codes keep working. |
| Requests from one network address in an hour | 100 new codes, 300 history openings, 600 saves, 3,000 saves of a practice in progress | Generous, because a whole school shares an address. Counted per clock hour (UTC), so every counter starts over on the hour. Before 1.4.1, a counter that kept being used never started over. |

The first three can be changed under Settings on the admin page. With the defaults, the most work anyone can cause in a day is 2,000 codes, about two minutes of server time spread over the day. The counters never store an address: each counter's name is a salted hash of it, and it disappears after the hour. Very large floods of requests to the website itself are handled by WordPress.com, before they reach the plugin.

## What it stores
Two database tables, and nothing else:

| Table | Columns |
|---|---|
| `wp_zsa_act_codes` | the code, when it was made, when it was last used, how many attempts it has, the PIN's hash, the encrypted PIN, whether it came from a class set, and the practice in progress (if any) with when it was saved, the random id of the page load that saved it, that page's save number, the progress revision, and whether that page sent revisions |
| `wp_zsa_act_attempts` | the code, the date, the section (English, Math, Reading, Science or Composite), the kind of practice, the number of questions, the number correct, the estimated score or score range, the time spent, and the page's random id for the result |

Plus the settings, and running counts of codes issued (for the admin page). No names, emails, schools, IP addresses, cookies or browser details are stored.

## Privacy: codes, names and how long records are kept
- **The site never has a student's name, but a teacher can link a code to one.** The class set PDF has blank Last name and First name columns, so a filled-in printout (or the CSV with names added) is a roster that links each code, and through it every saved score, to a named student. That roster is kept by the teacher or school, never sent to zornscience.org. Treat a filled-in list like any other class record with student names: keep it where students cannot see each other's PINs, share it only with staff who need it, and destroy it (or ask an administrator to delete the codes) when the class ends.
- **Records last as long as a code keeps being used.** A code counts as used when it is opened with its PIN, a score is saved, or a practice in progress is saved (each sets its "last used" date). With the default setting, a code is deleted with its PIN, scores and saved progress once a full year (365 days) passes with no use. A student who practices once a year keeps a history indefinitely, across school years. A school that wants records gone sooner can lower the setting (30 days at least), use **Delete inactive codes now**, delete single codes, or use **Delete all codes and scores** at the end of a school year (see below). Lowering the setting deletes every code already past the new limit at the next daily purge.
- **One code can be deleted on request.** On the admin page, **Look up a code**, then **Delete**, removes that code, its PIN and all of its scores at once.
- **Who can see PINs.** Only administrators (the `manage_options` capability) can open the admin page, look up a PIN or delete codes. The teacher who made a class set sees its PINs once, in the downloads.

## Purging codes
**A code that has not been used for a year (365 days) is deleted automatically, once a day, together with its PIN and all of its scores.** "Used" means opened or saved to; a student who practices at least once a year keeps their history. The length of time can be changed under Settings (30 to 3,650 days).

The admin page also has **Delete inactive codes now**, which does the same purge at once, and **Delete all codes and scores**, which deletes everything (type DELETE to confirm), for example at the end of a school year.

## The admin page (Tools > ACT Practice History)
For administrators only.
- **Codes issued:** the total since counting began, split into students' own codes and codes in class sets (with the number of class sets). This count keeps going when codes are deleted. Also the new codes in the last 24 hours against the limit, and how many codes and saved scores are stored now.
- **Look up a code:** shows the code's **PIN**, when it was made (and whether in a class set), when it was last used, and every saved score. For a student who forgot their PIN, look up their code and read them the PIN.
- **Make a new PIN:** replaces a code's PIN, for a PIN that cannot be shown (codes made before 1.3.0) or that someone else has learned. The new PIN is shown at once.
- **Delete** one code with its PIN and scores, for example when a student asks.
- **Inactive codes:** how many have not been used in the retention period, and **Delete inactive codes now**.
- **Scores with no code** (shown only when there are some): saved scores left behind with no code by versions before 1.6.5, and **Delete scores with no code**. No one can open these scores, and the daily purge does not reach them. Delete all codes and scores removes them too.
- **Delete everything:** every code, PIN and score, after typing DELETE.
- **Settings:** practice codes on or off, the allowed sites, how long unused codes are kept, class sets on or off, the most students in one class set, class sets per hour from one network, and new codes per 24 hours.

## Installing or updating on zornscience.org
zornscience.org is a WordPress.com site on a plan that allows plugins.

**First install:** in WordPress, go to **Plugins > Add New Plugin > Upload Plugin**, choose the zip, select **Install Now**, then **Activate**.

**Updating:** upload the new zip the same way. WordPress asks whether to replace the installed version: choose **Replace current with uploaded**. On the next page load, the plugin updates its tables by itself (1.4.0 adds the two columns for a practice in progress). From 1.2.0, it also removes 1.2.0's ACT Class Codes menu and ACT Practice teacher role (class sets are now on the ACT Practice page). From 1.0.0 or 1.1.0, it also replaces the old request limits (20 new codes an hour from one address was too few for a school) and starts the count of codes issued from the codes already stored. From 1.0.0, it also adds the PIN column, and a saved setting of 400 days becomes 365; codes made by 1.0.0 have no PIN, so they cannot be opened until an administrator uses **Make a new PIN** for them.

**Making the zip:** zip the `zornscience-act-history` folder itself (with its two PHP files and the logo inside). On a Mac, right-click the folder and choose Compress; on Windows, choose Send to > Compressed (zipped) folder.

**After installing or updating:**
1. Go to **Tools > ACT Practice History**. Check that **Practice codes** and **Class sets for teachers** are turned on and that **Allowed sites** lists `https://activities.zornscience.org`.
2. Open https://activities.zornscience.org/act/?codes=1, choose a practice, select **Give me a code and PIN**, write them down, finish a short practice, and open **View my history**. Then try a wrong PIN: the test must not start.
3. Open https://activities.zornscience.org/act/?codes=1#teachers, make a class set of 2, download the PDF and the CSV file, and start a practice with one of its codes and PINs.
4. Look up one of the codes under **Tools > ACT Practice History**: its PIN should show.
5. After updating to 1.6.5, **Tools > ACT Practice History** shows a **Scores with no code** section only if an older version left any behind. To check before updating, run the read-only queries in `tools/act-history-orphan-audit.sql` (activities repository) in phpMyAdmin.
6. Codes are on for everyone since ACT Practice 1.9.0 (`history: {enabled: true, ...}` in `act/config.js` in the activities repository). To hide them on the page, set it to `false`, bump the version, and publish (or ask Claude to).

To turn codes off quickly, uncheck **Practice codes** on the admin page: the page then tells students codes are not working and lets them practice without a code. To stop only class sets, uncheck **Class sets for teachers**.

## REST routes
All under `https://zornscience.org/wp-json/zsa-act/v1`. All are POST, so a PIN only ever travels in a request body, never in a web address or a server log. None needs a login, and none sets or reads cookies. Every response says not to cache it.

| Route | Does |
|---|---|
| `POST /codes` | Makes a new code. Returns `{code, pin}` with status 201. |
| `POST /codes/{code}/open` with `{pin}` | Returns `{code, created, attempts: [...]}`, oldest first. Codes may be typed in small letters. |
| `POST /codes/{code}/attempts` with `{pin, id, section, mode, questions, correct, score, low, high, seconds}` | Saves one finished section. `id` (8 to 32 letters and digits, optional) is the page's id for the result: the same id again returns 200 with `{saved: true, again: true}` and is not recorded twice. Returns 201, or 400 if a value is missing or out of range, 409 once a code has 1,000 attempts, and 503 (`zsa_act_saving`) when another save for the same code holds its lock for more than 5 seconds. |
| `POST /codes/{code}/progress` with `{pin, progress, session, seq}` | Saves the practice in progress (an object with `v: 1` and `section`, `full` or `pending`, at most 20,000 characters), or clears it when `progress` is null. `session` (8 to 32 letters and digits) and `seq` (a whole number from 1) order the saves of one page load; without them a save applies as before 1.5.0. `rev` (a whole number from 0, only with `session`) is the revision of the saved progress the page last saw: a save from another page load is applied only if it is still the current one. Returns `{saved, rev}` (the revision this write made), or `{saved: false, stale: true, rev}` when an older save of the same page load arrives after a newer one, with `superseded: true` when another page load saved after the revision this page saw, or when a save without `rev` arrives after a page with `rev` wrote the progress. 400 for any other shape, 500 if the database write fails. The open route returns it as `progress` (with `saved`, the time it was saved), or null, and the revision as `rev`. |
| `POST /class-lists` with `{count, name}` | Makes a class set. Returns `{codes: [{code, pin}], csv, pdf, file}` with status 201: the CSV file's text, the PDF in base64, and a file name without its extension. 400 (with the maximum) when the count is out of range. |

For the routes with a code: 403 when the code and PIN do not match (or the code does not exist), and 429 when the code is locked by wrong PINs. Every route: 429 when a limit above is reached (error code `zsa_act_daily` for the 24-hour limit), and 503 when codes (or class sets) are turned off. Browsers may call these routes only from the allowed sites (CORS), without credentials.

## Uninstalling
Deactivating stops the daily purge but keeps the data. Deleting the plugin from the Plugins page removes both tables, every code, PIN and score, the settings and the counts of codes issued.

## Testing
`npm run test:unit` in the activities repository checks the PHP syntax and runs `tests/php/act-history-test.php` (over 6,000 checks), which loads the plugin with stand-ins for WordPress and a SQLite database in place of MySQL. It covers code and PIN formats; that a new PIN is checked against a hash and kept encrypted, readable only with the site's keys; that a history opens and a score saves only with the matching PIN; that a wrong PIN, another student's PIN and an unknown code get the same answer and add nothing; the 10-try lock; validation; the attempt limit; rate limits; the off switches; allowed sites; class sets (working codes, the CSV file, a well-formed PDF with the logo, every code and PIN, the name columns and the ACT notice on every page); every limit, including the site-wide 24-hour limit; the counts of codes issued; the admin page (PIN lookup, Make a new PIN, settings kept in range, Delete all codes and scores); purging only codes unused for over a year, with their scores; that a delete, the purge and Delete all codes and scores cannot overlap a save (a save paused just before its insert, and a delete that lands between a save's PIN check and its lock), so no score is left without a code; counting and deleting scores with no code; saving, returning, clearing and refusing a practice in progress (only with the matching PIN, 7 days at most, with its own hourly limit); the upgrades from 1.0.0 and 1.2.0; and that the tables have only the columns listed above. It does not run inside a real WordPress site; the steps under "After installing or updating" are the check on the real site.

`tests/php/act-history-mysql-race.php` runs the same overlap against a real MySQL or MariaDB server, with two connections in two PHP processes: a save paused for 3 seconds just before its insert, while the other process deletes the code, runs the purge, or deletes everything. It needs a scratch database it may empty (`ZSA_RACE_DB=host:user:password:database`); `npm run test:unit` runs it when that is set and skips it otherwise. With `--plugin=PATH` it loads another copy of the plugin: version 1.6.4 fails it (the delete does not wait, and the score is left with no code).

## License
GPL-2.0-or-later, the license WordPress plugins use.
