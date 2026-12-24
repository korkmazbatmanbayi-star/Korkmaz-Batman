/* =========================================================
   GÖLGE TİCARET — Supabase bağlantısı (veri + giriş + görsel)
   Proje: vaasarxllbrvprfvcpno (eu-west-1)
   Publishable key herkese açıktır; güvenliği RLS kuralları sağlar.
   ========================================================= */
const SUPABASE_URL = "https://vaasarxllbrvprfvcpno.supabase.co";
const SUPABASE_KEY = "sb_publishable_F8HeaYNz5itqBANFGIGZjw_LpNrtYJN";

const SB = (function () {
    "use strict";

    const OTURUM_ANAHTARI = "golgeSbOturum";

    function oku() {
        try { return JSON.parse(localStorage.getItem(OTURUM_ANAHTARI)); } catch { return null; }
    }
    function yaz(o) {
        try { localStorage.setItem(OTURUM_ANAHTARI, JSON.stringify(o)); return true; } catch { return false; }
    }
    function sil() {
        try { localStorage.removeItem(OTURUM_ANAHTARI); } catch { }
    }

    function basliklar(ek, token) {
        const h = {
            "apikey": SUPABASE_KEY,
            "Authorization": "Bearer " + (token || SUPABASE_KEY),
            "Accept": "application/json"
        };
        return Object.assign(h, ek || {});
    }

    async function istek(yol, secenek) {
        const cevap = await fetch(SUPABASE_URL + yol, secenek || {});
        const metin = await cevap.text();
        let json = null;
        try { json = metin ? JSON.parse(metin) : null; } catch { }
        if (!cevap.ok) {
            const hata = new Error((json && (json.msg || json.message || json.error_description)) || ("Supabase " + cevap.status));
            hata.status = cevap.status;
            hata.veri = json;
            throw hata;
        }
        return json;
    }

    async function veriGetir() {
        const j = await istek("/rest/v1/site?id=eq.1&select=veri", { headers: basliklar(), cache: "no-store" });
        if (!Array.isArray(j) || !j[0] || !j[0].veri) return null;
        return j[0].veri;
    }

    async function girisYap(email, sifre) {
        const j = await istek("/auth/v1/token?grant_type=password", {
            method: "POST",
            headers: basliklar({ "Content-Type": "application/json" }),
            body: JSON.stringify({ email: email, password: sifre })
        });
        const o = {
            access_token: j.access_token,
            refresh_token: j.refresh_token,
            expires_at: Date.now() + (Number(j.expires_in) || 3600) * 1000,
            email: (j.user && j.user.email) || email
        };
        yaz(o);
        return o;
    }

    async function oturum() {
        let o = oku();
        if (!o || !o.access_token) return null;
        if (!o.expires_at || Date.now() > o.expires_at - 30000) {
            if (!o.refresh_token) { sil(); return null; }
            try {
                const j = await istek("/auth/v1/token?grant_type=refresh_token", {
                    method: "POST",
                    headers: basliklar({ "Content-Type": "application/json" }),
                    body: JSON.stringify({ refresh_token: o.refresh_token })
                });
                o = {
                    access_token: j.access_token,
                    refresh_token: j.refresh_token || o.refresh_token,
                    expires_at: Date.now() + (Number(j.expires_in) || 3600) * 1000,
                    email: (j.user && j.user.email) || o.email
                };
                yaz(o);
            } catch (e) {
                sil();
                return null;
            }
        }
        return o;
    }

    async function cikisYap() {
        const o = oku();
        if (o && o.access_token) {
            try {
                await istek("/auth/v1/logout", { method: "POST", headers: basliklar(null, o.access_token) });
            } catch { }
        }
        sil();
    }

    async function veriKaydet(veri) {
        const o = await oturum();
        if (!o) throw new Error("Oturum yok — lütfen tekrar giriş yapın.");
        return await istek("/rest/v1/site?on_conflict=id", {
            method: "POST",
            headers: basliklar({
                "Content-Type": "application/json",
                "Prefer": "resolution=merge-duplicates,return=minimal"
            }, o.access_token),
            body: JSON.stringify({ id: 1, veri: veri, guncelleme: new Date().toISOString() })
        });
    }

    async function gorselYukle(blob, yol, tip) {
        const o = await oturum();
        if (!o) throw new Error("Oturum yok");
        const cevap = await fetch(SUPABASE_URL + "/storage/v1/object/gorseller/" + yol, {
            method: "POST",
            headers: basliklar({
                "Content-Type": tip || "image/jpeg",
                "x-upsert": "true"
            }, o.access_token),
            body: blob
        });
        if (!cevap.ok) {
            const t = await cevap.text().catch(function () { return ""; });
            throw new Error("Storage " + cevap.status + (t ? " — " + t.slice(0, 140) : ""));
        }
        return SUPABASE_URL + "/storage/v1/object/public/gorseller/" + yol;
    }

    async function gorselSil(url) {
        const o = await oturum();
        if (!o || !url) return;
        const isaret = "/object/public/gorseller/";
        const i = String(url).indexOf(isaret);
        if (i < 0) return;
        const yol = String(url).slice(i + isaret.length).split("?")[0];
        if (!yol) return;
        try {
            await fetch(SUPABASE_URL + "/storage/v1/object/gorseller/" + yol, {
                method: "DELETE",
                headers: basliklar(null, o.access_token)
            });
        } catch { }
    }

    return {
        url: SUPABASE_URL,
        anahtar: SUPABASE_KEY,
        veriGetir: veriGetir,
        girisYap: girisYap,
        oturum: oturum,
        oturumOku: oku,
        cikisYap: cikisYap,
        veriKaydet: veriKaydet,
        gorselYukle: gorselYukle,
        gorselSil: gorselSil
    };
})();
