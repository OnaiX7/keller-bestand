// Generates the placeholder icon and splash sources in ./assets and the PWA icons in ./public/icons.
// Run with: npm run assets:placeholders
// To use your own artwork, replace the PNG files in ./assets (see README) and run npm run android:assets.
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const BRAND_COLOR = '#2563eb';
const LIGHT_BACKGROUND = '#f3f4f6';
const DARK_BACKGROUND = '#0e1014';
const PWA_ICON_SIZES = [72, 96, 128, 144, 152, 192, 384, 512];

/** A simple open-crate glyph drawn as stroked paths in a 24x24 coordinate system. */
function crateGlyph({ size, glyphScale, stroke, background }) {
  const offset = (size - 24 * glyphScale) / 2;
  const backgroundRect = background
    ? `<rect width="${size}" height="${size}" fill="${background}"/>`
    : '';
  return Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      ${backgroundRect}
      <g transform="translate(${offset} ${offset}) scale(${glyphScale})" fill="none" stroke="${stroke}"
         stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>
      </g>
    </svg>`);
}

async function writePng(path, svg, size = undefined) {
  const image = sharp(svg);
  await (size ? image.resize(size, size) : image).png().toFile(path);
  console.log('wrote', path);
}

await mkdir('assets', { recursive: true });
await mkdir('public/icons', { recursive: true });

// Android adaptive icon: foreground must keep the glyph inside the central safe zone.
await writePng(
  'assets/icon-only.png',
  crateGlyph({ size: 1024, glyphScale: 30, stroke: '#ffffff', background: BRAND_COLOR }),
);
await writePng(
  'assets/icon-foreground.png',
  crateGlyph({ size: 1024, glyphScale: 26, stroke: '#ffffff' }),
);
await writePng(
  'assets/icon-background.png',
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="1024" height="1024" fill="${BRAND_COLOR}"/></svg>`,
  ),
);
await writePng(
  'assets/splash.png',
  crateGlyph({ size: 2732, glyphScale: 24, stroke: BRAND_COLOR, background: LIGHT_BACKGROUND }),
);
await writePng(
  'assets/splash-dark.png',
  crateGlyph({ size: 2732, glyphScale: 24, stroke: '#7aa7ff', background: DARK_BACKGROUND }),
);

const pwaSource = crateGlyph({
  size: 1024,
  glyphScale: 30,
  stroke: '#ffffff',
  background: BRAND_COLOR,
});
for (const size of PWA_ICON_SIZES) {
  await writePng(`public/icons/icon-${size}x${size}.png`, pwaSource, size);
}
await writePng('public/favicon-32.png', pwaSource, 32);
await writeFile(
  'public/favicon.svg',
  crateGlyph({ size: 64, glyphScale: 2.2, stroke: '#ffffff', background: BRAND_COLOR }),
);
