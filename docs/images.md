# Icons and images

Every icon and image of the app comes from `scripts/images.mjs`. Don't edit the PNGs or icon SVGs
by hand: change the shapes in the script and run it again.

```bash
npm install --no-save sharp && node scripts/images.mjs
```

`sharp` is not a dependency of the app. Install it only for this run.

## Style

The images follow the official Mahlkönig Sync app: black and white, with no colour accent. The
App Store images are the exception: a dark photo of Mahlkönig grinders.

| File | What it shows |
| --- | --- |
| `assets/icon.svg` | The app icon: the Mahlkönig crown, the same one as in the Mahlkönig logo and the Sync app icon. Homey shows it on the `brandColor`, which is `#000000`. |
| `assets/images/{small,large,xlarge}.jpg` (250×175, 500×350, 1000×700) | The App Store images, which Homey also shows at the top of the app's page: a photo, not a drawing. Two Mahlkönig grinders on a dark marble bar, a 10:7 crop of Mahlkönig's own photo in the Sync Scale product brochure (page 4). The crop is kept as `scripts/promo-photo.jpg` (2000×1400); `scripts/` is in `.homeyignore`, so it is not in the app bundle. JPEG, because a photo as PNG is over 1 MB. |
| `drivers/<id>/assets/icon.svg` | The device icons, drawn after the product photos in Mahlkönig's brochures: the black E64 WS from the front (lid, bean hopper, collar, body with display and knob, spout, portafilter fork, foot) for `e64ws`, and the stadium-shaped Sync Scale with its time and weight display for `sync-scale`. Each is one filled path with `evenodd` holes, so it still reads when Homey recolours it. |
| `drivers/<id>/assets/images/{small,large,xlarge}.png` (75, 500, 1000 square) | A photo of the device on white, filling 84 % of the longer side, centred. The App Store guidelines (1.4) require a photo, not an icon: Athom rejected the drawings in the first review. The sources are Mahlkönig's own product photos with a transparent background, trimmed to the device: `scripts/e64ws-photo.png` (the black E64 WS, from mahlkoenig.com) and `scripts/sync-scale-photo.png` (from the Sync Scale brochure, page 3). |
| `widgets/espresso/preview-{light,dark}.png` (1024 square) | The widget's timeline as placeholder bars in neutral greys, with black or white values. |

Every icon's viewBox hugs its drawing, with a 2% margin of the longest side, instead of the 960
box the shapes are drawn in. Homey adds its own padding inside the round app badge and the device
tile, so empty space in the SVG made the crown and the flat scale look small. The script measures
each outline by rendering the drawing and trimming the empty edges, because paths with arcs can't
be measured from their numbers.

`test/manifest.test.mts` checks the image sizes (PNG and JPEG) and the brand colour.

## The crown

The crown is Mahlkönig's own, not a redrawing. It was traced from the vector logo in Mahlkönig's
E64 WS product brochure: the white crown inside the red triangle, cut loose from the triangle's
white frame (the spike tips touch it, which is why they end at an angle) and without the wordmark.
The vector logo was rendered at 30 px per point, smoothed slightly to remove a sliver where two of
the logo's shapes overlap, and traced with potrace. The result is the one path in `crown` in
`scripts/images.mjs`. Trace it again only if Mahlkönig changes the logo.

The README's disclaimer (the app is not made by Mahlkönig) still applies. Using the crown and the
photo was part of the maintainer's terms-of-use decision (`COMPLETED.md`).
