# Icons and images

Every icon and image of the app comes from `scripts/images.mjs`. Don't edit the PNGs or icon SVGs
by hand: change the shapes in the script and run it again.

```bash
npm install --no-save sharp && node scripts/images.mjs
```

`sharp` is not a dependency of the app. Install it only for this run.

## Style

The images follow the official Mahlkönig Sync app: black and white, with no colour accent.

| File | What it shows |
| --- | --- |
| `assets/icon.svg` | The app icon: the Mahlkönig crown, the same one as in the Mahlkönig logo and the Sync app icon. Homey shows it on the `brandColor`, which is `#000000`. |
| `assets/images/{small,large,xlarge}.png` (250×175, 500×350, 1000×700) | The App Store images: the crown in white on black with a soft grey glow, and no text. |
| `drivers/<id>/assets/icon.svg` | The device icons, drawn after the product photos in Mahlkönig's brochures: the black E64 WS from the front (lid, bean hopper, collar, body with display and knob, spout, portafilter fork, foot) for `e64ws`, and the stadium-shaped Sync Scale with its time and weight display for `sync-scale`. Each is one filled path with `evenodd` holes, so it still reads when Homey recolours it. |
| `drivers/<id>/assets/images/{small,large,xlarge}.png` (75, 500, 1000 square) | The same drawing in black on white, as Homey expects driver images. |
| `widgets/espresso/preview-{light,dark}.png` (1024 square) | The widget's timeline as placeholder bars in neutral greys, with black or white values. |

`test/manifest.test.mts` checks the PNG sizes and the brand colour.

## The crown

The crown is Mahlkönig's own, not a redrawing. It was traced from the vector logo in Mahlkönig's
E64 WS product brochure: the white crown inside the red triangle, cut loose from the triangle's
white frame (the spike tips touch it, which is why they end at an angle) and without the wordmark.
The vector logo was rendered at 30 px per point, smoothed slightly to remove a sliver where two of
the logo's shapes overlap, and traced with potrace. The result is the one path in `crown` in
`scripts/images.mjs`. Trace it again only if Mahlkönig changes the logo.

The README's disclaimer (the app is not made by Mahlkönig) still applies. Whether the crown may
stay for publication is part of the terms-of-use decision in `TODO.md`.
