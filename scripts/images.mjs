#!/usr/bin/env node
// Generates every icon and image of the app: the Mahlkönig crown as the app icon, a photo of
// Mahlkönig grinders for the App Store images, drawn device icons, photos of the devices on white
// for the driver images, and black/white widget previews.
//
//   npm install --no-save sharp && node scripts/images.mjs
//
// Writes assets/icon.svg, assets/images/*.jpg, drivers/<id>/assets/icon.svg,
// drivers/<id>/assets/images/*.png and widgets/espresso/preview-{light,dark}.png.
// All shapes are filled (no strokes), so the SVG icons also work where Homey recolours them.

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

// The Mahlkönig crown, as in the Mahlkönig logo and the Sync app icon. Traced from the vector logo
// in Mahlkönig's E64 WS product brochure (the white crown inside the red triangle, without the
// frame and the wordmark) and scaled into the 960 box.
const crown = ['M 469.2 193.3 C 463.7 198.9 458.8 204.4 458.3 205.5 C 457.4 207.3 457.5 209.8 458.9 243.5 C 463.9 361.8 465.1 478.8 462.1 538.4 C 460 579.8 450.1 603.4 431 612.6 L 426.7 614.6 417.7 614.6 C 410.9 614.6 407.9 614.4 405 613.6 C 390 609.5 371.1 593.8 364 579.5 C 363.2 577.9 360.9 572.4 359 567.4 C 357 562.3 353.7 554.5 351.7 550.1 C 339.8 523.7 333.7 502.2 320.8 441.1 C 316.6 421.1 313.1 405.6 307 379.7 C 305 371.4 303.9 369.4 301.8 370.4 C 300.5 371.2 271.2 401.8 270.3 403.5 C 269.1 405.5 269.3 406.3 275.3 426.4 C 298.3 502.9 316.7 569.7 323.5 601.4 C 325.7 611.5 325.9 626.3 323.8 633.7 C 320 647.7 310.7 659.5 300.5 663.5 C 296.2 665.2 286.7 665.6 280.9 664.3 C 270 661.9 263.6 657.1 250.8 642 C 235.4 623.9 203.3 593.7 157.2 553.9 C 142.6 541.3 142 540.9 140.2 541.3 C 138.2 541.8 113.3 568.5 113.3 570.1 C 113.3 572 113.9 572.7 121 577.7 C 159.8 605.2 206.8 653.7 242.5 702.9 C 246.4 708.3 250 713 250.5 713.4 C 251.8 714.5 253.7 714 266.6 709.5 C 319.4 691 383.8 679.2 449.2 676.1 C 455.8 675.7 480.6 675.5 504.2 675.5 C 609.6 675.5 621.6 677.5 690 706.7 C 706.3 713.6 707.9 714.2 709.3 713.6 C 710.5 713.1 715.1 707.1 725.4 692.7 C 777 620 784 613.1 842.3 575.5 C 849.7 570.7 850.1 571.7 834.5 555.2 C 827.4 547.8 821.1 541.5 820.4 541.3 C 818.5 540.9 817.9 541.3 800.9 556 C 755.7 595.1 725.1 624.1 708.2 643.8 C 698.9 654.6 695.5 657.7 688.8 661 C 677.5 666.7 664.6 666.5 655.4 660.4 C 643.2 652.4 636.3 638.4 636.3 621.7 C 636.3 600.8 650.3 544.8 683.6 432.7 C 691.2 406.9 691.5 405.6 690.3 403.5 C 688.8 400.8 659.2 370.4 658.2 370.4 C 656.2 370.4 655.7 372.1 645.4 419.5 C 628.2 498.8 621.9 521.2 608.9 549.9 C 606.9 554.4 604.4 560.2 603.5 562.8 C 595.8 583.8 589.7 592.5 575.1 603.5 C 563.3 612.4 557 614.6 543.1 614.6 L 533.9 614.6 529.6 612.5 C 511.4 603.6 501.1 578.5 498.5 537.1 C 498.2 532.2 497.6 510.3 497.2 488.5 C 496 418.3 498 320.3 502.9 215.6 C 503.2 208.7 503.1 207.2 502.3 205.5 C 500.9 202.6 481.7 183 480.3 183 C 479.6 183 475.6 186.7 469.2 193.3 M 429.5 696.6 C 376 697.6 358.8 700.9 283.9 724.9 C 267.6 730.1 266.1 730.8 266.1 732.7 C 266.1 733.3 269.3 739.6 273.2 746.6 C 277.1 753.6 282.5 763.4 285.2 768.3 C 291.5 780 290.8 779.6 301.3 776.5 C 333.9 766.6 378.9 758.7 421.8 755.4 C 451.9 753 555.9 751.6 574.9 753.3 C 598.7 755.5 609.8 758.3 642.6 770.5 C 649.4 773 657.8 775.9 661.3 777 C 669.6 779.6 669.3 779.8 675.1 768.3 C 681.3 756 687.2 745.3 690.9 739.5 C 694.7 733.5 694.7 732.2 691 730.4 C 687.3 728.6 648.1 718.2 636 715.8 C 634.1 715.5 629.9 714.5 626.8 713.8 C 623.6 713 618.8 712 616.1 711.6 C 613.4 711.1 609.5 710.3 607.4 709.8 C 590.4 705.9 540.8 699.3 513.4 697.4 C 504.8 696.8 448.4 696.2 429.5 696.6'];
// The black Mahlkönig E64 WS, front view (154 × 390 mm): wide lid, bean hopper that narrows to the
// collar, body with rounded shoulders, display with the knob beside it, spout, portafilter fork, foot.
const grinder = {
  solid: [
    'M318 70 H642 A14 14 0 0 1 656 84 V104 H304 V84 A14 14 0 0 1 318 70 Z',
    'M312 114 H648 C644 200 616 262 572 296 H388 C344 262 316 200 312 114 Z',
    'M392 304 H568 L560 350 H400 Z',
    'M390 360 H570 A60 60 0 0 1 630 420 V846 H330 V420 A60 60 0 0 1 390 360 Z',
    'M318 852 H642 A12 12 0 0 1 654 864 V876 A14 14 0 0 1 640 890 H320 A14 14 0 0 1 306 876 V864 A12 12 0 0 1 318 852 Z',
  ],
  holes: [
    // display, knob, spout, fork (two arms on a plate)
    'M370 410 H526 A12 12 0 0 1 538 422 V502 A12 12 0 0 1 526 514 H370 A12 12 0 0 1 358 502 V422 A12 12 0 0 1 370 410 Z',
    'M586 444 A18 18 0 1 1 586 480 A18 18 0 1 1 586 444 Z',
    'M452 560 H508 L496 640 A16 16 0 0 1 480 652 A16 16 0 0 1 464 640 Z',
    'M376 690 H584 A12 12 0 0 1 584 714 H376 A12 12 0 0 1 376 690 Z',
    'M396 756 H564 A10 10 0 0 1 564 776 H396 A10 10 0 0 1 396 756 Z',
    'M466 714 H494 V756 H466 Z',
  ],
};

