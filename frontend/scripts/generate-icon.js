import sharp from "sharp";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sizes = [64, 192, 512];
const inputSvg = path.join(__dirname, "../public/icon.svg");
const outputDir = path.join(__dirname, "../public");

// Pastikan file SVG source ada
if (!fs.existsSync(inputSvg)) {
  console.error("❌ File icon.svg tidak ditemukan di public/");
  process.exit(1);
}

// Generate icons untuk berbagai ukuran
sizes.forEach((size) => {
  sharp(inputSvg)
    .resize(size, size)
    .png()
    .toFile(path.join(outputDir, `pwa-${size}x${size}.png`))
    .then(() => console.log(`✅ Generated pwa-${size}x${size}.png`))
    .catch((err) => console.error(`❌ Error generating ${size}px icon:`, err));
});

// Generate maskable icon (dengan padding)
sharp(inputSvg)
  .resize(512, 512, {
    fit: "contain",
    background: { r: 15, g: 23, b: 42, alpha: 1 }, // slate-900
  })
  .png()
  .toFile(path.join(outputDir, "maskable-icon-512x512.png"))
  .then(() => console.log("✅ Generated maskable-icon-512x512.png"))
  .catch((err) => console.error("❌ Error generating maskable icon:", err));
