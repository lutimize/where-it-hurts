# Where It Hurts

A pictogram pain board for a patient and a clinician who do not share a language.

The patient taps where it hurts on a body map, picks what the pain feels like from pictures, rates it 0 to 10, says when it started and adds other symptoms. The clinician then reads the same answers in **their** language, while the patient checks a copy in **theirs**. The clinician can ask follow-up yes / no questions that appear large in the patient's language with big Yes / No / Not sure buttons.

- **Offline first.** A service worker caches the whole app after the first visit. It keeps working with no signal.
- **Nothing leaves the device.** No account, no server, no analytics, no storage. Reloading the page forgets everything.
- **Pictures + words + voice.** Every choice has a pictogram and a label; a "Read aloud" button uses the device's own speech voice when one exists, and says so plainly when it does not.
- **Right-to-left aware.** Arabic runs right-to-left everywhere except the body map and pain scale, which keep a fixed physical layout.
- **Left and right are the patient's own.** The front view shows the patient's right on the viewer's left (like looking at a person), the back view the opposite, and both views label the sides.
- **Accessible.** Large touch targets (44 px minimum, 56 px for main actions), keyboard support on the body map (Tab, Enter, Space), visible focus, pattern + border (not only color) for selected areas, screen-reader announcements.
- **Not a diagnosis.** It describes; it never suggests what is wrong or what to do.

Languages in this prototype: English, Español, Français, العربية, 한국어. Any pair works (patient in one, clinician in another).

> The non-English text was drafted for this prototype and has **not** yet been reviewed by medical interpreters. It must be reviewed by native speakers before real clinical use.

## Run it

No build step and no runtime dependencies.

```bash
node scripts/serve.mjs        # http://127.0.0.1:5173/
```

Any static host works (GitHub Pages, Netlify). The service worker needs `https://` or `localhost`.

## Tests

```bash
npm test                      # unit tests (node --test)
npm install                   # only for the headless check below (playwright-core)
node scripts/check.mjs shots <path-to-chrome-or-headless-shell>
```

`test/core.test.js` checks that every language pack has every key and placeholder, that the summary keeps a fixed order in every language, that left/right are mapped correctly in both views, that the app code makes no network requests and uses no storage, and that the service worker caches every file the page loads.

`scripts/check.mjs` walks the full flow in a headless browser (Arabic patient, English clinician; then Spanish patient, Korean clinician at 375 px), asserts what the clinician sees, tests keyboard use and accessible names, checks for horizontal overflow on a phone, reloads **offline**, and writes screenshots plus a print PDF.

## Add a language

Add a pack to `lib/i18n.js` (copy the English keys) and an entry in `META` (`name`, `dir`, speech code). The tests fail until every key is translated.

## Files

| Path | What |
| --- | --- |
| `index.html`, `styles.css`, `app.js` | the app |
| `lib/i18n.js` | language packs |
| `lib/model.js` | state and summary logic (pure, tested) |
| `lib/body.js` | body map regions |
| `lib/icons.js` | hand-drawn pictograms |
| `sw.js`, `manifest.webmanifest` | offline cache and install |

## License

MIT, Copyright (c) 2026 Jiin Jeon.
