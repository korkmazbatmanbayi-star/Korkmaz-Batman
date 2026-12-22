/* =========================================================
   KORKMAZ BATMAN — lusion.js
   İmleç, reveal animasyonları, marquee, hero sayaç, manyetik butonlar,
   header küçülme, ilerleme çubuğu, kısa açılış perdesi.
   Halka açık sayfalarda yüklenir; admin / barkodda yüklenmez.
   ========================================================= */
(function () {
    "use strict";

    var kok = document.documentElement;
    kok.classList.add("js");

    var azHareket = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    var inceFare = !!(window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches);

    function $(secim, kokEl) { return (kokEl || document).querySelector(secim); }
    function $$(secim, kokEl) { return Array.prototype.slice.call((kokEl || document).querySelectorAll(secim)); }

    /* ---------- 1) Kısa açılış perdesi (oturumda bir kez) ---------- */
    try {
        if (!azHareket && !sessionStorage.getItem("kbGiris")) {
            sessionStorage.setItem("kbGiris", "1");
            var giris = document.createElement("div");
            giris.className = "giris";
            giris.innerHTML = '<div class="giris-ic"><span class="giris-marka">KORKMAZ <b>BATMAN</b></span><span class="giris-cizgi"></span></div>';
            document.body.appendChild(giris);
            document.body.classList.add("giris-acik");
            setTimeout(function () { giris.classList.add("giris-gizle"); }, 650);
            setTimeout(function () {
                if (giris.parentNode) giris.parentNode.removeChild(giris);
                document.body.classList.remove("giris-acik");
            }, 1500);
        }
    } catch (e) { /* sessionStorage kapalıysa atla */ }

    /* ---------- 2) Özel imleç ---------- */
    if (inceFare && !azHareket) {
        var nokta = document.createElement("div");
        var halka = document.createElement("div");
        nokta.className = "imlec";
        halka.className = "imlec-halka";
        document.body.appendChild(nokta);
        document.body.appendChild(halka);

        var fx = -200, fy = -200, hx = -200, hy = -200, gorundu = false;

        document.addEventListener("mousemove", function (e) {
            fx = e.clientX; fy = e.clientY;
            if (!gorundu) {
                gorundu = true;
                document.body.classList.add("imlec-var", "imlec-gorunur");
            }
            nokta.style.transform = "translate(" + fx + "px," + fy + "px) translate(-50%,-50%)";
        });

        (function dongu() {
            hx += (fx - hx) * 0.16;
            hy += (fy - hy) * 0.16;
            halka.style.transform = "translate(" + hx + "px," + hy + "px) translate(-50%,-50%)";
            if (!azHareket) requestAnimationFrame(dongu);
        })();

        document.addEventListener("mouseover", function (e) {
            var t = e.target;
            var el = t && t.closest ? t.closest("a, button, .kategori-kart, .urun-kart, .hero-ok, .hero-nokta, .kb-link, .btn") : null;
            halka.classList.toggle("buyuk", !!el);
        });
    }

    /* ---------- 3) Kaydırma: header + ilerleme ---------- */
    var header = $("header");
    var ilerleme = document.createElement("div");
    ilerleme.className = "ilerleme";
    document.body.appendChild(ilerleme);

    function kaydir() {
        var y = window.pageYOffset || document.documentElement.scrollTop || 0;
        if (header) header.classList.toggle("kucuk", y > 40);
        var yuk = document.documentElement.scrollHeight - window.innerHeight;
        var oran = yuk > 0 ? y / yuk : 0;
        ilerleme.style.transform = "scaleX(" + Math.min(1, Math.max(0, oran)) + ")";
    }
    window.addEventListener("scroll", kaydir, { passive: true });
    window.addEventListener("resize", kaydir);
    kaydir();

    /* ---------- 4) Hero sayaç (01 / 03) ---------- */
    function heroSayacKur() {
        var slaytKabi = $(".hero-slaytlar");
        var hero = $("#heroSlayt");
        if (!slaytKabi || !hero || $(".hero-sayi", hero)) return;
        var liste = $$(".hero-slayt", slaytKabi);
        if (!liste.length) return;

        var sayac = document.createElement("div");
        sayac.className = "hero-sayi";
        hero.appendChild(sayac);

        function yaz() {
            var i = 0;
            for (var k = 0; k < liste.length; k++) {
                if (liste[k].classList.contains("aktif")) { i = k; break; }
            }
            sayac.textContent = ("0" + (i + 1)).slice(-2) + " / " + ("0" + liste.length).slice(-2);
        }
        yaz();

        if (window.MutationObserver) {
            var gozlem = new MutationObserver(yaz);
            liste.forEach(function (s) { gozlem.observe(s, { attributes: true, attributeFilter: ["class"] }); });
        }
    }

    /* ---------- 5) Marquee (hero altında) ---------- */
    function marqueeKur() {
        if ($(".marquee")) return;
        var hero = $(".hero-slider");
        if (!hero) return;

        var adlar = $$("#menuKategoriler a").map(function (a) { return a.textContent.trim().toUpperCase(); }).filter(Boolean);
        if (!adlar.length) return;

        var metin = adlar.concat(["KORKMAZ BATMAN", "MUTFAK", "SOFRA"]).join("  \u2726  ") + "  \u2726  ";
        var m = document.createElement("div");
        m.className = "marquee";
        m.setAttribute("aria-hidden", "true");
        var ic = document.createElement("div");
        ic.className = "marquee-ic";
        for (var i = 0; i < 2; i++) {
            var s = document.createElement("span");
            s.textContent = metin;
            ic.appendChild(s);
        }
        m.appendChild(ic);
        hero.insertAdjacentElement("afterend", m);
    }

    /* ---------- 6) Reveal (kaydırdıkça belirme) ---------- */
    var gozlemVar = typeof IntersectionObserver !== "undefined";
    var revealGozlem = null;
    if (gozlemVar) {
        revealGozlem = new IntersectionObserver(function (girisler) {
            girisler.forEach(function (g) {
                if (g.isIntersecting) {
                    g.target.classList.add("gorunur");
                    revealGozlem.unobserve(g.target);
                }
            });
        }, { rootMargin: "0px 0px -8% 0px", threshold: 0.03 });
    }

    var revealSecim = ".bolum, .dinamik-bolum, .kategori-kart, .urun-kart, .kb-hero, .kb-sayfa, .kb-kart, .kb-form, .ceyiz, .yasal, footer, .iletisim > div";

    function revealTara() {
        $$(revealSecim).forEach(function (el) {
            if (el.hasAttribute("data-reveal")) return;
            if (el.closest(".hero-slider") || el.closest(".marquee")) return;
            el.setAttribute("data-reveal", "");

            if (el.classList.contains("kategori-kart") || el.classList.contains("urun-kart")) {
                var sinif = el.classList.contains("kategori-kart") ? ".kategori-kart" : ".urun-kart";
                var kardesler = $$(sinif, el.parentElement);
                var sira = kardesler.indexOf(el);
                if (sira >= 0) el.style.transitionDelay = ((sira % 6) * 70) + "ms";
            }

            if (!gozlemVar || azHareket) el.classList.add("gorunur");
            else revealGozlem.observe(el);
        });
    }

    /* ---------- 7) Manyetik butonlar ---------- */
    function manyetikTara() {
        if (!inceFare || azHareket) return;
        $$(".btn").forEach(function (b) {
            if (b.dataset.manyetik) return;
            b.dataset.manyetik = "1";
            b.addEventListener("mousemove", function (e) {
                var r = b.getBoundingClientRect();
                var x = (e.clientX - r.left - r.width / 2) * 0.16;
                var y = (e.clientY - r.top - r.height / 2) * 0.24;
                b.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
            });
            b.addEventListener("mouseleave", function () { b.style.transform = ""; });
        });
    }

    /* ---------- 8) Genel tarama + değişim takibi ---------- */
    function tara() {
        heroSayacKur();
        marqueeKur();
        revealTara();
        manyetikTara();
    }

    tara();
    window.addEventListener("load", tara);
    setTimeout(tara, 500);
    setTimeout(tara, 1500);

    if (window.MutationObserver) {
        var zaman = null;
        new MutationObserver(function () {
            if (zaman) return;
            zaman = setTimeout(function () { zaman = null; tara(); }, 120);
        }).observe(document.body, { childList: true, subtree: true });
    }
})();
