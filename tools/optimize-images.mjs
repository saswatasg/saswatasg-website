// Builds small, responsive versions of the site's heavy source images.
// Run after replacing a source image: `node tools/optimize-images.mjs`.
// Sources live in assets-src (not deployed); outputs go to src/assets/img,
// where the build gives each file a content hash for long-term caching.
import { mkdir, stat } from "node:fs/promises";
import sharp from "sharp";

const out = "src/assets/img";
await mkdir(out, { recursive: true });

const report = async (file) =>
  console.log(
    `[images] ${file} ${((await stat(file)).size / 1024).toFixed(1)} KB`,
  );

// Portrait: hero and About show it at up to ~360 CSS px wide.
for (const width of [360, 540, 720]) {
  const base = sharp("assets-src/portrait.png").resize({ width });
  await base
    .clone()
    .avif({ quality: 52, effort: 6 })
    .toFile(`${out}/portrait-${width}.avif`);
  await base
    .clone()
    .webp({ quality: 76, effort: 6 })
    .toFile(`${out}/portrait-${width}.webp`);
  await report(`${out}/portrait-${width}.avif`);
  await report(`${out}/portrait-${width}.webp`);
}

// Chat avatar: only the two rows of poses (x 16–1510, y 528–992) are used.
// ChatAvatar keeps the original sheet coordinates in its viewBox.
await sharp("assets-src/chat/avatar-states-transparent.png")
  .extract({ left: 16, top: 528, width: 1494, height: 464 })
  .resize({ width: 1120 })
  .webp({ quality: 82, alphaQuality: 90, effort: 6 })
  .toFile(`${out}/chat-avatar-poses.webp`);
await report(`${out}/chat-avatar-poses.webp`);