// The Mahlkönig Sync Scale seen from the front and a little above: the stadium-shaped top plate,
// its edge, and the front band with the display (shot time on the left, weight on the right).
const scale = {
  solid: [
    'M270 350 H690 A120 90 0 0 1 810 440 V520 A120 90 0 0 1 690 610 H270 A120 90 0 0 1 150 520 V440 A120 90 0 0 1 270 350 Z',
  ],
  holes: [
    'M152 446 A120 90 0 0 0 270 530 H690 A120 90 0 0 0 808 446 L798 446 A108 76 0 0 1 690 518 H270 A108 76 0 0 1 162 446 Z',
    'M312 552 H428 A10 10 0 0 1 438 562 V582 A10 10 0 0 1 428 592 H312 A10 10 0 0 1 302 582 V562 A10 10 0 0 1 312 552 Z',
    'M532 552 H648 A10 10 0 0 1 658 562 V582 A10 10 0 0 1 648 592 H532 A10 10 0 0 1 522 582 V562 A10 10 0 0 1 532 552 Z',
  ],
};

const svg = (w, h, body, viewBox = `0 0 ${w} ${h}`) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${viewBox}">${body}</svg>`;

// One path with even-odd holes, so the icon is a single filled shape with see-through cut-outs.
const shape = ({ solid, holes = [] }, fill) =>
  `<path fill-rule="evenodd" d="${[...solid, ...holes].join(' ')}" fill="${fill}"/>`;

const iconSvg = (comment, drawing, viewBox = '0 0 960 960') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">\n  <!-- ${comment} -->\n  ${drawing}\n</svg>\n`;

const png = async (file, markup, w, h) => {
  await sharp(Buffer.from(markup), { density: 72 }).resize(w, h).png().toFile(join(root, file));
};

// App images (250×175, 500×350, 1000×700): a photo, not a drawing. scripts/promo-photo.jpg is a
// 10:7 crop of Mahlkönig's own photo of two Mahlkönig grinders on a dark marble bar (Sync Scale
// product brochure, page 4). scripts/ is in .homeyignore, so the source is not in the app bundle.
const appImage = async (file, w, h) => {
  await mkdir(dirname(join(root, file)), { recursive: true });
  await sharp(join(root, 'scripts/promo-photo.jpg')).resize(w, h).jpeg({ quality: 85, mozjpeg: true }).toFile(join(root, file));
};

