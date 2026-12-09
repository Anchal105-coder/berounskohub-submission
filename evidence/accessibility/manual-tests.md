# Manual tests: keyboard, screen reader and browsers

Related: DoD-06, DoD-07 and DoD-26.

Status: keyboard test (section 1) **done** on 9 December 2026 by Anchal Singh, all 10 checks passed. Section 2 (screen reader): **Not run**. Section 3 (Safari): **Not run**, no Apple device in the team.

## Setup

| Item | Detail |
| --- | --- |
| Server | `python server/serve.py` (macOS: `python3`) |
| Address | <http://localhost:8000> |
| Zoom | 100% |
| Result values | Pass or Fail, with a short note |
| Screenshots | Folder `evidence/screenshots/manual/`; Windows: Win+Shift+S, macOS: Cmd+Shift+4 |

## 1. Keyboard only

Date: 9 December 2026  Tester: Anchal Singh  Browser and version: Chrome 158.0.8127.108 (Windows 11)

| Item | Detail |
| --- | --- |
| Input | Keyboard only, starting from the address bar |
| Keys | Tab, Shift+Tab, Enter, Space, arrow keys, Escape |
| Checks at each step | Visible blue focus, logical order, focus not hidden |
| 820px width | Developer tools (F12), device toolbar (Ctrl+Shift+M) |

| # | Test | Expected | Result |
| --- | --- | --- | --- |
| K1 | Home: one Tab, then Enter | Skip link appears; focus moves to the content | Pass |
| K2 | Tab through the Home page | Visible focus on every control, nothing hidden | Pass |
| K3 | 820px: menu button with Enter, Tab, Escape | Menu opens and closes; focus returns to the button | Pass |
| K4 | Products: search, "Wine" chip with Space, one filter, sort with arrows | List and count update | Pass |
| K5 | Events tabs: Left, Right, Home, End | Tab and panel change; one tab in the Tab order | Pass |
| K6 | Calendar: Enter on an event day | Events listed below the calendar | Pass |
| K7 | Contact form sent empty | Field errors; focus on the first wrong field | Pass |
| K8 | Correct form sent, then Escape | Dialog with focus on Close; focus returns to Send | Pass |
| K9 | "Ask the hub": open, question, Escape | Focus in the input; answer; focus returns to the button | Pass |
| K10 | Plan my day sent by keyboard | Plan appears with focus on the result | Pass |

| Screenshot | File name | Image |
| --- | --- | --- |
| Skip link (K1) | `k1-skip-link.png` | ![K1](../screenshots/manual/k1-skip-link.png) |
| Focused card or link (K2) | `k2-focus.png` | ![K2](../screenshots/manual/k2-focus.png) |
| Open menu (K3) | `k3-menu.png` | ![K3](../screenshots/manual/k3-menu.png) |
| Focused events tab (K5) | `k5-tabs.png` | ![K5](../screenshots/manual/k5-tabs.png) |
| Form errors (K7) | `k7-form-errors.png` | ![K7](../screenshots/manual/k7-form-errors.png) |
| Dialog (K8) | `k8-dialog.png` | ![K8](../screenshots/manual/k8-dialog.png) |
| Products with filters (K4, extra) | `k4-products.png` | ![K4](../screenshots/manual/k4-products.png) |
| Assistant panel (K9) | `k9-assistant.png` | ![K9](../screenshots/manual/k9-assistant.png) |

## 2. Screen reader

Date: 9 December 2026  Result: **Not run.** The team did not complete the NVDA test before submission. Accessibility is covered by axe (0 violations in 59 page states) and the manual keyboard test (K1–K10 passed).

| Screen reader | Setup and keys |
| --- | --- |
| NVDA (Windows) | Free download: <https://www.nvaccess.org/download/>; Chrome or Firefox. Start Ctrl+Alt+N, stop Insert+Q. Next line: Down arrow. Heading: H. Region: D. Element list: Insert+F7. Spoken text: NVDA menu (Insert+N), Tools, Speech viewer. |
| VoiceOver (Mac) | Safari. On and off: Cmd+F5. Next item: Control+Option+Right arrow. Press: Control+Option+Space. Lists: Control+Option+U. Spoken text: caption panel in VoiceOver Utility, Visuals. |
| VoiceOver (iPhone) | Settings, Accessibility, VoiceOver; Caption Panel for spoken text. Swipe to move, double-tap to press, rotor for headings. |

Expected for each control: name, role and state. Wording differs between screen readers.

| # | Test | Expected announcement | Result |
| --- | --- | --- | --- |
| S1 | Menu button at 820px | "Menu, button, collapsed", then "expanded" | |
| S2 | Products: "Wine" chip with Space | "Wine, toggle button", then "pressed" | |
| S3 | Products: filter change | New count read automatically | |
| S4 | Products: page reload | "Loading products…", then the count | |
| S5 | Events tabs | "Ongoing, tab, selected, 1 of 3" | |
| S6 | Calendar event day | Date, number of events, pressed state | |
| S7 | Empty contact form sent | Invalid field with its message | |
| S8 | Correct form sent | Dialog title and text | |
| S9 | "Ask the hub" question | Answer read automatically | |
| S10 | Plan my day sent | Status messages, ending "Your plan is ready." | |
| S11 | Home headings and regions | One main heading; header, navigation, main and footer | |

| Screenshot of spoken text | File name | Image |
| --- | --- | --- |
| Menu button (S1) | `s1-menu.png` | _pending_ |
| Events tabs (S5) | `s5-tabs.png` | _pending_ |
| Form error (S7) | `s7-form-error.png` | _pending_ |
| Dialog (S8) | `s8-dialog.png` | _pending_ |
| Heading list (S11) | `s11-headings.png` | _pending_ |

## 3. Safari

Date: 9 December 2026  Result: **Not run.** No member of the team has a Mac or an iPhone, so Safari could not be tested. The site was tested in Chrome 158, Edge 158 and Firefox 161 instead (`evidence/tests/`).

| Device | Setup |
| --- | --- |
| Mac | Unzipped project; Terminal in the project folder; `python3 server/serve.py`; <http://localhost:8000>. Keyboard: Safari, Settings, Advanced, "Press Tab to highlight each item". Phone widths: Develop, Responsive Design Mode. |
| iPhone | Computer and phone on the same private Wi-Fi. In `src/`: `python -m http.server 8000 --bind 0.0.0.0`. Phone address: `http://<computer IP>:8000` (IP from `ipconfig`). Server stop: Ctrl+C. AI answers are not available in this setup. |

| Screenshot | File name | Image |
| --- | --- | --- |
| Home | `safari-home.png` | _pending_ |
| Products with a filter | `safari-products.png` | _pending_ |
| Producer profile and map | `safari-profile.png` | _pending_ |
| Events and calendar | `safari-events.png` | _pending_ |
| Form result | `safari-form.png` | _pending_ |

## 4. Browsers (current versions)

| Flow | Test | Chrome | Firefox | Safari | Edge |
| --- | --- | --- | --- | --- | --- |
| Home | Menu and language switch | | | | |
| Products | "Wine", one filter, sort order | | | | |
| Profile | Hours, products and map | | | | |
| Events | Tabs, calendar day, next month | | | | |
| Forms | Empty, correct and `test@fail.test` | | | | |
| Plan my day | Timetable | | | | |
| Ask the hub | "where can I buy goat cheese" | | | | |
| 320px width | No horizontal scrolling | | | | |

Browser versions: Chrome ____ Firefox ____ Safari ____ Edge ____
