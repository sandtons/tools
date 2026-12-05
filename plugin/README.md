# Sandtons Tools plugin (WordPress)

Built by Jay. It places the tools, holds the settings and sends results to Brevo. Tool code and wording live in `core/`, `tools/`, `data/` and `img/` of this repository and are never edited in WordPress.

## Placing a tool

| Shortcode | What it shows |
|---|---|
| `[sandtons_tool id="visa"]` | The tool in the page, at its anchor (`#visa-check`), so a link to the service page + anchor lands on it |
| `[sandtons_tool id="visa" mode="card"]` | The compact tool card |
| `[sandtons_tool id="visa" mode="button" label="Open the Visa Route Finder"]` | A button that opens the tool as a pop-up (full screen on a phone) |
| `[sandtons_tool id="fms" entry="l1" entry_key="coastal"]` | Find My Spain, opening for the page it sits on |
| `[sandtons_tool_cards]` | The Tools page: every service tool's card |

Only the shared engine and the tools used on a page are loaded. A page without a tool loads nothing. In Elementor, use a Shortcode widget.

## Settings (Settings > Sandtons Tools)

My Hub switch (wording only; every Hub link stays sandtons.com/my-hub/), Strategy call link and one per tool, Privacy Policy link, Brevo (test or live sending; the key from wp-config.php `SANDTONS_BREVO_API_KEY` or the field, server side only; list ids, early access tag, templates), mortgage application address, rate watch, hidden test page, repository, branch and a read-only GitHub token.

The tools read one settings object on the page (`window.SANDTONS_TOOLS_CONFIG`, `window.MSP_CONFIG`, `window.SANDTONS_HUB_LIVE`, `window.SANDTONS_HUB_URL`).

## Sending results

REST routes under `/wp-json/msp/v1/` (the ones the tools already call): `submit` (My Spain Plan), `tool` (the other 16) and `rate-watch` (Money Transfer). Each checks the honeypot and the time taken, limits repeat requests, validates the fields and sends to Brevo with the key held on the server. Health conditions, criminal records, passport details, dates of birth and uploads are refused if they ever arrive. In test mode nothing goes to Brevo and the last events are listed on the settings page with masked email addresses.

Rate watch: the site reads the European Central Bank reference rates twice a day and emails each watcher once when their rate is reached (template set in the settings). A watch is kept at most 180 days.

## Test page and releases

- The hidden test page runs the latest commit of the branch: the site checks every 10 minutes and copies only the tool files (`core/`, `tools/`, `data/`, `img/`; .js, .css, .json and images). Every other page runs the installed release.
- A tag such as `v1.4.0` builds `sandtons-tools-v1.4.0.zip` and attaches it to the GitHub release (`.github/workflows/release.yml`).
- Settings > Sandtons Tools lists the releases. Install puts a release live; installing an older one is the rollback. Downloaded zips are kept on the server, so a rollback also works when GitHub is unreachable.

## Build

```
node scripts/build-plugin.mjs --version 1.4.0   # dist/sandtons-tools/
```
