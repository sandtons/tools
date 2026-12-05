# Changelog

One line per change: date, version, what changed.

- 5 Dec 2026, v0.1.0 (not released): first import of the 17 tools from the Tools Showroom (version updated 1 Dec 2026) into core/, tools/, data/, img/ and showroom/. No tool code or wording changed: the Showroom built from this repository is identical to the one it came from.
- 5 Dec 2026, v0.1.0 (not released): the WordPress plugin in plugin/ (shortcode with inline, card and button modes, settings page, REST routes submit, tool and rate-watch with Brevo, ECB rate watch, test page build from the branch, release install and rollback), scripts/build-plugin.mjs and the release and check workflows.
- 5 Dec 2026, v0.1.0 (not released): plugin tested on a local WordPress; fixed: a tool that reads another tool's data (Find My Spain, Buying, Mortgage, Rental, Transfer and My Spain Plan read the Cost of Living data; Tax reads the Beckham data) now gets that data even when the other tool is not on the page.
- 5 Dec 2026, v0.1.1: the plugin fixes the image addresses in the tool stylesheet (url(img/...) becomes url(../img/...) in assets/core/), in the release build and in the test page build, so the My Spain Plan hero and result photos load. Tool code unchanged.
