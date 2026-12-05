# Sandtons Tools

The 17 Sandtons tools (15 service tools, Find My Spain and My Spain Plan) and the WordPress plugin that places them on sandtons.com.
This repository is the single source: the website never holds its own copy of a tool. A tool change is made once here and reaches the site as a release.

## Layout

| Folder | What it holds | Who changes it |
|---|---|---|
| `core/` | The shared tool engine (`sandtons-tools.js`), its stylesheet (`sandtons-tools.css`) and the global settings (`globals.js`: the My Hub switch and address) | Tool work |
| `tools/` | One file per tool, named by its id (`msp.js`, `fms.js`, `visa.js` and so on) | Tool work |
| `data/` | Figures and settings per tool as JSON (for example `visa-data.json` holds the visa income figures) | Tool work |
| `img/` | Tool images: heroes, answer photos, persona photos, guide covers | Tool work |
| `plugin/` | The WordPress plugin: PHP, settings page, REST routes, the shortcode | Jay |
| `showroom/` | The review page, built from `core/`, `tools/`, `data/` and `img/` | Tool work |
| `scripts/` | Build scripts | Jay |
| `CHANGELOG.md` | One line per change, with the date and version | Whoever makes the change |

Rule: nobody edits tool JavaScript or tool text inside WordPress. Anything changed there is overwritten by the next release.

## The 17 tools

| Code | Tool | id | Anchor |
|---|---|---|---|
| S1.1 | Visa Route Finder | `visa` | `visa-check` |
| S1.2 | NIE Route Finder | `nie` | `nie-check` |
| S1.3 | Spanish Tax Planning Check | `tax` | `tax-check` |
| S1.3.1 | Beckham Law Eligibility | `beckham` | `beckham-check` |
| S1.4 | Move Timeline | `timeline` | `timeline-check` |
| S1.5 | Buying Costs Calculator | `buying` | `buying-costs` |
| S1.6 | Cost of Living Comparison | `cost` | `cost-check` |
| S1.7 | Mortgage Readiness Score | `mortgage` | `mortgage-check` |
| S1.8 | Money Transfer Savings Finder | `transfer` | `transfer-check` |
| S1.9 | Health Cover Finder | `health` | `health-check` |
| S1.10 | Insurance Planner | `insurance` | `insurance-check` |
| S1.11 | School Options | `schools` | `schools-check` |
| S1.12 | Renting Out Your Property | `pm` | `pm-check` |
| S1.13 | Settling-In Plan | `settle` | `settle-check` |
| S1.14 | Renting Costs Breakdown | `rental` | `rental-costs` |
| B1 | My Spain Plan | `msp` | its own page, /my-spain-plan/ |
| B1.1 | Find My Spain | `fms` | `find-my-spain` |

## The Showroom

`showroom/inner.template.html` is the review page with `@@path@@` markers. The build puts each file in place, unchanged:

```
node scripts/build-showroom.mjs
```

The result is `dist/showroom/` (open `index.html`). The Showroom config (`showroom/showroom-config.template.js`) is built from the `data/` files, and its pretend API answers every call with "ok", so the Showroom never sends anything.

## On the website

The plugin places a tool with a shortcode, for example `[sandtons_tool id="visa"]`, and loads the shared engine and only the tools used on that page. It is installed on the live site; all 17 tools sit on one hidden test page for checking. A release goes live when Brian approves it, and rolling back means reinstalling the previous version.

## Releases

Each release has a version number (for example v1.4.0) and a line in `CHANGELOG.md`. The live site only ever runs a tagged release.
