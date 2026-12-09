# Berounsko Hub

A guide to small food and craft producers in the Beroun district (okres Beroun), Czechia: local products, producers, markets, events and day trips.

**Student project** of ČZU Prague, course Internet Technologies (Client Side), Group 4, for teaching purposes only. All businesses, prices and events are examples.

## Authors

- Akhin Asokan Nair
- Yati Su
- Satyam Dwivedi
- Anchal Singh

## Quick start

The site opens in two ways.

| | Double-click | Local server |
| --- | --- | --- |
| How | Open `src/index.html` | `python server/serve.py` from this folder (macOS and Linux: `python3`), then <http://localhost:8000> |
| Needs | A browser | Python 3 |
| Pages, search, filters, forms, planner, chat | Yes | Yes |
| Gemini AI answers | No; answers come from the site data | Yes, with a key (see AI features) |
| Content loading | Data copy `src/data/offline.js` | JSON files with the Fetch API |

Another port: `python server/serve.py 8001`. Server stop: Ctrl+C.

## Review guide

| Topic | Where |
| --- | --- |
| Requirements and increments | [PRD.md](PRD.md) |
| Definition of Done | [DoD.md](DoD.md) |
| Results, evidence and reflection | [EVALUATION.md](EVALUATION.md) |
| AI tools and prompts | [AI-LOG.md](AI-LOG.md) |
| Design rules | [design/DESIGN.md](design/DESIGN.md) |
| Assets and licences | [design/ASSETS.md](design/ASSETS.md) |
| Test cases and results | [evidence/testing-protocol.md](evidence/testing-protocol.md) |
| Reports, screenshots and test scripts | [evidence/README.md](evidence/README.md) |

## Project status

| Area | Status |
| --- | --- |
| Pages and features | Complete: 18 pages, responsive, open by double-click or through the server |
| Automated tests | Passed in Chrome, Edge and Firefox; accessibility check without violations |
| HTML and CSS validation | 0 errors on all 18 pages and in the stylesheet (9 December 2026) |
| Speed (Lighthouse mobile, lab) | All 18 pages within the limits: Performance 100, LCP ≤ 1.7 s (9 December 2026) |
| Manual tests | Keyboard: passed (9 December 2026). Screen reader, Safari, second computer: not run |
| Photo and map licences | Not confirmed |

## Offline use

Pages, data, fonts and images work without internet access. The home page weather and Gemini answers need internet access.

## AI features (optional)

"Ask the hub" and "Plan my day" can use Google Gemini when the site runs through the local server. The server calls Gemini, so visitors enter nothing and the key never reaches the browser.

| Item | Detail |
| --- | --- |
| Key | Free key from <https://aistudio.google.com/apikey> |
| Location | File `.env` in this folder, or an environment variable |
| Format | `GEMINI_API_KEY=<key>` |
| After a change | Server restart. The terminal shows `AI: on`. |

The `.env` file is private and stays out of Git and the submission package. The server accepts AI requests from the same computer only.

## Submission package

After committing the changes:

```
git archive --format=zip -o ../berounskohub.zip HEAD
```

The package contains committed files only, without `.env` and the Git history.

## Pages

| Page | Content |
| --- | --- |
| `index.html` | Home: search, categories, this week, featured products and events, authors |
| `pages/index-cs.html` | Home in Czech |
| `pages/products.html` | Products with search, filters and sorting |
| `pages/producer.html` | Producers with search, type filter and district map |
| `pages/producers/producer-*.html` | Eight producer profiles |
| `pages/events.html` | Events, calendar and event request form |
| `pages/contact-about.html` | Story, team and contact form |
| `pages/register.html` | Business registration form |
| `pages/plan.html` | Plan my day |
| `pages/privacy.html` | Privacy policy |
| `404.html` | Error page |

Event dates follow the current date. The sample events run until March 2027; the weekly farmers' market until December 2027.

## Technology

- HTML5, CSS3 (Flexbox and Grid, mobile-first) and plain JavaScript
- No frameworks, libraries or build tools
- JSON content loaded with the Fetch API through one data module; a copy of the data for double-click use
- Self-hosted fonts and WebP images in several sizes
- Optional services: Open-Meteo (weather), Google Gemini (AI)
- Local server in Python (standard library)

## Folder structure

```
README.md          overview and instructions
PRD.md             requirements, increments and decisions
DoD.md             Definition of Done
AI-LOG.md          AI tools and prompts
EVALUATION.md      results against the PRD and DoD
design/            design rules, assets and source files
evidence/          test results, reports, screenshots and test scripts
server/            local server and AI endpoint
src/               website (web root)
  index.html, 404.html, sitemap.xml, robots.txt, manifest.webmanifest, .htaccess
  pages/           other pages, profiles in pages/producers/
  assets/css/      style.css
  assets/js/       config.js, api.js, main.js, agents.js, assistant.js
  assets/img/      images
  assets/fonts/    fonts
  data/            JSON content and its copy offline.js
```

## Data changes

After a change to the JSON files, `python evidence/tools/offline-data.py` updates the data copy.

## Form error state

A form shows its error message when any text contains `@fail.test`.

## Backend connection

Settings: `apiBase` and `mock: false` in `src/assets/js/config.js`, which also lists the form endpoints. The backend also provides `/api/gemini`, as `server/gemini.py` does now.

## Links

- [Figma design file](https://www.figma.com/design/zWxI0FcO84osW0l8Z9LD7H/ClientSide_Group4) (sign-in required)
- Figma prototypes: [desktop](https://www.figma.com/proto/zWxI0FcO84osW0l8Z9LD7H/ClientSide_Group4?page-id=3%3A2&node-id=32-2&starting-point-node-id=32%3A2), [tablet](https://www.figma.com/proto/zWxI0FcO84osW0l8Z9LD7H/ClientSide_Group4?page-id=58%3A13&node-id=59-4&starting-point-node-id=59%3A4), [mobile](https://www.figma.com/proto/zWxI0FcO84osW0l8Z9LD7H/ClientSide_Group4?page-id=58%3A14&node-id=61-1565&starting-point-node-id=61%3A1565)
- [Git repository](https://github.com/Anchal105-coder/berounskohub-submission)
