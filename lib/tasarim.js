// Stok tablosunun görsel tasarımı.
// Satori (@vercel/og) bu ağacı PNG'ye çevirir. Her div varsayılan olarak flex'tir.

const h = (type, style, ...children) => ({
  type,
  props: { style, children: children.flat().filter((c) => c !== null && c !== undefined && c !== false) },
});

export const GENISLIK = 900;
const IC_GENISLIK = GENISLIK - 88; // dış boşluklar düşülmüş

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
  if (stok <= 0) return { yazi: "TÜKENDİ", renk: "#f87171", zemin: "rgba(248,113,113,0.14)" };
  if (stok <= azKaldi) return { yazi: "AZ KALDI", renk: "#fbbf24", zemin: "rgba(251,191,36,0.14)" };
  return { yazi: "STOKTA", renk: "#4ade80", zemin: "rgba(74,222,128,0.14)" };
}

const TURLER = {
  iyi: { renk: "#4ade80", zemin: "rgba(74,222,128,0.08)", kenar: "rgba(74,222,128,0.35)" },
  kotu: { renk: "#f87171", zemin: "rgba(248,113,113,0.08)", kenar: "rgba(248,113,113,0.35)" },
  bilgi: { renk: "#a5b4fc", zemin: "rgba(165,180,252,0.08)", kenar: "rgba(165,180,252,0.35)" },
};

// Metnin kaç satır tutacağını kabaca tahmin eder (Inter ≈ 0.53em ortalama harf genişliği)
function satirSayisi(metin, fontSize, genislik) {
  const harfBasina = Math.floor(genislik / (fontSize * 0.53));
  return Math.max(1, Math.ceil(String(metin || "").length / harfBasina));
}

export function yukseklik(veri) {
  const urunler = veri.urunler || [];
  let y = 40 + 150; // üst boşluk + başlık
  for (const u of urunler) y += (u.etiketler?.length ? 150 : 112) + (u.kademeler?.length ? 98 : 0) + 16;
  if (veri.teslimat) {
    y += 20 + 40 + 46;
    if (veri.teslimat.uyari) y += 12 + 28 + satirSayisi(veri.teslimat.uyari, 16, IC_GENISLIK - 82) * 24;
  }
  if (veri.odeme) {
    y += 20 + 40 + 50;
    if (veri.odeme.uyari) y += 12 + 28 + satirSayisi(veri.odeme.uyari, 16, IC_GENISLIK - 82) * 24;
  }
  for (const b of veri.bolumler || []) {
    y += 20 + 40; // bölüm boşluğu + başlık
    for (const m of b.maddeler || []) {
      y += 30 + 26 + satirSayisi(m.metin, 16, IC_GENISLIK - 60) * 24 + 12;
    }
  }
  if (veri.dipnot) y += 20 + satirSayisi(veri.dipnot, 16, IC_GENISLIK - 48) * 24 + 32;
  y += 70; // alt bilgi
  return Math.ceil(y);
}

