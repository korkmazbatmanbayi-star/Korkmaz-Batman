/* =========================================================
   GÖLGE TİCARET — tasarımlı yükleme ekranı (v5)
   - Arka plan: yavaşça nefes alan renk ışığı (Lusion paleti)
   - Üstte GÖLGE TİCARET (yüzdeyle hafif büyür)
   - Ortada SVG halka: gradyan ilerleme + dönen dış yay
   - Halkanın içinde büyük yüzde
   - Altta "YÜKLENİYOR..." animasyonlu noktalar
   - %100 olunca perde yumuşakça açılır
   <head> içinde yüklenir. JS kapalıysa görünmez.
   ========================================================= */
(function () {
    "use strict";

    var az = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (az) return;

    var baslangic = Date.now();
    var EN_AZ = 1000;
    var EN_FAZLA = 5000;

    var CEVRE = 2 * Math.PI * 52; // r=52 → 326.7

    /* ---- Stil ---- */
    var stil = document.createElement("style");
    stil.textContent =
        "#girisPerde{position:fixed;inset:0;z-index:999999;background:#f0f1fa;overflow:hidden;" +
        "font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#000;" +
        "display:flex;align-items:center;justify-content:center;opacity:1;transition:opacity .75s ease;}" +
        "#girisPerde.gp-gizle{opacity:0;pointer-events:none;}" +
        "#girisPerde::before{content:'';position:absolute;inset:-22%;z-index:0;" +
        "background:" +
        "radial-gradient(42% 42% at 28% 30%, rgba(26,47,251,.16), transparent 62%)," +
        "radial-gradient(40% 40% at 74% 70%, rgba(136,50,247,.14), transparent 66%)," +
        "radial-gradient(30% 30% at 62% 16%, rgba(255,76,65,.10), transparent 70%);" +
        "animation:gpGlow 10s ease-in-out infinite alternate;}" +
        "@keyframes gpGlow{from{transform:scale(1);opacity:.7}to{transform:scale(1.16);opacity:1}}" +
        ".gp-ic{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;" +
        "gap:26px;padding:0 18px;text-align:center;}" +
        ".gp-marka{font-size:clamp(15px,1.8vw,22px);font-weight:700;letter-spacing:.32em;text-indent:.32em;" +
        "text-transform:uppercase;color:#000;line-height:1;transform:scale(.94);transform-origin:center center;}" +
        ".gp-marka-alt{font-size:clamp(9px,1.05vw,12px);font-weight:600;letter-spacing:.28em;text-indent:.28em;" +
        "text-transform:uppercase;color:rgba(0,0,0,.55);line-height:1;margin-top:-18px;}" +
        ".gp-halka{position:relative;width:clamp(124px,15vw,176px);aspect-ratio:1;display:flex;align-items:center;justify-content:center;}" +
        ".gp-svg{position:absolute;inset:0;width:100%;height:100%;}" +
        ".gp-svg-arc{transition:stroke-dashoffset .2s linear;}" +
        ".gp-don{position:absolute;inset:-15px;border-radius:50%;border:2px solid transparent;" +
        "border-top-color:#1a2ffb;border-right-color:rgba(26,47,251,.35);animation:gpDon 1.8s linear infinite;}" +
        "@keyframes gpDon{to{transform:rotate(360deg)}}" +
        ".gp-yuzde{position:relative;z-index:2;font-size:clamp(30px,4vw,48px);font-weight:800;letter-spacing:-.02em;" +
        "font-variant-numeric:tabular-nums;color:#000;line-height:1;}" +
        ".gp-yuzde small{font-size:.42em;font-weight:700;color:#1a2ffb;margin-left:.06em;vertical-align:.12em;}" +
        ".gp-alt{font-size:clamp(12px,1.4vw,15px);font-weight:700;letter-spacing:.34em;text-indent:.34em;" +
        "text-transform:uppercase;color:rgba(0,0,0,.55);display:inline-flex;align-items:baseline;}" +
        ".gp-noktalar{display:inline-flex;margin-left:.1em;}" +
        ".gp-noktalar i{font-style:normal;opacity:.25;animation:gpNokta 1.2s infinite;}" +
        ".gp-noktalar i:nth-child(2){animation-delay:.2s}" +
        ".gp-noktalar i:nth-child(3){animation-delay:.4s}" +
        "@keyframes gpNokta{0%,60%,100%{opacity:.25}30%{opacity:1}}" +
        ".gp-slogan{font-size:clamp(11px,1.2vw,13.5px);font-weight:500;letter-spacing:.12em;" +
        "color:rgba(0,0,0,.58);line-height:1.5;margin-top:-8px;}" +
        "@media (prefers-reduced-motion: reduce){#girisPerde{display:none}}";
    (document.head || document.documentElement).appendChild(stil);

    /* ---- DOM ---- */
    var perde = document.createElement("div");
    perde.id = "girisPerde";
    perde.setAttribute("aria-hidden", "true");

    var ic = document.createElement("div");
    ic.className = "gp-ic";

    var marka = document.createElement("div");
    marka.className = "gp-marka";
    marka.textContent = "GÖLGE TİCARET";
    ic.appendChild(marka);

    var markaAlt = document.createElement("div");
    markaAlt.className = "gp-marka-alt";
    markaAlt.textContent = "Gölge Çeyiz · Gölge Mutfak";
    ic.appendChild(markaAlt);

    var halka = document.createElement("div");
    halka.className = "gp-halka";

    var svgNS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "gp-svg");
    svg.setAttribute("viewBox", "0 0 120 120");
    svg.innerHTML =
        '<defs><linearGradient id="gpGrad" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#1a2ffb"/>' +
        '<stop offset="38%" stop-color="#8832f7"/>' +
        '<stop offset="70%" stop-color="#ff4c41"/>' +
        '<stop offset="100%" stop-color="#c1ff00"/>' +
        "</linearGradient></defs>" +
        '<circle cx="60" cy="60" r="52" fill="none" stroke="rgba(0,0,0,.12)" stroke-width="6"/>' +
        '<circle class="gp-svg-arc" cx="60" cy="60" r="52" fill="none" stroke="url(#gpGrad)" ' +
        'stroke-width="6" stroke-linecap="round" transform="rotate(-90 60 60)" ' +
        'stroke-dasharray="' + CEVRE.toFixed(2) + '" stroke-dashoffset="' + CEVRE.toFixed(2) + '"/>';
    halka.appendChild(svg);

    var don = document.createElement("div");
    don.className = "gp-don";
    halka.appendChild(don);

    var yuzde = document.createElement("div");
    yuzde.className = "gp-yuzde";
    var yuzdeSayi = document.createElement("span");
    yuzdeSayi.textContent = "0";
    var yuzdeIsaret = document.createElement("small");
    yuzdeIsaret.textContent = "%";
    yuzde.appendChild(yuzdeSayi);
    yuzde.appendChild(yuzdeIsaret);
    halka.appendChild(yuzde);

    ic.appendChild(halka);

    var alt = document.createElement("div");
    alt.className = "gp-alt";
    alt.innerHTML = "YÜKLENİYOR<span class=\"gp-noktalar\"><i>.</i><i>.</i><i>.</i></span>";
    ic.appendChild(alt);

    var sloganEl = document.createElement("div");
    sloganEl.className = "gp-slogan";
    sloganEl.textContent = "Önce sağlık · Önce kalite · Hayatın her anında";
    ic.appendChild(sloganEl);

    perde.appendChild(ic);
    document.documentElement.appendChild(perde);

    var arc = svg.querySelector(".gp-svg-arc");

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
        var n = 0, t = 0;
        for (var i = 0; i < r.length; i++) {
            var im = r[i];
            /* Tembel yüklenen (ekran dışı) görseller yüklemeyi bekletmesin */
            if (im.loading === "lazy" && !im.complete) continue;
            n++;
            if (im.complete) t++;
        }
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

    var icerikHazirZamani = 0;

    function hesapla() {
        var y = 8;
        if (document.readyState === "interactive") y = 45;
        if (document.readyState === "complete") y = 60;

        var r = resimDurumu();
        if (r.n > 0) y = Math.max(y, 35 + (r.t / r.n) * 40);

        var yerlesik = icerikYerlesti();
        if (yerlesik) {
            if (!icerikHazirZamani) icerikHazirZamani = Date.now();
            y = Math.max(y, 85);
            /* İçerik ekrana yerleştiyse 350 ms sonra beklemeden açıl */
            if (Date.now() - icerikHazirZamani > 350) y = 100;
        }
        if (hazirLoad) y = Math.max(y, 95);
        if (hazirLoad && yerlesik && (!r.n || r.t === r.n)) y = 100;
        if (zorla) y = 100;

        hedef = Math.max(hedef, Math.min(100, y));
    }

    function ciz() {
        var oran = gosterilen / 100;
        arc.setAttribute("stroke-dashoffset", (CEVRE * (1 - oran)).toFixed(2));
        yuzdeSayi.textContent = String(gosterilen);
        marka.style.transform = "scale(" + (0.94 + oran * 0.14).toFixed(3) + ")";
    }

    function bitir() {
        if (bitti) return;
        bitti = true;
        perde.classList.add("gp-gizle");
        setTimeout(function () {
            if (perde.parentNode) perde.parentNode.removeChild(perde);
            if (stil.parentNode) stil.parentNode.removeChild(stil);
        }, 900);
    }

    ciz();

    var dongu = setInterval(function () {
        hesapla();

        var fark = hedef - gosterilen;
        gosterilen += Math.max(1, Math.ceil(fark * 0.25));
        if (gosterilen > hedef) gosterilen = hedef;
        if (gosterilen > 100) gosterilen = 100;

        ciz();

        if (gosterilen >= 100 && hedef >= 100) {
            clearInterval(dongu);
            var gecen = Date.now() - baslangic;
            var bekle = Math.max(0, EN_AZ - gecen);
            setTimeout(bitir, bekle + 150);
        }
    }, 55);
})();
