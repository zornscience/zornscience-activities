# ZornScience Language (WordPress plugin)
Version: 1.3.11

Connects the Spanish pages under `/es/` on zornscience.org to their English twins. It runs on zornscience.org and is not part of the static activities site.

## What it does
- **Language toggle.** Adds a flag toggle to the header, next to search. On an English page it appears only when that page's Spanish twin is published. On a Spanish page it always links back to English (or to the home page if there is no English twin).
- **Phone menu switch.** Adds an English/Español switch near the bottom of the phone menu, with the current language highlighted. It follows the same rule as the header toggle.
- **Links that never dead-end.** On Spanish pages, every link to a zornscience.org page points to the Spanish twin when it is published and to the English page when it is not. This covers the menus, the unit sidebar, the "Course · Unit" label, Previous and Next buttons, and links inside lessons. Links to media files, activities.zornscience.org and other sites are left alone. A link with `hreflang="en"` (or `en-US`) or the class `zs-no-translate` is also left alone, so a "Read this page in English" link keeps pointing at the English page.
- **Spanish interface.** On Spanish pages, the menus, unit sidebar, lesson label, search box and footer are shown in Spanish, and so are the skip link (Saltar al contenido) and the labels screen readers read in the header (the Open menu and Close menu buttons, the phone menu dialog, the shop link, the two menu landmarks and the submenu buttons). Linked page titles come from the published Spanish pages; fixed wording (menu labels, footer text) comes from `zs_lang_ui_strings()`, and attribute wording (search placeholder, screen reader labels) from `zs_lang_attr_strings()`. The page content itself is never changed by this step.
- **Search engines and browsers.** Spanish pages get `lang="es-MX"` and an `es_MX` Open Graph locale for shared links. Every page or post with a published twin gets `hreflang` links: en-US and en for the English URL, es-MX and es for the Spanish URL (so Spanish speakers in the US are matched, not only Mexico), and x-default pointing at English.
- **Differently named twins.** `zs_lang_twin_overrides()` lists English pages whose Spanish twin has another slug (now `parent-guide` and `es/padres`, and the Kami page `plans-privacy-troubleshooting` and `planes-privacidad-solucion-de-problemas`), so they pair for the toggle, links and `hreflang`.
- **Accessible toggle name.** The header toggle has no `aria-label`. Its name is its visible text (Español or ES, English or EN) followed by hidden words, "(ver esta página en español)" or "(view this page in English)", so voice control users can say what they see (WCAG 2.5.3).
- **New-tab note.** In page content (`core/post-content`), every link with `target="_blank"` gets a hidden note, "(opens in a new tab)" or "(se abre en una pestaña nueva)" on Spanish pages, unless it already says so. A link named by `aria-label` (single or double quotes) gets the note added to its label; `aria-labelledby` links are left alone. Links inside scripts, styles, textareas and HTML comments are never touched (1.3.11). Hidden text uses the `.zs-sr` class printed in the plugin's style tag.
- **Search in the reader's language.** Search boxes on Spanish pages (and on a Spanish search results page) send `zs_lang=es`. That search returns only Spanish pages; every other search leaves the Spanish pages out, so an English search no longer lists Spanish lesson plans first.
- **Lab Notes.** A blog post pairs with the Spanish page at `/es/lab-notes/<post slug>/`, and the Lab Notes index (the posts page) pairs with `/es/lab-notes/`. These get the toggle, the phone menu switch and `hreflang` like any page, and links to a translated post from a Spanish page go to its Spanish version.

## How pages are paired
A Spanish page is the English page's path with `es/` in front:

```
/science/chemistry/unit-1-atomic-structure/ions/
/es/science/chemistry/unit-1-atomic-structure/ions/
```

The front page pairs with `/es/`. Blog posts pair by slug: the post `/2026/10/10/100-miles-around-kane-county/` pairs with the page `/es/lab-notes/100-miles-around-kane-county/` (a child of the Spanish Lab Notes page). Pairing is by path only, so a Spanish page keeps the English slug at every level. Publishing a Spanish page is what turns on its toggle and its links. There are no settings.

The Spanish pages are made by the ZornScience Spanish Translator agent (Claude Managed Agents), which translates one unit a week and publishes each page.

## How it works
- A map of every published page (path, ID, title), and one of every published post (slug, path, title), is built once and cached in the `zs_lang_map` and `zs_lang_posts` transients for up to a day. Both are cleared when a page or post is saved, published, unpublished, trashed, restored or deleted (`clean_post_cache`), and when the front page, posts page or permalink setting changes, so the next view rebuilds them. Version 1.3.6 moved to these fixed names: the old names followed WordPress's posts "last changed" value, which without a persistent object cache changes on every request, so every page view rebuilt both maps and stored two more transients. Leftover `zs_lang_map_<hash>` and `zs_lang_posts_<hash>` transients expire within a day.
- The toggle is added with a `render_block` filter on the header's `zs-header-tools` group, before the phone menu.
- The phone menu switch is added with a `render_block` filter on the `zs-mobile-menu` navigation block, as the last item of its top-level list.
- On Spanish pages only, the whole page is passed through an output buffer. The page content (`core/post-content`) is marked so the interface translations skip it; link rewriting applies everywhere. Scripts, styles, textareas and HTML comments are never touched. If anything goes wrong, the original page is sent unchanged.
- English pages are never buffered or rewritten.

## Changing the Spanish wording
Edit `zs_lang_ui_strings()` (whole text nodes, such as menu labels) or `zs_lang_attr_strings()` (attributes, such as the search placeholder and the header's screen reader labels; a new submenu in the site menu needs its own "X submenu" row) in `zornscience-language.php`.

## Installing or updating
Zip the `zornscience-language` folder and upload it under Plugins > Add New > Upload Plugin on zornscience.org, then activate it. To update, upload the new zip and choose to replace the installed version.

## Turning it off
Deactivate the plugin. It stores nothing but the short-lived page map cache and never edits pages.

## Tests
`tests/unit/language.test.js` checks the PHP syntax and runs `tests/php/language-test.php`, which loads the plugin with stand-ins for WordPress and checks the toggle, the phone menu switch, pairing, link rewriting and fallbacks, the interface translations, the lesson label, the current sidebar item, `lang` and `hreflang`, and that scripts, styles and page content are left alone.
