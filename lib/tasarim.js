// Stok tablosunun görsel tasarımı (v3 – "premium" tema).
// Satori (@vercel/og) bu ağacı PNG'ye çevirir. Her div flex'tir.
// Köşeler şeffaf: açık ve koyu forum temasında kart gibi durur.

function a(hex, alfa) {
  const x = String(hex).replace("#", "");
  const n = parseInt(x.length === 3 ? x.split("").map((c) => c + c).join("") : x, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alfa})`;
}

const h = (type, style, ...children) => ({
  type,
  props: { style, children: children.flat().filter((c) => c !== null && c !== undefined && c !== false) },
});

export const GENISLIK = 900;
const DIS = 14; // şeffaf kenar boşluğu
const IC_PAD = 40;
const ICERIK = GENISLIK - 2 * DIS - 4 - 2 * IC_PAD; // ≈ 788

const MARKALAR = [
  { anahtar: ["gmail", "google"], renk: ["#ea4335", "#fbbc05"] },
  { anahtar: ["outlook", "hotmail", "live", "msn"], renk: ["#0078d4", "#28a8ea"] },
  { anahtar: ["yahoo"], renk: ["#6001d2", "#a34dff"] },
];

function markaRengi(urun) {
  if (urun.renk) return Array.isArray(urun.renk) ? urun.renk : [urun.renk, urun.renk];
  const ad = String(urun.ad || "").toLowerCase();
  const m = MARKALAR.find((m) => m.anahtar.some((a) => ad.includes(a)));
  return m ? m.renk : ["#14b8a6", "#5eead4"];
}

function durum(stok, azKaldi) {
  if (stok <= 0) return { yazi: "TÜKENDİ", renk: "#f87171", parla: "rgba(248,113,113,0.55)" };
  if (stok <= azKaldi) return { yazi: `SON ${stok} ADET`, renk: "#fbbf24", parla: "rgba(251,191,36,0.55)" };
  return { yazi: "STOKTA", renk: "#4ade80", parla: "rgba(74,222,128,0.55)" };
}

function satirSayisi(metin, fontSize, genislik) {
  const harfBasina = Math.floor(genislik / (fontSize * 0.54));
  return Math.max(1, Math.ceil(String(metin || "").length / harfBasina));
}

// ---------- yükseklik tahmini ----------
export function yukseklik(veri) {
  let y = 2 * DIS + 4 + 38 + 26; // dış boşluk + çerçeve + iç üst/alt boşluk
  y += veri.banner_modu ? 92 : 140; // başlık
  for (const u of veri.urunler || []) {
    y += 170 + (u.kademeler?.length ? 128 : 0) + 18;
  }
  const bilgi = (b) => {
    if (!b) return 0;
    let t = 26 + 48 + 50;
    if (b.uyari) t += 14 + 30 + satirSayisi(b.uyari, 16, ICERIK - 90) * 23;
    return t;
  };
  y += bilgi(veri.teslimat) + bilgi(veri.odeme);
  for (const b of veri.bolumler || []) {
    const m = b.maddeler || [];
    const ikiSutun = m.length === 2;
    y += 26 + 48;
    if (ikiSutun) {
      const genis = (ICERIK - 14) / 2 - 44;
      y += 34 + Math.max(...m.map((x) => satirSayisi(x.metin, 15, genis))) * 23 + 32;
    } else {
      for (const x of m) y += 34 + satirSayisi(x.metin, 15, ICERIK - 44) * 23 + 32 + 12;
    }
  }
  if (veri.dipnot) y += 24 + satirSayisi(veri.dipnot, 16, ICERIK - 60) * 24 + 34;
  y += 96; // alt bilgi + pay
  return Math.ceil(y);
}

// ---------- parçalar ----------
function bolumBasligi(ikon, yazi) {
  return h(
    "div",
    { display: "flex", alignItems: "center", marginBottom: 16 },
    h(
      "div",
      {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 34,
        height: 34,
        borderRadius: 10,
        backgroundImage: "linear-gradient(135deg, #7c3aed, #0ea5e9)",
        boxShadow: "0 0 18px rgba(124,58,237,0.55)",
        color: "#fff",
        fontSize: 17,
        fontWeight: 900,
        marginRight: 14,
      },
      ikon
    ),
    h("div", { display: "flex", color: "#fff", fontSize: 21, fontWeight: 900, letterSpacing: 2 }, String(yazi)),
    h("div", {
      display: "flex",
      flexGrow: 1,
      height: 1,
      marginLeft: 18,
      backgroundImage: "linear-gradient(90deg, rgba(255,255,255,0.18), rgba(255,255,255,0))",
    })
  );
}

function uyariKutusu(metin) {
  return h(
    "div",
    {
      display: "flex",
      alignItems: "center",
      marginTop: 14,
      padding: "14px 20px",
      borderRadius: 16,
      backgroundImage: "linear-gradient(90deg, rgba(251,191,36,0.14), rgba(251,191,36,0.04))",
      border: "1px solid rgba(251,191,36,0.45)",
    },
    h(
      "div",
      {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: "#fbbf24",
        boxShadow: "0 0 14px rgba(251,191,36,0.6)",
        color: "#1a1300",
        fontSize: 17,
        fontWeight: 900,
        marginRight: 16,
        flexShrink: 0,
      },
      "!"
    ),
    h("div", { display: "flex", color: "#fde68a", fontSize: 16, fontWeight: 700, lineHeight: 1.42, flexShrink: 1 }, String(metin))
  );
}

function cip(yazi, vurgu) {
  return h(
    "div",
    {
      display: "flex",
      alignItems: "center",
      padding: "11px 22px",
      marginRight: 12,
      borderRadius: 14,
      backgroundColor: "rgba(255,255,255,0.05)",
      border: `1px solid ${vurgu}`,
      color: "#fff",
      fontSize: 18,
      fontWeight: 900,
      letterSpacing: 0.5,
    },
    h(
      "div",
      {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: "#22c55e",
        color: "#03210d",
        fontSize: 12,
        fontWeight: 900,
        marginRight: 10,
      },
      "✓"
    ),
    String(yazi)
  );
}

function kademeKutusu(k, enIyi, r1, r2) {
  const ic = h(
    "div",
    {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      flexGrow: 1,
      padding: "18px 0 16px",
      borderRadius: enIyi ? 16 : 18,
      backgroundColor: enIyi ? "#101b17" : "rgba(255,255,255,0.045)",
      ...(enIyi ? {} : { border: "1px solid rgba(255,255,255,0.1)" }),
    },
    h(
      "div",
      { display: "flex", color: enIyi ? "#86efac" : "#94a3b8", fontSize: 13, fontWeight: 900, letterSpacing: 2 },
      String(k.adet || "").toUpperCase()
    ),
    h(
      "div",
      {
        display: "flex",
        color: "#fff",
        fontSize: 34,
        fontWeight: 900,
        marginTop: 4,
        ...(enIyi ? { textShadow: "0 0 22px rgba(74,222,128,0.6)" } : {}),
      },
      String(k.fiyat || "")
    ),
    h("div", { display: "flex", color: "#64748b", fontSize: 12, fontWeight: 700, marginTop: 2, letterSpacing: 1 }, "ADET FİYATI")
  );

  if (!enIyi) return h("div", { display: "flex", flexGrow: 1, flexBasis: 0, marginRight: 12, paddingTop: 12 }, ic);

  return h(
    "div",
    { display: "flex", flexGrow: 1, flexBasis: 0, paddingTop: 12, position: "relative" },
    h(
      "div",
      {
        display: "flex",
        flexGrow: 1,
        padding: 2,
        borderRadius: 18,
        backgroundImage: "linear-gradient(135deg, #4ade80, #22d3ee)",
        boxShadow: "0 0 26px rgba(74,222,128,0.35)",
      },
      ic
    ),
    h(
      "div",
      { display: "flex", position: "absolute", top: 0, left: 0, right: 0, justifyContent: "center" },
      h(
        "div",
        {
          display: "flex",
          padding: "4px 14px",
          borderRadius: 10,
          backgroundImage: "linear-gradient(90deg, #22c55e, #4ade80)",
          boxShadow: "0 0 16px rgba(74,222,128,0.6)",
          color: "#03210d",
          fontSize: 12,
          fontWeight: 900,
          letterSpacing: 1.5,
        },
        "★ EN AVANTAJLI"
      )
    )
  );
}

function urunKart(urun, azKaldi) {
  const stok = Math.max(0, Number(urun.stok) || 0);
  const [r1, r2] = markaRengi(urun);
  const d = durum(stok, azKaldi);
  const harf = String(urun.ad || "?").trim().charAt(0).toUpperCase();
  const etiketler = urun.etiketler || [];
  const kademeler = urun.kademeler || [];

  const ust = h(
    "div",
    { display: "flex", alignItems: "center" },
    h(
      "div",
      {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 78,
        height: 78,
        borderRadius: 22,
        backgroundImage: `linear-gradient(135deg, ${r1}, ${r2})`,
        boxShadow: `0 0 34px ${a(r1, 0.53)}`,
        color: "#fff",
        fontSize: 40,
        fontWeight: 900,
        marginRight: 24,
      },
      harf
    ),
    h(
      "div",
      { display: "flex", flexDirection: "column", flexGrow: 1 },
      h("div", { display: "flex", color: "#fff", fontSize: 36, fontWeight: 900, letterSpacing: -0.5 }, String(urun.ad || "")),
      urun.fiyat && !kademeler.length
        ? h("div", { display: "flex", color: "#cbd5e1", fontSize: 18, fontWeight: 700, marginTop: 2 }, String(urun.fiyat))
        : null,
      etiketler.length
        ? h(
            "div",
            { display: "flex", marginTop: 12 },
            etiketler.map((e) =>
              h(
                "div",
                {
                  display: "flex",
                  alignItems: "center",
                  padding: "6px 14px",
                  marginRight: 10,
                  borderRadius: 10,
                  backgroundImage: `linear-gradient(90deg, ${a(r1, 0.2)}, ${a(r2, 0.13)})`,
                  border: `1px solid ${a(r2, 0.53)}`,
                  color: "#fde68a",
                  fontSize: 14,
                  fontWeight: 900,
                  letterSpacing: 1.2,
                },
                h("div", {
                  display: "flex",
                  width: 7,
                  height: 7,
                  borderRadius: 4,
                  backgroundColor: r2,
                  boxShadow: `0 0 8px ${r2}`,
                  marginRight: 8,
                }),
                String(e)
              )
            )
          )
        : null
    ),
    // stok
    h(
      "div",
      { display: "flex", flexDirection: "column", alignItems: "flex-end" },
      h(
        "div",
        { display: "flex", alignItems: "flex-end" },
        h(
          "div",
          {
            display: "flex",
            color: stok <= 0 ? "#475569" : "#fff",
            fontSize: 88,
            fontWeight: 900,
            lineHeight: 0.9,
            letterSpacing: -3,
            ...(stok <= 0 ? {} : { textShadow: `0 0 30px ${d.parla}` }),
          },
          String(stok)
        ),
        h("div", { display: "flex", color: "#94a3b8", fontSize: 18, fontWeight: 700, marginLeft: 8, marginBottom: 6 }, "adet")
      ),
      h(
        "div",
        {
          display: "flex",
          alignItems: "center",
          marginTop: 12,
          padding: "7px 16px",
          borderRadius: 20,
          backgroundColor: "rgba(0,0,0,0.35)",
          border: `1px solid ${d.renk}`,
          boxShadow: `0 0 18px ${d.parla}`,
          color: d.renk,
          fontSize: 14,
          fontWeight: 900,
          letterSpacing: 1.5,
        },
        h("div", {
          display: "flex",
          width: 8,
          height: 8,
          borderRadius: 4,
          backgroundColor: d.renk,
          boxShadow: `0 0 10px ${d.renk}`,
          marginRight: 8,
        }),
        d.yazi
      )
    )
  );

  return h(
    "div",
    {
      display: "flex",
      padding: 2,
      marginBottom: 18,
      borderRadius: 28,
      backgroundImage: `linear-gradient(135deg, ${a(r1, 0.8)}, rgba(255,255,255,0.08) 40%, rgba(255,255,255,0.08) 60%, ${a(r2, 0.8)})`,
      opacity: stok <= 0 ? 0.8 : 1,
    },
    h(
      "div",
      {
        display: "flex",
        flexDirection: "column",
        flexGrow: 1,
        padding: "26px 28px",
        borderRadius: 26,
        backgroundColor: "#0e1226",
        backgroundImage: `radial-gradient(circle at 0% 0%, ${a(r1, 0.19)}, transparent 45%), radial-gradient(circle at 100% 0%, rgba(124,58,237,0.18), transparent 50%)`,
      },
      ust,
      kademeler.length
        ? h(
            "div",
            { display: "flex", alignItems: "flex-end", marginTop: 26 },
            kademeler.map((k, i) => kademeKutusu(k, i === kademeler.length - 1 && kademeler.length > 1, r1, r2))
          )
        : null
    )
  );
}

function teslimatBolumu(t) {
  if (!t) return null;
  return h(
    "div",
    { display: "flex", flexDirection: "column", marginTop: 26 },
    bolumBasligi("→", t.baslik || "TESLİMAT"),
    h(
      "div",
      { display: "flex", alignItems: "center" },
      h("div", { display: "flex", color: "#94a3b8", fontSize: 17, fontWeight: 700, marginRight: 14 }, String(t.format_etiket || "Teslimat formatı")),
      h(
        "div",
        {
          display: "flex",
          padding: "10px 22px",
          borderRadius: 12,
          backgroundColor: "#050814",
          border: "1px solid rgba(56,189,248,0.6)",
          boxShadow: "0 0 18px rgba(56,189,248,0.3)",
          color: "#7dd3fc",
          fontSize: 21,
          fontWeight: 900,
          letterSpacing: 1.5,
        },
        String(t.format || "")
      )
    ),
    t.uyari ? uyariKutusu(t.uyari) : null
  );
}

function odemeBolumu(o) {
  if (!o) return null;
  return h(
    "div",
    { display: "flex", flexDirection: "column", marginTop: 26 },
    bolumBasligi("₺", o.baslik || "ÖDEME YÖNTEMLERİ"),
    h("div", { display: "flex" }, (o.yontemler || []).map((y) => cip(y, "rgba(167,139,250,0.55)"))),
    o.uyari ? uyariKutusu(o.uyari) : null
  );
}

const TURLER = {
  iyi: { renk: "#4ade80", ikon: "✓", zemin: "rgba(74,222,128,0.10)", kenar: "rgba(74,222,128,0.45)" },
  kotu: { renk: "#f87171", ikon: "×", zemin: "rgba(248,113,113,0.10)", kenar: "rgba(248,113,113,0.45)" },
  bilgi: { renk: "#a5b4fc", ikon: "i", zemin: "rgba(165,180,252,0.10)", kenar: "rgba(165,180,252,0.45)" },
};

function maddeKart(m, yanYana) {
  const t = TURLER[m.tur] || TURLER.bilgi;
  return h(
    "div",
    {
      display: "flex",
      flexDirection: "column",
      flexGrow: 1,
      flexBasis: 0,
      padding: "16px 22px",
      marginRight: yanYana ? 14 : 0,
      marginBottom: yanYana ? 0 : 12,
      borderRadius: 18,
      backgroundImage: `linear-gradient(160deg, ${t.zemin}, rgba(255,255,255,0.02))`,
      border: `1px solid ${t.kenar}`,
    },
    h(
      "div",
      { display: "flex", alignItems: "center", marginBottom: 8 },
      h(
        "div",
        {
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 22,
          height: 22,
          borderRadius: 11,
          backgroundColor: t.renk,
          boxShadow: `0 0 12px ${t.renk}`,
          color: "#0b1020",
          fontSize: 12,
          fontWeight: 900,
          marginRight: 10,
        },
        t.ikon
      ),
      h("div", { display: "flex", color: t.renk, fontSize: 17, fontWeight: 900 }, String(m.baslik || ""))
    ),
    h("div", { display: "flex", color: "#cbd5e1", fontSize: 15, fontWeight: 500, lineHeight: 1.5 }, String(m.metin || ""))
  );
}

function bolum(b) {
  const m = b.maddeler || [];
  const yanYana = m.length === 2;
  return h(
    "div",
    { display: "flex", flexDirection: "column", marginTop: 26 },
    bolumBasligi("✓", b.baslik || ""),
    h(
      "div",
      { display: "flex", flexDirection: yanYana ? "row" : "column" },
      m.map((x, i) => maddeKart(x, yanYana && i === 0))
    )
  );
}

function referansKutusu(r) {
  if (!r) return null;
  return h(
    "div",
    {
      display: "flex",
      padding: 2,
      borderRadius: 22,
      backgroundImage: "linear-gradient(135deg, #4ade80, #22d3ee)",
      boxShadow: "0 0 30px rgba(74,222,128,0.3)",
    },
    h(
      "div",
      {
        display: "flex",
        alignItems: "center",
        padding: "14px 22px 14px 16px",
        borderRadius: 20,
        backgroundColor: "#0b1a1c",
      },
      h(
        "div",
        {
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 48,
          height: 48,
          borderRadius: 24,
          backgroundImage: "linear-gradient(135deg, #22c55e, #4ade80)",
          boxShadow: "0 0 20px rgba(74,222,128,0.7)",
          color: "#03210d",
          fontSize: 26,
          fontWeight: 900,
          marginRight: 14,
        },
        "✓"
      ),
      h(
        "div",
        { display: "flex", flexDirection: "column" },
        h("div", { display: "flex", color: "#fff", fontSize: 32, fontWeight: 900, lineHeight: 1, letterSpacing: -0.5 }, String(r.sayi || "")),
        h("div", { display: "flex", color: "#86efac", fontSize: 12, fontWeight: 900, letterSpacing: 2, marginTop: 6 }, String(r.yazi || "").toUpperCase())
      )
    )
  );
}

function baslikYazisi(metin) {
  const parca = String(metin || "GMAIL STOK").trim().split(/\s+/);
  const son = parca.length > 1 ? parca.pop() : null;
  return h(
    "div",
    { display: "flex", alignItems: "flex-end", lineHeight: 1 },
    h(
      "div",
      { display: "flex", color: "#fff", fontSize: 62, fontWeight: 900, letterSpacing: -2, textShadow: "0 0 40px rgba(255,255,255,0.25)" },
      parca.join(" ")
    ),
    son
      ? h(
          "div",
          {
            display: "flex",
            color: "#fbbc05",
            fontSize: 62,
            fontWeight: 900,
            letterSpacing: -2,
            marginLeft: 16,
            textShadow: "0 0 34px rgba(251,188,5,0.55)",
          },
          son
        )
      : null
  );
}

// ---------- ana tasarım ----------
export function tasarim(veri, zaman, hata) {
  const urunler = veri.urunler || [];
  const azKaldi = Number(veri.az_kaldi ?? 10);

  const kart = h(
    "div",
    {
      display: "flex",
      flexDirection: "column",
      flexGrow: 1,
      padding: `38px ${IC_PAD}px 26px`,
      borderRadius: 32,
      backgroundColor: "#080b18",
      backgroundImage:
        "radial-gradient(circle at 0% 0%, rgba(234,67,53,0.30), transparent 35%), radial-gradient(circle at 100% 12%, rgba(124,58,237,0.38), transparent 40%), radial-gradient(circle at 0% 70%, rgba(14,165,233,0.20), transparent 40%), radial-gradient(circle at 100% 100%, rgba(251,188,5,0.14), transparent 40%), linear-gradient(170deg, #0b0f22, #080b18)",
      fontFamily: "Inter",
    },
    // başlık
    h(
      "div",
      { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 },
      veri.banner_modu
        ? h(
            "div",
            { display: "flex", flexDirection: "column" },
            h("div", { display: "flex", color: "#64748b", fontSize: 13, fontWeight: 900, letterSpacing: 2.5, marginBottom: 8 }, "GÜNCEL DURUM"),
            h("div", { display: "flex", color: "#e2e8f0", fontSize: 24, fontWeight: 700 }, String(veri.altbaslik || "Anlık güncellenen stok tablosu"))
          )
        : h(
        "div",
        { display: "flex", flexDirection: "column" },
        h(
          "div",
          {
            display: "flex",
            alignItems: "center",
            alignSelf: "flex-start",
            padding: "6px 14px",
            borderRadius: 20,
            backgroundColor: "rgba(74,222,128,0.10)",
            border: "1px solid rgba(74,222,128,0.55)",
            boxShadow: "0 0 16px rgba(74,222,128,0.25)",
            color: "#4ade80",
            fontSize: 13,
            fontWeight: 900,
            letterSpacing: 2.5,
            marginBottom: 16,
          },
          h("div", {
            display: "flex",
            width: 9,
            height: 9,
            borderRadius: 5,
            backgroundColor: "#4ade80",
            boxShadow: "0 0 10px #4ade80, 0 0 4px #4ade80",
            marginRight: 9,
          }),
          "CANLI STOK"
        ),
        baslikYazisi(veri.baslik),
        veri.altbaslik
          ? h("div", { display: "flex", color: "#a5b4fc", fontSize: 18, fontWeight: 500, marginTop: 10 }, String(veri.altbaslik))
          : null
      ),
      referansKutusu(veri.referans)
    ),
    // ürünler
    hata
      ? h(
          "div",
          {
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: 120,
            borderRadius: 22,
            backgroundColor: "rgba(248,113,113,0.1)",
            border: "1px solid rgba(248,113,113,0.45)",
            color: "#fca5a5",
            fontSize: 20,
            fontWeight: 700,
          },
          "Stok bilgisi şu an alınamadı"
        )
      : h("div", { display: "flex", flexDirection: "column" }, urunler.map((u) => urunKart(u, azKaldi))),
    teslimatBolumu(veri.teslimat),
    odemeBolumu(veri.odeme),
    (veri.bolumler || []).map(bolum),
    veri.dipnot
      ? h(
          "div",
          {
            display: "flex",
            marginTop: 24,
            padding: 2,
            borderRadius: 18,
            backgroundImage: "linear-gradient(90deg, #ea4335, #fbbc05, #7c3aed, #0ea5e9)",
          },
          h(
            "div",
            {
              display: "flex",
              flexGrow: 1,
              justifyContent: "center",
              padding: "15px 26px",
              borderRadius: 16,
              backgroundColor: "#0c1024",
              color: "#f1f5f9",
              fontSize: 16,
              fontWeight: 700,
              lineHeight: 1.5,
            },
            String(veri.dipnot)
          )
        )
      : null,
    // alt bilgi
    h(
      "div",
      {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: "auto",
        paddingTop: 16,
        borderTop: "1px solid rgba(255,255,255,0.08)",
        color: "#94a3b8",
        fontSize: 14,
        fontWeight: 500,
      },
      h(
        "div",
        { display: "flex", alignItems: "center" },
        h("div", { display: "flex", width: 7, height: 7, borderRadius: 4, backgroundColor: "#4ade80", boxShadow: "0 0 8px #4ade80", marginRight: 9 }),
        `Güncellendi: ${zaman}`
      ),
      h("div", { display: "flex", color: "#f1f5f9", fontWeight: 700 }, String(veri.iletisim || ""))
    )
  );

  // şeffaf zemin + degrade çerçeve
  return h(
    "div",
    { display: "flex", width: "100%", height: "100%", padding: DIS, backgroundColor: "transparent" },
    h(
      "div",
      {
        display: "flex",
        flexGrow: 1,
        padding: 2,
        borderRadius: 34,
        backgroundImage: "linear-gradient(135deg, #ea4335, #fbbc05 25%, #7c3aed 60%, #0ea5e9)",
        boxShadow: "0 8px 28px rgba(124,58,237,0.35)",
      },
      kart
    )
  );
}
