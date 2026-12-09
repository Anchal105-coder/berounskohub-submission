# Berounsko Hub – Evaluation against the PRD and the DoD

Evaluation date: 30 November 2026, updated 9 December 2026.

- Results: **Met**, **Partly met** or **Not met**, with evidence paths from the project root.
- Performance figures are laboratory results, not real-user data.
- Earlier test evidence (23–26 November) uses the previous file paths.
- In the 9 December Lighthouse and functional test runs, the weather service was answered by a local stand-in because the test computer had no internet access (see `evidence/lighthouse/summary.txt`).
- Test protocol: `evidence/testing-protocol.md`.

## 1. Acceptance criteria (PRD increments)

| Increment | Criterion (short) | Result | Evidence |
| --- | --- | --- | --- |
| INC-1 | Same menu with the current page marked on all 17 pages | Met | `evidence/earlier-tests-2026-11-23/protocol-results.json` TC-F01 |
| INC-1 | Menu button opens at 820px, Escape closes it and focus returns | Met | TC-F02 |
| INC-1 | Bottom bar with 5 links on phones | Met | TC-F03, `evidence/screenshots/` |
| INC-1 | Student-project notice in the header | Met | TC-F16, every page header |
| INC-2 | Home search "cheese" opens matching products | Met | TC-F04 |
| INC-2 | Wine tile opens Products filtered to Wine | Met | TC-F05, `evidence/tests/functional-test.txt` (?cat=wine) |
| INC-2 | Home lists all four authors | Met | TC-F16, header of `src/index.html` |
| INC-3 | "Loading products…", then 12 products from `src/data/products.json` | Met | `evidence/tests/functional-test.txt` section 2 |
| INC-3 | Area and buy filters, Clear all filters | Met | TC-F06 |
| INC-3 | Sort by price | Met | TC-F07 |
| INC-3 | Empty state when nothing matches | Met | `evidence/tests/functional-test.txt` section 2 |
| INC-3 | Error state with "Try again" when the data fails | Met | `evidence/tests/functional-test.txt` section 3 |
| INC-4 | Search without accents finds Nižbor | Met | TC-F09 |
| INC-4 | Profile shows hours with today marked, address, directions | Met | TC-F10 |
| INC-5 | Arrow keys move between tabs | Met | TC-F11 |
| INC-5 | Deep link opens the right tab | Met | TC-F11 |
| INC-5 | Calendar from `src/data/events.json`, next month, 6 December | Met | TC-F12, `evidence/tests/functional-test.txt` section 4 |
| INC-5 | Calendar error state | Met | `evidence/tests/functional-test.txt` section 3 |
| INC-6 | Errors under fields, focus on the first wrong field | Met | TC-F13, `evidence/tests/functional-test.txt` section 5 |
| INC-6 | Wrong email message | Met | TC-F13 |
| INC-6 | "Sending…", JSON to the mock endpoint, "Thank you!" dialog | Met | `evidence/tests/functional-test.txt` section 5, `src/assets/js/api.js` `send()` |
| INC-6 | Server error shows the "Sorry!" dialog | Met | `evidence/tests/functional-test.txt` section 5 |
| INC-6 | Escape closes the dialog and focus returns | Met | TC-F13 |
| INC-7 | CZ link opens the Czech home page with `lang="cs"` | Met | TC-F15, `evidence/tests/seo-check.txt` |
| INC-8 | Plan with 3–4 stops, each inside its opening hours | Met | `evidence/tests/functional-test.txt` section 7 (4 stops), `evidence/earlier-tests-2026-11-23/agents-test.txt` |
| INC-8 | No Gemini key: the rule-based planner makes the plan | Met | `evidence/tests/functional-test.txt` section 7 (AI off), `evidence/tests/ai-test.txt` |
| INC-8 | Checker fixes or replaces a bad AI plan | Met | `evidence/earlier-tests-2026-11-23/agents-test.txt` (CHECKER, QUOTA, BADKEY cases) |
| INC-9 | Goat cheese question answered with a link | Met | `evidence/tests/functional-test.txt` section 6 |
| INC-9 | Works without AI and says so | Met | `evidence/tests/ai-test.txt` ("Server without a key") |
| INC-9 | Escape closes the panel, focus returns | Met | `evidence/earlier-tests-2026-11-23/assistant-test.txt` ("Escape and focus return") |
| INC-10 | axe: 0 violations at 390, 820 and 1440px | Met | `evidence/accessibility/axe-results.txt` (9 Dec, 59 page states, 0 violations) |
| INC-10 | W3C Nu checker: 0 errors | Met | `evidence/validator/html.txt` (9 Dec, 18 pages, 0 errors, 0 warnings) |
| INC-10 | Lighthouse mobile Performance ≥ 90 on every page | Met | 9 Dec: Performance 100 on all 18 pages (`evidence/lighthouse/summary.txt`) |
| INC-10 | SEO check passes on every page | Met | `evidence/tests/seo-check.txt` |
| INC-11 | Readable code: `const`/`let`, clear names, small functions, short comments | Met | `src/assets/js/*.js` |
| INC-11 | Same behaviour as before the clean-up | Met | `evidence/tests/refactor-check.txt` |
| INC-12 | `fetch` only in `src/assets/js/api.js`, endpoints only in `src/assets/js/config.js` | Met | `evidence/tests/code-checks.txt` |
| INC-12 | Error states when JSON is blocked | Met | `evidence/tests/functional-test.txt` section 3 |
| INC-12 | No keys in the project | Met | `evidence/tests/secret-check.txt` |
| INC-12 | Mobile-first CSS with `min-width` queries only | Met | `evidence/tests/code-checks.txt` |
| INC-12 | Same layout before and after the mobile-first rewrite (14 widths) | Met | `evidence/tests/css-mobile-first-compare.txt` |
| INC-12 | All submission documents present | Met | Project root, `design/`, `evidence/` |
| INC-13 | "Save key" stores the key only in the browser and says AI answers are on | Not met | Replaced by INC-18: the key settings were removed on purpose |
| INC-13 | "Remove key" deletes the key | Not met | Replaced by INC-18 |
| INC-13 | "city of France" gets no thank-you reply | Met | `evidence/tests/functional-test.txt` section 10 |
| INC-13 | Website in `src/`, documents in the root | Met | Folder layout of the ZIP, `README.md` |
| INC-14 | Main image high priority, lazy images low priority | Met | `evidence/tests/functional-test.txt` section 12 |
| INC-14 | Validators 0 errors, axe 0 violations | Met | `evidence/validator/`, `evidence/accessibility/axe-results.txt` |
| INC-14 | Lighthouse limits on every page | Met | 18 of 18 pages meet all limits; LCP at most 1.7s, CLS at most 0.034, TBT at most 84ms (`evidence/lighthouse/summary.txt`, 9 Dec) |
| INC-15 | `src/` root holds only home, error page, server files, `pages/`, `assets/`, `data/` | Met | Folder layout of `src/`, `README.md` "Folder structure" |
| INC-15 | Every page at every folder depth loads without console errors | Met | `evidence/tests/functional-test.txt` section 1, `evidence/tests/link-check.txt` |
| INC-16 | Home, Producers and Events cards built from `src/data/*.json` | Met | `evidence/tests/functional-test.txt` section 8 |
| INC-16 | Error message and "Try again" when the data fails | Met | `evidence/tests/functional-test.txt` section 9 |
| INC-16 | Plan my day and assistant send JSON and show an error for `@fail.test` | Met | `evidence/tests/functional-test.txt` section 10 |
| INC-16 | No internal address points to a missing file | Met | `evidence/tests/link-check.txt` |
| INC-16 | Every photo and the map exist in at least two widths | Met | Files in `src/assets/img/`, `design/ASSETS.md` |
| INC-17 | Profile texts, products, hours, address, directions and contact built from the data | Met | `evidence/tests/functional-test.txt` section 8b |
| INC-17 | Map pins and "Next market" box built from the data | Met | `evidence/tests/functional-test.txt` section 8 |
| INC-17 | Data fails: name, error message and a working "Try again" | Met | `evidence/tests/functional-test.txt` section 9 |
| INC-17 | Same content and layout as the earlier static pages | Met | `evidence/tests/content-compare-inc17.txt`, `evidence/tests/layout-compare-inc17.txt` |
| INC-17 | JSON-LD of every profile agrees with `producers.json` | Met | `evidence/tests/seo-check.txt` |
| INC-18 | AI is used without any setting by the visitor | Met | `evidence/tests/ai-test.txt` (stand-in for Google) |
| INC-18 | No key field or AI settings in the assistant | Met | `evidence/tests/ai-test.txt`, `evidence/tests/functional-test.txt` section 11 |
| INC-18 | The key is never sent to or received by the browser | Met | `evidence/tests/ai-test.txt` |
| INC-18 | Requests not from our pages are refused | Met | `evidence/tests/ai-test.txt` |
| INC-18 | Without a key or when Gemini fails, answers and plans come from the site data | Met | `evidence/tests/ai-test.txt` |
| INC-18 | Real Gemini answers appear with a real key | Met | `evidence/tests/ai-real-key.txt` |
| INC-19 | Inner pages match the Figma layout: backgrounds, profile, events, contact, registration, footer | Met | `design/DESIGN.md`, `evidence/screenshots/` |
| INC-19 | Registration form on its own page with validation and result dialog | Met | `evidence/tests/functional-test.txt` section 5 |
| INC-20 | Event lists, "This week", next market and calendar follow the current date | Met | `evidence/tests/functional-test.txt` sections 4 and 8 |
| INC-21 | Server files in `server/`; the site runs without internet access | Met | `evidence/tests/functional-test.txt` section 14 |
| INC-21 | Large banner photos cropped and smaller | Met | Phone-size banners: 85→51, 81→36, 74→37 and 79→58 kB (`src/assets/img/`) |
| INC-21 | Edge tested; structured data validated; testing protocol written | Met | `evidence/tests/edge-test.txt`, `evidence/validator/schema.txt`, `evidence/testing-protocol.md` |
| INC-22 | Unused and uncited files removed | Met | `evidence/tests/image-check.txt` (every image used), `evidence/README.md` |
| INC-22 | Short, simple comments; behaviour unchanged | Met | `src/assets/js/`, `server/`, `evidence/tests/functional-test.txt` |
| INC-22 | Required structure, no installed packages, no keys | Met | Folder structure in `README.md`, `evidence/tests/secret-check.txt` |
| INC-23 | Pages, lists, forms, planner and chat work by double-click | Met | `evidence/tests/file-test.txt`, `evidence/tests/firefox-file-test.txt` |
| INC-23 | Gemini answers through the server | Met | `evidence/tests/ai-real-key.txt` |
| INC-23 | Data copy matches the JSON files | Met | `evidence/tests/file-test.txt` |
| INC-24 | A measurement in every Lighthouse report; all limits met | Met | `evidence/lighthouse/` (18 reports, 9 Dec), `summary.txt` |
| INC-24 | Events shown in January–March 2027 | Met | `src/data/events.json` (5 events in 2027, weekly market until 18 Dec 2027); `evidence/tests/file-test.txt` |
| INC-24 | No test outputs or repository copies outside `evidence/` | Met | Project root and `design/` folder |
| INC-24 | Newest reports in the `git archive` package | Met | Commit of 9 December 2026 |

