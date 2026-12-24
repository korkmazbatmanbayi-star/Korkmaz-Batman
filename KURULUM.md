# Gölge Ticaret — Site + Yönetim Paneli

Statik vitrin sitesi. Veri **Firebase Firestore**'da, görseller **Firebase Storage**'da tutulur.
Admin panelden yapılan değişiklik **anında** sitede görünür (veri.json indir/yükle adımı artık gerekmiyor).

## Dosyalar

| Dosya | Görev |
|---|---|
| `index.html` | Ana sayfa (kategoriler + dinamik bölümler + iletişim) |
| `kategoriler.html` | Ürün listesi (arama, sıralama, filtre, sipariş listesi) |
| `admin.html` | Yönetim paneli (giriş korumalı) |
| `firebase-ayar.js` | Firebase yapılandırması + ortak veri katmanı |
| `style.css` | Ana stiller |
| `style-ek.css` | Ek stiller (admin giriş, ürün kartı, mobil) |
| `veri.json` | Yedek/varsayılan veri (Firestore boşsa site bunu gösterir) |
| `firestore.rules` | Firestore güvenlik kuralları |
| `storage.rules` | Storage güvenlik kuralları |

## Veri akışı

```
Firestore  site/veri   ->  { ayarlar, kategoriler, urunler, dinamikBolumler }
Firebase Storage       ->  urunler/*.jpg, kategoriler/*.jpg, bolumler/*.jpg

Site okuma sırası:  Firestore  ->  veri.json  ->  localStorage
```

Firestore'a ulaşılamazsa site otomatik olarak `veri.json`'a düşer, yani **site asla boş kalmaz**.

---

## 1. Firebase kurulumu (tek seferlik)

Proje: `batman-korkmaz` · Konsol: <https://console.firebase.google.com>

### a) Firestore'u aç
1. **Firestore Database** → *Create database*
2. Konum: `europe-west1` (veya `eur3`) → **Production mode** seç
3. **Rules** sekmesine `firestore.rules` dosyasının içeriğini yapıştır → **Publish**

### b) Storage'ı aç
1. **Storage** → *Get Started* → Production mode
2. **Rules** sekmesine `storage.rules` dosyasının içeriğini yapıştır → **Publish**

### c) Yönetici kullanıcısı oluştur
1. **Authentication** → *Get started*
2. **Sign-in method** → *Email/Password* → **Enable** → Save
3. **Users** sekmesi → *Add user* → e-posta + şifre gir
4. Bu e-posta/şifre ile `admin.html`'e giriş yapacaksın

### d) (İsteğe bağlı) İlk veriyi yükle
Firestore boşken site `veri.json`'daki örnek veriyi gösterir.
`admin.html`'e girip **herhangi bir şeyi kaydettiğinde** mevcut veri Firestore'a yazılır ve yayın başlar.

---

## 2. Admin panel kullanımı

1. `admin.html` → e-posta + şifre ile giriş
2. **Ürün Yönetimi** → ürün ekle/düzenle, fotoğraf seç (otomatik küçültülür, Storage'a yüklenir)
3. **Kategori Ayarları** → kategori kartları
4. **Ana Sayfa Bölümleri** → "Kurumsal" alanındaki serbest bölümler
5. **Site Ayarları** → telefon, WhatsApp, adres, saatler
6. Her kayıt sonrası sağ üstte **"Yayınlandı ✓"** yazar; siteyi yenileyen müşteri yeni hali görür

> **WhatsApp numarası** ülke koduyla ve boşluksuz yazılmalı: `905321234567`

---

## 3. GitHub'a yükleme

### Seçenek A — GitHub Desktop / web arayüzü
Klasördeki tüm dosyaları repoya sürükle-bırak, commit et.

### Seçenek B — token ile otomatik (agent / script)
1. GitHub → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → *Generate new token*
2. *Repository access*: **Only select repositories** → repoyu seç
3. *Repository permissions* → **Contents: Read and write**
4. Süre: 7 gün → oluştur, `github_pat_...` değerini kopyala
5. Token'ı kimseyle paylaşma; iş bitince **Revoke** et

### Seçenek C — klasik git
```bash
git init
git add .
git commit -m "Gölge Ticaret sitesi"
git branch -M main
git remote add origin https://github.com/KULLANICI/REPO.git
git push -u origin main
```

---

## 4. GitHub Pages ile ücretsiz yayın

1. Repo → **Settings** → **Pages**
2. *Source*: **Deploy from a branch** → Branch: `main` / **`/ (root)`** → Save
3. 1-2 dakika sonra: `https://KULLANICI.github.io/REPO/`

> Firebase Authentication, `github.io` alan adını otomatik kabul etmez.
> **Authentication → Settings → Authorized domains** → *Add domain* → `KULLANICI.github.io` ekle.
> Kendi alan adınızı bağlarsanız onu da ekleyin.

---

## 5. Sık karşılaşılan hatalar

| Belirti | Sebep / Çözüm |
|---|---|
| Admin'de "E-posta veya şifre hatalı" | Kullanıcı yok — Authentication → Users → Add user |
| "operation-not-allowed" | Email/Password sağlayıcısı kapalı — Authentication → Sign-in method |
| "Yayınlanamadı: permission-denied" | `firestore.rules` yayınlanmamış ya da giriş yapılmamış |
| "Görsel yüklenemedi" | Storage açılmamış / `storage.rules` yayınlanmamış |
| Site boş görünüyor | Firestore doc yok + `veri.json` yüklenmemiş — ikisinden biri olmalı |
| Site `file://` ile açılıyor | `fetch` çalışmaz; yerel sunucu kullan: `python -m http.server` |

## Güvenlik notları

- Firebase **apiKey**'i tarayıcıda görünür ve bu normaldir; güvenlik **kurallarla** sağlanır.
- Kurallar: herkes **okur**, sadece giriş yapmış yönetici **yazar**.
- `admin.html` bağlantısını sitenin menüsüne koymayın.
- Token/şifreleri repoya **commit etmeyin**.
