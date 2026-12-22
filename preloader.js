/* =========================================================
   KORKMAZ BATMAN — büyük "YÜKLENİYOR" kutulu yükleme ekranı
   - Ortada KORKMAZ BATMAN yazısı (yüzde arttıkça büyür)
   - Altında büyük çerçeveli kutu:  YÜKLENİYOR  %42
   - Üstte kırmızı ilerleme çizgisi
   - %100 olunca perde açılır, sayfa gelir
   <head> içinde yüklenir. JS kapalıysa görünmez.
   ========================================================= */
(function () {
    "use strict";

    var az = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (az) return;

    var baslangic = Date.now();
    var EN_AZ = 900;
    var EN_FAZLA = 5000;

    /* ---- Stil ---- */
    var stil = document.createElement("style");
    stil.textContent =
        "#girisPerde{position:fixed;inset:0;z-index:999999;background:#000000;overflow:hidden;" +
        "font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#f0f1fa;" +
        "display:flex;align-items:center;justify-content:center;" +
        "opacity:1;transition:opacity .7s ease;}" +
        "#girisPerde.gp-gizle{opacity:0;pointer-events:none;}" +
        ".gp-icerik{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:40px;padding:0 18px;text-align:center;}" +
        ".gp-marka{white-space:nowrap;font-weight:800;font-size:clamp(26px,4.2vw,52px);letter-spacing:.16em;" +
        "text-transform:uppercase;color:#f0f1fa;line-height:1;" +
        "transform:scale(.6);transform-origin:center center;will-change:transform;}" +
        ".gp-kutu{display:inline-flex;align-items:center;gap:clamp(12px,1.6vw,22px);" +
        "border:2px solid rgba(255,255,255,.38);border-radius:999px;" +
        "padding:clamp(14px,1.8vw,22px) clamp(26px,3.4vw,48px);" +
        "background:rgba(255,255,255,.03);}" +
        ".gp-kutu .gp-etiket{font-size:clamp(18px,2.2vw,28px);font-weight:700;letter-spacing:.3em;" +
        "text-transform:uppercase;color:#f0f1fa;line-height:1;}" +
        ".gp-kutu .gp-yuzde{font-size:clamp(20px,2.6vw,34px);font-weight:800;letter-spacing:0;" +
        "color:#ff4c41;font-variant-numeric:tabular-nums;line-height:1;min-width:2.4em;text-align:right;}" +
        ".gp-cizgi{position:absolute;left:0;top:0;height:3px;width:100%;background:rgba(255,255,255,.08);z-index:3;}" +
        ".gp-cizgi i{display:block;height:100%;width:0%;background:#ff4c41;transition:width .22s linear;}" +
        "#girisPerde.gp-gizle .gp-marka{transition:transform .75s cubic-bezier(.16,1,.3,1);}" +
        "@media (prefers-reduced-motion: reduce){#girisPerde{display:none}}";
    (document.head || document.documentElement).appendChild(stil);

    /* ---- DOM ---- */
    var perde = document.createElement("div");
    perde.id = "girisPerde";
    perde.setAttribute("aria-hidden", "true");

    var cizgi = document.createElement("div");
    cizgi.className = "gp-cizgi";
    var dolgu = document.createElement("i");
    cizgi.appendChild(dolgu);
    perde.appendChild(cizgi);

    var ic = document.createElement("div");
    ic.className = "gp-icerik";

    var marka = document.createElement("div");
    marka.className = "gp-marka";
    marka.textContent = "KORKMAZ BATMAN";
    ic.appendChild(marka);

    var kutu = document.createElement("div");
    kutu.className = "gp-kutu";
    var etiket = document.createElement("span");
    etiket.className = "gp-etiket";
    etiket.textContent = "YÜKLENİYOR";
    var yuzde = document.createElement("span");
    yuzde.className = "gp-yuzde";
    yuzde.textContent = "%0";
    kutu.appendChild(etiket);
    kutu.appendChild(yuzde);
    ic.appendChild(kutu);

    perde.appendChild(ic);
    document.documentElement.appendChild(perde);

    /* Yazının erişebileceği en büyük ölçek */
    var enBuyukOlcek = 2;
    function olcekHesapla() {
        var genislik = marka.scrollWidth || 1;
        var vw = window.innerWidth || 1200;
        enBuyukOlcek = Math.min(2.6, Math.max(1.05, (vw * 0.82) / genislik));
    }
    olcekHesapla();
    window.addEventListener("resize", olcekHesapla);

    /* ---- Gerçek yükleme durumu ---- */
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

    function olcekUygula() {
        var oran = gosterilen / 100;
        var olcek = 0.6 + oran * (enBuyukOlcek - 0.6);
        marka.style.transform = "scale(" + olcek.toFixed(4) + ")";
        yuzde.textContent = "%" + gosterilen;
        dolgu.style.width = gosterilen + "%";
    }

    function bitir() {
        if (bitti) return;
        bitti = true;
        marka.style.transform = "scale(" + (enBuyukOlcek * 1.06).toFixed(4) + ")";
        perde.classList.add("gp-gizle");
        setTimeout(function () {
            if (perde.parentNode) perde.parentNode.removeChild(perde);
            if (stil.parentNode) stil.parentNode.removeChild(stil);
        }, 850);
    }

    olcekUygula();

    var dongu = setInterval(function () {
        hesapla();

        var fark = hedef - gosterilen;
        gosterilen += Math.max(1, Math.ceil(fark * 0.25));
        if (gosterilen > hedef) gosterilen = hedef;
        if (gosterilen > 100) gosterilen = 100;

        olcekUygula();

        if (gosterilen >= 100 && hedef >= 100) {
            clearInterval(dongu);
            var gecen = Date.now() - baslangic;
            var bekle = Math.max(0, EN_AZ - gecen);
            setTimeout(bitir, bekle + 130);
        }
    }, 55);
})();
