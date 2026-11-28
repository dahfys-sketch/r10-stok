import { ImageResponse } from "@vercel/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { tasarim, yukseklik, GENISLIK } from "../lib/tasarim.js";

// Resmin çözünürlük katsayısı. 1.5 = net görüntü (1350px genişlik).
// Linke ?olcek=1 eklersen eski boyutta (900px) üretir.
const VARSAYILAN_OLCEK = 1.5;

const OLCEKLENMEZ = new Set(["opacity", "fontWeight", "lineHeight", "flexGrow", "flexShrink", "zIndex"]);

function olcekle(dugum, s) {
  if (!dugum || typeof dugum !== "object") return dugum;
  const stil = {};
  for (const [k, v] of Object.entries(dugum.props.style || {})) {
    if (typeof v === "number" && !OLCEKLENMEZ.has(k)) stil[k] = v * s;
    else if (typeof v === "string") stil[k] = v.replace(/(\d+(?:\.\d+)?)px/g, (_, n) => `${Number(n) * s}px`);
    else stil[k] = v;
  }
  return {
    type: dugum.type,
    props: { style: stil, children: (dugum.props.children || []).map((c) => olcekle(c, s)) },
  };
}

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

export async function GET(request) {
  let veri = { urunler: [] };
  let hata = false;
  try {
    const metin = await readFile(path.join(process.cwd(), "stok.json"), "utf8");
    veri = JSON.parse(metin);
  } catch (e) {
    hata = true;
  }

  let s = VARSAYILAN_OLCEK;
  try {
    const q = Number(new URL(request.url).searchParams.get("olcek"));
    if (q >= 1 && q <= 3) s = q;
  } catch (e) {}

  const zaman = new Date().toLocaleString("tr-TR", {
    timeZone: "Europe/Istanbul",
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });

  const fonts = await fontlariYukle();
  const basliklar = {
    "Content-Type": "image/png",
    // Tarayıcı saklamaz; Vercel resmi 60 sn saklar. Her stok güncellemesi yeni
    // deploy olduğu için Vercel'in sakladığı kopya da o an otomatik yenilenir.
    "Cache-Control": "public, max-age=0, must-revalidate",
    "CDN-Cache-Control": "max-age=60, stale-while-revalidate=300",
    "Vercel-CDN-Cache-Control": "max-age=60, stale-while-revalidate=300",
  };

  async function uret(olcek) {
    const resim = new ImageResponse(olcekle(tasarim(veri, zaman, hata), olcek), {
      width: GENISLIK * olcek,
      height: Math.ceil(yukseklik(veri) * olcek),
      fonts,
    });
    return await resim.arrayBuffer();
  }

  try {
    return new Response(await uret(s), { headers: basliklar });
  } catch (e1) {
    try {
      // Büyük boyutta sorun çıkarsa normal boyutta üret
      return new Response(await uret(1), { headers: basliklar });
    } catch (e2) {
      return new Response("HATA:\n" + (e2 && e2.stack ? e2.stack : String(e2)), {
        status: 500,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }
  }
}
