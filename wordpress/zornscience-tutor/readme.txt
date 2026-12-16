=== ZornScience Tutor ===

A chemistry, physics, and biology tutor for students. It guides students with questions instead of giving away answers.

== Setup ==

1. In the Anthropic Console, create a workspace just for this tutor, set a monthly spend limit on it, and create an API key in that workspace.
2. In WordPress, go to Plugins > Add New > Upload Plugin, upload zornscience-tutor.zip, and activate it.
3. Go to Settings > ZornScience Tutor, paste the API key, and click Save settings.
4. Click Test connection. You should see a one-sentence answer about the mole.
5. Add the shortcode [zornscience_tutor] to any page, publish, and try it out.

== Built-in protections ==

* API key stays on the server and is never sent to visitors.
* Per-visitor limits (hour and day) plus a site-wide daily cap.
* Only accepts chat requests from your own site's pages.
* Caps on reply length, student message length, and conversation memory.
* No logins, and conversations are not stored on the server.
* Uncheck "Chat enabled" to pause the tutor instantly.
* Age screen before the chat opens (on by default, see 1.8.0 below). The chat endpoint refuses any request without a valid signed pass.

== Photos and voice (1.1) ==

* Camera button: students attach a photo or screenshot of their work (or paste a screenshot). Photos are shrunk in the browser, only the newest one is sent, and nothing is saved on the server. Daily per-visitor photo limit in Settings.
* Microphone button (voice typing): see the 1.6 notes below for how it works now.
* Speaker button in the header: reads replies aloud, with equations turned into words.
* Read aloud uses only voices built into the student's device (from 1.9.7). Cloud voices, such as Chrome's Google voices on a computer and Edge's online Natural voices, send the text they read to the voice provider, so the tutor never lists or uses them. The menu is labeled "Voice on this device" and the note under the chat says replies are not sent anywhere to be spoken. A device with no built-in voice for the language says so and stays silent.
* Both can be switched off in Settings > ZornScience Tutor.

== English and Spanish (1.3) ==

* EN / ES switch in the chat header. Spanish changes the buttons and messages, the tutor's replies, the microphone, and the read-aloud voice.
* The chat opens in Spanish automatically for visitors whose browser is set to Spanish, and remembers each visitor's choice.
* The Spanish welcome message can be edited in Settings > ZornScience Tutor.

== Phones and full screen (1.4) ==

* Full screen button in the chat header (desktop and phones). Press it again, press Esc, or use the phone's back button to exit.
* Phone layout: two-row header, icon buttons, side-scrolling suggestion chips, larger text box that doesn't trigger iPhone zoom, and more room for messages.

== Links to site content and prompt caching (1.5) ==

* The tutor receives an automatic list of published pages and posts (titles and links) and can point students to the one or two most relevant lessons. Links to anything not on the list are removed before students see them. The list refreshes whenever content is published, edited, or deleted.
* Prompt caching is built in. The tutor instructions and page list are cached, and so is each conversation, so repeat reads cost a tenth of the normal input price. The Usage table shows cached input and the estimated savings.

== Biology and voice typing (1.6) ==

* Biology is now covered alongside chemistry and physics: the tutor instructions, welcome messages, placeholder, suggestion chips, and Spanish vocabulary all include it. Biology is pitched at a freshman level and aligned to NGSS. The ten Biology unit pages and the Biology course page are named in the tutor instructions.
* Voice typing: tap the microphone to start and tap again to stop. What is heard appears in the text box as it is spoken, so the student can edit it before pressing Send. It is never sent automatically. Before 1.6 the microphone sent the message on its own.
* Voice typing uses es-MX in Spanish and en-US in English, and follows the language switch.
* The microphone is hidden in browsers without speech recognition (for example Firefox). It uses the browser's own service. In Chrome and Edge the browser sends audio to its maker for transcription. ZornScience does not record or save voice, and the plugin still stores no conversations.
* If you saved the built-in welcome messages or instructions in Settings unchanged, they upgrade on their own. Customized ones are kept as you wrote them, so add Biology to them by hand or use "Restore the built-in prompt".

== Age screen (1.8) ==

