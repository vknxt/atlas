import sharp from "sharp";
let seed = 37;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const W = 2600,
  H = 1200,
  pixels = Buffer.alloc(W * H * 3);
const noise = Array.from({ length: 65536 }, () => rand() - 0.5);
const mix = (a, b, f) => a + (b - a) * f;
function n(x, y) {
  let i = Math.floor(x),
    j = Math.floor(y),
    a = x - i,
    b = y - j;
  let k = (i + j * 263) & 65535;
  return mix(
    mix(noise[k], noise[(k + 1) & 65535], a),
    mix(noise[(k + 263) & 65535], noise[(k + 264) & 65535], a),
    b,
  );
}
function fb(x, y) {
  let sum = 0;
  for (let f = 1; f <= 512; f *= 2) sum += n(x * f, y * f) / Math.pow(f, 0.86);
  return sum;
}
const colors = [
  [185, 211, 241],
  [148, 186, 231],
  [99, 150, 215],
  [53, 109, 188],
  [23, 72, 146],
  [8, 40, 99],
];
for (let x = 0; x < W; x++) {
  let u = x / W,
    edge = Math.abs(u - 0.5) * 2;
  const peaks = colors.map(
    (c, i) =>
      H *
      (0.685 +
        0.078 * i -
        (0.235 - 0.009 * i) * edge +
        0.13 * fb(u * 6 + i * 21, 11 * i + 1) +
        0.03 * Math.sin(u * 24 + i * 7)),
  );
  for (let y = 0; y < H; y++) {
    let v = y / H;
    let tint = Math.min(1, v * 1.8 + 0.03 * fb(x / 350, y / 66));
    let rgb = [225 + 28 * tint, 237 + 17 * tint, 255];
    for (let i = 0; i < 6; i++) {
      let d = (y - peaks[i]) / H;
      if (d < 0) continue;
      let rock = fb((x + y * 0.92) / 100 + i * 17, y / 230);
      let mist = Math.min(
        0.94,
        Math.max(0, d * 3.6 + rock * 0.24 + 0.09 * fb(x / 320, y / 47)),
      );
      rgb = colors[i].map((c, k) => mix(c, [225, 239, 255][k], mist));
    }
    let grain = (rand() - 0.5) * (v > 0.32 ? 10 : 4);
    rgb.forEach(
      (c, k) =>
        (pixels[(y * W + x) * 3 + k] = Math.min(255, Math.max(0, c + grain))),
    );
  }
}
await sharp(pixels, { raw: { width: W, height: H, channels: 3 } })
  .webp({ quality: 90 })
  .toFile("apps/web/public/serra.webp");
