import { ImageResponse } from "@vercel/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { tasarim, yukseklik, GENISLIK } from "../lib/tasarim.js";

// Gist'teki stok.json dosyasının "Raw" linki.
// Vercel > Settings > Environment Variables kısmına GIST_URL olarak ekle.
const GIST_URL = process.env.GIST_URL;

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
    // Sonuna zaman ekleyerek GitHub önbelleğini atlatıyoruz
    const ayrac = GIST_URL.includes("?") ? "&" : "?";
    const r = await fetch(`${GIST_URL}${ayrac}t=${Date.now()}`, { cache: "no-store" });
    if (!r.ok) throw new Error("gist " + r.status);
    veri = await r.json();
  } catch (e) {
    hata = true;
  }

  const zaman = new Date().toLocaleString("tr-TR", {
    timeZone: "Europe/Istanbul",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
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
