# Berounsko Hub – Assets

This list records the origin and licence of the website assets.

Source files are stored in `design/source/`. Photo sources are copies of the largest available version.

## Photo sources

| Photos | Source |
| --- | --- |
| Beroun photos | [Visit Central Bohemia](https://www.visitcentralbohemia.com/experience/town-of-beroun/), [Kudy z nudy](https://www.kudyznudy.cz/aktivity/vychazkove-okruhy-po-meste-beroun), [Amazing Czechia](https://www.amazingczechia.com/places/central-bohemian-region/beroun-district/) |
| All other photos | [Shutterstock](https://www.shutterstock.com/) and [Adobe Stock](https://stock.adobe.com/) |

**Licence status:** not confirmed. Exact source pages, authors and licences are not yet recorded. Website photos require permission; stock photos require a service licence.

## Logo, favicon and icons

| File | What | Origin | Licence |
| --- | --- | --- | --- |
| `src/assets/img/brand/logo.svg` | Logo mark (leaf on a green tile), shown next to the name in the header | Own work, drawn as SVG | Own work, for this project |
| `design/source/logo-full.svg` | Full logo: mark and wordmark, for print and sharing | Own work | Own work, for this project |
| `src/assets/img/brand/favicon.svg` | Favicon: leaf mark on a green tile | Own work, drawn as SVG | Own work, for this project |
| Inline SVG icons in the HTML | Line icons (menu, calendar, arrow, pin…) | Own work, simple SVG paths | Own work, for this project |

## Fonts

| File | Font | Origin | Licence |
| --- | --- | --- | --- |
| `src/assets/fonts/figtree-*.woff2` | Figtree 400, 600, 700 (Latin and Latin Extended) | Erik Kennedy, via Google Fonts / Fontsource | SIL Open Font License 1.1 |
| `src/assets/fonts/bricolage-grotesque-*.woff2` | Bricolage Grotesque 700, 800 (Latin and Latin Extended) | Mathieu Triay, via Google Fonts / Fontsource | SIL Open Font License 1.1 |

## Map

| File | What | Origin | Licence |
| --- | --- | --- | --- |
| `src/assets/img/places/map-beroun.webp` (595px) and `map-beroun-400.webp` | Map of the Beroun district on the producer pages | Screenshot of Google Maps | © Google. Permission not confirmed. |

**Map review (30 November 2026)**, based on [Google's Geo Guidelines](https://about.google/brand-resource-center/products-and-services/geo-guidelines/):

- The image files contain no Google attribution. The guidelines require it on screenshots.
- The pages show "Map data © Google" on or directly below the map.
- The guidelines allow embedded maps. They do not clearly allow saved screenshots.
- An OpenStreetMap image with the credit "© OpenStreetMap contributors" (ODbL) would remove this risk.

## Third-party data

| Source | Use | Licence |
| --- | --- | --- |
| Open-Meteo API | Weather box on the home page | CC BY 4.0. Attribution is shown next to the weather. |
| Business data in `src/data/*.json` and on the pages | Producers, products, prices, events | Invented examples, not real businesses (see the notice in the header). |

## Derived images

| Files | Made from | Used for |
| --- | --- | --- |
| `bakery/sourdough-banner-*.webp`, `bakery/hostim-cover-banner-*.webp`, `wine/wine-cellar-banner-*.webp`, `wine/red-grapes-banner-*.webp` | The photo of the same name in the table below, cropped and recompressed | Profile header photos |
| `backgrounds/blur-*.webp` (64px) | Header photos in the table below, blurred | Soft page backgrounds |

Derived images share the origin and licence status of their source photo.

## Photos

Photo paths below are relative to `src/assets/img/`. All photos are WebP in the widths shown, used with `srcset`, `width` and `height`. An empty alt (`alt=""`) marks decorative background photos.

| Files | Shows | Widths | Used on | Origin | Licence | Author / link / tool |
| --- | --- | --- | --- | --- | --- | --- |
| `places/beroun-market-*.webp` | Market stalls on Husovo náměstí in Beroun | 480, 720, 960 px | events, index-cs, index, events data | Beroun tourism websites | Permission not confirmed | One of: [Visit Central Bohemia](https://www.visitcentralbohemia.com/experience/town-of-beroun/), [Kudy z nudy](https://www.kudyznudy.cz/aktivity/vychazkove-okruhy-po-meste-beroun), [Amazing Czechia](https://www.amazingczechia.com/places/central-bohemian-region/beroun-district/) |
| `places/beroun-old-town-*.webp` | Plzeňská brána in Beroun old town | 480, 720 px | contact-about, events, events data | Beroun tourism websites | Permission not confirmed | One of: [Visit Central Bohemia](https://www.visitcentralbohemia.com/experience/town-of-beroun/), [Kudy z nudy](https://www.kudyznudy.cz/aktivity/vychazkove-okruhy-po-meste-beroun), [Amazing Czechia](https://www.amazingczechia.com/places/central-bohemian-region/beroun-district/) |
| `places/beroun-pottery-market-*.webp` | Ceramics on a market stall | 480, 720 px | events, events data | Beroun tourism websites | Permission not confirmed | One of: [Visit Central Bohemia](https://www.visitcentralbohemia.com/experience/town-of-beroun/), [Kudy z nudy](https://www.kudyznudy.cz/aktivity/vychazkove-okruhy-po-meste-beroun), [Amazing Czechia](https://www.amazingczechia.com/places/central-bohemian-region/beroun-district/) |
| `backgrounds/bg-beroun-flowers-*.webp` | Background photo (decorative, empty alt) | 480, 720, 960 px | events | Beroun tourism websites | Permission not confirmed | One of: [Visit Central Bohemia](https://www.visitcentralbohemia.com/experience/town-of-beroun/), [Kudy z nudy](https://www.kudyznudy.cz/aktivity/vychazkove-okruhy-po-meste-beroun), [Amazing Czechia](https://www.amazingczechia.com/places/central-bohemian-region/beroun-district/) |
| `backgrounds/bg-beroun-square-dusk-*.webp` | Background photo (decorative, empty alt) | 480, 720, 960 px | 404, index-cs, index, privacy | Beroun tourism websites | Permission not confirmed | One of: [Visit Central Bohemia](https://www.visitcentralbohemia.com/experience/town-of-beroun/), [Kudy z nudy](https://www.kudyznudy.cz/aktivity/vychazkove-okruhy-po-meste-beroun), [Amazing Czechia](https://www.amazingczechia.com/places/central-bohemian-region/beroun-district/) |
| `backgrounds/bg-cesky-kras-quarry-*.webp` | Background photo (decorative, empty alt) | 480, 720, 960, 1600 px | producer | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `backgrounds/bg-karlstejn-*.webp` | Background photo (decorative, empty alt) | 480, 720 px | contact-about | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `backgrounds/bg-velka-amerika-*.webp` | Background photo (decorative, empty alt) | 480, 720, 960 px | index-cs, index, plan | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `bakery/bread-butter-*.webp` | Sliced sourdough with butter | 480, 720, 960 px | producer-bakery, products, products data | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `bakery/breakfast-weekend-*.webp` | A weekend breakfast box | 480, 720, 960 px | producer-hostim | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `ceramics/ceramic-mugs-*.webp` | Handmade ceramic mugs | 480, 720 px | index-cs, index, producer-ceramics, products, products data | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `ceramics/ceramics-studio-*.webp` | Ceramics studio with pottery wheels | 480, 720, 960, 1600 px | producer-ceramics, producer, producers data | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `places/cesky-kras-valley-*.webp` | Limestone cliffs above the Berounka river in the Český kras | 480, 720, 960 px | contact-about | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `dairy/cheese-spread-*.webp` | Herb cheese spread | 480 px | producer-farma | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `dairy/cover-dairy-*.webp` | Fresh goat cheese, tvaroh and milk served outdoors | 480, 720, 960 px | producer-farma, producers data | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `dairy/cover-goat2-*.webp` | A white goat on the farm | 320, 480 px | producer-farma | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `dairy/dairy-table-*.webp` | Dairy products on a farmhouse table | 320, 480 px | producer-statek | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `dairy/farm-cheese-*.webp` | Farmhouse cheese selection | 320, 480 px | producer-statek, products, products data | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `dairy/farm-milk-*.webp` | Fresh farm milk | 320, 480 px | producer-statek | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `dairy/goat-cheese-*.webp` | Fresh goat cheese & tvaroh | 480, 720, 960 px | index-cs, index, producer-farma, products, products data | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `dairy/goat2-*.webp` | Goat in a meadow | 320, 480 px | producer-farma, producer, products, products data | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `bakery/hostim-cover-*.webp` | Sourdough loaf from a village bakery | 480, 720 px | producer-hostim, producer, producers data | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `places/karlstejn-castle-*.webp` | Karlštejn Castle above the Berounka valley at sunset | 480, 720, 960 px | contact-about, index-cs, index | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `ceramics/keramika-cover-*.webp` | Handmade ceramics on studio shelves | 480, 720, 960 px | producer-keramika, producer, producers data | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `places/konepruy-cave-*.webp` | Stalactites in the Koněprusy caves | 480, 720, 960 px | contact-about | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `backgrounds/market-veg-*.webp` | Background photo (decorative, empty alt) | 480, 720, 960 px | products | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `places/museum-courtyard-*.webp` | Courtyard of the Museum of the Bohemian Karst | 480, 720, 960 px | contact-about | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `ceramics/pottery-course-*.webp` | A pottery course at the wheel | 320, 480 px | producer-keramika | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `ceramics/pottery-hands-*.webp` | Hand-shaped clay bowl | 480, 720 px | events, index-cs, index, producer-ceramics, products, products data, events data | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `wine/red-grapes-*.webp` | Bunches of red grapes on the vine | 480, 720, 960 px | index-cs, index, producer-vineyard, producer, products, products data, producers data | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `bakery/seeded-loaf-*.webp` | Freshly baked bread | 320, 480 px | events, producer-hostim, products, products data, events data | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `bakery/sourdough-*.webp` | Rye sourdough loaf | 480, 720, 960 px | index-cs, index, producer-bakery, producer, products, products data, producers data | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `dairy/statek-cover-*.webp` | Farm cheese and milk | 320, 480 px | producer-statek, producer, producers data | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `ceramics/stoneware-mug-*.webp` | Stoneware mug | 320, 480 px | producer-keramika, products, products data | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `places/velka-amerika-lake-*.webp` | The flooded Velká Amerika quarry from above | 480, 720, 960 px | contact-about | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `wine/vineyard-rows-*.webp` | Vineyard rows in late summer | 480, 720, 960 px | events, producer-vineyard, events data | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `wine/wine-cellar-*.webp` | Barrel-aged white wine | 480, 720, 960 px | index-cs, index, producer-cellar, producer, products, products data, producers data | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `wine/wine-glasses-*.webp` | Glasses of red and white wine | 480, 720 px | events, producer-cellar, producer-vineyard, products, products data, events data | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
| `wine/wine-tasting-*.webp` | Tasting for two (5 wines) | 480, 720, 960 px | events, index-cs, index, producer-cellar, events data | Shutterstock or Adobe Stock | Stock licence not confirmed | [Shutterstock](https://www.shutterstock.com/) or [Adobe Stock](https://stock.adobe.com/) |
