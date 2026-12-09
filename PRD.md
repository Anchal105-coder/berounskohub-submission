# Berounsko Hub – Product Requirements Document

| | |
| --- | --- |
| Product | Berounsko Hub, a guide to local food and craft producers in okres Beroun |
| Team | Group 4: Akhin Asokan Nair, Yati Su, Satyam Dwivedi, Anchal Singh |
| Course | Internet Technologies (Client Side), ČZU Prague |
| Status | Final for Part 2 (front-end). Backend next semester. |
| Last update | 9 December 2026 |
| Related | [DoD.md](DoD.md), [AI-LOG.md](AI-LOG.md), [EVALUATION.md](EVALUATION.md), [design/DESIGN.md](design/DESIGN.md) |

## 1. Problem and goal

Many small producers in the Beroun district have no website, and visitors from Prague do not know where or when to buy from them.

**Goal:** one website for finding local products and producers, buying times and places, and day trips. Producers can request a free listing.

**Target users**

- Day-trippers from Prague, mostly on phones
- Local shoppers
- Producers

**Success measures**

- Where to buy a product is found within 3 clicks from Home.
- Every page meets WCAG 2.2 AA and Lighthouse mobile Performance ≥ 90.

## 2. Technical scope

| Decision | Choice | Reason |
| --- | --- | --- |
| Stack | HTML5, CSS3, JavaScript (ES2017); no framework or build step | Content site, small code (about 59 kB, about 16 kB gzipped, on every page), easy to explain. `agents.js` and `assistant.js` load only when used. |
| Libraries | None | No outside accessibility risk; widgets follow ARIA patterns |
| CSS | One mobile-first stylesheet with Flexbox, Grid and Figma tokens | Responsive design |
| Data | JSON in `src/data/`, loaded through `src/assets/js/api.js`; pages opened by double-click use the copy `src/data/offline.js` | Same module for a future backend; works without a server |
| Configuration | All addresses in `src/assets/js/config.js` | One place to change |
| Forms | Own validation; JSON to a mock endpoint | Ready for a backend |
| Third-party services | Open-Meteo (weather); Google Gemini (AI) through the local server | Works without a key |
| Fonts and images | Self-hosted WOFF2; WebP with `srcset` | Loading speed |
| Browsers | Current Chrome, Firefox, Safari and Edge | Wide support |
| Hosting | Static files, opened directly or served; one endpoint (`/api/gemini`) in `server/` for AI | `.htaccess` prepared for Apache |

Stack changes are recorded in section 7.

## 3. Pages

18 pages with a shared header, navigation and footer: Home (EN, CS), Products, Producers, 8 profiles, Events, Contact Us, Register your business, Plan my day, Privacy policy, 404.

- **Forms:** contact, registration, event request, Plan my day
- **Data lists:** products, producers, events and calendar
- **Interactive parts:** tabs, dialog, menu, filters, calendar, chat assistant

## 4. Requirements

### Functional requirements

| ID | Requirement |
| --- | --- |
| FR1 | Shared navigation on every page: header menu (disclosure button below 961px), bottom bar on phones, active page marked with `aria-current`. |
| FR2 | Search from Home opens Products filtered by the search words. Category tiles open Products filtered by category. |
| FR3 | Products: the list is loaded from JSON and can be searched, filtered (category, area, how to buy, extras) and sorted. The filter state is kept in the URL. |
| FR4 | Producers: search (also without accents), type filter, district map with numbered pins. |
| FR5 | Producer profile: products, opening hours with today marked, address, directions, contact. |
| FR6 | Events: tabs (ongoing, future, past) following the APG pattern, deep links (`events.html#id`) open the right tab, and a month calendar loaded from JSON. |
| FR7 | Event request form with validation and a result dialog. |
| FR8 | Contact form on Contact Us and business registration form on its own page, with validation, privacy consent and a result dialog. |
| FR9 | The header says the site is a student project for teaching only. The first page lists all authors. |
| FR10 | A Czech version of Home, with a language switch. |
| FR11 | Plan my day: timetable by date, station, length and interests, checked against opening hours and travel time; AI optional. |
| FR12 | Chat assistant with answers from site data and links to site pages; AI optional, with no visitor settings. |

