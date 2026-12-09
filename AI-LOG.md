# Berounsko Hub – AI log

AI use during the project. Increment numbers match [PRD.md](PRD.md).

## Tools

| Tool | Used for |
| --- | --- |
| Claude (claude.ai chat) | Planning, PRD and DoD drafts, explaining code, accessibility questions |
| Claude Code (VS Code extension) | Code, checks and test scripts |
| Google Gemini API | Chat assistant and "Plan my day" inside the product (optional) |

## Working rules

1. AI output is treated as a draft.
2. Each increment is checked against its acceptance criteria and the DoD.
3. API keys, passwords and personal data are not saved in the project.
4. Prices and opening hours are invented examples.

## Key prompts per increment

Quoted prompts are from recorded sessions. **Reconstructed** prompts (INC-1 to INC-8, INC-10) have no saved record; Claude Code wrote them on 30 November 2026 from the delivered work. They are not quotations.

| Increment | Tool | Key prompt | Outcome |
| --- | --- | --- | --- |
| INC-1 Design system and page shell | Claude | **Reconstructed:** "Create the shared page frame for Berounsko Hub from our Figma design: header with menu, language switch and student notice, footer, a bottom bar on phones, and colours, fonts and spacing as CSS variables. Use plain HTML, CSS and JavaScript and keep it usable with a keyboard." | Shared frame and design tokens. Later: logo, mobile-first CSS, new folders. |
| INC-2 Home page and search | Claude Code | **Reconstructed:** "Build the home page from the Figma frame with a search that opens the matching products, four category tiles, a "this week" box, featured products and events, and the authors' names. Make it work on phone, tablet and desktop." | Home layout and search. Later: cards from JSON. |
| INC-3 Products with filters | Claude Code | **Reconstructed:** "Build the products page with search, category buttons, filters for area and way of buying, sorting, a count of shown products and a message when nothing matches." | Search, filters and sorting. Later: JSON list with loading and error states. |
| INC-4 Producers and profiles | Claude Code | **Reconstructed:** "Build the producers page with search without accents, a type filter and a district map with numbered pins, and a profile page for each of the 8 producers with products, opening hours with today marked, address, directions and contact." | Page design. Later: cards, profiles and map pins from JSON. |
| INC-5 Events, tabs and calendar | Claude Code | **Reconstructed:** "Build the events page with Ongoing, Past and Future tabs that follow the ARIA tabs pattern, links that open the right tab, and a month calendar that shows the events of a chosen day." | Tabs and calendar. Later: data and cards from JSON. |
| INC-6 Forms and dialog | Claude Code | **Reconstructed:** "Add contact, business registration and event request forms with error messages next to the fields, a privacy consent, and a dialog for success or error that gives focus back when it closes." | Validation and dialog. Later: JSON sent to a mock endpoint. |
| INC-7 Czech home page | Claude | **Reconstructed:** "Translate the home page into Czech with lang="cs", connect it to the EN/CZ switch and keep the same layout." | Czech page. Later: cards from JSON. |
| INC-8 Plan my day (Gemini agents) | Claude Code, Gemini | **Reconstructed:** "Create a "Plan my day" page that suggests a timetable from the date, train station, day length and interests, within opening hours. Use Gemini agents when AI is available, check their plan with code, and fall back to a planner without AI." | Agents, checker and planner without AI. Later: Gemini through the server. |
| INC-9 Chat assistant | Claude Code, Gemini | 26 Nov, one working session: "why ai is not working. i paste api key here from gemini", "can you make it work really. chat box should reply even if i say Hi", "I want to remove these three" | Fixed the Gemini request format, added general chat replies, removed suggestion buttons. |
| INC-10 Accessibility, performance and SEO pass | Claude Code | **Reconstructed:** "Check every page for accessibility (WCAG 2.2 AA with axe), valid HTML and CSS, speed with Lighthouse and basic SEO, and fix what fails." | Fixes and saved results. Later: image priorities and new measurements. |
| INC-11 Clean code style | Claude Code | "for codes, write in simple, clear and clean format. write like a beginner in code but use good practice. don't add long inline comments. do this for all files" | Readable JavaScript, one CSS property per line, indented HTML; same behaviour. |
| INC-12 Data module, mobile-first CSS and documents | Claude Code | "adjust according to these requirements for this whole project" (with the course brief pasted) | Data and configuration modules, JSON data, states, key removed, mobile-first CSS, logo and documents. |
| INC-13 Assistant AI settings, bug fix, submission layout | Claude Code | "ai is not working" (with a screenshot), then the required ZIP layout pasted into the chat | AI settings in the assistant, word-matching fix, website moved to `src/`. |
| INC-14 Performance and evidence | Claude Code | "it must fullfill the requirements, can you fill what is missing and tell me step by step how to create a git repo" | Lighthouse, axe and validator runs, image priorities, compressed local server, Figma links. |
| INC-15 Clear folder structure | Claude Code | 26 Nov: "make folers in src more organize", then "organize html and other files in src also" | Images grouped, `pages/` and `assets/` folders, links and documents updated. |
| INC-16 Completeness check | Claude Code | 30 Nov: the course brief pasted into the chat, then "fix, draft what you can." | Cards from JSON, planner and assistant send JSON, missing images repaired, tests and documents. |
| INC-17 Producer profiles from data | Claude Code | 30 Nov: asked by Claude Code whether to move the producer profile text into JSON too (it could affect speed and search visibility), answered "yes" | Profiles, map pins and next market from JSON; comparison tests. |
| INC-18 AI through our server | Claude Code | 30 Nov: "i don't want to add ai setting to put api there. customers should n't do it. we need to integrate it to work alwasys since the start." | Key and Gemini calls on the server, AI settings removed, AI test; faster models first after a failure report. |
| INC-19 Design alignment | Claude Code, Figma connector | 30 Nov, from a task list: "Make the site match Figma", answered "match to figma design" | Inner pages aligned with Figma, registration page, screenshots compared. |
| INC-20 Current dates | Claude Code | 30 Nov, from the same list: "Fix the outdated demo dates" with "fix up to date" | Event status, "This week", next market and calendar from the current date. |
| INC-21 Release preparation | Claude Code | 30 Nov, from the same list: testing protocol with tester "yati", shrink header photos, test in Edge, validate structured data ("yes do it"), shorten the reflection, move server files, rewrite the README in business style | Testing protocol, smaller banners, `server/` folder, Edge and data checks, documents. Lighthouse not repeated. |
| INC-22 Final clean-up | Claude Code | 30 Nov: "so as a final, remove files which are not needed in requirements. also write inline comments short and simple. check the structure of repo to meet the requirements." | 18 unused files removed, short comments, arrows removed, simpler server and date code, structure check. |
| Documentation (Parts 2 and 3) | Claude (agent with access to the project folder) | 9 Dec: course brief and project files attached, then "create the new word file to submit with all the required information as my professor ask" | Sections 7–24 of the Word documentation drafted from our test results, then checked and edited by the team. |
| INC-24 Release fixes | Claude (agent with access to the project folder) | 9 Dec: list of review findings (empty Lighthouse reports, uncommitted results, test files outside `evidence/`, stray `design/.git`, events ending in December, outdated documents), then "Can you fix this ?" | Lighthouse run again on all 18 pages, 2027 events, files moved, documents updated, DoD-37 and DoD-38. Manual tests and photo licences left to the team. |
| INC-23 Server and double-click use | Claude Code | 1 Dec: "can you make it work for two way. work in html and also when useing server ai is complete working" | Relative page addresses, data copy for double-click use, file test; AI tested through the server. |

## Prompts inside the product (Gemini)

Instructions sent through the local server to Gemini:

| Feature | File | Instruction (short) |
| --- | --- | --- |
| Chat assistant | `src/assets/js/assistant.js` | Answer only from the numbered facts of this website, never invent prices, dates or links, at most 150 words, return JSON `{ answer, used }`. |
| Intent agent | `src/assets/js/agents.js` | Turn the form and the free text into interest codes, things to avoid and pace. |
| Planner agent | `src/assets/js/agents.js` | Build a timetable from the candidate places only, inside opening hours, with travel time. |
| Writer agent | `src/assets/js/agents.js` | Write a short, warm introduction and one practical tip. |

A rule-based checker verifies each AI plan (hours, travel time, stops). One correction attempt, then the rule-based plan. Links point to site pages only.
