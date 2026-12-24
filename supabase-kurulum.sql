-- TRENDS HOME — Supabase kurulumu
-- SQL Editor'e yapistir ve "Run" de. Tek seferlik.

-- 1) Site verisi tablosu (tek satir: id = 1, tum veri jsonb olarak)
create table if not exists public.site (
  id int primary key,
  veri jsonb not null,
  guncelleme timestamptz not null default now()
);

alter table public.site enable row level security;

drop policy if exists "site okuma" on public.site;
create policy "site okuma" on public.site
  for select using (true);

drop policy if exists "site yazma" on public.site;
create policy "site yazma" on public.site
  for all to authenticated
  using (true) with check (true);

grant usage on schema public to anon, authenticated;
grant select on public.site to anon, authenticated;
grant insert, update, delete on public.site to authenticated;

-- 2) Fotoğraf deposu (bucket)
insert into storage.buckets (id, name, public)
values ('gorseller', 'gorseller', true)
on conflict (id) do nothing;

drop policy if exists "gorseller okuma" on storage.objects;
create policy "gorseller okuma" on storage.objects
  for select using (bucket_id = 'gorseller');

drop policy if exists "gorseller yukleme" on storage.objects;
create policy "gorseller yukleme" on storage.objects
  for insert to authenticated with check (bucket_id = 'gorseller');

drop policy if exists "gorseller guncelleme" on storage.objects;
create policy "gorseller guncelleme" on storage.objects
  for update to authenticated using (bucket_id = 'gorseller');

drop policy if exists "gorseller silme" on storage.objects;
create policy "gorseller silme" on storage.objects
  for delete to authenticated using (bucket_id = 'gorseller');

