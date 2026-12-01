# Berounsko Hub – Design rules

Design tokens from the Figma style guide, as used in `src/assets/css/style.css`.

Figma: [design file](https://www.figma.com/design/zWxI0FcO84osW0l8Z9LD7H/ClientSide_Group4), prototypes [desktop 1440px](https://www.figma.com/proto/zWxI0FcO84osW0l8Z9LD7H/ClientSide_Group4?page-id=3%3A2&node-id=32-2&starting-point-node-id=32%3A2), [tablet 768px](https://www.figma.com/proto/zWxI0FcO84osW0l8Z9LD7H/ClientSide_Group4?page-id=58%3A13&node-id=59-4&starting-point-node-id=59%3A4), [mobile 390px](https://www.figma.com/proto/zWxI0FcO84osW0l8Z9LD7H/ClientSide_Group4?page-id=58%3A14&node-id=61-1565&starting-point-node-id=61%3A1565).

## Visual tone

Calm, natural and local: forest greens, warm off-white backgrounds, large photos, rounded corners and glass panels. Short, friendly text.

## Colour tokens

| Token | Value | Use |
| --- | --- | --- |
| `--green-900` | #1E2B23 | Footer, notice bar, dark panels |
| `--green-800` | #2F4536 | Button hover, active text, logo tile |
| `--green-700` | #3F5A48 | Primary buttons, links, active chips |
| `--green-100` | #E6ECE6 | Tags, hover backgrounds, current menu item |
| `--ink` | #1F2420 | Body text and headings |
| `--muted` | #4B504A | Secondary text |
| `--line` | #D9D6CE | Dividers and borders (not for text) |
| `--paper` | #FBFAF7 | Page background |
| `--tint` | #F1EFEA | Tinted sections, empty states |
| `--white` | #FFFFFF | Cards, inputs, text on dark backgrounds |
| `--error` | #A3261B | Errors, invalid fields, required star |

## Text and background pairs

WCAG 2.2 contrast ratios: at least 4.5:1 for text and 3:1 for interface parts. Text uses these pairs only.

| Text | Background | Ratio | Use |
| --- | --- | --- | --- |
| ink #1F2420 | paper #FBFAF7 | 15.11:1 | Body text |
| ink #1F2420 | white #FFFFFF | 15.77:1 | Cards and forms |
| ink #1F2420 | tint #F1EFEA | 13.73:1 | Tinted sections |
| muted #4B504A | paper #FBFAF7 | 7.90:1 | Meta text, hints |
| muted #4B504A | white #FFFFFF | 8.25:1 | Meta text in cards |
| muted #4B504A | tint #F1EFEA | 7.18:1 | Counts and hints |
| green-700 #3F5A48 | paper #FBFAF7 | 7.27:1 | Links |
| green-700 #3F5A48 | white #FFFFFF | 7.59:1 | Card links, ghost buttons |
| green-700 #3F5A48 | tint #F1EFEA | 6.60:1 | Links in tinted sections |
| white #FFFFFF | green-700 #3F5A48 | 7.59:1 | Primary buttons, active chips |
| white #FFFFFF | green-800 #2F4536 | 10.37:1 | Button hover |
| white #FFFFFF | green-900 #1E2B23 | 14.74:1 | Notice bar, footer headings |
| green-800 #2F4536 | green-100 #E6ECE6 | 8.64:1 | Tags, current menu item |
| green-800 #2F4536 | white #FFFFFF | 10.37:1 | Light buttons on photos |
| #E3E8E3 | green-900 #1E2B23 | 11.87:1 | Footer text |
| #C9D1CA | green-900 #1E2B23 | 9.44:1 | Small footer text |
| error #A3261B | white #FFFFFF | 7.37:1 | Form errors |
| error #A3261B | paper #FBFAF7 | 7.06:1 | Page errors |
| white #FFFFFF | photo with dark overlay (#0E1611, 62–88%) | about 18:1 on the overlay colour | Banner text |

| Interface part | Colours | Ratio |
| --- | --- | --- |
| Input border | #8C8F89 on white | 3.28:1 |
| Focus ring | #1A6FD0 on paper / white | 4.76:1 / 4.97:1 |

Excluded: text in `--line` or light grey, and white text on `--green-100` or on photos without the overlay.

## Typography

- Headings h1 and h2: Bricolage Grotesque 800. h1: 2rem on phones, `clamp(2rem, 4.2vw, 3.25rem)` from tablet.
- Body: Figtree 400, 1rem, line height 1.55. Labels and buttons: 600. Card titles: 700.
- Self-hosted WOFF2, `font-display: swap`, Latin and Latin Extended.

## Buttons

| Type | Look | Use |
| --- | --- | --- |
| Primary `.btn` | green-700, white text, 10px radius, minimum 44px high | Main action |
| Ghost `.btn-ghost` | Transparent, green-700 border and text | Second action |
| Light `.btn-light` | White, green-800 text | On photos and dark panels |
| Large `.btn-lg` | Pill, 54px high, soft shadow | One main call to action per page |
| Chip `.chip` | Pill with green border; selected: green-700 with white text | Category filters |

Hover: green-800 (light and ghost: green-100). Touch targets: at least 44×44px (chips 40px high, bottom bar 60px).

## Forms

- Visible labels. Required fields: red star (`aria-hidden`) and the `required` attribute.
- Inputs: white, 1px #8C8F89 border, 10px radius, minimum 44px high.
- Errors: after the first send, below the field, bold error red, with `aria-invalid` and `aria-describedby`. Focus moves to the first wrong field.
- Sending: disabled button with "Sending…". Result in a modal `<dialog>`.

## Focus states

- 3px solid #1A6FD0 outline, 2px offset, `:focus-visible`.
- Focus stays clear of the sticky header, bottom bar and assistant button (WCAG 2.4.11).
- Skip link on the first Tab.

## Layout and breakpoints

Mobile-first CSS with `min-width` media queries. Content width up to 1200px; side gutters 16, 20 and 24px.

| Breakpoint | From | Changes |
| --- | --- | --- |
| Base | 320px | One column, bottom navigation, menu button |
| Larger phones | 381px | Two product columns |
| Tablet | 768px | Two-column grids, no bottom bar, assistant label |
| Desktop | 961px | Full header menu, 3–4 columns, side panels |

## Motion

Short hover transitions (0.15s). All motion is off with `prefers-reduced-motion: reduce`.

## Logo and icons

- Logo: `src/assets/img/brand/logo.svg`, 28px beside the text "Berounsko Hub", with empty alt. Full logo: `design/source/logo-full.svg`. Favicon: `src/assets/img/brand/favicon.svg`.
- Icons: inline SVG lines (1.8px, `currentColor`), `aria-hidden`, always with a text label.

## Figma comparison

Compared on 30 November 2026 at desktop, tablet and mobile widths. Screenshots: `evidence/screenshots/`.

**Matching the design**

- Inner pages: blurred header photo background (opacity 0.3), glass panels, one-line footer, muted text #353B36.
- Producer profile: header photo inset, product cards, "Visit / buy" panel with seven day boxes, today outlined #6B5A3E.
- Events: underlined tabs and compact event rows.
- Contact Us: header section links, photo cards, team cards, producer panel.
- Separate registration page, wide "Join us" panel, open product filters on phones.

**Intentional differences**

| Difference | Reason |
| --- | --- |
| Student notice with authors; logo mark | Student identification and branding |
| Weather, "Plan your day out", Plan my day, "Ask the hub" | Product features |
| Prices and descriptions on home cards; "Plan my day" footer link | Information and navigation |
| Required stars, error messages, privacy link, result counts | Accessibility and form rules |
| Event dates | Dates follow the current date |
| Map credit and Mapy.cz link | Map attribution |
