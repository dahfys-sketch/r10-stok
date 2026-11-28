// Stok tablosunu deploy sırasında bir kez çizip public/stok.png olarak kaydeder.
// stok.json her değiştiğinde Vercel yeniden deploy eder ve bu dosya yeniden oluşur.
import { ImageResponse } from "@vercel/og";
import { readFile, writeFile, mkdir, copyFile, access } from "node:fs/promises";
import path from "node:path";
import { tasarim, yukseklik, GENISLIK } from "../lib/tasarim.js";

const OLCEK = 1.5;
const kok = process.cwd();
const OLCEKLENMEZ = new Set(["opacity", "fontWeight", "lineHeight", "flexGrow", "flexShrink", "zIndex"]);

function olcekle(dugum, s) {
  if (!dugum || typeof dugum !== "object") return dugum;
  const stil = {};
  for (const [k, v] of Object.entries(dugum.props.style || {})) {
    if (typeof v === "number" && !OLCEKLENMEZ.has(k)) stil[k] = v * s;
    else if (typeof v === "string") stil[k] = v.replace(/(\d+(?:\.\d+)?)px/g, (_, n) => `${Number(n) * s}px`);
    else stil[k] = v;
  }
  return { type: dugum.type, props: { style: stil, children: (dugum.props.children || []).map((c) => olcekle(c, s)) } };
}

const font = (ad) => readFile(path.join(kok, "fonts", ad));
const fonts = [
  { name: "Inter", data: await font("Inter-Medium.otf"), weight: 500, style: "normal" },
  { name: "Inter", data: await font("Inter-Bold.otf"), weight: 700, style: "normal" },
  { name: "Inter", data: await font("Inter-Black.otf"), weight: 900, style: "normal" },
];

const veri = JSON.parse(await readFile(path.join(kok, "stok.json"), "utf8"));
const zaman = new Date().toLocaleString("tr-TR", {
  timeZone: "Europe/Istanbul",
  day: "2-digit", month: "2-digit", year: "numeric",
  hour: "2-digit", minute: "2-digit",
});

const resim = new ImageResponse(olcekle(tasarim(veri, zaman, false), OLCEK), {
  width: GENISLIK * OLCEK,
  height: Math.ceil(yukseklik(veri) * OLCEK),
  fonts,
});
const png = Buffer.from(await resim.arrayBuffer());

const cikti = path.join(kok, "public");
await mkdir(cikti, { recursive: true });
await writeFile(path.join(cikti, "stok.png"), png);

// banner'ı da yayın klasörüne kopyala
try {
  await access(path.join(kok, "banner.webp"));
  await copyFile(path.join(kok, "banner.webp"), path.join(cikti, "banner.webp"));
} catch {}

console.log(`stok.png hazır: ${png.length} bayt, ${zaman}`);
