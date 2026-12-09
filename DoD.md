# Berounsko Hub – Definition of Done

An increment is **done** when every item is answered **yes** for the pages it changes. Items are added when a problem shows a gap. Commands run in the project root.

## Code validity

| ID | Question (yes / no) | Verification | Added |
| --- | --- | --- | --- |
| DoD-01 | Does every HTML page pass the W3C Nu HTML Checker with 0 errors? | `python evidence/tools/w3c-validate.py`, result in `evidence/validator/html.txt` | Start |
| DoD-02 | Does the stylesheet pass the W3C CSS Validator with 0 errors? | Same script, result in `evidence/validator/css.txt` | Start |
| DoD-03 | Is the browser console free of errors on every page? | Browser console; `evidence/tools/functional-test.js` | Start |
| DoD-04 | Is the JavaScript free of keys, passwords and personal data? | `python evidence/tools/secret-check.py` finds nothing | INC-12: an API key was found in the code |
| DoD-34 | Does the Gemini key stay on the server, and do AI features work without it? | `node evidence/tools/ai-test.js` with 0 failed checks; secret check finds no key or `.env` | INC-18: key moved to the server |

## Accessibility (WCAG 2.2 AA)

| ID | Question (yes / no) | Verification | Added |
| --- | --- | --- | --- |
| DoD-05 | Does axe report 0 errors on every page? | `node evidence/tools/axe-test.js`, result in `evidence/accessibility/axe-results.txt` | Start |
| DoD-06 | Does every function work by keyboard, with a visible focus ring? | Manual test, `evidence/accessibility/manual-tests.md` | Start |
| DoD-07 | Does a screen reader announce menu, tabs, calendar, filters, dialog and assistant correctly? | Manual NVDA or VoiceOver test, same file | Start |
| DoD-08 | Is text contrast at least 4.5:1 (3:1 for borders and focus rings)? | Colour pairs in `design/DESIGN.md`; axe contrast rule | Start |
| DoD-09 | Is motion off with `prefers-reduced-motion: reduce`? | Browser reduced-motion emulation | Start |
| DoD-10 | Is HTML used first, with ARIA only where needed (APG patterns)? | Code review of tabs, dialog and menu | Start |

## Responsive design

| ID | Question (yes / no) | Verification | Added |
| --- | --- | --- | --- |
| DoD-11 | Is there no horizontal scrolling or cut-off content from 320px? | Functional test width check; browser check | Start |
| DoD-12 | Does the layout work at phone, tablet and desktop widths? | Screenshots in `evidence/screenshots/` | Start |
| DoD-13 | Is the CSS mobile-first? | Only `min-width`, reduced-motion and print media queries | INC-12: desktop-first queries found |
| DoD-14 | Do computed styles stay the same after a CSS refactor, unless a change is planned? | `evidence/tools/style-compare.js` before and after | INC-12: 3 wrong values found |

## Performance

| ID | Question (yes / no) | Verification | Added |
| --- | --- | --- | --- |
| DoD-15 | Does Lighthouse mobile show Performance ≥ 90, LCP ≤ 2.5s, CLS ≤ 0.1 and TBT ≤ 200ms on every page, over http? | `bash evidence/tools/lighthouse-all.sh`, reports in `evidence/lighthouse/` | Start |
| DoD-16 | Are photos WebP with `srcset`, `width` and `height`, lazy loaded below the fold? | `python evidence/tools/image-check.py` | Start |
| DoD-17 | Is every image used and listed in `design/ASSETS.md`? | `python evidence/tools/image-check.py` | INC-12: an unused photo found |
| DoD-30 | Does `sizes` of the largest image match its displayed width? | `node evidence/tools/lcp-check.js`; browser inspection | INC-12: LCP above 2.5s on 7 pages |
| DoD-31 | Is the main image high priority and are lazy images low priority? | Lighthouse; functional test | INC-14: lower photos slowed the main photo |
| DoD-37 | Does every Lighthouse report contain a measurement (no runtime error), with all reports from one run after the last change? | `evidence/lighthouse/summary.txt`; open each report | INC-24: five reports held a Chrome error page |

## Data and backend readiness

| ID | Question (yes / no) | Verification | Added |
| --- | --- | --- | --- |
| DoD-18 | Is content data loaded from `src/data/*.json`, with `fetch` only in `src/assets/js/api.js`? | Code search for `fetch(`; functional test | INC-12: product list typed into HTML |
| DoD-19 | Are all endpoints and API addresses in `src/assets/js/config.js`? | Code search for addresses | INC-12 |
| DoD-20 | Does every data view have loading, error and empty states? | Functional test with blocked and empty data | INC-12 |
| DoD-35 | Do event lists, "This week", next market and calendar follow the current date? | Functional test, sections 4 and 8 | INC-20: past events shown as coming |
| DoD-36 | Does the site work when opened by double-click, with the data copy matching the JSON files? | `node evidence/tools/file-test.js` with 0 failed checks | INC-23: use without a server |
| DoD-21 | Do forms validate, send JSON and show success and error messages? | Manual test and functional test, including `@fail.test` | Start; extended in INC-12 |
| DoD-33 | Does each profile's JSON-LD agree with `producers.json`? | `python evidence/tools/seo-check.py` | INC-17: details stored in two places |

## Files and links

| ID | Question (yes / no) | Verification | Added |
| --- | --- | --- | --- |
| DoD-32 | Does every internal address point to an existing file with the same letter case? | `python evidence/tools/link-check.py` with 0 problems | INC-16: 12 missing image links |

## SEO and identity

| ID | Question (yes / no) | Verification | Added |
| --- | --- | --- | --- |
| DoD-22 | Does every page have a unique title and description, one h1, ordered headings, `lang`, canonical URL and Open Graph tags? | `python evidence/tools/seo-check.py` | Start |
| DoD-23 | Is the JSON-LD valid? | `python evidence/tools/schema-validate.py` (validator.schema.org) | Start |
| DoD-24 | Is every page except 404 in `src/sitemap.xml`? | `python evidence/tools/seo-check.py` | Start |
| DoD-25 | Does the header show the student notice, and does the first page list all authors? | Manual check | Start |

## Process

| ID | Question (yes / no) | Verification | Added |
| --- | --- | --- | --- |
| DoD-26 | Do pages work in current Chrome, Firefox, Safari and Edge? | Functional and Firefox tests; manual browser test | Start |
| DoD-27 | Are the PRD, DoD and AI log up to date? | Document review | Start |
| DoD-28 | Does the site run on a clean computer using only the README? | Test on another computer | Start |
| DoD-29 | Can every author explain the changed code? | Team walkthrough | Start |
| DoD-38 | Is every evidence file committed and stored in `evidence/`, so that the ZIP made by `git archive` holds the newest results? | `git status` shows nothing to commit; no test output in the root or `design/` | INC-24: new reports were not committed |