-- 3) Ilk veri (su anki veri.json)
insert into public.site (id, veri, guncelleme)
values (1, $sitejson${"ayarlar":{"magazaAdi":"Trends Home","unvan":"Korkmaz ürünleri satış mağazası","telefon":"0488 000 00 00","whatsapp":"","adres":"Gülistan Caddesi, Batman","saatler":"Pazartesi - Cumartesi: 09:00 - 19:00"},"kategoriler":[{"isim":"Pişirme","resim":"https://images.unsplash.com/photo-1584990347449-a4833c3c1e8a?q=80&w=800&auto=format&fit=crop","aciklama":"Nitelikli çelik, üstün kalite ile profesyonel mutfaklar için.","btnYazi":"ÜRÜNLERİ İNCELE"},{"isim":"Küçük Ev Aletleri","resim":"https://images.unsplash.com/photo-1601000938259-9e92002320b2?q=80&w=800&auto=format&fit=crop","aciklama":"Günlük hayatınızı kolaylaştıran şık ve fonksiyonel tasarımlar.","btnYazi":"ÜRÜNLERİ İNCELE"},{"isim":"Sofra","resim":"https://images.unsplash.com/photo-1610701596007-11502861dcfa?q=80&w=800&auto=format&fit=crop","aciklama":"Sevdiklerinizle paylaştığınız sofralar için özel seçimler.","btnYazi":"ÜRÜNLERİ İNCELE"},{"isim":"Mutfak Gereçleri","resim":"https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?q=80&w=800&auto=format&fit=crop","aciklama":"Mutfakta ihtiyacınız olan her şey, estetik ve dayanıklı çözümler.","btnYazi":"ÜRÜNLERİ İNCELE"}],"urunler":[{"id":"u1","isim":"Tencere Seti","fiyat":4299.9,"kategori":"Pişirme","aciklama":"Farklı boylarda, paslanmaz çelik gövdeli tencere takımı.","resim":"https://images.unsplash.com/photo-1584990347449-a4833c3c1e8a?q=80&w=800&auto=format&fit=crop","barkod":"2000000000015","stok":12},{"id":"u2","isim":"Döküm Tava 26 cm","fiyat":1249,"kategori":"Pişirme","aciklama":"Isıyı dengeli dağıtan, uzun ömürlü döküm tava.","resim":"https://images.unsplash.com/photo-1584990347449-a4833c3c1e8a?q=80&w=800&auto=format&fit=crop","barkod":"2000000000022","stok":5},{"id":"u3","isim":"Çaydanlık Takımı","fiyat":899.9,"kategori":"Pişirme","aciklama":"Çelik gövdeli, iki katlı çaydanlık takımı.","resim":"https://images.unsplash.com/photo-1584990347449-a4833c3c1e8a?q=80&w=800&auto=format&fit=crop","barkod":"2000000000039","stok":8},{"id":"u4","isim":"Tost Makinesi","fiyat":2199,"kategori":"Küçük Ev Aletleri","aciklama":"Kolay temizlenen yüzey, ayarlanabilir ısı.","resim":"https://images.unsplash.com/photo-1601000938259-9e92002320b2?q=80&w=800&auto=format&fit=crop","barkod":"2000000000046","stok":3},{"id":"u5","isim":"Blender Seti","fiyat":1749.5,"kategori":"Küçük Ev Aletleri","aciklama":"Çok amaçlı doğrayıcı ve blender haznesi bir arada.","resim":"https://images.unsplash.com/photo-1601000938259-9e92002320b2?q=80&w=800&auto=format&fit=crop","barkod":"2000000000053","stok":0},{"id":"u6","isim":"24 Parça Yemek Takımı","fiyat":3499,"kategori":"Sofra","aciklama":"6 kişilik, günlük ve özel davetler için uygun set.","resim":"https://images.unsplash.com/photo-1610701596007-11502861dcfa?q=80&w=800&auto=format&fit=crop","barkod":"2000000000060","stok":6},{"id":"u7","isim":"Çatal Bıçak Seti","fiyat":1099,"kategori":"Sofra","aciklama":"Paslanmaz çelik, 6 kişilik çatal bıçak takımı.","resim":"https://images.unsplash.com/photo-1610701596007-11502861dcfa?q=80&w=800&auto=format&fit=crop","barkod":"2000000000077","stok":14},{"id":"u8","isim":"Silikon Spatula Seti","fiyat":349.9,"kategori":"Mutfak Gereçleri","aciklama":"Teflon tavaları çizmeyen, ısıya dayanıklı spatula seti.","resim":"https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?q=80&w=800&auto=format&fit=crop","barkod":"2000000000084","stok":20},{"id":"u9","isim":"Cam Saklama Kabı 3'lü","fiyat":429,"kategori":"Mutfak Gereçleri","aciklama":"Buzdolabı ve fırında kullanılabilen cam saklama kapları.","resim":"https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?q=80&w=800&auto=format&fit=crop","barkod":"2000000000091","stok":0}],"dinamikBolumler":[{"baslik":"Trends Home Mağazası","duzen":"sol-metin-sag-gorsel","metinler":[{"icerik":"Batman'da Korkmaz ürünlerini bir arada bulabileceğiniz mağazamızda tencere, tava, çaydanlık, küçük ev aletleri ve sofra ürünlerini yakından inceleyebilirsiniz.","konum":"sol","boyut":"normal"},{"icerik":"Ürünleri mağazamızda görebilir, aklınıza takılan her şeyi WhatsApp üzerinden bize sorabilirsiniz.","konum":"sol","boyut":"kucuk"}],"resimler":[{"data":"https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?q=80&w=1600&auto=format&fit=crop","konum":"orta","boyut":"orta"}]},{"baslik":"Neden Korkmaz?","duzen":"alt-alta","metinler":[{"icerik":"Korkmaz ürünleri; günlük kullanıma uygun dayanıklılık, kolay temizlenen yüzeyler ve mutfakta uzun yıllar kullanılabilecek bir tasarım anlayışıyla öne çıkar.","konum":"orta","boyut":"normal"},{"icerik":"Mağazamızda ürünleri elinize alıp inceleyebilir, ihtiyacınıza en uygun modeli birlikte seçebiliriz.","konum":"orta","boyut":"normal"}],"resimler":[]}],"heroSlaytlar":[{"gorsel":"https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?q=80&w=1600&auto=format&fit=crop","ustYazi":"","baslik":"Mutfağınız için doğru ürün, Batman'da","aciklama":"Tencere ve tavadan çaydanlığa, küçük ev aletlerinden sofra takımlarına. Mağazamızda görün, WhatsApp'tan sorun.","btnYazi":"Kategorileri İncele","btnLink":"#kategoriler","btn2Yazi":"Mağazaya Ulaş","btn2Link":"#iletisim"},{"gorsel":"https://images.unsplash.com/photo-1584990347449-a4833c3c1e8a?q=80&w=1600&auto=format&fit=crop","ustYazi":"TRENDS HOME","baslik":"Korkmaz kalitesiyle tanışın","aciklama":"Nitelikli çelik tencereler, döküm tavalar ve çaydanlıklar; mağazamızda yakından inceleyebilirsiniz.","btnYazi":"Pişirme Ürünleri","btnLink":"kategoriler.html?kat=Pi%C5%9Firme","btn2Yazi":"Mağazaya Ulaş","btn2Link":"#iletisim"},{"gorsel":"https://images.unsplash.com/photo-1610701596007-11502861dcfa?q=80&w=1600&auto=format&fit=crop","ustYazi":"ÇEYİZ HAZIRLIĞI","baslik":"Sofralarınız için özel seçimler","aciklama":"Yemek takımlarından çatal bıçak setlerine; ihtiyacınız olan her şeyi tek seferde planlayalım.","btnYazi":"Sofra Ürünleri","btnLink":"kategoriler.html?kat=Sofra","btn2Yazi":"İletişim","btn2Link":"#iletisim"}],"iletisimUst":{"gorsel":"https://images.unsplash.com/photo-1584990347449-a4833c3c1e8a?q=80&w=1800&auto=format&fit=crop","ustYazi":"Bize Ulaşın","baslik":"Korkmaz Dünyasına Hoş geldiniz","altYazi":"50 Yıllık Tecrübe ve Deneyim"},"vitrin":{"baslik":"Vitrin","aciklama":"Öne çıkan ürünler","urunler":["u1","u2","u4","u6"]}}$sitejson$, now())
on conflict (id) do update set veri = excluded.veri, guncelleme = now();
