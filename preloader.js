/* =========================================================
   KORKMAZ BATMAN — gerçek yükleme ekranı (preloader)
   Sayfa gerçekten hazır olana kadar bekler:
     - tarayıcı load olayı
     - tüm görsellerin yüklenmesi
     - dinamik içeriklerin (hero / kategori / ürün / bölüm) yerleşmesi
   Sonra yüzde 100 olur, perde yumuşakça açılır.
   <head> içinde, body'den önce yüklenir. JS kapalıysa hiç görünmez.
   ========================================================= */
(function () {
    "use strict";

    var az = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (az) return;

    var baslangic = Date.now();
    var EN_AZ = 450;      // en az bu kadar göster (flicker olmasın)
    var EN_FAZLA = 4500;  // güvenlik: takılırsa yine de aç

    /* Perdeyi hemen oluştur (ilk boyamadan önce) */
    var perde = document.createElement("div");
    perde.id = "girisPerde";
    perde.setAttribute("aria-hidden", "true");
    perde.style.cssText =
        "position:fixed;inset:0;z-index:999999;background:#08080a;" +
        "display:flex;align-items:center;justify-content:center;" +
        "transition:opacity .55s ease,visibility .55s ease;" +
        "font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";

    var kutu = document.createElement("div");
    kutu.style.cssText = "display:flex;flex-direction:column;align-items:center;gap:20px;";

    var marka = document.createElement("div");
    marka.textContent = "KORKMAZ BATMAN";
    marka.style.cssText =
        "font-weight:800;font-size:clamp(20px,4vw,42px);letter-spacing:.26em;" +
        "text-indent:.26em;color:#f2f1ec;text-transform:uppercase;text-align:center;";

    var cubuk = document.createElement("div");
    cubuk.style.cssText = "width:min(260px,52vw);height:2px;background:rgba(255,255,255,.16);overflow:hidden;";

    var dolgu = document.createElement("div");
    dolgu.style.cssText = "height:100%;width:0%;background:#ff3b30;transition:width .18s linear;";
    cubuk.appendChild(dolgu);

    var sayi = document.createElement("div");
    sayi.textContent = "0%";
    sayi.style.cssText = "font-size:11px;letter-spacing:.3em;color:#8f8f8a;font-variant-numeric:tabular-nums;";

    kutu.appendChild(marka);
    kutu.appendChild(cubuk);
    kutu.appendChild(sayi);
    perde.appendChild(kutu);
    document.documentElement.appendChild(perde);

    /* --- Gerçek yükleme durumu --- */
    var hazirLoad = false;
    var zorla = false;
    var bitti = false;
    var hedef = 0;
    var gosterilen = 0;

    window.addEventListener("load", function () { hazirLoad = true; });
    setTimeout(function () { zorla = true; }, EN_FAZLA);

    function resimDurumu() {
        var r = document.images || [];
        var n = r.length, t = 0;
        for (var i = 0; i < n; i++) { if (r[i].complete) t++; }
        return { t: t, n: n };
    }

    /* Dinamik içerik yerleşti mi? */
    function icerikYerlesti() {
        if (!document.body) return false;
        var kontroller = [
            ["#heroSlaytlar", ".hero-slayt"],
            ["#kategoriAlani", ".kategori-kart"],
            ["#urunAlani", "*"],
            ["#dinamik-bolumler", "*"]
        ];
        for (var i = 0; i < kontroller.length; i++) {
            var kap = document.querySelector(kontroller[i][0]);
            if (kap && !kap.querySelector(kontroller[i][1])) return false;
        }
        return true;
    }

    function hesapla() {
        var y = 8;
        if (document.readyState === "interactive") y = 45;
        if (document.readyState === "complete") y = 60;

        var r = resimDurumu();
        if (r.n > 0) y = Math.max(y, 35 + (r.t / r.n) * 40);

        if (icerikYerlesti()) y = Math.max(y, 82);
        if (hazirLoad) y = Math.max(y, 90);
        if (hazirLoad && icerikYerlesti() && (!r.n || r.t === r.n)) y = 100;
        if (zorla) y = 100;

        hedef = Math.max(hedef, Math.min(100, y));
    }

    function bitir() {
        if (bitti) return;
        bitti = true;
        perde.style.opacity = "0";
        perde.style.visibility = "hidden";
        setTimeout(function () {
            if (perde.parentNode) perde.parentNode.removeChild(perde);
        }, 650);
    }

    var dongu = setInterval(function () {
        hesapla();

        var fark = hedef - gosterilen;
        gosterilen += Math.max(1, Math.ceil(fark * 0.25));
        if (gosterilen > hedef) gosterilen = hedef;
        if (gosterilen > 100) gosterilen = 100;

        dolgu.style.width = gosterilen + "%";
        sayi.textContent = gosterilen + "%";

        if (gosterilen >= 100 && hedef >= 100) {
            clearInterval(dongu);
            var gecen = Date.now() - baslangic;
            var bekle = Math.max(0, EN_AZ - gecen);
            setTimeout(bitir, bekle + 150);
        }
    }, 55);
})();