* Before the chat opens, visitors answer "How old are you?" with one of four ranges: Under 13, 13 to 17, 18 or older, or Prefer not to answer. None is chosen in advance, and the screen does not say which answers open the chat.
* 13 to 17 and 18 or older: the server returns a signed pass that lasts about 24 hours. The browser keeps it (localStorage) and sends it with each question. /wp-json/zst/v1/chat refuses any request without a valid pass, before limits are counted or anything is sent to Anthropic. A pass that is missing, altered, signed by another site, expired, or claims to last longer than 24 hours is refused, and the browser shows the age question again with the student's question kept in the box.
* Under 13 and Prefer not to answer: no pass, and a message pointing to the lessons ("Go to the lessons" links to /science/, or /es/students/ in Spanish). The browser shows that message instead of the question for about 24 hours, so reloading, New chat, or switching language does not bring the question back.
* The server does not store the answer: no option, transient, log, or usage count holds it, and every answer leaves the same two attempt counters behind. The pass says only when it runs out. It does not say which range was chosen and the server keeps no list of passes.
* The age endpoint (/wp-json/zst/v1/age) only accepts requests from your own site's pages and is limited to 30 answers an hour and 100 a day per visitor, counted with the same salted daily IP hash as the chat limits. Set ZST_AGE_PER_HOUR or ZST_AGE_PER_DAY in wp-config.php to change them (a school behind one IP address shares one count).
* English and Spanish, full screen, phones, keyboard (arrow keys pick a range, Tab reaches Continue), and screen readers (a named group, a described error, focus moved to the chat or the message).
* Settings > ZornScience Tutor > "Require age screen" turns it off. "Chat enabled" is still the switch that pauses the tutor for everyone.

== Prototype: tools, photo read-back, lesson context, reminder (1.9, off by default) ==

Nothing in this section runs unless wp-config.php has define( 'ZST_PROTOTYPE', true );. Without it the tutor sends exactly the same requests as 1.8.2 (a test checks this byte for byte). It is meant for a staging trial first.

* Calculator and molar mass tools. The model calls them instead of doing arithmetic itself. They run on the server, never with eval, and the same input always gives the same answer. Molar masses use the Interactive Periodic Table's masses (two decimal places).
* Answer-leak guard. A tool result about the student's own problem that the student has not written yet may not appear in a reply. A reply that states one is written again once. If the second try still states it, the student gets a fixed guiding question instead.
* Photo read-back. On a turn with a photo the tutor only reads the problem back (question, numbers with units, any work shown) and asks the student to confirm it. No tools run on that turn. The read-back then stays in the chat as the text record of the photo.
* Lesson context. A lesson page can link to the tutor page as /tutor/?lesson=/the/lesson/path/. The browser sends that path with each question. The server uses it only if it matches a published page in the tutor's page list, and the model sees only that page's own title and link. No lesson link is added to any page by this version.
* Socratic reminder. From the fourth student turn on, each request carries a short reminder to keep asking one question at a time and not give final answers.
* The photo and reminder notes go to the model as a mid-conversation system message, which students cannot type into and which leaves the cached prompt unchanged.
* Nothing new is stored. Usage counts add up the tokens of every model call in a turn and still count one message.

== Lesson context (1.9.9) ==

* A student who opens the tutor from a lesson page does not have to say which unit they are on. On pages under /science/ and /es/science/ and the virtual labs (/teaching/virtual-labs/ and the Spanish twin), the Tutor links (the header button, the menu, the footer) become /tutor/?lesson=/the/lesson/path/ (or /es/tutor/...). The path is that page's own public address, written by the server, never anything the student typed. Nothing about the student is added.
* The tutor uses the path only if it is a published, public page of this site (in its page list, or looked up directly). The model sees only that page's title and link, in the same second instruction block as the language note, so the cached prompt is unchanged.
* The address of the tutor page still has the canonical /tutor/. The path is in the address bar and in the site's normal page statistics, like any link, and it names a lesson, not a person.
* Settings > ZornScience Tutor > Lesson context turns it off (on by default). Off, the links stay plain /tutor/ and the server ignores ?lesson=.
* The same ?lesson= handling still works inside the prototype (above) when ZST_PROTOTYPE is set.

== Changelog ==

= 1.9.10 (lesson context for every page) =
* Fix: the lesson link was ignored for pages missing from the tutor's page list, which holds at most 600 pages (the site has more). The server now looks the page up directly, with the same rules: published page, no password, not an excluded slug, not the tutor page. The tutor's lesson links to other pages still use the capped list.

= 1.9.9 (lesson context) =
* Tutor links on lesson pages carry the lesson page's own address, and the tutor uses its title so students do not retype their unit. New setting, on by default. See "Lesson context (1.9.9)".

= 1.9.8 (daily cap alert email) =
* The site administrator (Settings, General email) gets an email when the site-wide daily cap is near (80% by default, changeable) and when it is reached, at most once of each per day. The email has message counts only, no student data. A new checkbox and percent field sit under the cap in Settings, ZornScience Tutor. * A short line above the message box tells students "Don't include your name or school." (Spanish: "No escribas tu nombre ni el de tu escuela.").
* Photos: the server already re-saves every photo as a plain JPEG, which drops EXIF and GPS tags. A new test checks this with a geotagged photo. If the server's GD library is ever missing, the photo is now refused instead of being sent as the original.