function urunKart(urun, azKaldi) {
  const stok = Math.max(0, Number(urun.stok) || 0);
  const [r1, r2] = markaRengi(urun);
  const d = durum(stok, azKaldi);
  const harf = String(urun.ad || "?").trim().charAt(0).toUpperCase();
  const etiketler = urun.etiketler || [];

  return h(
    "div",
    {
      display: "flex",
      alignItems: "center",
      padding: "24px 28px",
      marginBottom: 16,
      borderRadius: 22,
      backgroundImage: `linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03))`,
      border: "1px solid rgba(255,255,255,0.12)",
      opacity: stok <= 0 ? 0.75 : 1,
    },
    h(
      "div",
      {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 64,
        height: 64,
        borderRadius: 18,
        backgroundImage: `linear-gradient(135deg, ${r1}, ${r2})`,
        color: "#fff",
        fontSize: 32,
        fontWeight: 900,
        marginRight: 22,
      },
      harf
    ),
    h(
      "div",
      { display: "flex", flexDirection: "column", flexGrow: 1 },
      h(
        "div",
        { display: "flex", alignItems: "center" },
        h("div", { display: "flex", color: "#fff", fontSize: 30, fontWeight: 900 }, String(urun.ad || "")),
        urun.fiyat && !(urun.kademeler || []).length
          ? h(
              "div",
              {
                display: "flex",
                marginLeft: 14,
                padding: "4px 12px",
                borderRadius: 9,
                backgroundColor: "rgba(255,255,255,0.1)",
                color: "#f1f5f9",
                fontSize: 17,
                fontWeight: 700,
              },
              String(urun.fiyat)
            )
          : null
      ),
      urun.not
        ? h("div", { display: "flex", color: "#94a3b8", fontSize: 16, fontWeight: 500, marginTop: 4 }, String(urun.not))
        : null,
      etiketler.length
        ? h(
            "div",
            { display: "flex", marginTop: 14 },
            etiketler.map((e) =>
              h(
                "div",
                {
                  display: "flex",
                  alignItems: "center",
                  padding: "6px 14px",
                  marginRight: 10,
                  borderRadius: 10,
                  backgroundColor: "rgba(234,67,53,0.12)",
                  border: `1px solid rgba(251,188,5,0.45)`,
                  color: "#fde68a",
                  fontSize: 15,
                  fontWeight: 900,
                  letterSpacing: 1,
                },
                h("div", { display: "flex", width: 7, height: 7, borderRadius: 4, backgroundColor: r2, marginRight: 8 }),
                String(e)
              )
            )
          )
        : null,
      kademeler(urun.kademeler || [])
    ),
    h(
      "div",
      { display: "flex", flexDirection: "column", alignItems: "flex-end" },
      h(
        "div",
        { display: "flex", alignItems: "baseline" },
        h(
          "div",
          { display: "flex", color: stok <= 0 ? "#64748b" : "#fff", fontSize: 56, fontWeight: 900, lineHeight: 1 },
          String(stok)
        ),
        h("div", { display: "flex", color: "#94a3b8", fontSize: 18, fontWeight: 500, marginLeft: 8 }, "adet")
      ),
      h(
        "div",
        {
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginTop: 10,
          padding: "7px 18px",
          borderRadius: 19,
          backgroundColor: d.zemin,
          border: `1px solid ${d.renk}`,
          color: d.renk,
          fontSize: 15,
          fontWeight: 900,
          letterSpacing: 1,
        },
        d.yazi
      )
    )
  );
}

function kademeler(liste) {
  if (!liste.length) return null;
  const son = liste.length - 1;
  return h(
    "div",
    { display: "flex", marginTop: 16 },
    liste.map((k, i) => {
      const enIyi = i === son && liste.length > 1;
      return h(
        "div",
        {
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          width: 150,
          padding: "10px 0 11px",
          marginRight: 10,
          borderRadius: 14,
          backgroundColor: enIyi ? "rgba(74,222,128,0.12)" : "rgba(255,255,255,0.06)",
          border: enIyi ? "1px solid rgba(74,222,128,0.6)" : "1px solid rgba(255,255,255,0.12)",
        },
        h(
          "div",
          { display: "flex", color: enIyi ? "#86efac" : "#94a3b8", fontSize: 13, fontWeight: 900, letterSpacing: 1 },
          String(k.adet || "").toUpperCase()
        ),
        h("div", { display: "flex", color: "#fff", fontSize: 24, fontWeight: 900, marginTop: 2 }, String(k.fiyat || "")),
        h(
          "div",
          { display: "flex", color: enIyi ? "#4ade80" : "#64748b", fontSize: 12, fontWeight: 700, marginTop: 1 },
          enIyi ? "★ EN AVANTAJLI" : "adet fiyatı"
        )
      );
    })
  );
}

function teslimatBolumu(t) {
  if (!t) return null;
  return odemeBolumu({ baslik: t.baslik || "TESLİMAT", yontemler: [], uyari: t.uyari, format: t.format, formatEtiket: t.format_etiket });
}

