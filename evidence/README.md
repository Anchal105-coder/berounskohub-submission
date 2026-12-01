# Evidence

All results are laboratory results from local test runs.

| Folder / file | Content |
| --- | --- |
| `testing-protocol.md` | Test cases, results, date and tester |
| `lighthouse/` | Lighthouse mobile reports and summary (30 Nov, before the latest layout changes) |
| `validator/` | HTML, CSS and structured data results |
| `accessibility/axe-results.txt` | axe results: all pages at 3 widths and 5 states |
| `accessibility/manual-tests.md` | Keyboard, screen reader and browser test sheets |
| `tests/functional-test.txt` | Chrome: console, overflow, data, states, forms, assistant, planner, images, offline |
| `tests/edge-test.txt` | Same test in Edge |
| `tests/firefox-test.txt` | Console, overflow and main flows in Firefox |
| `tests/file-test.txt`, `tests/firefox-file-test.txt` | Site opened by double-click, without a server |
| `tests/ai-test.txt` | AI with a stand-in for Google: key safety and fallback |
| `tests/ai-real-key.txt` | Gemini answers and plan with a real key |
| `tests/code-checks.txt` | Data module, configuration file and media queries |
| `tests/seo-check.txt` | Titles, headings, metadata, JSON-LD and sitemap |
| `tests/secret-check.txt` | No keys or passwords |
| `tests/image-check.txt` | Image formats, sizes and use |
| `tests/link-check.txt` | Internal addresses |
| `tests/lcp-check.txt` | LCP and CLS before and after the image `sizes` fix |
| `tests/css-mobile-first-compare.txt` | Same layout after the mobile-first rewrite |
| `tests/layout-compare-inc16.txt`, `layout-compare-inc17.txt` | Same layout after moving content to JSON |
| `tests/content-compare-inc17.txt` | Same content after moving profiles to JSON |
| `tests/refactor-check.txt` | Same behaviour after the code clean-up |
| `screenshots/` | Pages at 320, 360, 768 and 1280px |
| `earlier-tests-2026-11-23/` | First test round: protocol, assistant, planner and WCAG checks |
| `tools/` | Test scripts |

## Test commands

The commands run in the project root, with the server (`python server/serve.py`) open in a second terminal.

```
python evidence/tools/seo-check.py
python evidence/tools/secret-check.py
python evidence/tools/image-check.py
python evidence/tools/link-check.py
node evidence/tools/functional-test.js evidence/tests/functional-test.txt
node evidence/tools/ai-test.js evidence/tests/ai-test.txt
node evidence/tools/file-test.js evidence/tests/file-test.txt
python evidence/tools/offline-data.py
node evidence/tools/firefox-test.js evidence/tests/firefox-test.txt
node evidence/tools/lcp-check.js evidence/tests/lcp-check.txt
python evidence/tools/w3c-validate.py
python evidence/tools/schema-validate.py
node evidence/tools/axe-test.js evidence/accessibility/axe-results.txt
bash evidence/tools/lighthouse-all.sh
```

| Item | Software |
| --- | --- |
| Node.js scripts | Node.js 22 or newer and Google Chrome (`CHROME_PATH` for another location or Edge) |
| Firefox test | Firefox (`FIREFOX_PATH`) |
| axe test | axe-core installed outside the project (`AXE_PATH`) |
