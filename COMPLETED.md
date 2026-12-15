# Completed

Finished work with its context, newest first. Check here before re-investigating something that
sounds familiar.

## 1.0.1 (resubmission after Athom's first review, 2026-12-15)

- **Athom rejected 1.0.0 in certification.** Fixed in 1.0.1: (1) the driver images were drawings;
  guideline 1.4 wants a photo of each device on white, now Mahlkönig's own product photos
  (docs/images.md). (2) The App Store readme (README.txt / README.nl.txt) now says in plain
  sentences which devices the app works with and that a grind arrives with a delay of up to a few
  minutes (guideline 1.3; it was only in the forum topic). (3) The description is Athom's
  suggestion, "Every grind and every shot, tracked for you." (4) `contributors` lists only the
  translators, no longer the author as developer (a suggestion, not a requirement). Tests: `test/manifest.test.mts`.

## Before 1.0.0 (unreleased, 2026-12-01)

- **Community forum topic**: `homeyCommunityTopicId` 162956 in `.homeycompose/app.json`, so the
  App Store links to https://community.homey.app/t/162956. Test: `test/manifest.test.mts`.

- **Terms of use: decided by the maintainer** (docs/sync-api.md, Q14). Read on 2026-10-07: no
  explicit ban on API access or third-party apps, but §7 allows suspending an account that gives
  "unauthorized third parties" access, and §4 limits use to private, non-commercial use. The
  options were publishing with the README's disclaimer (risk on the user's account) or asking
  Mahlkönig first (sync@mahlkoenig.com). The same decision covered the app icon (Mahlkönig's own
  crown) and the App Store images (a photo from Mahlkönig's Sync Scale brochure, docs/images.md).
  The maintainer took the item off the list on 2026-12-01; no request to Mahlkönig is recorded.

## Before 1.0.0 (unreleased, 2026-10-11)

- **The scale's on/off state is detectable on the local network** (verified from the maintainer's
  Mac). Switched on, it refuses a TCP connection on port 80 within ~1 s; switched off, the
  connection times out (3 s) and it doesn't answer ping, while the router's DNS name `SyncScale`
  still resolves to the last address. So the probe, not the name look-up, decides. Grinder: port
  80 accepts the connection. See docs/scale.md, docs/device.md.

## Before 1.0.0 (unreleased, 2026-10-07)

- **Shots are joined to grinds by the cloud's link, and the widget shows deviations like the
  official app.** The probe showed `payload.grindEventUuid` on every shot that had a grind, plus
  `shotQuality`. Matching by time (15 minutes) is gone everywhere (widget, the grinder's "Shot
  completed" dose and ratio, `brew_ratio`); the widget adds the brew time deviation (target −
  actual) and colours both deviations green/orange/red. Tests: `test/summary.test.mts`,
  `test/events.test.mts` "finds the grind the cloud links the shot to, never one by time",
  `test/device.test.mts` "fires with yield, shot time and the dose and ratio of the grind the cloud
  links it to".
- **Answered by the first mobile-API probe (2026-10-07):** a wrong password gives 401 with an empty
  body (the client already treats it as rejected credentials); `device-union/query` with
  `GRINDER` works for home accounts, but pairing keeps `admin-service/device/query`, which works
  too; recipe mode only shows `Gbw`, so `recipe_mode` keeps the raw value. Details in
  docs/sync-api.md (Q1, Q6, Q9, Q12).
- **`scripts/probe.mjs` targets the mobile API.** It probed the web-dashboard shot-history query,
  which refuses home accounts. It now queries the mobile endpoints the app uses (devices per class,
  the status block, 7 days of grinds and shots with the value sets of `triggerMode`, `recipeMode`,
  `stopType` and every field path, recipes, recipe thresholds), optionally a wrong password
  (`--bad-login`), and runs the app's own `lib/SyncClient.mts` end to end (Node 24 imports `.mts`
  directly). The report stays redacted (any `…Id` key, serials, e-mails, tokens).

- **A 0.0 g grind counted as a purge.** The grinder reports `weightActual: 0` when it didn't weigh a
  grind (2026-10-02 13:31, target 20 g, followed by a 42.5 g shot; the official app shows −20 g).
  The purge rule (dose < 5 g) fired "Grind completed" with `is_purge` and kept the previous grind
  on the capabilities. Decision and fix: 0 mg parses as an unknown dose (`doseG: null`), which is
  never a purge. Tests: `test/events.test.mts` "treats a grind weight of 0 as unknown…",
  `test/device.test.mts` "treats an unweighed (0.0 g) grind as a real grind…".
