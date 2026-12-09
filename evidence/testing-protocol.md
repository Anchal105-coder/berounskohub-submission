# Testing protocol

| | |
| --- | --- |
| Product | Berounsko Hub, front-end |
| Tester | Yati Su |
| Test date | 30 November, 1 December and 9 December 2026 (automated cases) |
| Environment | Windows 11, local server; Chrome 158, Edge 158, Firefox 161 (headless) |

Automated cases use the scripts in `evidence/tools/`. Manual cases are marked **Not run** until completed. Results are laboratory results.

## 1. Automated cases

| ID | Area | Test | Expected | Actual | Result |
| --- | --- | --- | --- | --- | --- |
| TP-01 | Browsers | 18 pages at 320 and 1280px in three browsers | No console errors or horizontal scrolling | 36 of 36 clean in each browser (Chrome rerun 9 Dec) | Pass |
| TP-02 | Product list | List, filter and empty search | 12 products, filtered list, empty message | As expected | Pass |
| TP-03 | Error states | Product and event data blocked | Error messages | Shown | Pass |
| TP-04 | Calendar | Events page | Calendar from data, next event day selected | 9 event days in December, 5 December selected | Pass |
| TP-05 | Contact form | Empty, valid and failing input | Field errors, success and error dialogs | As expected | Pass |
| TP-06 | Registration form | Empty and valid input | Field errors, success dialog | As expected | Pass |
| TP-07 | Assistant without AI | Goat cheese question | Answer with a link | Farma Pod Skalou, 1 link | Pass |
| TP-08 | Plan my day without AI | Form sent | Timetable | 4 stops | Pass |
| TP-09 | Lists and dates | Producers, Events, home pages | Data content sorted by current date | 8 producers; 3 ongoing, 5 past, 6 future events (9 Dec, with the 2027 events) | Pass |
| TP-10 | Profiles | 8 profiles | Complete details, today marked | All complete | Pass |
| TP-11 | Loading failures | Data blocked, then retry | Error, then content | As expected | Pass |
| TP-12 | Sent data | Planner and assistant, also `@fail.test` | JSON sent, failure message | As expected | Pass |
| TP-13 | AI key | Assistant panel | No key field | None | Pass |
| TP-14 | Images | All pages | Priorities set, no broken images | No broken images | Pass |
| TP-15 | Empty data | Empty lists | Empty messages | Shown | Pass |
| TP-16 | Offline | Internet addresses blocked | Local pages and fonts load | As expected | Pass |
| TP-17 | AI server | Stand-in for Google | Key stays on server; fallback works | 33 checks passed | Pass |
| TP-18 | AI with real key | 3 questions and 1 plan through the server | AI answers and plan | Received (1 December) | Pass |
| TP-19 | Accessibility | axe, all pages and states | No violations | 59 states, 0 violations (9 Dec) | Pass |
| TP-20 | HTML validity | W3C Nu Checker | 0 errors | 0 errors, 0 warnings on 18 pages (9 Dec) | Pass |
| TP-21 | CSS validity | W3C CSS Validator | 0 errors | 0 errors, 34 warnings | Pass |
| TP-22 | SEO | SEO check | Complete metadata and sitemap | 18 pages correct | Pass |
| TP-23 | Structured data | validator.schema.org | 0 errors | 36 items, 0 errors, 0 warnings | Pass |
| TP-24 | Links | Link check | No missing files | 1326 addresses, 0 problems (9 Dec) | Pass |
| TP-25 | Image files | Image check | Correct formats and sizes | 0 problems | Pass |
| TP-26 | Secrets | Submission files | No keys, no `.env` | None | Pass |
| TP-27 | Speed | Lighthouse on all 18 pages after the latest changes | Limits met | 18 of 18 pages; Performance 100, LCP ≤ 1.7s, CLS ≤ 0.034, TBT ≤ 84ms (9 Dec) | Pass |
| TP-28 | Double-click use | All pages and main features opened from disk in Chrome, Edge and Firefox | Pages and features work | No failed checks (Chrome rerun 9 Dec with the 2027 events) | Pass |

## 2. Manual cases

| ID | Area | Test | Expected | Tester | Date | Result |
| --- | --- | --- | --- | --- | --- | --- |
| TP-M01 | Keyboard | K1–K10, `accessibility/manual-tests.md` | Full keyboard use, visible focus | Anchal Singh | 9 Dec 2026 | Pass (10 of 10, screenshots in `screenshots/manual/`) |
| TP-M02 | Screen reader | S1–S11, same file | Correct names, roles and states | – | 9 Dec 2026 | Not run: not completed before submission |
| TP-M03 | Safari | Section 3, same file | Main flows work | – | 9 Dec 2026 | Not run: no Mac or iPhone in the team |
| TP-M04 | Other computer (DoD-28) | C1–C9, `../EVALUATION.md` section 4 | Runs using the README only | Yati Su | | Not run |
| TP-M05 | Design | Pages against Figma at three widths | Differences as listed in `../design/DESIGN.md` | Yati Su | | Not run |

## 3. Earlier test round

28 cases passed on 23 November 2026, before later changes: `earlier-tests-2026-11-23/protocol-results.json`.
