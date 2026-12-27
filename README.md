# OMOCHI TOUCH

An interactive art playground featuring OMOCHI. Twenty-four original procedural art series, eight palettes, 17 OMOCHI cutouts, one guest cutout and 30 photo layers, including six color-paper portraits. Arrange, pinch to resize, twist to rotate and layer images; compositions stay in the browser and can be exported as PNG.

Includes thirty selections from CRATE DIGGIN’, Premium Cuts Listed and SUBURBIA CLASSICA. A visible YouTube player loads without autoplay; playback starts when the visitor taps its native play button. Images are not uploaded. Music is not included in PNG exports.

Credit: 宮崎直哉 — https://djnaoyaman.github.io/profile.html

Artwork is independently created, inspired by artistic movements; no official museum or movement-organization affiliation is claimed. The supplied cutouts retain their photographed poses. Cutout 01 has a locally retouched cheek edge. Cutouts N03 and N07 use assisted background removal and small contour repairs. Photograph copyrights remain with their owner; repository visibility does not grant a license to reuse them. Nimbus Sans font license: `assets/FONT-LICENSE.txt`.

Static HTML/CSS/JavaScript; no build step. Serve this directory or enable GitHub Pages from the repository root.

Original outlined wordmark uses Bebas Neue and Allura under SIL OFL 1.1. License notices: `assets/BebasNeue-OFL.txt` and `assets/Allura-OFL.txt`. Photo-only home-screen icons are intentionally unchanged.

MINA analytics is off by default. Each visit requires adult or guardian confirmation and explicit consent in the footer privacy settings. Previous opt-outs are respected. Only a page view and successful PNG generation are measured. The editor does not send artwork, photographs, inputs, layer counts, coordinates or music selections to analytics. A generated PNG does not confirm a download. YouTube connections are separate. Step-specific UI sounds are automatic, with a global ON/OFF control.

Precise small cutouts have per-asset size caps to protect source detail (the added N05 and N04 silhouettes are limited to approximately280CSSpx on its longest side at the maximum canvas display size).

Default cutout: original fourth cutout (cut11.png, stable asset index 9), shown first. Existing saved compositions retain their asset indices.


## Measurement checks

Run `node tests/mina-measure.cjs` offline. The page loads the shared consent code in `mina-measure.js`. The export listener in `analytics.js` only signals successful generation.

## Visible site update date

The footer's **サイト最終更新** is the actual published-source revision date in Japan Standard Time, not a visitor clock, weather observation, article fact-check or author-profile review date. It is visible without JavaScript. Content-specific dates remain separate.

For each site release, run `python3 scripts/site-update-date.py --date YYYY-MM-DD` using the actual release date in JST. Commit `site-update.json` and its listed HTML pages with the change; use `--check-content` before committing. CI also checks Git history and rejects a date differing from the latest published-source change. Tests/docs/CI-only edits and SUBURBIA's independently dated weather cache do not advance this date. This is an explicit release step, not an automatic runtime date. A release crossing midnight JST must refresh its date and checks before publication.

The read-only **Site update date** workflow verifies synchronization and captures visible footers at 390/1280px, including repeat loads and JavaScript-disabled checks, with external browser requests blocked. It adds no runtime request, tracking or deployment permission.