= 1.9.7 (local voices and KaTeX 0.19.1) =
* Read aloud lists and uses only voices that run on the device (the browser marks each voice local or remote). Remote cloud voices are left out, so a tutor reply is never sent to a voice provider. With no voice set, browsers fall back to a default voice that can be remote, so the tutor no longer speaks without one: on a device with no local voice it shows "This device has no built-in voice for read aloud, so replies stay on the screen." The menu label is now "Voice on this device" ("Voz de este dispositivo"), and the note under the chat adds one sentence about it in both languages.
* KaTeX goes from 0.16.11 to 0.19.1, with new Subresource Integrity hashes for katex.min.js, katex.min.css and contrib/mhchem.min.js. 0.16.11 was inside two published advisory ranges (GHSA-cg87-wmx4-v546, fixed in 0.16.21, and GHSA-238p-pmpm-9mq7, fixed in 0.18.2); npm audit reports none for 0.19.1. Math is still rendered with trust off, strict set to ignore and errors shown as text. The tutor's styles use only the .katex and .katex-display classes, which 0.19.1 keeps.

= 1.9.6 (disclosure follow-ups and Spanish wording) =
* Spanish replies no longer put English phrases such as "school counselor" in parentheses.
* After a disclosure, the tutor gives the safety message once and then answers the next science question.

= 1.9.5 (personal details and disclosures) =
* Built-in prompt: the tutor leaves names, schools, addresses, phone numbers and similar details out of its replies, never uses a student's name, and asks for a copy of the problem without them when it needs one.
* Built-in prompt: a disclosure of abuse, self-harm or immediate danger comes before every other rule. The tutor stops the lesson, answers calmly without counseling, points to a safe adult (a teacher or school counselor if home may not be safe), 988 and Childhelp in the US and the Linea de la Vida (800 911 2000) in Mexico for Spanish, and does not investigate, promise secrecy or claim to have told anyone. The student can go straight back to science afterward.
* Nothing else changes. A site that saved the 1.9.4 built-in prompt picks up the new one automatically.

= 1.9.4 (read aloud) =
* Turning Read aloud off now also cancels a reply that was waiting for voices to load, so the tutor no longer speaks it afterward. Nothing else changes.

= 1.9.3 (wording) =
* Settings and this readme call it the tutor, not the bot ("Uncheck to pause the tutor instantly", "the hidden instructions the tutor follows"). Option keys, saved settings and the upgrade of the old "ZornScience Bot" defaults are unchanged.
* Tutor behavior, instructions, limits, and age handling are unchanged.

= 1.9.2 =
* A photo being prepared now shows in the preview ("Preparing photo…") with its remove button, so the student can see it is on its way and take it back. Removed, it does not come back when it finishes.

= 1.9.1 (photo reset fix) =
* Fixed: a photo still being decoded when the student chose New chat, removed the photo or chose another one could appear afterwards and go out with the next question. Each selection now takes a number, and a late decode from an older one is ignored.
* A question sent while a photo is still being prepared says so and waits, instead of going out without the photo.

= 1.9.0 (prototype, off by default) =
* New: includes/prototype.php, described in "Prototype" above. Off unless wp-config.php sets ZST_PROTOTYPE. With it off, tutor behavior, instructions, limits, and age handling are unchanged.
* chat.js sends ?lesson= from the tutor page's address only when the server turns the prototype on.


= 1.8.2 (no endless waiting) =
* A question now gives up after 75 seconds without an answer (the server gives the model 60), and the age step after 20 seconds. Before, a connection that stalled without failing (a network or proxy problem) left the question box read-only, or Continue on the age screen busy, until the page was reloaded.
* When a question takes too long or the connection fails, the question and any attached photo go back in the box and the chat says "That took too long, so I stopped waiting. Please try again." (Spanish: "Eso tardó demasiado, así que dejé de esperar. Inténtalo de nuevo."). On the age screen the same message appears, the chosen range is kept, and Continue works again.
* New Cancel button (Cancelar in Spanish) next to Send, shown only while a question is on its way. It stops waiting and puts the question and photo back in the box, with nothing added to the conversation. On phones it is a square stop icon with the same name for screen readers.
* Tutor behavior, instructions, limits, and age handling are unchanged.

= 1.8.1 (Spanish name) =
* New setting: "Tutor name (Spanish)", default "Tutor de ZornScience". The top of the chat shows it whenever the chat is in Español, and [zornscience_tutor lang="es"] prints it from the start, so the Spanish tutor page (/es/tutor/) never shows the English name first.
* The default Spanish welcome now says "Soy el tutor de ZornScience". A site still using the 1.8.0 default gets the new one; a welcome changed in Settings is kept.

