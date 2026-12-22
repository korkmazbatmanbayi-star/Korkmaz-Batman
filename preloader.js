/* =========================================================
   KORKMAZ BATMAN — animasyonlu gerçek yükleme ekranı
   - Harf harf yükselen marka
   - Dev yüzde sayacı
   - Kayan yazı şeridi
   - Üstte ince ilerleme çizgisi
   - Sayfa gerçekten hazır olunca perde yukarı kayarak açılır
   <head> içinde, body'den önce yüklenir.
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
        "transform:translateY(0);transition:transform .95s cubic-bezier(.76,0,.24,1);}" +
        "#girisPerde.gp-gizle{transform:translateY(-100%);}" +
        ".gp-ic{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px;" +
        "transition:transform .95s cubic-bezier(.76,0,.24,1);}" +
        "#girisPerde.gp-gizle .gp-ic{transform:translateY(-46px);}" +
        ".gp-ust{position:absolute;top:20px;left:0;right:0;display:flex;justify-content:space-between;padding:0 clamp(18px,4vw,44px);" +
        "font-size:10px;letter-spacing:.3em;text-transform:uppercase;color:rgba(255,255,255,.45);z-index:3;}" +
        ".gp-marka{display:flex;font-weight:800;font-size:clamp(24px,4.6vw,52px);letter-spacing:.18em;text-transform:uppercase;line-height:1;}" +
        ".gp-marka span{display:inline-block;opacity:0;transform:translateY(130%) rotate(6deg);animation:gpHarf .8s cubic-bezier(.16,1,.3,1) forwards;}" +
        ".gp-marka span.bos{width:.42em;}" +
        "@keyframes gpHarf{to{opacity:1;transform:translateY(0) rotate(0);}}" +
        ".gp-sayi{display:flex;align-items:flex-start;font-size:clamp(72px,16vw,190px);font-weight:700;letter-spacing:-.06em;line-height:.86;" +
        "font-variant-numeric:tabular-nums;}" +
        ".gp-sayi small{font-size:.2em;font-weight:600;letter-spacing:0;margin-left:.08em;margin-top:.12em;color:rgba(255,255,255,.55);}" +
        ".gp-alt{font-size:10px;letter-spacing:.36em;text-transform:uppercase;color:rgba(255,255,255,.38);text-align:center;}" +
        ".gp-cizgi{position:absolute;left:0;top:0;height:2px;width:100%;background:rgba(255,255,255,.08);z-index:3;}" +
        ".gp-cizgi i{display:block;height:100%;width:0%;background:#ff3b30;transition:width .22s linear;}" +
        ".gp-marquee{position:absolute;left:0;right:0;bottom:0;border-top:1px solid rgba(255,255,255,.09);overflow:hidden;padding:11px 0;}" +
        ".gp-marquee-ic{display:flex;width:max-content;animation:gpKay 22s linear infinite;}" +
        ".gp-marquee span{font-size:10.5px;letter-spacing:.3em;text-transform:uppercase;color:rgba(255,255,255,.4);white-space:nowrap;padding-right:40px;}" +
        "@keyframes gpKay{from{transform:translateX(0)}to{transform:translateX(-50%)}}" +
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
    ic.className = "gp-ic";

    var marka = document.createElement("div");
    marka.className = "gp-marka";
    var kelime = "KORKMAZ BATMAN";
    for (var k = 0; k < kelime.length; k++) {
        var harf = document.createElement("span");
        if (kelime[k] === " ") {
            harf.className = "bos";
            harf.style.animationDelay = (k * 26) + "ms";
            harf.innerHTML = "&nbsp;";
        } else {
            harf.textContent = kelime[k];
            harf.style.animationDelay = (k * 26) + "ms";
        }
        marka.appendChild(harf);
    }
    ic.appendChild(marka);

    var sayiKutu = document.createElement("div");
    sayiKutu.className = "gp-sayi";
    var sayiEl = document.createElement("span");
    sayiEl.textContent = "0";
    var yuzde = document.createElement("small");
    yuzde.textContent = "%";
    sayiKutu.appendChild(sayiEl);
    sayiKutu.appendChild(yuzde);
    ic.appendChild(sayiKutu);

    var alt = document.createElement("div");
    alt.className = "gp-alt";
    alt.textContent = "Mutfak · Sofra · Küçük Ev Aletleri";
    ic.appendChild(alt);

    perde.appendChild(ic);

    var mq = document.createElement("div");
    mq.className = "gp-marquee";
    mq.setAttribute("aria-hidden", "true");
    var mqIc = document.createElement("div");
    mqIc.className = "gp-marquee-ic";
    var mqMetin = "KORKMAZ BATMAN  ✦  MUTFAK  ✦  SOFRA  ✦  PİŞİRME  ✦  KÜÇÜK EV ALETLERİ  ✦  ";
    for (var m = 0; m < 4; m++) {
        var mqSpan = document.createElement("span");
        mqSpan.textContent = mqMetin;
        mqIc.appendChild(mqSpan);
    }
    mq.appendChild(mqIc);
    perde.appendChild(mq);

    document.documentElement.appendChild(perde);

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

    function bitir() {
        if (bitti) return;
        bitti = true;
        perde.classList.add("gp-gizle");
        setTimeout(function () {
            if (perde.parentNode) perde.parentNode.removeChild(perde);
            if (stil.parentNode) stil.parentNode.removeChild(stil);
        }, 1100);
    }

    var dongu = setInterval(function () {
        hesapla();

        var fark = hedef - gosterilen;
        gosterilen += Math.max(1, Math.ceil(fark * 0.25));
        if (gosterilen > hedef) gosterilen = hedef;
        if (gosterilen > 100) gosterilen = 100;

        sayiEl.textContent = String(gosterilen);
        dolgu.style.width = gosterilen + "%";
        /* Sayacın hafif büyümesi */
        sayiKutu.style.transform = "scale(" + (1 + gosterilen / 100 * 0.05).toFixed(3) + ")";

        if (gosterilen >= 100 && hedef >= 100) {
            clearInterval(dongu);
            var gecen = Date.now() - baslangic;
            var bekle = Math.max(0, EN_AZ - gecen);
            setTimeout(bitir, bekle + 120);
        }
    }, 55);
})();
