# R10 Canlı Stok Tablosu – Kurulum (yaklaşık 10 dk, ücretsiz)

## 1) Stok dosyasını oluştur (GitHub Gist)
1. github.com'da ücretsiz hesap aç ve giriş yap.
2. https://gist.github.com adresine git.
3. Dosya adına `stok.json` yaz. İçine bu klasördeki `stok.json` dosyasının içeriğini yapıştır ve kendine göre düzenle.
4. **Create public gist** butonuna bas.
5. Açılan sayfada **Raw** butonuna tıkla ve adres çubuğundaki linki kopyala. Link şöyle görünür:
   `https://gist.githubusercontent.com/KULLANICI/abc123.../raw/9f8e7d.../stok.json`
6. Linkin ortasındaki **/raw/ sonrasındaki uzun kodu sil.** Şu hale gelsin:
   `https://gist.githubusercontent.com/KULLANICI/abc123.../raw/stok.json`
   Böylece link her zaman en güncel stoğu gösterir. Bu linki bir kenara not et.

## 2) Projeyi GitHub'a yükle
1. github.com sağ üstteki **+** işaretine bas, **New repository** seç. İsim olarak `r10-stok` yaz, **Create** de.
2. Açılan sayfada **uploading an existing file** linkine tıkla.
3. Zip'ten çıkan `r10-stok` klasörünün **içindeki** her şeyi (api, lib, fonts, package.json, vercel.json) sürükleyip bırak, sonra **Commit changes** de.

## 3) Vercel'e bağla
1. https://vercel.com adresinde **GitHub ile giriş yap**.
2. **Add New → Project** seç, `r10-stok` reposunu **Import** et.
3. **Environment Variables** bölümüne şunu ekle:
   - Name: `GIST_URL`
   - Value: 1. adımda not ettiğin Raw link
4. **Deploy** de. Bitince sana `https://r10-stok-xxxx.vercel.app` gibi bir adres verir.
5. Tarayıcıda `https://r10-stok-xxxx.vercel.app/stok.png` adresini aç. Tabloyu görmen lazım.

## 4) Konuya ekle
R10'da konuyu düzenle ve şunu yapıştır:
```
[IMG]https://r10-stok-xxxx.vercel.app/stok.png[/IMG]
```

## Günlük kullanım
Satış yaptığında Gist'i aç, sağ üstten **Edit** de, `"stok": 45` değerini `44` yap ve **Update** de. Başka bir şey yapmana gerek yok.

## Ayarlar (stok.json)
| Alan | Ne işe yarar |
|---|---|
| `baslik` | Büyük başlık |
| `altbaslik` | Başlığın altındaki küçük yazı (silebilirsin) |
| `iletisim` | Sağ alttaki yazı, örn. "Telegram: @kullanici" |
| `az_kaldi` | Stok bu sayıya düşünce sarı **AZ KALDI** rozeti çıkar |
| `urunler` | Ürün listesi. Her ürün için `ad`, `stok`, isteğe bağlı `fiyat` ve `not` |
| `etiketler` (ürün içinde) | Ürün adının altındaki rozetler, örn. `["YENİ ÜRETİM", "QR / SMS YOK"]` |
| `renk` (ürün içinde, isteğe bağlı) | İkonun rengi, örn. `"renk": ["#ff0000", "#ff9900"]` |
| `bolumler` | Garanti gibi bilgi kutuları. Her maddenin `tur` alanı `iyi` (yeşil), `kotu` (kırmızı) ya da `bilgi` (mor) olabilir |
| `dipnot` | En alttaki vurgulu kutu |

Stok 0 olunca kırmızı **TÜKENDİ** rozeti çıkar. Resmin yüksekliği yazıların uzunluğuna göre kendiliğinden ayarlanır.

## Notlar
- R10 resimleri kendi tarafında önbelleğe alıyorsa yeni sayının konuda görünmesi birkaç dakika sürebilir. İlk kurulumda bir kez test et.
- Tablo açılmıyor ve "Stok bilgisi şu an alınamadı" yazıyorsa `GIST_URL` yanlıştır ya da JSON'da bir virgül veya tırnak eksiktir. JSON'u https://jsonlint.com adresinde kontrol edebilirsin.
- `GIST_URL`'i değiştirirsen Vercel'de **Redeploy** yapman gerekir.


https://gist.githubusercontent.com/dahfys-sketch/1b9d343f1e0fea97688ef2dae2719b4b/raw/stok.json