function odemeBolumu(o) {
  if (!o) return null;
  return h(
    "div",
    { display: "flex", flexDirection: "column", marginTop: 20 },
    h(
      "div",
      { display: "flex", alignItems: "center", marginBottom: 14 },
      h("div", {
        display: "flex",
        width: 5,
        height: 24,
        borderRadius: 3,
        backgroundImage: "linear-gradient(180deg, #a78bfa, #38bdf8)",
        marginRight: 12,
      }),
      h("div", { display: "flex", color: "#fff", fontSize: 22, fontWeight: 900, letterSpacing: 1.5 }, String(o.baslik || "ÖDEME YÖNTEMLERİ"))
    ),
    o.format
      ? h(
          "div",
          { display: "flex", alignItems: "center" },
          h("div", { display: "flex", color: "#94a3b8", fontSize: 17, fontWeight: 700, marginRight: 14 }, String(o.formatEtiket || "Teslimat formatı:")),
          h(
            "div",
            {
              display: "flex",
              padding: "10px 20px",
              borderRadius: 12,
              backgroundColor: "rgba(0,0,0,0.35)",
              border: "1px solid rgba(56,189,248,0.5)",
              color: "#7dd3fc",
              fontSize: 20,
              fontWeight: 900,
              letterSpacing: 1,
            },
            String(o.format)
          )
        )
      : null,
    (o.yontemler || []).length
      ? h(
      "div",
      { display: "flex" },
      (o.yontemler || []).map((y) =>
        h(
          "div",
          {
            display: "flex",
            alignItems: "center",
            padding: "11px 22px",
            marginRight: 12,
            borderRadius: 14,
            backgroundImage: "linear-gradient(135deg, rgba(124,58,237,0.28), rgba(14,165,233,0.18))",
            border: "1px solid rgba(255,255,255,0.16)",
            color: "#fff",
            fontSize: 18,
            fontWeight: 900,
            letterSpacing: 0.5,
          },
          h("div", { display: "flex", color: "#4ade80", marginRight: 10 }, "✓"),
          String(y)
        )
      )
    )
      : null,
    o.uyari
      ? h(
          "div",
          {
            display: "flex",
            alignItems: "center",
            marginTop: 12,
            padding: "13px 20px",
            borderRadius: 14,
            backgroundColor: "rgba(251,191,36,0.09)",
            border: "1px solid rgba(251,191,36,0.45)",
          },
          h(
            "div",
            {
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 26,
              height: 26,
              borderRadius: 13,
              backgroundColor: "#fbbf24",
              color: "#1a1300",
              fontSize: 16,
              fontWeight: 900,
              marginRight: 14,
              flexShrink: 0,
            },
            "!"
          ),
          h("div", { display: "flex", color: "#fde68a", fontSize: 16, fontWeight: 700, lineHeight: 1.45, flexShrink: 1 }, String(o.uyari))
        )
      : null
  );
}

function referansKutusu(r) {
  if (!r) return null;
  return h(
    "div",
    {
      display: "flex",
      alignItems: "center",
      padding: "16px 22px",
      borderRadius: 18,
      backgroundImage: "linear-gradient(135deg, rgba(74,222,128,0.16), rgba(14,165,233,0.12))",
      border: "1px solid rgba(74,222,128,0.4)",
    },
    h(
      "div",
      {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 46,
        height: 46,
        borderRadius: 23,
        backgroundColor: "#22c55e",
        color: "#04210f",
        fontSize: 26,
        fontWeight: 900,
        marginRight: 14,
      },
      "✓"
    ),
    h(
      "div",
      { display: "flex", flexDirection: "column" },
      h("div", { display: "flex", color: "#fff", fontSize: 30, fontWeight: 900, lineHeight: 1 }, String(r.sayi || "")),
      h("div", { display: "flex", color: "#86efac", fontSize: 13, fontWeight: 900, letterSpacing: 1.5, marginTop: 5 }, String(r.yazi || "").toUpperCase())
    )
  );
}

