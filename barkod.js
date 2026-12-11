/* =========================================================
   EAN-13 barkod yardımcıları
   Mağaza içi kullanım için ayrılmış aralık: 20-29 ile başlayan kodlar
   ========================================================= */

/* 12 haneli gövdeden 13. kontrol rakamını üretir */
function ean13KontrolRakami(ilk12) {
    const s = String(ilk12).replace(/\D/g, "");
    if (s.length !== 12) return null;
    let toplam = 0;
    for (let i = 0; i < 12; i++) {
        toplam += Number(s[i]) * (i % 2 === 0 ? 1 : 3);
    }
    return String((10 - (toplam % 10)) % 10);
}

/* 13 haneli kodun kontrol rakamı doğru mu */
function ean13GecerliMi(kod) {
    const s = String(kod || "").replace(/\D/g, "");
    if (s.length !== 13) return false;
    return ean13KontrolRakami(s.slice(0, 12)) === s.charAt(12);
}

/* Kullanılmayan yeni bir EAN-13 üretir */
function ean13Uret(mevcutlar) {
    const kullanilan = new Set((mevcutlar || []).map(k => String(k || "").trim()));
    for (let deneme = 0; deneme < 500; deneme++) {
        let govde = "20";
        for (let i = 0; i < 10; i++) govde += Math.floor(Math.random() * 10);
        const kod = govde + ean13KontrolRakami(govde);
        if (!kullanilan.has(kod)) return kod;
    }
    // Çakışma sürerse zaman damgasından üret
    const govde = ("20" + String(Date.now()).slice(-10)).slice(0, 12);
    return govde + ean13KontrolRakami(govde);
}

/* Barkodu okunabilir biçimde gruplar: 2 012345 678901 */
function ean13Bicimle(kod) {
    const s = String(kod || "").replace(/\D/g, "");
    if (s.length !== 13) return s;
    return s[0] + " " + s.slice(1, 7) + " " + s.slice(7);
}