### Non-functional requirements

| ID | Requirement |
| --- | --- |
| NFR1 | Mobile-first responsive layout, no horizontal scrolling from 320px |
| NFR2 | WCAG 2.2 AA, semantic HTML first |
| NFR3 | Valid HTML and CSS |
| NFR4 | Clear structure, README, no secrets |
| NFR5 | Lighthouse mobile Performance ≥ 90, LCP ≤ 2.5s, CLS ≤ 0.1, TBT ≤ 200ms |
| NFR6 | Data from JSON through one data module, with loading, error and empty states |
| NFR7 | One configuration file for endpoints. Forms send JSON to a mock endpoint. |
| NFR8 | Unique titles and descriptions, one h1, canonical, Open Graph, JSON-LD, sitemap, robots |

## 5. Increments

Status values: **Done**, **Done with notes** (open points remain), **Planned**.

### INC-1 Design system and page shell (FR1, FR9, NFR1)

*User story:* As a visitor, I want the same clear navigation on every page, so that I never get lost.

Acceptance criteria:
- When I open any of the 17 pages at 1440px, then I see the same header menu (Home, Products, Producers, Events, Contact Us) with the current page marked.
- When the window is 820px wide and I press the menu button, then the menu opens, and when I press Escape, then it closes and focus returns to the button.
- When the window is 390px wide, then a bottom bar with 5 links stays at the bottom of the screen.
- When I open any page, then the header says the site is a student project for teaching only.

Status: **Done**. Evidence: TC-F01–F03, TC-F16 in `evidence/earlier-tests-2026-11-23/protocol-results.json`.

### INC-2 Home page and search (FR2, FR9)

*User story:* As a day-tripper, I want to search for a product from the first page, so that I quickly see who sells it.

Acceptance criteria:
- When I type "cheese" in the Home search and press Enter, then Products opens with only the matching products.
- When I click the Wine tile, then Products opens with the Wine category selected.
- When I open Home, then I see the names of all four authors.

Status: **Done**. Evidence: TC-F04, TC-F05, TC-F16.

### INC-3 Products with filters (FR3, NFR6)

*User story:* As a visitor, I want to filter products by area and by how I can buy them, so that I find what fits my trip.

Acceptance criteria:
- When Products opens, then I briefly see "Loading products…", and then 12 products loaded from `src/data/products.json`.
- When I tick "Beroun" and "Pick-up box", then only matching products are shown and the count changes. When I press "Clear all filters", then all 12 come back.
- When I choose "Price, high to low", then the most expensive product is first.
- When no product matches, then I see "No products match these filters".
- When the data cannot be loaded, then I see an error message and a "Try again" button.

Status: **Done** (data loading added in INC-12). Evidence: TC-F06–F08, `evidence/tests/functional-test.txt`.

### INC-4 Producers and profiles (FR4, FR5)

*User story:* As a visitor, I want to see where a producer is and when it is open, so that I can plan my visit.

Acceptance criteria:
- When I search "nizbor" (without the accent), then Hliněná dílna in Nižbor is shown.
- When I open a producer profile, then I see the opening hours with today marked, the address and a directions link.

Status: **Done**. Evidence: TC-F09, TC-F10.

### INC-5 Events, tabs and calendar (FR6)

*User story:* As a visitor, I want to see what is happening on a given day, so that I can choose when to come.

Acceptance criteria:
- When I press the Right arrow on the "Ongoing" tab, then the next tab is selected and its panel is shown.
- When I open `events.html#vinobrani`, then the "Past" tab opens and scrolls to the event.
- When I go to the next month and click 6 December, then the pottery workshop is listed under the calendar.
- When the event data cannot be loaded, then the calendar says so and points to the tabs.

Status: **Done** (calendar data moved to JSON in INC-12). Evidence: TC-F11, TC-F12, `evidence/tests/functional-test.txt`.

### INC-6 Forms and dialog (FR7, FR8, NFR7)

*User story:* As a producer, I want to register my business online, so that I can be listed without calling anyone.

