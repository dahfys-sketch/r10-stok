import { ImageResponse } from "@vercel/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { tasarim, yukseklik, GENISLIK } from "../lib/tasarim.js";

let fontlar;
async function fontlariYukle() {
  if (fontlar) return fontlar;
  const dir = path.join(process.cwd(), "fonts");
  const [m, b, k] = await Promise.all([
    readFile(path.join(dir, "Inter-Medium.otf")),
    readFile(path.join(dir, "Inter-Bold.otf")),
    readFile(path.join(dir, "Inter-Black.otf")),
  ]);
  fontlar = [
    { name: "Inter", data: m, weight: 500, style: "normal" },
    { name: "Inter", data: b, weight: 700, style: "normal" },
    { name: "Inter", data: k, weight: 900, style: "normal" },
  ];
  return fontlar;
}

export async function GET() {
  let veri = { urunler: [] };
  let hata = false;
  try {
    const metin = await readFile(path.join(process.cwd(), "stok.json"), "utf8");
    veri = JSON.parse(metin);
  } catch (e) {
    hata = true;
  }

  const zaman = new Date().toLocaleString("tr-TR", {
    timeZone: "Europe/Istanbul",
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });

  return new ImageResponse(tasarim(veri, zaman, hata), {
    width: GENISLIK,
    height: yukseklik(veri),
    fonts: await fontlariYukle(),
    headers: {
      "Cache-Control": "no-cache, no-store, must-revalidate, max-age=0",
      "CDN-Cache-Control": "no-store",
      "Vercel-CDN-Cache-Control": "no-store",
    },
  });
}
