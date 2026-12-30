# Video Analysis Lab

Version: 1.0.1

The phone view groups the video, frame controls and reading. The ruler ends have larger invisible touch areas. Short graph tick labels use larger type.

Physics virtual lab for Unit 1 (Linear Motion), Kinematic Equations, also listed under Acceleration and Horizontal Projectiles. Students step through a video frame by frame, line a yellow ruler up with the meter stick in the video to set the scale, place the origin, and click the ball in each frame. The lab turns the marks into a data table (t, x, y) and two graphs (x versus t and y versus t), and fits a straight line (the slope is the velocity) or a parabola (the acceleration is 2A). Master To Do row 76 (video analysis trial: real projectile or falling-object video, draggable ruler, frame-by-frame slider; expand only if students like it).

This is a trial. It has no Lab check and no completion code yet. If students like it, a Lab check can be added later (the next free registry id is 61 or higher; check `shared/zsa-codes.js`).

- Two practice clips: a falling ball and a ball rolling off a table. They were made on a computer by `clips/make_clips.py`, not filmed, and the page says so. The ball follows the motion equations exactly (g = 9.80 m/s², no air resistance) at 60 frames per second, with a 1/250 s shutter blur and a little grain like a real camera.
- Your own video: a student can open any video from the device (phone video works). It stays on the device as a `blob:` URL and is never uploaded. The student picks the file's frame rate (24 to 240) and the slow motion factor (1, 4 or 8), and the lab seeks frame by frame.
- Each video keeps its own ruler, origin and marks, so switching between clips loses nothing.
- Everything works with a keyboard: the ruler ends and the origin are focusable handles moved with the arrow keys (Shift moves 10 pixels), the crosshair moves with the arrows on the video, Enter or Space marks, and Page Up and Page Down change frames. Every mark is announced.
- Copy data puts tab-separated rows on the clipboard for a spreadsheet; Download CSV saves the same table.

English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The math, with no DOM: the two clips' metadata, the ruler scale, frame pixels to meters (y up), time from the frame number and slow motion, least-squares straight line and parabola fits with r², number formats and the copied or downloaded table. Runs in Node (`module.exports`) and in the page through the `zsa-va:request-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, passed to the shared `zsa-i18n.js`. |
| `lab.js` | The video stage (frame sheet or the student's own video drawn to a canvas), the SVG overlay (axes, trail, ruler, origin and crosshair), pointer and keyboard controls, the data table, the graphs with their fits, Copy data and Download CSV. |
| `lab.css` | Styles, prefixed `zsa-va-`. The stage is capped so a whole frame fits on the screen. |
| `clips/make_clips.py` | Makes `drop.webp`, `projectile.webp` (frame sheets, 8 frames to a row) and `truth.json` (the ball's true center in every frame, used by the tests). Needs Python 3 with Pillow and numpy. |

## Page rules

The page's CSP is the site's with one exception: `media-src blob:`, so a video the student opens from the device can play. The exception is listed in `tests/unit/static.test.js`.

See `TESTING.md` for the tests and `TEACHER_NOTES.md` for filming tips. The expected results are in the answer key, which is kept out of this public repository.