Acceptance criteria:
- When I send a form with empty required fields, then an error appears under each field and focus moves to the first one.
- When I enter a wrong email, then I see "Enter an email address like name@example.cz".
- When the form is valid, then the button shows "Sending…", the data is sent as JSON to the mock endpoint, and a "Thank you!" dialog opens.
- When the server answers with an error (email ending in `@fail.test`), then a "Sorry!" dialog explains that the message was not sent.
- When I close the dialog with Escape, then focus returns to the Send button.

Status: **Done** (JSON body, sending state and error dialog added in INC-12). Evidence: TC-F13, TC-F14, `evidence/tests/functional-test.txt`.

### INC-7 Czech home page (FR10)

*User story:* As a Czech visitor, I want the first page in Czech.

Acceptance criteria:
- When I click "CZ" in the language switch, then `src/pages/index-cs.html` opens with `lang="cs"` and Czech text.

Status: **Done**. Evidence: TC-F15.

### INC-8 Plan my day (FR11)

*User story:* As a day-tripper, I want a suggested timetable for my day, so that I don't arrive when a farm shop is closed.

Acceptance criteria:
- When I choose a Saturday, Beroun station and the interests dairy and nature, and press the button, then a plan with 3–4 stops appears, each inside its opening hours.
- When the server has no Gemini key, then the rule-based planner makes the plan.
- When Gemini returns a plan that breaks opening hours, then the checker finds the problem and the plan is fixed or replaced.

Status: **Done**. Evidence: `evidence/earlier-tests-2026-11-23/agents-test.txt`, `evidence/tests/functional-test.txt`, `evidence/tests/refactor-check.txt` (10,720 planner cases).

### INC-9 Chat assistant (FR12)

*User story:* As a visitor, I want to ask a quick question, such as where to buy goat cheese, and get an answer with a link.

Acceptance criteria:
- When I open "Ask the hub" and ask "where can I buy goat cheese", then the answer names Farma Pod Skalou and links to its profile.
- When Gemini is unavailable or the server has no key, then the answer comes from the site's data and says so.
- When I press Escape, then the panel closes and focus returns to the button.

Status: **Done**. Evidence: `evidence/earlier-tests-2026-11-23/assistant-test.txt`, `evidence/tests/functional-test.txt`.

### INC-10 Accessibility, performance and SEO pass (NFR2, NFR3, NFR5, NFR8)

*User story:* As a visitor using a keyboard, screen reader or slow phone, I want the site to work as well for me as for everyone else.

Acceptance criteria:
- When I run axe on every page at 390, 820 and 1440px, then there are 0 violations.
- When I validate every page with the W3C Nu checker, then there are 0 errors.
- When I run Lighthouse mobile on every page over http, then Performance is ≥ 90.
- When I run the SEO check, then every page has a unique title and description, one h1, canonical and Open Graph tags.

Status: **Done** (26 November 2026; speed completed 9 December 2026). Validators and axe: no errors. SEO check passed. Speed: see INC-14. Evidence: `evidence/validator/`, `evidence/accessibility/axe-results.txt`, `evidence/lighthouse/summary.txt`.

### INC-11 Clean code style

*User story:* As a team member, I want code I can read and explain at the defence.

Acceptance criteria:
- When I open any JavaScript file, then it uses `const`/`let`, readable names, small functions and short comments.
- When the restyled code is compared with the old code, then the behaviour is the same.

Status: **Done** (26 November 2026). Evidence: `evidence/tests/refactor-check.txt`.

### INC-12 Data module, mobile-first CSS and documents

*User story:* As an assessor, I want a complete submission, so that every item can be checked.

Acceptance criteria:
- When I search the JavaScript for `fetch(`, then it appears only in `src/assets/js/api.js`, and all endpoints are in `src/assets/js/config.js`.
- When I block `products.json` or `events.json`, then the page shows an error state instead of breaking.
- When I run `python evidence/tools/secret-check.py`, then no keys are found.
- When I read `src/assets/css/style.css`, then the base styles are for phones and the media queries use `min-width` only.
- When the old and new stylesheets are compared at 14 widths from 320 to 1440px, then the layout is the same.
- When I open the ZIP, then README, PRD, DoD, AI-LOG, EVALUATION, `design/` and `evidence/` are there.