- **Per-grind capabilities kept stale values.** `show()` skips unknown values, so an unknown dose or
  a recipe without a target left the previous grind's value on the device. Fix: the grind
  capabilities use `showOrClear()` (`lib/SyncDevice.mts`), which sets null. Test:
  `test/device.test.mts` "clears a target when the recipe of the newest grind has none".
- **The Sync Scale's "Paired grinder" label went stale after re-pairing.** It was only set at
  pairing. Fix: the scale device refreshes `serial` and `grinder` every 10 minutes via
  `listScales()`; a cloud error is only logged. Test: `test/scale.test.mts` "keeps its serial and
  paired-grinder labels current…".
- **Verified on live data (2026-10-02):** `brew-event/find` returns shots in the assumed shape (the
  app showed 1.1 g / 454.5 s and 42.5 g / 28.0 s, matching the official app), and scale listing
  works for a home account (the Sync Scale was paired).

## Before 1.0.0 (unreleased, 2026-10-01 – 2026-10-02)

- **The grinder device stopped starting after disc usage/health were hidden.** The migration called
  `removeCapability('disc_health')`, but the capability's definition had been deleted too, and Homey
  rejects removing an unknown capability ("Invalid Capability", 404). `onInit` failed, so the device
  never polled and the widget showed stale data ("today: 0"). Fix: the definitions are back in
  `.homeycompose/capabilities/` (not in the driver), and a failed removal is only logged. Gotcha:
  never delete a capability definition while a migration still removes it. Tests:
  `test/device.test.mts` "keeps starting and polling when removing an old capability fails",
  `test/manifest.test.mts` "capabilities removed from existing devices are still defined".
- **The widget missed most of the day's events.** Polls only read from 5 minutes before the
  newest event seen, and the recent lists only took first-seen events, so on 2026-10-02 only 1 of
  the 4 events of the day reached the widget (and that one, a 0.0 g grind, counted as a purge).
  Fix: every poll reads the whole last 24 hours and merges everything into the recent lists.
  Tests: `test/device.test.mts` "reads the whole last 24 hours on every poll…",
  `test/summary.test.mts` "lists the maintainer's day like the official app…".

- **Repo, folder and app id all renamed to `nl.stefanrenne.mahlkonig-sync`** (GitHub repo was
  `nl.stefanrenne.mahlkonig`; the app id and local folder were `nl.stefanrenne.mahlkoenig-sync`).
  The app had never been published, so the id change had no effect on users. Gotcha: a test
  install under the old id (`nl.stefanrenne.mahlkoenig-sync`) may still be on the maintainer's
  Homey; remove it there.
- **The HA integration's endpoint doesn't work for home accounts.** The shot-history query
  (`dashboard-service/shot-history/query`) needs a `storeId`; a home ("FAM") account has none, and
  every alternative body (`companyId`, `grinderId`, both, as numbers or strings) is refused with
  403/400. The admin web dashboard refuses home accounts outright. Fix: the app uses the mobile API
  instead (`docs/sync-api.md`, Mobile API). Gotcha: don't "simplify" back to the HA endpoint.
- **Charles showed `socket://` instead of `https://`** for the Sync app. The app is Flutter and
  ignores the phone's HTTP proxy, so a proxy only sees raw TLS. Fix: mitmproxy in WireGuard mode
  (`mitmweb --mode wireguard -s scripts/capture.py`), which captures all traffic; the app does no
  certificate pinning.
- **The first capture redaction missed identifiers.** Keys like `toBrewerId`, `fromDeviceId`,
  `profileId` and the `?key=` query value passed through `scripts/capture.py`. Fix: any key ending
  in a device/user/organisation id is now aliased (`ID_KEY_RE`), plus `key` and `profileId`.
  Gotcha: check every new capture for leaks before using it (grep for known serials/ids).
- **The probe tested the refresh before the queries**, which made it unclear whether later 403s
  were caused by the refresh. They weren't (the refresh returned the same token), but the probe
  now refreshes last. Gotcha: run anything that can change session state at the end of a probe.
- **A probe report was deleted by a cleanup command** (`rm -rf probe-output` after an offline test
  also removed a real report; it was restored from its already-read content). Gotcha: in
  `probe-output/`, only ever delete files by exact name.