// Driver images (75, 500, 1000 square): a photo of the device on white, as the App Store
// guidelines require (1.4: no icons). The sources are Mahlkönig's own product photos with a
// transparent background, trimmed to the device: scripts/e64ws-photo.png (the black E64 WS,
// from mahlkoenig.com) and scripts/sync-scale-photo.png (from the Sync Scale brochure, page 3).
// The device fills 84 % of the longer side, centred.
const driverImage = async (photo, file, n) => {
  const fit = Math.round(n * 0.84);
  const device = await sharp(join(root, 'scripts', photo)).resize(fit, fit, { fit: 'inside' }).toBuffer();
  await sharp({ create: { width: n, height: n, channels: 3, background: '#fff' } })
    .composite([{ input: device, gravity: 'center' }]).png().toFile(join(root, file));
};

// Widget previews (1024 square): the timeline in the widget's layout, monochrome.
const preview = (dark) => {
  const c = dark
    ? { panel: '#1c1c1e', card: '#2c2c2e', muted: '#48484a', value: '#f2f2f7', rail: '#636366' }
    : { panel: '#ffffff', card: '#f2f2f7', muted: '#d1d1d6', value: '#1c1c1e', rail: '#aeaeb2' };
  const row = (y) => `
    <rect x="240" y="${y + 22}" width="160" height="22" rx="11" fill="${c.muted}"/>
    <rect x="240" y="${y + 62}" width="140" height="36" rx="18" fill="${c.value}"/>
    <rect x="560" y="${y + 62}" width="140" height="36" rx="18" fill="${c.value}"/>`;
  const card = (y, h, rows) =>
    `<rect x="210" y="${y}" width="666" height="${h}" rx="24" fill="${c.card}"/>${rows.map(row).join('')}`;
  const label = (y) =>
    `<circle cx="169" cy="${y}" r="12" fill="${c.rail}"/><rect x="210" y="${y - 12}" width="120" height="24" rx="12" fill="${c.muted}"/>`;
  const body = `
    <defs><filter id="s" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="8" stdDeviation="20" flood-opacity="0.12"/>
    </filter></defs>
    <rect x="104" y="140" width="816" height="740" rx="28" fill="${c.panel}" filter="url(#s)"/>
    <rect x="166" y="202" width="6" height="598" fill="${c.rail}"/>
    ${label(202)}${card(230, 120, [230])}
    ${label(392)}${card(420, 248, [420, 548])}
    <line x1="210" y1="544" x2="876" y2="544" stroke="${c.panel}" stroke-width="8"/>
    ${label(710)}${card(738, 120, [738])}`;
  return svg(1024, 1024, body);
};

const drivers = {
  e64ws: { drawing: grinder, photo: 'e64ws-photo.png', comment: 'Black Mahlkönig E64 WS, front view: lid, bean hopper, collar, body with display and knob, spout, portafilter fork, foot.' },
  'sync-scale': { drawing: scale, photo: 'sync-scale-photo.png', comment: 'Mahlkönig Sync Scale: stadium-shaped top plate and the front display with shot time and weight.' },
};

// Every icon's viewBox hugs its drawing (with a 2% margin of the longest side), so Homey draws it
// as large as it can inside its own badge or tile instead of adding its padding to the empty space
// of the 960 box. The outline is measured by rendering the drawing and trimming the empty edges,
// because paths with arcs can't be measured from their numbers.
const tightBox = async (drawing) => {
  const flat = await sharp(Buffer.from(svg(960, 960, drawing.replaceAll('#000', '#fff'), '0 0 960 960')))
    .flatten({ background: '#000' }).png().toBuffer();
  const { info } = await sharp(flat).trim({ background: '#000', threshold: 10 }).toBuffer({ resolveWithObject: true });
  const [x, y, w, h] = [-info.trimOffsetLeft, -info.trimOffsetTop, info.width, info.height];
  const m = Math.max(w, h) * 0.02;
  return [x - m, y - m, w + 2 * m, h + 2 * m].map((v) => Math.round(v)).join(' ');
};

const crownDrawing = crown.map((d) => `<path fill-rule="evenodd" d="${d}" fill="#000"/>`).join('\n  ');
await writeFile(join(root, 'assets/icon.svg'), iconSvg('The Mahlkönig crown, traced from the Mahlkönig logo.',
  crownDrawing, await tightBox(crownDrawing)));
for (const [w, name] of [[250, 'small'], [500, 'large'], [1000, 'xlarge']]) {
  const h = (w * 7) / 10;
  await appImage(`assets/images/${name}.jpg`, w, h);
}
for (const [id, { drawing, photo, comment }] of Object.entries(drivers)) {
  const icon = shape(drawing, '#000');
  await writeFile(join(root, `drivers/${id}/assets/icon.svg`), iconSvg(comment, icon, await tightBox(icon)));
  for (const [n, name] of [[75, 'small'], [500, 'large'], [1000, 'xlarge']]) {
    await driverImage(photo, `drivers/${id}/assets/images/${name}.png`, n);
  }
}
await png('widgets/espresso/preview-dark.png', preview(true), 1024, 1024);
await png('widgets/espresso/preview-light.png', preview(false), 1024, 1024);
console.log('images written');