Status: **Done** (26 November 2026). Evidence: `evidence/tests/`.

### INC-13 Assistant AI settings, bug fix and submission layout (FR12)

*User story:* As a tester, I want to switch the AI on without editing files, so that I can try it with my own key and no key ends up in the project.

Acceptance criteria:
- (Replaced by INC-18) When I open "Ask the hub", open "AI settings", paste a key and press "Save key", then I see "Key saved. AI answers are on." and the key is stored only in my browser.
- (Replaced by INC-18) When I press "Remove key", then the key is deleted.
- When I ask "city of France", then the assistant does not answer with a thank-you phrase.
- When I unzip the project, then the website is in `src/` and the documents are in the root.

Status: **Done** (26 November 2026). Evidence: `evidence/tests/functional-test.txt`, `evidence/tests/secret-check.txt`. The AI answer with a real key was tried in INC-18.

### INC-14 Performance and complete evidence (NFR2, NFR3, NFR5)

*User story:* As a visitor on a slow phone, I want the main photo to appear quickly.

Acceptance criteria:
- When a page loads on mobile, then the main image is requested with high priority and lazy images below it with low priority.
- When I run the W3C validators and axe on all pages, then there are 0 errors and 0 violations.
- When I run Lighthouse mobile on every page, then Performance is at least 90, LCP at most 2.5s, CLS at most 0.1 and TBT at most 200ms.

Status: **Done** (9 December 2026). The 30 November run had LCP above 2.5s on 8 of 17 pages; after the image fixes, the INC-24 run meets every limit on all 18 pages (LCP at most 1.7s). Evidence: `evidence/lighthouse/summary.txt`.

### INC-15 Clear folder structure

*User story:* As a team member, I want pages, assets and data in separate folders, so that I find a file quickly.

Acceptance criteria:
- When I open `src/`, then its root holds only the home page, the error page, the server files and the folders `pages/`, `assets/` and `data/`.
- When I open any page at any folder depth, then its styles, scripts and images load and the console has no errors.

Status: **Done** (26 November 2026). Evidence: `evidence/tests/functional-test.txt` section 1, `evidence/tests/link-check.txt`.

### INC-16 Completeness check

*User story:* As an assessor, I want the lists to come from data and the forms to send data, so that a backend can be connected next semester.

Acceptance criteria:
- When I open a home page, Producers or Events, then the cards are built from `src/data/*.json`.
- When that data cannot be loaded, then each list shows an error message and a "Try again" button.
- When I send Plan my day or a question to the assistant, then it is sent as JSON to its endpoint in `config.js`, and a text containing `@fail.test` shows an error message while I still get a plan or an answer.
- When I run `python evidence/tools/link-check.py`, then no internal address points to a missing file.
- When I look in `src/assets/img/`, then every photo and the map exist in at least two widths.

Status: **Done** (30 November 2026). Evidence: `evidence/tests/functional-test.txt` sections 8–10, `evidence/tests/link-check.txt`, `evidence/tests/layout-compare-inc16.txt`.

### INC-17 Producer profiles from data (FR4, FR5)

*User story:* As a producer, I want my profile to be filled from my data record, so that a change in my hours or products is written in one place.

Acceptance criteria:
- When I open a producer profile, then its tags, texts, products, opening hours with today marked, address, directions and contact are built from `src/data/*.json`.
- When I open the Producers page, then the map pins and the "Next market" box are built from the data too.
- When the data cannot be loaded, then I still see the producer's name, an error message and a "Try again" button that loads the profile.
- When the new pages are compared with the earlier static pages, then the content and the layout are the same.
- When I run `python evidence/tools/seo-check.py`, then the search data (JSON-LD) of every profile agrees with `producers.json`.

Status: **Done** (30 November 2026). Evidence: `evidence/tests/functional-test.txt` sections 8, 8b, 9 and 13, `evidence/tests/content-compare-inc17.txt`, `evidence/tests/layout-compare-inc17.txt`, `evidence/tests/seo-check.txt`.

