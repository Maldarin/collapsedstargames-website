// Per-page share images (1200x630 JPEG) for the newest NOPAS game pages, built from the
// already-cleaned assets in src/assets (no raw screenshots, so no names or Roblox chrome).
// Re-run after changing any of the source assets:  node scripts/make-og-images.mjs
// Output goes to public/og/ and is referenced as an absolute URL via BaseLayout's ogImage prop.
import sharp from 'sharp';

const W = 1200, H = 630;
const OUT = 'public/og';

// A dark wash from the left so a logo reads on top of a busy screenshot.
const wash = (stop) => Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#131326" stop-opacity=".88"/><stop offset="${stop}" stop-color="#131326" stop-opacity=".55"/><stop offset="1" stop-color="#131326" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`,
);

async function card({ background, position = 'centre', logo, logoWidth, logoLeft = 56, logoBottom, washed = true, out }) {
  const layers = [];
  if (logo) {
    const l = await sharp(logo).resize({ width: logoWidth }).png().toBuffer();
    const { height } = await sharp(l).metadata();
    if (washed) layers.push({ input: wash(0.55), left: 0, top: 0 });
    layers.push({ input: l, left: logoLeft, top: logoBottom === undefined ? Math.round((H - height) / 2) : H - height - logoBottom });
  }
  const info = await sharp(background)
    .resize({ width: W, height: H, fit: 'cover', position })
    .composite(layers)
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(`${OUT}/${out}`);
  console.log(`${out}  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)} KB`);
}

await card({
  background: 'src/assets/steal-a-minion/rift-yard.png',
  logo: 'src/assets/steal-a-minion/title.png',
  logoWidth: 640,
  logoLeft: 44,
  out: 'steal-a-minion-og.jpg',
});
await card({
  background: 'src/assets/pants-rush/commander-deploy.png',
  position: 'right',
  // The NOPAS badge carries its own backdrop, so no wash: the mech stays vivid.
  logo: 'src/assets/brand/game_title_logo-main.png',
  logoWidth: 300,
  logoLeft: 28,
  logoBottom: 24,
  washed: false,
  out: 'pants-rush-og.jpg',
});