= 1.8.0 (age screen) =
* New: age screen before the chat, a signed 24-hour pass kept only in the browser, and /wp-json/zst/v1/chat refuses requests without one. Details in "Age screen (1.8)" above.
* New: /wp-json/zst/v1/age, limited per visitor with the salted daily IP hash. It stores no answer.
* New setting: "Require age screen" (on by default). Sites upgrading from 1.7.x get it switched on.
* While the age question or the lessons message is showing, the conversation, the question box, the suggestions, New chat and read aloud are hidden.
* Update the Student Privacy pages (/privacy/ and /es/privacy/) when this version goes live, to say the chat asks for an age range, that the answer is not stored on the server, and that the browser keeps a pass (or the lessons message) for about 24 hours.
* The note under the chat ("The ZornScience tutor is an AI program, not a person.") and the tutor instructions are unchanged.


= 1.7.3 (privacy) =
* Each request to Anthropic now carries an anonymous visitor ID (metadata.user_id). It is a second scrambled version of the daily visitor hash, so it changes every day (UTC) and cannot be linked from one day to the next. It lets Anthropic act on one abusive visitor without blocking the whole site. The IP address, names and every other detail are never sent. If no ID can be made, the field is left out.
* Update the Student Privacy pages (/privacy/ and /es/privacy/) when this version goes live. They said the scrambled address is used only to limit messages.
* Tutor behavior, instructions, limits, and age handling are unchanged.

= 1.7.2 (accessibility) =
* Full screen is a named dialog. The page behind it cannot be reached with Tab, and Escape, the Exit button and the browser's Back button all return focus to the Full screen button.
* Focus rings are dark blue (white on the blue header), at least 3:1 against what is around them.
* Focus stays in the question box while a reply is pending, and a reply that arrives later never pulls focus away from where the student went. A hidden status line says "Sending your question" and reads errors aloud once, in the page language. The question stays in the box when a request fails, including when the limit is reached.
* Every message keeps the language it was written in, even after the student switches language or switches while a reply is pending. Chats saved before this update are read and labeled when they load.
* The conversation has a name in both languages and can be scrolled with the keyboard.
* The language buttons say "English" and "Español" instead of showing flags.
* New shortcode option: [zornscience_tutor lang="es"] starts the chat in Spanish on the Spanish tutor page. A student's own language choice still wins.

= 1.7.1 =
* The note under the chat now says "The ZornScience tutor is an AI program, not a person." (Spanish: "El tutor de ZornScience es un programa de inteligencia artificial (IA), no una persona.") so students are told plainly that they are talking to an AI.

= 1.7.0 (security and privacy) =
* Built on the live 1.6.2.
* The note under the chat keeps the 1.6.2 wording (automated program, not a person; messages go to Anthropic; privacy link).
* Visitor counters use a salted IP hash that changes every day, so counters from different days cannot be linked.
* Limits are counted with atomic increments when the site has a shared object cache, so parallel requests cannot slip past a limit.
* Requests over 4.5 MB or with more than 100 messages are refused before any work is done.
* Photos: real content is checked, sides over 3072 px or over 9.5 megapixels are refused, and every photo is re-saved on the server as a plain JPEG, which drops metadata such as location tags.
* Each tutor reply is signed. Earlier tutor turns sent back without a valid signature are dropped, so a caller cannot write fake tutor turns.
* All tutor responses, including errors, are sent with Cache-Control: no-store.
* KaTeX files from jsDelivr load with Subresource Integrity hashes (version 0.16.11 pinned).
* The API key can be set as ZST_API_KEY in wp-config.php, which keeps it out of the database.
* The Usage panel counts replies the model declined for safety (refusals). Counts only, no message text.
* "New chat" also stops voice typing and clears the text box.

= 1.6.2 =
* The note under the chat now starts with "The ZornScience tutor is an automated program, not a person." It also says that messages are sent to Anthropic to write a reply, asks students to leave out private information, and links to the Student Privacy page (/privacy/ in English, /es/privacy/ in Spanish). The "can make mistakes" and voice typing sentences follow. Tutor behavior, instructions, limits, and age handling are unchanged.

= 1.6.1 =
* The note under the chat no longer says "AI". It now reads "Your tutor can make mistakes, so double-check important work" (and the Spanish version). The tutor instructions are unchanged, so the tutor still answers honestly if a student asks what it is.

= 1.6.0 =
* Added Biology (tutor instructions, welcome messages, placeholder, chips, Spanish vocabulary).
* Voice typing: no auto-send, interim text in the box, es-MX, status line, friendly messages for denied, no-speech, and network errors, one-line privacy note.
* Upgrade path for previously saved default welcome messages and the 1.5 built-in instructions.

= 1.5.0 =
* Links to site pages and prompt caching.