function bolum(b) {
  return h(
    "div",
    { display: "flex", flexDirection: "column", marginTop: 20 },
    h(
      "div",
      { display: "flex", alignItems: "center", marginBottom: 14 },
      h("div", {
        display: "flex",
        width: 5,
        height: 24,
        borderRadius: 3,
        backgroundImage: "linear-gradient(180deg, #a78bfa, #38bdf8)",
        marginRight: 12,
      }),
      h("div", { display: "flex", color: "#fff", fontSize: 22, fontWeight: 900, letterSpacing: 1.5 }, String(b.baslik || ""))
    ),
    (b.maddeler || []).map((m) => {
      const t = TURLER[m.tur] || TURLER.bilgi;
      return h(
        "div",
        {
          display: "flex",
          flexDirection: "column",
          padding: "15px 22px",
          marginBottom: 12,
          borderRadius: 16,
          backgroundColor: t.zemin,
          border: `1px solid ${t.kenar}`,
        },
        h(
          "div",
          { display: "flex", alignItems: "center", color: t.renk, fontSize: 17, fontWeight: 900, marginBottom: 5 },
          h("div", { display: "flex", width: 8, height: 8, borderRadius: 4, backgroundColor: t.renk, marginRight: 10 }),
          String(m.baslik || "")
        ),
        h("div", { display: "flex", color: "#cbd5e1", fontSize: 16, fontWeight: 500, lineHeight: 1.5 }, String(m.metin || ""))
      );
    })
  );
}

export function tasarim(veri, zaman, hata) {
  const urunler = veri.urunler || [];
  const azKaldi = Number(veri.az_kaldi ?? 10);

  return h(
    "div",
    {
      display: "flex",
      flexDirection: "column",
      width: "100%",
      height: "100%",
      padding: "40px 44px 30px",
      backgroundColor: "#0b1020",
      backgroundImage:
        "radial-gradient(circle at 0% 0%, rgba(234,67,53,0.32), transparent 40%), radial-gradient(circle at 100% 30%, rgba(124,58,237,0.35), transparent 45%), radial-gradient(circle at 20% 100%, rgba(14,165,233,0.25), transparent 45%), linear-gradient(160deg, #0b1020, #141a33)",
      fontFamily: "Inter",
    },
    // başlık
    h(
      "div",
      { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 26 },
    h(
      "div",
      { display: "flex", flexDirection: "column" },
      h(
        "div",
        {
          display: "flex",
          alignItems: "center",
          alignSelf: "flex-start",
          padding: "5px 13px",
          borderRadius: 20,
          backgroundColor: "rgba(74,222,128,0.12)",
          border: "1px solid rgba(74,222,128,0.5)",
          color: "#4ade80",
          fontSize: 14,
          fontWeight: 900,
          letterSpacing: 2,
          marginBottom: 14,
        },
        h("div", { display: "flex", width: 9, height: 9, borderRadius: 5, backgroundColor: "#4ade80", marginRight: 8 }),
        "CANLI STOK"
      ),
      h(
        "div",
        { display: "flex", fontSize: 50, fontWeight: 900, letterSpacing: -1, color: "#fff", lineHeight: 1 },
        String(veri.baslik || "GMAIL STOK")
      ),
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
            height: 112,
            borderRadius: 20,
            backgroundColor: "rgba(248,113,113,0.1)",
            border: "1px solid rgba(248,113,113,0.4)",
            color: "#fca5a5",
            fontSize: 20,
            fontWeight: 700,
          },
          "Stok bilgisi şu an alınamadı"
        )
      : h("div", { display: "flex", flexDirection: "column" }, urunler.map((u) => urunKart(u, azKaldi))),
    teslimatBolumu(veri.teslimat),
    odemeBolumu(veri.odeme),
    // bölümler (garanti vb.)
    (veri.bolumler || []).map(bolum),
    veri.dipnot
      ? h(
          "div",
          {
            display: "flex",
            marginTop: 20,
            padding: "16px 24px",
            borderRadius: 16,
            backgroundImage: "linear-gradient(135deg, rgba(124,58,237,0.22), rgba(14,165,233,0.16))",
            border: "1px solid rgba(255,255,255,0.14)",
            color: "#e2e8f0",
            fontSize: 16,
            fontWeight: 700,
            lineHeight: 1.5,
          },
          String(veri.dipnot)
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
        paddingTop: 14,
        borderTop: "1px solid rgba(255,255,255,0.08)",
        color: "#94a3b8",
        fontSize: 15,
        fontWeight: 500,
      },
      h("div", { display: "flex" }, `Güncellendi: ${zaman}`),
      h("div", { display: "flex", color: "#e2e8f0", fontWeight: 700 }, String(veri.iletisim || ""))
    )
  );
}