## 2. Definition of Done

| ID | Item (short) | Result | Evidence |
| --- | --- | --- | --- |
| DoD-01 | W3C Nu HTML Checker, 0 errors | Met | `evidence/validator/html.txt` (9 Dec: 18 pages, 0 errors, 0 warnings) |
| DoD-02 | W3C CSS Validator, 0 errors | Met | `evidence/validator/css.txt` (9 Dec: 0 errors, 34 warnings) |
| DoD-03 | No console errors | Met | `evidence/tests/functional-test.txt`, `edge-test.txt`, `firefox-test.txt` (18 pages at 320 and 1280px) |
| DoD-04 | No keys or passwords | Met | `evidence/tests/secret-check.txt` |
| DoD-05 | axe / Lighthouse accessibility, 0 errors | Met | `evidence/accessibility/axe-results.txt` (9 Dec: 59 page states, 0 violations); Lighthouse accessibility 100 on all pages |
| DoD-06 | Keyboard only, visible focus | Met | Manual test K1–K10 passed, 9 Dec 2026, Anchal Singh, Chrome 158 (`evidence/accessibility/manual-tests.md`, `evidence/screenshots/manual/`) |
| DoD-07 | Screen reader test | Not met | Not run before submission (`evidence/accessibility/manual-tests.md`); ARIA names, roles and states checked by axe |
| DoD-08 | Contrast ≥ 4.5:1 | Met | Ratios in `design/DESIGN.md`. No axe `color-contrast` violations on 30 Nov. |
| DoD-09 | Reduced motion respected | Met | `src/assets/css/style.css` section 19 (`prefers-reduced-motion: reduce`) |
| DoD-10 | Semantic HTML first, ARIA by APG | Met | Native `<dialog>`, `<details>`, `<nav>`, form labels. Tabs follow the APG pattern (`src/assets/js/main.js`, Tabs section). TC-F11. |
| DoD-11 | No horizontal scrolling from 320px | Met | `evidence/tests/functional-test.txt` section 1 (overflow 0px on all 18 pages) |
| DoD-12 | Works at phone, tablet and desktop widths | Met | `evidence/screenshots/` (30 Nov: 320, 360, 768 and 1280px) |
| DoD-13 | Mobile-first CSS | Met | `evidence/tests/code-checks.txt` |
| DoD-14 | Same computed styles after a CSS refactor | Met | `evidence/tests/css-mobile-first-compare.txt`, `layout-compare-inc16.txt`, `layout-compare-inc17.txt`. INC-19 changed the layout on purpose. |
| DoD-15 | Lighthouse mobile limits | Met | 9 Dec: 18 of 18 pages, Performance 100, LCP ≤ 1.7s, CLS ≤ 0.034, TBT ≤ 84ms (`evidence/lighthouse/summary.txt`) |
| DoD-16 | WebP, srcset, width, height, lazy loading | Met | `evidence/tests/image-check.txt` (HTML), `evidence/tests/functional-test.txt` section 12 (also the cards built from data) |
| DoD-17 | Every image used and listed | Met | `evidence/tests/image-check.txt`, `design/ASSETS.md` |
| DoD-18 | Content data from JSON, `fetch` only in `api.js` | Met | `evidence/tests/code-checks.txt`, `evidence/tests/functional-test.txt` sections 8 and 8b |
| DoD-19 | Endpoints only in `config.js` | Met | `evidence/tests/code-checks.txt`; Google address in `server/gemini.py` |
| DoD-20 | Loading, error and empty states | Met | `evidence/tests/functional-test.txt` sections 2, 3, 9 and 13 |
| DoD-21 | Forms: validation, JSON, success and error | Met | `evidence/tests/functional-test.txt` sections 5 and 10 |
| DoD-22 | Titles, descriptions, h1, lang, canonical, OG | Met | `evidence/tests/seo-check.txt` |
| DoD-23 | JSON-LD valid in validator.schema.org | Met | `evidence/validator/schema.txt` (36 items, 0 errors, 0 warnings) |
| DoD-24 | Pages in the sitemap | Met | `evidence/tests/seo-check.txt` (all except 404, which is `noindex`) |
| DoD-25 | Student notice and authors | Met | TC-F16 |
| DoD-26 | Chrome, Firefox, Safari, Edge | Partly met | Chrome 158, Edge 158 and Firefox 161 pass (30 Nov). Safari not run: no Mac or iPhone in the team (`evidence/testing-protocol.md` TP-M03). |
| DoD-27 | PRD, DoD and AI log updated | Partly met | Some prompts in `AI-LOG.md` are reconstructed |
| DoD-28 | Runs on a clean computer | Partly met | Offline run passed; other-computer test not run (section 4) |
| DoD-29 | Every author can explain the code | Met | Walkthrough completed, confirmed by the authors on 30 November 2026 |
| DoD-30 | LCP image `sizes` matches its real width | Met | `evidence/tests/lcp-check.txt` (phones load the 720px files) |
| DoD-31 | Image priorities set | Met | `evidence/tests/functional-test.txt` section 12, `evidence/tests/code-checks.txt` |
| DoD-32 | Every internal address points to an existing file | Met | `evidence/tests/link-check.txt` (1326 addresses, 0 problems) |
| DoD-33 | Profile JSON-LD agrees with `producers.json` | Met | `evidence/tests/seo-check.txt` |
| DoD-34 | Key only on the server, AI features work without it | Met | `evidence/tests/ai-test.txt` (0 failed checks), `evidence/tests/secret-check.txt` |
| DoD-35 | Event dates follow the current date | Met | `evidence/tests/functional-test.txt` sections 4 and 8 |
| DoD-36 | Works by double-click; data copy matches | Met | `evidence/tests/file-test.txt` (9 Dec: 0 failed checks in Chrome) |
| DoD-37 | Every Lighthouse report holds a measurement, one run after the last change | Met | `evidence/lighthouse/summary.txt` (18 reports, 9 Dec) |
| DoD-38 | Evidence committed and inside `evidence/` | Met | Commit of 9 December 2026; `git status` clean |

