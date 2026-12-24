/* =========================================================
   GÖLGE TİCARET — Firebase (eski) veri katmanı
   NOT: Firebase kota/askı sorunları nedeniyle SDK scriptleri kaldırıldı.
   Bu dosya yalnızca admin.html'de yüklenir; SDK olmadığı için FB = null olur
   ve panel GitHub + veri.json + yerel taslak modunda çalışır.
   İleride Firebase'e dönmek istenirse SDK scriptleri geri eklenmelidir.

   Veri akışı (eski):
     Firestore  site/veri  ->  { ayarlar, kategoriler, urunler, dinamikBolumler }
     Görseller  Storage    ->  urunler/*, kategoriler/*, bolumler/*
   ========================================================= */

const firebaseConfig = {
    apiKey: "AIzaSyDAtDMUiTaphgkt9L_XHeyZcBjbrC3QVlo",
    authDomain: "batman-korkmaz.firebaseapp.com",
    projectId: "batman-korkmaz",
    storageBucket: "batman-korkmaz.firebasestorage.app",
    messagingSenderId: "514563718207",
    appId: "1:514563718207:web:9c15f5384382368b0bcc8a"
};

const FB = (function () {
    if (typeof firebase === "undefined" || !firebase.initializeApp) {
        console.warn("[FB] Firebase SDK yüklenemedi (CDN'e ulaşılamadı). Site veri.json'a düşecek.");
        return null;
    }

    try {
        if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
    } catch (e) {
        console.warn("[FB] initializeApp hatası:", e);
        return null;
    }

    let db = null, auth = null, storage = null;
    try { db = firebase.firestore(); } catch (e) { console.warn("[FB] Firestore yok:", e); }
    try { auth = firebase.auth(); } catch (e) { console.warn("[FB] Auth yok:", e); }
    try { storage = firebase.storage(); } catch (e) { console.warn("[FB] Storage yok:", e); }

    const BELGE = db ? db.collection("site").doc("veri") : null;

    return {
        db, auth, storage,
        hazir: !!db,            // halka açık sayfalar için yeterli
        authHazir: !!auth,      // admin girişi için gerekli
        belgeYolu: "site/veri",

        /* --- Veri --- */
        async veriYukle() {
            if (!BELGE) return null;
            const anlik = await BELGE.get();
            return anlik.exists ? anlik.data() : null;
        },

        async veriKaydet(veri) {
            if (!BELGE) throw new Error("Firestore hazır değil");
            const kayit = Object.assign({}, veri);
            kayit.guncelleme = firebase.firestore.FieldValue.serverTimestamp();
            await BELGE.set(kayit);
        },

        /* --- Görseller --- */
        async resimYukle(blob, yol) {
            if (!storage) throw new Error("Storage hazır değil");
            const anlik = await storage.ref().child(yol).put(blob);
            return await anlik.ref.getDownloadURL();
        },

        async resimSil(url) {
            if (!storage || !url || String(url).indexOf("http") !== 0) return;
            try { await storage.refFromURL(url).delete(); } catch (e) { /* dosya yoksa yoksay */ }
        },

        /* --- Oturum --- */
        girisYap(email, sifre) {
            if (!auth) return Promise.reject(new Error("Auth hazır değil"));
            return auth.signInWithEmailAndPassword(email, sifre);
        },
        cikisYap() {
            if (!auth) return Promise.resolve();
            return auth.signOut();
        },
        durumDinle(cb) {
            if (!auth) { cb(null); return function () { }; }
            return auth.onAuthStateChanged(function (kullanici) { cb(kullanici || null); });
        }
    };
})();
