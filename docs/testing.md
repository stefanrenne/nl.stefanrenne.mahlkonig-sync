# Testing

Vitest runs the `.mts` sources directly. `npm test` first type-checks the tests
(`tsc -p test/tsconfig.json`), then runs `vitest run`.

## Setup

| File | Role |
|---|---|
| `vitest.config.mjs` | Aliases `homey` (only exists inside the Homey runtime) to `test/mocks/homey.mts`. |
| `test/mocks/homey.mts` | `App`, `Device`, `Driver` stand-ins. The `Device` keeps capabilities, values, settings, store (JSON-copied like Homey's) and availability in plain fields, and records `error()` calls in `errors`. `setCapabilityValue` throws for a capability the device doesn't have. |
| `test/helpers/fake-homey.mts` | `createFakeHomey()`: flow cards (`FakeCard` with a `trigger` spy, `tokens()` and `run()`), `__` returning the key (plus placeholders as JSON), `i18n.getLanguage() = 'en'`, `clock.getTimezone() = 'Europe/Amsterdam'`, `setTimeout`/`clearTimeout` and `setInterval`/`clearInterval` spies, an `api.realtime` spy, `drivers.getDriver(id).getDevices()` backed by the returned `devices` map, and `dashboards.getWidget()` that records autocomplete listeners in `widgetAutocomplete`. Loads the real generated `app.json` as `manifest`. |
| `test/fixtures/*.json` | Real responses from the official app (grind events with the maintainer's purge and 20 g shot, last events, device record, scale binding, scale list, brew events with and without a grind link), with every identifier replaced by a fake one. |
| `test/tsconfig.json` | Extends the root config with `noEmit` and `rootDir: ".."`, and re-declares `exclude` (the root excludes `test/`). |
| `.homeyignore` | Keeps `test/`, `scripts/`, `docs/`, `probe-output/` and the configs out of the app bundle. |

## Test files

| File | Covers |
|---|---|
| `test/syncClient.test.mts` | Login (request shape, 400/401/403 → `SyncAuthError`, missing token, network and server errors, no password in errors), token reuse, refresh before expiry with the non-rotating refresh token, re-login when refresh fails, one retry on 401, giving up on a second 403, one shared login for concurrent calls, and the request/response shape of every data endpoint. Uses a routed fake `fetch` and an injected clock. |
| `test/events.test.mts` | Parsing and unit conversion, device vs cloud date, "0 means no target", purge rule and threshold, ratio, dose pairing window, the baseline, overlap dedupe, ordering, purge-after-shot, the bounded seen-list, and shots. |
| `test/device.test.mts` | The device with a fake client: baseline poll, capabilities, status and scale capabilities, label settings, poll windows, trigger tokens (including `is_purge` and `portafilter_detected`), no repeats across restarts, the 60-minute age limit, shot tokens, unavailable + exponential backoff + recovery, auth message, status failures not blocking grinds, no password in logs, settings changes, repair, deletion, and the condition. |
| `test/driver.test.mts` | Grinder pairing (login validation, device list with credentials in the store, rejected vs unreachable, no grinders), repair (updates credentials, refuses another account), the condition's run listener, `deviceName`. Covers the shared `lib/SyncDriver.mts`. |
| `test/scale.test.mts` | The Sync Scale: capabilities (no dose/ratio), baseline, poll window, trigger tokens and order, age limit, restarts, errors; pairing with serial and paired-grinder labels, no scales, repair. |
| `test/summary.test.mts` | The widget timeline: the maintainer's day of 2026-10-02 as the official app shows it (one grind matched with its shot, deviations from the 20 g target, "1: -" for a 0 g grind), the entry count, the ratio, the 15-minute matching window, one shot per grind, never a grind after the shot, duplicates and nulls, and the list from a stored state. |
| `test/widget.test.mts` | The widget API (`getTimeline` for the chosen grinder with its count, the count fallback, unknown device) and the grinder picker in `app.mts`. |
| `test/presence.test.mts` | `probeHost` (accepted and refused = online, time-out and unreachable = offline), `lookupFirst`, `isGrinderAnnouncement` (name/host/full name, case, id 1 vs 10). |
| `test/manifest.test.mts` | Every compose file translated into every locale, no empty args/tokens (including driver flow cards), `app.json` matches the compose card ids, every driver capability is defined, the runtime scale capabilities exist, every image (PNG or JPEG) exists with the size Homey requires, the brand colour, the description, only translators as contributors, the App Store readme naming the devices and the delay, locale keys match, a README per language, versions in sync, a changelog entry for the current version, and per widget: in `app.json` with its api routes, previews and page present. |

## Conventions

- Time: `vi.useFakeTimers({ toFake: ['Date'] })` with `vi.setSystemTime(...)`; the device never
  waits on real timers because `homey.setTimeout` is a spy and tests call `tick()` / `poll()`.
- Devices and drivers are subclassed in the test to override `createClient()` and constructed via
  `as unknown as new (...) => Harness`, because the Homey types don't declare a constructor.
- Assert on translation keys (`errors.auth`, `pair.unreachable`), not on English text.
- Known bugs get an `it.todo` with a pointer to TODO.md; a fix replaces it with a real test.
- Regression tests are named `(regression <hash>)`.

- Device tests never touch the network: the test subclasses override `probe()` (and the scale's
  `resolveAddress()`) with a controllable `network` stand-in.
