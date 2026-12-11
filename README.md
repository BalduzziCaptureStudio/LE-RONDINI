# Le Rondini — website

A single-page static site (no framework, no build step) for the holiday apartment
Le Rondini in Gromo (BG). Italian by default, English via the IT/EN toggle.

```
le-rondini-site/
├── index.html        page structure + Italian text (shown before JS runs, to Google and to Facebook)
├── content.json      all copy, "it" and "en"
├── styles.css        design (colours/fonts at the top as CSS variables)
├── main.js           language toggle, lightbox, fade-in, form without reload
├── images/           photos (WebP + JPG, several sizes)
├── fonts/            Cormorant Garamond + Jost, self-hosted (no Google requests)
├── netlify.toml      Netlify config: cache + security headers
├── robots.txt, sitemap.xml, favicon.svg
└── tools/prepare_images.py   resizes a photo into all the files the page needs
```

---

## 1. Before going live: fill in the placeholders

Search the folder for `PLACEHOLDER` and replace each one:

| Placeholder | Where | Replace with |
|---|---|---|
| ~~`DOMAIN_PLACEHOLDER`~~ | done: `lerondinigromo.it` (Netlify's primary domain; www redirects to it) in `index.html`, `robots.txt`, `sitemap.xml` | If the domain changes, search for `lerondinigromo.it` and replace it |
| `[PLACEHOLDER: …]` | Privacy note, in `content.json` (it + en) **and** `index.html` | Data controller name and email, retention period |

Find & replace in any text editor (VS Code, BBEdit, TextEdit in plain-text mode) works fine.
The privacy text is a sensible starting point for a contact form, not legal advice.

**Already set:**

- WhatsApp: `https://wa.me/61431798927` in `index.html`. To change the number, edit the digits
  after `wa.me/`, in international format with digits only (no `+`, no spaces).
- Airbnb: removed from the site (not in use at the moment).
- Prices: `content.json` → `hero.facts`, `enquiry.rates` (per night, minimum stay, final cleaning) and `enquiry.monthly` (it + en), plus the same Italian text in `index.html`.

The WhatsApp message is pre-filled in the visitor's language. Change the wording in
`content.json` → `contact.whatsappMessage`.

---

## 2. Editing text

All copy lives in **`content.json`**, under `"it"` and `"en"`. Keep the structure (keys,
quotes, commas) intact; only change the text between quotes.

**Important:** the Italian text is also written directly in `index.html`, so that the page
works without JavaScript and so Google/Facebook see it instantly. When you change Italian
text in `content.json`, make the same change in `index.html` (look for the matching
`data-i18n="…"` attribute). English lives only in `content.json`.

Page title, description and the Facebook/WhatsApp link preview text are in the `<head>` of
`index.html` (`og:title`, `og:description`, `twitter:*`). The title and description in both
languages are also in `content.json` → `meta`.

The "Gromo" section (title, the line "Uno dei borghi più belli d'Italia", photo alt text and the three
distances) is in `content.json` → `gromo`; the numbers (15 min, ~15 min, ~90 min) are in `index.html`.

The "Nei dintorni" places ("I nostri consigli"): names, villages and links are in `index.html`
(section 6); the short descriptions are in `content.json` → `nearby` (it + en). Map links are Google Maps searches.

To preview locally, run a tiny server from the folder (double-clicking `index.html` won't
load `content.json`, so the toggle won't appear):

```bash
cd le-rondini-site && python3 -m http.server 8000
```

Then open http://localhost:8000.

---

### WhatsApp button and seasonal pop-up

- The floating **WhatsApp** button is the `wa-float` link near the end of `index.html`.
- The pop-up (`id="promo"`) appears 4 seconds after loading, **until the date in `data-until`
  (8 December 2026, inclusive)**, then never again. It stores nothing in the browser, so it comes back
  after a reload. For another occasion: change `data-until`, edit the texts in `content.json` →
  `promo` (it + en) and in `index.html`, including the pre-filled message in its WhatsApp link.
  To switch it off, delete the whole `promo` block or set a past date.

---

### The host's story

The section before the enquiry form (photo + "La casa dove sono cresciuto") is in `content.json` →
`story` (it + en) and in `index.html`. The photo is `images/davide.jpg/.webp` (800×1064, EXIF removed),
made, uncropped, from `WINTER/TO BE USED/IMG_8057.jpg`.

---

### Availability calendar and prices

The calendar above the enquiry form reads **`calendario.json`**:

- `prezzi`: `base` (110) and `alta` (150), per night.
- `altaStagione`: the nights charged at the high rate, every year, as month-day (`"07-01"` to `"08-31"` =
  July and August; `"12-05"` to `"12-07"` = the Sant'Ambrogio long weekend; `"12-23"` to `"01-06"` =
  Christmas holidays). Both ends are included.
- `pulizie`: final cleaning, 40 € up to 4 guests, 60 € for 5–6.
- `occupato`: **add one line per booking**, e.g.
  `{ "arrivo": "2026-12-24", "partenza": "2026-12-27" }` (the departure night stays free for the next
  guest). Then commit and push: Netlify republishes and the dates show as booked.

The guest picks arrival and departure; the date fields fill in, and the form sends an extra field,
`preventivo` (nights, guests and estimated total), in the e-mail notification. It is an estimate:
the booking is confirmed only when you reply. The price table next to the form (`enquiry.rates` in
`content.json` and in `index.html`) must be kept in line with `calendario.json` by hand.

---

## 3. Replacing photos

The page currently uses `WINTER/TO BE USED/TERRAZZAFINAL.jpg` (hero, exported with `--quality 90`); behind "In breve", photo 17 (`_DSF0420`, path and snowy peaks) faded and, for the gallery (in page order), 01 = 0114 terrace,
19 = `_DSF0454` (the house's wisteria, right next to the terrace), 02 = 0116 living detail, 22 = 0104 (living room with the pellet stove, the big photo of the second row),
23 = 0109 (from the kitchen into the living room), 07 = 0108 (kitchen with the long table), 09 = 0110 (double
bedroom). "Lo spazio" shows 10 = 0103 (twin bedroom) under the text and 06 = 0117 (bed detail) beside
it; they are not in the gallery, so nothing appears twice. The aerial shot of the medieval village
(12, from the video still) is the photo of the "Gromo" section. 11 = 0115 (bathroom) comes last. Photos 03, 04, 05 (old living room shots) and 08 (kitchen corner)
were removed; their numbers are not reused.

The "Tutto l'anno" section (seasons, photos and tips) uses 13–18, 20 and 21: the "Inverno" card shows 20 (`_DSF5062`), the
"Estate" card 14 (`_DSF0430`, no snow), and the grid below 13, 16, 15, 18, 17, 21 (`_DSF0424`,
`_DSF0441`, `_DSF0433`, `_DSF0436`, `_DSF0420`, and 21 = `BALDUZZI-CAPTURE0026`, the fisherman). The
first grid tile is shown large. The originals of 13–20 were moved to `foto-aggiunte/`, next to the site folder, so they
aren't published.
The floor plan ("La pianta") is its own section (colours in `styles.css` under "5a"). The rooms carry
numbered dots 1–6 that match the numbered list next to it (`content.json` → `planband.legend`); if you
reorder that list, move the numbers in the plan (`plan__marker`) too.

Don't put original photos inside the site folder: everything in it gets published, including the
GPS position stored in camera files. Use the script, which writes clean copies into `images/`.

Each photo exists in several files (WebP + JPG, large + small), so phones download only
what they need. The easiest way to replace one is the helper script, which also converts to
sRGB and strips EXIF/GPS data:

```bash
cd le-rondini-site
python3 tools/prepare_images.py 05 ~/Desktop/new-photo.jpg     # gallery slot 05
python3 tools/prepare_images.py hero ~/Desktop/terrace.jpg
python3 tools/prepare_images.py og ~/Desktop/terrace.jpg --focus-y 0.4
```

- The hero is always shown **uncropped**: edge to edge on phones; on computers it sits in the same
  column as the text, aligned with its edges. If a new hero has a different shape, update `width`/`height` on the hero `<img>`
  in `index.html` (the script prints them).
- `--focus-y` (og only): vertical centre of the 1200×630 Facebook/WhatsApp preview crop.
- Needs Python 3 + Pillow (`pip3 install Pillow` if it's missing).

**Recommended source sizes:** hero at least **2400 px wide**; gallery at least **1600 px on
the long side**. Smaller sources are kept at their own size (never upscaled).

If you'd rather export by hand (e.g. from Lightroom), these are the files the page expects:

| Slot | Files in `images/` |
|---|---|
| Hero | `hero-terrazza.jpg/.webp` 2400 px wide · `hero-terrazza-1200.jpg/.webp` 1200 px wide · `hero-terrazza-800.jpg/.webp` 800 px wide |
| Link preview | `og-terrazza.jpg` 1200×630 |
| Gallery NN | `NN.jpg/.webp` 1600 px long side (lightbox) · `NN-800.jpg/.webp` 800 px long side (grid) |
| Swallows | `rondini.jpg/.webp` 1000 px wide: the painted swallows, with the wall flattened to pure white. The page shows them with "multiply", so the white disappears into the page colour. Made from a screenshot (1892 px); a full-resolution photo of the painting would make them a little crisper. |

Notes:
- The gallery is laid out in rows (see `gallery__row` in `index.html`): each photo has a shape class
  (`r-land` 3:2, `r-43` 4:3, `r-sq` square, `r-port` 2:3 portrait) so rows keep equal heights without
  cropping. If you swap a photo for one with another shape, change that class.
- If a new gallery photo has a different **orientation** than the one it replaces, update its
  `width`/`height`/`data-w`/`data-h` and the `srcset` widths in `index.html` (the script prints
  them), and the item's shape class (see the gallery note above).
- Update the photo's description (alt text) in `content.json` → `gallery.alts` (it + en) and in
  `index.html`. I wrote the current alt texts from looking at the photos; please check them.
- Photos are cached by browsers for a day (see `netlify.toml`). After replacing a photo with the
  same file name, add or raise `?v=N` after its name everywhere in `index.html` (e.g. `images/01.jpg?v=3`),
  so returning visitors get the new one immediately.

---

## 4. Deploying on Netlify

### First deploy (recommended: Netlify CLI, reads `netlify.toml`)

You already have Node.js on this Mac.

```bash
cd "/Users/balduzzicapture/Desktop/FOTO E DOC CASA 21 PER REALESTATE/le-rondini-site"
npx netlify-cli deploy --prod --dir .
```

The first time, it opens the browser to log in and asks whether to create a new site; give it
a name (e.g. `lerondini-gromo` → `https://lerondini-gromo.netlify.app`). Re-run the same command
to publish every later change.

Alternatives: connect a GitHub repository (Netlify → Add new site → Import from Git; publish
directory `.`, no build command), or drag the folder onto Netlify's "Deploy manually" area. If you
use drag-and-drop, check afterwards that the security/caching headers are present
(`curl -I https://your-domain/`); if not, use the CLI or Git instead.

### Enable the form and email notifications

1. In Netlify: **Project configuration → Forms → Enable form detection**, then deploy once more
   (the form named `richiesta` should now appear under **Forms**).
2. **Project configuration → Notifications → Emails and webhooks → Form submission notifications →
   Add notification → Email notification**: enter your email, choose form `richiesta`, save.
3. Send yourself a test enquiry from the live site. Submissions are also listed in the **Forms**
   tab; anything caught by the spam filter is under "Spam submissions".

(Menu names occasionally change in Netlify's UI; "Forms" and "Notifications" are the sections
to look for. The free plan includes 100 form submissions per month.)

### Domain

- Using the free `*.netlify.app` address: just put it in place of `DOMAIN_PLACEHOLDER`.
- Custom domain: **Domain management → Add a domain**, follow the DNS instructions; HTTPS is
  automatic. Then replace `DOMAIN_PLACEHOLDER` with it and deploy again.

### After going live

- Check the Facebook/WhatsApp preview with the **Facebook Sharing Debugger**
  (developers.facebook.com/tools/debug): paste the URL, click "Scrape Again" after any change to
  the image or text.
- Optional: add the site to Google Search Console and submit `sitemap.xml`.

---

## 5. Technical notes

- Fonts are self-hosted (no requests to Google: faster, and no visitor IPs sent to third parties).
- Content-Security-Policy only allows files from the site itself. If you later add analytics,
  maps or embeds, their domains must be added to the CSP in `netlify.toml`.
- Without JavaScript the page is fully readable in Italian, gallery links open the full photo,
  and the form still submits (Netlify then shows its standard thank-you page).
- Lighthouse (mobile, local test, 4 Nov 2026): Performance 95, Accessibility 100,
  Best Practices 100, SEO 100.
- The Facebook/WhatsApp preview image (`og-terrazza.jpg`) is the one deliberate crop: those
  previews are always 1.91:1, so a crop is unavoidable there.

**Photo moves (Nov 2026):** the gallery is now 22 (big) + 01 and 23 stacked, then 07, 09, 11. The wisteria (19)
is the faded background of "Da sapere"; the drinks detail (02) is a faded decoration in the top corner of the
enquiry section.

**Holiday offer (Dec 2026):** `calendario.json` -> `offerta` takes 10% off the nights from 23 Dec to 6 Jan for
requests made until `prenotaEntro`; the pop-up (`promo` in `content.json`, `data-until` in `index.html`) ends the same day.
Both stop by themselves. Minimum stay over the holidays is 4 nights, like the rest of the year (`eccezioniMinimo` is empty; add an entry to lower it for a period).
