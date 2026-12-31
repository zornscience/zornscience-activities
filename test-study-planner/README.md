# Test Study Planner

Version: 1.0.1

Turns "I have a test" into a plan for each day. The student picks a class, the units (or single topics) on the test, the date and the minutes they really have on each day of the week. The tool gives a day-by-day plan with links straight to the lesson, the video, the practice and the unit study guide on zornscience.org. Topics come back after growing gaps, and the plan repairs itself when a day is missed. For high school students. English and Mexican Spanish (`?lang=es`).

## What the student does

1. **Set up.** Three questions beside a live plan: what is on the test, when it is, and how much time there really is (seven bars, one for each weekday, 0 to 120 minutes in steps of 15). Everything on the dark stage redraws at once, so the page works from the first tap. Topics can be left out or marked shaky (shaky topics go first and get a longer first visit).
2. **My plan.** Today's list sits beside the calendar. Each card says what to do in one line, how many minutes it takes, and links to the right part of the lesson (opened in a new tab). The student marks Got it or Not yet. Not yet brings the topic back the next day.
3. **The line of light.** Opening a card or choosing a topic draws a line through every day it comes back.
4. **When life happens.** Each day has a time stepper and Take this day off. A missed day needs no action: the next visit moves the work into the days left and says so without blame. Feeling behind? offers three smaller plans (take today off, 15 more minutes a day, only what still feels shaky), each with how much of the test it covers, and Undo.
5. **Keep a copy.** Add to my calendar (an .ics file), Copy plan link, Print. Up to four plans at once (a fifth asks which one to replace), and Keep these topics for the final after a test.

Teachers can share a plan: set the topics and the date, start it, and post Copy plan link. The address also takes `?unit=<unit page id>` or `?course=chem|apchem|phys|phys1|bio|cbio|qs` and `?test=YYYY-MM-DD` to fill in the setup, and `?from=` links back to a lesson.

## How the plan is made (model.js)

The plan is a pure function of the choices, what was marked done, and today's date. It is worked out again on every visit, so nothing can go stale. Doing what the plan says never reshuffles the days ahead.

- First visits to new topics are spread over the first half of the days, in the course's order, shaky topics first.
- Later visits come back after a gap that grows with the time left to the test: `max(1, round(3 * (days left / 7) ^ 0.6))` days. That follows the best gaps measured by Cepeda and others (about 3 days for a test in 7, 8 for 35, 12 for 70).
- A visit is a first look, practice problems, the quick check, or a Recall Check. When a unit is at least half on the test, its study guide, mixed practice and free-response set are planned too, where the site has them.
- When time is short, each topic gets one short visit that starts with the questions. When not everything fits, the page says how many topics do.
- Test day is always empty, and the last evening is marked as a light one.
- Dates are whole-day numbers, so clock changes, time zones and month ends cannot move a day. Only the page reads the clock, and only for today's date (it checks again at midnight).

Session lengths are our estimates. The site does not publish video lengths.

### Research behind it

- Cepeda, Vul, Rohrer, Wixted and Pashler (2008), Spacing effects in learning, Psychological Science, doi 10.1111/j.1467-9280.2008.02209.x: the best gap before a review grows with the time to the test, and too short a gap costs more than too long.
- Rawson and Dunlosky (2011), Optimizing schedules of retrieval practice, doi 10.1037/a0023956: relearn a topic about three times on different days. That is why a topic counts as strong after three good visits.
- Karpicke and Bauernschmidt (2011), Spaced retrieval, doi 10.1037/a0023436: longer spacing helps whether or not the gaps keep growing.
- Roediger and Karpicke (2006), Test-enhanced learning, doi 10.1111/j.1467-9280.2006.01693.x, and Dunlosky and others (2013), doi 10.1177/1529100612453266: testing yourself and spreading study out beat rereading.
- Gillen-O'Neel, Huynh and Fuligni (2013), To study or to sleep?, doi 10.1111/j.1467-8624.2012.01834.x: giving up sleep to study more was followed by a harder next day.

## The lesson list (data.js), and how to refresh it

`data.js` is written by `tools/build-data.js` from zornscience.org's public WordPress pages, in English and Spanish. **Run it again after lessons are added, renamed or moved, or when a lesson gets its video.** From the repository root:

    node test-study-planner/tools/build-data.js --check    # says what changed on the site, writes nothing
    node test-study-planner/tools/build-data.js            # reads the site and writes data.js
    node test-study-planner/tools/build-data.js --links    # also opens every page in both languages (a few minutes)

Behind a proxy, put `NODE_USE_ENV_PROXY=1` first. The builder stops with a message, and writes nothing, when a lesson has no Spanish page, a unit page lost its study guide heading, or a lesson lost a part the planner links to. A lesson without a video is flagged, and the page then never offers one.

Links go to the parts of a lesson page (`#lesson`, `#watch`, `#check`, `#practice`), never to PDF files, whose names change.

Update `AP_EXAM` in `test-study-planner.js` each year from the College Board's exam dates page. A past date is never offered.

## Saving

This is one of the few activities here that keep anything, because a plan has to be there tomorrow. `store.js` is the only file that touches the browser's storage (one `localStorage` key, `zsa-test-study-planner`). It holds the topic numbers, dates, minutes and what was marked done. No name, no account, and the page cannot send anything (its CSP blocks all connections). The student can turn saving off before starting, and Delete this plan erases it. A plan link carries the plan in the part of the address after `#`, which browsers do not send to the server, and the page takes it out of the address bar at once.

## Accessibility

- Unit colors are never the only sign: every unit has its number, sessions are written out, and new, coming back and whole unit have different shapes.
- The calendar is one tab stop with arrow keys, Home and End, and each day's label says its date and what is on it. The time bars are sliders with arrow keys.
- 44 px targets (calendar days are wider than 38 px on a 320 px phone and taller than 60), body text at 16 px or more, no sideways scrolling from 320 px, reduced motion and high contrast supported.

## Mexican Spanish

`copy.js` holds every string with its Spanish, in the tú form. Lesson and unit titles come from the live Spanish pages. Videos are marked "(en inglés)".

## Changelog

- 1.0.1: With four plans saved, a fifth asks which one to replace instead of vanishing on reload. A past day opens even when its topic has left the plan. Work already done today counts when the day gets shorter. Plan links with marks from years away are cleaned.
- 1.0.0: First version.