### INC-18 AI works for every visitor, the key stays on the server (FR11, FR12)

*User story:* As a visitor, I want the AI answers to work from the start, so that I never have to find or enter a key.

Acceptance criteria:
- When the server has a key and I ask the assistant or press Plan my day, then AI is used without any setting from me.
- When I open "Ask the hub", then there is no key field and there are no AI settings.
- When I look at everything my browser sends and receives, then the key is not in it.
- When another website, or a request that does not come from our pages, calls `/api/gemini`, then it is refused.
- When there is no key or Gemini fails, then I still get an answer or a plan from the site's data.
- When the server has a real key, then Gemini's answers appear on the site.

Status: **Done with notes** (30 November 2026). Evidence: `evidence/tests/ai-test.txt`, `evidence/tests/secret-check.txt`, `evidence/tests/ai-real-key.txt`. Faster models are tried first because `gemini-3.6-flash` did not answer in time.

### INC-19 Design alignment with the Figma prototype (FR5, FR8)

*User story:* As a visitor, I want the website to look like the approved design, so that it is consistent and easy to read.

Acceptance criteria:
- When I open an inner page, then it has the soft photo background, glass panels and one-line footer of the design.
- When I open a producer profile, then the second photo is in the header and the visit details are in one "Visit / buy" panel with the seven days of the week.
- When I open Events, then the tabs are underlined and the events are compact rows; when I open Contact Us, then the section links are in the header and the photo cards match the design.
- When I press "Register your business", then a separate registration page opens.

Status: **Done** (30 November 2026). Evidence: `design/DESIGN.md`, `evidence/screenshots/`, `evidence/tests/functional-test.txt`.

### INC-20 Dates follow the current date (FR6, FR2)

*User story:* As a visitor, I want to see only dates that are still ahead, so that I do not plan for an event that is over.

Acceptance criteria:
- When I open the site, then the event tabs, "This week", the next market and the calendar are worked out from today's date.
- When an event is over, then it is listed under Past and producer profiles no longer invite visitors to it.

Status: **Done** (30 November 2026). Evidence: `evidence/tests/functional-test.txt` sections 4 and 8.

### INC-21 Release preparation

*User story:* As an assessor, I want a clear package with a test protocol, so that every result can be checked.

Acceptance criteria:
- When I look at the project, then the server files are in `server/` and the site runs without internet access.
- When I open a profile with a large header photo, then a smaller, cropped banner is loaded.
- When I read `evidence/testing-protocol.md`, then each test has steps, expected and actual results, date and tester.
- When the structured data is validated, then there are no errors, and the main flows pass in Edge.
- When Lighthouse is run again, then the limits of INC-14 are met.

Status: **Done** (30 November 2026; speed measured again in INC-24 on 9 December 2026). Evidence: `evidence/testing-protocol.md`, `evidence/lighthouse/summary.txt`.

### INC-22 Final clean-up

*User story:* As an assessor, I want a package that holds only what the project needs, with code that is easy to read.

Acceptance criteria:
- When I look through the project, then files that nothing uses or cites are gone.
- When I open a script, then its comments are short and simple, and its behaviour is unchanged.
- When I compare the folders with the required structure, then every required document and folder is present, with no installed packages and no keys.

Status: **Done** (30 November 2026). Evidence: `evidence/tests/image-check.txt`, `evidence/tests/functional-test.txt`, `evidence/tests/secret-check.txt`.

### INC-23 The site works with and without a server (FR3, FR11, FR12)

*User story:* As an assessor, I want to open the site by double-click or through the server, so that I can check it in either way.

Acceptance criteria:
- When I open `src/index.html` by double-click, then pages, images, links, lists, forms, the planner and the chat work.
- When I use the site through the server with a key, then Gemini answers the chat and Plan my day.
- When the data copy is compared with the JSON files, then they are the same.

Status: **Done** (1 December 2026). Evidence: `evidence/tests/file-test.txt`, `evidence/tests/firefox-file-test.txt`, `evidence/tests/functional-test.txt`, `evidence/tests/ai-real-key.txt`.

