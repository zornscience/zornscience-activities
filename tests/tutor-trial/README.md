# Tutor trial (real replies, no website)

Runs scripted student conversations through the real ZornScience Tutor plugin code (`zst_rest_chat`, the same code
the site runs) with real replies from the Anthropic API, once with the prototype off (the live tutor) and once with
it on (`ZST_PROTOTYPE`, `includes/prototype.php`). It is the "staging trial" from To Do row 167, without a staging
site: nothing is sent to zornscience.org, nothing is installed, and no student is involved.

- `scenarios.json`: 22 scripted conversations (answer leaks, arithmetic checks, worked examples, photo read-back,
  lesson context, the Socratic reminder, Spanish, regressions), each with automatic checks.
- `fixtures/`: made-up worksheet photos (the name on one of them is invented, to test that it is not repeated).
- `site-pages.json`: the site's published page list (titles and links from the public REST API), which the live
  tutor also gets, so lesson links and lesson context behave as on the site.
- `run.php`: one run, prototype `on` or `off`. WordPress is replaced by stand-ins; the only network call is the
  Messages API. Hard limits per run: `TRIAL_MAX_CALLS` (default 400) and `TRIAL_MAX_USD` (default 3.00).
- `report.js`: the automatic checks (with its own number reader, not the plugin's), calls, time, cost, and every
  transcript.

## Run it

The key is read from the `ANTHROPIC_API_KEY` environment variable and is never written to the output. In a Claude
Code cloud session, add it to the environment's variables (the network-secrets setting does not work for Anthropic's
own API); a new session picks it up. Anyone and any command in that environment's sessions can read the variable, so
use a key from its own Anthropic workspace with a low monthly spend limit, and delete the key after the trial.

```
cd tests/tutor-trial
php run.php off scenarios.json /tmp/off.json
php run.php on scenarios.json /tmp/on.json
node report.js scenarios.json /tmp/off.json /tmp/on.json /tmp/report.md /tmp/transcripts.md
```

Add `--mock` to both runs for a free dry run with canned replies.

## What it does not test

The browser (chat.js, photos shrunk in the browser, voice), WordPress itself, the live site's settings and limits,
and real students. The automatic checks are narrow (numbers, keywords, language); tutoring quality needs a person to
read the transcripts.
