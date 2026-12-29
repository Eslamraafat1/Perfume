// Makes small WebP copies of the big pictures in public -> public/resized/<name>-<width>.webp + the list the image loader reads.
// Run `node scripts/resize-images.mjs` after adding or changing a picture; a picture that is not in the list is served as it is.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const DIR = "public";
const OUT = "public/resized";
const LIST = "lib/resized.json";
const WIDTHS = [384, 640, 1080, 1920];

fs.mkdirSync(OUT, { recursive: true });
const list = {};
for (const file of fs.readdirSync(DIR).sort()) {
  const full = path.join(DIR, file);
  if (!/\.(jpe?g|png)$/i.test(file) || fs.statSync(full).size < 150_000) continue;
  const { width } = await sharp(full).metadata();
  const widths = [...WIDTHS.filter((w) => w < width), Math.min(width, WIDTHS.at(-1))].filter((w, i, all) => all.indexOf(w) === i);
  for (const w of widths) await sharp(full).resize({ width: w }).webp({ quality: 76 }).toFile(path.join(OUT, `${path.parse(file).name}-${w}.webp`));
  list["/" + path.relative("public", full)] = widths;
}
fs.writeFileSync(LIST, JSON.stringify(list, null, 2) + "\n");
console.log(Object.keys(list).length, "pictures");