### INC-24 Release fixes and current evidence (FR6, NFR5)

*User story:* As an assessor, I want every report in the package to be complete and current, so that I can check each result.

Acceptance criteria:
- When I open any report in `evidence/lighthouse/`, then it contains a measurement, and all 18 pages meet Performance ≥ 90, LCP ≤ 2.5s, CLS ≤ 0.1 and TBT ≤ 200ms.
- When I open Events between January and March 2027, then the Ongoing or Future tab and the calendar still show events.
- When I look at the project root and `design/`, then there are no test outputs or copies of the repository there.
- When I unzip the package made with `git archive`, then the newest reports are included.

Status: **Done** (9 December 2026). Evidence: `evidence/lighthouse/summary.txt` (18 of 18 pages within the limits), `evidence/tests/file-test.txt`, `evidence/tests/lcp-check.txt`, `evidence/accessibility/axe-results.txt`.

## 6. Out of scope (next semester)

- Backend for forms, registration review and event requests
- Live Mapy.cz maps and routes
- Public AI endpoint with a request limit

## 7. Decisions and changes log

| Date | Decision or change | Reason |
| --- | --- | --- |
| Start | Plain HTML, CSS and JavaScript | Small, simple code |
| Start | Static producer profiles | SEO and loading speed |
| Start | Breakpoints 381, 768 and 961px | Phone, tablet and desktop design |
| Start | AI as an optional extra with a fallback | Works without key or internet |
| 26 Nov 2026 | Code restyled for readability | Easy to explain |
| 26 Nov 2026 | API key removed from the code; read from browser storage | Exposed key |
| 26 Nov 2026 | Data module `api.js` and configuration `config.js` | Ready for a backend |
| 26 Nov 2026 | List, calendar, planner and assistant data moved to JSON | Content separate from pages |
| 26 Nov 2026 | Loading, error and empty states; form result dialog | Clear feedback |
| 26 Nov 2026 | Mobile-first CSS rewrite, layout unchanged | Phones first |
| 26 Nov 2026 | SVG logo and design sources | Branding |
| 26 Nov 2026 | Correct banner `sizes` | Larger files loaded on phones |
| 26 Nov 2026 | Unused photo removed | Smaller package |
| 26 Nov 2026 | Image loading priorities | Faster main photo |
| 26 Nov 2026 | Local server with compression | Realistic speed tests |
| 26 Nov 2026 | AI key settings in the assistant panel | AI testing without keys in files |
| 26 Nov 2026 | Whole-word matching in the assistant | "city of france" matched a thank-you phrase |
| 26 Nov 2026 | Evidence folder | Submission structure |
| 26 Nov 2026 | `pages/` and `assets/` folders | Clear structure |
| 30 Nov 2026 | Home, producer and event cards from JSON | Content separate from pages |
| 30 Nov 2026 | Profiles, map pins and next market from JSON; replaces static profiles | Title, metadata and header stay in HTML |
| 30 Nov 2026 | Planner and assistant send JSON | Ready for a backend |
| 30 Nov 2026 | 12 missing image links repaired; link check added | Broken links |
| 30 Nov 2026 | Gemini key on the server; AI settings removed | No key needed by visitors |
| 30 Nov 2026 | Exposed Gemini key deleted (confirmed by the authors) | Security |
| 30 Nov 2026 | Figma alignment; separate registration page | Match the design |
| 30 Nov 2026 | Dates from the current date | Past events shown as coming |
| 30 Nov 2026 | `server/` folder; cropped banner photos | Clear structure and speed |
| 1 Dec 2026 | Relative page addresses and a data copy for double-click use | The site is checked without a server |
| 9 Dec 2026 | Lighthouse measured again for all 18 pages in a clean browser profile | Five reports held a Chrome error page; two older reports were above the CLS limit |
| 9 Dec 2026 | Five example events for January–March 2027; weekly market until December 2027 | The sample events ended on 23 December 2026 |
| 9 Dec 2026 | Test outputs moved into `evidence/tests/`; stray `design/.git` removed; DoD-37 and DoD-38 added | Newest results were outside `evidence/` and not committed |
