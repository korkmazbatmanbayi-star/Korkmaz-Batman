/* =========================================================
   KORKMAZ BATMAN — büyüyen yazılı yükleme ekranı
   Yüzde arttıkça ortadaki "KORKMAZ BATMAN" yazısı büyür.
   %100 olunca yazı son boyuna ulaşır, perde açılır ve sayfa gelir.
   Gerçek yükleme: tarayıcı load + görseller + dinamik içerik.
   <head> içinde yüklenir. JS kapalıysa görünmez.
   ========================================================= */
(function () {
    "use strict";

    var az = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (az) return;

    var baslangic = Date.now();
    var EN_AZ = 700;
    var EN_FAZLA = 5000;

    /* ---- Stil ---- */
    var stil = document.createElement("style");
    stil.textContent =
        "#girisPerde{position:fixed;inset:0;z-index:999999;background:#08080a;overflow:hidden;" +
        "font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#f2f1ec;" +
        "display:flex;align-items:center;justify-content:center;" +
        "opacity:1;transition:opacity .7s ease;}" +
        "#girisPerde.gp-gizle{opacity:0;pointer-events:none;}" +
        ".gp-icerik{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;padding:0 16px;text-align:center;}" +
        ".gp-marka{white-space:nowrap;font-weight:800;font-size:clamp(22px,3.6vw,46px);letter-spacing:.16em;" +
        "text-transform:uppercase;color:#f2f1ec;line-height:1;" +
        "transform:scale(.6);transform-origin:center center;will-change:transform;}" +
        ".gp-yuzde{font-size:clamp(20px,2.4vw,32px);font-weight:600;letter-spacing:.08em;" +
        "color:#f2f1ec;font-variant-numeric:tabular-nums;}" +
        ".gp-yuzde span:last-child{color:#ff3b30;}" +
        ".gp-cizgi{position:absolute;left:0;top:0;height:2px;width:100%;background:rgba(255,255,255,.08);z-index:3;}" +
        ".gp-cizgi i{display:block;height:100%;width:0%;background:#ff3b30;transition:width .22s linear;}" +
        ".gp-ust{position:absolute;top:20px;left:0;right:0;display:flex;justify-content:space-between;" +
        "padding:0 clamp(18px,4vw,44px);font-size:10px;letter-spacing:.3em;text-transform:uppercase;" +
        "color:rgba(255,255,255,.42);z-index:3;}" +
        "#girisPerde.gp-gizle .gp-marka{transition:transform .75s cubic-bezier(.16,1,.3,1);}" +
        "@media (prefers-reduced-motion: reduce){#girisPerde{display:none}}";
    (document.head || document.documentElement).appendChild(stil);

    /* ---- DOM ---- */
    var perde = document.createElement("div");
    perde.id = "girisPerde";
    perde.setAttribute("aria-hidden", "true");

    var ust = document.createElement("div");
    ust.className = "gp-ust";
    ust.innerHTML = "<span>Korkmaz Batman</span><span>Yükleniyor</span>";
    perde.appendChild(ust);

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

    var yuzdeKutu = document.createElement("div");
    yuzdeKutu.className = "gp-yuzde";
    var yuzdeSayi = document.createElement("span");
    yuzdeSayi.textContent = "0";
    var yuzdeIsaret = document.createElement("span");
    yuzdeIsaret.textContent = "%";
    yuzdeKutu.appendChild(yuzdeSayi);
    yuzdeKutu.appendChild(yuzdeIsaret);
    ic.appendChild(yuzdeKutu);

    perde.appendChild(ic);
    document.documentElement.appendChild(perde);

    /* Yazının erişebileceği en büyük ölçek: ekranı dolduracak kadar */
    var enBuyukOlcek = 2;
    function olcekHesapla() {
        var genislik = marka.scrollWidth || 1;
        var vw = window.innerWidth || 1200;
        enBuyukOlcek = Math.min(2.6, Math.max(1.15, (vw * 0.9) / genislik));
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
        yuzdeSayi.textContent = String(gosterilen);
        dolgu.style.width = gosterilen + "%";
    }

    function bitir() {
        if (bitti) return;
        bitti = true;
        /* Yazı son bir kez daha hafifçe büyür, perde açılır */
        marka.style.transform = "scale(" + (enBuyukOlcek * 1.08).toFixed(4) + ")";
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
