// طبقة البيانات: Firebase عند الربط، وإلا وضع المعاينة (متصفح واحد فقط)
const C = window.RACE_CONFIG;
export const live = !!(C.firebase && C.firebase.apiKey);
const V = "10.12.2";
const G = `https://www.gstatic.com/firebasejs/${V}/`;
let fb = null;

async function init() {
  if (!live) return null;
  if (fb) return fb;
  const [app, fs, au, ac] = await Promise.all([
    import(G + "firebase-app.js"), import(G + "firebase-firestore.js"), import(G + "firebase-auth.js"),
    C.recaptchaSiteKey ? import(G + "firebase-app-check.js") : null
  ]);
  const a = app.initializeApp(C.firebase);
  // App Check: يمنع أي سكربت أو بوت من الكتابة في قاعدة البيانات من خارج الموقع
  if (ac) ac.initializeAppCheck(a, { provider: new ac.ReCaptchaV3Provider(C.recaptchaSiteKey), isTokenAutoRefreshEnabled: true });
  fb = { fs, au, db: fs.getFirestore(a), auth: au.getAuth(a) };
  return fb;
}

export function normPhone(p) {
  let d = String(p || "").replace(/[٠-٩]/g, c => "٠١٢٣٤٥٦٧٨٩".indexOf(c)).replace(/\D/g, "");
  if (d.startsWith("00966")) d = d.slice(5);
  else if (d.startsWith("966")) d = d.slice(3);
  if (d.startsWith("0")) d = d.slice(1);
  return /^5\d{8}$/.test(d) ? "966" + d : null;
}
export const pad = n => String(n).padStart(3, "0");

// ---------- وضع المعاينة ----------
const KEY = "race_preview_regs_v1";
function demoAll() { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } }
function demoSave(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch {} }

export async function getCount() {
  if (!live) return demoAll().length;
  const { fs, db } = await init();
  const s = await fs.getDoc(fs.doc(db, "meta", "counter"));
  return s.exists() ? s.data().count : 0;
}

export async function register(r) {
  if (!live) {
    const all = demoAll();
    const dup = all.find(x => x.phone === r.phone);
    if (dup) throw Object.assign(new Error("dup"), { bib: dup.bib });
    if (all.length >= C.capacity) throw new Error("full");
    const bib = pad(all.length + 1);
    all.push({ ...r, bib, at: new Date().toISOString() });
    demoSave(all);
    return bib;
  }
  const { fs, db } = await init();
  return fs.runTransaction(db, async tx => {
    const cRef = fs.doc(db, "meta", "counter");
    const pRef = fs.doc(db, "phones", r.phone);
    const [c, p] = await Promise.all([tx.get(cRef), tx.get(pRef)]);
    if (p.exists()) throw Object.assign(new Error("dup"), { bib: p.data().bib });
    const n = (c.exists() ? c.data().count : 0) + 1;
    if (n > C.capacity) throw new Error("full");
    const bib = pad(n);
    tx.set(cRef, { count: n });
    tx.set(fs.doc(db, "registrations", bib), { ...r, bib, at: fs.serverTimestamp() });
    tx.set(pRef, { bib });
    return bib;
  });
}

export async function lookup(phone) {
  if (!live) { const x = demoAll().find(x => x.phone === phone); return x ? x.bib : null; }
  const { fs, db } = await init();
  const s = await fs.getDoc(fs.doc(db, "phones", phone));
  return s.exists() ? s.data().bib : null;
}

// ---------- الإدارة ----------
export async function onAdmin(cb) {
  if (!live) { cb({ email: "preview" }); return; }
  const { au, auth } = await init();
  au.getRedirectResult(auth).catch(() => {});
  au.onAuthStateChanged(auth, u => cb(u));
}
export async function signIn() {
  const { au, auth } = await init();
  const p = new au.GoogleAuthProvider();
  p.setCustomParameters({ prompt: "select_account" });
  try { return await au.signInWithPopup(auth, p); }
  catch (e) {
    // لو المتصفح منع النافذة المنبثقة نكمّل بإعادة التوجيه
    if (/popup-blocked|operation-not-supported|popup-closed-by-user|cancelled-popup/.test(e.code || "")) return au.signInWithRedirect(auth, p);
    throw e;
  }
}
export async function signOut() { if (!live) return; const { au, auth } = await init(); return au.signOut(auth); }

export async function watchRegs(cb, onErr) {
  if (!live) {
    const send = () => cb(demoAll());
    send(); addEventListener("storage", send); return;
  }
  const { fs, db } = await init();
  const q = fs.query(fs.collection(db, "registrations"), fs.orderBy("bib"));
  fs.onSnapshot(q, s => cb(s.docs.map(d => {
    const x = d.data(); const t = x.at && x.at.toDate ? x.at.toDate().toISOString() : x.at; return { ...x, at: t };
  })), onErr);
}

export const SIZES = [...C.sizesAdult, ...C.sizesKid];
export function demoSeed(n) {
  const first = ["محمد", "عبدالله", "فهد", "سارة", "نورة", "خالد", "ريم", "سلطان", "هند", "ماجد", "لمى", "عمر"];
  const last = ["الجهني", "الحربي", "الغامدي", "الزهراني", "العنزي", "الشهري", "القرشي", "المطيري"];
  const all = demoAll();
  for (let i = 0; i < n && all.length < C.capacity; i++) {
    const k = all.length;
    all.push({
      bib: pad(k + 1), first: first[k % first.length], last: last[(k * 7) % last.length], name: first[k % first.length] + " " + last[(k * 7) % last.length],
      gender: [3, 4, 6, 8, 10].includes(k % first.length) ? "f" : "m", dob: `${1975 + (k * 5) % 40}-0${1 + k % 9}-1${k % 9}`,
      city: C.cities[(k * 5) % 9] || "أملج",
      phone: "9665" + String(10000000 + ((k * 7919) % 89999999)).slice(0, 8), contact: ["whatsapp", "call"][k % 2], size: SIZES[(k * 3) % SIZES.length],
      emName: "ولي أمر " + first[(k + 3) % first.length], emPhone: "9665" + String(20000000 + ((k * 3571) % 79999999)).slice(0, 8),
      health: k % 7 === 0 ? "yes" : "no", healthNote: k % 7 === 0 ? "ربو خفيف" : "", group: k % 4 === 0 ? "yes" : "no", groupName: k % 4 === 0 ? "ينبع رنرز" : "",
      guardian: false, at: new Date(Date.now() - (n - i) * 3600e3).toISOString()
    });
  }
  demoSave(all);
}
export function demoClear() { demoSave([]); }