## 3. Reflection

Measurable checks were the most useful. The secret scan (DoD-04) found a Gemini API key in a public file. The key was deleted, and only the local server now holds a key. Moving content from HTML to JSON added loading, error and empty states. The style comparison (DoD-14) found three layout errors. The loading limit showed that a high Lighthouse score can hide a slow main photo. A final review corrected 12 missing files, outdated dates and differences from the Figma design.

Each finding became a permanent check in the Definition of Done.

Late in the project, five Lighthouse reports turned out to hold a Chrome error page instead of a measurement, and the newest results were not committed. Both became DoD items (DoD-37, DoD-38).

Open items are photo licences and the remaining manual tests (screen reader, Safari, second computer).

Future projects would benefit from an agreed Definition of Done before development, loading limits for every increment, an AI log kept during the work, and manual tests with a named tester and date.

## 4. Clean-computer test (DoD-28)

Status: **Not run**. Tester: Yati Su. Date: ______________ Computer and system: ______________________

Package: `git archive --format=zip -o ../berounskohub.zip HEAD`. Test computer without earlier copies of the project; instructions from `README.md` only.

| # | Test | Expected | Result |
| --- | --- | --- | --- |
| C1 | ZIP unzipped into an empty folder | `README.md`, `src/`, `evidence/` present; no `.env` | |
| C2 | `python --version` (macOS, Linux: `python3 --version`) | Python 3 (<https://www.python.org/downloads/>) | |
| C3 | "Quick start" from the README | Server address and "AI: off" shown | |
| C4 | <http://localhost:8000> | Home page with products and events | |
| C5 | All pages in the README "Pages" table | Content and photos, no error boxes | |
| C6 | Browser console on reloaded pages | No website errors | |
| C7 | Contact form and Plan my day | Dialog and plan | |
| C8 | "where can I buy goat cheese" in Ask the hub | Answer "From Berounsko Hub listings" | |
| C9 | Ctrl+C in the terminal | Server stops | |

| Screenshot (`evidence/screenshots/manual/`) | File name | Image |
| --- | --- | --- |
| Unzipped folder (C1) | `clean-1-folder.png` | _pending_ |
| Server terminal (C3) | `clean-2-server.png` | _pending_ |
| Home page (C4) | `clean-3-home.png` | _pending_ |
| Producer profile (C5) | `clean-4-profile.png` | _pending_ |
| Console (C6) | `clean-5-console.png` | _pending_ |
| Plan or dialog (C7) | `clean-6-form.png` | _pending_ |
