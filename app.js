/* ===== टुकड़ा 1 ===== */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth, RecaptchaVerifier, signInWithPhoneNumber, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, addDoc as _addDoc, updateDoc, deleteDoc, doc, onSnapshot as _onSnapshot, setDoc, getDocs as _getDocs, getDoc, query, where } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

/* ===== सुधार 76: Chrome के सादे डिब्बे (alert / confirm / prompt) की जगह ऐप का सुंदर डिब्बा — सबके लिए ===== */
(() => {
  const st = document.createElement("style");
  st.textContent = `
.rl-dov{position:fixed;inset:0;z-index:100000;background:#0006;backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px);display:flex;align-items:center;justify-content:center;padding:20px;animation:rlfi .15s}
@keyframes rlfi{from{opacity:0}}
@keyframes rlpop{from{transform:scale(.9);opacity:0}}
.rl-dlg{width:100%;max-width:320px;background:linear-gradient(180deg,var(--card,#fff) 70%,color-mix(in srgb,var(--acc,#f57c00) 8%,var(--card,#fff)));color:var(--tx,#1f2937);border-radius:26px;padding:22px 20px 18px;text-align:center;box-shadow:0 20px 40px #0004;animation:rlpop .18s}
.rl-dlg .ic{width:72px;height:72px;border-radius:50%;margin:-58px auto 10px;display:flex;align-items:center;justify-content:center;border:5px solid var(--card,#fff);box-shadow:0 8px 18px #0003}
.rl-dlg .ic svg{width:36px;height:36px}
.rl-dlg h3{margin:4px 0 6px;font-size:1.2em;font-weight:900;white-space:pre-line}
.rl-dlg p{margin:0 0 16px;opacity:.75;font-size:.95em;line-height:1.5;white-space:pre-line}
.rl-dlg input{width:100%;box-sizing:border-box;border:2px solid color-mix(in srgb,var(--acc,#f57c00) 35%,#ddd);border-radius:14px;padding:12px;font:inherit;font-size:1.05em;margin:0 0 16px;background:color-mix(in srgb,var(--acc,#f57c00) 4%,var(--card,#fff));color:inherit;text-align:center}
.rl-dlg .bt{display:flex;gap:10px}
.rl-dlg .bt button{flex:1;border:0;border-radius:14px;padding:13px;font:inherit;font-weight:800;font-size:1em;margin:0;width:auto}
.rl-dlg .g{background:linear-gradient(135deg,var(--acc,#f57c00),var(--acc2,#bf360c));color:#fff;box-shadow:0 6px 14px color-mix(in srgb,var(--acc,#f57c00) 40%,transparent)}
.rl-dlg .w{background:#8882;color:inherit}
.rl-dlg .r{background:linear-gradient(135deg,#ef4444,#b91c1c);color:#fff;box-shadow:0 6px 14px #ef444455}
`;
  document.head.append(st);
  const S_ = (p) => '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' + p + "</svg>";
  const ICON = {
    bad: ["#f87171,#dc2626", S_('<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 17v.5"/>')],
    lock: ["#f87171,#dc2626", S_('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>')],
    ok: ["#4ade80,#16a34a", S_('<path d="M5 12.5l4.5 4.5L19 7"/>')],
    del: ["#fb923c,#ea580c", S_('<path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12"/><path d="M9 7V4h6v3"/>')],
    ask: ["#60a5fa,#2563eb", S_('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 17v.5"/>')],
    edit: ["#a78bfa,#7c3aed", S_('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>')],
    info: ["var(--acc,#f57c00),var(--acc2,#bf360c)", S_('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v.5"/>')],
  };
  const pick = (m, kind) => {
    if (kind === "prompt") return /PIN/i.test(m) ? "lock" : "edit";
    if (kind === "confirm") return /हटा|delete|remove|मिटा|साफ़|logout|लॉगआउट/i.test(m) ? "del" : "ask";
    if (/✔|✅|✔️|हो गया|सेव|जुड़|बन गया|saved|done|success/i.test(m)) return "ok";
    if (/PIN/i.test(m)) return "lock";
    if (/❌|ग़लत|गलत|नहीं|error|wrong|fail|invalid/i.test(m)) return "bad";
    return "info";
  };
  const clean = (m) => String(m == null ? "" : m).replace(/^[\s✔️✅❌⚠️🗑️]+/u, "");
  const T = (h, e) => (typeof S !== "undefined" && S.lang === "en" ? e : h);
  const show = (kind, msg, def, done) => {
    const m = clean(msg), ic = ICON[pick(String(msg), kind)];
    const ov = document.createElement("div"); ov.className = "rl-dov";
    const d = document.createElement("div"); d.className = "rl-dlg";
    const lines = m.split(/\n+/), h = lines.shift(), rest = lines.join("\n");
    d.innerHTML = '<div class="ic" style="background:linear-gradient(135deg,' + ic[0] + ')">' + ic[1] + "</div>";
    const h3 = document.createElement("h3"); h3.textContent = h; d.append(h3);
    if (rest) { const p = document.createElement("p"); p.textContent = rest; d.append(p); } else h3.style.marginBottom = "16px";
    let inp; if (kind === "prompt") { inp = document.createElement("input"); inp.value = def == null ? "" : def; if (/PIN/i.test(m)) { inp.inputMode = "numeric"; inp.type = "password"; } d.append(inp); }
    const bt = document.createElement("div"); bt.className = "bt";
    const close = (v) => { ov.remove(); done && done(v); };
    if (kind !== "alert") { const c = document.createElement("button"); c.className = "w"; c.textContent = T("रद्द", "Cancel"); c.onclick = () => close(kind === "prompt" ? null : false); bt.append(c); }
    const ok = document.createElement("button");
    const isDel = kind === "confirm" && pick(String(msg), "confirm") === "del";
    ok.className = isDel ? "r" : "g";
    ok.textContent = kind === "alert" ? T("ठीक है", "OK") : isDel ? T("हाँ, हटाएँ", "Yes, delete") : kind === "prompt" ? "✔ " + T("ठीक है", "OK") : T("हाँ", "Yes");
    ok.onclick = () => close(kind === "prompt" ? inp.value : true);
    bt.append(ok); d.append(bt); ov.append(d); document.body.append(ov);
    if (inp) { setTimeout(() => inp.focus(), 50); inp.onkeydown = (e) => { if (e.key === "Enter") ok.click(); }; } else ok.focus();
  };
  /* आख़िरी बार किस चीज़ पर दबाया/बदला — ताकि "हाँ" के बाद वही काम दोबारा चल सके */
  let last = null, chain = [], replaying = false;
  ["click", "change"].forEach((ty) => document.addEventListener(ty, (e) => { if (e.isTrusted && !(e.target.closest && e.target.closest(".rl-dov"))) { last = { ty, t: e.target, v: e.target.value }; chain = []; } }, true));
  const replay = (L) => {
    if (!L || !L.t || !L.t.isConnected) return false;
    last = L; replaying = true;
    try { if (L.ty === "change") { if (L.v !== undefined) L.t.value = L.v; L.t.dispatchEvent(new Event("change", { bubbles: true })); } else L.t.click(); } finally { replaying = false; }
    return true;
  };
  const hit = (k, m) => chain.find((c) => c.k === k && c.m === m);
  const nC = window.confirm.bind(window), nP = window.prompt.bind(window);
  let inEvt = false;
  ["click", "change"].forEach((ty) => document.addEventListener(ty, (e) => { if (e.isTrusted) { inEvt = true; setTimeout(() => (inEvt = false), 0); } }, true));
  const KEY = "rlPendAlert";
  const alertBox = (m) => { try { sessionStorage.setItem(KEY, String(m)); } catch (e) {} show("alert", m, null, () => { try { sessionStorage.removeItem(KEY); } catch (e) {} }); };
  window.alert = alertBox;
  /* पेज दोबारा खुलने से पहले जो संदेश आया था, वो खोने न पाए */
  try { const pm = sessionStorage.getItem(KEY); if (pm) setTimeout(() => alertBox(pm), 900); } catch (e) {}
  window.confirm = (m) => {
    if (hit("confirm", String(m))) return true;
    if (!inEvt && !replaying) return nC(m);
    const L = last; show("confirm", m, null, (v) => { if (v) { chain.push({ k: "confirm", m: String(m) }); replay(L); } });
    return false;
  };
  window.prompt = (m, def) => {
    const h = hit("prompt", String(m)); if (h) return h.v;
    if (!inEvt && !replaying) return nP(m, def);
    const L = last; show("prompt", m, def, (v) => { if (v !== null) { chain.push({ k: "prompt", m: String(m), v }); replay(L); } });
    return null;
  };
})();


const fbApp = initializeApp({
  apiKey: "AIzaSyCKehFeTicictV33BDMrdAy_f_o020ol38",
  authDomain: "ratelist-3daf3.firebaseapp.com",
  projectId: "ratelist-3daf3",
  storageBucket: "ratelist-3daf3.firebasestorage.app",
  messagingSenderId: "968621759586",
  appId: "1:968621759586:web:2a091da0c431f99afb453b"
});
const auth = getAuth(fbApp);
const db = initializeFirestore(fbApp, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });

/* ===== ताला: हर कोई सिर्फ़ अपने (या अपने मालिक के) सामान को पढ़े, हर नई चीज़ पर मालिक का नाम ===== */
let OWNER = null, ROLE = "owner", _ownRes;
const ownerReady = new Promise((r) => { _ownRes = r; });
const isCol = (r) => !!r && r.type === "collection";
const addDoc = (r, d) => _addDoc(r, Object.assign({}, d, { uid: (auth.currentUser && auth.currentUser.uid) || OWNER }));
const getDocs = async (r) => {
  if (!isCol(r)) return _getDocs(r);
  await ownerReady;
  return _getDocs(query(r, where("uid", "==", OWNER)));
};
const onSnapshot = (r, ...a) => {
  if (!isCol(r)) return _onSnapshot(r, ...a);
  let un = null, dead = false;
  ownerReady.then(() => { if (!dead) un = _onSnapshot(query(r, where("uid", "==", OWNER)), ...a); });
  return () => { dead = true; if (un) un(); };
};
onAuthStateChanged(auth, async (u) => {
  if (!u) return;
  const key = "rlOwner_" + u.uid;
  const cached = localStorage.getItem(key);
  const setO = (o) => {
    OWNER = o; ROLE = o === u.uid ? "owner" : "worker";
    document.documentElement.classList.toggle("wk", ROLE === "worker");
    _ownRes();
  };
  if (cached) setO(cached);
  let o = u.uid;
  try {
    const m = await getDoc(doc(db, "members", u.uid));
    if (m.exists() && m.data().owner) o = m.data().owner;
  } catch (e) { if (cached) return; }
  localStorage.setItem(key, o);
  if (!cached) setO(o); else if (cached !== o) location.reload();
});
/* ===== सुधार 39 के छोटे औज़ार: साइज़ एक जैसा लिखना, रोमन हिंदी अंक ===== */
const __sz = (s) => String(s || "").toLowerCase().replace(/\s+/g, "")
  .replace(/(grams|gram|gms|gm|ग्राम)$/, "g").replace(/(kgs|kilo|किलो)$/, "kg").replace(/(litre|liter|ltr|लीटर)$/, "l").replace(/(मिली)$/, "ml")
  .replace(/(pieces|piece|peace|pcs|pc|पीस|नग)$/, "pcs");
const __RN = { ek: "एक", do: "दो", teen: "तीन", tin: "तीन", char: "चार", chaar: "चार", panch: "पांच", paanch: "पांच", pach: "पांच", chhe: "छह", che: "छह", chha: "छह", chhah: "छह",
  saat: "सात", sat: "सात", aath: "आठ", ath: "आठ", nau: "नौ", das: "दस", gyarah: "ग्यारह", barah: "बारह", terah: "तेरह", chaudah: "चौदह", pandrah: "पंद्रह", solah: "सोलह",
  satrah: "सत्रह", atharah: "अठारह", unnis: "उन्नीस", bees: "बीस", bis: "बीस", pachis: "पच्चीस", pachchis: "पच्चीस", tees: "तीस", tis: "तीस", chalis: "चालीस", chaalis: "चालीस",
  pachas: "पचास", pachaas: "पचास", saath: "साठ", sath: "साठ", sattar: "सत्तर", assi: "अस्सी", nabbe: "नब्बे", dedh: "डेढ़", dhai: "ढाई", dhaai: "ढाई", sade: "साढ़े", saade: "साढ़े", sadhe: "साढ़े" };
const __BIG = /^(sau|so|sao|saw|सौ|सो)$|^(hazar|hazaar|hajar|hajaar|hazzar|हज़ार|हजार|हज़ार)$/i;
const __romHi = (s) => {
  const t = String(s || "").replace(/ज़/g, "ज़").replace(/हज़ार/g, "हजार").split(/\s+/);
  const big = (w) => __BIG.test(w || "");
  const out = t.map((w, i) => {
    const lw = w.toLowerCase();
    const prev = (t[i - 1] || "").toLowerCase();
    if (big(w) && (/^[\d.]+$/.test(prev) || __RN[prev] || /[\u0900-\u097F]/.test(prev) && !big(prev))) return /^(sau|so|sao|saw|सौ|सो)$/i.test(w) ? "सौ" : "हजार";
    if (big(w)) return w;
    if (__RN[lw] && (big(t[i + 1]) || big(t[i - 1]) || (big(t[i - 2]) && __RN[(t[i - 1] || "").toLowerCase()]))) return __RN[lw];
    return w;
  });
  return out.join(" ");
};
const __EN = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, hundred: 100 };

const $ = (id) => document.getElementById(id);
const S = Object.assign({ theme: "orange", dark: false, cur: "₹", font: 16, bold: false, showPct: true, dual: false, sort: "az", shop: "मेरी दुकान", pin: "" }, JSON.parse(localStorage.getItem("rlS") || "{}"));
const saveS = () => localStorage.setItem("rlS", JSON.stringify(S));
const THEMES = { orange: ["#f57c00", "#bf360c"], green: ["#2e7d32", "#1b5e20"], blue: ["#1565c0", "#0d47a1"], purple: ["#6a1b9a", "#4a148c"], red: ["#d32f2f", "#8e0000"] };
const UNITS = ["किलो", "ग्राम", "लीटर", "पीस", "पैकेट", "दर्जन", "डिब्बा", "बोरी"];


/* ===== टुकड़ा 2 ===== */
const css = document.createElement("style");
css.textContent = `
:root{--acc:#f57c00;--acc2:#bf360c;--bg:#f3f4f8;--card:#fff;--tx:#1d1d1f;--mut:#777;--fs:16px}
.dark{--bg:#121417;--card:#1e2126;--tx:#f1f1f1;--mut:#9a9a9a}
*{box-sizing:border-box;font-family:system-ui,sans-serif}
body{margin:0;background:var(--bg);color:var(--tx);font-size:var(--fs);padding-bottom:85px}
body.bold{font-weight:600}
header{background:linear-gradient(135deg,var(--acc),var(--acc2));color:#fff;padding:14px 16px 18px;border-radius:0 0 22px 22px;box-shadow:0 6px 18px #0003}
header h1{margin:0 0 8px;font-size:1.4em}
select,input,textarea{font-size:1em;padding:11px 12px;border-radius:12px;border:1px solid #9995;background:var(--card);color:var(--tx);width:100%}
header select{width:auto;background:#fff3;color:#fff;border:0}
header select option{color:#000}
.page{display:none;padding:12px}
.page.on{display:block}
.row{display:flex;gap:8px;align-items:center}
.ibtn{flex:none;width:46px;height:46px;border-radius:12px;border:0;background:var(--card);font-size:20px;box-shadow:0 1px 4px #0002}
.pills{display:flex;gap:8px;overflow-x:auto;padding:10px 0}
.pill{flex:none;padding:7px 14px;border-radius:20px;border:1.5px solid #9996;background:var(--card);color:var(--tx);font-weight:600}
.pill.on{background:var(--acc);color:#fff;border-color:var(--acc);transform:scale(1.06);box-shadow:0 3px 10px #0003}
.card{background:var(--card);border-radius:18px;padding:14px 16px;margin:10px 0;box-shadow:0 2px 10px #0001;display:flex;justify-content:space-between;gap:10px;animation:up .3s}
@keyframes up{from{opacity:0;transform:translateY(8px)}}
.nm{font-size:1.15em;font-weight:700}
.tag{display:inline-block;color:#fff;padding:2px 10px;border-radius:12px;font-size:.8em;margin:4px 4px 0 0}
.size{background:#8883;color:var(--tx)}
.mut{color:var(--mut);font-size:.85em}
.sell{color:var(--acc);font-size:1.35em;font-weight:800;text-align:right;white-space:nowrap}
.pro{color:#2e7d32;font-weight:600}
.loss{color:#d32f2f;font-weight:600}
.cheap{background:linear-gradient(90deg,#ffb300,#ff6f00);color:#fff;border-radius:12px;padding:2px 8px;font-size:.75em;animation:glow 1.2s infinite alternate}
@keyframes glow{to{box-shadow:0 0 12px #ffb300}}
.btn{width:100%;padding:13px;border:0;border-radius:14px;background:var(--acc);color:#fff;font-size:1.05em;font-weight:700;margin-top:10px}
.btn2{background:var(--card);color:var(--tx);border:1.5px solid #9996}
label{display:block;margin:12px 0 5px;font-weight:600;color:var(--acc)}
.box{background:var(--card);border-radius:18px;padding:14px;margin:12px 0;box-shadow:0 2px 10px #0001}
nav{position:fixed;bottom:0;left:0;right:0;display:flex;background:var(--card);box-shadow:0 -2px 12px #0002;border-radius:20px 20px 0 0;z-index:50}
nav button{flex:1;border:0;background:none;padding:14px 0;font-size:1em;color:var(--mut);font-weight:600}
nav button.on{color:var(--acc)}
.ov{position:fixed;inset:0;background:#0008;display:none;align-items:center;justify-content:center;z-index:99}
.ov.on{display:flex}
.mbox{background:var(--card);color:var(--tx);border-radius:20px;padding:18px;width:90%;max-width:480px;max-height:85vh;overflow:auto}
.sheet{align-items:flex-end}
.sheet .mbox{border-radius:22px 22px 0 0;width:100%;max-width:none}
.tarazu{font-size:64px;display:inline-block;animation:sw 1s ease-in-out infinite alternate}
@keyframes sw{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}
`;
document.head.appendChild(css);
/* ===== टुकड़ा 3 ===== */
function fld(id, t, type) {
  return `<label>${t}</label><div class="row"><input id="${id}" type="${type}" ${type === "number" ? 'inputmode="decimal"' : ""}><button class="ibtn mic" data-for="${id}">🎤</button></div>`;
}
document.body.innerHTML = `
<div id="loader" class="ov on"><div style="text-align:center;color:#fff"><div class="tarazu">⚖️</div><div>लोड हो रहा है...</div></div></div>
<div id="login" class="page" style="max-width:420px;margin:auto">
 <div class="box" style="text-align:center;margin-top:40px"><div class="tarazu">⚖️</div><h2>Rate List</h2>
 <div class="row"><select id="cc" style="width:125px">
  <option value="+91" selected>🇮🇳 +91</option><option value="+977">🇳🇵 +977</option><option value="+880">🇧🇩 +880</option>
  <option value="+971">🇦🇪 +971</option><option value="+966">🇸🇦 +966</option><option value="+1">🇺🇸 +1</option><option value="+44">🇬🇧 +44</option>
 </select><input id="phone" type="tel" placeholder="सिर्फ़ अपना मोबाइल नंबर"></div>
 <button class="btn" id="sendOtp">OTP भेजें</button>
 <input id="otp" type="number" placeholder="OTP डालें" style="margin-top:10px;display:none">
 <button class="btn" id="verOtp" style="display:none">लॉगिन करें</button>
 <div id="recap"></div></div></div>
<div id="app" style="display:none">
 <header><h1>📋 Rate List</h1><div class="row"><select id="shopSel"></select><span id="net" style="margin-left:auto">🟢 ऑनलाइन</span></div></header>
 <div id="pList" class="page on">
  <div class="pills" id="catBar"></div>
  <div class="row"><input id="q" placeholder="🔍 सामान या होलसेलर खोजें"><button class="ibtn" id="qMic">🎤</button><button class="ibtn" id="qScan">📷</button></div>
  <div class="pills" id="venBar"></div>
  <div class="row"><select id="sortSel"><option value="az">🔤 A से Z</option><option value="new">🆕 नया पहले</option><option value="old">📜 पुराना पहले</option></select><button class="ibtn" id="waBtn">📲</button><button class="ibtn" id="pdfBtn">📄</button></div>
  <div id="list"></div>
 </div>
 <div id="pAdd" class="page">
  <button class="btn btn2" id="backAdd" style="width:auto;margin:0;padding:10px 18px">← वापस</button>
  <div class="box"><h3 id="addTitle" style="margin:0">नया सामान जोड़ें</h3>
  ${fld("fName", "सामान का नाम", "text")}
  ${fld("fVen", "होलसेलर का नाम", "text")}
  ${fld("fSize", "मात्रा / साइज़ (जैसे 1 किलो पैकेट, 6 पीस)", "text")}
  <label>यूनिट</label><select id="fUnit">${UNITS.map((u) => `<option>${u}</option>`).join("")}</select>
  ${fld("fBuy", "ख़रीद भाव", "number")}
  ${fld("fSell", "बेच भाव", "number")}
  <button class="btn" id="saveItem">✔️ सेव करें</button></div>
 </div>
 <div id="pSet" class="page"></div>
 <nav><button data-p="pList" class="on">📋 लिस्ट</button><button data-p="pAdd">➕ जोड़ें</button><button data-p="pSet">⚙️ सेटिंग</button></nav>
</div>
<div id="lock" class="ov"><div class="mbox" style="text-align:center"><h2>🔒 PIN डालें</h2><input id="pinIn" type="password" inputmode="numeric"><button class="btn" id="pinOk">खोलें</button></div></div>
<div id="sheet" class="ov sheet"><div class="mbox" id="sheetBox"></div></div>
<div id="modal" class="ov"><div class="mbox" id="modalBox"></div></div>`;



/* ===== टुकड़ा 4 ===== */
function applyS() {
  const t = THEMES[S.theme] || THEMES.orange;
  document.documentElement.style.setProperty("--acc", t[0]);
  document.documentElement.style.setProperty("--acc2", t[1]);
  document.documentElement.style.setProperty("--fs", S.font + "px");
  document.body.classList.toggle("dark", S.dark);
  document.body.classList.toggle("bold", S.bold);
}
applyS();

function closeAll() {
  let any = false;
  document.querySelectorAll("#sheet,#modal").forEach((o) => {
    if (o.classList.contains("on")) any = true;
    o.classList.remove("on");
  });
  return any;
}
function go(p) {
  document.querySelectorAll(".page").forEach((x) => x.classList.toggle("on", x.id === p));
  document.querySelectorAll("nav button").forEach((b) => b.classList.toggle("on", b.dataset.p === p));
  window.scrollTo(0, 0);
}
history.pushState({ rl: 1 }, "");
window.addEventListener("popstate", () => {
  if (!closeAll()) go("pList");
  history.pushState({ rl: 1 }, "");
});
document.querySelectorAll("nav button").forEach((b) => (b.onclick = () => go(b.dataset.p)));
document.querySelectorAll(".ov").forEach((o) =>
  o.addEventListener("click", (e) => {
    if (e.target === o && o.id !== "lock" && o.id !== "loader") o.classList.remove("on");
  })
);


/* ===== टुकड़ा 5 ===== */
let ITEMS = [], VEN = {}, curVen = "", started = false, confRes = null;
const PAL = ["#e53935", "#8e24aa", "#1e88e5", "#00897b", "#f4511e", "#6d4c41", "#3949ab", "#7cb342", "#d81b60", "#fb8c00"];
function vColor(v) {
  if (VEN[v]) return VEN[v];
  let h = 0;
  for (const c of v || "") h = (h * 31 + c.charCodeAt(0)) % 997;
  return PAL[h % PAL.length];
}
onAuthStateChanged(auth, (u) => {
  $("loader").classList.remove("on");
  if (!u) { $("app").style.display = "none"; $("login").classList.add("on"); return; }
  $("login").classList.remove("on");
  $("app").style.display = "block";
  if (S.pin) $("lock").classList.add("on");
  startData();
});
$("sendOtp").onclick = async () => {
  const n = $("phone").value.replace(/\D/g, "").replace(/^0+/, "");
  if (n.length < 6) return alert("सही नंबर डालें");
  try {
    window.rv = window.rv || new RecaptchaVerifier(auth, "recap", { size: "invisible" });
    confRes = await signInWithPhoneNumber(auth, $("cc").value + n, window.rv);
    $("otp").style.display = "block";
    $("verOtp").style.display = "block";
    alert("OTP भेज दिया");
  } catch (e) { alert("Error: " + e.message); }
};
$("verOtp").onclick = async () => {
  try { await confRes.confirm($("otp").value.trim()); } catch (e) { alert("OTP गलत है"); }
};
$("pinOk").onclick = () => {
  if ($("pinIn").value === S.pin) { $("lock").classList.remove("on"); $("pinIn").value = ""; }
  else alert("PIN गलत है");
};
function net() { $("net").textContent = navigator.onLine ? "🟢 ऑनलाइन" : "🔴 ऑफ़लाइन"; }
window.addEventListener("online", net);
window.addEventListener("offline", net);
net();


/* ===== टुकड़ा 6 ===== */
function startData() {
  if (started) return;
  started = true;
  onSnapshot(collection(db, "shops"), (s) => {
    const names = ["मेरी दुकान", ...s.docs.map((d) => d.data().name).filter((n) => n && n !== "मेरी दुकान")];
    $("shopSel").innerHTML = names.map((n) => `<option ${n === S.shop ? "selected" : ""}>${n}</option>`).join("") + `<option value="__new">➕ नई दुकान</option>`;
  });
  onSnapshot(collection(db, "vendors"), (s) => {
    VEN = {};
    s.docs.forEach((d) => { if (d.data().clr) VEN[d.id] = d.data().clr; });
    render();
  });
  onSnapshot(collection(db, "items"), (s) => {
    ITEMS = s.docs.map((d) => ({ id: d.id, ...d.data() }));
    render();
    if (window.onItems) window.onItems(s);
  });
}
$("shopSel").onchange = async () => {
  if ($("shopSel").value === "__new") {
    const n = prompt("नई दुकान का नाम");
    if (n && n.trim()) { S.shop = n.trim(); saveS(); await addDoc(collection(db, "shops"), { name: n.trim() }); }
    else $("shopSel").value = S.shop;
  } else { S.shop = $("shopSel").value; saveS(); }
  curVen = "";
  render();
};
const nm = (x) => x.Item || "";
const unitOf = (x) => x.unit || "किलो";
const mine = (x) => (x.shop || "मेरी दुकान") === S.shop;
const money = (n) => S.cur + " " + Math.round(n * 100) / 100;
const keyOf = (x) => (nm(x) + "|" + (x.size || "") + "|" + unitOf(x)).toLowerCase();
function showName(x) { return nm(x) + (S.dual && x.alt ? ` <span class="mut">(${x.alt})</span>` : ""); }


/* ===== टुकड़ा 7 ===== */
function render() {
  const q = $("q").value.trim().toLowerCase();
  let arr = ITEMS.filter(mine);
  const vens = {}, best = {};
  arr.forEach((x) => {
    const v = x.vendor || "—";
    vens[v] = (vens[v] || 0) + 1;
    (best[keyOf(x)] = best[keyOf(x)] || []).push(Number(x.buyPrice) || 0);
  });
  $("venBar").innerHTML = `` +
    Object.keys(vens).sort().map((v) => ``).join("");
  $("venBar").querySelectorAll(".pill").forEach((b) => (b.onclick = () => { curVen = b.dataset.v; render(); }));
  if (curVen) arr = arr.filter((x) => (x.vendor || "—") === curVen);
  if (window.catFilter) arr = window.catFilter(arr);
  if (q) arr = arr.filter((x) => (nm(x) + " " + (x.alt || "") + " " + (x.vendor || "") + " " + (x.size || "")).toLowerCase().includes(q));
  const srt = { az: (a, b) => nm(a).localeCompare(nm(b)), new: (a, b) => (b.t || 0) - (a.t || 0), old: (a, b) => (a.t || 0) - (b.t || 0) };
  arr.sort(srt[S.sort] || srt.az);
  $("sortSel").value = S.sort;
  $("list").innerHTML = arr.length ? "" : ` कोई सामान नहीं मिला `;
  arr.forEach((x) => {
    const g = best[keyOf(x)];
    const b = Number(x.buyPrice) || 0, s = Number(x.sellPrice) || 0, p = s - b;
    const cheap = g.length > 1 && b === Math.min(...g);
    const pct = b ? ((p / b) * 100).toFixed(1) : 0;
    const c = document.createElement("div");
    c.className = "card";
    c.innerHTML = ` ${showName(x)} ${cheap ? '✨ सबसे सस्ता' : ""}
      ${x.vendor || "—"}${x.size ? `${x.size}` : ""}
      ख़रीद ${money(b)} /${unitOf(x)}
      ${S.showPct ? ` = 0 ? "pro" : "loss"}">${p >= 0 ? "मुनाफ़ा" : "घाटा"}: ${money(Math.abs(p))} (${pct}%) ` : ""}
      बेच ${money(s)} /${unitOf(x)} `;
    c.onclick = () => window.openSheet && window.openSheet(x);
    $("list").appendChild(c);
  });
}
$("q").oninput = render;
$("sortSel").onchange = () => { S.sort = $("sortSel").value; saveS(); render(); };

/* ===== टुकड़ा 7 सुधार ===== */
render = function () {
  const q = $("q").value.trim().toLowerCase();
  let arr = ITEMS.filter(mine);
  const vens = {}, best = {};
  arr.forEach((x) => {
    const v = x.vendor || "—";
    vens[v] = (vens[v] || 0) + 1;
    (best[keyOf(x)] = best[keyOf(x)] || []).push(Number(x.buyPrice) || 0);
  });
  const allOn = curVen ? "" : "on";
  let vb = ``;
  Object.keys(vens).sort().forEach((v) => {
    const on = curVen === v ? "on" : "";
    vb += ``;
  });
  $("venBar").innerHTML = vb;
  $("venBar").querySelectorAll(".pill").forEach((b) => (b.onclick = () => { curVen = b.dataset.v; render(); }));
  if (curVen) arr = arr.filter((x) => (x.vendor || "—") === curVen);
  if (window.catFilter) arr = window.catFilter(arr);
  if (q) arr = arr.filter((x) => (nm(x) + " " + (x.alt || "") + " " + (x.vendor || "") + " " + (x.size || "")).toLowerCase().includes(q));
  const srt = { az: (a, b) => nm(a).localeCompare(nm(b)), new: (a, b) => (b.t || 0) - (a.t || 0), old: (a, b) => (a.t || 0) - (b.t || 0) };
  arr.sort(srt[S.sort] || srt.az);
  $("sortSel").value = S.sort;
  $("list").innerHTML = arr.length ? "" : ` कोई सामान नहीं मिला `;
  arr.forEach((x) => {
    const g = best[keyOf(x)];
    const b = Number(x.buyPrice) || 0, s = Number(x.sellPrice) || 0, p = s - b;
    const cheap = g.length > 1 && b === Math.min(...g);
    const pct = b ? ((p / b) * 100).toFixed(1) : 0;
    const good = p >= 0;
    const cls = good ? "pro" : "loss";
    const word = good ? "मुनाफ़ा" : "घाटा";
    const badge = cheap ? `✨ सबसे सस्ता` : "";
    const sz = x.size ? `${x.size}` : "";
    const pr = S.showPct ? ` ${word}: ${money(Math.abs(p))} (${pct}%) ` : "";
    const c = document.createElement("div");
    c.className = "card";
    c.innerHTML = ` ${showName(x)} ${badge}
      ${x.vendor || "—"}${sz}
      ख़रीद ${money(b)} /${unitOf(x)} ${pr}
      बेच ${money(s)} /${unitOf(x)} `;
    c.onclick = () => window.openSheet && window.openSheet(x);
    $("list").appendChild(c);
  });
};
render();


/* ===== टुकड़ा 7 सुधार 2 ===== */
function E(t, cls, txt, st) {
  const e = document.createElement(t);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  if (st) e.style.cssText = st;
  return e;
}
render = function () {
  const q = $("q").value.trim().toLowerCase();
  let arr = ITEMS.filter(mine);
  const vens = {}, best = {};
  arr.forEach((x) => {
    const v = x.vendor || "—";
    vens[v] = (vens[v] || 0) + 1;
    (best[keyOf(x)] = best[keyOf(x)] || []).push(Number(x.buyPrice) || 0);
  });
  const vb = $("venBar");
  vb.innerHTML = "";
  const all = E("button", "pill " + (curVen ? "" : "on"), "सब होलसेलर (" + arr.length + ")");
  all.onclick = () => { curVen = ""; render(); };
  vb.append(all);
  Object.keys(vens).sort().forEach((v) => {
    const b = E("button", "pill " + (curVen === v ? "on" : ""));
    b.append(E("span", "", "●", "color:" + vColor(v)), " " + v + " (" + vens[v] + ")");
    b.onclick = () => { curVen = v; render(); };
    vb.append(b);
  });
  if (curVen) arr = arr.filter((x) => (x.vendor || "—") === curVen);
  if (window.catFilter) arr = window.catFilter(arr);
  if (q) arr = arr.filter((x) => (nm(x) + " " + (x.alt || "") + " " + (x.vendor || "") + " " + (x.size || "")).toLowerCase().includes(q));
  const srt = { az: (a, b) => nm(a).localeCompare(nm(b)), new: (a, b) => (b.t || 0) - (a.t || 0), old: (a, b) => (a.t || 0) - (b.t || 0) };
  arr.sort(srt[S.sort] || srt.az);
  $("sortSel").value = S.sort;
  const L = $("list");
  L.innerHTML = "";
  if (!arr.length) L.append(E("div", "box", "कोई सामान नहीं मिला", "text-align:center"));
  arr.forEach((x) => {
    const g = best[keyOf(x)];
    const b = Number(x.buyPrice) || 0, s = Number(x.sellPrice) || 0, p = s - b;
    const cheap = g.length > 1 && b === Math.min(...g);
    const pct = b ? ((p / b) * 100).toFixed(1) : 0;
    const left = E("div");
    const nmD = E("div", "nm", nm(x));
    if (S.dual && x.alt) nmD.append(" ", E("span", "mut", "(" + x.alt + ")"));
    if (cheap) nmD.append(" ", E("span", "cheap", "✨ सबसे सस्ता"));
    left.append(nmD, E("span", "tag", x.vendor || "—", "background:" + vColor(x.vendor)));
    if (x.size) left.append(E("span", "tag size", x.size));
    left.append(E("div", "mut", "ख़रीद", "margin-top:6px"), E("div", "", money(b) + " /" + unitOf(x)));
    if (S.showPct) left.append(E("div", p >= 0 ? "pro" : "loss", (p >= 0 ? "मुनाफ़ा" : "घाटा") + ": " + money(Math.abs(p)) + " (" + pct + "%)"));
    const right = E("div");
    right.append(E("div", "mut", "बेच", "text-align:right"), E("div", "sell", money(s)), E("div", "mut", "/" + unitOf(x), "text-align:right"));
    const c = E("div", "card");
    c.append(left, right);
    c.onclick = () => window.openSheet && window.openSheet(x);
    L.append(c);
  });
};
render();


/* ===== टुकड़ा 9 नया: जोड़ना, बदलना, हटाना ===== */
let editId = null, editOld = null;
window.hooks = window.hooks || [];
window.onItems = (s) => window.hooks.forEach((h) => h(s));
const dl = document.createElement("datalist");
dl.id = "venList";
document.body.append(dl);
$("fVen").setAttribute("list", "venList");
window.hooks.push(() => {
  dl.innerHTML = "";
  [...new Set(ITEMS.map((x) => x.vendor).filter(Boolean))].forEach((v) => {
    const o = document.createElement("option");
    o.value = v;
    dl.append(o);
  });
});

function toEng(t) {
  const V = { "अ": "a", "आ": "aa", "इ": "i", "ई": "ee", "उ": "u", "ऊ": "oo", "ए": "e", "ऐ": "ai", "ओ": "o", "औ": "au", "ऋ": "ri" };
  const M = { "ा": "a", "ि": "i", "ी": "ee", "ु": "u", "ू": "oo", "े": "e", "ै": "ai", "ो": "o", "ौ": "au", "ृ": "ri" };
  const C = {};
  "क:k,ख:kh,ग:g,घ:gh,ङ:n,च:ch,छ:chh,ज:j,झ:jh,ञ:n,ट:t,ठ:th,ड:d,ढ:dh,ण:n,त:t,थ:th,द:d,ध:dh,न:n,प:p,फ:ph,ब:b,भ:bh,म:m,य:y,र:r,ल:l,व:v,श:sh,ष:sh,स:s,ह:h"
    .split(",").forEach((p) => { const [a, b] = p.split(":"); C[a] = b; });
  const NUK = { "क": "q", "ख": "kh", "ग": "g", "ज": "z", "ड": "r", "ढ": "rh", "फ": "f" };
  const ch = [...t];
  let out = "", i = 0;
  while (ch.length - i > 0) {
    const c = ch[i];
    if (C[c]) {
      let base = C[c];
      if (ch[i + 1] === "़") { base = NUK[c] || base; i++; }
      out += base;
      const n = ch[i + 1];
      if (M[n]) { out += M[n]; i++; }
      else if (n === "्") i++;
      else if (n && n !== " " && !"ंँः".includes(n)) out += "a";
    } else if (V[c]) out += V[c];
    else if ("ंँ".includes(c)) out += "n";
    else if (c === "ः") out += "h";
    else if (c !== "़") out += c;
    i++;
  }
  return out.replace(/\b\w/g, (m) => m.toUpperCase());
}
async function toHindi(t) {
  try {
    const r = await fetch("https://inputtools.google.com/request?itc=hi-t-i0-und&num=1&text=" + encodeURIComponent(t));
    const j = await r.json();
    return j[1][0][1][0] || "";
  } catch (e) { return ""; }
}

function clearForm() {
  ["fName", "fVen", "fSize", "fBuy", "fSell"].forEach((i) => ($(i).value = ""));
  $("fUnit").value = UNITS[0];
  editId = null;
  editOld = null;
  $("addTitle").textContent = "नया सामान जोड़ें";
}
$("backAdd").onclick = () => { clearForm(); go("pList"); };
document.querySelector('nav button[data-p="pAdd"]').addEventListener("click", clearForm);

$("saveItem").onclick = async () => {
  const name = $("fName").value.trim();
  if (!name) return alert("सामान का नाम डालें");
  const data = {
    Item: name, vendor: $("fVen").value.trim(), size: $("fSize").value.trim(), unit: $("fUnit").value,
    buyPrice: Number($("fBuy").value) || 0, sellPrice: Number($("fSell").value) || 0, shop: S.shop
  };
  data.alt = /[\u0900-\u097F]/.test(name) ? toEng(name) : await toHindi(name);
  const err = (e) => alert("Error: " + e.message);
  if (editId) {
    updateDoc(doc(db, "items", editId), data).catch(err);
    if (editOld && (editOld.b !== data.buyPrice || editOld.s !== data.sellPrice)) {
      addDoc(collection(db, "history"), {
        Item: name, vendor: data.vendor, unit: data.unit, size: data.size, shop: S.shop,
        oldBuy: editOld.b, newBuy: data.buyPrice, oldSell: editOld.s, newSell: data.sellPrice, t: Date.now()
      }).catch(err);
    }
  } else {
    data.t = Date.now();
    addDoc(collection(db, "items"), data).catch(err);
  }
  clearForm();
  go("pList");
};

window.openSheet = (x) => {
  const box = $("sheetBox");
  box.innerHTML = "";
  const t = E("div", "nm", nm(x) + (x.alt ? " (" + x.alt + ")" : ""));
  const sub = E("div", "mut", (x.vendor || "") + " " + (x.size || ""));
  const bShare = E("button", "btn", "📲 WhatsApp पर भेजें");
  const bEdit = E("button", "btn btn2", "✏️ बदलें");
  const bCode = E("button", "btn btn2", "▥ बारकोड जोड़ें");
  const bDel = E("button", "btn btn2", "🗑️ हटाएँ", "color:#d32f2f");
  box.append(t, sub, bShare, bEdit, bCode, bDel);
  $("sheet").classList.add("on");
  bShare.onclick = () => {
    const m = "*" + nm(x) + "*" + (x.size ? " (" + x.size + ")" : "") + "\nभाव: " + money(Number(x.sellPrice) || 0) + "/" + unitOf(x) + "\n- " + S.shop;
    window.open("https://wa.me/?text=" + encodeURIComponent(m), "_blank");
  };
  bEdit.onclick = () => {
    $("sheet").classList.remove("on");
    clearForm();
    editId = x.id;
    editOld = { b: Number(x.buyPrice) || 0, s: Number(x.sellPrice) || 0 };
    $("fName").value = nm(x);
    $("fVen").value = x.vendor || "";
    $("fSize").value = x.size || "";
    $("fUnit").value = UNITS.includes(x.unit) ? x.unit : UNITS[0];
    $("fBuy").value = x.buyPrice || "";
    $("fSell").value = x.sellPrice || "";
    $("addTitle").textContent = "✏️ सामान बदलें";
    go("pAdd");
  };
  bCode.onclick = () => {
    $("sheet").classList.remove("on");
    window.scanTarget = (code) => { updateDoc(doc(db, "items", x.id), { code }); alert("✔️ बारकोड जुड़ गया"); };
    $("qScan").click();
  };
  bDel.onclick = () => {
    if (!confirm(nm(x) + " हटाएँ?")) return;
    $("sheet").classList.remove("on");
    (async () => {
      try {
        let ids = x.id ? [x.id] : [];
        if (!ids.length) {
          const s = await getDocs(collection(db, "items"));
          s.forEach((d) => { const v = d.data(); if (v.Item === x.Item && (v.vendor || "") === (x.vendor || "") && (v.size || "") === (x.size || "") && (v.shop || "") === (x.shop || "")) ids.push(d.id); });
        }
        if (!ids.length) throw new Error("id नहीं मिली");
        const i0 = ITEMS.indexOf(x); if (i0 >= 0) { ITEMS.splice(i0, 1); try { render(); } catch (e) {} }
        for (const id of ids) await deleteDoc(doc(db, "items", id));
      } catch (e) {
        alert("❌ " + (S.lang === "en" ? "Could not delete: " : "नहीं हटा: ") + (e.code || e.message || e));
        location.reload();
      }
    })();
  };
};

/* ===== नया माइक ===== */
(function () {
  const ns = "http://www.w3.org/2000/svg";
  function micIcon() {
    const s = document.createElementNS(ns, "svg");
    s.setAttribute("width", "22");
    s.setAttribute("height", "22");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("fill", "none");
    s.setAttribute("stroke", "currentColor");
    s.setAttribute("stroke-width", "2");
    s.setAttribute("stroke-linecap", "round");
    ["M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z", "M19 11a7 7 0 0 1-14 0", "M12 18v3"].forEach((d) => {
      const p = document.createElementNS(ns, "path");
      p.setAttribute("d", d);
      s.append(p);
    });
    return s;
  }
  const st = document.createElement("style");
  st.textContent = ".micb{border-radius:50%!important;color:var(--acc)!important;display:flex;align-items:center;justify-content:center}.micb.sun{background:var(--acc)!important;color:#fff!important;animation:pl 1s infinite}@keyframes pl{0%{box-shadow:0 0 0 0 var(--acc)}100%{box-shadow:0 0 0 12px transparent}}";
  document.head.append(st);
  document.querySelectorAll("#qMic,.mic").forEach((b) => {
    b.textContent = "";
    b.classList.add("micb");
    b.append(micIcon());
  });
  const R = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (R) {
    const old = R.prototype.start;
    R.prototype.start = function () {
      const btn = document.activeElement;
      if (btn && btn.classList.contains("micb")) {
        btn.classList.add("sun");
        this.addEventListener("end", () => btn.classList.remove("sun"));
      }
      return old.call(this);
    };
  }
})();

/* ===== टुकड़ा 10: सेटिंग ===== */
(function () {
  const P = $("pSet");
  P.innerHTML = "";
  function sec(t) { const b = E("div", "box"); b.append(E("h3", "", t, "margin:0 0 8px")); P.append(b); return b; }
  function tog(box, label, key) {
    const r = E("div", "row", null, "justify-content:space-between;padding:8px 0");
    const b = E("button", "pill " + (S[key] ? "on" : ""), S[key] ? "चालू ✔️" : "बंद");
    b.onclick = () => { S[key] = !S[key]; saveS(); applyS(); render(); b.className = "pill " + (S[key] ? "on" : ""); b.textContent = S[key] ? "चालू ✔️" : "बंद"; };
    r.append(E("span", "", label), b);
    box.append(r);
  }

  const a = sec("👁️ दिखावट");
  tog(a, "मुनाफ़ा / घाटा % दिखाएँ", "showPct");
  tog(a, "नाम के साथ ब्रैकेट में दूसरी भाषा", "dual");
  tog(a, "🌙 डार्क मोड", "dark");
  tog(a, "मोटे अक्षर", "bold");
  const fr = E("div", "row", null, "justify-content:space-between;padding:8px 0");
  const fm = E("button", "pill", "A−"), fp = E("button", "pill", "A+");
  fm.onclick = () => { S.font = Math.max(12, S.font - 1); saveS(); applyS(); };
  fp.onclick = () => { S.font = Math.min(24, S.font + 1); saveS(); applyS(); };
  const fg = E("div", "row"); fg.append(fm, fp);
  fr.append(E("span", "", "अक्षरों का आकार"), fg);
  a.append(fr);
  const th = E("div", "row", null, "gap:12px;padding:8px 0");
  Object.keys(THEMES).forEach((k) => {
    const b = E("button", "", "", "width:40px;height:40px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 6px #0004;background:" + THEMES[k][0]);
    b.onclick = () => { S.theme = k; saveS(); applyS(); };
    th.append(b);
  });
  a.append(E("div", "mut", "रंग चुनें"), th);
  const cu = E("select");
  ["₹", "Rs", "$", "AED", "रु"].forEach((c) => { const o = E("option", "", c); if (c === S.cur) o.selected = true; cu.append(o); });
  cu.onchange = () => { S.cur = cu.value; saveS(); render(); };
  a.append(E("div", "mut", "मुद्रा", "margin-top:8px"), cu);

  const pb = sec("🔒 PIN लॉक");
  const pinB = E("button", "btn btn2", S.pin ? "PIN बदलें / हटाएँ" : "PIN लगाएँ");
  pinB.onclick = () => {
    const n = prompt("नया 4 अंक का PIN डालें (हटाना हो तो ख़ाली छोड़ें)", "");
    if (n === null) return;
    S.pin = n.trim(); saveS();
    pinB.textContent = S.pin ? "PIN बदलें / हटाएँ" : "PIN लगाएँ";
    alert(S.pin ? "✔️ PIN लग गया" : "PIN हटा दिया");
  };
  pb.append(pinB);

  const ex = sec("📥 Excel से सामान");
  ex.append(E("div", "mut", "कॉलम क्रम: सामान, होलसेलर, साइज़, यूनिट, ख़रीद, बेच"));
  const fi = E("input"); fi.type = "file";
  const sam = E("button", "btn btn2", "⬇️ नमूना फ़ाइल");
  sam.onclick = () => {
    const csv = "\uFEFFसामान,होलसेलर,साइज़,यूनिट,ख़रीद,बेच\nचावल,राहुल,1 किलो पैकेट,पैकेट,60,70\nब्रेड,साहिल,,पीस,15,20";
    const l = E("a"); l.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); l.download = "namuna.csv"; l.click();
  };
  fi.onchange = async () => {
    const f = fi.files[0]; if (!f) return;
    try {
      const X = await import("https://cdn.sheetjs.com/xlsx-0.20.2/package/xlsx.mjs");
      const wb = X.read(await f.arrayBuffer());
      const rows = X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1 });
      const have = new Set(ITEMS.filter(mine).map((x) => (nm(x) + "|" + (x.vendor || "") + "|" + (x.size || "")).toLowerCase()));
      let n = 0;
      rows.slice(1).forEach((r) => {
        if (!r || !r[0]) return;
        const d = { Item: String(r[0]).trim(), vendor: String(r[1] || "").trim(), size: String(r[2] || "").trim(), unit: String(r[3] || "किलो").trim(), buyPrice: Number(r[4]) || 0, sellPrice: Number(r[5]) || 0, shop: S.shop, t: Date.now() };
        const k = (d.Item + "|" + d.vendor + "|" + d.size).toLowerCase();
        if (have.has(k)) return;
        have.add(k);
        addDoc(collection(db, "items"), d);
        n++;
      });
      alert("✔️ " + n + " नए सामान जुड़े (डबल वाले छोड़ दिए)");
      fi.value = "";
    } catch (e) { alert("फ़ाइल नहीं पढ़ी गई: " + e.message); }
  };
  ex.append(fi, sam);

  const hi = sec("📈 भाव का इतिहास");
  const hb = E("button", "btn btn2", "इतिहास देखें");
  hb.onclick = async () => {
    const s = await getDocs(collection(db, "history"));
    const rows = s.docs.map((d) => d.data()).filter((r) => (r.shop || "मेरी दुकान") === S.shop).sort((p, q) => q.t - p.t);
    const box = $("modalBox"); box.innerHTML = "";
    box.append(E("h3", "", "📈 भाव का इतिहास"));
    const k = E("input"); k.placeholder = "🔍 सामान खोजें";
    const L = E("div");
    const fill = () => {
      L.innerHTML = "";
      const w = k.value.trim().toLowerCase();
      const f = rows.filter((r) => !w || (r.Item + " " + r.vendor).toLowerCase().includes(w));
      if (!f.length) L.append(E("div", "mut", "अभी कोई बदलाव नहीं"));
      f.forEach((r) => {
        const ar = (o, n) => (n > o ? "🔺" : n === o ? "➖" : "🔻");
        const d = E("div", "", null, "border-bottom:1px solid #8884;padding:8px 0");
        d.append(E("b", "", r.Item + " (" + r.vendor + ")"), E("div", "", "ख़रीद: " + r.oldBuy + " → " + r.newBuy + " " + ar(r.oldBuy, r.newBuy) + " | बेच: " + r.oldSell + " → " + r.newSell + " " + ar(r.oldSell, r.newSell)), E("div", "mut", new Date(r.t).toLocaleString("hi-IN")));
        L.append(d);
      });
    };
    k.oninput = fill;
    const c = E("button", "btn", "✖ बंद करें"); c.onclick = () => $("modal").classList.remove("on");
    box.append(k, L, c);
    $("modal").classList.add("on");
    fill();
  };
  hi.append(hb);

  const fb = sec("💬 सुझाव दें");
  fb.append(E("div", "mut", "ऐप में कोई कमी लगे या नया फ़ीचर चाहिए, तो लिखिए"));
  const ta = E("textarea"); ta.rows = 3;
  const sb = E("button", "btn", "📧 भेजें");
  sb.onclick = () => {
    if (!ta.value.trim()) return alert("पहले कुछ लिखिए");
    location.href = "mailto:rgoyal83557@gmail.com?subject=" + encodeURIComponent("Rate List सुझाव") + "&body=" + encodeURIComponent(ta.value);
  };
  fb.append(ta, sb);

  const lo = E("button", "btn btn2", "🚪 लॉगआउट", "color:#d32f2f");
  lo.onclick = () => { if (confirm("लॉगआउट करें?")) signOut(auth).then(() => location.reload()); };
  P.append(lo);
})();


/* ===== टुकड़ा 11: कैटेगरी ===== */
let ALLCATS = [], curCat = "";
const myCats = () => ALLCATS.filter((c) => (c.shop || "मेरी दुकान") === S.shop);
onSnapshot(collection(db, "cats"), (s) => {
  ALLCATS = s.docs.map((d) => ({ id: d.id, ...d.data() }));
  drawCats();
  render();
});
window.catFilter = (arr) => {
  const c = ALLCATS.find((k) => k.id === curCat);
  return c ? arr.filter((x) => (c.items || []).includes(x.id)) : arr;
};
function hold(el, fn) {
  let t;
  el.addEventListener("touchstart", () => { t = setTimeout(() => { el.dataset.held = "1"; fn(); }, 600); });
  ["touchend", "touchmove"].forEach((ev) => el.addEventListener(ev, () => clearTimeout(t)));
  el.addEventListener("contextmenu", (e) => { e.preventDefault(); el.dataset.held = "1"; fn(); });
}
function drawCats() {
  const bar = $("catBar");
  bar.innerHTML = "";
  myCats().forEach((c) => {
    const b = E("button", "pill" + (curCat === c.id ? " on" : ""), "🏷️ " + c.name + " (" + (c.items || []).length + ")");
    b.onclick = () => {
      if (b.dataset.held) { delete b.dataset.held; return; }
      curCat = curCat === c.id ? "" : c.id;
      drawCats();
      render();
    };
    hold(b, () => editCat(c));
    bar.append(b);
  });
  const add = E("button", "pill", "➕ कैटेगरी");
  add.onclick = async () => {
    const n = prompt("नई कैटेगरी का नाम (जैसे तेल)");
    if (!n || !n.trim()) return;
    const r = await addDoc(collection(db, "cats"), { name: n.trim(), shop: S.shop, items: [] });
    editCat({ id: r.id, name: n.trim(), items: [] });
  };
  bar.append(add);
  if (myCats().length) bar.append(E("span", "mut", "बदलने के लिए देर तक दबाएँ", "flex:none;align-self:center"));
}
function editCat(c) {
  const sel = new Set(c.items || []);
  const box = $("modalBox");
  box.innerHTML = "";
  const q = E("input");
  q.placeholder = "🔍 सामान का नाम लिखिए";
  const list = E("div", "", null, "margin-top:8px");
  const ok = E("button", "btn", "✔️ हो गया");
  const del = E("button", "btn btn2", "🗑️ कैटेगरी हटाएँ", "color:#d32f2f");
  box.append(E("h3", "", "🏷️ " + c.name), q, list, ok, del);
  function draw() {
    list.innerHTML = "";
    const t = q.value.trim().toLowerCase();
    let arr = ITEMS.filter(mine);
    arr = t ? arr.filter((x) => (nm(x) + " " + (x.alt || "") + " " + (x.vendor || "")).toLowerCase().includes(t)) : arr.filter((x) => sel.has(x.id));
    if (!arr.length) list.append(E("div", "mut", t ? "कुछ नहीं मिला" : "ऊपर नाम लिखिए, सामान भाव के साथ दिखेगा, दबाकर जोड़िए"));
    arr.forEach((x) => {
      const on = sel.has(x.id);
      const r = E("div", "card", null, "padding:10px 12px;margin:6px 0;align-items:center" + (on ? ";outline:2px solid var(--acc)" : ""));
      const l = E("div");
      l.append(E("div", "nm", nm(x) + (x.size ? " (" + x.size + ")" : "")), E("div", "mut", (x.vendor || "—") + " • " + money(Number(x.sellPrice) || 0) + "/" + unitOf(x)));
      r.append(l, E("div", "", on ? "✅" : "➕", "font-size:24px"));
      r.onclick = () => { on ? sel.delete(x.id) : sel.add(x.id); draw(); };
      list.append(r);
    });
  }
  q.oninput = draw;
  draw();
  ok.onclick = () => { updateDoc(doc(db, "cats", c.id), { items: [...sel] }); $("modal").classList.remove("on"); };
  del.onclick = () => {
    if (!confirm(c.name + " हटाएँ?")) return;
    deleteDoc(doc(db, "cats", c.id));
    if (curCat === c.id) curCat = "";
    $("modal").classList.remove("on");
  };
  $("modal").classList.add("on");
}
$("shopSel").addEventListener("change", () => { curCat = ""; drawCats(); });
drawCats();

/* ===== लिस्ट का डिज़ाइन (हमेशा सबसे आख़िर में) ===== */
render = function () {
  const q = $("q").value.trim().toLowerCase();
  let arr = ITEMS.filter(mine);
  const vens = {}, best = {};
  arr.forEach((x) => {
    const v = x.vendor || "—";
    vens[v] = (vens[v] || 0) + 1;
    (best[keyOf(x)] = best[keyOf(x)] || []).push(Number(x.buyPrice) || 0);
  });
  const vb = $("venBar");
  vb.innerHTML = "";
  const all = E("button", "pill " + (curVen ? "" : "on"), "सब होलसेलर (" + arr.length + ")");
  all.onclick = () => { curVen = ""; render(); };
  vb.append(all);
  Object.keys(vens).sort().forEach((v) => {
    const b = E("button", "pill " + (curVen === v ? "on" : ""));
    b.append(E("span", "", "●", "color:" + vColor(v)), " " + v + " (" + vens[v] + ")");
    b.onclick = () => { curVen = v; render(); };
    vb.append(b);
  });
  if (curVen) arr = arr.filter((x) => (x.vendor || "—") === curVen);
  if (window.catFilter) arr = window.catFilter(arr);
  if (q) arr = arr.filter((x) => (nm(x) + " " + (x.alt || "") + " " + (x.vendor || "") + " " + (x.size || "")).toLowerCase().includes(q));
  const srt = { az: (a, b) => nm(a).localeCompare(nm(b)), new: (a, b) => (b.t || 0) - (a.t || 0), old: (a, b) => (a.t || 0) - (b.t || 0) };
  arr.sort(srt[S.sort] || srt.az);
  $("sortSel").value = S.sort;
  const L = $("list");
  L.innerHTML = "";
  if (!arr.length) L.append(E("div", "box", "कोई सामान नहीं मिला", "text-align:center"));
  arr.forEach((x) => {
    const g = best[keyOf(x)];
    const b = Number(x.buyPrice) || 0, s = Number(x.sellPrice) || 0, p = s - b;
    const cheap = g.length - 1 && b === Math.min(...g);
    const pct = b ? ((p / b) * 100).toFixed(1) : 0;
    const good = !(p < 0);
    const left = E("div");
    const nmD = E("div", "nm", nm(x));
    if (S.dual && x.alt) nmD.append(" ", E("span", "mut", "(" + x.alt + ")"));
    if (cheap) nmD.append(" ", E("span", "cheap", "✨ सबसे सस्ता"));
    left.append(nmD, E("span", "tag", x.vendor || "—", "background:" + vColor(x.vendor)));
    if (x.size) left.append(E("span", "tag size", x.size));
    left.append(E("div", "mut", "ख़रीद", "margin-top:6px"), E("div", "", money(b) + " /" + unitOf(x)));
    if (S.showPct) left.append(E("div", good ? "pro" : "loss", (good ? "मुनाफ़ा" : "घाटा") + ": " + money(Math.abs(p)) + " (" + pct + "%)"));
    const right = E("div");
    right.append(E("div", "mut", "बेच", "text-align:right"), E("div", "sell", money(s)), E("div", "mut", "/" + unitOf(x), "text-align:right"));
    const c = E("div", "card");
    c.append(left, right);
    c.onclick = () => window.openSheet && window.openSheet(x);
    L.append(c);
  });
};
render();


/* ===== टुकड़ा 12: भाव का इतिहास ===== */
(function () {
  const box = E("div", "box");
  const btn = E("button", "btn", "📈 भाव का इतिहास");
  box.append(E("h3", "", "📈 भाव का इतिहास", "margin:0"), E("div", "mut", "किस सामान का भाव कब बदला"), btn);
  $("pSet").append(box);
  const tir = (a, b) => ["🔻", "➖", "🔺"][Math.sign(b - a) + 1];
  btn.onclick = async () => {
    const snap = await getDocs(collection(db, "history"));
    const rows = snap.docs.map((d) => d.data()).filter((r) => (r.shop || "मेरी दुकान") === S.shop).sort((a, b) => b.t - a.t);
    const m = $("modalBox");
    m.innerHTML = "";
    const q = E("input");
    q.placeholder = "🔍 सामान या होलसेलर खोजें";
    const list = E("div", "", null, "margin-top:8px");
    const close = E("button", "btn btn2", "✖ बंद करें");
    m.append(E("h3", "", "📈 भाव का इतिहास"), q, list, close);
    function draw() {
      list.innerHTML = "";
      const t = q.value.trim().toLowerCase();
      const f = rows.filter((r) => !t || ((r.Item || "") + " " + (r.vendor || "")).toLowerCase().includes(t));
      if (!f.length) list.append(E("div", "mut", "अभी कोई बदलाव नहीं मिला। किसी सामान का भाव बदलेंगे, तो यहाँ दिखेगा।"));
      f.forEach((r) => {
        const d = new Date(r.t);
        const c = E("div", "card", null, "display:block;padding:10px 12px;margin:6px 0");
        c.append(
          E("div", "nm", (r.Item || "") + (r.size ? " (" + r.size + ")" : "")),
          E("span", "tag", r.vendor || "—", "background:" + vColor(r.vendor)),
          E("div", "", "ख़रीद: " + money(r.oldBuy) + " → " + money(r.newBuy) + " " + tir(r.oldBuy, r.newBuy)),
          E("div", "", "बेच: " + money(r.oldSell) + " → " + money(r.newSell) + " " + tir(r.oldSell, r.newSell)),
          E("div", "mut", "📅 " + d.toLocaleDateString("hi-IN") + "  ⏰ " + d.toLocaleTimeString("hi-IN", { hour: "2-digit", minute: "2-digit" }))
        );
        list.append(c);
      });
    }
    q.oninput = draw;
    close.onclick = () => $("modal").classList.remove("on");
    draw();
    $("modal").classList.add("on");
  };
})();

/* ===== इतिहास साफ़ करना ===== */
(function () {
  const hk = (x) => ((x.Item || "") + "|" + (x.vendor || "") + "|" + (x.shop || "मेरी दुकान")).toLowerCase();
  async function saaf(only) {
    const snap = await getDocs(collection(db, "history"));
    const live = new Set(ITEMS.map(hk));
    let n = 0;
    for (const d of snap.docs) {
      const r = d.data();
      if (only ? hk(r) === only : !live.has(hk(r))) { await deleteDoc(d.ref); n++; }
    }
    return n;
  }
  const b = E("button", "btn btn2", "🧹 हटाए गए सामान का इतिहास साफ़ करें");
  b.onclick = async () => alert("✔️ " + (await saaf()) + " पुरानी एंट्री हटाईं");
  $("pSet").append(b);
  const old = window.openSheet;
  window.openSheet = (x) => {
    old(x);
    const del = [...$("sheetBox").querySelectorAll("button")].find((k) => k.textContent.includes("हटाएँ"));
    if (!del) return;
    del.onclick = () => {
      if (!confirm(nm(x) + " हटाएँ?")) return;
      deleteDoc(doc(db, "items", x.id));
      saaf(hk(x));
      $("sheet").classList.remove("on");
    };
  };
})();


/* ===== डबल बटन हटाओ (सबसे नीचे) ===== */
(function () {
  const seen = {};
  $("pSet").querySelectorAll("button").forEach((b) => {
    const t = b.textContent;
    let k = "";
    if (t.includes("भाव का इतिहास") && !t.includes("साफ़")) k = "his";
    if (t.includes("Excel")) k = "xls";
    if (!k) return;
    if (!seen[k]) { seen[k] = 1; return; }
    const bx = b.closest(".box");
    (bx && bx.parentElement === $("pSet") ? bx : b).style.display = "none";
  });
})();


/* ===== नीचे वाला डबल इतिहास हटाओ ===== */
$("pSet").querySelectorAll("button").forEach((b) => {
  if (b.textContent.trim() !== "📈 भाव का इतिहास") return;
  const bx = b.closest(".box");
  (bx && bx.parentElement === $("pSet") ? bx : b).style.display = "none";
});

/* ===== स्कैनर का निशान ===== */
(function () {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "26");
  svg.setAttribute("height", "26");
  const add = (tag, at) => {
    const e = document.createElementNS(ns, tag);
    Object.entries(at).forEach(([k, v]) => e.setAttribute(k, v));
    svg.append(e);
  };
  const st = { fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round" };
  add("path", { d: "M3 7V4h3M18 4h3v3M21 17v3h-3M6 20H3v-3", ...st });
  [[6, 2], [9, 1], [11, 2], [14, 1], [16, 2]].forEach(([x, w]) =>
    add("rect", { x: x, y: 8, width: w, height: 8, fill: "currentColor" })
  );
  add("line", { x1: 4, y1: 12, x2: 20, y2: 12, stroke: "#e53935", "stroke-width": "1.5" });
  const b = $("qScan");
  b.textContent = "";
  b.append(svg);
  b.style.color = "var(--acc)";
})();


/* ===== छोटा A से Z डिब्बा ===== */
(function () {
  const s = $("sortSel");
  s.style.flex = "0 0 auto";
  s.style.width = "auto";
  s.style.maxWidth = "140px";
  s.style.padding = "8px 10px";
  s.style.fontSize = "14px";
})();

/* ===== WhatsApp और PDF के निशान ===== */
(function () {
  const ns = "http://www.w3.org/2000/svg";
  const mk = (kids) => {
    const s = document.createElementNS(ns, "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("width", "28");
    s.setAttribute("height", "28");
    kids.forEach(([tag, at, txt]) => {
      const e = document.createElementNS(ns, tag);
      Object.entries(at).forEach(([k, v]) => e.setAttribute(k, v));
      if (txt) e.textContent = txt;
      s.append(e);
    });
    return s;
  };
  const wa = mk([
    ["path", { d: "M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z", fill: "#25D366" }],
    ["path", { d: "M8.5 7.5c.3-.6.6-.6 1-.6h.6c.2 0 .4.1.5.4l.8 1.9c.1.3 0 .5-.1.7l-.6.7c-.1.2-.1.3 0 .5a7 7 0 0 0 3.3 2.9c.2.1.4.1.5-.1l.8-.9c.2-.2.4-.2.6-.1l1.8.9c.3.1.4.3.3.6-.2 1.1-1.2 1.9-2.3 1.9A8 8 0 0 1 8 10c-.1-.9.1-1.8.5-2.5z", fill: "#fff" }]
  ]);
  const pdf = mk([
    ["path", { d: "M6 2h9l5 5v15H6z", fill: "#e53935" }],
    ["path", { d: "M15 2v5h5", fill: "#ffcdd2" }],
    ["text", { x: "13", y: "18", "font-size": "6.5", "font-weight": "bold", fill: "#fff", "text-anchor": "middle", "font-family": "Arial" }, "PDF"]
  ]);
  $("waBtn").textContent = "";
  $("waBtn").append(wa);
  $("pdfBtn").textContent = "";
  $("pdfBtn").append(pdf);
})();
/* ===== छोटा सुधार: WhatsApp, PDF, माइक, स्कैनर ===== */
(function () {
  const all = () => {
    let a = ITEMS.filter(mine);
    if (curVen) a = a.filter((x) => (x.vendor || "—") === curVen);
    if (window.catFilter) a = window.catFilter(a);
    const q = $("q").value.trim().toLowerCase();
    if (q) a = a.filter((x) => (nm(x) + " " + (x.alt || "") + " " + (x.vendor || "") + " " + (x.size || "")).toLowerCase().includes(q));
    return a.sort((p, r) => nm(p).localeCompare(nm(r)));
  };
  const line = (x) => nm(x) + (S.dual && x.alt ? " (" + x.alt + ")" : "") + (x.size ? " - " + x.size : "");
  $("waBtn").onclick = () => {
    const a = all();
    if (!a.length) return alert("लिस्ट ख़ाली है");
    const m = "*" + S.shop + " - रेट लिस्ट*\n" + a.map((x) => "• " + line(x) + ": " + money(Number(x.sellPrice) || 0) + "/" + unitOf(x)).join("\n");
    window.open("https://wa.me/?text=" + encodeURIComponent(m), "_blank");
  };
  const pst = document.createElement("style");
  pst.textContent = "#printArea{display:none}@media print{body>*{display:none!important}#printArea{display:block!important;color:#000;background:#fff;padding:10px}#printArea table{width:100%;border-collapse:collapse}#printArea td,#printArea th{border:1px solid #999;padding:6px;text-align:left}}";
  document.head.append(pst);
  const pa = E("div");
  pa.id = "printArea";
  document.body.append(pa);
  $("pdfBtn").onclick = () => {
    const a = all();
    if (!a.length) return alert("लिस्ट ख़ाली है");
    pa.innerHTML = "";
    pa.append(E("h2", "", S.shop + " - रेट लिस्ट"), E("div", "", new Date().toLocaleDateString("hi-IN")));
    const t = E("table"), h = E("tr");
    ["#", "सामान", "भाव"].forEach((s) => h.append(E("th", "", s)));
    t.append(h);
    a.forEach((x, i) => {
      const r = E("tr");
      r.append(E("td", "", String(i + 1)), E("td", "", line(x)), E("td", "", money(Number(x.sellPrice) || 0) + "/" + unitOf(x)));
      t.append(r);
    });
    pa.append(t);
    setTimeout(() => window.print(), 200);
  };
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const listen = (inp, btn) => {
    if (!SR) return alert("इस फ़ोन में आवाज़ से लिखना नहीं चलता");
    const r = new SR();
    r.lang = inp.type === "number" ? "en-IN" : "hi-IN";
    btn.classList.add("sun");
    r.onend = () => btn.classList.remove("sun");
    r.onresult = (e) => {
      let t = e.results[0][0].transcript.trim();
      if (inp.type === "number") t = (t.replace(/,/g, "").match(/[\d.]+/) || [""])[0];
      inp.value = t;
      if (inp.id === "q") render();
    };
    r.onerror = (e) => { btn.classList.remove("sun"); if (e.error !== "no-speech") alert("माइक: " + e.error); };
    r.start();
  };
  $("qMic").onclick = () => listen($("q"), $("qMic"));
  document.querySelectorAll(".mic[data-for]").forEach((b) => (b.onclick = (e) => { e.preventDefault(); listen($(b.dataset.for), b); }));
  $("qScan").onclick = async () => {
    const done = window.scanTarget || ((code) => {
      const hit = ITEMS.find((x) => x.code === code);
      if (hit) window.openSheet(hit); else alert("यह बारकोड किसी सामान से नहीं जुड़ा: " + code);
    });
    window.scanTarget = null;
    if (!("BarcodeDetector" in window)) return alert("इस फ़ोन में स्कैनर नहीं चलता");
    const box = $("modalBox");
    box.innerHTML = "";
    const v = E("video", "", null, "width:100%;border-radius:12px");
    v.setAttribute("playsinline", "");
    v.muted = true;
    const c = E("button", "btn btn2", "✖ बंद करें");
    box.append(E("h3", "", "📷 बारकोड स्कैन करें"), v, c);
    $("modal").classList.add("on");
    let st, on = true;
    const stop = () => { on = false; if (st) st.getTracks().forEach((t) => t.stop()); $("modal").classList.remove("on"); };
    c.onclick = stop;
    try {
      st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      v.srcObject = st;
      await v.play();
    } catch (e) { stop(); return alert("कैमरा नहीं खुला: " + e.message); }
    const det = new BarcodeDetector();
    const loop = async () => {
      if (!on || !$("modal").classList.contains("on")) return stop();
      try { const r = await det.detect(v); if (r.length) { stop(); return done(r[0].rawValue); } } catch (e) {}
      setTimeout(loop, 300);
    };
    loop();
  };
})();

/* ===== दुकान का नाम बदलना (पेंसिल) ===== */
(function () {
  const DEF = "मेरी दुकान";
  const sel = $("shopSel");
  const pen = E("button", "ibtn", "✏️", "width:40px;height:40px;background:#fff3;color:#fff;margin-left:6px");
  sel.after(pen);
  const hideDef = () => {
    if (!S.defGone) return;
    [...sel.options].forEach((o) => { if (o.value === DEF) o.remove(); });
  };
  new MutationObserver(hideDef).observe(sel, { childList: true });
  hideDef();
  pen.onclick = async () => {
    const old = S.shop;
    const n = (prompt("दुकान का नया नाम लिखिए", old) || "").trim();
    if (!n || n === old) return;
    if ([...sel.options].some((o) => o.value === n)) return alert("इस नाम की दुकान पहले से है");
    pen.disabled = true;
    try {
      const same = (x) => (x.shop || DEF) === old;
      for (const c of ["items", "cats", "history"]) {
        const s = await getDocs(collection(db, c));
        for (const d of s.docs) if (same(d.data())) await updateDoc(d.ref, { shop: n });
      }
      const sh = await getDocs(collection(db, "shops"));
      const f = sh.docs.find((d) => d.data().name === old);
      if (f) await updateDoc(f.ref, { name: n });
      else await addDoc(collection(db, "shops"), { name: n });
      if (old === DEF) S.defGone = true;
      S.shop = n;
      saveS();
      alert("✔️ दुकान का नाम बदल गया: " + n);
      location.reload();
    } catch (e) {
      alert("नाम नहीं बदला: " + e.message);
    }
    pen.disabled = false;
  };
})();

/* ===== भाषा: हिंदी / English ===== */
(function () {
  const D = {
    "लोड हो रहा है...": "Loading...", "सिर्फ़ अपना मोबाइल नंबर": "Your mobile number", "OTP भेजें": "Send OTP",
    "OTP डालें": "Enter OTP", "लॉगिन करें": "Login", "ऑनलाइन": "Online", "ऑफ़लाइन": "Offline",
    "सामान या होलसेलर खोजें": "Search item or wholesaler", "A से Z": "A to Z", "नया पहले": "Newest first",
    "पुराना पहले": "Oldest first", "वापस": "Back", "नया सामान जोड़ें": "Add new item", "होलसेलर का नाम": "Wholesaler name",
    "मात्रा / साइज़ (जैसे 1 किलो पैकेट, 6 पीस)": "Quantity / size (e.g. 1 kg packet, 6 pieces)",
    "ख़रीद भाव": "Buy price", "बेच भाव": "Sell price", "सेव करें": "Save", "लिस्ट": "List", "सेटिंग": "Settings",
    "PIN डालें": "Enter PIN", "खोलें": "Unlock", "सब होलसेलर": "All wholesalers", "कोई सामान नहीं मिला": "No items found",
    "सबसे सस्ता": "Cheapest", "मुनाफ़ा / घाटा % दिखाएँ": "Show profit / loss %", "मुनाफ़ा": "Profit", "घाटा": "Loss",
    "नई दुकान का नाम": "New shop name", "नई दुकान": "New shop", "मेरी दुकान": "My shop", "सामान बदलें": "Edit item",
    "WhatsApp पर भेजें": "Send on WhatsApp", "बारकोड जोड़ें": "Add barcode", "बारकोड जुड़ गया": "Barcode added",
    "कैटेगरी हटाएँ": "Delete category", "PIN बदलें / हटाएँ": "Change / remove PIN", "बदलें": "Edit", "हटाएँ": "Delete",
    "दिखावट": "Display", "नाम के साथ ब्रैकेट में दूसरी भाषा": "Other language name in brackets", "डार्क मोड": "Dark mode",
    "मोटे अक्षर": "Bold text", "अक्षरों का आकार": "Text size", "रंग चुनें": "Choose colour", "मुद्रा": "Currency",
    "चालू": "On", "बंद करें": "Close", "बंद": "Off", "PIN लॉक": "PIN lock", "PIN लगाएँ": "Set PIN",
    "नया 4 अंक का PIN डालें (हटाना हो तो ख़ाली छोड़ें)": "New 4-digit PIN (leave empty to remove)",
    "PIN लग गया": "PIN set", "PIN हटा दिया": "PIN removed", "PIN गलत है": "Wrong PIN", "Excel से सामान": "Import from Excel",
    "कॉलम क्रम: सामान, होलसेलर, साइज़, यूनिट, ख़रीद, बेच": "Columns: Item, Wholesaler, Size, Unit, Buy, Sell",
    "नमूना फ़ाइल": "Sample file", "नए सामान जुड़े (डबल वाले छोड़ दिए)": "new items added (duplicates skipped)",
    "फ़ाइल नहीं पढ़ी गई": "Could not read file", "भाव का इतिहास": "Price history", "इतिहास देखें": "View history",
    "किस सामान का भाव कब बदला": "When each item's price changed",
    "अभी कोई बदलाव नहीं मिला। किसी सामान का भाव बदलेंगे, तो यहाँ दिखेगा।": "No changes yet. Change an item's price and it will show here.",
    "अभी कोई बदलाव नहीं": "No changes yet", "हटाए गए सामान का इतिहास साफ़ करें": "Clear history of deleted items",
    "पुरानी एंट्री हटाईं": "old entries removed", "सुझाव दें": "Feedback",
    "ऐप में कोई कमी लगे या नया फ़ीचर चाहिए, तो लिखिए": "Tell us what to improve or which feature you need",
    "पहले कुछ लिखिए": "Write something first", "भेजें": "Send", "लॉगआउट करें?": "Logout?", "लॉगआउट": "Logout",
    "नई कैटेगरी का नाम (जैसे तेल)": "New category name (e.g. Oil)", "कैटेगरी": "Category",
    "बदलने के लिए देर तक दबाएँ": "Long-press to edit", "सामान का नाम लिखिए": "Type item name", "कुछ नहीं मिला": "Nothing found",
    "ऊपर नाम लिखिए, सामान भाव के साथ दिखेगा, दबाकर जोड़िए": "Type a name above, tap an item to add it",
    "हो गया": "Done", "सही नंबर डालें": "Enter a valid number", "OTP भेज दिया": "OTP sent", "OTP गलत है": "Wrong OTP",
    "सामान का नाम डालें": "Enter item name", "सामान का नाम": "Item name", "रेट लिस्ट": "Rate List", "लिस्ट ख़ाली है": "List is empty",
    "इस फ़ोन में आवाज़ से लिखना नहीं चलता": "Voice typing does not work on this phone", "माइक": "Mic",
    "यह बारकोड किसी सामान से नहीं जुड़ा": "No item has this barcode", "इस फ़ोन में स्कैनर नहीं चलता": "Scanner does not work on this phone",
    "बारकोड स्कैन करें": "Scan barcode", "कैमरा नहीं खुला": "Camera error", "दुकान का नया नाम लिखिए": "Type the new shop name",
    "इस नाम की दुकान पहले से है": "A shop with this name already exists", "दुकान का नाम बदल गया": "Shop name changed",
    "नाम नहीं बदला": "Name not changed", "सामान खोजें": "Search item", "भाषा": "Language",
    "ख़रीद": "Buy", "बेच": "Sell", "भाव": "Rate", "जोड़ें": "Add", "यूनिट": "Unit", "सामान": "Item", "होलसेलर": "Wholesaler",
    "किलो": "Kg", "ग्राम": "Gram", "लीटर": "Litre", "पीस": "Piece", "पैकेट": "Packet", "दर्जन": "Dozen", "डिब्बा": "Box", "बोरी": "Bag"
  };
  const KEYS = Object.keys(D).sort((a, b) => b.length - a.length);
  const tr = (s) => { if (!s || !/[ऀ-ॿ]/.test(s)) return s; for (const k of KEYS) if (s.includes(k)) s = s.split(k).join(D[k]); return s; };

  const pick = (box, before) => {
    const r = E("div", "row", null, "margin:8px 0 12px");
    [["hi", "हिंदी"], ["en", "English"]].forEach(([v, t]) => {
      const b = E("button", "pill" + ((S.lang || "hi") === v ? " on" : ""), t, "flex:1");
      b.dataset.keep = "1";
      b.onclick = () => { if ((S.lang || "hi") !== v) { S.lang = v; saveS(); location.reload(); } };
      r.append(b);
    });
    before ? box.insertBefore(r, before) : box.append(r);
  };
  const lb = E("div", "box");
  const lh = E("h3", "", "🌐 भाषा / Language", "margin:0 0 8px");
  lh.dataset.keep = "1";
  lb.append(lh);
  pick(lb);
  $("pSet").prepend(lb);
  const lg = $("login").querySelector(".box");
  if (lg) pick(lg, lg.querySelector(".row"));

  if (S.lang !== "en") return;
  const exactOnly = (el) => el && !el.closest(".cheap") && el.closest(".nm, .tag, [data-keep]");
  const fix = (n) => {
    if (n.nodeType === 3) {
      const p = n.parentElement;
      if (p && p.closest("#shopSel")) { if (D[n.data.trim()]) n.data = D[n.data.trim()]; return; }
      if (exactOnly(p)) return;
      const v = tr(n.data);
      if (v !== n.data) n.data = v;
      return;
    }
    if (n.nodeType !== 1) return;
    if (n.tagName === "OPTION" && !n.hasAttribute("value")) n.value = n.textContent;
    if (n.placeholder) n.placeholder = tr(n.placeholder);
    n.querySelectorAll("option:not([value])").forEach((o) => (o.value = o.textContent));
    n.querySelectorAll("[placeholder]").forEach((x) => (x.placeholder = tr(x.placeholder)));
    const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    const list = [];
    while (w.nextNode()) list.push(w.currentNode);
    list.forEach(fix);
  };
  fix(document.body);
  new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach(fix))).observe(document.body, { childList: true, subtree: true });
  const a = window.alert, c = window.confirm, p = window.prompt, o = window.open;
  window.alert = (m) => a(tr(String(m)));
  window.confirm = (m) => c(tr(String(m)));
  window.prompt = (m, d) => p(tr(String(m)), d);
  window.open = (u, ...r) => {
    if (String(u).includes("wa.me/?text=")) { const [h, t] = String(u).split("text="); u = h + "text=" + encodeURIComponent(tr(decodeURIComponent(t))); }
    return o(u, ...r);
  };
})();

/* ===== तीन सुधार: खोज, माइक की भाषा, WhatsApp लिस्ट ===== */
(function () {
  $("q").oninput = () => render();

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR) {
    const st = SR.prototype.start;
    SR.prototype.start = function () {
      if (S.lang === "en" && this.lang === "hi-IN") this.lang = "en-IN";
      return st.call(this);
    };
  }

  $("waBtn").onclick = () => {
    let a = ITEMS.filter(mine);
    if (curVen) a = a.filter((x) => (x.vendor || "—") === curVen);
    if (window.catFilter) a = window.catFilter(a);
    const q = $("q").value.trim().toLowerCase();
    if (q) a = a.filter((x) => (nm(x) + " " + (x.alt || "") + " " + (x.vendor || "") + " " + (x.size || "")).toLowerCase().includes(q));
    const srt = { az: (p, r) => nm(p).localeCompare(nm(r)), new: (p, r) => (r.t || 0) - (p.t || 0), old: (p, r) => (p.t || 0) - (r.t || 0) };
    a.sort(srt[S.sort] || srt.az);
    if (!a.length) return alert("लिस्ट ख़ाली है");
    const rows = a.map((x, i) =>
      (i + 1) + ". " + nm(x) + (S.dual && x.alt ? " (" + x.alt + ")" : "") + (x.size ? " [" + x.size + "]" : "") +
      " - *" + money(Number(x.sellPrice) || 0) + "*/" + unitOf(x));
    const m = "*" + S.shop + " - रेट लिस्ट*\n📅 " + new Date().toLocaleDateString("en-IN") + "\n\n" + rows.join("\n");
    window.open("https://wa.me/?text=" + encodeURIComponent(m), "_blank");
  };
})();

/* ===== दुकान हटाना + पूरा रंग बदलना ===== */
(function () {
  const DEF = "मेरी दुकान";
  const sel = $("shopSel");
  const del = E("button", "ibtn", "🗑️", "width:40px;height:40px;background:#fff3;color:#fff;margin-left:6px");
  const pen = sel.parentElement.querySelector("button.ibtn");
  (pen || sel).after(del);
  del.onclick = async () => {
    const name = S.shop;
    const others = [...sel.options].map((o) => o.value).filter((v) => v && v !== "__new" && v !== name);
    if (!others.length) return alert("कम से कम एक दुकान रहनी चाहिए, इसे नहीं हटा सकते");
    const same = (x) => (x.shop || DEF) === name;
    const n = ITEMS.filter(same).length;
    if (!confirm('"' + name + '" दुकान हटाएँ?')) return;
    if (n && !confirm("⚠️ इस दुकान में " + n + " सामान हैं। ये सब भी हमेशा के लिए मिट जाएँगे। पक्का हटाएँ?")) return;
    del.disabled = true;
    try {
      for (const c of ["items", "cats", "history"]) {
        const s = await getDocs(collection(db, c));
        for (const d of s.docs) if (same(d.data())) await deleteDoc(d.ref);
      }
      const sh = await getDocs(collection(db, "shops"));
      for (const d of sh.docs) if (d.data().name === name) await deleteDoc(d.ref);
      if (name === DEF) S.defGone = true;
      S.shop = others[0];
      saveS();
      alert("✔️ दुकान हटा दी");
      location.reload();
    } catch (e) {
      alert("दुकान नहीं हटी: " + e.message);
    }
    del.disabled = false;
  };

  const st = document.createElement("style");
  st.textContent = ".cheap{background:linear-gradient(90deg,var(--acc),var(--acc2))!important}.cheap{animation:none!important}";
  document.head.append(st);
  let meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) { meta = document.createElement("meta"); meta.name = "theme-color"; document.head.append(meta); }
  const sync = () => { meta.content = (THEMES[S.theme] || THEMES.orange)[0]; };
  sync();
  document.addEventListener("click", () => setTimeout(sync, 50));
})();

/* ===== पहले से सेव सामान की चेतावनी ===== */
(function () {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const k = (s) => String(s || "").trim().toLowerCase();
  const find = () => {
    const n = k($("fName").value), v = k($("fVen").value), z = k($("fSize").value);
    if (!n) return null;
    return ITEMS.filter(mine).find((x) => k(nm(x)) === n && k(x.vendor) === v && k(x.size) === z) || null;
  };
  const hint = E("div", "", null, "display:none;margin-top:10px;padding:10px 12px;border-radius:12px;background:#fff3e0;color:#8a4b00;font-weight:600");
  $("saveItem").before(hint);
  const show = () => {
    const m = editId ? null : find();
    if (!m) { hint.style.display = "none"; return; }
    hint.textContent = "⚠️ " + T("ये सामान पहले से सेव है", "Already saved") + ": " + nm(m) + (m.vendor ? " (" + m.vendor + ")" : "") + " • " +
      T("ख़रीद", "Buy") + " " + money(Number(m.buyPrice) || 0) + " • " + T("बेच", "Sell") + " " + money(Number(m.sellPrice) || 0);
    hint.style.display = "block";
  };
  ["fName", "fVen", "fSize"].forEach((id) => { $(id).addEventListener("input", show); $(id).addEventListener("change", show); });
  document.querySelectorAll(".mic[data-for]").forEach((b) => b.addEventListener("click", () => setTimeout(show, 4000)));
  document.querySelector('nav button[data-p="pAdd"]').addEventListener("click", () => setTimeout(show, 50));

  const orig = $("saveItem").onclick;
  $("saveItem").onclick = () => {
    const m = editId ? null : find();
    if (!m) { hint.style.display = "none"; return orig(); }
    const box = $("modalBox");
    box.innerHTML = "";
    const b1 = E("button", "btn", "✏️ " + T("पुराने का भाव बदलें", "Update the saved one"));
    const b2 = E("button", "btn btn2", "➕ " + T("फिर भी नया जोड़ें", "Add as new anyway"));
    const b3 = E("button", "btn btn2", "✖ " + T("रहने दें", "Cancel"));
    box.append(
      E("h3", "", "⚠️ " + T("ये सामान पहले से सेव है", "This item is already saved"), "margin:0 0 8px"),
      E("div", "nm", nm(m) + (m.size ? " (" + m.size + ")" : "")),
      E("div", "mut", (m.vendor || "—") + " • " + T("ख़रीद", "Buy") + " " + money(Number(m.buyPrice) || 0) + " • " + T("बेच", "Sell") + " " + money(Number(m.sellPrice) || 0) + "/" + unitOf(m)),
      b1, b2, b3
    );
    $("modal").classList.add("on");
    b1.onclick = () => {
      $("modal").classList.remove("on");
      if ($("fUnit").value === UNITS[0] && m.unit) $("fUnit").value = m.unit;
      if (!$("fBuy").value) $("fBuy").value = m.buyPrice || "";
      if (!$("fSell").value) $("fSell").value = m.sellPrice || "";
      editId = m.id; editOld = { b: Number(m.buyPrice) || 0, s: Number(m.sellPrice) || 0 }; hint.style.display = "none"; orig(); };
    b2.onclick = () => { $("modal").classList.remove("on"); hint.style.display = "none"; orig(); };
    b3.onclick = () => $("modal").classList.remove("on");
  };
})();

/* ===== फ़ोटो से भरें (AI) ===== */
(function () {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const KEY = () => localStorage.getItem("rlKey") || "";
  const k = (s) => String(s || "").trim().toLowerCase();
  const API = "https://generativelanguage.googleapis.com/v1beta/";

  const sb = E("div", "box");
  sb.append(E("h3", "", "🤖 " + T("AI चाबी (फ़ोटो से भरने के लिए)", "AI key (for fill from photo)"), "margin:0 0 8px"));
  const st = E("div", "mut");
  const ki = E("input");
  ki.type = "password";
  ki.placeholder = T("यहाँ चाबी पेस्ट करें (AIza...)", "Paste key here (AIza...)");
  const kb = E("button", "btn", "💾 " + T("चाबी सेव करें", "Save key"));
  const paint = () => (st.textContent = KEY() ? "✔️ " + T("चाबी लगी है (...", "Key saved (...") + KEY().slice(-4) + ")" : T("अभी कोई चाबी नहीं लगी", "No key yet"));
  kb.onclick = () => { localStorage.setItem("rlKey", ki.value.trim()); ki.value = ""; paint(); alert(KEY() ? "✔️ " + T("चाबी सेव हो गई", "Key saved") : T("चाबी हटा दी", "Key removed")); };
  paint();
  sb.append(st, ki, kb);
  $("pSet").append(sb);

  const fb = E("button", "btn", "📷 " + T("फ़ोटो से भरें", "Fill from photo"), "margin:10px 0 0");
  $("backAdd").after(fb);
  const fi = E("input");
  fi.type = "file";
  fi.accept = "image/*";
  fi.style.display = "none";
  document.body.append(fi);

  const small = (file) => new Promise((ok, bad) => {
    const img = new Image();
    img.onload = () => {
      const m = 1600, r = Math.min(1, m / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      ok(c.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = bad;
    img.src = URL.createObjectURL(file);
  });

  let MODEL = "";
  const pickModel = async () => {
    if (MODEL) return MODEL;
    try {
      const r = await fetch(API + "models?pageSize=200", { headers: { "x-goog-api-key": KEY() } });
      const j = await r.json();
      const ok = (j.models || []).filter((m) => (m.supportedGenerationMethods || []).includes("generateContent") && /flash/i.test(m.name) && !/(image|tts|audio|live|embed|lite|preview|exp)/i.test(m.name));
      if (!ok.length) ok.push(...(j.models || []).filter((m) => (m.supportedGenerationMethods || []).includes("generateContent") && /flash/i.test(m.name) && !/(image|tts|audio|live|embed)/i.test(m.name)));
      ok.sort((a, b) => b.name.localeCompare(a.name, undefined, { numeric: true }));
      MODEL = ok.length ? ok[0].name : "models/gemini-2.5-flash";
    } catch (e) { MODEL = "models/gemini-2.5-flash"; }
    return MODEL;
  };

  const read = async (dataUrl) => {
    const names = [...new Set(ITEMS.filter(mine).map(nm))].slice(0, 300).join(", ");
    const vens = [...new Set(ITEMS.filter(mine).map((x) => x.vendor).filter(Boolean))].join(", ");
    const prompt = "This photo is a handwritten or printed price list from an Indian grocery (pansari) shop, in Hindi and/or English. " +
      "Read every item line. For each line return: name (item name exactly as written), vendor (wholesaler name if written, else empty), size (pack/quantity like '1 किलो', '500g', else empty), " +
      "unit (one of: " + UNITS.join(", ") + "; pick the closest, default किलो), buy (purchase price number or null), sell (selling price number or null), unsure (true if any part of this line was hard to read). " +
      "If a line has only one price, put it in buy. Never invent items. Prefer these existing item names when the written name clearly means the same thing: " + names + ". Existing wholesalers: " + vens + ". " +
      "Return only a JSON array.";
    const model = await pickModel();
    const r = await fetch(API + model + ":generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": KEY() },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: "image/jpeg", data: dataUrl.split(",")[1] } }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0 }
      })
    });
    const j = await r.json();
    if (j.error) throw new Error(j.error.message);
    const txt = (((j.candidates || [])[0] || {}).content || {}).parts?.map((p) => p.text || "").join("") || "[]";
    const arr = JSON.parse(txt.replace(/^[^\[]*/, "").replace(/[^\]]*$/, ""));
    return Array.isArray(arr) ? arr : [];
  };

  const findOld = (n, v, z) => ITEMS.filter(mine).find((x) => k(nm(x)) === k(n) && k(x.vendor) === k(v) && k(x.size) === k(z));

  const review = (dataUrl, rows) => {
    const box = $("modalBox");
    box.innerHTML = "";
    const pic = E("img", "", null, "width:100%;max-height:220px;object-fit:contain;border-radius:12px;background:#0001");
    pic.src = dataUrl;
    pic.onclick = () => (pic.style.maxHeight = pic.style.maxHeight ? "" : "220px");
    const dv = E("input");
    dv.placeholder = T("सबका होलसेलर (जिनमें ख़ाली है)", "Wholesaler for all blank rows");
    dv.setAttribute("list", "venList");
    const list = E("div");
    const save = E("button", "btn", "");
    const cancel = E("button", "btn btn2", "✖ " + T("रहने दें", "Cancel"));
    box.append(E("h3", "", "📷 " + T("जाँचें और ठीक करें", "Check and correct"), "margin:0 0 6px"),
      E("div", "mut", T("फ़ोटो दबाकर बड़ी करें। पीले वाले ध्यान से देखें।", "Tap photo to enlarge. Check yellow rows carefully.")), pic, dv, list, save, cancel);
    const R = [];
    const count = () => (save.textContent = "✔️ " + T("सब सेव करें", "Save all") + " (" + R.filter((r) => !r.gone && r.n.value.trim()).length + ")");
    rows.forEach((x) => {
      const c = E("div", "card", null, "display:block;padding:10px;margin:8px 0" + (x.unsure ? ";background:#fff8d6;outline:2px solid #ffb300" : ""));
      const inp = (v, ph, w, type) => { const i = E("input", "", null, "padding:8px;margin:3px 0;width:" + w); i.value = v == null ? "" : v; i.placeholder = ph; if (type) { i.type = type; i.inputMode = "decimal"; } return i; };
      const n = inp(x.name, T("सामान", "Item"), "100%");
      const v = inp(x.vendor, T("होलसेलर", "Wholesaler"), "49%"); v.setAttribute("list", "venList");
      const z = inp(x.size, T("साइज़", "Size"), "49%");
      const u = E("select", "", null, "padding:8px;margin:3px 0;width:32%");
      UNITS.forEach((o) => { const op = E("option", "", o); op.value = o; u.append(op); });
      u.value = UNITS.includes(x.unit) ? x.unit : UNITS[0];
      const b = inp(x.buy, T("ख़रीद", "Buy"), "32%", "number");
      const s = inp(x.sell, T("बेच", "Sell"), "32%", "number");
      const note = E("div", "mut", "", "margin-top:4px");
      const del = E("button", "pill", "✖ " + T("हटाएँ", "Remove"), "margin-top:4px");
      const r = { n, v, z, u, b, s, gone: false };
      const chk = () => {
        const o = findOld(n.value, v.value || dv.value, z.value);
        r.old = o;
        if (!o) { note.textContent = n.value.trim() ? "🆕 " + T("नया सामान", "New item") : ""; note.style.color = ""; return; }
        const ob = Number(o.buyPrice) || 0, nb = Number(b.value) || 0;
        const big = ob && nb && (nb > ob * 3 || nb < ob / 3);
        note.textContent = (big ? "⚠️ " + T("भाव बहुत अलग है! ", "Price very different! ") : "♻️ ") + T("पहले से है, भाव बदलेगा", "Already saved, price will update") + " (" + T("पुराना", "old") + " " + money(ob) + ")";
        note.style.color = big ? "#d32f2f" : "";
      };
      [n, v, z, b].forEach((i) => i.addEventListener("input", () => { chk(); count(); }));
      dv.addEventListener("input", chk);
      del.onclick = () => { r.gone = true; c.remove(); count(); };
      const row = (...a) => { const d = E("div", "", null, "display:flex;gap:2%;flex-wrap:wrap"); d.append(...a); return d; };
      const lab = row(E("span", "mut", T("यूनिट", "Unit"), "width:32%"), E("span", "mut", T("ख़रीद", "Buy"), "width:32%"), E("span", "mut", T("बेच", "Sell"), "width:32%"));
      c.append(n, row(v, z), lab, row(u, b, s), note, del);
      list.append(c);
      R.push(r);
      chk();
    });
    if (!rows.length) list.append(E("div", "box", T("फ़ोटो में कोई सामान नहीं पढ़ा गया। साफ़ फ़ोटो फिर से खींचें।", "No items could be read. Take a clearer photo."), "text-align:center"));
    count();
    cancel.onclick = () => $("modal").classList.remove("on");
    save.onclick = async () => {
      const todo = R.filter((r) => !r.gone && r.n.value.trim());
      if (!todo.length) return;
      if (!confirm(todo.length + " " + T("सामान सेव करें?", "items will be saved. Continue?"))) return;
      save.disabled = true;
      let a = 0, u = 0;
      for (const r of todo) {
        const name = r.n.value.trim(), vendor = (r.v.value.trim() || dv.value.trim()), size = r.z.value.trim();
        const old = findOld(name, vendor, size);
        const nb = r.b.value === "" ? (old ? Number(old.buyPrice) || 0 : 0) : Number(r.b.value) || 0;
        const ns = r.s.value === "" ? (old ? Number(old.sellPrice) || 0 : 0) : Number(r.s.value) || 0;
        const d = { Item: name, vendor, size, unit: r.u.value, buyPrice: nb, sellPrice: ns, shop: S.shop };
        try {
          if (old) {
            await updateDoc(doc(db, "items", old.id), d);
            const ob = Number(old.buyPrice) || 0, os = Number(old.sellPrice) || 0;
            if (ob !== nb || os !== ns) await addDoc(collection(db, "history"), { Item: name, vendor, unit: d.unit, size, shop: S.shop, oldBuy: ob, newBuy: nb, oldSell: os, newSell: ns, t: Date.now() });
            u++;
          } else {
            d.t = Date.now();
            try { d.alt = /[ऀ-ॿ]/.test(name) ? toEng(name) : await toHindi(name); } catch (e) {}
            await addDoc(collection(db, "items"), d);
            a++;
          }
        } catch (e) { alert("Error: " + e.message); }
      }
      $("modal").classList.remove("on");
      alert("✔️ " + a + " " + T("नए जुड़े", "added") + ", " + u + " " + T("के भाव बदले", "updated"));
      go("pList");
    };
    $("modal").classList.add("on");
  };

  fb.onclick = () => {
    if (!KEY()) return alert(T("पहले सेटिंग में AI चाबी डालें", "First add the AI key in Settings"));
    fi.value = "";
    fi.click();
  };
  fi.onchange = async () => {
    const f = fi.files[0];
    if (!f) return;
    const box = $("modalBox");
    box.innerHTML = "";
    box.append(E("div", "", null, "text-align:center;padding:20px"));
    box.firstChild.append(E("div", "tarazu", "⚖️"), E("div", "", T("फ़ोटो पढ़ी जा रही है... (10-30 सेकंड)", "Reading photo... (10-30 seconds)")));
    $("modal").classList.add("on");
    try {
      const url = await small(f);
      const rows = await read(url);
      review(url, rows);
    } catch (e) {
      $("modal").classList.remove("on");
      alert(T("फ़ोटो नहीं पढ़ी गई: ", "Could not read photo: ") + e.message);
    }
  };
})();

/* ===== AI मॉडल सुधार + सीधा कैमरा ===== */
(function () {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const clean = (s) => String(s || "").replace(/[^\x21-\x7E]/g, "");
  if (localStorage.getItem("rlKey")) localStorage.setItem("rlKey", clean(localStorage.getItem("rlKey")));

  const of = window.fetch.bind(window);
  const swap = (u, m) => u.replace(/models\/[^:\/?]+:generateContent/, m + ":generateContent");
  window.fetch = async (url, opt) => {
    if (typeof url !== "string" || !url.includes("generativelanguage.googleapis.com")) return of(url, opt);
    opt = Object.assign({}, opt || {});
    const h = Object.assign({}, opt.headers || {});
    if (h["x-goog-api-key"]) h["x-goog-api-key"] = clean(h["x-goog-api-key"]);
    opt.headers = h;
    const gen = url.includes(":generateContent");
    const saved = localStorage.getItem("rlModel");
    if (gen && saved) url = swap(url, saved);
    let r = await of(url, opt);
    if (gen && !r.ok) {
      const j = await r.clone().json().catch(() => null);
      const msg = (j && j.error && j.error.message) || "";
      const m = /use\s+(models\/[\w.\-]+)/i.exec(msg);
      const next = m ? m[1].replace(/[.\-]+$/, "") : (!saved && /not found|no longer|not supported/i.test(msg) ? "models/gemini-3.8-flash" : "");
      if (next && !url.includes(next + ":")) {
        localStorage.setItem("rlModel", next);
        r = await of(swap(url, next), opt);
      }
    }
    return r;
  };

  const fb = [...document.querySelectorAll("#pAdd button")].find((b) => /फ़ोटो से भरें|Fill from photo/.test(b.textContent));
  const fi = document.querySelector('body > input[type="file"][accept="image/*"]');
  if (fb && fi) {
    fb.textContent = "🖼️ " + T("गैलरी से भरें", "Fill from gallery");
    fb.classList.add("btn2");
    const cam = E("button", "btn", "📷 " + T("कैमरे से भरें", "Fill from camera"), "margin:10px 0 0");
    fb.before(cam);
    cam.onclick = () => {
      if (!localStorage.getItem("rlKey")) return alert(T("पहले सेटिंग में AI चाबी डालें", "First add the AI key in Settings"));
      fi.value = "";
      fi.setAttribute("capture", "environment");
      fi.click();
      setTimeout(() => fi.removeAttribute("capture"), 1500);
    };
  }
})();

/* ===== फ़्री कोटा वाला मॉडल चुनना ===== */
(function () {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const prev = window.fetch;
  const BAD = /(omni|pro|ultra|image|tts|audio|live|embed|exp|preview)/i;
  let list = null;
  const getList = async (opt) => {
    if (list) return list;
    list = [];
    try {
      const r = await prev("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200", { headers: opt.headers });
      const j = await r.json();
      list = (j.models || [])
        .filter((m) => (m.supportedGenerationMethods || []).includes("generateContent") && /gemini-[\d.]+-flash(-lite)?$/i.test(m.name) && !BAD.test(m.name))
        .map((m) => m.name)
        .sort((a, b) => (/lite/.test(a) - /lite/.test(b)) || b.localeCompare(a, undefined, { numeric: true }));
    } catch (e) {}
    return list;
  };
  const why = async (r) => { const j = await r.clone().json().catch(() => null); return (j && j.error && j.error.message) || ""; };
  window.fetch = async (url, opt) => {
    if (typeof url !== "string" || !url.includes(":generateContent")) return prev(url, opt);
    opt = opt || {};
    const saved = localStorage.getItem("rlModel");
    const tries = [];
    if (saved && !BAD.test(saved)) tries.push(saved);
    tries.push("models/gemini-3.8-flash");
    (await getList(opt)).forEach((m) => tries.push(m));
    tries.push("models/gemini-3.8-flash-lite");
    let last = null, lastMsg = "";
    for (const m of [...new Set(tries)]) {
      localStorage.setItem("rlModel", m);
      const r = await prev(url, opt);
      if (r.ok) return r;
      const msg = await why(r);
      last = r; lastMsg = msg;
      const skip = /limit:\s*0\b/.test(msg) || /not found|no longer|not supported|unknown model/i.test(msg) || r.status === 404;
      if (!skip) break;
    }
    if (saved) localStorage.setItem("rlModel", saved); else localStorage.removeItem("rlModel");
    if (/quota|rate|exhausted/i.test(lastMsg) && !/limit:\s*0\b/.test(lastMsg)) {
      return new Response(JSON.stringify({ error: { message: T("आज की फ़्री सीमा पूरी हो गई। थोड़ी देर बाद या कल फिर कोशिश करें।", "Today's free limit is used up. Try again later or tomorrow.") } }), { status: 429, headers: { "Content-Type": "application/json" } });
    }
    if (/limit:\s*0\b/.test(lastMsg)) {
      return new Response(JSON.stringify({ error: { message: T("इस चाबी पर कोई फ़्री मॉडल नहीं मिला। स्क्रीनशॉट भेजें।", "No free model found for this key. Send a screenshot.") } }), { status: 429, headers: { "Content-Type": "application/json" } });
    }
    return last;
  };
})();

/* ===== साइज़ और नाम की समझदार पहचान ===== */
(function () {
  const U = [
    [/^(kilograms?|kilos?|kgs?|किलोग्राम|किलो|कि\.?ग्रा\.?|केजी)$/, "kg", 1000],
    [/^(grams?|grms?|gms?|gm|g|ग्राम|ग्रा\.?|जी)$/, "g", 1],
    [/^(litres?|liters?|ltrs?|lt|l|लीटर|ली\.?)$/, "l", 1000],
    [/^(millilitres?|milliliters?|ml|मिली|एमएल)$/, "ml", 1],
    [/^(pieces?|pcs?|पीस|नग)$/, "pc", 0],
    [/^(packets?|pkts?|pack|पैकेट)$/, "pkt", 0],
    [/^(dozens?|dz|दर्जन)$/, "dz", 0]
  ];
  const base = (s) => String(s || "").normalize("NFC").replace(/़/g, "").toLowerCase().replace(/\s+/g, " ").trim();
  const size = (s) => {
    let t = base(s).replace(/(\d)\s*([^\d\s.])/g, "$1 $2").replace(/([^\d\s.])(\d)/g, "$1 $2");
    const p = t.split(" ");
    for (let i = 0; i < p.length; i++) for (const [re, u, f] of U) if (re.test(p[i].replace(/\.$/, ""))) { p[i] = u; break; }
    t = p.join(" ");
    const m = /^([\d.]+) (kg|g|l|ml)$/.exec(t);
    if (m) {
      const v = parseFloat(m[1]) * ({ kg: 1000, g: 1, l: 1000, ml: 1 })[m[2]];
      return (m[2] === "kg" || m[2] === "g" ? "w" : "v") + Math.round(v);
    }
    return t.replace(/\s+/g, "");
  };
  const nameOk = (a, x) => { const n = base(a); return n && (n === base(nm(x)) || (x.alt && n === base(x.alt))); };
  const same = (n, v, z) => ITEMS.filter(mine).find((x) => nameOk(n, x) && base(v) === base(x.vendor) && size(z) === size(x.size));

  const prev = window.fetch;
  window.fetch = async (url, opt) => {
    const r = await prev(url, opt);
    if (typeof url !== "string" || !url.includes(":generateContent") || !r.ok) return r;
    try {
      const j = await r.clone().json();
      const part = j.candidates[0].content.parts.find((p) => p.text);
      const txt = part.text;
      const rows = JSON.parse(txt.replace(/^[^\[]*/, "").replace(/[^\]]*$/, ""));
      rows.forEach((row) => {
        const o = same(row.name, row.vendor, row.size) || (!row.vendor && ITEMS.filter(mine).filter((x) => nameOk(row.name, x) && size(row.size) === size(x.size)).length === 1 ? ITEMS.filter(mine).find((x) => nameOk(row.name, x) && size(row.size) === size(x.size)) : null);
        if (o) { row.name = nm(o); row.vendor = o.vendor || ""; row.size = o.size || ""; }
      });
      part.text = JSON.stringify(rows);
      return new Response(JSON.stringify(j), { status: 200, headers: { "Content-Type": "application/json" } });
    } catch (e) { return r; }
  };

  const fix = () => {
    if (typeof editId !== "undefined" && editId) return;
    const o = same($("fName").value, $("fVen").value, $("fSize").value);
    if (!o) return;
    let ch = false;
    if ($("fName").value !== nm(o)) { $("fName").value = nm(o); ch = true; }
    if ($("fVen").value !== (o.vendor || "")) { $("fVen").value = o.vendor || ""; ch = true; }
    if ($("fSize").value !== (o.size || "")) { $("fSize").value = o.size || ""; ch = true; }
    if (ch) $("fSize").dispatchEvent(new Event("input"));
  };
  ["fName", "fVen", "fSize"].forEach((id) => $(id).addEventListener("change", fix));
  $("saveItem").addEventListener("click", fix, true);
})();

/* ===== फ़ोटो: जल्दी, अंग्रेज़ी नाम, एक होलसेलर ===== */
(function () {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const shrink = (b64) => new Promise((ok) => {
    const img = new Image();
    img.onload = () => {
      const m = 1024, r = Math.min(1, m / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      ok(c.toDataURL("image/jpeg", 0.7).split(",")[1]);
    };
    img.onerror = () => ok(b64);
    img.src = "data:image/jpeg;base64," + b64;
  });
  const EXTRA = " IMPORTANT: Write every item name in English letters (Roman script), e.g. 'हल्दी' -> 'Haldi', 'माचा चाय' -> 'Macha chai'. If it matches an existing item name, use that exact existing name. " +
    "The whole photo is one bill from ONE wholesaler: find the wholesaler/shop name written on the bill and put that same name in vendor for every line (use the existing wholesaler name if it matches; leave empty if not written). Keep it short and answer quickly.";
  const prev = window.fetch;
  window.fetch = async (url, opt) => {
    if (typeof url !== "string" || !url.includes(":generateContent") || !opt || !opt.body) return prev(url, opt);
    let body;
    try { body = JSON.parse(opt.body); } catch (e) { return prev(url, opt); }
    const parts = body.contents[0].parts;
    if (parts[0] && parts[0].text && !parts[0].text.includes("IMPORTANT: Write every item name")) parts[0].text += EXTRA;
    const pic = parts.find((p) => p.inline_data);
    if (pic) pic.inline_data.data = await shrink(pic.inline_data.data);
    const plain = JSON.stringify(body);
    if (localStorage.getItem("rlNoThink")) return prev(url, Object.assign({}, opt, { body: plain }));
    body.generationConfig = Object.assign({}, body.generationConfig, { thinkingConfig: { thinkingLevel: "low" } });
    let r = await prev(url, Object.assign({}, opt, { body: JSON.stringify(body) }));
    if (!r.ok && r.status === 400) {
      const j = await r.clone().json().catch(() => null);
      if (/thinking/i.test((j && j.error && j.error.message) || "")) { localStorage.setItem("rlNoThink", "1"); r = await prev(url, Object.assign({}, opt, { body: plain })); }
    }
    return r;
  };

  const isDv = (i) => /सबका होलसेलर|Wholesaler for all/.test(i.placeholder || "");
  const isRowVen = (i) => i.closest(".card") && /^(होलसेलर|Wholesaler)$/.test(i.placeholder || "");
  new MutationObserver(() => {
    const box = $("modalBox");
    const dv = [...box.querySelectorAll("input")].find(isDv);
    if (!dv || dv.dataset.done) return;
    dv.dataset.done = "1";
    dv.placeholder = T("होलसेलर चुनें या नया नाम लिखें", "Pick wholesaler or type a new one");
    dv.style.cssText += ";border:2px solid var(--acc);font-weight:700";
    dv.before(E("label", "", "🧾 " + T("ये बिल किस होलसेलर का है?", "Whose bill is this?")));
    const rows = () => [...box.querySelectorAll("input")].filter(isRowVen);
    const cnt = {};
    rows().forEach((i) => { const v = i.value.trim(); if (v) cnt[v] = (cnt[v] || 0) + 1; });
    const top = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || "";
    const apply = () => rows().forEach((i) => { if (i.value !== dv.value.trim()) { i.value = dv.value.trim(); i.dispatchEvent(new Event("input")); } });
    dv.value = top;
    apply();
    dv.addEventListener("input", apply);
    dv.addEventListener("change", apply);
  }).observe($("modalBox"), { childList: true });
})();

/* ===== सही भाव (एक पीस का) ===== */
(function () {
  localStorage.setItem("rlNoThink", "1");
  const RULE = " PRICE RULES (very important): buy and sell must always be the price of ONE single piece/unit, never the total of a bundle or line. " +
    "Bills often show a pack count like '3P', '6P', '12 pcs', '6 Set' and a total amount; in that case buy = total amount divided by that count, rounded to 2 decimals. " +
    "If the bill has separate Rate and Amount columns, use Rate (per piece), not Amount. If MRP per piece is written, put it in sell. " +
    "Put the pack count (like '6P') in size only if it is part of the product name; otherwise keep the real pack size like '100g'. Think carefully about the numbers before answering.";
  const prev = window.fetch;
  window.fetch = (url, opt) => {
    if (typeof url === "string" && url.includes(":generateContent") && opt && typeof opt.body === "string") {
      try {
        const b = JSON.parse(opt.body);
        const p = b.contents[0].parts[0];
        if (p && p.text && !p.text.includes("PRICE RULES")) p.text += RULE;
        opt = Object.assign({}, opt, { body: JSON.stringify(b) });
      } catch (e) {}
    }
    return prev(url, opt);
  };
})();

/* ===== भीड़ होने पर अपने-आप दोबारा कोशिश ===== */
(function () {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const prev = window.fetch;
  const busy = async (r) => {
    if (r.ok) return false;
    if (r.status === 503 || r.status === 500) return true;
    const j = await r.clone().json().catch(() => null);
    return /high demand|overloaded|unavailable|try again later/i.test((j && j.error && j.error.message) || "");
  };
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
  window.fetch = async (url, opt) => {
    if (typeof url !== "string" || !url.includes(":generateContent")) return prev(url, opt);
    let r = await prev(url, opt);
    for (let i = 0; i < 2 && (await busy(r)); i++) { await wait(4000 * (i + 1)); r = await prev(url, opt); }
    if (await busy(r)) {
      const saved = localStorage.getItem("rlModel") || "";
      const alt = /lite/.test(saved) ? saved.replace(/-lite$/, "") : (saved || "models/gemini-3.8-flash") + "-lite";
      localStorage.setItem("rlModel", alt);
      const r2 = await prev(url, opt);
      if (r2.ok) return r2;
      if (saved) localStorage.setItem("rlModel", saved);
      if (await busy(r2)) return new Response(JSON.stringify({ error: { message: T("Google पर अभी बहुत भीड़ है। 5-10 मिनट बाद फिर कोशिश करें।", "Google is very busy right now. Try again in 5-10 minutes.") } }), { status: 503, headers: { "Content-Type": "application/json" } });
      return r2;
    }
    return r;
  };
})();

/* ===== बिल पीछे-पीछे पढ़ना ===== */
(function () {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const pill = E("button", "", "", "display:none;position:fixed;left:50%;transform:translateX(-50%);bottom:95px;z-index:60;border:0;border-radius:24px;padding:12px 20px;font-size:1em;font-weight:700;color:#fff;box-shadow:0 4px 14px #0005");
  document.body.append(pill);
  let wait = false, ready = false;
  const show = (txt, bg) => { pill.textContent = txt; pill.style.background = bg; pill.style.display = "block"; };
  const hide = () => { pill.style.display = "none"; wait = false; ready = false; };
  pill.onclick = () => { if (ready) { $("modal").classList.add("on"); hide(); } };
  new MutationObserver(() => {
    const box = $("modalBox");
    if (box.querySelector(".tarazu") && /फ़ोटो पढ़ी जा रही|Reading photo/.test(box.textContent)) {
      wait = true; ready = false;
      setTimeout(() => { if (wait && !ready) $("modal").classList.remove("on"); }, 50);
      show("⏳ " + T("बिल पढ़ा जा रहा है... आप काम जारी रखें", "Reading bill... keep working"), "#555");
      return;
    }
    if (wait && /जाँचें और ठीक करें|Check and correct/.test(box.textContent)) {
      ready = true; wait = false;
      setTimeout(() => $("modal").classList.remove("on"), 0);
      const n = box.querySelectorAll(".card").length;
      show("✅ " + T("बिल तैयार है", "Bill ready") + " (" + n + ") — " + T("देखें", "Open"), "#2e7d32");
      try { navigator.vibrate && navigator.vibrate([150, 80, 150]); } catch (e) {}
    }
  }).observe($("modalBox"), { childList: true, subtree: true });
  const a = window.alert;
  window.alert = (m) => { if (/फ़ोटो नहीं पढ़ी|Could not read photo/.test(String(m))) hide(); return a(m); };
})();

/* ===== तेज़ पढ़ना: छपा बिल / हाथ का पर्चा ===== */
(function () {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const mode = () => localStorage.getItem("rlMode") || "print";
  const cam = [...document.querySelectorAll("#pAdd button")].find((b) => /कैमरे से भरें|Fill from camera/.test(b.textContent));
  if (cam) {
    const row = E("div", "row", null, "margin-top:10px");
    const mk = (v, t) => {
      const b = E("button", "pill", t, "flex:1;padding:10px");
      b.onclick = () => { localStorage.setItem("rlMode", v); paint(); };
      row.append(b);
      return b;
    };
    const p1 = mk("print", "🖨️ " + T("छपा बिल (तेज़)", "Printed bill (fast)"));
    const p2 = mk("hand", "✍️ " + T("हाथ का पर्चा", "Handwritten"));
    const paint = () => { p1.classList.toggle("on", mode() === "print"); p2.classList.toggle("on", mode() === "hand"); };
    paint();
    cam.before(row);
  }

  const crop = (b64, parts) => new Promise((ok) => {
    const img = new Image();
    img.onload = () => {
      const w = img.width, h = img.height;
      if (parts < 2 || h < w * 1.2) return ok([b64]);
      const step = h / parts, lap = Math.round(step * 0.1), out = [];
      for (let i = 0; i < parts; i++) {
        const y0 = Math.max(0, Math.round(i * step) - lap), y1 = Math.min(h, Math.round((i + 1) * step) + lap);
        const c = document.createElement("canvas");
        c.width = w; c.height = y1 - y0;
        c.getContext("2d").drawImage(img, 0, y0, w, y1 - y0, 0, 0, w, y1 - y0);
        out.push(c.toDataURL("image/jpeg", 0.85).split(",")[1]);
      }
      ok(out);
    };
    img.onerror = () => ok([b64]);
    img.src = "data:image/jpeg;base64," + b64;
  });
  const rowsOf = async (r) => {
    const j = await r.json();
    const t = j.candidates[0].content.parts.map((p) => p.text || "").join("");
    const a = JSON.parse(t.replace(/^[^\[]*/, "").replace(/[^\]]*$/, ""));
    return Array.isArray(a) ? a : [];
  };
  const pack = (rows) => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(rows) }] } }] }), { status: 200, headers: { "Content-Type": "application/json" } });

  const prev = window.fetch;
  const call = async (url, opt, body, fast) => {
    const b = JSON.parse(JSON.stringify(body));
    if (fast && !localStorage.getItem("rlNoLvl")) b.generationConfig = Object.assign({}, b.generationConfig, { thinkingConfig: { thinkingLevel: "low" } });
    let r = await prev(url, Object.assign({}, opt, { body: JSON.stringify(b) }));
    if (!r.ok && r.status === 400 && fast) {
      const j = await r.clone().json().catch(() => null);
      if (/thinking/i.test((j && j.error && j.error.message) || "")) {
        localStorage.setItem("rlNoLvl", "1");
        delete b.generationConfig.thinkingConfig;
        r = await prev(url, Object.assign({}, opt, { body: JSON.stringify(b) }));
      }
    }
    return r;
  };

  window.fetch = async (url, opt) => {
    if (typeof url !== "string" || !url.includes(":generateContent") || !opt || typeof opt.body !== "string") return prev(url, opt);
    let body;
    try { body = JSON.parse(opt.body); } catch (e) { return prev(url, opt); }
    const t0 = Date.now();
    const done = (r) => { window.__readSec = Math.round((Date.now() - t0) / 1000); return r; };
    if (mode() === "print") {
      body.contents[0].parts[0].text += " This is a clearly PRINTED computer bill: read it directly, quickly, without long reasoning.";
      return done(await call(url, opt, body, true));
    }
    const pic = body.contents[0].parts.find((p) => p.inline_data);
    const strips = pic ? await crop(pic.inline_data.data, 2) : [];
    if (strips.length < 2) return done(await call(url, opt, body, false));
    try {
      const res = await Promise.all(strips.map((s, i) => {
        const b = JSON.parse(JSON.stringify(body));
        b.contents[0].parts[0].text += " NOTE: this image is part " + (i + 1) + " of " + strips.length + " of one handwritten list (cut from top to bottom, edges overlap). Read only lines that are fully visible in this part.";
        b.contents[0].parts.find((p) => p.inline_data).inline_data.data = s;
        return call(url, opt, b, false);
      }));
      if (res.some((r) => !r.ok)) throw new Error("part failed");
      const all = [], seen = new Set();
      for (const r of res) for (const x of await rowsOf(r)) {
        const k = String(x.name || "").trim().toLowerCase() + "|" + (x.buy == null ? "" : x.buy) + "|" + String(x.size || "").trim().toLowerCase();
        if (!seen.has(k)) { seen.add(k); all.push(x); }
      }
      return done(pack(all));
    } catch (e) {
      return done(await call(url, opt, body, false));
    }
  };

  new MutationObserver(() => {
    const box = $("modalBox");
    if (!window.__readSec || box.querySelector(".rlsec") || !/जाँचें और ठीक करें|Check and correct/.test(box.textContent)) return;
    const h = box.querySelector("h3");
    if (h) h.after(E("div", "mut rlsec", "⏱️ " + T("पढ़ने में ", "Read in ") + window.__readSec + T(" सेकंड लगे", " seconds")));
    window.__readSec = 0;
  }).observe($("modalBox"), { childList: true, subtree: true });
})();

/* ===== छपा बिल पहले lite से + दोबारा पढ़ो + कई फ़ोटो ===== */
(function () {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const fi = document.querySelector('body > input[type="file"][accept="image/*"]');
  const pill = [...document.querySelectorAll("body > button")].find((b) => b.style.position === "fixed");
  if (!fi || !pill) return;
  fi.multiple = true;
  const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const until = async (fn, ms) => { const t = Date.now(); while (!fn()) { if (Date.now() - t > (ms || 300000)) return false; await sleep(300); } return true; };
  const lite = (m) => (m || "models/gemini-3.8-flash").replace(/-lite$/, "") + "-lite";
  const bad = async (r) => {
    try {
      const j = await r.clone().json();
      const t = j.candidates[0].content.parts.map((p) => p.text || "").join("");
      const a = JSON.parse(t.replace(/^[^\[]*/, "").replace(/[^\]]*$/, ""));
      if (!a.length) return true;
      const nob = a.filter((x) => x.buy == null || x.buy === "" || isNaN(Number(x.buy))).length;
      return nob > a.length * 0.3 || a.some((x) => String(x.name || "").trim().length < 2);
    } catch (e) { return true; }
  };
  const cache = {};
  window.__q = null;
  const prev = window.fetch;
  window.fetch = async (url, opt) => {
    if (typeof url !== "string" || !url.includes(":generateContent")) return prev(url, opt);
    const q = window.__q;
    if (q && q.mode === "show" && cache[q.idx]) return new Response(cache[q.idx], { status: 200, headers: { "Content-Type": "application/json" } });
    const full = window.__forceFull; window.__forceFull = 0;
    let r;
    if (!full && (localStorage.getItem("rlMode") || "print") === "print") {
      const saved = localStorage.getItem("rlModel");
      localStorage.setItem("rlModel", lite(saved));
      try { r = await prev(url, opt); } finally { if (saved) localStorage.setItem("rlModel", saved); else localStorage.removeItem("rlModel"); }
      if (!r.ok || (await bad(r))) r = await prev(url, opt);
    } else r = await prev(url, opt);
    if (q && r.ok) cache[q.idx] = await r.clone().text();
    return r;
  };

  const setFile = (f) => { const dt = new DataTransfer(); dt.items.add(f); fi.files = dt.files; };
  const readyNow = () => pill.textContent.includes("✅");
  const failNow = () => pill.style.display === "none";
  const openReview = () => { $("modal").classList.add("on"); pill.style.display = "none"; };

  new MutationObserver(() => {
    const box = $("modalBox");
    if (box.querySelector(".rlre") || !/जाँचें और ठीक करें|Check and correct/.test(box.textContent)) return;
    const h = box.querySelector("h3");
    if (!h) return;
    const re = E("button", "btn btn2 rlre", "🔍 " + T("ठीक से दोबारा पढ़ो", "Read again carefully"), "margin:6px 0");
    re.onclick = async () => {
      window.__rereading = 1;
      $("modal").classList.remove("on");
      window.__forceFull = 1;
      if (window.__q) window.__q.mode = "reread";
      pill.textContent = "";
      fi.onchange();
      await sleep(300);
      await until(() => readyNow() || failNow());
      if (readyNow()) openReview();
      if (window.__q) window.__q.mode = "show";
      window.__rereading = 0;
    };
    const tag = window.__q ? E("div", "", "🧾 " + T("बिल ", "Bill ") + (window.__q.idx + 1) + " / " + window.__q.n, "font-weight:700;color:var(--acc)") : null;
    (box.querySelector(".rlsec") || h).after(re);
    if (tag) h.before(tag);
  }).observe($("modalBox"), { childList: true, subtree: true });

  const runQueue = async (files) => {
    const n = files.length, ok = [];
    const oldClick = pill.onclick;
    pill.onclick = () => {};
    for (let i = 0; i < n; i++) {
      window.__q = { mode: "read", idx: i, n };
      setFile(files[i]);
      pill.textContent = "";
      fi.onchange();
      await sleep(300);
      pill.style.display = "block"; pill.style.background = "#555";
      pill.textContent = "⏳ " + T("बिल ", "Bill ") + (i + 1) + "/" + n + T(" पढ़ा जा रहा है...", " being read...");
      await until(() => readyNow() || failNow());
      $("modal").classList.remove("on");
      if (cache[i]) ok.push(i);
    }
    window.__q = null;
    if (!ok.length) { pill.style.display = "none"; pill.onclick = oldClick; return; }
    pill.style.display = "block"; pill.style.background = "#2e7d32";
    pill.textContent = "✅ " + ok.length + "/" + n + T(" बिल तैयार — देखें", " bills ready — Open");
    try { navigator.vibrate && navigator.vibrate([150, 80, 150]); } catch (e) {}
    pill.onclick = async () => {
      pill.onclick = () => {};
      for (const i of ok) {
        window.__q = { mode: "show", idx: i, n };
        setFile(files[i]);
        pill.textContent = "";
        fi.onchange();
        await sleep(300);
        await until(() => readyNow() || failNow(), 30000);
        if (!readyNow()) continue;
        openReview();
        await sleep(500);
        await until(() => !$("modal").classList.contains("on") && !window.__rereading, 3600000);
        await sleep(800);
      }
      window.__q = null;
      pill.style.display = "none";
      pill.onclick = oldClick;
    };
  };
  fi.addEventListener("change", (e) => {
    if (fi.files.length > 1) { e.stopImmediatePropagation(); runQueue([...fi.files]); }
  }, true);
})();

/* ===== बिलों की लाइन (queue), भीड़ में इंतज़ार, गैलरी फ़ोटो, सामान की फ़ोटो, खोज ✖ ===== */
(function () {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const fi = document.querySelector('body > input[type="file"][accept="image/*"]');
  const pill = [...document.querySelectorAll("body > button")].find((b) => b.style.position === "fixed");
  const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const until = async (fn, ms) => { const t = Date.now(); while (!fn()) { if (Date.now() - t > (ms || 300000)) return false; await sleep(300); } return true; };
  const modalOn = () => $("modal").classList.contains("on");

  const load = async (file) => {
    let src;
    try { src = await createImageBitmap(file); } catch (e) {
      src = await new Promise((ok, bad) => {
        const fr = new FileReader();
        fr.onload = () => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => bad(new Error("x")); im.src = fr.result; };
        fr.onerror = () => bad(new Error("x"));
        fr.readAsDataURL(file);
      });
    }
    return src;
  };
  const toJpeg = async (file, max, q) => {
    const src = await load(file);
    const r = Math.min(1, max / Math.max(src.width, src.height));
    const c = document.createElement("canvas");
    c.width = Math.round(src.width * r); c.height = Math.round(src.height * r);
    c.getContext("2d").drawImage(src, 0, 0, c.width, c.height);
    const data = c.toDataURL("image/jpeg", q);
    const blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", q));
    return { data, file: new File([blob], "bill.jpg", { type: "image/jpeg" }) };
  };

  if (fi && pill) {
    const Q = [];
    let shown = null, session = false, busyMsg = "";
    const prev = window.fetch;
    window.fetch = async (url, opt) => {
      if (window.__show17 && typeof url === "string" && url.includes(":generateContent")) {
        const t = window.__show17; window.__show17 = null;
        return new Response(t, { status: 200, headers: { "Content-Type": "application/json" } });
      }
      return prev(url, opt);
    };
    const prompt = () => {
      const names = [...new Set(ITEMS.filter(mine).map(nm))].slice(0, 300).join(", ");
      const vens = [...new Set(ITEMS.filter(mine).map((x) => x.vendor).filter(Boolean))].join(", ");
      return "This photo is a handwritten or printed price list from an Indian grocery (pansari) shop, in Hindi and/or English. " +
        "Read every item line. For each line return: name (item name exactly as written), vendor (wholesaler name if written, else empty), size (pack/quantity like '1 किलो', '500g', else empty), " +
        "unit (one of: " + UNITS.join(", ") + "; pick the closest, default किलो), buy (purchase price number or null), sell (selling price number or null), unsure (true if any part of this line was hard to read). " +
        "If a line has only one price, put it in buy. Never invent items. Prefer these existing item names when the written name clearly means the same thing: " + names + ". Existing wholesalers: " + vens + ". " +
        "Return only a JSON array.";
    };
    const paint = () => {
      if (shown || window.__rereading) return;
      const ready = Q.filter((x) => x.st === "ready").length, wait = Q.filter((x) => x.st === "wait" || x.st === "read").length;
      if (!ready && !wait) { pill.style.display = "none"; session = false; return; }
      pill.style.display = "block";
      if (ready) {
        pill.style.background = "#2e7d32";
        pill.textContent = "✅ " + ready + T(" बिल तैयार — देखें", " bill(s) ready — Open") + (wait ? " • ⏳ " + wait : "");
      } else {
        pill.style.background = "#555";
        pill.textContent = "⏳ " + (busyMsg || T("बिल पढ़ा जा रहा है", "Reading bill")) + " (" + wait + ")" + T("... आप काम जारी रखें", "... keep working");
      }
    };
    let reading = false;
    const reader = async () => {
      if (reading) return;
      reading = true;
      for (;;) {
        const it = Q.find((x) => x.st === "wait");
        if (!it) break;
        it.st = "read"; busyMsg = ""; paint();
        let tries = 0;
        for (;;) {
          const t0 = Date.now();
          let r, msg = "";
          try {
            const url = "https://generativelanguage.googleapis.com/v1beta/" + (localStorage.getItem("rlModel") || "models/gemini-3.8-flash") + ":generateContent";
            r = await window.fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": localStorage.getItem("rlKey") || "" },
              body: JSON.stringify({ contents: [{ parts: [{ text: prompt() }, { inline_data: { mime_type: "image/jpeg", data: it.data.split(",")[1] } }] }], generationConfig: { responseMimeType: "application/json", temperature: 0 } }) });
            if (!r.ok) { const j = await r.clone().json().catch(() => null); msg = (j && j.error && j.error.message) || ("HTTP " + r.status); }
          } catch (e) { msg = e.message || "network"; }
          if (r && r.ok) { it.text = await r.text(); it.sec = Math.round((Date.now() - t0) / 1000); it.st = "ready"; break; }
          const busy = (r && (r.status === 503 || r.status === 500)) || /busy|भीड़|high demand|overloaded|unavailable|network|Failed to fetch/i.test(msg);
          if (busy && tries < 15) {
            tries++;
            for (let s = 60; s > 0; s -= 5) { busyMsg = T("Google पर भीड़ है, ", "Google busy, retry in ") + s + T(" सेकंड में फिर कोशिश", "s"); paint(); await sleep(window.__busyWait || 5000); }
            busyMsg = ""; continue;
          }
          it.st = "fail"; busyMsg = "";
          alert(T("फ़ोटो नहीं पढ़ी गई: ", "Could not read photo: ") + msg);
          break;
        }
        paint();
        if (session && !shown && !modalOn()) next();
      }
      reading = false;
      paint();
    };
    const next = async () => {
      const it = Q.find((x) => x.st === "ready");
      if (!it || shown) { paint(); return; }
      shown = it; session = true;
      const dt = new DataTransfer(); dt.items.add(it.file); fi.files = dt.files;
      window.__show17 = it.text; window.__readSec = it.sec; window.__q = null;
      pill.textContent = "";
      fi.onchange();
      await sleep(300);
      await until(() => pill.textContent.includes("✅") || pill.style.display === "none", 30000);
      if (!pill.textContent.includes("✅")) { it.st = "fail"; shown = null; paint(); return; }
      const total = Q.length, pos = Q.indexOf(it) + 1;
      const h = $("modalBox").querySelector("h3");
      if (h && !$("modalBox").querySelector(".rlq")) h.before(E("div", "rlq", "🧾 " + T("बिल ", "Bill ") + pos + " / " + total, "font-weight:700;color:var(--acc)"));
      $("modal").classList.add("on");
      pill.style.display = "none";
      await sleep(500);
      await until(() => !modalOn() && !window.__rereading, 3600000);
      it.st = "done"; shown = null;
      await sleep(700);
      if (Q.some((x) => x.st === "ready")) next(); else paint();
    };
    pill.onclick = () => { if (!shown) next(); };
    const add = async (files) => {
      for (const f of files) {
        try { const j = await toJpeg(f, 1600, 0.85); Q.push({ file: j.file, data: j.data, st: "wait" }); }
        catch (e) { alert(T("ये फ़ोटो नहीं खुली। कैमरे से नई फ़ोटो खींचें, या फ़ोटो का स्क्रीनशॉट लेकर वो डालें।", "This photo could not be opened. Take a new photo with the camera, or use a screenshot of it.")); }
      }
      paint();
      reader();
    };
    window.addEventListener("change", (e) => {
      if (e.target !== fi || !fi.files.length) return;
      e.stopImmediatePropagation(); e.stopPropagation();
      add([...fi.files]);
    }, true);
  }

  /* ---- सामान की फ़ोटो (मर्ज़ी से) ---- */
  let pimg = null;
  const pv = E("img", "", null, "display:none;width:90px;height:90px;object-fit:cover;border-radius:12px;margin-right:8px");
  const pb = E("button", "btn btn2", "📷 " + T("सामान की फ़ोटो (मर्ज़ी से)", "Item photo (optional)"), "margin:0;flex:1");
  const px = E("button", "pill", "✖", "display:none");
  const pin = E("input"); pin.type = "file"; pin.accept = "image/*"; pin.style.display = "none";
  const prow = E("div", "row", null, "margin-top:12px");
  prow.append(pv, pb, px, pin);
  $("saveItem").before(prow);
  const setP = (d) => { pimg = d; pv.src = d || ""; pv.style.display = px.style.display = d ? "" : "none"; };
  pb.onclick = () => { pin.value = ""; pin.click(); };
  px.onclick = () => setP("");
  pin.onchange = async () => {
    if (!pin.files[0]) return;
    try { setP((await toJpeg(pin.files[0], 320, 0.7)).data); }
    catch (e) { alert(T("ये फ़ोटो नहीं खुली", "Could not open this photo")); }
  };
  new MutationObserver(() => {
    if (typeof editId !== "undefined" && editId) { const x = ITEMS.find((i) => i.id === editId); setP(x && x.img ? x.img : null); }
    else setP(null);
  }).observe($("addTitle"), { childList: true, characterData: true, subtree: true });
  const k = (s) => String(s || "").trim().toLowerCase();
  $("saveItem").addEventListener("click", () => {
    if (pimg === null) return;
    const want = pimg, n = k($("fName").value), v = k($("fVen").value), z = k($("fSize").value), eid = (typeof editId !== "undefined" && editId) || null;
    if (!n) return;
    (async () => {
      for (let i = 0; i < 40; i++) {
        await sleep(500);
        const x = eid ? ITEMS.find((it) => it.id === eid) : ITEMS.filter(mine).find((it) => k(nm(it)) === n && k(it.vendor) === v && k(it.size) === z);
        if (x) { if ((x.img || "") !== want) await updateDoc(doc(db, "items", x.id), { img: want }).catch(() => {}); return; }
      }
    })();
  }, true);

  const visible = () => {
    let a = ITEMS.filter(mine);
    if (curVen) a = a.filter((x) => (x.vendor || "—") === curVen);
    if (window.catFilter) a = window.catFilter(a);
    const q = $("q").value.trim().toLowerCase();
    if (q) a = a.filter((x) => (nm(x) + " " + (x.alt || "") + " " + (x.vendor || "") + " " + (x.size || "")).toLowerCase().includes(q));
    const srt = { az: (p, r) => nm(p).localeCompare(nm(r)), new: (p, r) => (r.t || 0) - (p.t || 0), old: (p, r) => (p.t || 0) - (r.t || 0) };
    return a.sort(srt[S.sort] || srt.az);
  };
  const oldR = render;
  render = function () {
    oldR();
    const cards = [...$("list").querySelectorAll(".card")], a = visible();
    if (cards.length !== a.length) return;
    cards.forEach((c, i) => {
      if (!a[i].img) return;
      const im = E("img", "", null, "width:56px;height:56px;object-fit:cover;border-radius:10px;flex:none;align-self:center");
      im.src = a[i].img;
      c.prepend(im);
    });
  };
  const oldS = window.openSheet;
  window.openSheet = (x) => {
    oldS(x);
    if (x.img) { const im = E("img", "", null, "width:100%;max-height:260px;object-fit:contain;border-radius:12px;margin-bottom:8px"); im.src = x.img; $("sheetBox").prepend(im); }
  };
  render();

  /* ---- खोज में ✖ ---- */
  const q = $("q");
  const cx = E("button", "", "✖", "display:none;flex:none;margin-left:-52px;width:40px;height:40px;border:0;border-radius:50%;background:#8883;color:var(--tx);font-size:16px;z-index:1");
  q.after(cx);
  q.style.paddingRight = "48px";
  const sx = () => (cx.style.display = q.value ? "block" : "none");
  q.addEventListener("input", sx);
  setInterval(sx, 800);
  cx.onclick = (e) => { e.preventDefault(); q.value = ""; q.blur(); sx(); render(); };
})();
/* ===== फ़ोन के अंदर पढ़ना (बिना Google) + Google को कम बार पूछना ===== */
(function () {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const pill = [...document.querySelectorAll("body > button")].find((b) => b.style.position === "fixed");
  const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const say = (t, bg) => { if (!pill) return; pill.style.display = "block"; pill.style.background = bg || "#555"; pill.textContent = t; };
  const mode = () => localStorage.getItem("rlMode") || "print";

  /* ---- तीसरा बटन: फ़ोन से पढ़ो ---- */
  const p1 = [...document.querySelectorAll("#pAdd button")].find((b) => /छपा बिल|Printed bill/.test(b.textContent));
  if (p1) {
    const row = p1.parentNode;
    const r2 = E("div", "row", null, "margin-top:8px");
    const p3 = E("button", "pill", "📱 " + T("फ़ोन से पढ़ो (बिना Google)", "Read on phone (no Google)"), "flex:1;padding:10px");
    r2.append(p3);
    row.after(r2);
    const paint3 = () => {
      p3.classList.toggle("on", mode() === "phone");
      if (mode() === "phone") row.querySelectorAll("button").forEach((b) => b.classList.remove("on"));
    };
    p3.onclick = () => { localStorage.setItem("rlMode", "phone"); paint3(); };
    row.addEventListener("click", () => setTimeout(paint3, 0));
    paint3();
  }

  /* ---- Tesseract लाना (पहली बार नेट चाहिए) ---- */
  let worker = null, pct = "";
  const getWorker = async () => {
    if (worker) return worker;
    if (!window.Tesseract) {
      await new Promise((ok, bad) => {
        const s = document.createElement("script");
        s.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";
        s.onload = ok; s.onerror = () => bad(new Error(T("पढ़ने वाला सिस्टम डाउनलोड नहीं हुआ। पहली बार नेट चालू रखें।", "Could not download the reader. Keep internet on the first time.")));
        document.head.append(s);
      });
    }
    say("⬇️ " + T("पढ़ने वाली भाषा-फ़ाइल आ रही है (सिर्फ़ पहली बार)...", "Downloading language file (first time only)..."));
    const w = await Tesseract.createWorker("eng+hin", 1, {
      logger: (m) => { if (m && m.status === "recognizing text") { pct = Math.round((m.progress || 0) * 100) + "%"; say("📱 " + T("फ़ोन बिल पढ़ रहा है ", "Phone reading bill ") + pct); } }
    });
    await w.setParameters({ tessedit_pageseg_mode: "6", preserve_interword_spaces: "1" });
    worker = w;
    return worker;
  };

  /* ---- फ़ोटो साफ़ करना: काला-सफ़ेद, तेज़ ---- */
  const prep = (b64) => new Promise((ok) => {
    const im = new Image();
    im.onload = () => {
      const r = Math.min(2, 2000 / Math.max(im.width, im.height));
      const c = document.createElement("canvas");
      c.width = Math.round(im.width * r); c.height = Math.round(im.height * r);
      const g = c.getContext("2d");
      g.drawImage(im, 0, 0, c.width, c.height);
      const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
      for (let i = 0; i < p.length; i += 4) {
        let v = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2];
        v = Math.max(0, Math.min(255, (v - 128) * 1.6 + 140));
        p[i] = p[i + 1] = p[i + 2] = v;
      }
      g.putImageData(d, 0, 0);
      ok(c.toDataURL("image/png"));
    };
    im.onerror = () => ok("data:image/jpeg;base64," + b64);
    im.src = "data:image/jpeg;base64," + b64;
  });

  /* ---- लाइन से नाम, साइज़, भाव निकालना ---- */
  const DEV = "०१२३४५६७८९";
  const digits = (s) => s.replace(/[०-९]/g, (d) => DEV.indexOf(d));
  const SZ = /(\d+(?:\.\d+)?)\s*(kgs?|kg|gms?|gm|grams?|g|ltrs?|ltr|lt|l|ml|किलो|ग्राम|लीटर|मिली)(?![a-z\u0900-\u097f])/i;
  const SKIP = /(total|sub ?total|grand|g\.?s\.?t|cgst|sgst|igst|tax|invoice|bill no|date|phone|mob|gstin|amount|round|discount|balance|thank|कुल|योग|दिनांक|मोबाइल|बिल)/i;
  const lev = (a, b) => {
    const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  };
  const key = (s) => String(s || "").toLowerCase().replace(/[^a-z\u0900-\u097f]/g, "");
  const known = (name) => {
    const k = key(name);
    if (k.length < 3) return null;
    let best = null, bd = 99;
    for (const x of ITEMS.filter(mine)) for (const c of [nm(x), x.alt, x.name]) {
      const kc = key(c);
      if (!kc) continue;
      const dd = lev(k, kc) / Math.max(k.length, kc.length);
      if (dd < bd) { bd = dd; best = x; }
    }
    return bd <= 0.25 ? best : null;
  };
  const near = (a, b) => Math.abs(a - b) <= Math.max(1, b * 0.02);
  const parse = (text) => {
    const out = [];
    for (let line of text.split("\n")) {
      line = digits(line).replace(/[|_=~“”"'।॥]/g, " ").replace(/(\d),(\d{3})/g, "$1$2").replace(/(\d)\s*[,]\s*(\d{2})\b/g, "$1.$2").replace(/\s+/g, " ").trim();
      if (line.length < 4 || SKIP.test(line)) continue;
      let size = "";
      const sm = SZ.exec(line);
      if (sm) { size = sm[1] + " " + sm[2]; line = line.replace(sm[0], " "); }
      const nums = [], name = [];
      line.split(" ").filter(Boolean).forEach((w) => {
        const n = w.replace(/^[^\d]+|[^\d.]+$/g, "");
        const isWord = /[a-z\u0900-\u097f]/i.test(w);
        if (!isWord && /^\d+(\.\d+)?$/.test(n)) { if (name.length) nums.push(parseFloat(n)); }
        else if (isWord && !nums.length) name.push(w);
      });
      if (!name.length || !nums.length) continue;
      const nameTxt = name.join(" ").trim();
      if (key(nameTxt).length < 2) continue;
      let buy = null, sell = null, unsure = true;
      const L = nums.length;
      if (L >= 3 && near(nums[L - 3] * nums[L - 2], nums[L - 1])) { buy = nums[L - 2]; unsure = false; }
      else if (L >= 2) {
        const b = nums[L - 2], c = nums[L - 1];
        if (near(b, c)) { buy = c; unsure = false; }
        else if (c > b && c <= b * 1.6) { buy = b; sell = c; }
        else buy = c;
      } else buy = nums[0];
      const o = known(nameTxt);
      out.push({ name: o ? nm(o) : nameTxt, vendor: o ? (o.vendor || "") : "", size: o && !size ? (o.size || "") : size, unit: o ? (o.unit || "किलो") : "किलो", buy, sell, unsure });
    }
    return out;
  };
  window.__rlParse = parse;

  /* ---- Google को कम बार पूछना: बीच में रुकना ---- */
  let lastAt = 0, gap = 0;
  const prev = window.fetch;
  window.fetch = async (url, opt) => {
    if (typeof url !== "string" || !url.includes(":generateContent") || window.__show17) return prev(url, opt);
    if (mode() === "phone") {
      const t0 = Date.now();
      try {
        const body = JSON.parse(opt.body);
        const pic = body.contents[0].parts.find((p) => p.inline_data);
        const w = await getWorker();
        say("📱 " + T("फ़ोन बिल पढ़ रहा है...", "Phone reading bill..."));
        const res = await w.recognize(await prep(pic.inline_data.data));
        const rows = parse((res && res.data && res.data.text) || "");
        window.__readSec = Math.round((Date.now() - t0) / 1000);
        if (!rows.length) throw new Error(T("बिल में कोई लाइन समझ नहीं आई। फ़ोटो सीधी और पास से, रोशनी में खींचें।", "No lines understood. Take the photo straight, close and in good light."));
        return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(rows) }] } }] }), { status: 200, headers: { "Content-Type": "application/json" } });
      } catch (e) {
        return new Response(JSON.stringify({ error: { message: e.message || "OCR" } }), { status: 400, headers: { "Content-Type": "application/json" } });
      }
    }
    for (;;) {
      const left = lastAt + gap - Date.now();
      if (left <= 0) break;
      say("⏳ " + T("Google की सीमा: ", "Google limit: ") + Math.ceil(left / 1000) + T(" सेकंड रुककर पूछेंगे", "s wait"));
      await sleep(Math.min(left, window.__gapTick || 1000));
    }
    if (gap > 15000) window.__forceFull = 1;
    lastAt = Date.now();
    let r = await prev(url, opt);
    if (r.ok) { gap = 15000; return r; }
    const j = await r.clone().json().catch(() => null);
    const msg = (j && j.error && j.error.message) || "";
    if (r.status === 429 || r.status === 503 || r.status === 500 || /quota|rate|exhausted|सीमा|भीड़|busy|high demand/i.test(msg)) {
      gap = 75000;
      r = new Response(JSON.stringify({ error: { message: T("Google पर भीड़ / सीमा भरी", "Google busy / limit reached") } }), { status: 503, headers: { "Content-Type": "application/json" } });
    }
    return r;
  };
})();
/* ===== फ़ोन वाला बटन हटाना + आज की Google गिनती ===== */
(function () {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const LIMIT = 20;

  /* ---- फ़ोन वाला बटन हटाना ---- */
  const ph = [...document.querySelectorAll("#pAdd button")].find((b) => /फ़ोन से पढ़ो|Read on phone/.test(b.textContent));
  if (ph) (ph.parentNode.classList.contains("row") ? ph.parentNode : ph).remove();
  if (localStorage.getItem("rlMode") === "phone") {
    localStorage.setItem("rlMode", "print");
    const p1 = [...document.querySelectorAll("#pAdd button")].find((b) => /छपा बिल|Printed bill/.test(b.textContent));
    if (p1) p1.click();
  }

  /* ---- गिनती: Google का दिन (अमेरिका का समय) ---- */
  const day = () => { try { return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date()); } catch (e) { return new Date(Date.now() - 8 * 3600000).toISOString().slice(0, 10); } };
  const get = () => { let c = {}; try { c = JSON.parse(localStorage.getItem("rlCount") || "{}"); } catch (e) {} if (c.d !== day()) c = { d: day(), f: 0, l: 0 }; return c; };
  const bump = (lite) => { const c = get(); c[lite ? "l" : "f"]++; localStorage.setItem("rlCount", JSON.stringify(c)); paint(); };
  try { performance.setResourceTimingBufferSize(1000); } catch (e) {}
  try {
    new PerformanceObserver((list) => {
      list.getEntries().forEach((en) => {
        const m = /models\/([^:\/?]+):generateContent/.exec(en.name || "");
        if (m && /generativelanguage/.test(en.name)) bump(/lite/.test(m[1]));
      });
    }).observe({ type: "resource", buffered: false });
  } catch (e) {}

  /* ---- जोड़ें पेज पर गिनती दिखाना ---- */
  const box = E("div", "mut", "", "margin:8px 4px 0;font-weight:700;text-align:center");
  const cam = [...document.querySelectorAll("#pAdd button")].find((b) => /कैमरे से भरें|Fill from camera/.test(b.textContent));
  if (cam) cam.before(box);
  const paint = () => {
    const c = get(), left = Math.max(0, LIMIT - c.f);
    box.style.color = left <= 3 ? "#c62828" : "";
    box.textContent = "🔢 " + T("आज Google से पढ़ाई: ", "Google reads today: ") + c.f + " / " + LIMIT +
      T(" (बचे " + left + ")", " (" + left + " left)") + (c.l ? " • lite " + c.l : "") +
      T(" — दोपहर 1:30 बजे फिर 0", " — resets 1:30 PM");
  };
  paint();
  setInterval(paint, 30000);

  /* ---- हाथ का पर्चा: दो टुकड़ों की जगह एक ही बार भेजना ---- */
  const widen = (b64) => new Promise((ok) => {
    const im = new Image();
    im.onload = () => {
      if (im.height < im.width * 1.2) return ok(b64);
      const c = document.createElement("canvas");
      c.width = Math.ceil(im.height / 1.15); c.height = im.height;
      const g = c.getContext("2d");
      g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
      g.drawImage(im, 0, 0);
      ok(c.toDataURL("image/jpeg", 0.9).split(",")[1]);
    };
    im.onerror = () => ok(b64);
    im.src = "data:image/jpeg;base64," + b64;
  });

  /* ---- सीमा पूरी हो तो बार-बार न पूछना ---- */
  let fails = 0;
  const stop = () => new Response(JSON.stringify({ error: { message: T("आज की Google सीमा (" + LIMIT + " बार) पूरी हो गई। दोपहर 1:30 बजे के बाद फिर चलेगा।", "Today's Google limit (" + LIMIT + ") is used up. It works again after 1:30 PM.") } }), { status: 400, headers: { "Content-Type": "application/json" } });
  const prev = window.fetch;
  window.fetch = async (url, opt) => {
    if (typeof url !== "string" || !url.includes(":generateContent") || window.__show17) return prev(url, opt);
    if (get().f >= LIMIT || fails >= 4) { if (get().f < LIMIT) fails = 0; return stop(); }
    if ((localStorage.getItem("rlMode") || "print") === "hand" && opt && typeof opt.body === "string") {
      try {
        const b = JSON.parse(opt.body);
        const pic = b.contents[0].parts.find((p) => p.inline_data);
        if (pic) { pic.inline_data.data = await widen(pic.inline_data.data); opt = Object.assign({}, opt, { body: JSON.stringify(b) }); }
      } catch (e) {}
    }
    const r = await prev(url, opt);
    if (r.ok) { fails = 0; return r; }
    if (r.status === 503 || r.status === 429) { fails++; if (fails >= 4) return stop(); }
    return r;
  };
})();
/* ===== बिना नेट के खुलना + बैकअप / वापस लाना ===== */
(function () {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const box = E("div", "box");
  box.append(E("h3", "", "💾 " + T("बैकअप और बिना नेट", "Backup and offline"), "margin:0 0 8px"));
  const off = E("div", "mut", "📴 " + T("बिना नेट: जाँच रहे हैं...", "Offline: checking..."), "margin-bottom:8px;font-weight:700");
  const last = E("div", "mut", "", "margin-bottom:8px");
  const b1 = E("button", "btn", "⬇️ " + T("बैकअप फ़ाइल बनाएँ", "Make backup file"));
  const b2 = E("button", "btn btn2", "♻️ " + T("बैकअप से वापस लाएँ", "Restore from backup"));
  const b3 = E("button", "btn btn2", "📄 " + T("Excel वाली फ़ाइल (CSV)", "Excel file (CSV)"));
  const fin = E("input"); fin.type = "file"; fin.accept = ".json,application/json"; fin.style.display = "none";
  box.append(off, last, b1, b2, b3, fin);
  $("pSet").append(box);

  /* ---- बिना नेट ---- */
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").then(() => {
      off.textContent = "📴 " + T("बिना नेट: चालू ✔️ (एक बार नेट के साथ खुलने के बाद)", "Offline: ON ✔️ (after opening once with internet)");
      off.style.color = "#2e7d32";
    }).catch(() => {
      off.textContent = "📴 " + T("बिना नेट: बंद (GitHub में sw.js फ़ाइल नहीं मिली)", "Offline: OFF (sw.js file not found on GitHub)");
      off.style.color = "#c62828";
    });
  } else off.textContent = "📴 " + T("बिना नेट: ये ब्राउज़र नहीं चलाता", "Offline: not supported");

  /* ---- बैकअप ---- */
  const stamp = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const showLast = () => {
    const t = Number(localStorage.getItem("rlBak") || 0);
    if (!t) { last.textContent = "🕒 " + T("अभी तक कोई बैकअप नहीं बना", "No backup made yet"); last.style.color = "#c62828"; return; }
    const days = Math.floor((Date.now() - t) / 86400000);
    last.textContent = "🕒 " + T("पिछला बैकअप: ", "Last backup: ") + new Date(t).toLocaleDateString("hi-IN") + (days ? T(" (" + days + " दिन पहले)", " (" + days + " days ago)") : T(" (आज)", " (today)"));
    last.style.color = days >= 7 ? "#c62828" : "";
  };
  showLast();
  const give = async (blob, name) => {
    const f = new File([blob], name, { type: blob.type });
    try {
      if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: name }); return true; }
    } catch (e) { if (e && e.name === "AbortError") return false; }
    const a = E("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove();
    return true;
  };
  b1.onclick = async () => {
    const items = ITEMS.filter(mine).map((x) => { const o = Object.assign({}, x); delete o.id; return o; });
    if (!items.length) return alert(T("इस दुकान में अभी कोई सामान नहीं", "No items in this shop yet"));
    let history = [];
    try { history = (await getDocs(collection(db, "history"))).docs.map((d) => d.data()).filter((r) => (r.shop || "मेरी दुकान") === S.shop); } catch (e) {}
    const data = JSON.stringify({ app: "ratelist", v: 1, shop: S.shop, t: Date.now(), items, history });
    const ok = await give(new Blob([data], { type: "application/json" }), "ratelist-" + String(S.shop).replace(/[^\wऀ-ॿ]+/g, "-") + "-" + stamp() + ".json");
    if (!ok) return;
    localStorage.setItem("rlBak", String(Date.now()));
    showLast();
    alert("✔️ " + T("बैकअप बन गया: " + items.length + " सामान। इस फ़ाइल को WhatsApp पर ख़ुद को या Google Drive में भेजकर संभाल लें।", "Backup made: " + items.length + " items. Send this file to yourself on WhatsApp or Google Drive."));
  };
  b3.onclick = async () => {
    const q = (s) => '"' + String(s == null ? "" : s).replace(/"/g, '""') + '"';
    const rows = ITEMS.filter(mine).map((x) => [nm(x), x.vendor, x.size, x.unit, x.buyPrice, x.sellPrice].map(q).join(","));
    if (!rows.length) return alert(T("इस दुकान में अभी कोई सामान नहीं", "No items in this shop yet"));
    const csv = "﻿" + ["सामान", "होलसेलर", "साइज़", "यूनिट", "ख़रीद", "बेच"].join(",") + "\n" + rows.join("\n");
    await give(new Blob([csv], { type: "text/csv" }), "ratelist-" + stamp() + ".csv");
  };

  /* ---- वापस लाना ---- */
  const k = (x) => (String(x.Item || x.name || "") + "|" + String(x.vendor || "") + "|" + String(x.size || "")).trim().toLowerCase();
  b2.onclick = () => { fin.value = ""; fin.click(); };
  fin.onchange = async () => {
    const f = fin.files[0];
    if (!f) return;
    let data;
    try { data = JSON.parse(await f.text()); } catch (e) { return alert(T("ये बैकअप वाली फ़ाइल नहीं है", "This is not a backup file")); }
    if (!data || data.app !== "ratelist" || !Array.isArray(data.items)) return alert(T("ये बैकअप वाली फ़ाइल नहीं है", "This is not a backup file"));
    const have = new Map(ITEMS.filter(mine).map((x) => [k(x), x]));
    const add = data.items.filter((x) => !have.has(k(x)));
    const chg = data.items.filter((x) => { const o = have.get(k(x)); return o && (Number(o.buyPrice) !== Number(x.buyPrice) || Number(o.sellPrice) !== Number(x.sellPrice)); });
    if (!add.length && !chg.length) return alert(T("सब कुछ पहले से ठीक है, कुछ वापस लाने की ज़रूरत नहीं", "Everything is already up to date"));
    if (!confirm(T("बैकअप (" + new Date(data.t).toLocaleDateString("hi-IN") + ") से:\n➕ " + add.length + " सामान वापस जुड़ेंगे\n\nदुकान: " + S.shop + "\nआगे बढ़ें?", "From backup (" + new Date(data.t).toLocaleDateString() + "):\n➕ " + add.length + " items will be added back\n\nShop: " + S.shop + "\nContinue?"))) return;
    let n = 0;
    for (const x of add) {
      const d = Object.assign({}, x, { shop: S.shop });
      delete d.id;
      try { await addDoc(collection(db, "items"), d); n++; } catch (e) {}
    }
    let m = 0;
    if (chg.length && confirm(T(chg.length + " सामान के भाव अभी अलग हैं। क्या उनके भाव भी बैकअप वाले कर दें?\n(रद्द दबाएँ तो अभी वाले भाव ही रहेंगे)", chg.length + " items have different prices now. Change them back to the backup prices?\n(Cancel keeps current prices)"))) {
      for (const x of chg) {
        const o = have.get(k(x));
        try { await updateDoc(doc(db, "items", o.id), { buyPrice: Number(x.buyPrice) || 0, sellPrice: Number(x.sellPrice) || 0 }); m++; } catch (e) {}
      }
    }
    alert("✔️ " + T(n + " सामान वापस जुड़े" + (m ? ", " + m + " के भाव बदले" : ""), n + " items restored" + (m ? ", " + m + " prices changed" : "")));
  };
})();
/* ===== शुरू वाला बिल तरीका (एक बार पूछना) + सामान की फ़ोटो: कैमरा / गैलरी ===== */
(function () {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

  /* ---- छपा बिल / हाथ का पर्चा वाले बटन छिपाना (अब ज़रूरत नहीं) ---- */
  const p1 = [...document.querySelectorAll("#pAdd button")].find((b) => /छपा बिल|Printed bill/.test(b.textContent));
  if (p1 && p1.parentNode.classList.contains("row")) p1.parentNode.style.display = "none";

  /* ---- मॉडल: हल्का (lite) नहीं, पूरा ---- */
  const model = () => {
    let m = localStorage.getItem("rlModel") || "models/gemini-3.8-flash";
    if (/lite/.test(m)) { m = m.replace(/-lite$/, ""); localStorage.setItem("rlModel", m); }
    return m;
  };
  model();

  /* ---- सीधा fetch (बीच के सारे पुराने सुधार छोड़कर) ---- */
  const ifr = document.createElement("iframe");
  ifr.style.display = "none";
  document.body.append(ifr);
  const raw = (u, o) => ifr.contentWindow.fetch(u, o);

  const shrink = (b64) => new Promise((ok) => {
    const img = new Image();
    img.onload = () => {
      const r = Math.min(1, 1024 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      ok(c.toDataURL("image/jpeg", 0.8).split(",")[1]);
    };
    img.onerror = () => ok(b64);
    img.src = "data:image/jpeg;base64," + b64;
  });
  const EXTRA = " IMPORTANT: Write every item name in English letters (Roman script), e.g. 'हल्दी' -> 'Haldi', 'माचा चाय' -> 'Macha chai'. If it matches an existing item name, use that exact existing name. " +
    "The whole photo is one bill from ONE wholesaler: find the wholesaler/shop name written on the bill and put that same name in vendor for every line (use the existing wholesaler name if it matches; leave empty if not written).";
  const RULE = " PRICE RULES (very important): buy and sell must always be the price of ONE single piece/unit, never the total of a bundle or line. " +
    "Bills often show a pack count like '3P', '6P', '12 pcs', '6 Set' and a total amount; in that case buy = total amount divided by that count, rounded to 2 decimals. " +
    "If the bill has separate Rate and Amount columns, use Rate (per piece), not Amount. If MRP per piece is written, put it in sell. " +
    "Put the pack count (like '6P') in size only if it is part of the product name; otherwise keep the real pack size like '100g'. Think carefully about the numbers before answering.";

  /* नाम और साइज़ मिलाना */
  const U = [
    [/^(kilograms?|kilos?|kgs?|किलोग्राम|किलो|कि\.?ग्रा\.?|केजी)$/, "kg"], [/^(grams?|grms?|gms?|gm|g|ग्राम|ग्रा\.?|जी)$/, "g"],
    [/^(litres?|liters?|ltrs?|lt|l|लीटर|ली\.?)$/, "l"], [/^(millilitres?|milliliters?|ml|मिली|एमएल)$/, "ml"],
    [/^(pieces?|pcs?|पीस|नग)$/, "pc"], [/^(packets?|pkts?|pack|पैकेट)$/, "pkt"], [/^(dozens?|dz|दर्जन)$/, "dz"]
  ];
  const base = (s) => String(s || "").normalize("NFC").replace(/़/g, "").toLowerCase().replace(/\s+/g, " ").trim();
  const size = (s) => {
    let t = base(s).replace(/(\d)\s*([^\d\s.])/g, "$1 $2").replace(/([^\d\s.])(\d)/g, "$1 $2");
    const p = t.split(" ");
    for (let i = 0; i < p.length; i++) for (const [re, u] of U) if (re.test(p[i].replace(/\.$/, ""))) { p[i] = u; break; }
    t = p.join(" ");
    const m = /^([\d.]+) (kg|g|l|ml)$/.exec(t);
    if (m) return (m[2] === "kg" || m[2] === "g" ? "w" : "v") + Math.round(parseFloat(m[1]) * ({ kg: 1000, g: 1, l: 1000, ml: 1 })[m[2]]);
    return t.replace(/\s+/g, "");
  };
  const nameOk = (a, x) => { const n = base(a); return n && (n === base(nm(x)) || (x.alt && n === base(x.alt))); };
  const match = (row) => {
    const mineI = ITEMS.filter(mine);
    let o = mineI.find((x) => nameOk(row.name, x) && base(row.vendor) === base(x.vendor) && size(row.size) === size(x.size));
    if (!o && !row.vendor) { const c = mineI.filter((x) => nameOk(row.name, x) && size(row.size) === size(x.size)); if (c.length === 1) o = c[0]; }
    if (o) { row.name = nm(o); row.vendor = o.vendor || ""; row.size = o.size || ""; }
    return row;
  };

  /* आज की गिनती (गिनती वाले डिब्बे के साथ) */
  const day = () => { try { return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date()); } catch (e) { return new Date(Date.now() - 8 * 3600000).toISOString().slice(0, 10); } };
  const cnt = () => { let c = {}; try { c = JSON.parse(localStorage.getItem("rlCount") || "{}"); } catch (e) {} if (c.d !== day()) c = { d: day(), f: 0, l: 0 }; return c; };
  const bump = () => { const c = cnt(); c.f++; localStorage.setItem("rlCount", JSON.stringify(c)); };
  const res = (status, msg) => new Response(JSON.stringify({ error: { message: msg } }), { status, headers: { "Content-Type": "application/json" } });

  const prev = window.fetch;
  window.fetch = async (url, opt) => {
    if (typeof url !== "string" || !url.includes(":generateContent") || window.__show17 || !opt || typeof opt.body !== "string") return prev(url, opt);
    if (cnt().f >= 20) return res(400, T("आज की Google सीमा (20 बिल) पूरी हो गई। दोपहर 1:30 बजे के बाद फिर चलेगा।", "Today's Google limit (20) is used up. Works again after 1:30 PM."));
    let body;
    try { body = JSON.parse(opt.body); } catch (e) { return prev(url, opt); }
    const parts = body.contents[0].parts;
    if (parts[0] && parts[0].text) {
      if (!parts[0].text.includes("IMPORTANT: Write every item name")) parts[0].text += EXTRA;
      if (!parts[0].text.includes("PRICE RULES")) parts[0].text += RULE;
    }
    const pic = parts.find((p) => p.inline_data);
    if (pic) pic.inline_data.data = await shrink(pic.inline_data.data);
    body.generationConfig = { responseMimeType: "application/json", temperature: 0 };
    const key = String(localStorage.getItem("rlKey") || "").replace(/[^\x21-\x7E]/g, "");
    const t0 = Date.now();
    const go = (m) => raw("https://generativelanguage.googleapis.com/v1beta/" + m + ":generateContent", { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify(body) });
    let r;
    try { r = await go(model()); } catch (e) { return res(503, "network"); }
    bump();
    if (!r.ok) {
      const j = await r.json().catch(() => null);
      const msg = (j && j.error && j.error.message) || ("HTTP " + r.status);
      const hint = /use\s+(models\/[\w.\-]+)/i.exec(msg);
      if (hint) {
        localStorage.setItem("rlModel", hint[1].replace(/[.\-]+$/, ""));
        try { r = await go(model()); bump(); } catch (e) { return res(503, "network"); }
      } else {
        if (/PerDay|per day/i.test(msg)) return res(400, T("आज की Google सीमा पूरी हो गई। दोपहर 1:30 बजे के बाद फिर चलेगा।", "Today's Google limit is used up. Works again after 1:30 PM."));
        if (r.status === 429 || r.status === 503 || r.status === 500) return res(503, T("Google पर भीड़ है", "Google is busy"));
        return res(r.status, msg);
      }
      if (!r.ok) { const j2 = await r.json().catch(() => null); return res(r.status, (j2 && j2.error && j2.error.message) || ("HTTP " + r.status)); }
    }
    window.__readSec = Math.round((Date.now() - t0) / 1000);
    try {
      const j = await r.json();
      const part = j.candidates[0].content.parts.find((p) => p.text && !p.thought) || j.candidates[0].content.parts.find((p) => p.text);
      const rows = JSON.parse(part.text.replace(/^[^\[]*/, "").replace(/[^\]]*$/, ""));
      const out = (Array.isArray(rows) ? rows : []).map(match);
      return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(out) }] } }] }), { status: 200, headers: { "Content-Type": "application/json" } });
    } catch (e) {
      return res(400, T("AI का जवाब समझ नहीं आया, फ़ोटो दोबारा डालें", "Could not understand the AI answer, try the photo again"));
    }
  };

  /* ---- सामान की फ़ोटो: कैमरा या गैलरी ---- */
  const oldBtn = [...document.querySelectorAll("#pAdd button")].find((b) => /सामान की फ़ोटो|Item photo/.test(b.textContent));
  if (oldBtn) oldBtn.parentNode.style.display = "none";
  let img = null;
  const load = async (file) => {
    try { return await createImageBitmap(file); } catch (e) {
      return await new Promise((ok, bad) => {
        const fr = new FileReader();
        fr.onload = () => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => bad(new Error("x")); im.src = fr.result; };
        fr.onerror = () => bad(new Error("x"));
        fr.readAsDataURL(file);
      });
    }
  };
  /* सुधार 83: खींची फ़ोटो में सामान अपने-आप पहचानकर काटना (बीच में बड़ा) */
  const findBox = (src) => {
    try {
      const W0 = src.width, H0 = src.height, r = 160 / Math.max(W0, H0);
      const w = Math.max(8, Math.round(W0 * r)), h = Math.max(8, Math.round(H0 * r));
      const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
      const cx = cv.getContext("2d", { willReadFrequently: true }); cx.drawImage(src, 0, 0, w, h);
      const px = cx.getImageData(0, 0, w, h).data;
      const ringR = [], ringG = [], ringB = [], isRing = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const d = Math.max(Math.abs(x - w / 2) / (w / 2), Math.abs(y - h / 2) / (h / 2));
        if (d > 0.25 && d < 0.55) { const i = (y * w + x) * 4; isRing[y * w + x] = 1; ringR.push(px[i]); ringG.push(px[i + 1]); ringB.push(px[i + 2]); }
      }
      if (!ringR.length) return null;
      const med = (a) => { a.sort((p, q) => p - q); return a[a.length >> 1]; };
      const br = med(ringR), bgc = med(ringG), bb = med(ringB);
      const gray = new Float32Array(w * h), dist = new Float32Array(w * h);
      for (let k = 0; k < w * h; k++) {
        const i = k * 4, R = px[i], G = px[i + 1], B = px[i + 2];
        gray[k] = (R + G + B) / 3; dist[k] = Math.sqrt((R - br) ** 2 + (G - bgc) ** 2 + (B - bb) ** 2);
      }
      const sc = new Float32Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const k = y * w + x, xl = x > 0 ? k - 1 : k, xr = x < w - 1 ? k + 1 : k, yu = y > 0 ? k - w : k, yd = y < h - 1 ? k + w : k;
        sc[k] = dist[k] + 0.15 * 2 * (Math.abs(gray[xr] - gray[xl]) + Math.abs(gray[yd] - gray[yu]));
      }
      const rs = [], calm = [];
      for (let k = 0; k < w * h; k++) if (isRing[k]) { rs.push(sc[k]); calm.push(dist[k] < 30 ? 1 : 0); }
      if (calm.reduce((a, b) => a + b, 0) / calm.length < 0.5) return null; /* पास से खींची फ़ोटो — मत काटो */
      rs.sort((p, q) => p - q);
      const th = Math.max(30, rs[Math.floor(rs.length * 0.7)] * 1.3);
      const m0 = new Uint8Array(w * h); for (let k = 0; k < w * h; k++) m0[k] = sc[k] > th ? 1 : 0;
      const m = new Uint8Array(w * h);
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
        let all = 1; for (let dy = -1; dy <= 1 && all; dy++) for (let dx = -1; dx <= 1; dx++) if (!m0[(y + dy) * w + x + dx]) { all = 0; break; }
        m[y * w + x] = all;
      }
      const lab = new Int32Array(w * h); let best = null, bs = 0, id = 0;
      for (let s0 = 0; s0 < w * h; s0++) {
        if (!m[s0] || lab[s0]) continue;
        id++; const q = [s0]; lab[s0] = id; let a = 0, x0 = w, y0 = h, x1 = 0, y1 = 0, sx = 0, sy = 0;
        while (q.length) {
          const k = q.pop(), x = k % w, y = (k / w) | 0; a++; sx += x; sy += y;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          if (x > 0 && m[k - 1] && !lab[k - 1]) { lab[k - 1] = id; q.push(k - 1); }
          if (x < w - 1 && m[k + 1] && !lab[k + 1]) { lab[k + 1] = id; q.push(k + 1); }
          if (y > 0 && m[k - w] && !lab[k - w]) { lab[k - w] = id; q.push(k - w); }
          if (y < h - 1 && m[k + w] && !lab[k + w]) { lab[k + w] = id; q.push(k + w); }
        }
        if (a < 0.003 * w * h) continue;
        const dd = Math.hypot((sx / a - w / 2) / w, (sy / a - h / 2) / h);
        const touch = x0 <= 1 || y0 <= 1 || x1 >= w - 2 || y1 >= h - 2;
        const score = a * Math.exp(-dd * 6) * (touch ? 0.02 : 1);
        if (score > bs) { bs = score; best = [x0, y0, x1 + 1, y1 + 1]; }
      }
      if (!best) return null;
      let [x0, y0, x1, y1] = best; const bw = x1 - x0, bh = y1 - y0;
      x0 = Math.max(0, x0 - bw * 0.2 - 3); x1 = Math.min(w, x1 + bw * 0.2 + 3); y0 = Math.max(0, y0 - bh * 0.12 - 3); y1 = Math.min(h, y1 + bh * 0.12 + 3);
      let cw = x1 - x0, ch = y1 - y0;
      if (cw < ch * 0.75) { const d = (ch * 0.75 - cw) / 2; x0 = Math.max(0, x0 - d); x1 = Math.min(w, x1 + d); }
      if (ch < cw * 0.75) { const d = (cw * 0.75 - ch) / 2; y0 = Math.max(0, y0 - d); y1 = Math.min(h, y1 + d); }
      const ar = ((x1 - x0) * (y1 - y0)) / (w * h);
      if (ar > 0.8 || ar < 0.05) return null;
      return [x0 / r, y0 / r, (x1 - x0) / r, (y1 - y0) / r];
    } catch (e) { return null; }
  };
  const toUrl = (src, b) => {
    const [sx, sy, sw, sh] = b || [0, 0, src.width, src.height];
    const r = Math.min(1, 420 / Math.max(sw, sh));
    const c = document.createElement("canvas");
    c.width = Math.round(sw * r); c.height = Math.round(sh * r);
    c.getContext("2d").drawImage(src, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.75);
  };
  let fullUrl = "";
  const small = async (file) => {
    const src = await load(file);
    const box = findBox(src);
    fullUrl = box ? toUrl(src, null) : "";
    return toUrl(src, box);
  };
  const wrap = E("div", "", null, "margin-top:12px");
  const lab = E("div", "mut", "📷 " + T("सामान की फ़ोटो (मर्ज़ी से)", "Item photo (optional)"), "font-weight:700;margin-bottom:6px");
  const row = E("div", "row", null, "gap:8px;align-items:center");
  const pv = E("img", "", null, "display:none;width:84px;height:84px;object-fit:cover;border-radius:12px;flex:none");
  const bc = E("button", "btn btn2", "📷 " + T("कैमरा", "Camera"), "margin:0;flex:1");
  const bg = E("button", "btn btn2", "🖼️ " + T("गैलरी", "Gallery"), "margin:0;flex:1");
  const bx = E("button", "pill", "✖", "display:none;flex:none");
  const ok = E("div", "", "", "color:#2e7d32;font-weight:700;margin-top:4px");
  const mk = (cap) => { const i = E("input"); i.type = "file"; i.accept = "image/*"; if (cap) i.setAttribute("capture", "environment"); i.style.display = "none"; return i; };
  const ic = mk(true), ig = mk(false);
  row.append(pv, bc, bg, bx);
  wrap.append(lab, row, ok, ic, ig);
  $("saveItem").before(wrap);
  const show = (d, msg) => { if (!d) { const ob = document.getElementById("rlCropB"); if (ob) ob.remove(); } pv.src = d || ""; pv.style.display = bx.style.display = d ? "" : "none"; ok.textContent = msg || ""; };
  const draft = () => {
    try {
      sessionStorage.setItem("rlDraft", JSON.stringify({ t: Date.now(), img, editId: (typeof editId !== "undefined" && editId) || null,
        f: ["fName", "fVen", "fSize", "fUnit", "fBuy", "fSell"].map((i) => $(i).value) }));
    } catch (e) {}
  };
  const pick = async (inp) => {
    const f = inp.files && inp.files[0];
    if (!f) return;
    ok.textContent = "⏳";
    { const ob = document.getElementById("rlCropB"); if (ob) ob.remove(); }
    try {
      img = await small(f);
      show(img, "✔️ " + T("फ़ोटो लग गई, अब सेव करें", "Photo added, now Save"));
      if (fullUrl) {
        const keep = fullUrl, cut = img;
        const b = E("button", "pill", "", "margin:6px 0 0;font-size:.85em;display:block");
        const lbl = () => { b.textContent = img === cut ? "✂️ " + T("सामान पर अपने-आप काटी • पूरी फ़ोटो रखें", "Auto-cropped to item • Keep full photo") : "↩️ " + T("फिर से काटी हुई लगाएँ", "Use cropped again"); };
        b.onclick = (e) => { e.preventDefault(); img = img === cut ? keep : cut; pv.src = img; lbl(); draft(); };
        lbl(); b.id = "rlCropB";
        const old = document.getElementById("rlCropB"); if (old) old.remove();
        if (wrap.offsetParent !== null) ok.append(b);
        else { const fr = $("fName").closest(".row") || $("fName"); let a = fr; const pl = fr.previousElementSibling; if (pl && pl.tagName === "LABEL") a = pl; b.style.margin = "0 auto 12px"; a.before(b); }
      }
      draft();
    } catch (e) { ok.textContent = ""; alert(T("ये फ़ोटो नहीं खुली। कैमरे से खींचकर देखें।", "This photo could not be opened. Try the camera.")); }
  };
  bc.onclick = () => { ic.value = ""; ic.click(); };
  bg.onclick = () => { ig.value = ""; ig.click(); };
  ic.onchange = () => pick(ic);
  ig.onchange = () => pick(ig);
  bx.onclick = () => { img = ""; show(null, T("फ़ोटो हटेगी (सेव करने पर)", "Photo will be removed on Save")); };

  /* नया फ़ॉर्म या बदलने वाला फ़ॉर्म खुलने पर */
  let lastKey = "";
  const sync = () => {
    const eid = (typeof editId !== "undefined" && editId) || "";
    const k = eid + "|" + $("addTitle").textContent;
    if (k === lastKey) return;
    lastKey = k;
    img = null;
    const x = eid ? ITEMS.find((i) => i.id === eid) : null;
    show(x && x.img ? x.img : null, "");
  };
  new MutationObserver(sync).observe($("addTitle"), { childList: true, characterData: true, subtree: true });
  document.querySelector('nav button[data-p="pAdd"]').addEventListener("click", () => setTimeout(sync, 0));
  sync();

  /* सेव करने पर फ़ोटो जोड़ना */
  const k = (s) => String(s || "").trim().toLowerCase();
  $("saveItem").addEventListener("click", () => {
    try { sessionStorage.removeItem("rlDraft"); } catch (e) {}
    if (img === null) return;
    const want = img, n = k($("fName").value), v = k($("fVen").value), z = k($("fSize").value), eid = (typeof editId !== "undefined" && editId) || null;
    if (!n) return;
    img = null;
    const t0 = Date.now();
    (async () => {
      await sleep(1500);
      for (let i = 0; i < 40; i++) {
        const x = eid ? ITEMS.find((it) => it.id === eid) : (ITEMS.filter(mine).find((it) => (k(it.Item) === n || k(nm(it)) === n) && k(it.vendor) === v && k(it.size) === z) ||
          ITEMS.filter(mine).filter((it) => (it.t || 0) >= t0 - 1000).sort((a, b) => (b.t || 0) - (a.t || 0))[0]);
        if (x) { if ((x.img || "") !== want) await updateDoc(doc(db, "items", x.id), { img: want }).catch(() => {}); return; }
        await sleep(500);
      }
    })();
  }, true);

  /* फ़ोटो लेते समय ऐप बंद हो गई हो तो वापस भरना */
  (async () => {
    let d = null;
    try { d = JSON.parse(sessionStorage.getItem("rlDraft") || "null"); } catch (e) {}
    if (!d || Date.now() - d.t > 15 * 60000) return;
    for (let i = 0; i < 20 && !ITEMS.length; i++) await sleep(300);
    const x = d.editId ? ITEMS.find((i) => i.id === d.editId) : null;
    document.querySelector('nav button[data-p="pAdd"]').click();
    await sleep(100);
    if (x) {
      editId = x.id;
      editOld = { b: Number(x.buyPrice) || 0, s: Number(x.sellPrice) || 0 };
      $("addTitle").textContent = "✏️ सामान बदलें";
    }
    ["fName", "fVen", "fSize", "fUnit", "fBuy", "fSell"].forEach((id, i) => { if (d.f[i] != null) $(id).value = d.f[i]; });
    await sleep(50);
    img = d.img;
    if (img) show(img, "✔️ " + T("फ़ोटो लग गई, अब सेव करें", "Photo added, now Save"));
  })();
})();
/* ===== फ़ोटो खोलने का पक्का तरीका (HEIC वाली फ़ोटो भी) ===== */
(function () {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const orig = window.createImageBitmap.bind(window);
  const viaUrl = (blob) => new Promise((ok, bad) => {
    const u = URL.createObjectURL(blob);
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = () => { URL.revokeObjectURL(u); bad(new Error("decode")); };
    im.src = u;
  });
  const script = (src) => new Promise((ok, bad) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = bad; document.head.append(s); });
  const heic = async (blob) => {
    if (!window.heic2any) await script("https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js");
    const out = await window.heic2any({ blob, toType: "image/jpeg", quality: 0.85 });
    return Array.isArray(out) ? out[0] : out;
  };
  let warned = 0;
  window.createImageBitmap = async (src, ...a) => {
    if (!(src instanceof Blob)) return orig(src, ...a);
    try { return await orig(src, ...a); } catch (e) {}
    try { return await viaUrl(src); } catch (e) {}
    try { const j = await heic(src); return await viaUrl(j); } catch (e) {}
    if (Date.now() - warned > 3000) {
      warned = Date.now();
      alert(T("फ़ोटो नहीं खुली। इसका स्क्रीनशॉट Claude को भेजें:\n", "Photo did not open. Send this screenshot to Claude:\n") +
        "type: " + (src.type || "?") + " | size: " + Math.round((src.size || 0) / 1024) + " KB | name: " + (src.name || "?"));
    }
    throw new Error("x");
  };
})();
/* ===== भेजने का पक्का तरीका + पढ़ने का प्रतिशत + फ़ोटो का ✖ ===== */
(function () {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const pill = [...document.querySelectorAll("body > button")].find((b) => b.style.position === "fixed");
  const say = (t) => { if (pill) { pill.style.display = "block"; pill.style.background = "#555"; pill.textContent = t; } };

  /* ---- Google को भेजना: XMLHttpRequest से (पुराना तरीका फ़ोन पर फ़ेल हो रहा था) ---- */
  let fails = 0;
  const ifr = [...document.querySelectorAll("body > iframe")].find((f) => f.style.display === "none");
  const xfetch = (url, opt) => new Promise((ok, bad) => {
    const x = new ifr.contentWindow.XMLHttpRequest();
    x.open(opt.method || "GET", url);
    Object.entries(opt.headers || {}).forEach(([k, v]) => x.setRequestHeader(k, v));
    x.timeout = 180000;
    const avg = Number(localStorage.getItem("rlAvg") || 25);
    const t0 = Date.now();
    let up = 0;
    x.upload.onprogress = (e) => { if (e.lengthComputable) { up = Math.round((e.loaded / e.total) * 100); if (up < 100) say("⬆️ " + T("फ़ोटो भेज रहे हैं ", "Sending photo ") + up + "%"); } };
    const tick = setInterval(() => {
      if (up > 0 && up < 100) return;
      const s = Math.round((Date.now() - t0) / 1000);
      const p = Math.min(95, Math.round((s / avg) * 90));
      say("🤖 " + T("AI बिल पढ़ रहा है ", "AI reading bill ") + p + "% • " + s + T(" सेकंड", "s"));
    }, 1000);
    const done = () => { if (tick) clearInterval(tick); };
    x.onload = () => {
      done(); fails = 0;
      const s = (Date.now() - t0) / 1000;
      if (x.status === 200 && s > 2) localStorage.setItem("rlAvg", String(Math.round((avg * 2 + s) / 3)));
      ok(new Response(x.responseText, { status: x.status, headers: { "Content-Type": "application/json" } }));
    };
    const err = (why) => () => {
      done(); fails++;
      if (fails >= 3) { fails = 0; alert(T("Google तक नहीं पहुँच पा रहे (" + why + ")। नेट चालू है? Wi-Fi/डेटा बदलकर देखें।", "Cannot reach Google (" + why + "). Is internet on? Try switching Wi-Fi/data.")); }
      bad(new Error(why));
    };
    x.onerror = err("network");
    x.ontimeout = err("timeout");
    x.send(opt.body);
  });
  if (ifr && ifr.contentWindow) ifr.contentWindow.fetch = xfetch;

  /* ---- सामान की फ़ोटो: ✖ फ़ोटो के कोने पर ---- */
  const cam = [...document.querySelectorAll("#pAdd button")].find((b) => /^📷 (कैमरा|Camera)$/.test(b.textContent));
  if (cam) {
    const row = cam.parentNode;
    const pv = row.querySelector("img");
    const bx = [...row.querySelectorAll("button")].find((b) => b.textContent === "✖");
    if (pv && bx) {
      const hold = E("span", "", null, "position:relative;flex:none;display:inline-block");
      row.insertBefore(hold, pv);
      hold.append(pv, bx);
      bx.className = "";
      bx.style.cssText = "position:absolute;top:-8px;right:-8px;width:30px;height:30px;border-radius:50%;border:2px solid #fff;background:#c62828;color:#fff;font-size:14px;padding:0;line-height:26px;box-shadow:0 1px 4px #0006";
      const fix = () => { bx.style.display = pv.style.display === "none" ? "none" : "block"; hold.style.display = pv.style.display === "none" ? "none" : "inline-block"; };
      new MutationObserver(fix).observe(pv, { attributes: true, attributeFilter: ["style", "src"] });
      fix();
      row.querySelectorAll("button").forEach((b) => { if (b !== bx) b.style.minWidth = "0"; });
    }
  }
})();
/* ===== मार्जिन: बेच भाव पर (पुराना ख़रीद वाला % हटाकर) ===== */
(function () {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const fmt = (n) => (Math.round(n * 100) / 100).toString();
  const text = (x) => {
    const b = Number(x.buyPrice) || 0, s = Number(x.sellPrice) || 0, p = s - b;
    if (!s) return { cls: "mut", t: T("मार्जिन: बेच भाव नहीं डाला", "Margin: no sell price") };
    const m = ((p / s) * 100).toFixed(1);
    return p >= 0
      ? { cls: "pro", t: T("मार्जिन ", "Margin ") + m + "% • ₹" + fmt(p) }
      : { cls: "loss", t: T("घाटा ", "Loss ") + Math.abs(m) + "% • ₹" + fmt(-p) };
  };
  const set = (el, x) => { const r = text(x); el.className = r.cls; el.textContent = r.t; el.style.fontWeight = "600"; };
  const key = (n, v, z) => [n, v, z].map((s) => String(s || "").trim().toLowerCase()).join("|");

  const oldR = render;
  render = function () {
    oldR();
    if (!S.showPct) return;
    const map = new Map();
    ITEMS.filter(mine).forEach((x) => { const k = key(nm(x), x.vendor || "—", x.size); if (!map.has(k)) map.set(k, x); });
    $("list").querySelectorAll(".card").forEach((c) => {
      const el = c.querySelector(".pro, .loss");
      const n = c.querySelector(".nm");
      if (!el || !n) return;
      const tags = [...c.querySelectorAll(".tag")];
      const ven = tags.find((t) => !t.classList.contains("size"));
      const sz = c.querySelector(".tag.size");
      const x = map.get(key(n.childNodes[0] ? n.childNodes[0].textContent : "", ven ? ven.textContent : "—", sz ? sz.textContent : ""));
      if (x) set(el, x);
    });
  };
  const oldS = window.openSheet;
  window.openSheet = (x) => {
    oldS(x);
    const el = $("sheetBox").querySelector(".pro, .loss");
    if (el && S.showPct) set(el, x);
  };
  render();
})();
/* ===== नया जोड़ें पेज: ← पट्टी, बड़ा फ़ोटो डिब्बा, आधे-आधे डिब्बे, विवरण, बिल बटन हटाना ===== */
(function () {
  const T = (h, e) => (S.lang === "en" ? e : h);

  /* ---- ऊपर पट्टी: ← और पेज का नाम ---- */
  const back = $("backAdd"), title = $("addTitle");
  const bar = E("div", "", null, "position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;background:var(--bg,#fff);padding:8px 4px;margin:-4px 0 8px");
  const arrow = E("button", "", "←", "width:46px;height:46px;border:0;border-radius:50%;background:#8882;color:var(--tx,#222);font-size:26px;line-height:1;flex:none");
  const head = E("div", "", "", "font-size:21px;font-weight:800");
  bar.append(arrow, head);
  back.parentNode.insertBefore(bar, back);
  back.style.display = "none";
  arrow.onclick = () => back.click();
  title.style.display = "none";
  const sync = () => { head.textContent = title.textContent; };
  new MutationObserver(sync).observe(title, { childList: true, characterData: true, subtree: true });
  sync();
  setInterval(sync, 1500);

  /* ---- पुरानी फ़ोटो वाली लाइन छिपाकर उसके बटन यहीं से चलाना ---- */
  const cam = [...document.querySelectorAll("#pAdd button")].find((b) => /^📷 (कैमरा|Camera)$/.test(b.textContent));
  if (!cam) return;
  const gal = [...document.querySelectorAll("#pAdd button")].find((b) => /^🖼️ (गैलरी|Gallery)$/.test(b.textContent));
  const row = cam.closest(".row");
  const wrap = row.parentNode;
  const pv = wrap.querySelector("img");
  const del = [...wrap.querySelectorAll("button")].find((b) => b.textContent === "✖");
  const okMsg = [...wrap.children].find((d) => d.tagName === "DIV" && d !== row && !d.querySelector("button") && d.style.color);
  wrap.style.display = "none";

  /* ---- बड़ा फ़ोटो डिब्बा ---- */
  const box = E("div", "", null, "position:relative;height:170px;border-radius:16px;overflow:hidden;margin:0 0 14px;cursor:pointer;background:linear-gradient(135deg,var(--acc,#e65100),#222c);display:flex;align-items:center;justify-content:center;flex-direction:column;gap:8px");
  const icon = E("div", "", "📷", "width:84px;height:84px;border:3px solid #fffa;border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:40px");
  const hint = E("div", "", T("सामान की फ़ोटो (मर्ज़ी से)", "Item photo (optional)"), "color:#fff;font-weight:700;text-shadow:0 1px 3px #0008");
  const big = E("img", "", null, "display:none;position:absolute;inset:0;width:100%;height:100%;object-fit:cover");
  const tag = E("div", "", "✏️ " + T("बदलें", "Change"), "display:none;position:absolute;right:10px;bottom:10px;background:#000a;color:#fff;padding:6px 12px;border-radius:20px;font-weight:700");
  const msg = E("div", "", "", "color:#2e7d32;font-weight:700;margin:-8px 0 12px;text-align:center");
  box.append(icon, hint, big, tag);
  title.after(box, msg);

  const paint = () => {
    const has = pv.style.display !== "none" && pv.src && pv.src.startsWith("data:");
    big.src = has ? pv.src : "";
    big.style.display = tag.style.display = has ? "block" : "none";
    icon.style.display = hint.style.display = has ? "none" : "flex";
    if (!has) hint.style.display = "block";
    msg.textContent = okMsg ? okMsg.textContent : "";
  };
  new MutationObserver(paint).observe(pv, { attributes: true, attributeFilter: ["style", "src"] });
  if (okMsg) new MutationObserver(paint).observe(okMsg, { childList: true, characterData: true, subtree: true });
  paint();

  /* ---- बिल वाले बटन और गिनती हटाना ---- */
  [...document.querySelectorAll("#pAdd button")].filter((b) => /कैमरे से भरें|गैलरी से भरें|Fill from camera|Fill from gallery/.test(b.textContent)).forEach((b) => (b.style.display = "none"));
  [...document.querySelectorAll("#pAdd .mut")].filter((d) => d.textContent.includes("🔢")).forEach((d) => (d.style.display = "none"));

  /* ---- साइज़-यूनिट और ख़रीद-बेच: आधे-आधे, एक लाइन में ---- */
  const labelOf = (el) => { let p = el.previousElementSibling; while (p && p.tagName !== "LABEL") p = p.previousElementSibling; return p; };
  const pair = (a, b, la, lb) => {
    const A = a.closest(".row") || a, B = b.closest(".row") || b;
    const LA = labelOf(A), LB = labelOf(B);
    const grid = E("div", "", null, "display:grid;grid-template-columns:1fr 1fr;gap:10px");
    const c1 = E("div", "", null, "min-width:0"), c2 = E("div", "", null, "min-width:0");
    A.before(grid);
    if (LA) { LA.textContent = la; c1.append(LA); }
    c1.append(A);
    if (LB) { LB.textContent = lb; c2.append(LB); }
    c2.append(B);
    grid.append(c1, c2);
    [A, B].forEach((r) => {
      r.style.gap = "6px";
      const inp = r.querySelector("input,select") || r;
      inp.style.minWidth = "0";
      const mic = r.querySelector("button");
      if (mic) { mic.style.width = mic.style.height = "42px"; mic.style.minWidth = "42px"; mic.style.flex = "none"; }
    });
  };
  pair($("fSize"), $("fUnit"), T("साइज़ / वज़न", "Size / weight"), T("यूनिट", "Unit"));
  $("fSize").placeholder = T("जैसे 1 किलो", "e.g. 1 kg");
  $("fUnit").style.width = "100%";
  pair($("fBuy"), $("fSell"), T("ख़रीद भाव", "Buy price"), T("बेच भाव", "Sell price"));
  $("fBuy").placeholder = $("fSell").placeholder = "₹";

  /* ---- विवरण ---- */
  const dl = E("label", "", T("विवरण (मर्ज़ी से)", "Description (optional)"));
  const desc = E("textarea", "", null, "width:100%;min-height:80px;box-sizing:border-box;border-radius:12px;padding:10px;font:inherit;border:1px solid #8885;background:var(--card,#fff);color:inherit;resize:vertical");
  desc.id = "fDesc";
  desc.placeholder = T("सामान के बारे में कुछ भी लिखें", "Write anything about this item");
  $("saveItem").before(dl, desc);
  $("saveItem").style.marginTop = "14px";
  let lastK = "", orig = "";
  const load = () => {
    const eid = (typeof editId !== "undefined" && editId) || "";
    const k = eid + "|" + title.textContent;
    if (k === lastK) return;
    lastK = k;
    const x = eid ? ITEMS.find((i) => i.id === eid) : null;
    orig = desc.value = x && x.desc ? x.desc : "";
  };
  new MutationObserver(load).observe(title, { childList: true, characterData: true, subtree: true });
  document.querySelector('nav button[data-p="pAdd"]').addEventListener("click", () => setTimeout(load, 0));
  load();
  const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const kk = (s) => String(s || "").trim().toLowerCase();
  $("saveItem").addEventListener("click", () => {
    const want = desc.value.trim(), n = kk($("fName").value), v = kk($("fVen").value), z = kk($("fSize").value), eid = (typeof editId !== "undefined" && editId) || null;
    const same = want === orig.trim();
    if (n) (async () => { for (let i = 0; i < 40; i++) { await sleep(250); if ($("fName").value === "") { desc.value = ""; orig = ""; lastK = ""; return; } } })();
    if (!n || same) return;
    const t0 = Date.now();
    (async () => {
      await sleep(1200);
      for (let i = 0; i < 40; i++) {
        const x = eid ? ITEMS.find((it) => it.id === eid) : (ITEMS.filter(mine).find((it) => (kk(it.Item) === n || kk(nm(it)) === n) && kk(it.vendor) === v && kk(it.size) === z) ||
          ITEMS.filter(mine).filter((it) => (it.t || 0) >= t0 - 1000).sort((a, b) => (b.t || 0) - (a.t || 0))[0]);
        if (x) { if ((x.desc || "") !== want) await updateDoc(doc(db, "items", x.id), { desc: want }).catch(() => {}); return; }
        await sleep(500);
      }
    })();
  }, true);
  const oldSheet = window.openSheet;
  window.openSheet = (x) => {
    oldSheet(x);
    if (x.desc) {
      const d = E("div", "", "📝 " + x.desc, "white-space:pre-wrap;background:#8881;border-radius:12px;padding:10px 12px;margin:8px 0");
      const tags = $("sheetBox").querySelector(".tag");
      if (tags && tags.parentNode) tags.parentNode.after(d); else $("sheetBox").append(d);
    }
  };

  /* ---- चुनने वाली खिड़की ---- */
  const ov = E("div", "", null, "display:none;position:fixed;inset:0;z-index:99;background:#0007;align-items:center;justify-content:center;padding:20px");
  const card = E("div", "", null, "background:var(--card,#fff);color:var(--tx,#222);border-radius:18px;padding:22px;width:100%;max-width:420px;box-shadow:0 8px 30px #0006");
  const opt = (txt, fn, color) => { const b = E("button", "", txt, "display:block;width:100%;text-align:left;background:none;border:0;padding:16px 6px;font-size:19px;color:" + (color || "inherit")); b.onclick = () => { ov.style.display = "none"; fn(); }; return b; };
  const bRemove = opt("🗑️ " + T("फ़ोटो हटाएँ", "Remove photo"), () => del && del.click(), "#c62828");
  card.append(
    E("div", "", T("फ़ोटो लगाएँ", "Add photo"), "font-size:22px;font-weight:800;margin-bottom:6px"),
    opt("📷 " + T("फ़ोटो खींचें", "Take photo"), () => cam.click()),
    opt("🖼️ " + T("गैलरी से चुनें", "Choose from gallery"), () => gal && gal.click()),
    bRemove,
    opt(T("रद्द करें", "Cancel"), () => {}, "var(--acc,#e65100)")
  );
  card.lastChild.style.textAlign = "right";
  card.lastChild.style.fontWeight = "800";
  ov.append(card);
  document.body.append(ov);
  ov.onclick = (e) => { if (e.target === ov) ov.style.display = "none"; };
  box.onclick = () => { bRemove.style.display = big.style.display === "block" ? "block" : "none"; ov.style.display = "flex"; };
})();
/* ===== बोलकर लिस्ट (चमकने वाले डिब्बे) + डार्क मोड में साफ़ रंग ===== */
(function () {
  const T = (h, e) => (S.lang === "en" ? e : h);

  /* ---- डार्क मोड: धुंधली चीज़ें चमकीली ---- */
  const st = document.createElement("style");
  st.textContent =
    ".dark{--mut:#c9c9c9}.dark .pro{color:#5fe07f!important}.dark .loss{color:#ff6b6b!important}" +
    ".dark .card .mut,.dark .nm .mut{color:#cfcfcf}.dark .tag{filter:brightness(1.45) saturate(1.15)}.dark .tag.size{filter:none;background:#ffffff26;color:#f1f1f1}" +
    ".vl-row{display:grid;grid-template-columns:1fr 52px;gap:4px 6px;padding:8px;border-radius:12px;background:#8881;margin-bottom:6px}" +
    ".vl-row input,.vl-row select{min-width:0;width:100%;box-sizing:border-box;padding:7px 8px;border-radius:9px;border:1px solid #8885;background:var(--card);color:var(--tx);font:inherit;font-size:.95em}" +
    ".vl-g{display:grid;grid-template-columns:1.2fr .9fr 1fr 1fr;gap:6px;grid-column:1/3}" +
    ".vl-x{border:0;background:none;color:#c62828;font-size:18px}" +
    ".vl-on{border:2.5px solid var(--acc)!important;box-shadow:0 0 0 3px #ff980055,0 0 12px var(--acc);animation:vlg .9s infinite alternate}" +
    "@keyframes vlg{to{box-shadow:0 0 0 1px #ff980033,0 0 4px var(--acc)}}.vl-cur{background:#ff98001f;outline:1.5px dashed var(--acc)}";
  document.head.append(st);

  /* ---- बोली को समझना ---- */
  const W = { "शून्य": 0, "एक": 1, "दो": 2, "तीन": 3, "चार": 4, "पांच": 5, "पाँच": 5, "छह": 6, "छः": 6, "छे": 6, "सात": 7, "आठ": 8, "नौ": 9, "दस": 10,
    "ग्यारह": 11, "बारह": 12, "तेरह": 13, "चौदह": 14, "पंद्रह": 15, "सोलह": 16, "सत्रह": 17, "अठारह": 18, "उन्नीस": 19, "बीस": 20,
    "इक्कीस": 21, "बाईस": 22, "तेईस": 23, "चौबीस": 24, "पच्चीस": 25, "छब्बीस": 26, "सत्ताईस": 27, "अट्ठाईस": 28, "उनतीस": 29, "तीस": 30,
    "इकतीस": 31, "बत्तीस": 32, "तैंतीस": 33, "चौंतीस": 34, "पैंतीस": 35, "छत्तीस": 36, "सैंतीस": 37, "अड़तीस": 38, "उनतालीस": 39, "चालीस": 40,
    "इकतालीस": 41, "बयालीस": 42, "तैंतालीस": 43, "चवालीस": 44, "पैंतालीस": 45, "छियालीस": 46, "सैंतालीस": 47, "अड़तालीस": 48, "उनचास": 49, "पचास": 50,
    "इक्यावन": 51, "बावन": 52, "तिरेपन": 53, "चौवन": 54, "पचपन": 55, "छप्पन": 56, "सत्तावन": 57, "अट्ठावन": 58, "उनसठ": 59, "साठ": 60,
    "इकसठ": 61, "बासठ": 62, "तिरसठ": 63, "चौंसठ": 64, "पैंसठ": 65, "छियासठ": 66, "सड़सठ": 67, "अड़सठ": 68, "उनहत्तर": 69, "सत्तर": 70,
    "इकहत्तर": 71, "बहत्तर": 72, "तिहत्तर": 73, "चौहत्तर": 74, "पचहत्तर": 75, "छिहत्तर": 76, "सतहत्तर": 77, "अठहत्तर": 78, "उन्यासी": 79, "अस्सी": 80,
    "इक्यासी": 81, "बयासी": 82, "तिरासी": 83, "चौरासी": 84, "पचासी": 85, "छियासी": 86, "सत्तासी": 87, "अट्ठासी": 88, "नवासी": 89, "नब्बे": 90,
    "इक्यानवे": 91, "बानवे": 92, "तिरानवे": 93, "चौरानवे": 94, "पचानवे": 95, "छियानवे": 96, "सत्तानवे": 97, "अट्ठानवे": 98, "निन्यानवे": 99,
    "डेढ़": 1.5, "ढाई": 2.5, "आधा": 0.5 };
  const UW = [[/^(किलो|किलोग्राम|kg|kgs|kilo)$/i, "किलो"], [/^(ग्राम|gm|gms|gram|grams|g)$/i, "ग्राम"], [/^(लीटर|litre|liter|ltr|l)$/i, "लीटर"],
    [/^(मिली|ml)$/i, "मिली"], [/^(पीस|piece|pieces|pcs|pc|नग)$/i, "पीस"], [/^(पैकेट|packet|pkt|पैकिट)$/i, "पैकेट"], [/^(दर्जन|dozen|dz)$/i, "दर्जन"],
    [/^(डिब्बा|डिब्बे|box)$/i, "डिब्बा"], [/^(बोरी|bag|bori)$/i, "बोरी"]];
  const unitWord = (w) => { for (const [re, u] of UW) if (re.test(w)) return u; return null; };
  const DEV = "०१२३४५६७८९";
  const toks = (s) => String(s).replace(/[०-९]/g, (d) => DEV.indexOf(d)).replace(/₹|\brs\.?(?=\s*\d)/gi, " ").replace(/(\d)\s*(रुपये|रुपए|रुपया)/gi, "$1").replace(/[,।|]/g, " ")
    .replace(/(\d)([^\d\s.])/g, "$1 $2").replace(/([^\d\s.])(\d)/g, "$1 $2").split(/\s+/).filter(Boolean);
  /* शब्दों वाले अंक जोड़ना: "एक सौ बीस" → 120, "साढ़े तीन" → 3.5 */
  const nums = (t) => {
    const out = [];
    for (let i = 0; i < t.length; i++) {
      let w = t[i];
      if (/^\d+(\.\d+)?$/.test(w) || W[w] !== undefined || w === "साढ़े" || w === "सवा" || w === "पौने") {
        let v = 0, cur = 0, used = false, half = 0, j = i;
        for (; j < t.length; j++) {
          const x = t[j];
          if (x === "साढ़े") { half = 0.5; continue; }
          if (x === "सवा") { half = 0.25; continue; }
          if (x === "पौने") { half = -0.25; continue; }
          if (/^\d+(\.\d+)?$/.test(x)) { if (used) break; cur = parseFloat(x); used = true; continue; }
          if (W[x] !== undefined) { if (used && cur && cur < 100) break; if (v && !cur && t[j + 1] === "सौ") break; cur += W[x]; used = true; continue; }
          if (x === "सौ") { cur = ((cur || 1) + half) * 100; half = 0; v += cur; cur = 0; used = true; continue; }
          if (x === "हज़ार" || x === "हजार") { cur = ((cur || 1) + half) * 1000; half = 0; v += cur; cur = 0; used = true; continue; }
          break;
        }
        if (used) { out.push({ n: v + cur + half, at: i, end: j }); i = j - 1; continue; }
      }
      out.push({ w, at: i });
    }
    return out;
  };
  const parse = (s, defUnit) => {
    const p = nums(toks(s));
    const name = [], prices = [];
    let size = "", unit = "", sellNext = false;
    for (let i = 0; i < p.length; i++) {
      const a = p[i];
      if (a.w !== undefined) {
        if (/^(बेच|बेचना|सेल|sell)$/i.test(a.w)) { sellNext = true; continue; }
        if (/^(खरीद|ख़रीद|बाय|buy|भाव|का|की|के|में|रुपये|रुपए)$/i.test(a.w)) continue;
        const u = /^[gl]$/i.test(a.w) ? null : unitWord(a.w);
        if (u && !prices.length && !name.length) continue;
        if (u) { unit = unit || u; continue; }
        if (!prices.length && !size) name.push(a.w);
        continue;
      }
      const nx = p[i + 1];
      const u = nx && nx.w !== undefined ? unitWord(nx.w) : null;
      const more = p.slice(i + 2).some((q) => q.n !== undefined);
      if (u && /^(पीस|दर्जन|पैकेट|डिब्बा|बोरी)$/.test(u) && prices.length === 1 && !more) { prices.push({ n: a.n, sell: false }); unit = unit || u; i++; continue; }
      if (u) { size = a.n + " " + u; if (u !== "मिली" && u !== "ग्राम") unit = unit || u; else unit = unit || "पैकेट"; i++; continue; }
      prices.push({ n: a.n, sell: sellNext }); sellNext = false;
    }
    let buy = "", sell = "";
    const s1 = prices.find((x) => x.sell);
    const rest = prices.filter((x) => !x.sell);
    if (s1) sell = s1.n;
    if (rest[0]) buy = rest[0].n;
    if (!sell && rest[1]) sell = rest[1].n;
    if (!size && rest[2]) size = String(rest[2].n);
    return { name: name.join(" "), buy, sell, size, unit: unit || defUnit };
  };
  window.__vlParse = parse;

  /* ---- खिड़की ---- */
  const ov = E("div", "", null, "display:none;position:fixed;inset:0;z-index:98;background:var(--bg);color:var(--tx);overflow:auto;padding:10px 12px 90px");
  const top = E("div", "", null, "display:flex;align-items:center;gap:8px;position:sticky;top:-10px;background:var(--bg);padding:8px 0;z-index:2");
  const close = E("button", "", "←", "width:42px;height:42px;border:0;border-radius:50%;background:#8882;color:var(--tx);font-size:22px;flex:none");
  const ttl = E("div", "", "🎤 " + T("बोलकर लिस्ट", "Voice list"), "font-weight:800;font-size:19px;flex:1");
  const cnt = E("div", "mut", "", "font-weight:700");
  top.append(close, ttl, cnt);
  const venRow = E("div", "", null, "display:grid;grid-template-columns:1fr 110px;gap:8px;margin:6px 0");
  const ven = E("input", "", null, "min-width:0;padding:10px;border-radius:10px;border:1px solid #8885;background:var(--card);color:var(--tx);font:inherit");
  ven.placeholder = "🏪 " + T("होलसेलर का नाम (सबके लिए)", "Wholesaler (for all)");
  const du = E("select", "", null, "padding:10px;border-radius:10px;border:1px solid #8885;background:var(--card);color:var(--tx);font:inherit");
  UNITS.forEach((u) => du.append(E("option", "", u)));
  venRow.append(ven, du);
  const help = E("div", "mut", T("माइक दबाकर बोलें: नाम, ख़रीद, बेच, मात्रा — जैसे \"चावल 60 70 1 किलो\"", "Tap mic and say: name, buy, sell, qty — e.g. \"rice 60 70 1 kilo\""), "margin:4px 2px 8px");
  const mic = E("button", "", "🎤", "display:block;margin:6px auto 4px;width:74px;height:74px;border-radius:50%;border:0;background:var(--acc);color:#fff;font-size:32px;box-shadow:0 4px 14px #0004");
  const heard = E("div", "mut", "", "text-align:center;min-height:20px;margin-bottom:6px");
  const typeRow = E("div", "", null, "display:grid;grid-template-columns:1fr 46px;gap:6px;margin-bottom:10px");
  const typ = E("input", "", null, "min-width:0;padding:10px;border-radius:10px;border:1px solid #8885;background:var(--card);color:var(--tx);font:inherit");
  typ.placeholder = "✍️ " + T("या यहाँ लिखें, फिर ➕", "or type here, then ➕");
  const addB = E("button", "", "➕", "border:0;border-radius:10px;background:var(--acc);color:#fff;font-size:18px");
  typeRow.append(typ, addB);
  const nextB = E("button", "", "⏭️ " + T("अगला सामान", "Next item"), "display:block;margin:0 auto 10px;border:1.5px solid #9996;background:var(--card);color:var(--tx);border-radius:20px;padding:7px 16px;font-weight:700");
  const heads = E("div", "vl-g mut", null, "padding:0 8px;font-weight:700;font-size:.8em;margin-bottom:2px");
  [T("ख़रीद", "Buy"), T("बेच", "Sell"), T("मात्रा", "Qty"), T("यूनिट", "Unit")].forEach((h) => heads.append(E("div", "", h)));
  const list = E("div");
  const save = E("button", "btn", "", "position:fixed;left:12px;right:12px;bottom:12px;width:auto;z-index:3");
  ov.append(top, venRow, help, mic, heard, typeRow, nextB, heads, list, save);
  nextB.onclick = () => newDraft();
  document.body.append(ov);

  const inp = (v, ph, w) => { const i = E("input"); i.value = v == null ? "" : v; i.placeholder = ph; if (w) i.inputMode = "decimal"; return i; };
  const paint = () => {
    const n = [...list.children].filter((r) => !r._empty || !r._empty()).length;
    cnt.textContent = n ? n + T(" सामान", " items") : "";
    save.textContent = "✔️ " + T("सब सेव करें", "Save all") + " (" + n + ")";
    save.style.display = n ? "block" : "none";
  };
  const ORDER = ["name", "buy", "sell", "size"];
  const HINT = { name: T("सामान का नाम बोलें", "Say item name"), buy: T("ख़रीद भाव बोलें", "Say buy price"), sell: T("बेच भाव बोलें", "Say sell price"), size: T("मात्रा बोलें (या \"अगला\")", "Say quantity (or \"next\")") };
  let cur = null, field = "name";
  const glow = () => {
    list.querySelectorAll(".vl-on").forEach((e) => e.classList.remove("vl-on"));
    list.querySelectorAll(".vl-cur").forEach((e) => e.classList.remove("vl-cur"));
    if (!cur) return;
    cur.classList.add("vl-cur");
    cur._f[field].classList.add("vl-on");
    help.textContent = "👉 " + HINT[field];
  };
  const addRow = (r) => {
    const row = E("div", "vl-row");
    const nmI = inp(r.name, T("नाम", "Name"));
    const x = E("button", "vl-x", "✖");
    const g = E("div", "vl-g");
    const sz = inp(r.size, T("मात्रा", "Qty"));
    const un = E("select");
    UNITS.forEach((u) => un.append(E("option", "", u)));
    un.value = UNITS.includes(r.unit) ? r.unit : du.value;
    const by = inp(r.buy, T("ख़रीद", "Buy"), 1), sl = inp(r.sell, T("बेच", "Sell"), 1);
    g.append(by, sl, sz, un);
    row.append(nmI, x, g);
    row._f = { name: nmI, buy: by, sell: sl, size: sz, unit: un };
    row._get = () => ({ name: nmI.value.trim(), size: sz.value.trim(), unit: un.value, buy: Number(by.value) || 0, sell: Number(sl.value) || 0 });
    row._empty = () => !nmI.value.trim() && !by.value && !sl.value && !sz.value;
    ORDER.forEach((k) => row._f[k].addEventListener("focus", () => { cur = row; field = k; glow(); }));
    x.onclick = () => { if (row === cur) cur = null; row.remove(); if (!cur) newDraft(); paint(); };
    list.prepend(row);
    paint();
    return row;
  };
  const newDraft = () => {
    if (cur && cur._empty()) { field = "name"; glow(); return; }
    cur = addRow({ name: "", buy: "", sell: "", size: "", unit: du.value });
    field = "name";
    glow();
  };
  const next = () => {
    const i = ORDER.indexOf(field);
    if (i < ORDER.length - 1) { field = ORDER[i + 1]; glow(); }
    else newDraft();
  };
  const firstNums = (t) => nums(toks(t)).filter((q) => q.n !== undefined).map((q) => q.n);
  const take1 = (t) => {
    if (!cur) newDraft();
    const f = cur._f;
    if (/^(अगला|अगले|next|आगे|छोड़ो|skip)$/i.test(t)) { if (field === "name" && !f.name.value) return; field === "size" || field === "name" ? newDraft() : next(); return; }
    if (field === "name") {
      const p = parse(t, du.value);
      if (p.name && p.buy !== "") {
        f.name.value = p.name; f.buy.value = p.buy; f.sell.value = p.sell; f.size.value = p.size; f.unit.value = UNITS.includes(p.unit) ? p.unit : du.value;
        if (p.sell === "") { field = "sell"; glow(); } else newDraft();
        return;
      }
      f.name.value = p.name || t;
      next();
      return;
    }
    if (field === "buy" || field === "sell") {
      const n = firstNums(t);
      if (!n.length) { heard.textContent = "❓ " + T("भाव समझ नहीं आया: ", "Price not understood: ") + t; return; }
      if (/बेच|सेल|sell/i.test(t)) field = "sell";
      else if (/ख़रीद|खरीद|बाय|buy/i.test(t)) field = "buy";
      f[field].value = n[0];
      if (field === "buy" && n[1] !== undefined) { f.sell.value = n[1]; field = "sell"; }
      next();
      return;
    }
    if (field === "size") {
      const p = parse("x " + t, du.value);
      const n = firstNums(t);
      f.size.value = p.size || (n.length ? String(n[0]) : t);
      if (UNITS.includes(p.unit) && p.unit !== du.value) f.unit.value = p.unit;
      newDraft();
    }
  };
  const take = (text) => {
    const t = String(text || "").trim();
    if (!t) return;
    heard.textContent = "🗣️ " + t;
    t.split(/\s*[;]\s*/).filter(Boolean).forEach(take1);
    paint();
  };
  addB.onclick = () => { take(typ.value); typ.value = ""; typ.focus(); };
  typ.onkeydown = (e) => { if (e.key === "Enter") addB.onclick(); };

  /* माइक: एक बार दबाएँ, बोलते जाएँ; फिर दबाकर बंद */
  const R = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, on = false;
  const stop = () => { on = false; mic.style.animation = ""; mic.textContent = "🎤"; try { rec && rec.stop(); } catch (e) {} };
  const start = () => {
    if (!R) return alert(T("इस फ़ोन में बोलकर लिखना नहीं चलता, नीचे लिखकर जोड़ें", "Voice not supported, please type below"));
    on = true; mic.textContent = "⏹"; mic.style.animation = "glow .8s infinite alternate";
    rec = new R();
    rec.lang = S.lang === "en" ? "en-IN" : "hi-IN";
    rec.interimResults = true;
    rec.onresult = (e) => {
      const r = e.results[e.results.length - 1];
      if (r.isFinal) take(r[0].transcript); else heard.textContent = "… " + r[0].transcript;
    };
    rec.onerror = (e) => { if (e.error === "not-allowed") { stop(); alert(T("माइक की इजाज़त नहीं मिली", "Mic permission denied")); } };
    rec.onend = () => { if (on) setTimeout(() => { if (on) try { rec.start(); } catch (e) {} }, 250); };
    try { rec.start(); } catch (e) {}
  };
  mic.onclick = () => (on ? stop() : start());

  /* ---- सब सेव करना ---- */
  const kk = (s) => String(s || "").trim().toLowerCase();
  save.onclick = async () => {
    stop();
    const rows = [...list.children].filter((r) => !r._empty()).map((r) => r._get()).reverse();
    const bad = rows.filter((r) => !r.name).length;
    if (bad) return alert(T(bad + " लाइन में नाम नहीं है, लाल डिब्बा भरें या ✖ से हटाएँ", bad + " rows have no name"));
    const v = ven.value.trim();
    save.disabled = true; save.textContent = "⏳ " + T("सेव हो रहा है...", "Saving...");
    let added = 0, upd = 0;
    for (const r of rows) {
      const ex = ITEMS.filter(mine).find((x) => (kk(x.Item) === kk(r.name) || kk(nm(x)) === kk(r.name)) && kk(x.vendor) === kk(v) && kk(x.size) === kk(r.size));
      const data = { Item: r.name, vendor: v, size: r.size, unit: r.unit, buyPrice: r.buy, sellPrice: r.sell, shop: S.shop };
      try { data.alt = /[\u0900-\u097F]/.test(r.name) ? toEng(r.name) : await toHindi(r.name); } catch (e) {}
      try {
        if (ex) {
          if ((Number(ex.buyPrice) || 0) !== r.buy || (Number(ex.sellPrice) || 0) !== r.sell) {
            await updateDoc(doc(db, "items", ex.id), { buyPrice: r.buy, sellPrice: r.sell });
            addDoc(collection(db, "history"), { Item: ex.Item, vendor: ex.vendor || "", unit: ex.unit || r.unit, size: ex.size || "", shop: S.shop,
              oldBuy: Number(ex.buyPrice) || 0, newBuy: r.buy, oldSell: Number(ex.sellPrice) || 0, newSell: r.sell, t: Date.now() }).catch(() => {});
            upd++;
          }
        } else { data.t = Date.now(); await addDoc(collection(db, "items"), data); added++; }
      } catch (e) {}
    }
    save.disabled = false;
    list.innerHTML = ""; cur = null; newDraft(); paint();
    alert("✔️ " + T(added + " नए सामान जुड़े, " + upd + " के भाव बदले", added + " added, " + upd + " prices updated"));
    ov.style.display = "none";
    go("pList");
  };

  /* ---- खोलने का बटन (जोड़ें पेज पर, छोटा) ---- */
  const open = E("button", "btn btn2", "🎤 " + T("बोलकर लिस्ट बनाएँ (कई सामान एक साथ)", "Voice list (many items at once)"), "margin:0 0 10px;padding:11px;font-size:.98em");
  const form = $("addTitle").closest(".box");
  form.before(open);
  open.onclick = () => { ov.style.display = "block"; if (!cur) newDraft(); paint(); };
  close.onclick = () => {
    if ([...list.children].some((r) => !r._empty()) && !confirm(T("लिस्ट सेव नहीं हुई, फिर भी बंद करें?", "List not saved. Close anyway?"))) return;
    stop(); ov.style.display = "none";
  };
  paint();
})();
/* ===== बोलकर लिस्ट के सुधार: गोल माइक, होलसेलर सुझाव, "पहले से है", हिंदी नंबर, पीपे/दर्जन का हिसाब ===== */
(function () {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const ov = [...document.querySelectorAll("body > div")].find((d) => d.querySelector(".vl-g") || [...d.querySelectorAll("button")].some((b) => /अगला सामान|Next item/.test(b.textContent)));
  if (!ov) return;
  const mic = [...ov.querySelectorAll("button")].find((b) => b.textContent === "🎤" || b.textContent === "⏹");
  const save = [...ov.querySelectorAll("button.btn")].pop();
  const ven = [...ov.querySelectorAll("input")].find((i) => /🏪/.test(i.placeholder));
  const list = [...ov.children].find((d) => d.tagName === "DIV" && !d.className && !d.style.cssText && d.children.length >= 0 && d.previousElementSibling && d.previousElementSibling.classList.contains("vl-g"));
  const du = ven && ven.parentNode.querySelector("select");
  const kk = (s) => String(s || "").trim().toLowerCase();

  /* ---- गोल माइक (ऐप के बाकी माइक जैसा) ---- */
  const svg = (size) => {
    const ns = "http://www.w3.org/2000/svg", s = document.createElementNS(ns, "svg");
    [["width", size], ["height", size], ["viewBox", "0 0 24 24"], ["fill", "none"], ["stroke", "currentColor"], ["stroke-width", "2"], ["stroke-linecap", "round"]].forEach(([k, v]) => s.setAttribute(k, v));
    ["M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z", "M19 11a7 7 0 0 1-14 0", "M12 18v3"].forEach((d) => { const p = document.createElementNS(ns, "path"); p.setAttribute("d", d); s.append(p); });
    return s;
  };
  if (mic) {
    mic.style.cssText = "display:flex;align-items:center;justify-content:center;margin:8px auto 4px;width:66px;height:66px;border-radius:50%;border:0;background:var(--card);color:var(--acc);box-shadow:0 2px 10px #0003";
    const look = () => {
      const t = mic.textContent;
      if (t !== "🎤" && t !== "⏹") return;
      const on = t === "⏹";
      mic.dataset.on = on ? "1" : "";
      mic.textContent = "";
      mic.append(svg(30));
      mic.style.background = on ? "var(--acc)" : "var(--card)";
      mic.style.color = on ? "#fff" : "var(--acc)";
      mic.style.animation = on ? "glow .8s infinite alternate" : "";
    };
    new MutationObserver(look).observe(mic, { childList: true, characterData: true, subtree: true });
    look();
  }

  /* ---- होलसेलर: सुझाव + अपना माइक ---- */
  const R = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (ven) {
    const dl = E("datalist"); dl.id = "vlVenList";
    document.body.append(dl);
    ven.setAttribute("list", "vlVenList");
    const fill = () => {
      const vs = [...new Set(ITEMS.filter(mine).map((x) => (x.vendor || "").trim()).filter(Boolean))].sort();
      dl.innerHTML = "";
      vs.forEach((v) => dl.append(E("option", "", v)));
    };
    ven.addEventListener("focus", fill);
    fill();
    const vm = E("button", "", null, "width:44px;height:44px;border-radius:50%;border:0;background:var(--card);color:var(--acc);display:flex;align-items:center;justify-content:center;box-shadow:0 1px 4px #0002;align-self:center");
    vm.append(svg(20));
    ven.parentNode.style.gridTemplateColumns = "1fr 44px 100px";
    ven.after(vm);
    vm.onclick = () => {
      if (!R) return;
      const r = new R(); r.lang = S.lang === "en" ? "en-IN" : "hi-IN";
      vm.style.background = "var(--acc)"; vm.style.color = "#fff";
      r.onresult = (e) => {
        const said = e.results[0][0].transcript.trim();
        const vs = [...new Set(ITEMS.filter(mine).map((x) => (x.vendor || "").trim()).filter(Boolean))];
        ven.value = vs.find((v) => kk(v) === kk(said) || kk(toEng(said)) === kk(v)) || said;
      };
      r.onend = () => { vm.style.background = "var(--card)"; vm.style.color = "var(--acc)"; };
      try { r.start(); } catch (e) {}
    };
  }

  /* ---- हिंदी नंबर: शब्द → अंक ("2 सौ 20" → 220, "पंद्रह सौ" → 1500) ---- */
  const W = { "एक": 1, "दो": 2, "तीन": 3, "चार": 4, "पांच": 5, "पाँच": 5, "छह": 6, "छः": 6, "छे": 6, "सात": 7, "आठ": 8, "नौ": 9, "दस": 10, "ग्यारह": 11, "बारह": 12, "तेरह": 13, "चौदह": 14,
    "पंद्रह": 15, "पन्द्रह": 15, "सोलह": 16, "सत्रह": 17, "अठारह": 18, "उन्नीस": 19, "बीस": 20, "पच्चीस": 25, "तीस": 30, "पैंतीस": 35, "चालीस": 40, "पैंतालीस": 45, "पचास": 50,
    "पचपन": 55, "साठ": 60, "पैंसठ": 65, "सत्तर": 70, "पचहत्तर": 75, "अस्सी": 80, "पचासी": 85, "नब्बे": 90, "पचानवे": 95, "डेढ़": 1.5, "ढाई": 2.5 };
  const isN = (w) => /^\d+(\.\d+)?$/.test(w) || W[w] !== undefined;
  const fixNums = (s) => {
    s = __romHi(s);
    const t = String(s).replace(/[०-९]/g, (d) => "०१२३४५६७८९".indexOf(d)).replace(/(\d)[,](\d{3})/g, "$1$2").split(/\s+/).filter(Boolean);
    const out = [];
    for (let i = 0; i < t.length; i++) {
      if (!isN(t[i]) && t[i] !== "साढ़े") { out.push(t[i]); continue; }
      let v = 0, cur = 0, half = 0, j = i, ok = false;
      for (; j < t.length; j++) {
        const x = t[j];
        if (x === "साढ़े") { half = 0.5; continue; }
        if (isN(x)) {
          const n = /^\d/.test(x) ? parseFloat(x) : W[x];
          if (cur) break;
          if (v && (n >= (v % 1000 === 0 ? 1000 : 100) || (v % 1000 !== 0 && t[j + 1] === "सौ"))) break;
          cur = n; ok = true; continue;
        }
        if (x === "सौ" && ok) { v += ((cur || 1) + half) * 100; cur = 0; half = 0; continue; }
        if ((x === "हज़ार" || x === "हजार") && ok) { v += ((cur || 1) + half) * 1000; cur = 0; half = 0; continue; }
        break;
      }
      if (!ok) { out.push(t[i]); continue; }
      out.push(String(v + cur + half));
      i = j - 1;
    }
    return out.join(" ");
  };
  window.__fixNums = fixNums;
  /* फ़ोन से 5 अंदाज़े लेकर वो चुनना जिसमें नंबर सही बनें (सिर्फ़ बोलकर लिस्ट वाले माइक में) */
  if (R) {
    const proto = R.prototype;
    const oldStart = proto.start;
    proto.start = function () { if (this.interimResults) this.maxAlternatives = 5; return oldStart.apply(this, arguments); };
    const d = Object.getOwnPropertyDescriptor(proto, "onresult") || Object.getOwnPropertyDescriptor(EventTarget.prototype, "onresult");
    if (d && d.set) {
      Object.defineProperty(proto, "onresult", {
        configurable: true, get() { return d.get.call(this); },
        set(fn) {
          if (typeof fn !== "function") return d.set.call(this, fn);
          const self = this;
          d.set.call(this, function (e) {
            if (!self.interimResults) return fn.call(this, e);
            const res = [...e.results].map((r) => {
              let best = r[0].transcript, sc = -1;
              for (let k = 0; k < r.length; k++) {
                const f = fixNums(r[k].transcript);
                const s = (f.match(/\d+(\.\d+)?/g) || []).length * 3 - (f.match(/\d+(\.\d+)?/g) || []).filter((n) => n.length > 5).length * 5 - k * 0.1;
                if (s > sc) { sc = s; best = f; }
              }
              return { isFinal: r.isFinal, length: 1, 0: { transcript: best, confidence: r[0].confidence } };
            });
            return fn.call(this, { results: res, resultIndex: e.resultIndex });
          });
        }
      });
    }
  }

  /* ---- पीपे / दर्जन का हिसाब + "पहले से है" ---- */
  const unitOfWord = (w) => (/^(किलो|kg|kgs)$/i.test(w) ? "किलो" : /^(लीटर|ltr|l|litre|liter)$/i.test(w) ? "लीटर" : /^(ग्राम|g|gm|gms)$/i.test(w) ? "ग्राम" : /^(पीस|pcs|pc)$/i.test(w) ? "पीस" : /^(दर्जन|dozen|dz)$/i.test(w) ? "दर्जन" : /^(पैकेट|pkt)$/i.test(w) ? "पैकेट" : /^(डिब्बा|box)$/i.test(w) ? "डिब्बा" : /^(बोरी|bag)$/i.test(w) ? "बोरी" : null);
  const calc = (r) => {
    const f = r._f, buy = Number(f.buy.value) || 0, unit = f.unit.value;
    const m = /^\s*([\d.]+)\s*([^\d\s]*)\s*$/.exec(fixNums(f.size.value || ""));
    if (!m || !buy) return { buy, unit, note: "" };
    const q = parseFloat(m[1]), qu = m[2] ? unitOfWord(m[2]) : unit;
    if (!q) return { buy, unit, note: "" };
    if (qu === "दर्जन" || (unit === "दर्जन" && !m[2])) {
      const per = Math.round((buy / (q * 12)) * 100) / 100;
      return { buy: per, unit: "पीस", note: "🧮 ₹" + buy + " ÷ " + q * 12 + T(" पीस", " pcs") + " = ₹" + per + " / " + T("पीस", "piece") };
    }
    if (q !== 1 && qu === unit) {
      const per = Math.round((buy / q) * 100) / 100;
      return { buy: per, unit, note: "🧮 ₹" + buy + " ÷ " + q + " = ₹" + per + " / " + unit };
    }
    return { buy, unit, note: "" };
  };
  const findEx = (r) => {
    const g = r._f, n = kk(g.name.value), v = kk(ven ? ven.value : ""), z = __sz(g.size.value);
    if (!n) return null;
    const same = ITEMS.filter(mine).filter((x) => (kk(x.Item) === n || kk(nm(x)) === n || kk(x.alt) === n) && kk(x.vendor) === v);
    return same.find((x) => __sz(x.size) === z) || (!z ? same.find((x) => !__sz(x.size)) || null : null);
  };
  const refresh = () => {
    if (!list || ov.style.display === "none" || (save && save.disabled)) return;
    [...list.children].forEach((r) => {
      if (!r._f) return;
      let b = r.querySelector(".vl-info");
      if (!b) {
        b = E("div", "vl-info", null, "grid-column:1/3;font-size:.85em;display:flex;flex-wrap:wrap;gap:6px;align-items:center");
        r.append(b);
        r._mode = "update";
      }
      const c = calc(r), ex = findEx(r);
      r._ex = ex;
      const key = c.note + "|" + (ex ? ex.id + r._mode : "");
      if (b.dataset.k === key) return;
      b.dataset.k = key;
      b.innerHTML = "";
      if (c.note) b.append(E("span", "", c.note, "color:var(--acc);font-weight:700"));
      if (ex) {
        b.append(E("span", "", "⚠️ " + T("पहले से है", "Already saved") + ": ₹" + (ex.buyPrice || 0) + " / ₹" + (ex.sellPrice || 0) + (ex.size ? " (" + ex.size + ")" : ""), "color:#e65100;font-weight:700"));
        [["update", T("भाव बदलें", "Update")], ["new", T("नया जोड़ें", "Add new")], ["skip", T("छोड़ें", "Skip")]].forEach(([m, t]) => {
          const p = E("button", "pill" + (r._mode === m ? " on" : ""), t, "padding:3px 10px;font-size:.9em");
          p.onclick = () => { r._mode = m; b.dataset.k = ""; refresh(); };
          b.append(p);
        });
      }
    });
  };
  setInterval(refresh, 600);
  ov.addEventListener("input", () => setTimeout(refresh, 50));
  ov.addEventListener("change", () => setTimeout(refresh, 50));

  /* ---- सेव: ऊपर वाले हिसाब और चुनाव के साथ ---- */
  if (save && list) {
    save.addEventListener("click", async (e) => {
      e.stopImmediatePropagation(); e.preventDefault();
      if (mic && mic.dataset.on) mic.click();
      refresh();
      const rows = [...list.children].filter((r) => r._f && !r._empty()).reverse();
      const bad = rows.filter((r) => !r._f.name.value.trim()).length;
      if (bad) return alert(T(bad + " लाइन में नाम नहीं है, भरें या ✖ से हटाएँ", bad + " rows have no name"));
      const v = ven ? ven.value.trim() : "";
      save.disabled = true; save.textContent = "⏳ " + T("सेव हो रहा है...", "Saving...");
      let added = 0, upd = 0, skip = 0;
      for (const r of rows) {
        const g = r._get(), c = calc(r), ex = r._ex || findEx(r);
        const buy = c.buy, unit = c.unit;
        if (ex && r._mode === "skip") { skip++; continue; }
        try {
          if (ex && r._mode !== "new") {
            if ((Number(ex.buyPrice) || 0) !== buy || (Number(ex.sellPrice) || 0) !== g.sell) {
              await updateDoc(doc(db, "items", ex.id), { buyPrice: buy, sellPrice: g.sell });
              addDoc(collection(db, "history"), { Item: ex.Item, vendor: ex.vendor || "", unit: ex.unit || unit, size: ex.size || "", shop: S.shop,
                oldBuy: Number(ex.buyPrice) || 0, newBuy: buy, oldSell: Number(ex.sellPrice) || 0, newSell: g.sell, t: Date.now() }).catch(() => {});
              upd++;
            } else skip++;
          } else {
            const data = { Item: g.name, vendor: v, size: g.size, unit, buyPrice: buy, sellPrice: g.sell, shop: S.shop, t: Date.now() };
            try { data.alt = /[\u0900-\u097F]/.test(g.name) ? toEng(g.name) : await toHindi(g.name); } catch (er) {}
            await addDoc(collection(db, "items"), data); added++;
          }
        } catch (er) {}
      }
      save.disabled = false;
      [...list.children].forEach((r) => { const x = r.querySelector(".vl-x"); if (x) x.click(); });
      alert("✔️ " + T(added + " नए जुड़े, " + upd + " के भाव बदले" + (skip ? ", " + skip + " छोड़े" : ""), added + " added, " + upd + " updated" + (skip ? ", " + skip + " skipped" : "")));
      ov.style.display = "none";
      go("pList");
    }, true);
  }
})();
/* ===== मिलते-जुलते नाम वाली सर्च + pcs + हिसाब वाले सामान का साइज़ टैग छिपाना + सही हिंदी नाम ===== */
(function () {
  const T = (h, e) => (S.lang === "en" ? e : h);

  /* ---- नाम को आवाज़ के हिसाब से सरल करना (ring = rin, peece = piece) ---- */
  const simp = (s) => {
    let t = String(s || "");
    if (/[\u0900-\u097F]/.test(t)) t = toEng(t);
    return t.toLowerCase().replace(/[^a-z0-9 ]/g, " ")
      .replace(/ng\b/g, "n").replace(/ph/g, "f").replace(/z/g, "j").replace(/w/g, "v").replace(/ee|ea|ie|y/g, "i").replace(/oo|ou/g, "u")
      .replace(/sh/g, "s").replace(/(kh|q|c(?!h))/g, "k").replace(/gh/g, "g").replace(/bh/g, "b").replace(/dh/g, "d").replace(/th/g, "t")
      .replace(/([a-z])\1+/g, "$1").replace(/a\b/g, "").replace(/\s+/g, " ").trim();
  };
  const lev = (a, b) => {
    if (a === b) return 0;
    const m = a.length, n = b.length;
    if (!m || !n) return m || n;
    let p = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const c = [i];
      for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      p = c;
    }
    return p[n];
  };
  const sim = (a, b) => (a && b ? 1 - lev(a, b) / Math.max(a.length, b.length) : 0);
  const score = (q, x) => {
    const qs = simp(q), qt = qs.split(" ").filter((w) => w.length > 1);
    if (!qs) return 0;
    let best = 0;
    for (const nmv of [x.Item, x.alt, nm(x)]) {
      const ns = simp(nmv);
      if (!ns) continue;
      const nt = ns.split(" ");
      let s = sim(qs.replace(/ /g, ""), ns.replace(/ /g, ""));
      if (ns.includes(qs) || (qs.length >= 3 && ns.replace(/ /g, "").includes(qs.replace(/ /g, "")))) s = Math.max(s, 0.95);
      if (qt.length) {
        const hits = qt.map((w) => Math.max(...nt.map((v) => (v.startsWith(w) && w.length >= 3 ? 1 : sim(w, v)))));
        const good = hits.filter((h) => h >= 0.6);
        s = Math.max(s, good.length ? (good.reduce((a, b) => a + b, 0) / qt.length) * Math.min(1, good.length / Math.min(qt.length, nt.length)) : 0);
      }
      best = Math.max(best, s);
    }
    return best;
  };
  window.__srchScore = score;

  /* ---- हिसाब वाले सामान ("12 peace", "15 लीटर") का साइज़ टैग छिपाना ---- */
  const CNT = /^(दर्जन|dozen|dz|peace|piece|pieces|pcs|pc|पीस|नग)$/i;
  const CAT = (w) => (/^(किलो|kg|kgs|kilo)$/i.test(w) ? "किलो" : /^(लीटर|l|ltr|litre|liter)$/i.test(w) ? "लीटर" : /^(ग्राम|g|gm|gms|gram)$/i.test(w) ? "ग्राम" : null);
  const bulk = (x) => {
    const m = /^\s*([\d.]+)\s*([^\d\s.]+)\s*$/.exec(String(x.size || ""));
    if (!m) return false;
    const q = parseFloat(m[1]), w = m[2];
    if (CNT.test(w) && x.unit === "पीस" && q > 1) return true;
    if (q !== 1 && CAT(w) && CAT(w) === x.unit) return true;
    return false;
  };
  /* ---- सर्च के नीचे मिलते-जुलते सामान ---- */
  const oldR = render;
  render = function () {
    oldR();
    const q = $("q").value.trim();
    if (q.length < 2) return;
    const shown = new Set([...$("list").querySelectorAll(".card")].map((c) => { const n = c.querySelector(".nm"); return n && n.childNodes[0] ? n.childNodes[0].textContent.trim().toLowerCase() : ""; }));
    const cand = ITEMS.filter(mine).map((x) => ({ x, s: score(q, x) })).filter((o) => o.s >= 0.55 && !(shown.has(nm(o.x).trim().toLowerCase()) && (!curVen || (o.x.vendor || "—") === curVen)))
      .sort((a, b) => b.s - a.s).slice(0, 8);
    if (!cand.length) return;
    const box = E("div", "", null, "margin-top:10px");
    box.append(E("div", "mut", "🔎 " + T("मिलते-जुलते सामान (सब होलसेलर)", "Similar items (all wholesalers)"), "font-weight:700;margin:4px 6px 6px"));
    cand.forEach(({ x }) => {
      const r = E("div", "", null, "display:flex;align-items:center;gap:10px;padding:10px 14px;margin-bottom:6px;border-radius:14px;background:var(--card);box-shadow:0 1px 4px #0002;cursor:pointer");
      const left = E("div", "", null, "flex:1;min-width:0");
      const other = nm(x) === x.Item ? x.alt : x.Item;
      left.append(E("div", "", nm(x) + (other && other !== nm(x) ? " (" + other + ")" : ""), "font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"));
      left.append(E("div", "mut", (x.vendor || "—") + (x.size && !bulk(x) ? " • " + x.size : ""), "font-size:.85em"));
      const rt = E("div", "", null, "text-align:right");
      rt.append(E("div", "", "₹" + (x.sellPrice || 0), "font-weight:800;color:var(--acc);font-size:1.1em"));
      if (typeof ROLE === "undefined" || ROLE !== "worker") rt.append(E("div", "mut", T("ख़रीद ", "Buy ") + "₹" + (x.buyPrice || 0), "font-size:.8em"));
      r.append(left, rt);
      r.onclick = () => window.openSheet(x);
      box.append(r);
    });
    $("list").append(box);
  };

  const key = (n, v, z) => [n, v, z].map((s) => String(s || "").trim().toLowerCase()).join("|");
  const oldR2 = render;
  render = function () {
    oldR2();
    const map = new Map();
    ITEMS.filter(mine).forEach((x) => map.set(key(nm(x), x.vendor || "—", x.size), x));
    $("list").querySelectorAll(".card").forEach((c) => {
      const n = c.querySelector(".nm"), sz = c.querySelector(".tag.size");
      if (!n || !sz) return;
      const ven = [...c.querySelectorAll(".tag")].find((t) => !t.classList.contains("size"));
      const x = map.get(key(n.childNodes[0] ? n.childNodes[0].textContent : "", ven ? ven.textContent : "—", sz.textContent));
      if (x && bulk(x)) sz.style.display = "none";
    });
  };

  const oldS = window.openSheet;
  window.openSheet = (x) => { oldS(x); if (bulk(x)) { const sub = $("sheetBox").querySelector(".mut"); if (sub && x.size) sub.textContent = sub.textContent.replace(x.size, "").trim(); } };

  /* ---- Piece → pcs ---- */
  const fixText = (root) => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let t;
    while ((t = w.nextNode())) if (/\bPieces?\b/.test(t.nodeValue)) t.nodeValue = t.nodeValue.replace(/\bPieces?\b/g, "pcs");
  };
  if (S.lang === "en") {
    new MutationObserver((ms) => ms.forEach((m) => {
      if (m.type === "characterData") { if (/\bPieces?\b/.test(m.target.nodeValue)) m.target.nodeValue = m.target.nodeValue.replace(/\bPieces?\b/g, "pcs"); }
      else m.addedNodes.forEach((n) => (n.nodeType === 3 ? (/\bPieces?\b/.test(n.nodeValue) && (n.nodeValue = n.nodeValue.replace(/\bPieces?\b/g, "pcs"))) : n.nodeType === 1 && fixText(n)));
    })).observe(document.body, { childList: true, subtree: true, characterData: true });
    fixText(document.body);
  }

  /* ---- सही हिंदी नाम: "rin" → रिन, "ऋण" नहीं ---- */
  const pickHi = async (t) => {
    try {
      const r = await fetch("https://inputtools.google.com/request?itc=hi-t-i0-und&num=5&text=" + encodeURIComponent(t));
      const j = await r.json();
      const c = (j[1][0][1] || []).filter(Boolean);
      const want = simp(t);
      const ok = c.filter((h) => !/[ऋृ]/.test(h));
      const pool = ok.length ? ok : c;
      pool.sort((a, b) => sim(simp(b), want) - sim(simp(a), want));
      return pool[0] || "";
    } catch (e) { return ""; }
  };
  toHindi = pickHi;
  /* पुराने सामान में जहाँ "ऋ" वाला ग़लत नाम बना है, उसे एक बार ठीक करना */
  (async () => {
    if (localStorage.getItem("rlAltFix1")) return;
    for (let i = 0; i < 40 && !ITEMS.length; i++) await new Promise((ok) => setTimeout(ok, 500));
    if (!ITEMS.length || !navigator.onLine) return;
    const bad = ITEMS.filter(mine).filter((x) => x.Item && !/[\u0900-\u097F]/.test(x.Item) && /[ऋृ]/.test(x.alt || ""));
    let fail = 0;
    for (const x of bad) {
      const h = await pickHi(x.Item);
      if (!h) { fail++; continue; }
      if (h !== x.alt) await updateDoc(doc(db, "items", x.id), { alt: h }).catch(() => {});
    }
    if (!fail) localStorage.setItem("rlAltFix1", "1");
  })();

  render();
})();
/* ===== सर्च का मिलान सख़्त + हिंदी नाम में नंबर/RS न आएँ ===== */
(function () {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const simp = (s) => {
    let t = String(s || "");
    if (/[ऀ-ॿ]/.test(t)) t = toEng(t);
    return t.toLowerCase().replace(/[^a-z0-9 ]/g, " ")
      .replace(/ng\b/g, "n").replace(/ph/g, "f").replace(/z/g, "j").replace(/w/g, "v").replace(/ee|ea|ie|y/g, "i").replace(/oo|ou/g, "u")
      .replace(/sh/g, "s").replace(/(kh|q|c(?!h))/g, "k").replace(/gh/g, "g").replace(/bh/g, "b").replace(/dh/g, "d").replace(/th/g, "t")
      .replace(/([a-z])\1+/g, "$1").replace(/a\b/g, "").replace(/\s+/g, " ").trim();
  };
  const lev = (a, b) => {
    const m = a.length, n = b.length;
    if (!m || !n) return m || n;
    let p = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const c = [i];
      for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      p = c;
    }
    return p[n];
  };
  const sim = (a, b) => (a && b ? 1 - lev(a, b) / Math.max(a.length, b.length) : 0);

  /* शब्द तभी मिलेगा जब नाम का कोई शब्द उन्हीं अक्षरों से शुरू हो, या लगभग पूरा एक जैसा हो */
  const tokOk = (w, v) => (v.startsWith(w) || (v.length >= 3 && w.startsWith(v)) || (w.length >= 4 && v.length >= 4 && sim(w, v) >= 0.75)) ? 1 : 0;
  const score = (q, x) => {
    const qt = simp(q).split(" ").filter((w) => w.length >= 2 && !/^\d+$/.test(w));
    if (!qt.length) return 0;
    let best = 0;
    for (const nmv of [x.Item, x.alt, nm(x)]) {
      const ns = simp(nmv);
      if (!ns) continue;
      const nt = ns.split(" ");
      const hit = qt.filter((w) => nt.some((v) => tokOk(w, v))).length;
      const need = qt.length >= 3 ? qt.length - 1 : qt.length;
      let s = hit >= need ? hit / qt.length : 0;
      const qc = qt.join(""), nc = nt.join("");
      if (qc.length >= 3 && nc.startsWith(qc)) s = Math.max(s, 1);
      best = Math.max(best, s);
    }
    return best;
  };
  window.__srchScore = score;

  /* पिछले "मिलते-जुलते" डिब्बे को हटाकर नए नियम से बनाना */
  const bulk = (x) => {
    const m = /^\s*([\d.]+)\s*([^\d\s.]+)\s*$/.exec(String(x.size || ""));
    if (!m) return false;
    const q = parseFloat(m[1]), w = m[2];
    if (/^(दर्जन|dozen|dz|peace|piece|pieces|pcs|pc|पीस|नग)$/i.test(w) && x.unit === "पीस" && q > 1) return true;
    const cat = (u) => (/^(किलो|kg|kgs|kilo)$/i.test(u) ? "किलो" : /^(लीटर|l|ltr|litre|liter)$/i.test(u) ? "लीटर" : /^(ग्राम|g|gm|gms|gram)$/i.test(u) ? "ग्राम" : null);
    return q !== 1 && cat(w) && cat(w) === x.unit;
  };
  const oldR = render;
  render = function () {
    oldR();
    [...$("list").children].forEach((d) => { const h = d.firstElementChild; if (h && /^🔎/.test(h.textContent)) d.remove(); });
    const q = $("q").value.trim();
    if (q.length < 2) return;
    const shown = new Set([...$("list").querySelectorAll(".card")].map((c) => { const n = c.querySelector(".nm"); return n && n.childNodes[0] ? n.childNodes[0].textContent.trim().toLowerCase() : ""; }));
    const cand = ITEMS.filter(mine).map((x) => ({ x, s: score(q, x) })).filter((o) => o.s >= 0.6 && !(shown.has(nm(o.x).trim().toLowerCase()) && (!curVen || (o.x.vendor || "—") === curVen)))
      .sort((a, b) => b.s - a.s).slice(0, 8);
    if (!cand.length) return;
    const box = E("div", "", null, "margin-top:10px");
    box.append(E("div", "mut", "🔎 " + T("मिलते-जुलते सामान (सब होलसेलर)", "Similar items (all wholesalers)"), "font-weight:700;margin:4px 6px 6px"));
    cand.forEach(({ x }) => {
      const r = E("div", "", null, "display:flex;align-items:center;gap:10px;padding:10px 14px;margin-bottom:6px;border-radius:14px;background:var(--card);box-shadow:0 1px 4px #0002;cursor:pointer");
      const left = E("div", "", null, "flex:1;min-width:0");
      const other = nm(x) === x.Item ? x.alt : x.Item;
      left.append(E("div", "", nm(x) + (other && other !== nm(x) ? " (" + other + ")" : ""), "font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"));
      left.append(E("div", "mut", (x.vendor || "—") + (x.size && !bulk(x) ? " • " + x.size : ""), "font-size:.85em"));
      const rt = E("div", "", null, "text-align:right");
      rt.append(E("div", "", "₹" + (x.sellPrice || 0), "font-weight:800;color:var(--acc);font-size:1.1em"));
      if (typeof ROLE === "undefined" || ROLE !== "worker") rt.append(E("div", "mut", T("ख़रीद ", "Buy ") + "₹" + (x.buyPrice || 0), "font-size:.8em"));
      r.append(left, rt);
      r.onclick = () => window.openSheet(x);
      box.append(r);
    });
    $("list").append(box);
  };

  /* ---- हिंदी नाम: सिर्फ़ नाम वाले शब्द, नंबर/70G/RS.15 नहीं; Google का पहला सही सुझाव ---- */
  const clean = (t) => String(t || "").replace(/(rs\.?|₹)\s*[\d.]+/gi, " ").replace(/\b[\d.]+\s*(kg|kgs|g|gm|gms|ml|l|ltr|pcs|pc|p)?\b/gi, " ").replace(/[()\-_/.,]+/g, " ").replace(/\s+/g, " ").trim();
  const hi = async (t) => {
    const c0 = clean(t);
    if (!c0) return "";
    try {
      const r = await fetch("https://inputtools.google.com/request?itc=hi-t-i0-und&num=5&text=" + encodeURIComponent(c0));
      const j = await r.json();
      const c = (j[1][0][1] || []).filter(Boolean);
      const want = simp(c0);
      return c.find((h) => !/[ऋृ]/.test(h) && sim(simp(h), want) >= 0.5) || c.find((h) => !/[ऋृ]/.test(h)) || c[0] || "";
    } catch (e) { return ""; }
  };
  toHindi = hi;
  /* पुराने सामान: जिनके हिंदी नाम में अंक या "रस." जैसा कचरा आ गया, उन्हें एक बार ठीक करना */
  (async () => {
    if (localStorage.getItem("rlAltFix2")) return;
    for (let i = 0; i < 40 && !ITEMS.length; i++) await new Promise((ok) => setTimeout(ok, 500));
    if (!ITEMS.length || !navigator.onLine) return;
    const bad = ITEMS.filter(mine).filter((x) => x.Item && !/[ऀ-ॿ]/.test(x.Item) && /\d/.test(x.Item) && /[०-९\d]|रस\./.test(x.alt || ""));
    let fail = 0;
    for (const x of bad) {
      const h = await hi(x.Item);
      if (!h) { fail++; continue; }
      if (h !== x.alt) await updateDoc(doc(db, "items", x.id), { alt: h }).catch(() => {});
    }
    if (!fail) localStorage.setItem("rlAltFix2", "1");
  })();

  render();
})();
/* ===== चार कामों का पहला हिस्सा: Google लॉगिन + डेटा पर मालिक का नाम + बेच भाव बोलकर सुनाना ===== */
(function () {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const AUTH = "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

  /* ---- 1. Google से लॉगिन (लॉगिन पेज पर) ---- */
  const gBtn = E("button", "btn btn2", "🔐 " + T("Google से लॉगिन करें", "Sign in with Google"), "margin-top:14px");
  const orTxt = E("div", "mut", T("— या —", "— or —"), "margin-top:12px");
  const recap = $("recap");
  if (recap) recap.before(orTxt, gBtn);
  gBtn.onclick = async () => {
    try {
      const A = await import(AUTH);
      const p = new A.GoogleAuthProvider();
      p.setCustomParameters({ prompt: "select_account" });
      try { await A.signInWithPopup(auth, p); }
      catch (e) {
        if (/popup|cancelled|blocked|operation-not-supported/i.test(String(e.code || e.message))) await A.signInWithRedirect(auth, p);
        else throw e;
      }
    } catch (e) {
      alert(T("Google लॉगिन नहीं हुआ: ", "Google sign-in failed: ") + (e.code || e.message) +
        (/operation-not-allowed/.test(String(e.code)) ? T("\n(Firebase में Google वाला लॉगिन अभी चालू नहीं है)", "\n(Google sign-in is not enabled in Firebase yet)") : ""));
    }
  };
  import(AUTH).then((A) => A.getRedirectResult(auth).catch(() => {}));

  /* ---- 2. सेटिंग में: फ़ोन वाले खाते से Google जोड़ना (ताकि दोनों से वही डेटा खुले) ---- */
  const box = E("div", "box");
  box.append(E("h3", "", "🔐 " + T("लॉगिन और खाता", "Login and account"), "margin:0 0 8px"));
  const who = E("div", "mut", "", "margin-bottom:8px;font-weight:700");
  const link = E("button", "btn btn2", "🔗 " + T("अपना Google खाता जोड़ें", "Link my Google account"));
  box.append(who, link);
  $("pSet").append(box);
  const showWho = () => {
    const u = auth.currentUser;
    if (!u) return;
    const g = (u.providerData || []).find((p) => p.providerId === "google.com");
    const ph = (u.providerData || []).find((p) => p.providerId === "phone");
    who.textContent = (ph ? "📱 " + (ph.phoneNumber || u.phoneNumber || "") + "  " : "") + (g ? "✉️ " + (g.email || "") : "");
    link.style.display = g ? "none" : "";
  };
  setTimeout(showWho, 1500);
  link.onclick = async () => {
    try {
      const A = await import(AUTH);
      const p = new A.GoogleAuthProvider();
      p.setCustomParameters({ prompt: "select_account" });
      await A.linkWithPopup(auth.currentUser, p);
      showWho();
      alert("✔️ " + T("Google खाता जुड़ गया। अब फ़ोन नंबर या Google, किसी से भी लॉगिन करें, यही डेटा खुलेगा।", "Google linked. Now either phone or Google opens the same data."));
    } catch (e) {
      const c = String(e.code || e.message);
      alert(/already-in-use|credential-already/.test(c) ? T("ये Google खाता किसी और लॉगिन से जुड़ चुका है।", "This Google account is already used by another login.")
        : /operation-not-allowed/.test(c) ? T("Firebase में Google वाला लॉगिन अभी चालू नहीं है।", "Google sign-in is not enabled in Firebase yet.")
        : T("नहीं जुड़ा: ", "Could not link: ") + c);
    }
  };

  /* ---- 3. हर सामान पर मालिक का नाम (uid) लगाना — आगे प्राइवेसी के लिए ---- */
  const stamp = async () => {
    const u = auth.currentUser;
    if (!u || !navigator.onLine) return;
    for (const x of ITEMS) if (!x.uid) { x.uid = u.uid; updateDoc(doc(db, "items", x.id), { uid: u.uid }).catch(() => {}); }
    if (localStorage.getItem("rlStamp1") === u.uid) return;
    let ok = true;
    for (const c of ["history", "shops", "vendors", "cats"]) {
      try {
        const s = await getDocs(collection(db, c));
        for (const d of s.docs) if (!d.data().uid) await updateDoc(doc(db, c, d.id), { uid: u.uid }).catch(() => { ok = false; });
      } catch (e) { ok = false; }
    }
    if (ok) localStorage.setItem("rlStamp1", u.uid);
  };
  const oldOn = window.onItems;
  window.onItems = (s) => { if (oldOn) oldOn(s); setTimeout(stamp, 2000); };
  setTimeout(stamp, 4000);

  /* ---- 4. सामान पर दबाने से बेच भाव बोलना ---- */
  if (S.speak === undefined) { S.speak = true; saveS(); }
  const UH = { "किलो": "किलो", "ग्राम": "ग्राम", "लीटर": "लीटर", "पीस": "पीस", "पैकेट": "पैकेट", "दर्जन": "दर्जन", "डिब्बा": "डिब्बा", "बोरी": "बोरी" };
  const say = (x) => {
    if (!window.speechSynthesis) return;
    const name = /[ऀ-ॿ]/.test(x.Item || "") ? x.Item : (x.alt || x.Item || "");
    const price = Number(x.sellPrice) || 0;
    if (!price) return;
    const r = Math.floor(price), p = Math.round((price - r) * 100);
    const t = name.replace(/(rs\.?)\s*[\d.]+|[\d.]+\s*(g|gm|kg|ml)\b/gi, " ") + ", " + r + " रुपये" + (p ? " " + p + " पैसे" : "") + " " + (UH[x.unit] || "");
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t);
    u.lang = "hi-IN";
    const v = speechSynthesis.getVoices().find((v) => /hi[-_]IN/i.test(v.lang));
    if (v) u.voice = v;
    u.rate = 0.95;
    speechSynthesis.speak(u);
  };
  const oldS = window.openSheet;
  window.openSheet = (x) => {
    oldS(x);
    const b = E("button", "btn btn2", "🔊 " + T("भाव सुनें", "Hear price"));
    b.onclick = () => say(x);
    const share = $("sheetBox").querySelector("button");
    if (share) share.before(b); else $("sheetBox").append(b);
    if (S.speak) say(x);
  };
  const sp = E("label", "", null, "display:flex;align-items:center;gap:10px;margin-top:10px;font-weight:600");
  const cb = E("input"); cb.type = "checkbox"; cb.checked = !!S.speak; cb.style.width = "22px"; cb.style.height = "22px";
  cb.onchange = () => { S.speak = cb.checked; saveS(); };
  sp.append(cb, document.createTextNode("🔊 " + T("सामान पर दबाने से बेच भाव बोलकर सुनाएँ", "Speak sell price when an item is tapped")));
  box.append(sp);
})();

/* ===== सुधार 33: भाव पर दबाओ तो सिर्फ़ भाव बोले, बाकी कार्ड पर दबाओ तो Edit खिड़की ===== */
(() => {
  const st = document.createElement("style");
  st.textContent = "#list .card .spk{font-size:.75em;margin-left:4px;opacity:.85}" +
    "#list .card .sell{cursor:pointer;padding:2px 0 2px 8px}" +
    "#list .card .sell.talk{transform:scale(1.08);transition:transform .15s}";
  document.head.append(st);

  const say = (x) => {
    if (!window.speechSynthesis) return;
    const name = /[ऀ-ॿ]/.test(x.Item || "") ? x.Item : (x.alt || x.Item || "");
    const price = Number(x.sellPrice) || 0;
    if (!price) return;
    const r = Math.floor(price), p = Math.round((price - r) * 100);
    const t = name.replace(/(rs\.?)\s*[\d.]+|[\d.]+\s*(g|gm|kg|ml)\b/gi, " ") + ", " + r + " रुपये" + (p ? " " + p + " पैसे" : "") + " " + (x.unit || "");
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t);
    u.lang = "hi-IN";
    const v = speechSynthesis.getVoices().find((v) => /hi[-_]IN/i.test(v.lang));
    if (v) u.voice = v;
    u.rate = 0.95;
    speechSynthesis.speak(u);
  };

  /* भाव वाले हिस्से पर दबाया या नहीं, यह पहले पकड़ लो */
  let onlySpeak = null;
  document.addEventListener("click", (e) => {
    const card = e.target.closest && e.target.closest("#list .card");
    if (!card) return;
    const sell = card.querySelector(".sell");
    const col = sell && sell.parentElement;
    if (col && col !== card && col.contains(e.target)) {
      onlySpeak = sell;
      setTimeout(() => { onlySpeak = null; }, 0);
    }
  }, true);

  const oldS = window.openSheet;
  window.openSheet = (x) => {
    if (onlySpeak) {
      const el = onlySpeak; onlySpeak = null;
      el.classList.add("talk"); setTimeout(() => el.classList.remove("talk"), 300);
      say(x);
      return;
    }
    const keep = S.speak; S.speak = false;
    try { oldS(x); } finally { S.speak = keep; }
  };

  /* हर भाव के पास 🔊 निशान */
  const addIcons = () => {
    const L = $("list"); if (!L) return;
    L.querySelectorAll(".card .sell").forEach((s) => {
      if (!s.querySelector(".spk")) s.append(E("span", "spk", "🔊"));
    });
  };
  const L = $("list");
  if (L) new MutationObserver(addIcons).observe(L, { childList: true, subtree: true });
  addIcons();
})();
(() => {
  const hide = () => document.querySelectorAll("#pSet label").forEach((l) => { if (/दबाने से बेच भाव|Speak sell price/.test(l.textContent)) l.remove(); });
  hide(); setTimeout(hide, 3000);
})();


/* ===== सुधार 34: पुराना बचा सामान मालिक के नाम, वर्कर मोड, नई साफ़ सेटिंग ===== */
(() => {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const me = () => auth.currentUser && auth.currentUser.uid;

  /* ---- 1. ताले से पहले: जिस पुराने सामान पर मालिक का नाम नहीं, उस पर लगा दो (सिर्फ़ मालिक के फ़ोन पर) ---- */
  ownerReady.then(async () => {
    const u = me();
    if (!u || ROLE !== "owner" || localStorage.getItem("rlStamp2") === u || !navigator.onLine) return;
    for (const c of ["items", "history", "shops", "vendors", "cats"]) {
      try {
        const s = await _getDocs(collection(db, c));
        if (s.docs.some((d) => d.data().uid && d.data().uid !== u)) return; /* किसी और का डेटा दिखा तो कुछ न छुओ */
        for (const d of s.docs) if (!d.data().uid) await updateDoc(doc(db, c, d.id), { uid: u }).catch(() => {});
      } catch (e) {}
    }
    localStorage.setItem("rlStamp2", u);
  });

  /* ---- 2. वर्कर का फ़ोन: सिर्फ़ नाम और बेच भाव ---- */
  const st = document.createElement("style");
  st.textContent =
    "html.wk nav button[data-p=pAdd],html.wk #venBar,html.wk header .ibtn,html.wk #waBtn,html.wk #pdfBtn,html.wk #list .cheap{display:none!important}" +
    "html.wk #list .card>div:first-child>*:not(.nm):not(.size){display:none!important}" +
    "#pSet .box.acc{padding:0 16px!important;overflow:hidden}" +
    "#pSet .box.acc>h3{display:flex;align-items:center;gap:8px;margin:0 -16px!important;padding:14px 16px;cursor:pointer;font-size:1em}" +
    "#pSet .box.acc>h3 .st{margin-left:auto;font-size:.8em;font-weight:500;opacity:.6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:45%}" +
    "#pSet .box.acc>h3 .ar{opacity:.5;font-weight:400;transition:transform .2s}" +
    "#pSet .box.acc.open>h3 .ar{transform:rotate(90deg)}" +
    "#pSet .box.acc.open{padding-bottom:14px!important}" +
    "#pSet .box.acc:not(.open)>:not(h3){display:none!important}" +
    "#pSet .wkcode{font-size:2em;font-weight:800;letter-spacing:6px;text-align:center;margin:10px 0;color:var(--acc)}" +
    "#pSet .wkrow{display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #8883}" +
    "#pSet .wkrow button{margin-left:auto;width:auto;padding:6px 12px;margin-top:0}";
  document.head.append(st);

  /* वर्कर: कैटेगरी जोड़ने वाला बटन और "देर तक दबाएँ" वाली लाइन छिपाओ */
  const catFix = () => {
    if (ROLE !== "worker") return;
    const cb = $("catBar"); if (!cb) return;
    [...cb.children].forEach((c) => { if (/^\s*➕/.test(c.textContent) || c.classList.contains("mut")) c.style.display = "none"; });
    const ss = $("shopSel");
    if (ss) [...ss.options].forEach((o) => { if (o.value === "__new") o.remove(); });
  };
  ownerReady.then(() => {
    catFix();
    if ($("catBar")) new MutationObserver(catFix).observe($("catBar"), { childList: true });
    if ($("shopSel")) new MutationObserver(catFix).observe($("shopSel"), { childList: true });
  });

  /* वर्कर: सामान पर दबाने से सिर्फ़ नाम, भाव और 🔊 */
  let inSell = false;
  document.addEventListener("click", (e) => {
    const card = e.target.closest && e.target.closest("#list .card");
    const sell = card && card.querySelector(".sell");
    inSell = !!(sell && sell.parentElement !== card && sell.parentElement.contains(e.target));
    setTimeout(() => { inSell = false; }, 0);
  }, true);
  const sayIt = (x) => {
    if (!window.speechSynthesis) return;
    const name = /[ऀ-ॿ]/.test(x.Item || "") ? x.Item : (x.alt || x.Item || "");
    const pr = Number(x.sellPrice) || 0; if (!pr) return;
    const r = Math.floor(pr), p = Math.round((pr - r) * 100);
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(name.replace(/(rs\.?)\s*[\d.]+|[\d.]+\s*(g|gm|kg|ml)\b/gi, " ") + ", " + r + " रुपये" + (p ? " " + p + " पैसे" : "") + " " + (x.unit || ""));
    u.lang = "hi-IN";
    const v = speechSynthesis.getVoices().find((v) => /hi[-_]IN/i.test(v.lang)); if (v) u.voice = v;
    u.rate = 0.95;
    speechSynthesis.speak(u);
  };
  const prevSheet = window.openSheet;
  window.openSheet = (x) => {
    if (ROLE !== "worker") return prevSheet(x);
    if (inSell) { inSell = false; sayIt(x); return; }
    const box = $("sheetBox");
    box.innerHTML = "";
    box.append(
      E("div", "nm", nm(x) + (x.alt && S.dual ? " (" + x.alt + ")" : "")),
      E("div", "mut", x.size || ""),
      E("div", "sell", money(Number(x.sellPrice) || 0) + " /" + unitOf(x), "text-align:center;margin:14px 0;font-size:2em")
    );
    const bS = E("button", "btn", "🔊 " + T("भाव सुनें", "Hear price"));
    bS.onclick = () => sayIt(x);
    const bC = E("button", "btn btn2", T("बंद करें", "Close"));
    bC.onclick = () => $("sheet").classList.remove("on");
    box.append(bS, bC);
    $("sheet").classList.add("on");
  };

  /* ---- 3. नंबर और Gmail आधे छिपे ---- */
  const mask = (t) => t
    .replace(/\+?\d[\d\s-]{5,}(\d{4})/g, "••••••$1")
    .replace(/([A-Za-z0-9._%+-]{2})[A-Za-z0-9._%+-]*@/g, "$1•••@");
  const maskIn = (root) => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) { const m = mask(n.nodeValue); if (m !== n.nodeValue) n.nodeValue = m; }
  };

  /* ---- 4. वर्कर वाला डिब्बा ---- */
  const CH = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const newCode = () => Array.from({ length: 6 }, () => CH[Math.floor(Math.random() * CH.length)]).join("");
  const wkBox = E("div", "box");
  wkBox.dataset.k = "wk";
  const drawWk = async () => {
    wkBox.innerHTML = "";
    const h = E("h3", "", "👷 " + T("वर्कर", "Workers"));
    wkBox.append(h);
    if (ROLE === "worker") {
      wkBox.append(E("div", "mut", T("आप एक दुकान के वर्कर हैं। आप सिर्फ़ सामान का नाम और बेच भाव देख सकते हैं।", "You are a worker of a shop. You can only see item names and sell prices.")));
      const lv = E("button", "btn btn2", "🚪 " + T("वर्कर मोड छोड़ें", "Leave worker mode"));
      lv.onclick = async () => {
        if (!confirm(T("वर्कर मोड छोड़ें? फिर मालिक की दुकान नहीं दिखेगी।", "Leave worker mode?"))) return;
        try { await deleteDoc(doc(db, "members", me())); } catch (e) {}
        localStorage.removeItem("rlOwner_" + me());
        location.reload();
      };
      wkBox.append(lv);
      fixHead(wkBox);
      return;
    }
    wkBox.append(E("div", "mut", T("वर्कर के फ़ोन में सिर्फ़ सामान का नाम और बेच भाव दिखेगा। ख़रीद भाव, मुनाफ़ा और होलसेलर नहीं दिखेंगे, और वो कुछ बदल या मिटा नहीं सकेगा।",
      "A worker's phone shows only item names and sell prices — no buy price, margin or wholesaler, and no editing.")));
    const codeShow = E("div", "wkcode", localStorage.getItem("rlInvite") || "");
    const mk = E("button", "btn", "🔑 " + T(localStorage.getItem("rlInvite") ? "नया कोड बनाएँ" : "वर्कर जोड़ने का कोड बनाएँ", "Make worker code"));
    mk.onclick = async () => {
      const old = localStorage.getItem("rlInvite");
      const c = newCode();
      try {
        await setDoc(doc(db, "invites", c), { owner: me(), t: Date.now() });
        if (old) deleteDoc(doc(db, "invites", old)).catch(() => {});
        localStorage.setItem("rlInvite", c);
        alert(T("कोड बन गया: " + c + "\n\nवर्कर अपने फ़ोन में ऐप खोलकर, अपने नंबर से लॉगिन करके, सेटिंग → 👷 वर्कर में ये कोड डाले।",
          "Code: " + c + "\n\nThe worker logs in on their phone and enters it in Settings → 👷 Workers."));
      } catch (e) { alert(T("कोड नहीं बना: ", "Could not make code: ") + (e.code || e.message)); }
      drawWk();
    };
    wkBox.append(codeShow, mk);
    if (localStorage.getItem("rlInvite")) {
      wkBox.append(E("div", "mut", T("ये कोड वर्कर को बताइए। काम हो जाए तो कोड बंद कर दीजिए।", "Give this code to the worker, then close it.")));
      const cl = E("button", "btn btn2", "✖ " + T("कोड बंद करें", "Close code"));
      cl.onclick = async () => {
        try { await deleteDoc(doc(db, "invites", localStorage.getItem("rlInvite"))); } catch (e) {}
        localStorage.removeItem("rlInvite"); drawWk();
      };
      wkBox.append(cl);
    }
    const list = E("div");
    wkBox.append(E("div", "mut", T("आपके वर्कर:", "Your workers:"), "margin-top:12px;font-weight:700"), list);
    try {
      const s = await _getDocs(query(collection(db, "members"), where("owner", "==", me())));
      if (s.empty) list.append(E("div", "mut", T("अभी कोई वर्कर नहीं", "No workers yet")));
      s.docs.forEach((d) => {
        const r = E("div", "wkrow");
        r.append(E("span", "", "👷 " + mask(d.data().name || d.id.slice(0, 6))));
        const del = E("button", "btn btn2", T("हटाएँ", "Remove"), "color:#d32f2f");
        del.onclick = async () => {
          if (!confirm(T("इस वर्कर को हटाएँ? फिर उसके फ़ोन में आपकी दुकान नहीं दिखेगी।", "Remove this worker?"))) return;
          try { await deleteDoc(doc(db, "members", d.id)); } catch (e) { alert(e.code || e.message); }
          drawWk();
        };
        r.append(del); list.append(r);
      });
      const st = h.querySelector(".st"); if (st) st.textContent = s.size ? s.size + " " + T("वर्कर", "workers") : "";
      wkBox.dataset.n = s.size || "";
    } catch (e) { list.append(E("div", "mut", T("लिस्ट अभी नहीं खुली (नेट देखें)", "Could not load list"))); }
    /* दूसरे की दुकान का वर्कर बनना */
    wkBox.append(E("div", "mut", T("किसी और दुकान के वर्कर बनना है? उसका कोड डालिए:", "Joining someone's shop as a worker? Enter their code:"), "margin-top:14px"));
    const inp = E("input"); inp.placeholder = "ABC123"; inp.style.textTransform = "uppercase"; inp.maxLength = 6;
    const jn = E("button", "btn btn2", "👷 " + T("वर्कर बनें", "Join as worker"));
    jn.onclick = async () => {
      const c = inp.value.trim().toUpperCase();
      if (c.length !== 6) return alert(T("6 अक्षर का कोड डालिए", "Enter the 6-letter code"));
      try {
        const iv = await getDoc(doc(db, "invites", c));
        if (!iv.exists()) return alert(T("ये कोड ग़लत है या बंद हो चुका है", "Wrong or closed code"));
        const o = iv.data().owner;
        if (o === me()) return alert(T("ये आपका अपना ही कोड है", "This is your own code"));
        if (!confirm(T("वर्कर बनते ही इस फ़ोन में आपकी अपनी लिस्ट नहीं, मालिक की दुकान दिखेगी। आगे बढ़ें?", "Your own list will be replaced by the owner's shop. Continue?"))) return;
        const pd = (auth.currentUser.providerData || []).map((p) => p.phoneNumber || p.email).filter(Boolean)[0] || auth.currentUser.phoneNumber || "";
        await setDoc(doc(db, "members", me()), { owner: o, code: c, name: pd, t: Date.now() });
        localStorage.removeItem("rlOwner_" + me());
        location.reload();
      } catch (e) { alert(T("नहीं जुड़ा: ", "Could not join: ") + (e.code || e.message)); }
    };
    wkBox.append(inp, jn);
    fixHead(wkBox);
  };

  /* ---- 5. नई साफ़ सेटिंग: हर डिब्बा एक लाइन, दबाने पर खुले ---- */
  const status = (box) => {
    const t = (box.querySelector("h3") || {}).textContent || "";
    if (/खाता|Account|लॉगिन/i.test(t)) { const m = box.querySelector(".mut"); return m ? mask(m.textContent.replace(/[📱📧✉️]/gu, "").trim().split(/\s{2,}|\n/)[0]) : ""; }
    if (/भाषा|Language/i.test(t)) return S.lang === "en" ? "English" : "हिंदी";
    if (/मुद्रा|Currency/i.test(t)) return S.cur === "₹" ? "₹ " + T("रुपया", "Rupee") : S.cur;
    if (/PIN/.test(t)) return S.pin ? T("चालू", "On") : T("बंद", "Off");
    if (/दिखावट|डिस्प्ले|Display|Look/i.test(t)) return T("रंग, डार्क मोड, अक्षर", "Colour, dark, font");
    if (/बैकअप|Backup/i.test(t)) {
      const b = Number(localStorage.getItem("rlBak") || 0);
      if (!b) return T("अभी नहीं बना", "None yet");
      const d = Math.floor((Date.now() - b) / 864e5);
      return d === 0 ? T("आज", "Today") : d === 1 ? T("कल", "Yesterday") : d + T(" दिन पहले", " days ago");
    }
    if (box.dataset.k === "wk") return box.dataset.n ? box.dataset.n + " " + T("वर्कर", "workers") : "";
    return "";
  };
  const RENAME = [[/बैकअप और बिना नेट/, "बैकअप"], [/लॉगिन और खाता/, "खाता"], [/Excel से सामान$/, "Excel से सामान डालें"], [/Backup and offline/, "Backup"], [/Login and account/, "Account"]];
  const fixHead = (box) => {
    const h = box.querySelector(":scope > h3"); if (!h) return;
    box.classList.add("acc");
    if (!h.querySelector(".ar")) {
      const txt = h.firstChild && h.firstChild.nodeType === 3 ? h.firstChild : null;
      if (txt) RENAME.forEach(([a, b]) => { txt.nodeValue = txt.nodeValue.replace(a, b); });
      h.append(E("span", "st", ""), E("span", "ar", "›"));
      h.onclick = () => {
        const op = !box.classList.contains("open");
        $("pSet").querySelectorAll(".box.acc.open").forEach((b) => b.classList.remove("open"));
        if (op) box.classList.add("open");
      };
    }
    const sv = status(box), se = h.querySelector(".st");
    if (se.textContent !== sv) se.textContent = sv;
  };
  const ORDER = [/खाता|Account|लॉगिन/i, /दिखावट|डिस्प्ले|Display|Look/i, /भाषा|Language/i, /मुद्रा|Currency/i, /PIN/, /बैकअप|Backup/i, /Excel/i, /इतिहास|History/i, /सुझाव|Feedback|Suggest/i, /कैसे चलाएँ|How to use/i];
  let busy = false;
  const organize = () => {
    const P = $("pSet"); if (!P || busy) return;
    busy = true;
    try {
      const kids = [...P.children];
      const boxes = kids.filter((k) => k.classList.contains("box"));
      const head = (b) => ((b.querySelector(":scope > h3") || {}).textContent || "");
      /* AI चाबी वाला डिब्बा हटाओ */
      boxes.forEach((b) => { if (/AI/.test(head(b)) && /चाबी|key/i.test(head(b))) b.remove(); });
      /* भाव का इतिहास: दो डिब्बे हैं, पुराना ("इतिहास देखें") छिपाओ, 🧹 वाला बटन इतिहास में डालो */
      const hist = boxes.filter((b) => /इतिहास|History/i.test(head(b)) && b.isConnected);
      if (hist.length > 1) hist.slice(0, -1).forEach((b) => { if (!b.dataset.dup) { b.style.display = "none"; b.dataset.dup = "1"; } });
      const hBox = hist[hist.length - 1];
      kids.forEach((k) => { if (k.tagName === "BUTTON" && /🧹/.test(k.textContent) && hBox) { k.style.marginTop = "10px"; hBox.append(k); } });
      if (!wkBox.isConnected) { P.append(wkBox); drawWk(); }
      /* क्रम */
      const live = [...P.children].filter((k) => k.classList.contains("box") && !k.dataset.dup);
      const sorted = [];
      ORDER.forEach((re) => live.forEach((b) => { if (!sorted.includes(b) && re.test(head(b))) sorted.push(b); }));
      if (ROLE === "owner") sorted.push(wkBox);
      live.forEach((b) => { if (!sorted.includes(b) && b !== wkBox) sorted.push(b); });
      if (ROLE === "worker") sorted.splice(1, 0, wkBox);
      const lo = [...P.children].find((k) => k.tagName === "BUTTON" && /🚪/.test(k.textContent));
      const want = sorted.concat(lo ? [lo] : []);
      const now = [...P.children].filter((k) => want.includes(k));
      if (now.some((k, i) => k !== want[i]) || P.lastElementChild !== want[want.length - 1]) want.forEach((b) => P.append(b));
      /* वर्कर को सिर्फ़ खाता, भाषा, दिखावट, वर्कर */
      sorted.forEach((b) => {
        const keep = ROLE !== "worker" || b === wkBox || /खाता|Account|लॉगिन|भाषा|Language|दिखावट|डिस्प्ले|Display|Look/i.test(head(b));
        const dv = keep ? "" : "none";
        if (b.style.display !== dv) b.style.display = dv;
        fixHead(b);
      });
      maskIn(P);
    } finally { setTimeout(() => { busy = false; }, 0); }
  };
  ownerReady.then(() => {
    organize();
    const P = $("pSet");
    if (P) new MutationObserver(() => { if (!busy) setTimeout(organize, 50); }).observe(P, { childList: true, subtree: true, characterData: true });
  });
})();

/* ===== सुधार 35: नया लॉगिन पेज (नमूना 3) ===== */
(() => {
  const L = $("login"); if (!L) return;
  const box = L.querySelector(".box"); if (!box) return;
  const st = document.createElement("style");
  st.textContent =
    "body.lgn{background:#fff7ef}" +
    "#login .box{background:transparent!important;box-shadow:none!important;text-align:left!important;margin-top:28px!important}" +
    "#login .lgBrand{display:flex;align-items:center;gap:12px}" +
    "#login .lgIco{width:58px;height:58px;border-radius:18px;background:#ff7a00;display:flex;align-items:center;justify-content:center;font-size:32px;flex:none}" +
    "#login .lgBrand h2{margin:0;font-size:1.7em}#login .lgSub{opacity:.6;font-weight:600;font-size:.9em}" +
    "#login .lgSl{font-size:1.85em;font-weight:900;line-height:1.25;margin:26px 0 6px}#login .lgSl b{color:#e85d04}" +
    "#login .lgPt{opacity:.7;font-size:.9em;margin-bottom:16px}" +
    "#login .lgCh{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:20px}" +
    "#login .lgCh span{background:#fff;border:1px solid #f1d6bd;border-radius:14px;padding:5px 10px;font-size:.8em;font-weight:600;color:#a14a00}" +
    "body.dark.lgn,html.dark body.lgn{background:#1b1410}body.dark #login .lgCh span{background:#2a2019;border-color:#5a3a20;color:#ffb070}";
  document.head.append(st);
  const tz = box.querySelector(".tarazu"), h2 = box.querySelector("h2");
  const top = E("div");
  const fill = () => {
    const T = (h, e) => (S.lang === "en" ? e : h);
    top.innerHTML = "";
    const br = E("div", "lgBrand"), ic = E("div", "lgIco", "⚖️"), tx = E("div");
    tx.append(E("h2", "", "Rate List"), E("div", "lgSub", T("दुकान का भाव", "Shop price list")));
    br.append(ic, tx);
    const sl = E("div", "lgSl");
    sl.append(T("भाव याद रखो,", "Remember prices,"), E("br"), E("b", "", T("मुनाफ़ा बढ़ाओ", "grow profit")));
    const ch = E("div", "lgCh");
    [T("🔊 भाव बोले", "🔊 Speaks prices"), T("🎤 बोलकर लिस्ट", "🎤 Voice list"), T("📴 बिना नेट", "📴 Works offline")].forEach((t) => ch.append(E("span", "", t)));
    top.append(br, sl, E("div", "lgPt", T("हर सामान का ख़रीद-बेच भाव, सबसे सस्ता होलसेलर — एक जगह।", "Buy & sell price of every item, cheapest wholesaler — in one place.")), ch);
  };
  fill();
  box.querySelectorAll('div,p,span').forEach((d) => { if (/^\s*—.*—\s*$/.test(d.textContent) && d.children.length === 0) d.style.textAlign = 'center'; });
  if (tz) tz.remove();
  if (h2) h2.replaceWith(top); else box.prepend(top);
  box.addEventListener("click", () => setTimeout(fill, 50));
  const mark = () => document.body.classList.toggle("lgn", getComputedStyle(L).display !== "none");
  mark(); new MutationObserver(mark).observe(L, { attributes: true }); 
  const ap = $("app"); if (ap) new MutationObserver(mark).observe(ap, { attributes: true });
})();

/* ===== सुधार 36: लॉगिन सिर्फ़ Google से (नंबर वाला OTP हटाया) ===== */
(() => {
  const L = $("login"); if (!L) return;
  const st = document.createElement("style");
  st.textContent = "#login #cc,#login #phone,#login #sendOtp,#login #otp,#login #verOtp{display:none!important}";
  document.head.append(st);
  const row = $("phone") && $("phone").closest(".row"); if (row) row.style.display = "none";
  L.querySelectorAll("button").forEach((b) => {
    if (/Google/.test(b.textContent)) { b.className = "btn"; b.style.marginTop = "6px"; b.style.fontSize = "1.05em"; }
  });
  L.querySelectorAll("div").forEach((d) => { if (!d.children.length && /^\s*—.*—\s*$/.test(d.textContent)) d.style.display = "none"; });
})();

/* ===== सुधार 37: वर्कर के फ़ोन में मालिक वाली दुकान अपने-आप चुनो ===== */
(() => {
  const fix = () => {
    if (ROLE !== "worker" || !ITEMS.length || ITEMS.some(mine)) return;
    const cnt = {};
    ITEMS.forEach((x) => { const s = x.shop || "मेरी दुकान"; cnt[s] = (cnt[s] || 0) + 1; });
    const best = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
    if (!best || best === S.shop) return;
    S.shop = best; saveS();
    const ss = $("shopSel");
    if (ss) { if (![...ss.options].some((o) => o.value === best)) ss.prepend(new Option(best, best)); ss.value = best; }
    render();
  };
  const old = window.onItems;
  window.onItems = (s) => { if (old) old(s); setTimeout(fix, 0); };
})();

/* ===== सुधार 38: "📲 ऐप इंस्टॉल करें" बटन (सिर्फ़ Chrome में खुली हो और इंस्टॉल न हो तब) ===== */
(() => {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const installed = () => matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: minimal-ui)").matches || navigator.standalone === true || document.referrer.startsWith("android-app://");
  if (installed()) return;
  let ev = null;
  const btns = [];
  const st = document.createElement("style");
  st.textContent = ".instBar{display:flex;align-items:center;gap:8px;background:#fff3e0;border:1px solid #ffcc80;border-radius:12px;padding:8px 10px;margin:8px 0;font-size:.9em}" +
    ".instBar button{margin:0 0 0 auto;width:auto;padding:8px 14px;white-space:nowrap;flex:none}.instBar .x{background:none;border:0;font-size:1.1em;opacity:.5;padding:4px;margin:0;width:auto}" +
    "body.dark .instBar{background:#2a2019;border-color:#5a3a20}";
  document.head.append(st);
  const help = () => alert(T("ऐप फ़ोन में डालने के लिए:\n\n1. Chrome में ऊपर दाएँ ⋮ (तीन बिंदु) दबाएँ\n2. \"ऐप इंस्टॉल करें\" या \"होम स्क्रीन में जोड़ें\" दबाएँ\n\nफ़ोन में ⚖️ आइकन आ जाएगा।",
    "To install:\n\n1. Tap ⋮ (three dots) at top right in Chrome\n2. Tap \"Install app\" or \"Add to Home screen\""));
  const go = async () => {
    if (ev) { ev.prompt(); try { const r = await ev.userChoice; if (r && r.outcome === "accepted") hideAll(); } catch (e) {} ev = null; }
    else help();
  };
  const hideAll = () => btns.forEach((b) => b.remove());
  const mk = (where, closable) => {
    const bar = E("div", "instBar");
    bar.append(E("span", "", "⚖️ " + T("Rate List को फ़ोन में ऐप की तरह डालें", "Install Rate List as an app")));
    const b = E("button", "btn", "📲 " + T("इंस्टॉल करें", "Install"));
    b.onclick = go; bar.append(b);
    if (closable) { const x = E("button", "x", "✖"); x.onclick = () => { bar.remove(); sessionStorage.setItem("rlInstX", "1"); }; bar.append(x); }
    btns.push(bar); where(bar);
  };
  /* लॉगिन पेज पर */
  const L = $("login"), box = L && L.querySelector(".box");
  if (box) mk((b) => box.append(b), false);
  /* लिस्ट पेज पर ऊपर */
  const P = $("pList");
  if (P && !sessionStorage.getItem("rlInstX")) mk((b) => P.prepend(b), true);
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); ev = e; });
  window.addEventListener("appinstalled", hideAll);
})();

/* ===== सुधार 39: बोलकर लिस्ट की कमियाँ + भाव का इतिहास (पहले-अब का मुक़ाबला) ===== */
(() => {
  const T = (h, e) => (S.lang === "en" ? e : h);
  /* ---- मात्रा: "one piece" → "1pcs" ---- */
  const normQty = (v) => {
    let s = String(v || "").trim(); if (!s) return s;
    s = (window.__fixNums ? window.__fixNums(__romHi(s)) : s).split(/\s+/).map((w) => (__EN[w.toLowerCase()] !== undefined ? String(__EN[w.toLowerCase()]) : w)).join(" ");
    const m = /^([\d.]+)\s*(pieces|piece|peace|pcs|pc|पीस|नग)$/i.exec(s);
    return m ? m[1] + "pcs" : s;
  };
  setInterval(() => {
    document.querySelectorAll("input").forEach((f) => {
      let r = f.parentElement; for (let i = 0; i < 3 && r && !r._f; i++) r = r.parentElement;
      if (!r || !r._f || r._f.size !== f || document.activeElement === f) return;
      const n = normQty(f.value); if (n !== f.value) { f.value = n; f.dispatchEvent(new Event("input", { bubbles: true })); }
    });
  }, 700);

  /* ---- 🧹 वाला अलग बटन हटाओ (अब इतिहास के अंदर है) ---- */
  [...$("pSet").children].forEach((k) => { if (k.tagName === "BUTTON" && /🧹/.test(k.textContent)) k.remove(); });

  /* ---- नया इतिहास: हर सामान का पहले vs अब ---- */
  const pct = (a, b) => (a ? Math.round(((b - a) / a) * 1000) / 10 : 0);
  const arrow = (a, b) => (b > a ? "🔺" : b < a ? "🔻" : "➖");
  const clr = (a, b) => (b > a ? "#d32f2f" : b < a ? "#2e7d32" : "inherit");
  const open = async () => {
    const m = $("modalBox"); m.innerHTML = "";
    m.append(E("h3", "", "📈 " + T("भाव का इतिहास", "Price history")), E("div", "mut", "⏳ " + T("खुल रहा है...", "Loading...")));
    $("modal").classList.add("on");
    let snap;
    try { snap = await getDocs(collection(db, "history")); } catch (e) { m.lastChild.textContent = T("इतिहास नहीं खुला: ", "Could not load: ") + (e.code || e.message); return; }
    const docs = snap.docs.map((d) => ({ ref: d.ref, ...d.data() })).filter((r) => r.t);
    const G = {};
    docs.forEach((r) => { const k = (r.Item || "") + "|" + (r.vendor || "") + "|" + (r.size || ""); (G[k] = G[k] || []).push(r); });
    let groups = Object.values(G).map((a) => {
      a.sort((p, q) => p.t - q.t);
      const f = a[0], l = a[a.length - 1];
      const g = { a, f, l, b0: Number(f.oldBuy) || 0, b1: Number(l.newBuy) || 0, s0: Number(f.oldSell) || 0, s1: Number(l.newSell) || 0 };
      /* "अब" वाला भाव: उसी नाम + होलसेलर + उसी वज़न वाले असली सामान से लो */
      const kk = (x) => String(x || "").trim().toLowerCase();
      const live = ITEMS.find((x) => [x.Item, x.alt].some((n) => n && kk(n) === kk(l.Item)) && kk(x.vendor) === kk(l.vendor) && __sz(x.size) === __sz(l.size));
      if (live) { g.b1 = Number(live.buyPrice) || g.b1; g.s1 = Number(live.sellPrice) || g.s1; }
      return g;
    }).filter((g) => !g.f.shop || !S.shop || g.f.shop === S.shop);
    m.innerHTML = "";
    const up = groups.filter((g) => g.b1 > g.b0).length, dn = groups.filter((g) => g.b1 < g.b0).length;
    m.append(E("h3", "", "📈 " + T("भाव का इतिहास", "Price history")),
      E("div", "mut", T(groups.length + " सामान के भाव बदले • 🔺 " + up + " बढ़े • 🔻 " + dn + " घटे", groups.length + " items changed • 🔺 " + up + " up • 🔻 " + dn + " down"), "margin-bottom:8px"));
    const q = E("input"); q.placeholder = "🔍 " + T("सामान या होलसेलर खोजें", "Search item or wholesaler");
    const sort = E("select");
    [["up", T("सबसे ज़्यादा बढ़े पहले", "Biggest rise first")], ["new", T("नए बदलाव पहले", "Latest first")], ["dn", T("सबसे ज़्यादा घटे पहले", "Biggest drop first")]].forEach(([v, t]) => sort.append(new Option(t, v)));
    sort.style.marginTop = "6px";
    [q, sort].forEach((el) => { el.style.cssText += ";background:linear-gradient(180deg,var(--card),color-mix(in srgb,var(--acc) 10%,var(--card)));border:1.5px solid color-mix(in srgb,var(--acc) 28%,transparent);border-radius:14px;box-shadow:0 3px 10px color-mix(in srgb,var(--acc) 14%,transparent);font-weight:700;color:var(--tx)"; });
    const L = E("div", "", null, "margin-top:8px");
    const bars = (g) => {
      /* लहर वाला ग्राफ़: ख़रीद (रंग) और बेच (हरा) समय के साथ */
      const B = [g.b0, ...g.a.map((r) => Number(r.newBuy) || 0)], Sl = [g.s0, ...g.a.map((r) => Number(r.newSell) || 0)];
      B[B.length - 1] = g.b1 || B[B.length - 1]; Sl[Sl.length - 1] = g.s1 || Sl[Sl.length - 1];
      const all = [...B, ...Sl].filter((v) => v > 0); if (!all.length) return E("div");
      const mn = Math.min(...all), mx = Math.max(...all), W = 300, H = 74, pad = 8;
      const X = (i, n) => pad + (n < 2 ? (W - 2 * pad) / 2 : (i * (W - 2 * pad)) / (n - 1));
      const Y = (v) => H - pad - (mx === mn ? (H - 2 * pad) / 2 : ((v - mn) / (mx - mn)) * (H - 2 * pad));
      const path = (arr) => { const pts = arr.map((v, i) => [X(i, arr.length), Y(v || mn)]); if (pts.length === 1) pts.push([W - pad, pts[0][1]]);
        let d = "M" + pts[0][0] + " " + pts[0][1]; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], cx = (x0 + x1) / 2; d += " C" + cx + " " + y0 + " " + cx + " " + y1 + " " + x1 + " " + y1; } return [d, pts]; };
      const [db, pb] = path(B), [ds, ps] = path(Sl);
      const id = "g" + Math.random().toString(36).slice(2, 8);
      const last = pb[pb.length - 1], lastS = ps[ps.length - 1];
      const w = E("div", "", null, "margin:8px 0 2px;background:linear-gradient(180deg,color-mix(in srgb,var(--acc) 6%,var(--card)),var(--card));border-radius:12px;padding:4px 4px 0");
      w.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" style="width:100%;height:78px;display:block"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--acc)" stop-opacity=".35"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs>' +
        [0.25, 0.5, 0.75].map((f) => '<line x1="' + pad + '" x2="' + (W - pad) + '" y1="' + (H * f) + '" y2="' + (H * f) + '" stroke="#8882" stroke-dasharray="3 4"/>').join("") +
        '<path d="' + db + " L" + last[0] + " " + (H - 2) + " L" + pb[0][0] + " " + (H - 2) + ' Z" fill="url(#' + id + ')"/>' +
        '<path d="' + ds + '" fill="none" stroke="#16a34a" stroke-width="2.2" stroke-dasharray="5 4" stroke-linecap="round"/>' +
        '<path d="' + db + '" fill="none" stroke="var(--acc)" stroke-width="3" stroke-linecap="round"/>' +
        pb.map((p2, i) => '<circle cx="' + p2[0] + '" cy="' + p2[1] + '" r="' + (i === pb.length - 1 ? 4.5 : 2.8) + '" fill="' + (i === pb.length - 1 ? "var(--acc)" : "#fff") + '" stroke="var(--acc)" stroke-width="2"/>').join("") +
        '<circle cx="' + lastS[0] + '" cy="' + lastS[1] + '" r="3.5" fill="#16a34a"/></svg>' +
        '<div style="display:flex;gap:12px;font-size:.72em;font-weight:800;padding:2px 6px 4px"><span style="color:var(--acc)">━ ' + T("ख़रीद", "Buy") + '</span><span style="color:#16a34a">┅ ' + T("बेच", "Sell") + "</span></div>";
      return w;
    };
    let sel = null;
    const BG = E("div", "", null, "border-radius:18px;padding:12px;margin:4px 0 10px;background:linear-gradient(180deg,color-mix(in srgb,var(--acc) 10%,var(--card)),var(--card));box-shadow:0 4px 14px #0000001a");
    const big = () => {
      BG.innerHTML = "";
      const g = sel || groups[0]; if (!g) { BG.style.display = "none"; return; } sel = g; BG.style.display = "";
      const ch = g.b1 - g.b0, pc = g.b0 ? Math.round((ch / g.b0) * 1000) / 10 : 0;
      const hd = E("div", "", null, "display:flex;align-items:flex-end;justify-content:space-between;gap:8px");
      const l = E("div"); l.append(E("div", "mut", T("ख़रीद भाव", "Buy price") + " • " + (g.l.Item || "") + (g.l.size ? " (" + g.l.size + ")" : ""), "font-weight:800;font-size:.85em"), E("div", "", money(g.b1), "font-size:1.7em;font-weight:900;color:var(--acc2)"));
      const pill = E("span", "", (ch > 0 ? "▲ +" : ch < 0 ? "▼ " : "") + pc + "%", "border-radius:999px;padding:4px 10px;font-weight:900;font-size:.85em;" + (ch > 0 ? "background:#fee2e2;color:#b91c1c" : "background:#dcfce7;color:#15803d"));
      hd.append(l, pill); BG.append(hd);
      const ch2 = bars(g); ch2.style.background = "none"; const sv = ch2.querySelector("svg"); if (sv) sv.style.height = "150px"; BG.append(ch2);
      BG.append(E("div", "mut", "👆 " + T("नीचे किसी सामान पर दबाएँ, उसका ग्राफ़ यहाँ दिखेगा", "Tap an item below to see its graph here"), "font-size:.78em;text-align:center"));
    };
    const draw = () => {
      big();
      L.innerHTML = "";
      const w = q.value.trim().toLowerCase();
      let f = groups.filter((g) => !w || ((g.l.Item || "") + " " + (g.l.vendor || "")).toLowerCase().includes(w));
      const s = sort.value;
      f.sort((x, y) => (s === "new" ? y.l.t - x.l.t : s === "up" ? pct(y.b0, y.b1) - pct(x.b0, x.b1) : pct(x.b0, x.b1) - pct(y.b0, y.b1)));
      if (!f.length) L.append(E("div", "mut", T("अभी कोई बदलाव नहीं मिला। किसी सामान का भाव बदलेंगे, तो यहाँ दिखेगा।", "No changes yet. Change an item's price and it will show here.")));
      f.forEach((g) => {
        const c = E("div", "card", null, "display:block;padding:10px 12px;margin:6px 0;cursor:pointer;background:linear-gradient(180deg,var(--card) 55%,color-mix(in srgb,var(--acc) 6%,var(--card)))");
        const hd = E("div", "", null, "display:flex;align-items:center;gap:6px;flex-wrap:wrap");
        hd.append(E("div", "nm", g.l.Item || "", "margin:0"));
        if (g.l.size) hd.append(E("span", "", "⚖️ " + g.l.size, "background:#ff8a0022;color:#e85d04;font-weight:800;border-radius:8px;padding:2px 8px;font-size:.85em"));
        hd.append(E("span", "tag", g.l.vendor || "—", "background:" + vColor(g.l.vendor)));
        c.append(hd);
        const cell = (lab, a, b) => {
          const d = E("div", "", null, "flex:1;min-width:0;background:linear-gradient(180deg,color-mix(in srgb,var(--acc) 6%,var(--card)),color-mix(in srgb,var(--acc) 13%,var(--card)));border-radius:12px;padding:6px 8px");
          d.append(E("div", "mut", lab, "font-size:.78em;font-weight:700"),
            E("div", "", money(a) + " → " + money(b), "font-weight:800;white-space:nowrap"),
            E("div", "", a === b ? "➖ " + T("वही", "same") : arrow(a, b) + " " + money(Math.abs(b - a)).replace(S.cur + " ", S.cur) + (a ? " (" + Math.abs(pct(a, b)) + "%)" : ""), "font-size:.8em;font-weight:700;color:" + clr(a, b)));
          return d;
        };
        const two = E("div", "", null, "display:flex;gap:8px;margin-top:6px");
        two.append(cell(T("ख़रीद (पहले → अब)", "Buy (was → now)"), g.b0, g.b1), cell(T("बेच (पहले → अब)", "Sell (was → now)"), g.s0, g.s1));
        c.append(two);
        const fd = new Date(g.f.t), ld = new Date(g.l.t);
        c.append(E("div", "mut", "📅 " + fd.toLocaleDateString("hi-IN") + " → " + ld.toLocaleDateString("hi-IN") + " • " + g.a.length + T(" बार बदला", " changes") + " ›", "font-size:.85em"));
        const det = E("div", "", null, "display:none;margin-top:8px;border-top:1px solid #8883;padding-top:6px");
        g.a.slice().reverse().forEach((r) => {
          const d = new Date(r.t), row = E("div", "", null, "display:flex;align-items:center;gap:6px;padding:5px 0;font-size:.9em");
          row.append(E("div", "", null, "flex:1"));
          row.firstChild.append(E("div", "", T("ख़रीद ", "Buy ") + money(r.oldBuy) + " → " + money(r.newBuy) + " • " + T("बेच ", "Sell ") + money(r.oldSell) + " → " + money(r.newSell)),
            E("div", "mut", "📅 " + d.toLocaleDateString("hi-IN") + " ⏰ " + d.toLocaleTimeString("hi-IN", { hour: "2-digit", minute: "2-digit" }), "font-size:.85em"));
          const del = E("button", "", "", "width:38px;height:38px;flex:none;border:1.5px solid #fecaca;border-radius:12px;background:linear-gradient(180deg,#fff,#fee2e2);box-shadow:0 3px 8px #ef444430;margin:0;padding:0;display:flex;align-items:center;justify-content:center"); del.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#dc2626" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12"/><path d="M9 7V4h6v3"/></svg>';
          del.onclick = async (ev) => {
            ev.stopPropagation();
            if (!confirm(T("ये एक एंट्री हटाएँ?", "Delete this entry?"))) return;
            try { await deleteDoc(r.ref); } catch (e) { return alert(e.code || e.message); }
            g.a.splice(g.a.indexOf(r), 1);
            if (!g.a.length) groups.splice(groups.indexOf(g), 1);
            else { g.a.sort((p, q2) => p.t - q2.t); g.f = g.a[0]; g.l = g.a[g.a.length - 1]; g.b0 = Number(g.f.oldBuy) || 0; g.b1 = Number(g.l.newBuy) || 0; g.s0 = Number(g.f.oldSell) || 0; g.s1 = Number(g.l.newSell) || 0; }
            draw();
          };
          row.append(del); det.append(row);
        });
        c.append(det);
        c.onclick = () => { det.style.display = det.style.display === "none" ? "block" : "none"; sel = g; big(); L.querySelectorAll(".card").forEach((x) => (x.style.outline = "")); c.style.outline = "2px solid var(--acc)"; BG.scrollIntoView({ behavior: "smooth", block: "start" }); };
        if (g === sel) c.style.outline = "2px solid var(--acc)";
        L.append(c);
      });
    };
    q.oninput = draw; sort.onchange = draw;
    const clean = E("button", "btn btn2", "🧹 " + T("हटाए गए सामान का इतिहास साफ़ करें", "Clear history of deleted items"), "margin-top:10px");
    clean.onclick = async () => {
      const k = (s) => String(s || "").trim().toLowerCase();
      const live = new Set(); ITEMS.forEach((x) => [x.Item, x.alt, nm(x)].forEach((n) => n && live.add(k(n) + "|" + k(x.vendor))));
      const gone = docs.filter((r) => !live.has(k(r.Item) + "|" + k(r.vendor)));
      if (!gone.length) return alert(T("कोई पुरानी एंट्री नहीं मिली, सब सामान अभी लिस्ट में हैं", "Nothing to clear"));
      if (!confirm(T(gone.length + " एंट्री ऐसे सामान की हैं जो अब लिस्ट में नहीं है। हटाएँ?", "Delete " + gone.length + " entries of deleted items?"))) return;
      for (const r of gone) await deleteDoc(r.ref).catch(() => {});
      alert("✔️ " + gone.length + T(" एंट्री हटाईं", " removed")); open();
    };
    const close = E("button", "btn btn2", "✖ " + T("बंद करें", "Close"));
    close.onclick = () => $("modal").classList.remove("on");
    m.append(BG, q, sort, L, clean, close);
    draw();
  };
  const hook = () => {
    $("pSet").querySelectorAll(".box button").forEach((b) => {
      if (/^📈/.test(b.textContent.trim()) && !b._h39) { b._h39 = 1; b.onclick = open; }
    });
    $("pSet").querySelectorAll("button").forEach((b) => { if (/इतिहास देखें|View history/i.test(b.textContent)) b.onclick = open; });
  };
  hook(); setTimeout(hook, 2000);
})();

/* ===== सुधार 40: बोलकर लिस्ट का साफ़ रूप (क्रम से नंबर, डिब्बों में नाम, ✍️ 🎤 ⏭️), Add पेज का बड़ा बटन ===== */
(() => {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const ov = [...document.querySelectorAll("body > div")].find((d) => d.querySelector(".vl-g"));
  if (!ov) return;
  const typ = [...ov.querySelectorAll("input")].find((i) => /✍️/.test(i.placeholder));
  const typeRow = typ && typ.parentElement;
  const nextB = [...ov.querySelectorAll("button")].find((b) => /^⏭️/.test(b.textContent.trim()));
  const heads = [...ov.children].find((d) => d.classList.contains("vl-g"));
  const list = heads && heads.nextElementSibling;
  const mic = [...ov.children].find((b) => b.tagName === "BUTTON" && b.querySelector("svg"));
  const help = mic && mic.previousElementSibling;
  if (!list || !mic || !nextB) return;

  const st = document.createElement("style");
  st.textContent =
    ".vl-big{width:82px!important;height:82px!important;margin:0!important;background:linear-gradient(135deg,var(--acc),var(--acc2))!important;color:#fff!important;box-shadow:0 0 0 8px color-mix(in srgb,var(--acc) 13%,transparent),0 6px 16px color-mix(in srgb,var(--acc2) 33%,transparent)!important}" +
    ".vl-big svg{width:36px;height:36px}" +
    ".vl-big[data-on='1']{animation:vlp 1s infinite alternate!important}@keyframes vlp{to{box-shadow:0 0 0 16px color-mix(in srgb,var(--acc) 7%,transparent),0 6px 16px color-mix(in srgb,var(--acc2) 33%,transparent)}}" +
    ".vl-side{width:54px;height:54px;border-radius:50%;border:1px solid #8883;background:var(--card);color:var(--tx);display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:20px;line-height:1;box-shadow:0 2px 6px #0001;padding:0}" +
    ".vl-side small{font-size:9.5px;opacity:.7;font-weight:700;margin-top:3px}" +
    ".vl-mrow{display:flex;align-items:center;justify-content:center;gap:22px;margin:8px 0 6px}" +
    ".vl-list{display:flex;flex-direction:column-reverse}" +
    ".vl-row{position:relative;padding-left:40px!important;background:var(--card)!important;box-shadow:0 1px 4px #0001}" +
    ".vl-row::before{content:attr(data-n);position:absolute;left:9px;top:12px;width:24px;height:24px;border-radius:50%;background:color-mix(in srgb,var(--acc) 13%,transparent);color:var(--acc2);font-weight:900;font-size:12px;display:flex;align-items:center;justify-content:center}" +
    ".vl-c{border:1px solid #8884;border-radius:10px;padding:2px 6px 3px;background:var(--card);min-width:0}" +
    ".vl-c small{display:block;font-size:10px;opacity:.6;font-weight:700}" +
    ".vl-c input,.vl-c select{border:0!important;outline:none!important;padding:1px 0!important;background:transparent!important;font-weight:700;box-shadow:none!important;animation:none!important}" +
    ".vl-c:has(.vl-on){border:2px solid var(--acc);box-shadow:0 0 0 3px color-mix(in srgb,var(--acc) 20%,transparent)}" +
    ".vl-sum{display:flex;justify-content:space-between;font-size:.82em;font-weight:700;opacity:.75;margin:2px 4px 4px}";
  document.head.append(st);

  /* ऊपर का लंबा लिखने वाला डिब्बा और Buy/Sell वाली लाइन हटाओ */
  if (typeRow) typeRow.style.display = "none";
  heads.style.display = "none";

  /* ऊपर के नाम में 🎤 की जगह वही माइक निशान */
  const ttl = [...ov.querySelectorAll("*")].find((e) => !e.children.length && /^🎤/.test(e.textContent.trim()));
  if (ttl) {
    const t2 = ttl.textContent.replace(/^🎤\s*/, "");
    ttl.textContent = "";
    const sv0 = mic.querySelector("svg");
    if (sv0) { const c = sv0.cloneNode(true); c.setAttribute("width", "20"); c.setAttribute("height", "20"); c.style.cssText = "vertical-align:-4px;margin-right:4px;color:var(--acc2)"; ttl.append(c); }
    ttl.append(t2);
  }
  /* ✍️  🎤  ⏭️ एक लाइन में */
  const mrow = E("div", "vl-mrow");
  const wB = E("button", "vl-side");
  wB.append("✍️", E("small", "", T("लिखें", "Type")));
  const nB = E("button", "vl-side");
  nB.append("⏭️", E("small", "", T("अगला", "Next")));
  mic.before(mrow);
  mrow.append(wB, mic, nB);
  mic.classList.add("vl-big");
  nextB.style.display = "none";
  nB.onclick = () => { lastVoice = 0; nextB.click(); };
  const curRow = () => list.querySelector(".vl-cur") || null;
  wB.onclick = () => {
    if (mic.dataset.on) mic.click();
    let r = curRow();
    if (!r) { nextB.click(); r = curRow(); }
    if (!r) return;
    const f = r.querySelector(".vl-on") || r._f.name;
    f.focus();
  };

  /* सामान क्रम से: पहला ऊपर, नया नीचे; हर डिब्बे में छोटा नाम */
  list.classList.add("vl-list");
  const sum = E("div", "vl-sum");
  list.before(sum);
  const LB = [T("ख़रीद ₹", "Buy ₹"), T("बेच ₹", "Sell ₹"), T("मात्रा", "Qty"), T("इकाई", "Unit")];
  const dress = () => {
    const rows = [...list.children].filter((r) => r.classList.contains("vl-row"));
    const n = rows.length;
    rows.forEach((r, i) => {
      const num = String(n - i);
      if (r.dataset.n !== num) r.dataset.n = num;
      const g = r.querySelector(".vl-g");
      if (g && !g.dataset.d) {
        g.dataset.d = "1";
        [...g.children].forEach((el, k) => {
          if (el.classList.contains("vl-c")) return;
          const w = E("div", "vl-c");
          el.before(w);
          w.append(E("small", "", LB[k] || ""), el);
          el.placeholder = "—";
        });
      }
    });
    const full = rows.filter((r) => r._get && r._get().name && r._get().sell).length;
    const t = n ? "📋 " + T("क्रम से 1 से " + n, "In order 1 to " + n) : "";
    const t2 = n && full === n ? T("सब भरे ✔", "All filled ✔") : "";
    if (sum.dataset.t !== t + t2) { sum.dataset.t = t + t2; sum.innerHTML = ""; sum.append(E("span", "", t), E("span", "", t2, "color:#16a34a")); }
  };
  let lastCount = 0;
  new MutationObserver(() => {
    dress();
    const c = list.children.length;
    if (c > lastCount) { const r = curRow(); if (r && ov.style.display !== "none") setTimeout(() => r.scrollIntoView({ block: "center", behavior: "smooth" }), 60); }
    lastCount = c;
  }).observe(list, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  dress();

  /* बोलकर भरा हो तो कुछ सेकंड बाद अपने-आप अगला सामान; हाथ से लिखें तो ⏭️ दबाना होगा */
  let lastVoice = 0, lastKey = 0;
  const heard = mic.parentElement.nextElementSibling;
  if (heard) new MutationObserver(() => { lastVoice = Date.now(); }).observe(heard, { childList: true, characterData: true, subtree: true });
  list.addEventListener("keydown", () => { lastKey = Date.now(); }, true);
  list.addEventListener("input", (e) => { if (e.isTrusted) lastKey = Date.now(); }, true);
  setInterval(() => {
    if (ov.style.display === "none" || !lastVoice || lastKey > lastVoice) return;
    const r = curRow(); if (!r || !r._get) return;
    const v = r._get();
    if (!v.name || !v.sell) return;
    if (document.activeElement && r.contains(document.activeElement)) return;
    if (Date.now() - lastVoice < (v.size ? 2000 : 4000)) return;
    lastVoice = 0;
    nextB.click();
  }, 500);

  /* Add पेज: बड़ा नारंगी "Voice list" बटन */
  const open = [...document.querySelectorAll("#pAdd button, button")].find((b) => /बोलकर लिस्ट बनाएँ|Voice list \(many/.test(b.textContent));
  if (open) {
    open.className = "";
    open.style.cssText = "display:flex;align-items:center;gap:12px;width:100%;margin:0 0 12px;padding:14px;border:0;border-radius:16px;background:linear-gradient(135deg,var(--acc),var(--acc2));color:#fff;text-align:left;box-shadow:0 4px 12px color-mix(in srgb,var(--acc) 27%,transparent);font:inherit";
    open.innerHTML = "";
    const ic = E("span", "", null, "width:46px;height:46px;border-radius:50%;background:#ffffff33;display:flex;align-items:center;justify-content:center;flex:none");
    const sv = mic.querySelector("svg"); if (sv) { const c = sv.cloneNode(true); c.setAttribute("width", "26"); c.setAttribute("height", "26"); c.style.color = "#fff"; ic.append(c); }
    const tx = E("span", "", null, "flex:1");
    tx.append(E("b", "", T("बोलकर लिस्ट", "Voice list"), "display:block;font-size:1.1em"), E("span", "", T("(एक बार में पूरी लिस्ट जोड़ें)", "(add the whole list at once)"), "font-size:.85em;opacity:.95"));
    open.append(ic, tx, E("span", "", "›", "font-size:1.5em"));
  }
})();

/* ===== सुधार 41: मुद्रा / Currency अपनी अलग लाइन में ===== */
(() => {
  const P = $("pSet"); if (!P) return;
  const cu = [...P.querySelectorAll("select")].find((s) => [...s.options].some((o) => o.value === "AED"));
  if (!cu) return;
  const lab = cu.previousElementSibling && /मुद्रा|Currency/i.test(cu.previousElementSibling.textContent) ? cu.previousElementSibling : null;
  const box = E("div", "box");
  box.append(E("h3", "", "💱 " + (S.lang === "en" ? "Currency" : "मुद्रा / Currency")));
  if (lab) lab.remove();
  cu.style.marginTop = "6px";
  box.append(cu);
  P.append(box);
})();


/* ===== सुधार 43: पहली बार खोलने पर छोटा टूर + "ऐप कैसे चलाएँ" ===== */
(() => {
  const VIDEO_URL = ""; /* वीडियो बनने के बाद यहाँ YouTube लिंक डालना है */
  const T = (h, e) => (S.lang === "en" ? e : h);
  const KEY = "rlTour1";
  const vis = (el) => el && el.offsetParent !== null && el.getBoundingClientRect().height > 0;
  const navB = (re) => [...document.querySelectorAll("nav button")].find((b) => re.test(b.textContent));
  const steps = () => [
    { el: null, t: T("👋 Rate List में स्वागत है!", "👋 Welcome to Rate List!"), d: T("30 सेकंड में देखिए ऐप कैसे चलता है।", "See how the app works in 30 seconds.") },
    { el: $("shopSel"), t: T("🏪 आपकी दुकान", "🏪 Your shop"), d: T("यहाँ से दुकान चुनें, नाम बदलें या नई दुकान बनाएँ।", "Pick, rename or add a shop here.") },
    { el: $("q") && $("q").parentElement, t: T("🔍 सामान खोजें", "🔍 Search"), d: T("नाम या होलसेलर लिखें, {mic} से बोलकर खोजें, या {scan} से बारकोड स्कैन करें।", "Type a name or wholesaler, speak with {mic}, or scan a barcode with {scan}.") },
    { el: document.querySelector("#list .card"), t: T("📋 सामान का कार्ड", "📋 Item card"), d: T("ख़रीद, बेच भाव और मुनाफ़ा दिखता है। कार्ड पर दबाकर भाव बदलें, 🔊 पर दबाकर भाव सुनें।", "Shows buy, sell price and margin. Tap a card to edit, tap 🔊 to hear the price.") },
    { el: $("waBtn") && $("waBtn").parentElement, t: T("📲 भेजें", "📲 Share"), d: T("लिस्ट WhatsApp पर भेजें या PDF बनाएँ।", "Send the list on WhatsApp or make a PDF.") },
    { el: navB(/जोड़ें|Add/), t: T("➕ सामान जोड़ें", "➕ Add items"), d: T("एक-एक सामान जोड़ें, या {mic} \"बोलकर लिस्ट\" से पूरी लिस्ट एक बार में बोलकर भरें।", "Add one item, or speak a whole list at once with {mic} Voice list.") },
    { el: navB(/सेटिंग|Settings/), t: T("⚙️ सेटिंग", "⚙️ Settings"), d: T("भाषा, रंग, बैकअप, PIN और वर्कर यहाँ हैं। ये टूर दोबारा भी यहीं से देख सकते हैं।", "Language, look, backup, PIN and workers. You can replay this tour here.") },
  ].filter((s, i) => i === 0 || vis(s.el));

  let ov = null;
  const end = () => { if (ov) ov.remove(); ov = null; try { localStorage.setItem(KEY, "1"); } catch (e) {} };
  const show = (list, i) => {
    if (ov) ov.remove();
    const s = list[i];
    ov = E("div", "", null, "position:fixed;inset:0;z-index:9999");
    const hole = E("div", "", null, "position:fixed;border-radius:14px;box-shadow:0 0 0 9999px #000a;transition:all .25s;pointer-events:none");
    let r = null;
    if (s.el) { s.el.scrollIntoView({ block: "center" }); r = s.el.getBoundingClientRect(); }
    if (r) Object.assign(hole.style, { left: r.left - 6 + "px", top: r.top - 6 + "px", width: r.width + 12 + "px", height: r.height + 12 + "px", border: "3px solid var(--acc)" });
    else Object.assign(hole.style, { left: "50%", top: "50%", width: "0", height: "0" });
    const card = E("div", "", null, "position:fixed;left:14px;right:14px;max-width:420px;margin:auto;background:var(--card,#fff);color:var(--tx,#222);border-radius:18px;padding:16px;box-shadow:0 8px 30px #0006");
    const below = r && r.bottom < innerHeight * 0.55;
    if (!r) card.style.top = "30%"; else if (below) card.style.top = r.bottom + 16 + "px"; else card.style.bottom = innerHeight - r.top + 16 + "px";
    card.append(E("div", "", s.t, "font-weight:900;font-size:1.15em"), (() => { const d = E("div", "", null, "margin:6px 0 12px;line-height:1.6"); const MIC = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e85d04" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-4px"><rect x="9" y="2" width="6" height="12" rx="3" fill="#e85d04"/><path d="M5 10v1a7 7 0 0 0 14 0v-1"/><path d="M12 18v4"/><path d="M8 22h8"/></svg>'; const SCAN = '<svg width="18" height="18" viewBox="0 0 24 24" style="vertical-align:-4px;color:var(--acc2)"><path d="M3 7V4h3M18 4h3v3M21 17v3h-3M6 20H3v-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="6" y="8" width="2" height="8" fill="currentColor"/><rect x="9" y="8" width="1" height="8" fill="currentColor"/><rect x="11" y="8" width="2" height="8" fill="currentColor"/><rect x="14" y="8" width="1" height="8" fill="currentColor"/><rect x="16" y="8" width="2" height="8" fill="currentColor"/></svg>'; d.innerHTML = s.d.replace(/[<>&]/g, "").split("{mic}").join(MIC).split("{scan}").join(SCAN); return d; })());
    const bar = E("div", "", null, "display:flex;align-items:center;gap:8px");
    const skip = E("button", "", i === 0 ? T("छोड़ें", "Skip") : T("बंद करें", "Close"), "border:0;background:none;color:inherit;opacity:.7;font:inherit;padding:8px 4px;width:auto;margin:0");
    skip.onclick = end;
    bar.append(skip, E("div", "mut", i ? i + "/" + (list.length - 1) : "", "flex:1;text-align:center;font-size:.85em"));
    if (i === 0 && VIDEO_URL) {
      const v = E("button", "", "▶️ " + T("वीडियो", "Video"), "border:1px solid var(--acc);background:none;color:var(--acc2);border-radius:12px;padding:9px 12px;font:inherit;font-weight:800;width:auto;margin:0");
      v.onclick = () => { end(); open(VIDEO_URL, "_blank"); };
      bar.append(v);
    }
    const nx = E("button", "", i === 0 ? T("टूर देखें ›", "Start tour ›") : i === list.length - 1 ? T("✔ समझ गया", "✔ Got it") : T("आगे ›", "Next ›"), "border:0;background:linear-gradient(135deg,var(--acc),var(--acc2));color:#fff;border-radius:12px;padding:9px 16px;font:inherit;font-weight:800;width:auto;margin:0");
    nx.onclick = () => (i === list.length - 1 ? end() : show(list, i + 1));
    bar.append(nx);
    card.append(bar);
    ov.append(hole, card);
    document.body.append(ov);
  };
  const start = () => {
    const pl = navB(/लिस्ट|List/); if (pl && !vis($("pList"))) pl.click();
    setTimeout(() => { const l = steps(); if (l.length > 1) show(l, 0); }, 300);
  };
  window.__tour = start;

  /* पहली बार: लॉगिन के बाद लिस्ट दिखते ही */
  let seen = false; try { seen = !!localStorage.getItem(KEY); } catch (e) {}
  if (!seen) {
    const iv = setInterval(() => {
      if (document.documentElement.classList.contains("wk")) { clearInterval(iv); return; }
      if (vis($("pList")) && vis($("q")) && !document.querySelector("#modal.on")) { clearInterval(iv); setTimeout(start, 1200); }
    }, 1000);
  }

  /* सेटिंग में: ऐप कैसे चलाएँ */
  const P = $("pSet");
  if (P) {
    const box = E("div", "box");
    box.append(E("h3", "", "❓ " + T("ऐप कैसे चलाएँ", "How to use")));
    const b1 = E("button", "btn btn2", "🧭 " + T("टूर दोबारा देखें", "Replay tour"));
    b1.onclick = start;
    box.append(b1);
    if (VIDEO_URL) { const b2 = E("button", "btn btn2", "▶️ " + T("वीडियो देखें", "Watch video"), "margin-top:8px"); b2.onclick = () => open(VIDEO_URL, "_blank"); box.append(b2); }
    P.append(box);
  }
})();

/* ===== सुधार 44: सामान जोड़ते समय स्क्रीन बंद न हो (Wake Lock) ===== */
(() => {
  if (!("wakeLock" in navigator)) return;
  let lock = null, busy = false;
  const vis = (el) => el && el.offsetParent !== null;
  const need = () => {
    if (document.visibilityState !== "visible") return false;
    if (vis($("pAdd"))) return true;
    const vl = document.querySelector(".vl-list");
    if (vl && vis(vl)) return true;
    if (document.querySelector("#modal.on, #sheet.on")) return true;
    return false;
  };
  const tick = async () => {
    if (busy) return; busy = true;
    try {
      if (need()) { if (!lock) { lock = await navigator.wakeLock.request("screen"); lock.addEventListener("release", () => { lock = null; }); } }
      else if (lock) { await lock.release(); lock = null; }
    } catch (e) { lock = null; }
    busy = false;
  };
  setInterval(tick, 1500);
  document.addEventListener("visibilitychange", tick);
})();



/* ===== सुधार 74: नया डिज़ाइन सिर्फ़ Pro के लिए (अभी: राहुल जी का खाता); बाकी सबको पुराना रूप, पहला पेज बिना "Pro" वाली तस्वीर ===== */
const RL_PRO_EMAILS = ["rgoyal" + "83556@gmail.com", "rgoyal" + "83557@gmail.com"];
window.__rlPro = localStorage.getItem("rlProForce") === "1" || (localStorage.getItem("rlPro") === "1" && localStorage.getItem("rlOld") !== "1");
try {
  onAuthStateChanged(auth, (u) => {
    if (!u) return;
    const mails = [u.email, ...(u.providerData || []).map((p) => p && p.email)].filter(Boolean).map((m) => String(m).toLowerCase());
    const p = mails.some((m) => RL_PRO_EMAILS.includes(m));
    const was = localStorage.getItem("rlPro") === "1";
    if (p !== was) { localStorage.setItem("rlPro", p ? "1" : "0"); if (localStorage.getItem("rlOld") !== "1") location.reload(); }
  });
} catch (e) {}
/* Pro खाते के लिए सेटिंग में: नया / पुराना डिज़ाइन (वीडियो बनाने के लिए) */
(() => {
  const add = () => {
    if (localStorage.getItem("rlPro") !== "1") return;
    const P = $("pSet"); if (!P || P.querySelector(".rl-dsw")) return;
    const old = localStorage.getItem("rlOld") === "1";
    const bx = E("div", "box rl-dsw", null, "display:flex;align-items:center;gap:8px;flex-wrap:wrap");
    bx.append(E("b", "", "🎨 डिज़ाइन:", "flex:1"));
    const mk = (t, on, v) => { const b = E("button", "pill" + (on ? " on" : ""), t); b.onclick = () => { if (v) localStorage.setItem("rlOld", "1"); else localStorage.removeItem("rlOld"); location.reload(); }; return b; };
    bx.append(mk("✨ नया (Pro)", !old, false), mk("पुराना", old, true));
    const lo = [...P.querySelectorAll("button")].find((b) => /लॉगआउट|Logout/i.test(b.textContent));
    if (lo) lo.before(bx); else P.append(bx);
  };
  add(); setInterval(add, 1500);
})();
if (window.__rlPro) {
/* ===== सुधार 46: नया नारंगी रूप (मसालों वाला हेडर, गोल डिब्बे, तैरता नीचे वाला बटन-पट्टा) ===== */
(() => {
  const IMG = "data:image/webp;base64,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";
  const st = document.createElement("style");
  st.textContent = `
header{position:relative;overflow:hidden;background:linear-gradient(135deg,var(--acc) 0%,var(--acc) 55%,var(--acc2) 100%)!important;border-radius:0 0 26px 26px!important;padding-bottom:18px!important;box-shadow:0 6px 18px color-mix(in srgb,var(--acc) 25%,transparent)!important}
header .rl-spice{position:absolute;right:0;top:0;height:100%;max-width:62%;object-fit:cover;object-position:right center;-webkit-mask-image:linear-gradient(to right,transparent 0,#000 38%);mask-image:linear-gradient(to right,transparent 0,#000 38%);pointer-events:none;z-index:0}
header>*{position:relative;z-index:1}
header h1{font-weight:900!important;letter-spacing:.3px;text-shadow:0 2px 6px #0003}
header h1::after{content:"";display:block;width:120px;height:4px;margin-top:2px;border-radius:4px;background:linear-gradient(90deg,#fde68a,transparent)}
header #shopSel{background:#fff!important;color:#1f2937!important;border:0!important;border-radius:999px!important;font-weight:800!important;padding:9px 14px!important;box-shadow:0 3px 10px #0002}
header .ibtn{background:color-mix(in srgb,var(--acc) 45%,#fff)!important;border-radius:14px!important;box-shadow:0 3px 8px #0002}
header #net{position:absolute;top:-34px;right:0;background:#16a34a;color:#fff;font-weight:800;font-size:.8em;padding:5px 12px;border-radius:999px;box-shadow:0 2px 8px #0003}
#pList #q{border-radius:999px!important;border:1px solid #e5e7eb!important;background:var(--card)!important;box-shadow:0 3px 10px #0000000f;padding-left:16px!important}
#pList .row>.ibtn,#pList #qMic{background:var(--card)!important;border-radius:16px!important;box-shadow:0 3px 10px #00000014!important;border:1px solid #f1f5f9!important}
#venBar .pill,#catBar .pill{border-radius:999px!important;background:var(--card)!important;box-shadow:0 2px 6px #0000000d;border:1px solid #e5e7eb!important;font-weight:700}
#venBar .pill.on{background:linear-gradient(135deg,var(--acc),var(--acc2))!important;color:#fff!important;border-color:transparent!important;box-shadow:0 3px 10px color-mix(in srgb,var(--acc) 33%,transparent)}
#sortSel{border-radius:14px!important;background:var(--card)!important;box-shadow:0 2px 6px #0000000d}
#waBtn,#pdfBtn,#xlBtn,.rl-pill{width:auto!important;padding:0 14px!important;border-radius:14px!important;background:var(--card)!important;box-shadow:0 3px 10px #00000012!important;display:inline-flex!important;align-items:center;gap:6px;font-weight:800;color:var(--tx)!important}
#waBtn svg,#pdfBtn svg{width:24px!important;height:24px!important}
#list .card{border-radius:20px!important;box-shadow:0 4px 14px #0000000f!important;border:1px solid #f1f5f9!important;padding:14px 16px!important}
#list .card>div:last-child{border-left:1.5px solid #f3e8dc;padding-left:14px;display:flex;flex-direction:column;align-items:flex-end;justify-content:center}
#list .card>div:last-child>.mut:first-child{background:color-mix(in srgb,var(--acc) 14%,#fff);color:var(--acc2)!important;font-weight:800;border-radius:999px;padding:2px 12px;opacity:1!important}
#list .card .nm{font-weight:900!important;font-size:1.12em}
#list .card .sell{font-weight:900!important;font-size:1.65em!important;color:var(--acc)!important}
#list .card .tag{border-radius:999px!important;padding:2px 11px!important;font-weight:700}
#list .card .tag.size{background:#e5e7eb!important;color:#374151!important}
#list .card .pro,#list .card .loss{display:inline-block;border-radius:999px;padding:3px 12px;margin-top:4px;font-weight:800!important}
#list .card .pro{background:#dcfce7;color:#15803d!important}
#list .card .loss{background:#fee2e2;color:#b91c1c!important}
#list .card .pro::before,#list .card .loss::before{content:"📶 ";font-size:.85em}
#pList,#pAdd,#pSet{padding-bottom:110px!important}
nav{left:12px!important;right:12px!important;bottom:10px!important;border-radius:24px!important;background:var(--card)!important;box-shadow:0 8px 24px #0000002a!important;padding:7px!important;gap:6px;border:0!important}
nav button{border-radius:18px!important;font-weight:800!important}
nav button.on{background:linear-gradient(135deg,var(--acc),var(--acc2))!important;color:#fff!important;box-shadow:0 4px 12px color-mix(in srgb,var(--acc) 33%,transparent)}
html.dark #list .card>div:last-child{border-left-color:#ffffff1a}
html.dark #list .card>div:last-child>.mut:first-child{background:#7c2d1244;color:color-mix(in srgb,var(--acc) 45%,#fff)!important}
`;
  document.head.append(st);
  const h = document.querySelector("header");
  if (h && !h.querySelector(".rl-spice")) { const i = new Image(); i.className = "rl-spice"; i.alt = ""; i.src = IMG; h.prepend(i); }
  const lab = () => {
    const w = $("waBtn"), p = $("pdfBtn");
    if (w && !w.dataset.l) { w.dataset.l = 1; w.append("WhatsApp"); }
    if (p && !p.dataset.l) { p.dataset.l = 1; p.append("PDF"); }
  };
  lab(); setTimeout(lab, 1500);
})();

/* ===== सुधार 47: ऊपर के 4 बटन, कैटेगरी टाइल, बोलकर लिस्ट में आवाज़ की लहरें, नया खुलने वाला पेज ===== */
(() => {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const st = document.createElement("style");
  st.textContent = `
#waBtn,#pdfBtn{font-size:14px!important;height:44px!important}
.rl-qa{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:2px 0 12px}
.rl-qa button{border:0;background:var(--card);border-radius:18px;padding:12px 4px 10px;box-shadow:0 4px 12px #0000000f;display:flex;flex-direction:column;align-items:center;gap:6px;font:inherit;font-size:12.5px;font-weight:800;color:var(--tx);line-height:1.15}
.rl-qa i{font-style:normal;width:42px;height:42px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:22px}
#catBar .pill.rl-addcat{background:linear-gradient(135deg,var(--acc),var(--acc2))!important;color:#fff!important;border-color:transparent!important;font-weight:800;box-shadow:0 3px 10px color-mix(in srgb,var(--acc) 33%,transparent)}
.vl-wave{display:flex;align-items:center;gap:3px;height:40px}
.vl-wave i{display:block;width:4px;border-radius:4px;background:var(--acc);opacity:.55;height:10px}
.vl-mrow[data-on="1"] .vl-wave i{animation:vlw .9s ease-in-out infinite alternate}
.vl-wave i:nth-child(2){height:22px;animation-delay:.15s!important}.vl-wave i:nth-child(3){height:34px;animation-delay:.3s!important}.vl-wave i:nth-child(4){height:18px;animation-delay:.45s!important}.vl-wave i:nth-child(5){height:28px;animation-delay:.6s!important}
@keyframes vlw{from{transform:scaleY(.35)}to{transform:scaleY(1.15)}}
body.lgn #login{background:radial-gradient(circle at 50% 0,color-mix(in srgb,var(--acc) 14%,#fff),#fff 60%)!important}
.lgBrand{flex-direction:column!important;text-align:center;gap:10px!important}
.lgIco{width:110px!important;height:110px!important;border-radius:50%!important;font-size:58px!important;background:radial-gradient(circle at 35% 30%,#fff,color-mix(in srgb,var(--acc) 14%,#fff) 70%)!important;border:4px solid var(--acc)!important;box-shadow:0 10px 30px color-mix(in srgb,var(--acc) 25%,transparent)!important;display:flex!important;align-items:center;justify-content:center;margin:0 auto}
.lgBrand h2{font-size:2.6em!important;font-weight:900!important;margin:0!important;background:linear-gradient(90deg,var(--acc),var(--acc2));-webkit-background-clip:text;background-clip:text;color:transparent!important}
.lgSub{font-weight:700;opacity:.75}
.lgCh{display:flex!important;flex-direction:column!important;align-items:flex-start;gap:8px!important;max-width:260px;margin:12px auto 0!important}
.lgCh span{background:none!important;border:0!important;padding:0!important;font-weight:700;font-size:1.02em}
.lgCh span::before{content:"✅ "}
`;
  document.head.append(st);

  /* खुलने वाला पेज: टोकरी वाला निशान */
  const LOGO = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M28 52 Q60 8 92 52" fill="none" stroke="#7c2d12" stroke-width="5" stroke-linecap="round"/><rect x="66" y="18" width="16" height="40" rx="5" fill="#e0f2fe" stroke="#0369a1" stroke-width="2"/><rect x="69" y="12" width="10" height="8" rx="2" fill="#2563eb"/><rect x="68" y="32" width="12" height="12" rx="2" fill="#38bdf8"/><path d="M36 50 q-6-22 6-30 q4 14 -2 30z" fill="#22c55e" stroke="#15803d" stroke-width="1.5"/><path d="M44 52 q2-24 16-26 q-4 16 -10 26z" fill="#4ade80" stroke="#15803d" stroke-width="1.5"/><rect x="46" y="30" width="18" height="26" rx="3" fill="#facc15" stroke="#a16207" stroke-width="2" transform="rotate(-8 55 43)"/><circle cx="86" cy="50" r="9" fill="#ef4444" stroke="#991b1b" stroke-width="1.5"/><path d="M84 41 l2 3 l3-2" fill="none" stroke="#15803d" stroke-width="2"/><circle cx="32" cy="54" r="7" fill="#fb923c" stroke="#9a3412" stroke-width="1.5"/><path d="M18 54 h84 l-9 44 q-1 6 -7 6 h-52 q-6 0 -7-6z" fill="#f59e0b" stroke="#7c2d12" stroke-width="3" stroke-linejoin="round"/><path d="M16 54 h88" stroke="#7c2d12" stroke-width="7" stroke-linecap="round"/><g stroke="#b45309" stroke-width="2.5"><path d="M24 68 h72"/><path d="M27 82 h66"/><path d="M30 95 h60"/><path d="M40 58 l3 44"/><path d="M60 58 v46"/><path d="M80 58 l-3 44"/></g></svg>';
  const fixIco = () => document.querySelectorAll(".lgIco").forEach((i) => { if (!i.dataset.l) { i.dataset.l = 1; i.innerHTML = LOGO; const s = i.querySelector('svg'); s.style.width = '80px'; s.style.height = '80px'; } });
  fixIco(); setInterval(fixIco, 1000);

  /* कैटेगरी: सादी गोल पट्टियाँ, "+ कैटेगरी" नारंगी */
  const dress = () => {
    const cb = $("catBar"); if (!cb) return;
    cb.querySelectorAll(".pill").forEach((p) => {
      if (p.classList.contains("rl-addcat")) return;
      if (/^➕/.test(p.textContent.trim())) { p.classList.add("rl-addcat"); p.textContent = "+ " + T("कैटेगरी", "Category"); }
    });
  };
  dress(); const cb = $("catBar"); if (cb) new MutationObserver(dress).observe(cb, { childList: true });

  /* बोलकर लिस्ट: माइक के दोनों तरफ़ लहरें */
  const mr = document.querySelector(".vl-mrow"), mic = mr && mr.querySelector(".vl-big");
  if (mr && mic && !mr.querySelector(".vl-wave")) {
    const w = () => { const d = E("div", "vl-wave"); for (let i = 0; i < 5; i++) d.append(E("i")); return d; };
    mic.before(w()); mic.after(w());
    mr.style.gap = "10px";
    new MutationObserver(() => { mr.dataset.on = mic.dataset.on ? "1" : ""; }).observe(mic, { attributes: true });
  }
})();

/* ===== सुधार 48: पेन/डिलीट के सुंदर बटन + खुलने वाले पेज पर मसालों की तस्वीर ===== */
(() => {
  const BAG = "data:image/webp;base64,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";
  const st = document.createElement("style");
  st.textContent = `
header .ibtn.rl-ic{width:44px!important;height:44px!important;background:color-mix(in srgb,var(--acc) 14%,#fff)!important;border:2px solid #ffffffaa!important;border-radius:14px!important;display:inline-flex!important;align-items:center;justify-content:center;box-shadow:0 4px 10px #7c2d1233!important;padding:0!important}
header .ibtn.rl-ic svg{width:22px;height:22px}
.lgBag{display:block;width:100%;max-width:440px;margin:22px auto 8px;border-radius:22px;box-shadow:0 8px 24px #0000001f}
`;
  document.head.append(st);
  const PEN = '<svg viewBox="0 0 24 24"><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z" fill="#fb923c" stroke="#c2410c" stroke-width="1.6" stroke-linejoin="round"/><path d="M14.5 6.5l3 3" stroke="#c2410c" stroke-width="1.6"/><path d="M4 20l1-4 3 3z" fill="#fde68a" stroke="#c2410c" stroke-width="1.2" stroke-linejoin="round"/></svg>';
  const BIN = '<svg viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16"/><path d="M9 7V4.5h6V7"/><path d="M6 7l1 13h10l1-13" fill="#bfdbfe"/><path d="M10 11v6M14 11v6"/></svg>';
  const fix = () => document.querySelectorAll("header .ibtn").forEach((b) => {
    if (b.classList.contains("rl-ic")) return;
    const t = b.textContent.trim();
    if (t === "✏️") { b.innerHTML = PEN; b.classList.add("rl-ic"); b.title = "नाम बदलें"; }
    else if (t === "🗑️") { b.innerHTML = BIN; b.classList.add("rl-ic"); b.title = "दुकान हटाएँ"; }
  });
  fix(); setTimeout(fix, 1500);
  const bag = () => {
    const L = $("login"); if (!L || L.querySelector(".lgBag")) return;
    const i = new Image(); i.className = "lgBag"; i.alt = ""; i.src = BAG;
    const ch = L.querySelector(".lgCh"); let bx = ch; while (bx && bx.parentElement && bx.parentElement !== L) bx = bx.parentElement; (bx && bx !== ch ? bx : L).append(i);
  };
  bag(); setInterval(bag, 1200);
})();

/* ===== सुधार 49: 🎤/🔊 इमोजी की जगह ऐप वाले माइक/स्पीकर निशान ===== */
(() => {
  const MIC = (c, s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px;color:var(--acc)"><rect x="9" y="2" width="6" height="12" rx="3" fill="${c}"/><path d="M5 10v1a7 7 0 0 0 14 0v-1"/><path d="M12 18v4"/><path d="M8 22h8"/></svg>`;
  const SPK = (c, s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px;color:var(--acc)"><path d="M4 9h4l5-4v14l-5-4H4z" fill="${c}"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>`;
  const OFF = (c, s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" style="vertical-align:-3px;color:var(--acc)"><path d="M2 9a15 15 0 0 1 20 0"/><path d="M5.5 12.5a10 10 0 0 1 13 0"/><path d="M9 16a5 5 0 0 1 6 0"/><circle cx="12" cy="19.5" r="1.2" fill="${c}"/><path d="M3 3l18 18" stroke="#dc2626"/></svg>`;
  const swap = (el, re, svg) => { if (el.dataset.sv) return; const t = el.textContent; if (!re.test(t)) return; el.dataset.sv = 1; el.innerHTML = svg + " " + t.replace(re, "").trim().replace(/[<>&]/g, ""); };
  const run = () => {
    document.querySelectorAll(".lgCh span").forEach((s) => { swap(s, /^\s*🔊/, SPK("currentColor", 18)); swap(s, /^\s*🎤/, MIC("currentColor", 18)); swap(s, /^\s*📴/, OFF("currentColor", 18)); });
    document.querySelectorAll(".rl-qa i").forEach((i) => { if (i.textContent === "🎤") i.innerHTML = MIC("currentColor", 24); });
    document.querySelectorAll("#list .spk").forEach((s) => { if (!s.dataset.sv) { s.dataset.sv = 1; s.innerHTML = SPK("currentColor", 20); s.style.marginLeft = "6px"; } });
  };
  run(); setInterval(run, 700);
})();

/* ===== सुधार 50: Excel बटन + हर सामान के आगे अपने-आप तस्वीर-निशान ===== */
(() => {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const st = document.createElement("style");
  st.textContent = `
#list .card{align-items:center}
#list .card .rl-pic{flex:none;width:64px;height:64px;overflow:hidden;box-shadow:0 2px 6px #0000000f;border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:32px;align-self:center}
#list .card>div:nth-child(2){flex:1;min-width:0}
#xlBtn svg{width:22px;height:22px}
#sortSel{max-width:104px!important;font-size:13px!important}
#pList .row:has(#waBtn){gap:6px;flex-wrap:nowrap}
#waBtn,#pdfBtn,#xlBtn{padding:0 8px!important;font-size:12.5px!important;gap:4px!important;flex:0 0 auto}
#list .card .pro,#list .card .loss{white-space:nowrap;font-size:.9em}
`;
  document.head.append(st);
  const PICS = [
    [/चना|chana|चने/i, "🫘", "#fef3c7"], [/दाल|daal|dal\b|moong|मूंग|urad|उड़द|masoor|मसूर|arhar|अरहर/i, "🫘", "#fef3c7"],
    [/चावल|chawal|rice|basmati/i, "🍚", "#f1f5f9"], [/आटा|atta|maida|मैदा|suji|सूजी|besan|बेसन/i, "🌾", "#fef9c3"],
    [/चीनी|chini|cheeni|sugar|shakkar|शक्कर|गुड़|gud|jaggery|mishri|मिश्री/i, "🧂", "#f8fafc"], [/नमक|namak|salt/i, "🧂", "#f1f5f9"],
    [/हल्दी|haldi|turmeric/i, "🟡", "#fef08a"], [/मिर्च|mirch|chilli|chili/i, "🌶️", "#fee2e2"], [/जीरा|jeera|jira|cumin|सौंफ|saunf|ajwain|अजवाइन|धनिया|dhaniya|मेथी|methi|rai|राई|सरसों दाना|alsi|अलसी|til\b|तिल/i, "🌰", "#fde68a"],
    [/मसाला|masala|garam|elaichi|इलायची|laung|लौंग|dalchini|दालचीनी|kali mirch/i, "🧆", "color-mix(in srgb,var(--acc) 14%,#fff)"],
    [/तेल|tel\b|oil|parachute|पैराशूट/i, "🛢️", "#fef3c7"], [/घी|ghee|butter|मक्खन/i, "🧈", "#fef9c3"],
    [/चाय|chai|tea|coffee|कॉफी/i, "🍵", "#dcfce7"], [/maggi|मैगी|noodle|पास्ता|pasta/i, "🍜", "#fef3c7"],
    [/बिस्कुट|biscuit|cookie|parle|namkeen|नमकीन|bhujia|भुजिया|chips/i, "🍪", "color-mix(in srgb,var(--acc) 14%,#fff)"],
    [/साबुन|sabun|soap|surf|सर्फ|detergent|nirma|wheel|rin|vim|lux|lifebuoy/i, "🧼", "#e0f2fe"],
    [/shampoo|शैम्पू|cream|क्रीम|vaseline|fair|powder|पाउडर|colgate|toothpaste|मंजन/i, "🧴", "#fce7f3"],
    [/मेवा|mewa|badam|बादाम|kaju|काजू|kishmish|किशमिश|akhrot|अखरोट|pista|पिस्ता|makhana|मखाना/i, "🥜", "#fde68a"],
    [/हवन|havan|samagri|सामग्री|अगरबत्ती|agarbatti|dhoop|धूप|कपूर|kapoor|camphor|दीया|diya|बत्ती/i, "🪔", "color-mix(in srgb,var(--acc) 14%,#fff)"],
    [/दूध|doodh|milk|दही|dahi|paneer|पनीर/i, "🥛", "#f1f5f9"], [/अंडा|anda|egg/i, "🥚", "#fef9c3"],
    [/सोयाबीन|soya|soyabean|राजमा|rajma|छोले|chhole|lobia|लोबिया/i, "🫘", "#fde68a"],
    [/जड़ी|jadi|ayur|आयुर्वेद|churan|चूर्ण|ashwagandha|अश्वगंधा|amla|आंवला|giloy|गिलोय/i, "🌿", "#dcfce7"],
  ];
  const PH = {"chanadal": "data:image/webp;base64,UklGRu4JAABXRUJQVlA4IOIJAADwKwCdASpwAHAAPnkwk0akoqGhLlrr2JAPCWwAzuP3Bd+zfk57NFpf1m/SGShW82j/hfsB7w/M7+13rU+kD/G+mj1EO81f37/u0LLlh+Zyz7hvsWj3ZZbY++h6h/ldKjS3TVfK1qHr7vvT7DjX3qeXoFunBfXelZw8lbKtS0d2E8j4gSgn9FlfYmF8G3sypj9bFOhXIYeU1qenjDo/vwfWnbtTgsC3Wv5fR/dwDWbkhvuy8ha8peLmUPH+5XEYvnhBLHOUHJkZMF03I8iEmM++BLEm7rKxZVG7Inu8YFfIzos+hCDtifLKXBckb5Lqcdlz5grodn7I7yyoM5GOZV2nzoNwcYrT1+uOeS2x1RuV24JKFuERh9zaZIRrZxafMpxWTxQrJ3iqTRHR/7IedAeVQelPLWZ0OtRkiToTDrWcepR7o67ICji2AK5h2aa3YfEISGQ33S2B/7oy7sgw7ejunkjmveHpwqAA/v4K8J4TbNT1iUOynas8x71s/xH7P4Gj1H2n755BRZg02EP1ahO7j+4kqm3aP3BGZ+R5xzSz5F56sWLy3SeOxYNRBgoIOV93/9c2FZHpuDI4fWRDHMER7+UJuBNI7MBWrjxcsSMTkgffE8RvDBZxm0iDJzQOxEQIK4XJRpP0YXUokmUGH/o8SwXCuNbnvaK/C56+APedhhMBsbkF5NCqd/mEx2/VezD5BnJkUZm+b1qHywHqrzIqP4Q9Y981fd+gmSPc3P52zNrSnnFptpi2CKWpjZjlgMR3agxoADDf7OsclUqavYsuLLdBINGD8UF12K7MNZuUvHjgL0aC9jRPxZdXUypQ58/ddCN83aiLg9eI7VGafqm6t9IyeCQhlKkdpC7RFOkh3d3yGLrZn1/KsiDkUvrLiVfmZwXUu+RqGlF5re41PZnLijJ0tAIYWjUJGplUGT3wA5O9QcEnGDP7dQXfgS4I2CYCfjqAtXIyHNp0p+z4co2m92K8wQM5xMV2ff8BeXzbZh742yz/2JqkGe6/A79YH27whmF3eXFbNznjrp82WHX7VvDhi/vQJsDVD6A+yY/Z0A82+el9Qza08qxGAwm83GwGAu0Ze2NxW3e8i5t160LZRqjIamJYQV3hlnJVNS2sVTjWGwq+2jrl292qRDwg2gGYxrjpvCYzLmw3b+JSa8XRNkaKMFbFmOg0Xf7uKpttyZuThUyyUhVa/ZcYCXNCQhYLwltZe0bfUJgF9i/7TgmO8rbiuLGQilyRVHLTWAl84dWpTSUbH9MEjA/lXvcPSSzlj2/cR6OASbT+mjWZC1jnuo9RUPct1gyT/OpWZaBOYX6X46hx3nFCf+5OIX3LRcv3ZCmIvG+bGJZiehEAdrxLn/cWlCV+vyP0ct3zQf2c1aWTruAkmU+8S/+xXssdpDnJ5ncRl43+lzwyvVRBlB30+mu5rKBATfG5kOwcAD8c6bcQ/Qp7uZWwqmUas5zDE1OiJIrmDStrzBuB61S+4qvF8EMhKUP8v3uPvQnmzeNLXrRunPAwkktECNDNxWzPjD+/VDP7avLpEs6cV+IwarFfebd11PPDNQ63ES+F87SxTPhgjJKncuSJgV8N/g4pX9m1vRS5Mf/scKqjmQSjYhwcY2fXtrsc4KDdb0fJnQ06iextxXpiMQYgsxfAsl5jbYb0cYVtm/BAqMSMIuSMj8wyQr/CapeG5Jd560XevtdU06+nvIxRS/aBwFn5FebMs1nAI6/FwBgJWMBZZhPEDuOwF6g5G8/+6qpi7uUdoA4XmoyQ+Hng8n3VwGNRzSGJ3dIYN6Nw+UqOECtpsCRAe+9qd5LpIXH8Itw7bd5kYajNArgWmA7cOEJPiQtvOlOiZZV7287o+5IGGv0tDIQ9cK4dOV5a0Ku3RiBPSZrOf0YGgpnJCP3979u6g77y+vfGJ9dj0Du6RdVDCHV7S8pULnoD+e1pXi6IRlnpusg+QreitQC2hzLyk9CMfa+xtIbwNg0DGQUp1Qb61UgzlnqvZwutZRaAEY3oVl0b8g+LkjeotnqIgJLlIXzO0UV0CIMlqTBQHwCpBKErh5TN3o04ciVY2EePfqEwUODhOVjdY9CO3EIWxEg1VllEb7BLwZGjsvlbU0PJc/J2EPExyb00+zOCcU4LJAJm2BWqEHYjkDaNEw/BUTZNFpPIuzLktZQZ6nO+hbV+ScsRcJEMti7aMNrdtjgtaW+Pf0VgIc8GzR52CXhl3o/rAx7c8GxdrD3zdd4JXBsXoyaFXhNVDGUwkELgXdWWvwmMjyMAHEnamoXXbH1d8rey5QLzbTzrjRHrmHtAMK2MC/tXc7ln/7UGSX/lOAyutZMf8EPoazypgAIqYGhZ9ZGYLzVwdPgVKZ2AFd23IUPp9bJYHAvaEkyxo6eeMLykSmANa1kU/Sk4E2K7XRSzgs/MWfb1vz+vUv/c+6LR53eXKvTsqA1TDqrZ2tdguEInefiVPFNUrYlsMJkiqZ3AL1D8dcfiHYOwloNKDyUTOFXjsWIKKsindntdONw+eDNtMShHj+2XOH+gN1ymNiFzIsQathvI3dwpmrmjUxEzJtoiVoHCxINMmwQmuMy9cpPB+ogjgiLAHLNzBodME+B95LAoFlvzNvVxxIHwGmGqutVhqnxBjCSivI+9iemTZreyC7p+ay8mm4RXbYZZ32mqiUwyyzfuBCvyNOItBkLU3PASUPtgFAPB89WWQLxQnvQO6k8zgcpKsBfxW0WfJaiRlzBo28EJW90IsKMbo4/j67NfVriRFrihVDs0otfZD61STKWdcO4Xao7nDbFvFGTS8pMWCtXdW1W1/qEnwdDKGzVeqHYhblneqKg46gFPd4k2I2s5ZmjHuP4vCdqY/XeNxsAVyR5ZeN06VTG4Z9a8EuCj0qjhfYXnofO67TdJoYzYpCGO9ncjJ0hbayK+Y/8eKiTXK8hrGVV78rvnKiGnHaslR3dKNa3eYICO7hf6RjCV5NL2f9tXNcC7o+1aBETXI+dpI1SN3WDJfwOSAxoxHQnjl+M3TAu0J2hzmyAkGggg8aeXxclqbQiVY+dHv52oRY6zbcqb/op5WA7FjpWTHSdU26oh7XmJYuyajno4PpfmZOVINyYteN6VjLLwYZVkkQJEJGqS8oxSGwxUQ8md5H/9LEMyPS81ZQSLAjotEiQUs51Vu7S/CdQrS5q2XFhqsnTrpvnKy1Jm1lZZGDMbTGVc7C/7f8fTbYFWj7ZxjgINNuC+FDNfagHJvhIqZDP0OanB5jPgQQlxLeOqq1nN4mPFIPy8493/8dbHAMqmONyYa7geP0Kqh6mVWWybi+6VmnEWLuTXN/vuDIxCDq93BvBfvMpozMl/ZJqrRPrHEDLNsFGBzuACuzVBzxUoAAAA", "chawal": "data:image/webp;base64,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", "chini": "data:image/webp;base64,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", "haldi": "data:image/webp;base64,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", "tel": "data:image/webp;base64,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", "masale": "data:image/webp;base64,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", "dalen": "data:image/webp;base64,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", "anaj": "data:image/webp;base64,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", "mewe": "data:image/webp;base64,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", "kirana": "data:image/webp;base64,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", "havan": "data:image/webp;base64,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", "mirch": "data:image/webp;base64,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"};
  const PHMAP = [[/चना दाल|chana dal|chane ki daal|चने की दाल|chana daal/i,"chanadal"],[/चावल|chawal|rice|basmati/i,"chawal"],[/चीनी|chini|cheeni|sugar|shakkar|शक्कर|mishri|मिश्री/i,"chini"],[/हल्दी|haldi|turmeric/i,"haldi"],[/मिर्च|mirch|chilli|chili/i,"mirch"],[/तेल|tel\b|oil|parachute|पैराशूट|ghee|घी/i,"tel"],[/दाल|daal|dal\b|moong|मूंग|urad|उड़द|masoor|मसूर|arhar|अरहर|chana|चना|rajma|राजमा/i,"dalen"],[/आटा|atta|maida|मैदा|suji|सूजी|besan|बेसन|गेहूं|gehu|wheat|अनाज|anaj|jau|जौ|bajra|बाजरा/i,"anaj"],[/मेवा|mewa|badam|बादाम|kaju|काजू|kishmish|किशमिश|akhrot|अखरोट|pista|पिस्ता|makhana|मखाना/i,"mewe"],[/मसाला|masala|garam|elaichi|इलायची|laung|लौंग|dalchini|दालचीनी|jeera|जीरा|dhaniya|धनिया/i,"masale"],[/हवन|havan|samagri|सामग्री|पूजा|puja/i,"havan"]];
  const pic = (n) => { const p = PHMAP.find(([r]) => r.test(n)); if (p) return [null, "#fff", PH[p[1]]]; const m = PICS.find(([r]) => r.test(n)); return m ? [m[1], m[2]] : ["🛍️", "color-mix(in srgb,var(--acc) 14%,#fff)"]; };
  window.__rlPic = pic;
  const run = () => {
    document.querySelectorAll("#list .card").forEach((c) => {
      const nmEl = c.querySelector(".nm"); if (!nmEl) return;
      const nm = nmEl.textContent;
      let p = c.querySelector(":scope>.rl-pic");
      if (p && p.dataset.n === nm) return;
      if (!p) { p = E("div", "rl-pic"); c.prepend(p); }
      const [e, bg, src] = pic(nm); p.dataset.n = nm; p.textContent = ""; p.style.background = bg;
      if (src) { const im = new Image(); im.src = src; im.alt = ""; im.style.cssText = "width:100%;height:100%;object-fit:cover;border-radius:16px"; p.append(im); } else p.textContent = e;
    });
  };
  const L = $("list"); if (L) { run(); new MutationObserver(run).observe(L, { childList: true, subtree: true }); }

  /* Excel बटन: दुकान का पूरा भाव Excel में */
  const pdf = $("pdfBtn");
  if (pdf && !$("xlBtn")) {
    const b = E("button", "ibtn"); b.id = "xlBtn";
    b.innerHTML = '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3" fill="#16a34a"/><path d="M8 7l8 10M16 7l-8 10" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>';
    b.append("Excel");
    pdf.after(b);
    b.onclick = () => {
      const rows = ITEMS.filter((x) => !S.shop || !x.shop || x.shop === S.shop);
      const q = (v) => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
      const H = [T("सामान", "Item"), T("दूसरा नाम", "Other name"), T("होलसेलर", "Wholesaler"), T("साइज़", "Size"), T("इकाई", "Unit"), T("ख़रीद", "Buy"), T("बेच", "Sell"), T("मार्जिन %", "Margin %")];
      const lines = [H.map(q).join(",")];
      rows.forEach((x) => { const by = Number(x.buyPrice) || 0, sl = Number(x.sellPrice) || 0; lines.push([x.Item, x.alt, x.vendor, x.size, x.unit, by || "", sl || "", by && sl ? (((sl - by) / sl) * 100).toFixed(1) : ""].map(q).join(",")); });
      const blob = new Blob(["\ufeff" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
      a.download = "RateList_" + (S.shop || "dukan").replace(/\s+/g, "_") + "_" + new Date().toISOString().slice(0, 10) + ".csv";
      document.body.append(a); a.click(); a.remove();
    };
  }
})();

/* ===== सुधार 51: सेटिंग नमूने जैसी — एक सफ़ेद पट्टे में, रंगीन निशान, नीचे छोटी जानकारी ===== */
(() => {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const st = document.createElement("style");
  st.textContent = `
#pSet .rl-sttl{display:flex;align-items:center;gap:10px;font-size:1.35em;font-weight:900;margin:6px 4px 12px}
#pSet .rl-sttl svg{width:26px;height:26px;color:var(--acc)}
#pSet .box.acc{margin:0!important;border-radius:0!important;box-shadow:0 6px 14px #0000000a!important;border-bottom:1px solid #8881}
#pSet .box.acc.rl-first{border-radius:20px 20px 0 0!important}
#pSet .box.acc.rl-last{border-radius:0 0 20px 20px!important;border-bottom:0;margin-bottom:14px!important}
#pSet .rl-wrap{border-radius:20px;box-shadow:0 4px 16px #00000012;overflow:hidden;background:var(--card)}
#pSet .box.acc>h3{min-height:52px}
#pSet .box.acc>h3 .ic{flex:none;width:40px;height:40px;border-radius:13px;filter:saturate(1.1);display:flex;align-items:center;justify-content:center;font-size:19px}
#pSet .box.acc>h3 .tt{flex:1;display:flex;flex-direction:column;min-width:0;font-weight:800}
#pSet .box.acc>h3 .tt .st{margin:2px 0 0!important;font-size:.78em!important;font-weight:500;opacity:.65;text-align:left!important}
#pSet .box.acc>h3 .ar{font-size:1.5em;opacity:.9;font-weight:900}
#pSet .rl-sttl{background:linear-gradient(135deg,var(--acc),var(--acc2));color:#fff;border-radius:18px;padding:10px 12px;box-shadow:0 6px 16px color-mix(in srgb,var(--acc) 35%,transparent)}
#pSet .rl-sttl svg{color:#fff!important}
`;
  document.head.append(st);
  const COL = [["#8b5cf6","#6d28d9"],["#3b82f6","#1d4ed8"],["#10b981","#047857"],["#f59e0b","#b45309"],["#f97316","#c2410c"],["#6366f1","#4338ca"],["#22c55e","#15803d"],["#ef4444","#b91c1c"],["#0ea5e9","#0369a1"],["#ec4899","#be185d"],["#64748b","#334155"],["#84cc16","#4d7c0f"]];
  const SVGG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
  const run = () => {
    const P = $("pSet"); if (!P) return;
    const boxes = [...P.querySelectorAll(":scope>.box.acc")].filter((b) => b.style.display !== "none" && !b.classList.contains("no-hist"));
    if (!boxes.length) return;
    if (!P.querySelector(".rl-sttl")) {
      const t = E("div", "rl-sttl"); t.innerHTML = SVGG;
      t.append(T("सेटिंग्स", "Settings"));
      P.prepend(t);
    }
    boxes.forEach((b, i) => {
      b.classList.toggle("rl-first", i === 0); b.classList.toggle("rl-last", i === boxes.length - 1);
      const h = b.querySelector(":scope>h3"); if (!h || h.querySelector(".tt")) return;
      const first = h.firstChild; if (!first || first.nodeType !== 3) return;
      const m = first.textContent.match(/^\s*(\p{Extended_Pictographic}\uFE0F?)\s*(.*)$/u);
      const c = COL[i % COL.length]; const ic = E("span", "ic", m ? m[1] : "⚙️"); ic.style.background = `linear-gradient(135deg,${c[0]},${c[1]})`; ic.style.boxShadow = `0 4px 10px ${c[0]}55`; b.style.background = `linear-gradient(90deg,${c[0]}14,var(--card) 55%)`; const ar = h.querySelector(".ar"); if (ar) ar.style.color = c[0];
      let txt = m ? m[2] : first.textContent, icon = m ? m[1] : "⚙️";
      if (/^\s*दिखावट/.test(txt)) { txt = txt.replace("दिखावट", "डिस्प्ले"); icon = "🎨"; }
      if (/^\s*Display/.test(txt)) icon = "🎨";
      ic.textContent = icon;
      if (/इतिहास|History/i.test(txt)) { ic.innerHTML = '<svg width="28" height="28" viewBox="0 0 28 28"><rect x="4" y="17" width="4" height="7" rx="1" fill="#fda4af"/><rect x="10" y="13" width="4" height="11" rx="1" fill="#fb7185"/><rect x="16" y="15" width="4" height="9" rx="1" fill="#f472b6"/><rect x="22" y="9" width="4" height="15" rx="1" fill="#e11d48"/><path d="M3 14 L10 8 L16 11 L25 3" fill="none" stroke="#be123c" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 3h5v5" fill="none" stroke="#be123c" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'; ic.style.background = "linear-gradient(135deg,#fff1f2,#ffe4e6)"; ic.style.boxShadow = "0 4px 10px #e11d4833"; }
      if (/सुझाव|Feedback|Suggest/i.test(txt)) { ic.innerHTML = '<svg width="28" height="28" viewBox="0 0 28 28"><path d="M4 6a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H12l-6 5v-5H7a3 3 0 0 1-3-3z" fill="#3b82f6"/><path d="M9 3h12a3 3 0 0 1 3 3v6" fill="none" stroke="#93c5fd" stroke-width="1.5"/><circle cx="9.5" cy="11" r="1.8" fill="#fde047"/><circle cx="14" cy="11" r="1.8" fill="#4ade80"/><circle cx="18.5" cy="11" r="1.8" fill="#f472b6"/></svg>'; ic.style.background = "linear-gradient(135deg,#eff6ff,#dbeafe)"; ic.style.boxShadow = "0 4px 10px #3b82f633"; }
      if (/कैसे चलाएँ|How to use/i.test(txt)) { ic.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="4" fill="#fff"/><path d="M10 9l5 3-5 3z" fill="#dc2626"/></svg>'; ic.style.background = "linear-gradient(135deg,#ef4444,#b91c1c)"; ic.style.boxShadow = "0 4px 10px #ef444455"; }
      const tt = E("span", "tt"); tt.append(txt);
      first.remove(); h.prepend(ic, tt);
      const s = h.querySelector(".st"); if (s) tt.append(s);
    });
  };
  run(); setInterval(run, 1000);
})();

/* ===== सुधार 52: सेटिंग में नीचे वाली पट्टी छिपे, ऊपर ← से वापस ===== */
(() => {
  const st = document.createElement("style");
  st.textContent = `html.rl-inset nav{display:none!important}
#pSet .rl-back{width:40px;height:40px;border:0;border-radius:12px;background:var(--card);box-shadow:0 2px 8px #0000001a;font-size:22px;line-height:1;color:var(--tx);display:flex;align-items:center;justify-content:center;margin:0;padding:0}
html.rl-inset #pSet{padding-bottom:30px!important}`;
  document.head.append(st);
  const vis = (el) => el && el.offsetParent !== null;
  const tick = () => {
    const P = $("pSet"), on = vis(P);
    document.documentElement.classList.toggle("rl-inset", on);
    const t = P && P.querySelector(".rl-sttl");
    if (t && !t.querySelector(".rl-back")) {
      const b = E("button", "rl-back", "←");
      b.onclick = () => { const l = document.querySelector('nav button[data-p="pList"]'); if (l) l.click(); window.scrollTo(0, 0); };
      t.prepend(b);
    }
  };
  tick(); setInterval(tick, 300);
})();

/* ===== सुधार 53: ⭐ मुख्य विशेषताएँ + Rate List Pro (जानकारी, पेमेंट अभी नहीं) ===== */
(() => {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const P = $("pSet"); if (!P || P.querySelector(".rl-pro")) return;
  const st = document.createElement("style");
  st.textContent = `
.rl-feat{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:6px 0 12px}
.rl-feat div{background:var(--card);border:1px solid #8882;border-radius:14px;padding:9px 4px;text-align:center;font-size:11.5px;font-weight:800;line-height:1.2}
.rl-feat b{display:block;font-size:22px;margin-bottom:4px}
.rl-probox{background:linear-gradient(135deg,#fbbf24,#f59e0b 45%,#d97706);color:#3b1d00;border-radius:18px;padding:14px;margin-top:6px;box-shadow:0 6px 18px #d9770655}
.rl-probox h4{margin:0 0 8px;font-size:1.2em;font-weight:900}
.rl-probox li{margin:5px 0;font-weight:700;list-style:none}
.rl-probox ul{padding:0;margin:0 0 10px}
.rl-price{display:flex;gap:8px}
.rl-price div{flex:1;background:#fff;border-radius:14px;padding:8px;text-align:center;font-weight:900;color:#92400e}
.rl-price small{display:block;font-weight:700;opacity:.7;font-size:.75em}
`;
  document.head.append(st);
  const box = E("div", "box rl-pro");
  box.append(E("h3", "", "⭐ " + T("मुख्य विशेषताएँ / Pro", "Key features / Pro")));
  box.append(E("div", "", T("मुफ़्त में मिलने वाली सुविधाएँ", "Free features"), "font-weight:800;margin-top:6px"));
  const g = E("div", "rl-feat");
  [["🎙️", T("बोलकर एंट्री", "Voice entry")], ["📗", "Excel"], ["📄", "PDF"], ["💬", "WhatsApp"], ["☁️", T("बैकअप", "Backup")], ["🔒", T("PIN लॉक", "PIN lock")], ["🎨", T("अपना रंग", "Own colour")], ["🔤", T("हिंदी / English", "Hindi / English")]].forEach(([i, t]) => { const d = E("div"); const b = E("b", "", i); if (i === "🎙️") b.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--acc)"><rect x="9" y="2" width="6" height="12" rx="3" fill="currentColor"/><path d="M5 10v1a7 7 0 0 0 14 0v-1"/><path d="M12 18v4"/><path d="M8 22h8"/></svg>'; d.append(b, t); g.append(d); });
  box.append(g);
  const pb = E("div", "rl-probox");
  pb.append(E("h4", "", "👑 Rate List Pro — " + T("जल्द आ रहा है", "coming soon")));
  const ul = E("ul");
  [T("👷 वर्कर मोड — दुकान के लड़के को सिर्फ़ बेच भाव दिखे", "👷 Worker mode — staff see only sell prices"), T("🚫 बिना विज्ञापन", "🚫 No ads"), T("🏪 कई दुकानें एक साथ", "🏪 Many shops together"), T("📊 मुनाफ़े की पूरी रिपोर्ट", "📊 Full profit reports")].forEach((t) => ul.append(E("li", "", t)));
  pb.append(ul);
  const pr = E("div", "rl-price");
  const p1 = E("div"); p1.append("₹19", E("small", "", T("हर महीना", "per month")));
  const p2 = E("div"); p2.append("₹100", E("small", "", T("पूरा साल", "per year")));
  pr.append(p1, p2); pb.append(pr);
  pb.append(E("div", "", T("अभी सब कुछ मुफ़्त है। Pro शुरू होने पर यहीं बताया जाएगा।", "Everything is free for now. We'll announce Pro here."), "font-size:.8em;font-weight:700;margin-top:8px"));
  box.append(pb);
  P.append(box);
})();

/* ===== सुधार 54: सेटिंग में ऊपर सिर्फ़ डिज़ाइन; जोड़ें पेज और बोलकर लिस्ट नए रंग में ===== */
(() => {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const st = document.createElement("style");
  st.textContent = `
html.rl-inset header>h1,html.rl-inset header>.row,html.rl-inset header #net{display:none!important}
html.rl-inset header{min-height:96px;display:flex;align-items:center}
header .rl-htl{display:none;align-items:center;gap:12px;color:#fff;font-size:1.45em;font-weight:900;text-shadow:0 2px 6px #0004}
html.rl-inset header .rl-htl{display:flex}
header .rl-htl button{width:42px;height:42px;border:0;border-radius:13px;background:#ffffffe6;color:var(--acc2);font-size:22px;font-weight:900;margin:0;padding:0;box-shadow:0 3px 10px #0002}
header .rl-htl svg{width:28px;height:28px}
html.rl-inset #pSet .rl-sttl{display:none!important}
/* जोड़ें पेज */
#pAdd .box{border-radius:22px!important;box-shadow:0 6px 18px #00000010!important}
#pAdd .rl-phbox{background:linear-gradient(135deg,color-mix(in srgb,var(--acc) 14%,#fff),color-mix(in srgb,var(--acc) 30%,#fff))!important;border:2px dashed color-mix(in srgb,var(--acc) 45%,transparent)}
#pAdd .rl-phbox>div:first-child{border:0!important;background:#fff;color:var(--acc);box-shadow:0 6px 16px color-mix(in srgb,var(--acc) 30%,transparent);border-radius:50%!important}
#pAdd .rl-phbox>div:nth-child(2){color:var(--acc2)!important;text-shadow:none!important}
#pAdd label{color:var(--acc2)!important;font-weight:800!important}
#pAdd input,#pAdd select,#pAdd textarea{border-radius:14px!important;border:1.5px solid color-mix(in srgb,var(--acc) 22%,#e5e7eb)!important;background:var(--card)!important}
#pAdd input:focus,#pAdd select:focus,#pAdd textarea:focus{border-color:var(--acc)!important;box-shadow:0 0 0 3px color-mix(in srgb,var(--acc) 18%,transparent)!important;outline:none}
#pAdd .btn:not(.btn2){background:linear-gradient(135deg,var(--acc),var(--acc2))!important;box-shadow:0 6px 16px color-mix(in srgb,var(--acc) 35%,transparent);font-size:1.1em!important;border-radius:16px!important}
/* बोलकर लिस्ट */
.rl-vov{background:linear-gradient(180deg,color-mix(in srgb,var(--acc) 10%,var(--bg,#fff)),var(--bg,#fff) 40%)!important}
.rl-vov>div:first-child{background:linear-gradient(135deg,var(--acc),var(--acc2))!important;color:#fff;border-radius:0 0 22px 22px;margin:-12px -12px 12px!important;padding:14px 12px!important;box-shadow:0 6px 16px color-mix(in srgb,var(--acc) 30%,transparent)}
.rl-vov>div:first-child *{color:#fff!important}
.rl-vov>div:first-child button{background:#ffffff33!important}
.rl-vov>div:first-child svg{color:#fff!important}
.rl-vov .vl-mrow{background:var(--card);border-radius:26px;padding:14px 8px;box-shadow:0 6px 18px #0000000f;margin:10px 0 12px!important}
.rl-vov .rl-eg{text-align:center;font-size:.85em;font-weight:700;background:color-mix(in srgb,var(--acc) 10%,#fff);color:var(--acc2);border-radius:14px;padding:7px 10px;margin:0 6px 4px}
.rl-vov .vl-row{border:0!important;border-radius:18px!important;box-shadow:0 4px 12px #0000000d}
.rl-vov .vl-row.vl-cur{box-shadow:0 0 0 2px var(--acc),0 6px 16px color-mix(in srgb,var(--acc) 25%,transparent)!important}
`;
  document.head.append(st);
  const GEAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
  const h = document.querySelector("header");
  if (h && !h.querySelector(".rl-htl")) {
    const d = E("div", "rl-htl"); const b = E("button", "", "←");
    b.onclick = () => { const l = document.querySelector('nav button[data-p="pList"]'); if (l) l.click(); window.scrollTo(0, 0); };
    const g = E("span"); g.innerHTML = GEAR; g.style.display = "flex";
    d.append(b, g, T("सेटिंग्स", "Settings")); h.append(d);
  }
  const dress = () => {
    const A = $("pAdd");
    if (A) { const pb = [...A.querySelectorAll("div")].find((x) => x.style.height === "170px" && !x.classList.contains("rl-phbox")); if (pb) pb.classList.add("rl-phbox"); }
    const mr = document.querySelector(".vl-mrow"); const hz = mr && mr.closest(".rl-hero"); const ov = mr && (hz ? hz.parentElement : mr.parentElement);
    if (ov && !ov.classList.contains("rl-vov")) {
      ov.classList.add("rl-vov");
      const eg = E("div", "rl-eg", T("जैसे बोलें: \"चने की दाल… नब्बे… एक सौ दस\"", "Say like: \"chana dal… ninety… one ten\""));
      (hz || mr).after(eg);
      const top = ov.firstElementChild, sp = document.querySelector("header .rl-spice");
      if (top && sp && !top.querySelector(".rl-spice")) { const c = sp.cloneNode(); c.style.cssText = "position:absolute;right:0;top:0;height:100%;width:62%;object-fit:cover;object-position:right center;-webkit-mask-image:linear-gradient(to right,transparent 0,#000 45%);mask-image:linear-gradient(to right,transparent 0,#000 45%);pointer-events:none;z-index:0"; top.style.position = "relative"; top.style.overflow = "hidden"; top.style.minHeight = "64px"; top.prepend(c); [...top.children].forEach((k) => { if (k !== c) { k.style.position = "relative"; k.style.zIndex = 1; } }); }
    }
  };
  dress(); setInterval(dress, 800);
})();

/* ===== सुधार 55: बोलकर लिस्ट — बड़ा रंगीन हीरो हिस्सा (नमूने जैसा) ===== */
(() => {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const st = document.createElement("style");
  st.textContent = `
.rl-hero{position:relative;overflow:hidden;background:radial-gradient(circle at 50% 38%,color-mix(in srgb,var(--acc) 70%,#fff) 0,var(--acc) 38%,var(--acc2) 100%);border-radius:28px;padding:16px 12px 14px;margin:6px 0 14px;color:#fff;text-align:center;box-shadow:0 10px 26px color-mix(in srgb,var(--acc) 40%,transparent)}
.rl-hero::before,.rl-hero::after{content:"";position:absolute;border-radius:50%;background:#ffffff14;pointer-events:none}
.rl-hero::before{width:220px;height:220px;left:-70px;top:-90px}.rl-hero::after{width:180px;height:180px;right:-60px;bottom:-80px}
.rl-hero>*{position:relative;z-index:1}
.rl-hero .rl-ht{font-size:1.3em;font-weight:900;margin:2px 0 2px;text-shadow:0 2px 6px #0003}
.rl-hero>.mut{color:#fff!important;opacity:.95!important;font-weight:700;margin:0 0 4px!important}
.rl-hero .vl-mrow{background:transparent!important;box-shadow:none!important;margin:6px 0 6px!important;padding:6px 0!important}
.rl-hero .vl-big{width:104px!important;height:104px!important;background:#fff!important;color:var(--acc)!important;box-shadow:0 0 0 12px #ffffff2e,0 0 0 26px #ffffff17,0 10px 24px #0003!important}
.rl-hero .vl-big svg{width:46px!important;height:46px!important}
.rl-hero .vl-big[data-on="1"]{animation:rlhp 1s infinite alternate!important}
@keyframes rlhp{to{box-shadow:0 0 0 18px #ffffff40,0 0 0 36px #ffffff1a,0 10px 24px #0003}}
.rl-hero .vl-wave i{background:#fff!important;opacity:.85!important}
.rl-hero .vl-side{background:#ffffff2b!important;border:1.5px solid #ffffff66!important;color:#fff!important;box-shadow:none!important}
.rl-hero .vl-side small{opacity:1!important;color:#fff}
.rl-hero .rl-eg{background:#ffffff26!important;color:#fff!important;border:1px dashed #ffffffaa;margin:8px 4px 8px!important}
.rl-hero .rl-tk{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 12px;font-size:.8em;font-weight:800}
.rl-hero .rl-tk span::before{content:"✔ ";color:#bbf7d0}
`;
  document.head.append(st);
  const build = () => {
    const mr = document.querySelector(".rl-vov .vl-mrow"); if (!mr || mr.closest(".rl-hero")) return;
    const ov = mr.parentElement, help = mr.previousElementSibling, eg = ov.querySelector(".rl-eg");
    const hero = E("div", "rl-hero");
    mr.before(hero);
    hero.append(E("div", "rl-ht", T("बोलकर पूरी लिस्ट जोड़ें", "Speak your whole list")));
    if (help && help.classList.contains("mut")) hero.append(help);
    hero.append(mr);
    if (eg) hero.append(eg);
    const tk = E("div", "rl-tk");
    [T("एक साथ कई सामान", "Many items at once"), T("ख़रीद-बेच भाव बोलें", "Say buy & sell price"), T("आवाज़ रुकते ही अगला", "Auto next")].forEach((t) => tk.append(E("span", "", t)));
    hero.append(tk);
  };
  build(); setInterval(build, 700);
})();

/* ===== सुधार 56: 📋 चिपकाएँ — कॉपी की हुई पूरी लिस्ट एक बार में (Google Lens से फ़ोटो का लिखा) ===== */
(() => {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const st = document.createElement("style");
  st.textContent = `
.rl-paste{display:inline-flex;align-items:center;gap:6px;border:1.5px solid #ffffff99;background:#ffffff2b;color:#fff;border-radius:999px;padding:7px 14px;font:inherit;font-weight:800;margin:2px 0 8px;width:auto}
.rl-pov{position:fixed;inset:0;z-index:10001;background:#0007;display:flex;align-items:flex-end;justify-content:center}
.rl-pcard{background:var(--card,#fff);color:var(--tx);width:100%;max-width:520px;border-radius:24px 24px 0 0;padding:16px;box-shadow:0 -8px 30px #0004;max-height:92vh;overflow:auto}
.rl-pcard h3{margin:0 0 6px;font-size:1.25em;display:flex;align-items:center;gap:8px}
.rl-pcard textarea{width:100%;box-sizing:border-box;min-height:150px;border-radius:14px;border:1.5px solid color-mix(in srgb,var(--acc) 30%,#e5e7eb);padding:10px;font:inherit;font-size:1em;background:var(--bg,#fff);color:var(--tx)}
.rl-steps{background:color-mix(in srgb,var(--acc) 9%,#fff);border-radius:14px;padding:8px 12px;font-size:.85em;line-height:1.7;margin:6px 0 10px;color:#333}
.rl-prev{margin-top:10px}
.rl-pfound{display:flex;align-items:center;gap:8px;font-size:1.15em;margin:4px 2px 8px}
.rl-ptab{border-radius:16px;overflow:hidden;border:1px solid color-mix(in srgb,var(--acc) 18%,#e5e7eb);background:var(--card,#fff)}
.rl-prow{display:grid;grid-template-columns:22px 1fr 64px 42px 42px 52px;align-items:center;gap:4px;padding:7px 6px;border-top:1px solid #8881;font-weight:700;font-size:.92em}
.rl-prow.rl-phead{border-top:0;background:color-mix(in srgb,var(--acc) 14%,#fff);color:var(--acc2);font-size:.8em;font-weight:900;text-align:center}
.rl-prow .no{width:24px;height:24px;border-radius:50%;background:color-mix(in srgb,var(--acc) 14%,#fff);color:var(--acc2);display:flex;align-items:center;justify-content:center;font-size:.85em;font-weight:900}
.rl-prow .nm{display:flex;align-items:center;gap:7px;min-width:0}
.rl-prow .tx{display:flex;flex-direction:column;min-width:0;line-height:1.25}
.rl-prow .tx small{color:var(--acc2);font-size:.78em;font-weight:800}
.rl-pbtns button:last-child{flex:2;white-space:nowrap;font-size:.95em}
.rl-prow .pc{flex:none;width:36px;height:36px;border-radius:11px;overflow:hidden;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:20px;box-shadow:0 1px 4px #0001}
.rl-prow .pc img{width:100%;height:100%;object-fit:cover}
.rl-prow .sz,.rl-prow .pr{text-align:center;border:1px solid #8883;border-radius:999px;padding:4px 2px;font-size:.88em;background:var(--bg,#fff)}
.rl-prow .un{width:100%;min-width:0;border:1px solid #8883;border-radius:999px;padding:4px 2px;font:inherit;font-size:.82em;font-weight:800;background:var(--bg,#fff);color:var(--tx);text-align:center}
.rl-prow .mg{text-align:center;border-radius:999px;padding:4px 2px;background:#dcfce7;color:#15803d;font-weight:900;font-size:.85em}
.rl-prow .mg.neg{background:#fee2e2;color:#b91c1c}
.rl-prow.bad{background:#fee2e2}
.rl-paste{background:#fff!important;color:#333!important;border:0!important;box-shadow:0 3px 10px #0002;padding:6px 14px 6px 6px!important;gap:9px!important}
.rl-paste .pi{width:30px;height:30px;border-radius:9px;background:linear-gradient(135deg,#8b5cf6,#6d28d9);display:flex;align-items:center;justify-content:center}
.rl-vrow-pic{position:absolute;left:5px;top:42px;width:32px;height:32px;border-radius:10px;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:18px;box-shadow:0 1px 4px #0002}
.rl-vrow-pic img{width:100%;height:100%;object-fit:cover}
.rl-pbtns{display:flex;gap:8px;margin-top:12px}
.rl-pbtns button{flex:1;border:0;border-radius:14px;padding:13px;font:inherit;font-weight:800}
`;
  document.head.append(st);
  const HD = { "०": 0, "१": 1, "२": 2, "३": 3, "४": 4, "५": 5, "६": 6, "७": 7, "८": 8, "९": 9 };
  const parse = (txt) => txt.split(/\n+/).map((raw) => {
    let s = raw.replace(/[०-९]/g, (d) => HD[d]).replace(/[₹]|rs\.?|रु\.?|रुपये|रुपए/gi, " ");
    try { if (typeof __romHi === "function") s = __romHi(s); } catch (e) {}
    let size = "";
    const sm = s.match(/(\d+(?:\.\d+)?)\s*(kg|kilo|किलो|ग्राम|gm|g|ltr|litre|liter|लीटर|ml|pcs|pc|पीस|packet|पैकेट|dozen|दर्जन)(?![a-z])/i);
    if (sm) { size = sm[1] + sm[2]; s = s.replace(sm[0], " "); }
    let unit = "";
    const UG = [[/ml|ltr|litre|liter|लीटर/i, "लीटर"], [/pcs|pc|पीस/i, "पीस"], [/packet|पैकेट/i, "पैकेट"], [/dozen|दर्जन/i, "दर्जन"], [/kg|kilo|किलो|ग्राम|gm|g/i, "किलो"]];
    if (sm) { const g = UG.find(([r]) => r.test(sm[2])); if (g) unit = g[1]; }
    UNITS.forEach((u) => { const re = new RegExp("(^|\\s)(" + u + ")(?=\\s|$)"); if (re.test(s)) { if (!unit) unit = u; s = s.replace(re, " "); } });
    s = s.replace(/(^|\s)(kg|kilo|ltr|litre|pcs|packet|dozen)(?=\s|$)/gi, (m0, a, w) => { if (!unit) { const g = UG.find(([r]) => r.test(w)); if (g) unit = g[1]; } return " "; });
    const nums = (s.match(/\d+(?:\.\d+)?/g) || []).map(Number);
    const name = s.replace(/\d+(?:\.\d+)?/g, " ").replace(/[-–—:=|/\\,.*()[\]]+/g, " ").replace(/\s+/g, " ").trim();
    return { raw: raw.trim(), name, buy: nums[0] || "", sell: nums[1] || "", size, unit };
  }).filter((r) => r.raw);

  const open = () => {
    const ov = E("div", "rl-pov"), c = E("div", "rl-pcard");
    const h = E("h3"); h.innerHTML = '<span class="pi" style="width:32px;height:32px;border-radius:10px;background:linear-gradient(135deg,#8b5cf6,#6d28d9);display:inline-flex;align-items:center;justify-content:center"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 10h6M9 14h6M9 18h4"/></svg></span>'; h.append(T("कॉपी की हुई लिस्ट चिपकाएँ", "Paste a copied list"));
    const steps = E("div", "rl-steps");
    steps.innerHTML = T("<b>फ़ोटो वाली लिस्ट के लिए:</b><br>1. गैलरी में फ़ोटो खोलें → Google Lens 🔍 दबाएँ<br>2. \"Text / टेक्स्ट\" → \"सब चुनें\" → \"कॉपी\"<br>3. यहाँ नीचे दबाकर <b>Paste / चिपकाएँ</b><br>हर लाइन में: <b>नाम  ख़रीद  बेच</b> (जैसे: चने की दाल 90 110)",
      "<b>For a photo of a list:</b><br>1. Open photo → tap Google Lens 🔍<br>2. \"Text\" → \"Select all\" → \"Copy\"<br>3. Tap below and <b>Paste</b><br>Each line: <b>name buy sell</b> (e.g. chana dal 90 110)");
    const ta = E("textarea"); ta.placeholder = T("चने की दाल 90 110\nचावल 45 55\nचीनी 1kg 40 42", "chana dal 90 110\nrice 45 55");
    const prev = E("div", "rl-prev");
    const UO = {};
    const defU = () => { const s = [...document.querySelectorAll("select")].find((x) => !x.closest(".vl-row") && !x.closest(".rl-pcard") && x.offsetParent && [...x.options].some((o) => o.value === "बोरी")); return s ? s.value : UNITS[0]; };
    const show = () => {
      const rows = parse(ta.value).filter((r) => r.name || r.raw); prev.innerHTML = "";
      const good = rows.filter((r) => r.name).length;
      ok.textContent = "✔ " + T("सभी सामान जोड़ें", "Add all items") + (good ? " (" + good + ")" : "");
      if (!rows.length) return;
      const hd = E("div", "rl-pfound"); hd.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--acc)"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12h11l2-8H6.3"/></svg>';
      hd.append(E("b", "", T("मिले: ", "Found: ") + good + T(" सामान", " items"))); prev.append(hd);
      const tb = E("div", "rl-ptab");
      const head = E("div", "rl-prow rl-phead"); ["#", T("सामान", "Item"), T("यूनिट", "Unit"), T("ख़रीद ₹", "Buy ₹"), T("बेच ₹", "Sell ₹"), T("लाभ", "Margin")].forEach((x, i) => head.append(E("span", i == 1 ? "nm" : "", x))); tb.append(head);
      rows.forEach((r, i) => {
        const d = E("div", "rl-prow" + (r.name ? "" : " bad"));
        const n = E("span", "no", String(i + 1));
        const nm = E("span", "nm"); const pc = E("i", "pc");
        try { const [e, bg, src] = window.__rlPic(r.name || ""); pc.style.background = bg; if (src) { const im = new Image(); im.src = src; im.alt = ""; pc.append(im); } else pc.textContent = e; } catch (er) { pc.textContent = "🛍️"; }
        const tx = E("span", "tx"); tx.append(E("b", "", r.name || T("नाम नहीं मिला", "No name"))); if (r.size) tx.append(E("small", "", r.size)); nm.append(pc, tx);
        const us = E("select", "un"); UNITS.forEach((u) => us.append(E("option", "", u))); const key = i + "|" + r.name; us.value = UO[key] || r.unit || defU(); us.onchange = () => { UO[key] = us.value; show(); };
        const tot = Number(r.buy) || 0, pu = window.__rlPer ? window.__rlPer(tot, r.size, us.value) : 0;
        const b = pu || tot, s = Number(r.sell) || 0, pct = b && s ? (((s - b) / b) * 100).toFixed(1) : "";
        const mg = E("span", "mg" + (pct !== "" && pct < 0 ? " neg" : ""), pct === "" ? "—" : (pct > 0 ? "+" : "") + pct + "%");
        d.append(n, nm, us, (() => { const c = E("span", "pr", b ? String(b) : "—"); if (pu) { c.title = tot + " ÷ " + r.size; c.style.cssText = "background:#dcfce7;border-color:#86efac;line-height:1.1"; c.append(E("small", "", "", "display:block;font-size:.7em;color:#15803d")); c.lastChild.textContent = "₹" + tot + "÷" + parseFloat(r.size); } return c; })(), E("span", "pr", s ? String(s) : "—"), mg);
        tb.append(d);
      });
      prev.append(tb);
    };
    ta.oninput = show;
    const bx = E("div", "rl-pbtns");
    const cancel = E("button", "", T("रद्द", "Cancel"), "background:#8882;color:inherit");
    const pasteB = E("button", "", "📋 " + T("चिपकाएँ", "Paste"), "background:color-mix(in srgb,var(--acc) 15%,#fff);color:var(--acc2)");
    const ok = E("button", "", "✔ " + T("सभी सामान जोड़ें", "Add all items"), "background:linear-gradient(135deg,var(--acc),var(--acc2));color:#fff");
    cancel.onclick = () => ov.remove();
    pasteB.onclick = async () => { try { ta.value = (ta.value ? ta.value + "\n" : "") + (await navigator.clipboard.readText()); show(); } catch (e) { ta.focus(); } };
    ok.onclick = () => {
      const all = parse(ta.value).filter((r) => r.name || r.raw);
      all.forEach((r, i) => { r.unit = UO[i + "|" + r.name] || r.unit || defU(); });
      const rows = all.filter((r) => r.name);
      if (!rows.length) { ta.focus(); return; }
      const next = [...document.querySelectorAll(".vl-side")][1];
      rows.forEach((r) => {
        let cur = document.querySelector(".vl-cur");
        if (cur && cur._get && cur._get().name) { next.click(); cur = document.querySelector(".vl-cur"); }
        if (!cur) { next.click(); cur = document.querySelector(".vl-cur"); }
        if (!cur || !cur._f) return;
        const set = (el, v) => { if (!el || v === "" || v == null) return; el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); el.dispatchEvent(new Event("blur")); };
        set(cur._f.name, r.name); set(cur._f.buy, r.buy); set(cur._f.sell, r.sell); set(cur._f.size, r.size); if (cur._f.unit && UNITS.includes(r.unit)) { cur._f.unit.value = r.unit; cur._f.unit.dispatchEvent(new Event("change", { bubbles: true })); }
      });
      next.click();
      ov.remove();
    };
    bx.append(cancel, pasteB, ok);
    c.append(h, steps, ta, prev, bx); ov.append(c); document.body.append(ov);
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
  };
  window.__rlPaste = open;
  const add = () => {
    const hero = document.querySelector(".rl-hero"); if (!hero || hero.querySelector(".rl-paste")) return;
    const b = E("button", "rl-paste"); b.innerHTML = '<span class="pi"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 10h6M9 14h6M9 18h4"/></svg></span>'; b.append(T("कॉपी की हुई लिस्ट चिपकाएँ", "Paste copied list"));
    b.onclick = open;
    const tk = hero.querySelector(".rl-tk"); (tk || hero.lastChild).before(b);
  };
  const vp = () => document.querySelectorAll(".vl-row").forEach((r) => {
    const nm = r._f && r._f.name ? r._f.name.value.trim() : ""; let p = r.querySelector(":scope>.rl-vrow-pic");
    if (!nm) { if (p) p.remove(); return; }
    if (p && p.dataset.n === nm) return;
    if (!p) { p = E("i", "rl-vrow-pic"); r.append(p); }
    p.dataset.n = nm; p.textContent = "";
    try { const [e, bg, src] = window.__rlPic(nm); p.style.background = bg; if (src) { const im = new Image(); im.src = src; im.alt = ""; p.append(im); } else p.textContent = e; } catch (er) {}
  });
  add(); setInterval(() => { add(); vp(); }, 700);
})();

/* ===== सुधार 57: बोलकर लिस्ट में 4 डिब्बे — कॉपी/पेस्ट, Excel आयात, बारकोड, फ़ोटो से ===== */
(() => {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const st = document.createElement("style");
  st.textContent = `
.rl-hero .rl-paste{display:none!important}
.rl-vov>div[data-rlb]>*:not(img){position:relative;z-index:2}
.rl-vov>div[data-rlb]{gap:6px!important}
.rl-vov>div[data-rlb] .rl-bshop,.rl-vov>div[data-rlb] .rl-bshop *{color:#333!important}
.rl-vov>div[data-rlb] .rl-brand{flex:1;min-width:0;white-space:nowrap;overflow:hidden}
#modal{z-index:10003!important}
.rl-tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0 4px}
.rl-tile{display:flex;flex-direction:column;align-items:center;gap:5px;border:0;border-radius:16px;background:var(--card,#fff);box-shadow:0 3px 10px #0000001a;padding:10px 4px;font:inherit;font-size:.8em;font-weight:800;color:var(--tx)}
.rl-tile i{width:38px;height:38px;border-radius:12px;display:flex;align-items:center;justify-content:center}
.rl-tile svg{width:22px;height:22px}
.rl-steps.flash{animation:rlf 1s 2}
@keyframes rlf{50%{box-shadow:0 0 0 3px var(--acc)}}
`;
  document.head.append(st);
  const ic = (g1, g2, path) => `<i style="background:linear-gradient(135deg,${g1},${g2})"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${path}</svg></i>`;
  const P_CLIP = '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 10h6M9 14h6M9 18h4"/>';
  const P_XL = '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8l8 8M16 8l-8 8"/>';
  const P_BAR = '<path d="M4 6v12M7 6v12M10 6v12M14 6v12M17 6v12M20 6v12"/>';
  const P_CAM = '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>';

  const openWith = (txt, flash) => {
    window.__rlPaste();
    const ta = document.querySelector(".rl-pcard textarea");
    if (ta && txt) { ta.value = txt; ta.dispatchEvent(new Event("input")); }
    if (flash) { const s = document.querySelector(".rl-pcard .rl-steps"); if (s) s.classList.add("flash"); }
  };
  /* Excel / CSV फ़ाइल → लाइनें */
  const fromCsv = (text) => {
    const rows = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim()).map((l) => {
      const out = []; let cur = "", q = false; const sep = l.includes("\t") && !l.includes(",") ? "\t" : ",";
      for (const ch of l) { if (ch === '"') q = !q; else if (ch === sep && !q) { out.push(cur); cur = ""; } else cur += ch; }
      out.push(cur); return out.map((c) => c.trim());
    });
    if (!rows.length) return "";
    const h = rows[0].map((c) => c.toLowerCase());
    const fi = (re) => h.findIndex((c) => re.test(c));
    let iN = fi(/सामान|item|name|नाम/), iS = fi(/साइज़|साइज|size|मात्रा/), iU = fi(/इकाई|unit|यूनिट/), iB = fi(/ख़रीद|खरीद|buy/), iL = fi(/बेच|बिक्री|sell/);
    let data = rows;
    if (iN >= 0 && (iB >= 0 || iL >= 0)) data = rows.slice(1); else { iN = 0; iB = 1; iL = 2; iS = -1; iU = -1; }
    return data.map((r) => [r[iN], iS >= 0 ? r[iS] : "", iU >= 0 ? r[iU] : "", iB >= 0 ? r[iB] : "", iL >= 0 ? r[iL] : ""].filter(Boolean).join(" ")).filter((l) => l.trim()).join("\n");
  };
  const xlImport = () => {
    const f = E("input"); f.type = "file"; f.accept = ".csv,.txt,text/csv,text/plain";
    f.onchange = async () => {
      const file = f.files[0]; if (!file) return;
      if (/\.xlsx?$/i.test(file.name)) return alert(T("Excel में फ़ाइल को \"CSV\" में सेव करके चुनें (File → Save as → CSV)। ऐप का अपना Excel बटन वाली फ़ाइल सीधे चल जाएगी।", "Save the Excel file as CSV first, then pick it."));
      openWith(fromCsv(await file.text()));
    };
    f.click();
  };
  /* बारकोड: पहले से जुड़ा सामान मिला तो उसकी लाइन भर दो */
  const barcode = () => {
    const q = $("qScan"); if (!q) return alert(T("स्कैनर नहीं मिला", "Scanner not found"));
    window.scanTarget = (code) => {
      const hit = ITEMS.find((x) => x.code === code);
      if (!hit) return alert(T("यह बारकोड अभी किसी सामान से नहीं जुड़ा: ", "Barcode not linked yet: ") + code + T("\nसामान बनने के बाद उसके कार्ड से बारकोड जोड़ें।", ""));
      const next = [...document.querySelectorAll(".vl-side")][1];
      let cur = document.querySelector(".vl-cur");
      if (cur && cur._get && cur._get().name && next) { next.click(); cur = document.querySelector(".vl-cur"); }
      if (!cur || !cur._f) return;
      const set = (el, v) => { if (!el || !v) return; el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); };
      set(cur._f.name, hit.Item); set(cur._f.size, hit.size); if (UNITS.includes(hit.unit)) set(cur._f.unit, hit.unit);
      cur._f.buy && cur._f.buy.focus();
    };
    q.click();
  };
  const add = () => {
    const hero = document.querySelector(".rl-hero"); if (!hero || hero.nextElementSibling && hero.nextElementSibling.classList.contains("rl-tiles")) return;
    const g = E("div", "rl-tiles");
    [[ic("#8b5cf6", "#6d28d9", P_CLIP), T("कॉपी / पेस्ट", "Copy / Paste"), () => openWith("")],
     [ic("#22c55e", "#15803d", P_XL), T("Excel आयात", "Excel import"), xlImport],
     [ic("#3b82f6", "#1d4ed8", P_BAR), T("बारकोड", "Barcode"), barcode],
     [ic("#ec4899", "#be185d", P_CAM), T("फ़ोटो से", "From photo"), () => openWith("", true)]].forEach(([i, t, fn]) => {
      const b = E("button", "rl-tile"); b.innerHTML = i; b.append(t); b.onclick = fn; g.append(b);
    });
    hero.after(g);
  };
  const topbar = () => {
    const ov = document.querySelector(".rl-vov"); if (!ov) return;
    const top = ov.firstElementChild; if (!top || top.dataset.rlb) return;
    const close = top.querySelector(":scope>button"); if (!close) return;
    const cnt = top.querySelector(":scope>.mut");
    top.dataset.rlb = 1; const ttl = E("div", "rl-brand"); close.after(ttl);
    ttl.innerHTML = '<span style="display:inline-flex;align-items:center;gap:7px"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2" fill="#ffffff33"/><path d="M9 4V3h6v1"/><path d="M9 10h6M9 14h6M9 18h4"/></svg><b style="font-style:italic;font-size:18px">Rate List <span style="color:#fde047!important">Pro</span></b></span>';
    if (cnt) cnt.style.display = "none";
    [...top.children].forEach((c) => { if (c !== ttl && c.tagName === "DIV" && /बोलकर लिस्ट|Voice list/.test(c.textContent)) c.style.display = "none"; });
    const shop = E("div", "rl-bshop", "", "display:inline-flex;align-items:center;gap:6px;background:#fff;border-radius:999px;padding:5px 10px;font-weight:800;font-size:12px;max-width:30%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:none;box-shadow:0 2px 6px #0002");
    shop.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" style="flex:none"><path d="M3 9l1.5-5h15L21 9z" fill="#f97316"/><path d="M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z" fill="#ef4444"/><rect x="4" y="12" width="16" height="9" rx="1" fill="#3b82f6"/><rect x="10" y="15" width="4" height="6" fill="#fff"/></svg>'; shop.append(E("span", "", S.shop || T("मेरी दुकान", "My shop")), E("span", "", "⌄", "margin-left:2px"));
    const net = E("div", "rl-bnet", "", "display:flex;align-items:center;gap:5px;border:1.5px solid #fff;color:#fff;border-radius:999px;padding:4px 9px;font-weight:800;font-size:12px;flex:none");
    const upd = () => { const on = navigator.onLine; net.innerHTML = '<i style="width:8px;height:8px;border-radius:50%;background:' + (on ? "#22c55e" : "#ef4444") + ';display:inline-block"></i>' + (on ? "Online" : "Offline"); };
    upd(); addEventListener("online", upd); addEventListener("offline", upd);
    top.append(shop, net);
  };
  add(); setInterval(() => { add(); topbar(); }, 700);
})();

/* ===== सुधार 58: पूरी मात्रा का भाव → 1 किलो/लीटर का पड़ता भाव (मात्रा ख़ुद भरी हो तभी) ===== */
(() => {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const st = document.createElement("style");
  st.textContent = `.rl-per{display:block;margin:6px 2px 0;font-size:.82em;font-weight:800;color:#15803d;background:#dcfce7;border-radius:10px;padding:4px 8px}`;
  document.head.append(st);
  /* मात्रा "15", "15 किलो", "15kg", "15 लीटर" → 15 ; ग्राम/ml/पीस वाला पैकेट साइज़ → कुछ नहीं */
  const qty = (size, unit) => {
    const s = String(size || "").replace(/[०-९]/g, (d) => "०१२३४५६७८९".indexOf(d)).trim();
    const m = s.match(/^(\d+(?:\.\d+)?)\s*([^\d\s]*)\s*$/); if (!m) return 0;
    const n = Number(m[1]), w = m[2].toLowerCase();
    if (!(n > 1)) return 0;
    if (w) { if (/^(kg|kilo|किलो|ltr|l|litre|liter|लीटर)$/i.test(w)) return n; return 0; }
    return /किलो|लीटर/.test(unit || "") ? n : 0;
  };
  const per = (buy, size, unit) => { const n = qty(size, unit), b = Number(buy) || 0; return n && b ? Math.round((b / n) * 100) / 100 : 0; };
  const uName = (size, unit) => /ltr|litre|liter|लीटर|\bl\b/i.test(size) || /लीटर/.test(unit) ? T("लीटर", "litre") : T("किलो", "kg");
  /* बोलकर लिस्ट में यह हिसाब पहले से (सुधार 29) है; यहाँ अकेले फ़ॉर्म के लिए */
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("button"); if (!b || b.id !== "saveItem") return;
    if (!/नया|New/.test(($("addTitle") || {}).textContent || "")) return;
    const v = per($("fBuy").value, $("fSize").value, $("fUnit").value);
    if (v) { const u = uName($("fSize").value, $("fUnit").value); $("fBuy").value = v; $("fSize").value = ""; if (UNITS.includes(u)) $("fUnit").value = u; }
  }, true);
  /* अकेले सामान वाले फ़ॉर्म में भी दिखाओ */
  setInterval(() => {
    const fb = $("fBuy"); if (!fb) return; let h = $("rlPerF");
    const nw = /नया|New/.test(($("addTitle") || {}).textContent || "");
    const v = nw ? per(fb.value, $("fSize").value, $("fUnit").value) : 0;
    if (!v) { if (h) h.remove(); return; }
    if (!h) { h = E("div", "rl-per"); h.id = "rlPerF"; fb.after(h); }
    h.textContent = "⚖️ " + T("पड़ता भाव: ₹", "Cost: ₹") + v + " / " + uName($("fSize").value, $("fUnit").value);
  }, 600);
  window.__rlPer = per;
})();

/* ===== सुधार 59: बोलकर लिस्ट की लाइन में यूनिट सबसे पहले (नमूने जैसा) ===== */
(() => {
  const st = document.createElement("style");
  st.textContent = `.vl-row .vl-g{grid-template-columns:1.05fr .95fr 1.1fr 1fr!important}
.vl-row .vl-g>.vl-c:nth-child(4){order:-2}
.vl-row .vl-g>.vl-c:nth-child(3){order:-1}`;
  document.head.append(st);
})();

/* ===== सुधार 60: बोलकर लिस्ट की हर लाइन में लाभ % (नमूने जैसा हरा) ===== */
(() => {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const st = document.createElement("style");
  st.textContent = `.rl-vmg{display:flex;justify-content:flex-end;margin-top:6px}
.rl-vmg span{border-radius:999px;padding:3px 10px;font-weight:900;font-size:.82em;background:#dcfce7;color:#15803d}
.rl-vmg span.neg{background:#fee2e2;color:#b91c1c}`;
  document.head.append(st);
  const run = () => document.querySelectorAll(".vl-row").forEach((r) => {
    if (!r._f) return; const f = r._f;
    const tot = Number(f.buy.value) || 0, s = Number(f.sell.value) || 0;
    const pu = (window.__rlPer && window.__rlPer(tot, f.size.value, f.unit.value)) || tot;
    let m = r.querySelector(":scope>.rl-vmg");
    if (!pu || !s) { if (m) m.remove(); return; }
    const pct = ((s - pu) / pu) * 100, txt = T("लाभ ", "Margin ") + (pct > 0 ? "+" : "") + pct.toFixed(1) + "% (₹" + Math.round((s - pu) * 100) / 100 + ")";
    if (!m) { m = E("div", "rl-vmg"); m.append(E("span")); r.append(m); }
    const sp = m.firstChild; if (sp.textContent !== txt) { sp.textContent = txt; sp.className = pct < 0 ? "neg" : ""; }
  });
  setInterval(run, 600);
})();

/* ===== सुधार 61: हल्की रंगीन शेड — पेज, बोलकर लिस्ट और नीचे की पट्टी (थीम के रंग से) ===== */
(() => {
  const st = document.createElement("style");
  st.textContent = `
body{background:linear-gradient(180deg,color-mix(in srgb,var(--acc) 5%,var(--bg)) 0,var(--bg) 35%,color-mix(in srgb,var(--acc) 10%,var(--bg)) 100%) fixed!important}
.rl-vov{background:linear-gradient(180deg,color-mix(in srgb,var(--acc) 6%,var(--bg)) 0,var(--bg) 40%,color-mix(in srgb,var(--acc) 13%,var(--bg)) 100%)!important}
.rl-vov::after{content:"";position:fixed;left:0;right:0;bottom:0;height:120px;pointer-events:none;background:linear-gradient(to top,color-mix(in srgb,var(--acc) 16%,transparent),transparent);z-index:0}
.rl-vov .vl-row,.rl-tile,#list .card{background:linear-gradient(180deg,var(--card) 60%,color-mix(in srgb,var(--acc) 4%,var(--card)))!important}
.rl-ptab .rl-prow:nth-child(even):not(.rl-phead){background:color-mix(in srgb,var(--acc) 5%,var(--card))}
.rl-pcard{background:linear-gradient(180deg,var(--card) 70%,color-mix(in srgb,var(--acc) 8%,var(--card)))!important}
nav{box-shadow:0 -6px 24px color-mix(in srgb,var(--acc) 20%,transparent)!important}
`;
  document.head.append(st);
})();

/* ===== सुधार 62: नया सामान पेज — ऊपर बोलकर लिस्ट जैसी पट्टी + नाम से अपने-आप सामान की तस्वीर ===== */
(() => {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const st = document.createElement("style");
  st.textContent = `
html.rl-addm header>h1,html.rl-addm header>.row,html.rl-addm header #net{display:none!important}
html.rl-addm header{min-height:84px;display:flex;align-items:center}
header .rl-hadd{display:none;align-items:center;gap:8px;width:100%;position:relative;z-index:2}
html.rl-addm header .rl-hadd{display:flex}
.rl-hadd .bk{width:42px;height:42px;border:0;border-radius:50%;background:#ffffff33;color:#fff;font-size:22px;font-weight:900;margin:0;padding:0;flex:none}
.rl-hadd .br{flex:1;min-width:0;display:flex;align-items:center;gap:7px;color:#fff;white-space:nowrap;overflow:hidden;text-shadow:0 2px 6px #0004}
.rl-hadd .br b{font-style:italic;font-size:19px}
.rl-hadd .sp{background:#fff;color:#333;border-radius:999px;padding:5px 10px;font-weight:800;font-size:12px;max-width:32%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:none;box-shadow:0 2px 6px #0002}
.rl-hadd .nt{display:flex;align-items:center;gap:5px;border:1.5px solid #fff;color:#fff;border-radius:999px;padding:4px 9px;font-weight:800;font-size:12px;flex:none}
html.rl-addm #backAdd,html.rl-addm .rl-hideadd{display:none!important}
html.rl-addm #pAdd>div:has(>.rl-hideadd){background:none!important;box-shadow:none!important;color:var(--acc2);font-weight:900}
#pAdd .rl-phbox .rl-autopic{margin-bottom:6px}
#pAdd .rl-phbox .rl-autopic{width:96px;height:96px;border-radius:50%;overflow:hidden;background:#fff;box-shadow:0 6px 16px color-mix(in srgb,var(--acc) 30%,transparent);display:flex;align-items:center;justify-content:center;font-size:46px}
#pAdd .rl-phbox .rl-autopic img{width:100%;height:100%;object-fit:cover}
`;
  document.head.append(st);
  const h = document.querySelector("header");
  let shopEl, netEl;
  if (h && !h.querySelector(".rl-hadd")) {
    const d = E("div", "rl-hadd");
    const bk = E("button", "bk", "←"); bk.onclick = () => { const l = document.querySelector('nav button[data-p="pList"]'); if (l) l.click(); window.scrollTo(0, 0); };
    const br = E("div", "br"); br.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2" fill="#ffffff33"/><path d="M9 4V3h6v1"/><path d="M9 10h6M9 14h6M9 18h4"/></svg><b>Rate List <span style="color:#fde047">Pro</span></b>';
    shopEl = E("div", "sp"); netEl = E("div", "nt");
    d.append(bk, br, shopEl, netEl); h.append(d);
  }
  const net = () => { if (!netEl) return; const on = navigator.onLine; const k = on ? "1" : "0"; if (netEl.dataset.k === k) return; netEl.dataset.k = k; netEl.innerHTML = '<i style="width:8px;height:8px;border-radius:50%;background:' + (on ? "#22c55e" : "#ef4444") + ';display:inline-block"></i>' + (on ? "Online" : "Offline"); };
  const vis = (el) => el && el.offsetParent !== null;
  const tick = () => {
    const A = $("pAdd"), vo = document.querySelector(".rl-vov"), on = vis(A) && !(vo && vo.style.display !== "none" && vo.getClientRects().length);
    document.documentElement.classList.toggle("rl-addm", !!on);
    if (!on) return;
    if (shopEl) { const t = (S.shop || T("मेरी दुकान", "My shop")); if (shopEl.dataset.t !== t) { shopEl.dataset.t = t; shopEl.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" style="flex:none"><path d="M3 9l1.5-5h15L21 9z" fill="#f97316"/><path d="M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z" fill="#ef4444"/><rect x="4" y="12" width="16" height="9" rx="1" fill="#3b82f6"/><rect x="10" y="15" width="4" height="6" fill="#fff"/></svg>'; shopEl.append(E("span", "", t), E("span", "", "⌄")); } }
    net();
    const bb = A.querySelector(":scope>div>button:first-child"); if (bb && bb.textContent.trim() === "←" && /नया सामान|New item|बदलें|Edit/i.test(bb.parentElement.textContent) && !bb.dataset.rlh) { bb.dataset.rlh = 1; bb.classList.add("rl-hideadd"); }
    /* नाम से तस्वीर — अपनी फ़ोटो न हो तब */
    const box = A.querySelector(".rl-phbox"); if (!box) return;
    const icon = box.children[0], big = box.querySelector("img");
    const has = big && big.style.display === "block";
    const nm = ($("fName") && $("fName").value.trim()) || "";
    let ap = box.querySelector(".rl-autopic");
    if (has || !nm || !window.__rlPic) { if (ap) { ap.remove(); icon.style.visibility = ""; } return; }
    if (!ap) { ap = E("div", "rl-autopic"); box.append(ap); }
    if (ap.dataset.n === nm) return;
    ap.dataset.n = nm; ap.textContent = ""; icon.style.visibility = "hidden";
    const [e, bg, src] = window.__rlPic(nm);
    if (src) { const im = new Image(); im.src = src; im.alt = ""; im.className = "fg";
      const lf = (css, r) => { const s = E("span", "lf"); s.innerHTML = '<svg viewBox="0 0 60 40"><path d="M2 38C10 10 40 2 58 4 52 22 30 40 2 38z" fill="#3f8f3a"/><path d="M2 38C20 26 38 14 56 5" stroke="#2c6b28" stroke-width="1.6" fill="none"/></svg>'; s.style.cssText = css + ";transform:rotate(" + r + "deg)"; s.firstChild.style.cssText = "width:100%;height:100%"; return s; };
      ap.append(lf("left:6px;bottom:4px;width:70px;height:46px", -8), lf("left:44px;bottom:-6px;width:52px;height:34px", 22), lf("left:8px;top:6px;width:44px;height:30px", 160), im); ap.className = "rl-autopic full"; } else { ap.textContent = e; ap.style.background = bg; ap.className = "rl-autopic em"; }
  };
  tick(); setInterval(tick, 500);
})();

/* ===== सुधार 63: नया सामान पेज — हर खाने के आगे निशान, फ़ोटो डिब्बे में कोने + कैमरा/गैलरी/स्कैन, बोलकर लिस्ट पर लहरें, सिमटा रूप ===== */
(() => {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const st = document.createElement("style");
  st.textContent = `
#pAdd label.rl-lic{display:flex;align-items:center;gap:7px}
#pAdd label.rl-lic svg{width:20px;height:20px;flex:none;color:var(--acc)}
#pAdd input,#pAdd select{padding-top:9px!important;padding-bottom:9px!important;min-height:0!important}
#pAdd label{margin-top:8px!important;margin-bottom:4px!important}
#pAdd .rl-phbox{height:165px!important}
#pAdd .rl-phbox .rl-cn{position:absolute;width:26px;height:26px;border:3px solid color-mix(in srgb,var(--acc) 70%,#fff);pointer-events:none}
#pAdd .rl-phbox .c1{left:22%;top:16px;border-right:0;border-bottom:0;border-radius:8px 0 0 0}
#pAdd .rl-phbox .c2{right:34%;top:16px;border-left:0;border-bottom:0;border-radius:0 8px 0 0}
#pAdd .rl-phbox .c3{left:22%;bottom:40px;border-right:0;border-top:0;border-radius:0 0 0 8px}
#pAdd .rl-phbox .c4{right:34%;bottom:40px;border-left:0;border-top:0;border-radius:0 0 8px 0}
#pAdd .rl-phbox .rl-side{position:absolute;right:10px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:7px;z-index:3}
#pAdd .rl-phbox .rl-side button{display:flex;align-items:center;gap:6px;border:0;border-radius:11px;background:#fff;color:#333;font:inherit;font-size:.78em;font-weight:800;padding:6px 10px 6px 6px;margin:0;box-shadow:0 2px 8px #0002;width:auto}
#pAdd .rl-phbox .rl-side button:nth-child(1){background:linear-gradient(180deg,#fff,#fee2e2)!important;border:1.5px solid #fecaca!important}
#pAdd .rl-phbox .rl-side button:nth-child(2){background:linear-gradient(180deg,#fff,#dcfce7)!important;border:1.5px solid #bbf7d0!important}
#pAdd .rl-phbox .rl-side button:nth-child(3){background:linear-gradient(180deg,#fff,#ede9fe)!important;border:1.5px solid #ddd6fe!important}
#pAdd .rl-phbox .rl-side i{width:24px;height:24px;border-radius:7px;display:flex;align-items:center;justify-content:center}
#pAdd .rl-phbox .rl-side svg{width:15px;height:15px}
#pAdd .rl-phbox>div:first-child,#pAdd .rl-phbox .rl-autopic.em{margin-right:96px}
#pAdd .rl-phbox .rl-autopic.em{position:absolute;left:calc(50% - 96px);top:22px}
#pAdd .rl-phbox .rl-autopic.full{position:absolute;inset:0;width:auto;height:auto;border-radius:0;margin:0;box-shadow:none;z-index:0}
#pAdd .rl-phbox .rl-autopic.full{background:radial-gradient(ellipse at 38% 45%,#f3dcb8 0,#dcb27e 45%,#9a6a3c 100%)}
#pAdd .rl-phbox .rl-autopic.full::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(176deg,#0000 0 9px,#7a4b2210 9px 11px,#0000 11px 23px,#5c361414 23px 24px);pointer-events:none}
#pAdd .rl-phbox .rl-autopic.full img.bg{display:none}
#pAdd .rl-phbox .rl-autopic.full .lf{position:absolute;pointer-events:none}
#pAdd .rl-phbox .rl-autopic.full img.fg{position:absolute;left:calc(50% - 48px);top:50%;transform:translate(-50%,-52%);height:86%;width:auto;object-fit:contain;mix-blend-mode:multiply;filter:contrast(1.08) saturate(1.15)}
#pAdd .rl-phbox .rl-autopic.full::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 40% 50%,transparent 55%,#0000002e 100%)}
#pAdd .rl-phbox .rl-cn,#pAdd .rl-phbox>div:nth-child(2){z-index:2}
#pAdd .rl-phbox>div:nth-child(2){position:absolute;left:50%;bottom:8px;transform:translateX(calc(-50% - 48px));background:#fff;border-radius:999px;padding:4px 12px;font-size:.78em;white-space:nowrap;box-shadow:0 2px 6px #0002;margin:0!important}
#pAdd textarea{min-height:44px!important;height:44px;padding:10px 12px!important;border-radius:12px!important;resize:none}
#pAdd textarea:focus{height:80px}

/* दो लाइन वाली पट्टी: ऊपर नाम + Online, नीचे दुकान */
header .rl-hadd{display:none;grid-template-columns:auto 1fr auto;grid-template-areas:"bk br nt" ". sp .";column-gap:8px;row-gap:6px;align-items:center}
html.rl-addm header .rl-hadd{display:grid!important}
.rl-hadd .bk{grid-area:bk}.rl-hadd .br{grid-area:br}.rl-hadd .nt{grid-area:nt;align-self:start}
.rl-hadd .sp{grid-area:sp;justify-self:start;max-width:80%!important;display:inline-flex!important;align-items:center;gap:6px;font-size:13px!important}
.rl-hadd .nt,.rl-vov>div[data-rlb] .rl-bnet{background:#16a34a!important;border:2px solid #fff!important;box-shadow:0 2px 8px #0003}
.rl-vov>div[data-rlb]{display:grid!important;grid-template-columns:auto 1fr auto;grid-template-areas:"bk br nt" ". sp .";column-gap:8px!important;row-gap:6px}
.rl-vov>div[data-rlb]>button{grid-area:bk}
.rl-vov>div[data-rlb] .rl-brand{grid-area:br}
.rl-vov>div[data-rlb] .rl-bnet{grid-area:nt;align-self:start}
.rl-vov>div[data-rlb] .rl-bshop{grid-area:sp;justify-self:start;max-width:80%!important;font-size:13px!important}
.rl-hadd .br b,.rl-vov>div[data-rlb] .rl-brand b{position:relative;padding-bottom:5px}
.rl-hadd .br b::after,.rl-vov>div[data-rlb] .rl-brand b::after{content:"";position:absolute;left:2px;right:6%;bottom:-1px;height:5px;border-radius:0 50% 50% 0/0 100% 100% 0;background:linear-gradient(90deg,#fde047 0,#fbbf24 45%,#ffffff00 100%);transform:skewX(-20deg);box-shadow:0 2px 4px #0002}
.rl-hadd .br b::before,.rl-vov>div[data-rlb] .rl-brand b::before{content:"";position:absolute;left:14%;right:22%;bottom:-6px;height:2px;border-radius:2px;background:linear-gradient(90deg,#fff0,#fffb,#fff0)}
.rl-hadd .br,.rl-vov>div[data-rlb] .rl-brand{overflow:visible!important}
html.rl-addm #pAdd>div:has(>.rl-hideadd){position:relative;padding-bottom:10px!important}
html.rl-addm #pAdd>div:has(>.rl-hideadd)::after{content:"";position:absolute;left:4px;bottom:2px;width:150px;height:4px;border-radius:4px;background:linear-gradient(90deg,var(--acc),color-mix(in srgb,var(--acc) 15%,transparent))}
html.rl-addm header .rl-spice,.rl-vov>div[data-rlb]>img.rl-spice{top:auto!important;bottom:0!important;height:78%!important;width:auto!important;max-width:58%!important;object-fit:contain!important;object-position:right bottom!important;-webkit-mask-image:linear-gradient(to right,transparent 0,#000 30%),linear-gradient(to bottom,transparent 0,#000 25%)!important;-webkit-mask-composite:source-in;mask-image:linear-gradient(to right,transparent 0,#000 30%),linear-gradient(to bottom,transparent 0,#000 25%)!important;mask-composite:intersect}
.rl-hadd .sp,.rl-vov>div[data-rlb] .rl-bshop,header #shopSel{background:linear-gradient(180deg,color-mix(in srgb,var(--acc) 14%,#fff),color-mix(in srgb,var(--acc) 26%,#fff))!important;border:1.5px solid #fff!important;color:var(--acc2)!important}
.rl-vov>div[data-rlb] .rl-bshop span{color:var(--acc2)!important}
.rl-hadd .br b{font-size:25px!important}
.rl-hadd .br svg{display:none!important}
.rl-vov>div[data-rlb] .rl-brand b{font-size:23px!important}
.rl-vov>div[data-rlb] .rl-brand svg{display:none!important}
.rl-vwave{display:flex;align-items:center;gap:3px;margin-left:auto;margin-right:6px}
.rl-vwave i{width:3px;border-radius:3px;background:#fff;opacity:.85;animation:rlvw 1.2s ease-in-out infinite}
@keyframes rlvw{50%{transform:scaleY(.5)}}
`;
  document.head.append(st);
  const I = (p) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + p + "</svg>";
  const ICONS = [
    [/सामान का नाम|Item name/i, I('<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>')],
    [/होलसेलर|Wholesaler/i, I('<circle cx="9" cy="8" r="3.5"/><path d="M2 21v-1a6 6 0 0 1 12 0v1"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.5a5 5 0 0 1 6 5V21"/>')],
    [/साइज़|वज़न|Size|Weight/i, I('<path d="M6 7h12l2 13H4z"/><path d="M9 7a3 3 0 0 1 6 0"/><path d="M12 12v3"/>')],
    [/यूनिट|इकाई|Unit/i, I('<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>')],
    [/ख़रीद|खरीद|Buy/i, I('<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12h11l2-8H6.3"/>')],
    [/बेच|Sell/i, I('<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><path d="M8 10h5M8 13h3"/>')],
    [/विवरण|Description/i, I('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>')],
    [/कैटेगरी|Category/i, I('<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>')],
  ];
  const sideBtn = (g1, g2, p, t, fn) => { const b = E("button"); b.type = "button"; b.innerHTML = '<i style="background:linear-gradient(135deg,' + g1 + "," + g2 + ')">' + '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + p + "</svg></i>"; b.append(t); b.onclick = (e) => { e.stopPropagation(); fn(); }; return b; };
  const hidBtn = (re) => [...document.querySelectorAll("#pAdd button")].find((b) => re.test(b.textContent) && !b.closest(".rl-side"));
  const tick = () => {
    const A = $("pAdd"); if (!A || A.offsetParent === null) return;
    A.querySelectorAll("label:not(.rl-lic)").forEach((l) => { const m = ICONS.find(([r]) => r.test(l.textContent)); if (!m) return; l.classList.add("rl-lic"); l.insertAdjacentHTML("afterbegin", m[1]); });
    const box = A.querySelector(".rl-phbox");
    if (box && !box.querySelector(".rl-side")) {
      ["c1", "c2", "c3", "c4"].forEach((c) => box.append(E("span", "rl-cn " + c)));
      const sd = E("div", "rl-side");
      sd.append(
        sideBtn("#f87171", "#dc2626", '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', T("कैमरा", "Camera"), () => { const b = hidBtn(/^📷\s*(कैमरा|Camera)$/); if (b) b.click(); else box.click(); }),
        sideBtn("#4ade80", "#16a34a", '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/>', T("गैलरी", "Gallery"), () => { const b = hidBtn(/^🖼️\s*(गैलरी|Gallery)$/); if (b) b.click(); else box.click(); }),
        sideBtn("#a78bfa", "#7c3aed", '<path d="M4 6v12M7 6v12M10 6v12M14 6v12M17 6v12M20 6v12"/>', T("स्कैन", "Scan"), () => {
          const q = $("qScan"); if (!q) return;
          window.scanTarget = (code) => {
            const hit = ITEMS.find((x) => x.code === code);
            if (!hit) return alert(T("यह बारकोड अभी किसी सामान से नहीं जुड़ा: ", "Barcode not linked yet: ") + code + T("\nसामान सेव करने के बाद उसके कार्ड से बारकोड जोड़ें।", ""));
            const set = (id, v) => { const el = $(id); if (el && v != null && v !== "") { el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); } };
            set("fName", hit.Item); set("fVen", hit.vendor); set("fSize", hit.size); if (UNITS.includes(hit.unit)) $("fUnit").value = hit.unit;
            const fb = $("fBuy"); if (fb) fb.focus();
          };
          q.click();
        }));
      box.append(sd);
    }
    /* बोलकर लिस्ट वाले कार्ड पर लहरें */
    const vc = [...A.querySelectorAll("button,div")].find((d) => /बोलकर लिस्ट|Voice list/i.test(d.textContent) && /एक बार में|whole list/i.test(d.textContent) && d.children.length >= 2 && !d.closest(".rl-vov") && d.offsetHeight < 140);
    if (vc && !vc.querySelector(".rl-vwave")) {
      const w = E("span", "rl-vwave"); [10, 18, 26, 16, 22, 12, 8].forEach((hh, k) => { const i = E("i"); i.style.height = hh + "px"; i.style.animationDelay = k * 0.12 + "s"; w.append(i); });
      const last = vc.lastElementChild; if (last) last.before(w); else vc.append(w);
    }
  };
  tick(); setInterval(tick, 700);
})();

/* ===== सुधार 64: नया सामान पेज में कैटेगरी चुनना (विवरण के बगल में), सेव पर अपने-आप कैटेगरी में ===== */
(() => {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const st = document.createElement("style");
  st.textContent = `#pAdd .rl-cdrow{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:start}
#pAdd .rl-cdrow>div{min-width:0}
#pAdd .rl-cdrow select,#pAdd .rl-cdrow textarea{width:100%;box-sizing:border-box}`;
  document.head.append(st);
  const NEW = "__new";
  let sel, lastSig = "", lastEdit = undefined, wantName = "";
  const build = () => {
    const A = $("pAdd"), d = $("fDesc"); if (!A || !d || $("fCat")) return;
    let dl = d.previousElementSibling; while (dl && dl.tagName !== "LABEL") dl = dl.previousElementSibling;
    const row = E("div", "rl-cdrow"), c1 = E("div"), c2 = E("div");
    const lab = E("label", "", T("कैटेगरी (मर्ज़ी से)", "Category (optional)"));
    sel = E("select"); sel.id = "fCat";
    c1.append(lab, sel);
    (dl || d).before(row);
    if (dl) c2.append(dl); c2.append(d);
    row.append(c1, c2);
    sel.onchange = async () => {
      if (sel.value !== NEW) return;
      const n = prompt(T("नई कैटेगरी का नाम (जैसे तेल)", "New category name"));
      sel.value = "";
      if (!n || !n.trim()) return;
      wantName = n.trim();
      try { await addDoc(collection(db, "cats"), { name: wantName, shop: S.shop, items: [] }); } catch (e) { alert("❌ " + e.message); }
    };
  };
  const fill = () => {
    if (!sel) return;
    const cs = myCats(), sig = cs.map((c) => c.id + ":" + c.name).join("|") + "|" + S.lang;
    if (sig !== lastSig) {
      const keep = sel.value; lastSig = sig; sel.innerHTML = "";
      sel.append(E("option", "", T("— कोई नहीं —", "— None —"))); sel.options[0].value = "";
      cs.forEach((c) => { const o = E("option", "", c.name); o.value = c.id; sel.append(o); });
      const o = E("option", "", "➕ " + T("नई कैटेगरी", "New category")); o.value = NEW; sel.append(o);
      sel.value = keep && keep !== NEW && cs.some((c) => c.id === keep) ? keep : "";
      if (wantName) { const c = cs.find((k) => k.name === wantName); if (c) { sel.value = c.id; wantName = ""; } }
    }
    if (editId !== lastEdit) { lastEdit = editId; const c = editId ? cs.find((k) => (k.items || []).includes(editId)) : null; sel.value = c ? c.id : ""; }
  };
  setInterval(() => { build(); fill(); }, 500);
  /* सेव पर: सामान को चुनी कैटेगरी में डालो */
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("#saveItem"); if (!b || !sel) return;
    const want = sel.value === NEW ? "" : sel.value, eid = editId, name = ($("fName").value || "").trim();
    if (!name) return;
    if (!want && !eid) return;
    const before = new Set(ITEMS.map((x) => x.id)), t0 = Date.now();
    const go = () => {
      const id = eid || (ITEMS.find((x) => !before.has(x.id) && (x.Item || "").trim() === name) || {}).id;
      if (!id) { if (Date.now() - t0 < 15000) setTimeout(go, 500); return; }
      myCats().forEach((c) => {
        const has = (c.items || []).includes(id), should = c.id === want;
        if (has === should) return;
        const items = should ? [...(c.items || []), id] : (c.items || []).filter((k) => k !== id);
        updateDoc(doc(db, "cats", c.id), { items }).catch(() => {});
      });
      sel.value = "";
    };
    setTimeout(go, 400);
  }, true);
})();

/* ===== सुधार 65: और रंग + मिले-जुले रंग + अपना रंग ख़ुद मिलाएँ ===== */
(() => {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const MORE = {
    pink: ["#db2777", "#9d174d"], sky: ["#0284c7", "#075985"], gold: ["#ca8a04", "#854d0e"], brown: ["#8d5524", "#5d3a1a"], teal: ["#0d9488", "#115e59"],
    sunset: ["#f97316", "#db2777"], ocean: ["#2563eb", "#7c3aed"], mango: ["#f59e0b", "#dc2626"], forest: ["#16a34a", "#0e7490"], royal: ["#7c3aed", "#db2777"],
  };
  Object.assign(THEMES, MORE);
  THEMES.custom = [S.c1 || "#f57c00", S.c2 || "#db2777"];
  applyS();
  const st = document.createElement("style");
  st.textContent = `.rl-throw{display:flex;flex-wrap:wrap;gap:10px;padding:6px 0}
.rl-throw button{width:38px;height:38px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 6px #0004;padding:0;margin:0;position:relative}
.rl-throw button.on::after{content:"✓";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:900;font-size:18px;text-shadow:0 1px 3px #0008}
.rl-colrow{display:flex;align-items:center;gap:10px;width:100%;border:0;border-radius:14px;background:color-mix(in srgb,var(--acc) 8%,var(--card));padding:10px 12px;margin:8px 0 2px;font:inherit;color:var(--tx);text-align:left}
.rl-colrow i{width:30px;height:30px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 6px #0003;flex:none}
.rl-colrow b{flex:1}.rl-colrow span{color:var(--acc2);font-weight:800;font-size:.9em}.rl-colrow em{font-style:normal;color:var(--acc);font-size:1.4em;font-weight:900}
.rl-mix{margin-top:8px;padding:10px;border-radius:14px;background:color-mix(in srgb,var(--acc) 7%,var(--card));display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.rl-mix input[type=color]{width:44px;height:38px;border:0;border-radius:10px;padding:0;background:none}
.rl-mix .pv{flex:1;min-width:90px;height:38px;border-radius:12px;box-shadow:inset 0 0 0 2px #fff8}`;
  document.head.append(st);
  const set = (k) => { S.theme = k; saveS(); applyS(); mark(); };
  let rows = [];
  const mark = () => rows.forEach((b) => b.classList.toggle("on", b.dataset.k === S.theme));
  const build = () => {
    if (document.querySelector(".rl-throw")) return;
    const lab = [...document.querySelectorAll(".mut")].find((x) => /^\s*(रंग चुनें|Choose colou?r|Colou?r)\s*$/.test(x.textContent));
    const old = lab && lab.nextElementSibling; if (!old) return;
    old.style.display = "none";
    const mk = (title, keys) => {
      const r = E("div", "rl-throw");
      keys.forEach((k) => { const c = THEMES[k]; const b = E("button"); b.dataset.k = k; b.title = k; b.style.background = c[0] === c[1] ? c[0] : "linear-gradient(135deg," + c[0] + " 0," + c[0] + " 45%," + c[1] + " 100%)"; b.onclick = () => set(k); rows.push(b); r.append(b); });
      return [E("div", "mut", title, "margin-top:6px;font-size:.85em"), r];
    };
    const single = ["orange", "green", "blue", "purple", "red", "pink", "sky", "gold", "brown", "teal"];
    const mixed = ["sunset", "ocean", "mango", "forest", "royal"];
    const box = E("div");
    box.append(E("h3", "", "🎨 " + T("ऐप का रंग चुनें", "Choose app colour"), "margin:0 0 4px"), ...mk(T("एक रंग", "Solid"), single), ...mk(T("मिले-जुले रंग", "Mixed"), mixed));
    /* अपना रंग */
    const mx = E("div", "rl-mix");
    const a1 = E("input"); a1.type = "color"; a1.value = THEMES.custom[0];
    const a2 = E("input"); a2.type = "color"; a2.value = THEMES.custom[1];
    const pv = E("div", "pv");
    const ap = E("button", "pill", "✔ " + T("लगाएँ", "Apply"));
    const upd = () => { pv.style.background = "linear-gradient(135deg," + a1.value + "," + a2.value + ")"; };
    a1.oninput = a2.oninput = upd; upd();
    ap.onclick = () => { S.c1 = a1.value; S.c2 = a2.value; THEMES.custom = [a1.value, a2.value]; set("custom"); };
    mx.append(E("b", "", "🎨 " + T("अपना रंग मिलाएँ", "Mix your own"), "width:100%"), a1, a2, pv, ap);
    box.append(mx);
    const done = E("button", "", "✔ " + T("हो गया", "Done"), "width:100%;margin-top:12px;border:0;border-radius:14px;padding:12px;font:inherit;font-weight:800;color:#fff;background:linear-gradient(135deg,var(--acc),var(--acc2))");
    box.append(done);
    /* छोटी पट्टी: अभी का रंग → दबाओ तो सब विकल्प */
    const NAMES = { orange: "नारंगी", green: "हरा", blue: "नीला", purple: "बैंगनी", red: "लाल", pink: "गुलाबी", sky: "आसमानी", gold: "सुनहरा", brown: "भूरा", teal: "समुद्री हरा", sunset: "नारंगी-गुलाबी", ocean: "नीला-बैंगनी", mango: "आम (पीला-लाल)", forest: "हरा-नीला", royal: "बैंगनी-गुलाबी", custom: "अपना रंग" };
    const row = E("button", "rl-colrow");
    const sw = E("i"), nmEl = E("span");
    row.append(sw, E("b", "", T("ऐप का रंग", "App colour")), nmEl, E("em", "", "›"));
    const paint = () => { const c = THEMES[S.theme] || THEMES.orange; sw.style.background = "linear-gradient(135deg," + c[0] + "," + c[1] + ")"; nmEl.textContent = S.lang === "en" ? S.theme : (NAMES[S.theme] || S.theme); };
    paint();
    const ov = E("div", "rl-pov"); ov.style.display = "none";
    const card = E("div", "rl-pcard"); card.append(box); ov.append(card); document.body.append(ov);
    row.onclick = () => { ov.style.display = "flex"; mark(); };
    const close = () => { ov.style.display = "none"; paint(); };
    done.onclick = close; ov.onclick = (e) => { if (e.target === ov) close(); };
    lab.style.display = "none";
    old.after(row);
    mark();
  };
  build(); setInterval(build, 1000);
})();

/* ===== सुधार 66: पहला पेज (लॉगिन) — ऊपर का हिस्सा भरा-भरा: रंगीन ऊपर पट्टी, पत्ते, Pro, छोटी पंक्ति ===== */
(() => {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const st = document.createElement("style");
  st.textContent = `
#login .box{position:relative;overflow:hidden;padding-top:0!important}
#login .rl-ltop{position:relative;margin:0 -16px 6px;padding:22px 16px 12px;background:radial-gradient(ellipse at 50% 0,color-mix(in srgb,var(--acc) 32%,#fff) 0,color-mix(in srgb,var(--acc) 12%,#fff) 55%,transparent 80%);border-radius:0 0 50% 50%/0 0 26px 26px;text-align:center}
#login .rl-ltop .lf{position:absolute;width:86px;height:60px;pointer-events:none;opacity:.95}
#login .rl-ltop .lf.l{left:-10px;top:-6px;transform:rotate(-20deg)}
#login .rl-ltop .lf.r{right:-10px;top:-4px;transform:scaleX(-1) rotate(-20deg)}
#login .rl-ltop .dots{position:absolute;inset:0;background-image:radial-gradient(color-mix(in srgb,var(--acc) 35%,transparent) 1.2px,transparent 1.4px);background-size:16px 16px;-webkit-mask-image:linear-gradient(180deg,#000 0,transparent 70%);mask-image:linear-gradient(180deg,#000 0,transparent 70%);opacity:.5;pointer-events:none}
#login .rl-pro{display:inline-block;margin-left:6px;padding:2px 10px;border-radius:10px;background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#fff!important;-webkit-text-fill-color:#fff;font-size:.55em;font-style:italic;vertical-align:middle;box-shadow:0 3px 8px #f59e0b55}
#login .rl-tag{display:flex;justify-content:center;flex-wrap:wrap;gap:6px;margin:6px 0 2px}
#login .rl-tag span{font-size:.78em;font-weight:800;color:var(--acc2);background:color-mix(in srgb,var(--acc) 12%,#fff);border-radius:999px;padding:3px 10px}
`;
  document.head.append(st);
  const LEAF = '<svg viewBox="0 0 90 60"><path d="M4 56C14 18 52 4 86 6 76 32 44 58 4 56z" fill="#4caf50"/><path d="M4 56C26 40 54 22 84 8" stroke="#2e7d32" stroke-width="2" fill="none"/><path d="M30 46C38 30 46 26 54 24M18 50C24 40 30 36 36 34" stroke="#2e7d32" stroke-width="1.3" fill="none"/></svg>';
  const run = () => {
    const L = $("login"); if (!L) return; const bx = L.querySelector(".box"); if (!bx) return;
    const top = bx.firstElementChild; if (!top || top.querySelector(":scope>.dots")) return;
    top.classList.add("rl-ltop");
    const d = E("div", "dots"); top.prepend(d);
    const l = E("span", "lf l"); l.innerHTML = LEAF; const r = E("span", "lf r"); r.innerHTML = LEAF; top.append(l, r);
    const h = [...top.querySelectorAll("h1,h2,b,div")].find((x) => x.children.length === 0 && x.textContent.trim() === "Rate List");
    if (h && !h.querySelector(".rl-pro")) h.append(E("span", "rl-pro", "Pro"));
    const sub = [...top.querySelectorAll("*")].find((x) => x.children.length === 0 && /दुकान का भाव|Shop prices/.test(x.textContent));
    const tg = E("div", "rl-tag"); [T("भाव", "Prices"), T("ख़रीद-बेच", "Buy-Sell"), T("मुनाफ़ा", "Profit"), T("बोलकर एंट्री", "Voice entry")].forEach((s) => tg.append(E("span", "", s)));
    if (sub) sub.after(tg); else top.append(tg);
  };
  run(); setInterval(run, 800);
})();

/* ===== सुधार 67: डिस्प्ले में थीम — लाइट / डार्क / ऑटो ===== */
(() => {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const mq = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;
  const apply = () => { if (S.mode === "auto") { S.dark = !!(mq && mq.matches); applyS(); } };
  if (!S.mode) S.mode = S.dark ? "dark" : "light";
  apply(); if (mq && mq.addEventListener) mq.addEventListener("change", apply);
  const st = document.createElement("style");
  st.textContent = `.rl-mode{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:6px 0 4px}
.rl-mode button{display:flex;flex-direction:column;align-items:center;gap:3px;border:1.5px solid #8883;border-radius:14px;background:var(--card);color:var(--tx);padding:8px 4px;font:inherit;font-size:.85em;font-weight:800;margin:0}
.rl-mode button svg{width:22px;height:22px}
.rl-mode button.on{border-color:var(--acc);background:color-mix(in srgb,var(--acc) 12%,var(--card));color:var(--acc2);box-shadow:0 3px 10px color-mix(in srgb,var(--acc) 25%,transparent)}
.rl-mode button[data-m=dark].on{background:#1f2937;color:#fff;border-color:#1f2937}`;
  document.head.append(st);
  const SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5" fill="#fde047"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const MOON = '<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="#94a3b8"/></svg>';
  const AUTO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor"/></svg>';
  const build = () => {
    if (document.querySelector(".rl-mode")) return;
    const row = [...document.querySelectorAll("#pSet .row, #pSet div")].find((d) => d.children.length >= 2 && /डार्क मोड|Dark mode/i.test(d.firstElementChild ? d.firstElementChild.textContent : "") && d.querySelector("button"));
    if (!row) return;
    row.style.display = "none";
    const box = E("div");
    const g = E("div", "rl-mode");
    const btns = [["light", SUN, T("लाइट", "Light")], ["dark", MOON, T("डार्क", "Dark")], ["auto", AUTO, T("ऑटो", "Auto")]].map(([m, ic, tx]) => {
      const b = E("button"); b.dataset.m = m; b.innerHTML = ic; b.append(tx);
      b.onclick = () => { S.mode = m; if (m !== "auto") S.dark = m === "dark"; else S.dark = !!(mq && mq.matches); saveS(); applyS(); mk(); };
      g.append(b); return b;
    });
    const mk = () => btns.forEach((b) => b.classList.toggle("on", b.dataset.m === S.mode));
    box.append(E("div", "mut", T("थीम", "Theme"), "font-size:.85em;margin-top:6px"), g);
    row.after(box); mk();
  };
  build(); setInterval(build, 1000);
})();

/* ===== सुधार 68: पहला पेज — ट्रॉली में भरा सामान + स्टाइल वाला घेरा, पत्तों की टहनी ===== */
(() => {
  const st = document.createElement("style");
  st.textContent = `
.lgIco{width:170px!important;height:150px!important;border:0!important;background:none!important;box-shadow:none!important;border-radius:0!important}
.lgIco svg{width:170px!important;height:150px!important}
#login .rl-ltop .lf{width:120px!important;height:96px!important;opacity:1!important}
#login .rl-ltop .lf.l{left:-14px!important;top:-8px!important;transform:rotate(0)!important}
#login .rl-ltop .lf.r{right:-14px!important;top:-8px!important;transform:scaleX(-1)!important}
`;
  document.head.append(st);
  const CART = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 170 150">
<defs><linearGradient id="sw1" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#16a34a"/><stop offset="1" stop-color="#4ade80"/></linearGradient>
<linearGradient id="sw2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--acc)"/><stop offset="1" stop-color="var(--acc2)"/></linearGradient>
<linearGradient id="bk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fb923c"/><stop offset="1" stop-color="#ea580c"/></linearGradient></defs>
<path d="M30 118 A62 62 0 0 1 120 22" fill="none" stroke="url(#sw1)" stroke-width="9" stroke-linecap="round"/>
<path d="M138 40 A62 62 0 0 1 112 128" fill="none" stroke="url(#sw2)" stroke-width="7" stroke-linecap="round"/>
<circle cx="146" cy="28" r="5" fill="var(--acc)"/>
<path d="M70 60c-6-14 2-24 10-26-2 10 2 18-2 26z" fill="#22c55e"/><path d="M76 60c2-12 12-18 20-16-6 6-8 12-12 16z" fill="#16a34a"/>
<rect x="96" y="30" width="15" height="34" rx="5" fill="#38bdf8"/><rect x="99" y="24" width="9" height="8" rx="2" fill="#0369a1"/><rect x="98" y="40" width="11" height="10" rx="2" fill="#fff" opacity=".8"/>
<circle cx="62" cy="62" r="10" fill="#ef4444"/><path d="M62 52c1-4 4-5 6-5" stroke="#15803d" stroke-width="2" fill="none"/>
<ellipse cx="86" cy="60" rx="7" ry="13" fill="#facc15" transform="rotate(20 86 60)"/><path d="M84 46c4-2 8 0 9 3" stroke="#65a30d" stroke-width="2.5" fill="none"/>
<path d="M114 64l12-22 4 3-11 21z" fill="#f97316"/><path d="M126 42l4-6M128 44l6-3" stroke="#16a34a" stroke-width="2.4" stroke-linecap="round"/>
<path d="M20 50h14l6 10" fill="none" stroke="#7c2d12" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M38 60h104l-12 44H50z" fill="url(#bk)" stroke="#9a3412" stroke-width="3" stroke-linejoin="round"/>
<path d="M58 60l4 44M78 60l2 44M100 60l-1 44M120 60l-4 44M43 75h96M47 90h88" stroke="#fed7aa" stroke-width="2.4" opacity=".9"/>
<path d="M50 104l-4 12h86" fill="none" stroke="#7c2d12" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="58" cy="126" r="8" fill="#1f2937"/><circle cx="58" cy="126" r="3" fill="#9ca3af"/><circle cx="120" cy="126" r="8" fill="#1f2937"/><circle cx="120" cy="126" r="3" fill="#9ca3af"/>
</svg>`;
  const BR = `<svg viewBox="0 0 120 96"><path d="M2 4C30 10 58 26 92 70" stroke="#3f7d2c" stroke-width="2.6" fill="none" stroke-linecap="round"/>
<path d="M18 9C14-2 28-6 36 4 30 12 24 14 18 9z" fill="#4caf50"/><path d="M34 18C36 4 52 4 56 14 48 22 40 22 34 18z" fill="#43a047"/>
<path d="M30 20C18 22 14 36 22 42 30 36 32 28 30 20z" fill="#66bb6a"/><path d="M52 32C58 20 74 22 74 34 64 40 58 38 52 32z" fill="#388e3c"/>
<path d="M48 36C38 42 38 56 46 60 52 52 52 44 48 36z" fill="#4caf50"/><path d="M70 50C80 42 92 48 90 60 80 62 74 58 70 50z" fill="#43a047"/>
<path d="M66 54C58 62 60 74 68 76 72 68 72 60 66 54z" fill="#81c784"/></svg>`;
  const run = () => {
    document.querySelectorAll(".lgIco").forEach((i) => { if (i.dataset.l2) return; i.dataset.l2 = 1; i.dataset.l = 1; i.innerHTML = CART; });
    document.querySelectorAll("#login .rl-ltop .lf").forEach((l) => { if (l.dataset.b) return; l.dataset.b = 1; l.innerHTML = BR; });
  };
  run(); setInterval(run, 700);
})();

/* ===== सुधार 69: पहला पेज — नमूने जैसा बड़ा तिरछा नाम, नारंगी Pro डिब्बा, एक लाइन की पंक्ति, बड़े हरे टिक ===== */
(() => {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const st = document.createElement("style");
  st.textContent = `
.lgBrand h2{font-size:3.1em!important;font-style:italic;letter-spacing:-1px;line-height:1.05!important;background:linear-gradient(180deg,var(--acc2),color-mix(in srgb,var(--acc2) 70%,#000))!important;-webkit-background-clip:text!important;background-clip:text!important;filter:drop-shadow(0 2px 0 #fff)}
#login .rl-pro{border-radius:8px!important;font-size:.62em!important;padding:2px 10px 4px!important;background:linear-gradient(135deg,#fb923c,#ea580c)!important;transform:skewX(-6deg);box-shadow:0 4px 10px #ea580c55!important}
#login .rl-tag{display:none!important}
#login .lgSub,#login .rl-ltop .lgSub{display:none!important}
#login .rl-line{font-style:italic;font-weight:900;font-size:1.08em;color:#374151;margin:6px 0 2px;letter-spacing:.2px}
#login .rl-line i{color:var(--acc);font-style:normal;margin:0 6px}
.lgCh{gap:12px!important;max-width:290px!important;margin-top:16px!important}
.lgCh span{display:flex!important;align-items:center;gap:10px;font-size:1.18em!important;font-weight:800!important;color:#1f2937}
.lgCh span::before{content:""!important;width:28px;height:28px;flex:none;border-radius:50%;background:#16a34a url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M6 12.5l4 4 8-9' fill='none' stroke='white' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/18px no-repeat;box-shadow:0 2px 6px #16a34a55}
.lgCh span svg{display:none}
#login .rl-ltop{background:radial-gradient(ellipse at 50% 0,color-mix(in srgb,#4ade80 22%,#fff) 0,color-mix(in srgb,var(--acc) 8%,#fff) 55%,transparent 80%)!important}
`;
  document.head.append(st);
  const run = () => {
    const top = document.querySelector("#login .rl-ltop"); if (!top || top.querySelector(".rl-line")) return;
    const ln = E("div", "rl-line"); ln.innerHTML = T("भाव लिस्ट", "Price List") + "<i>•</i>" + T("मुनाफ़ा", "Profit") + "<i>•</i>" + T("बोलकर एंट्री", "Voice Entry");
    const tg = top.querySelector(".rl-tag"); (tg || top.lastChild).before(ln);
    document.querySelectorAll(".lgCh span").forEach((s) => { s.childNodes.forEach((n) => { if (n.nodeType === 3) n.textContent = n.textContent.replace(/^[\s✅🔊🎤📴]+/u, ""); }); });
  };
  run(); setInterval(run, 800);
})();

/* ===== सुधार 70: "भाव याद रखो, मुनाफ़ा बढ़ाओ" डिज़ाइन में + आजकल वाला Google बटन ===== */
(() => {
  const st = document.createElement("style");
  st.textContent = `
.lgSl{position:relative;display:inline-block;font-size:1.75em!important;font-weight:900!important;line-height:1.25!important;color:#1f2937;margin:14px auto 4px!important;padding:0 18px}
.lgSl::before,.lgSl::after{content:"";position:absolute;top:8px;width:12px;height:12px;background:var(--acc);clip-path:polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%);opacity:.8}
.lgSl::before{left:-2px}.lgSl::after{right:-2px;top:auto;bottom:22px;background:#16a34a}
.lgSl b{display:inline-block;position:relative;font-size:1.12em;background:linear-gradient(90deg,var(--acc),var(--acc2));-webkit-background-clip:text;background-clip:text;color:transparent!important;padding-bottom:8px}
.lgSl b::after{content:"";position:absolute;left:4%;right:4%;bottom:0;height:8px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 12' preserveAspectRatio='none'%3E%3Cpath d='M2 9 Q100 -2 198 7' fill='none' stroke='%2316a34a' stroke-width='4' stroke-linecap='round'/%3E%3C/svg%3E") center/100% 100% no-repeat}
#login .rl-gbtn{display:flex!important;align-items:center;justify-content:center;gap:12px;background:#fff!important;color:#1f2937!important;border:1.5px solid #e5e7eb!important;box-shadow:0 6px 18px #0000001a,0 1px 0 #fff inset!important;border-radius:16px!important;font-weight:800!important;font-size:1.08em!important;padding:14px!important}
#login .rl-gbtn svg{width:24px;height:24px;flex:none}
#login .rl-gbtn:active{transform:scale(.98)}
`;
  document.head.append(st);
  const G = '<svg viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
  const run = () => {
    document.querySelectorAll("#login button").forEach((b) => {
      if (b.classList.contains("rl-gbtn") || !/Google/.test(b.textContent)) return;
      const tx = b.textContent.replace(/[🔐🔒🔑]/gu, "").trim();
      b.classList.add("rl-gbtn"); b.innerHTML = G; b.append(tx);
    });
  };
  run(); setInterval(run, 800);
})();

/* ===== सुधार 71: पहला पेज — भेजे नमूने जैसा: सिर्फ़ हरा घेरा, घने पत्ते, पट्टियों वाले टिक + निशान, ✓ हिंदी, Google बटन में शेड, इंस्टॉल पट्टी ===== */
(() => {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const st = document.createElement("style");
  st.textContent = `
.lgIco svg path[stroke="url(#sw2)"],.lgIco svg circle[cx="146"]{display:none}
.lgPt{display:block;background:linear-gradient(180deg,color-mix(in srgb,var(--acc) 10%,#fff),color-mix(in srgb,var(--acc) 16%,#fff));border:1px solid color-mix(in srgb,var(--acc) 22%,#fff);border-radius:14px;padding:9px 12px;margin:10px 0 4px!important;font-weight:700;color:#374151!important;text-align:center}
.lgCh{max-width:330px!important;width:100%}
.lgCh span{width:100%;box-sizing:border-box;background:linear-gradient(90deg,color-mix(in srgb,var(--acc) 9%,#fff),color-mix(in srgb,var(--acc) 4%,#fff))!important;border-radius:999px!important;padding:6px 14px 6px 6px!important}
.lgCh span .ri{margin-left:auto;display:flex;color:var(--acc)}
.lgCh span .ri svg{display:block!important;width:24px;height:24px}
#login .rl-gbtn{background:linear-gradient(180deg,#fff 0,#fff 55%,color-mix(in srgb,var(--acc) 9%,#fff) 100%)!important;box-shadow:0 8px 20px color-mix(in srgb,var(--acc) 22%,transparent),0 2px 4px #0000000f!important;border:1.5px solid color-mix(in srgb,var(--acc) 14%,#e5e7eb)!important}
#login .instBar{background:linear-gradient(180deg,color-mix(in srgb,var(--acc) 7%,#fff),color-mix(in srgb,var(--acc) 14%,#fff))!important;border:1.5px solid color-mix(in srgb,var(--acc) 30%,#fff)!important;border-radius:16px!important;padding:10px 12px!important;gap:10px!important}
#login .instBar .ph{display:flex;color:var(--acc);flex:none}
#login .instBar .ph svg{width:30px;height:30px}
#login .instBar .dv{width:1px;align-self:stretch;background:color-mix(in srgb,var(--acc) 30%,#fff);margin-left:auto}
#login .instBar button{border-radius:999px!important;display:flex!important;align-items:center;gap:6px;background:linear-gradient(135deg,var(--acc),var(--acc2))!important;box-shadow:0 4px 12px color-mix(in srgb,var(--acc) 40%,transparent)}
#login .instBar button svg{width:18px;height:18px}
`;
  document.head.append(st);
  const I = (p) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + p + "</svg>";
  const SPK = I('<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>');
  const LST = I('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>');
  const OFF = I('<path d="M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1"/><path d="M3 3l18 18"/>');
  const PH = I('<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/><path d="M10 9l2 2 3-3"/>');
  const DL = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>';
  const run = () => {
    const L = $("login"); if (!L) return;
    L.querySelectorAll(".lgCh span").forEach((s, k) => { if (s.querySelector(".ri")) return; const r = E("i", "ri"); r.innerHTML = [SPK, LST, OFF][k] || ""; s.append(r); });
    /* हिंदी / English: चुने वाले पर ✓ */
    L.querySelectorAll("button").forEach((b) => {
      const t = b.textContent.replace(/^✓\\s*/, "").trim();
      if (t !== "हिंदी" && t !== "English") return;
      const on = (t === "English") === (S.lang === "en");
      const want = (on ? "✓ " : "") + t; if (b.textContent !== want) b.textContent = want;
    });
    const bar = L.querySelector(".instBar");
    if (bar && !bar.querySelector(".ph")) {
      const sp = bar.querySelector("span"); if (sp) sp.textContent = sp.textContent.replace(/^[⚖️\\s]+/u, "");
      const ph = E("i", "ph"); ph.innerHTML = PH; bar.prepend(ph);
      const btn = bar.querySelector("button.btn"); if (btn) { btn.before(E("i", "dv")); const tx = btn.textContent.replace(/^[📲\\s]+/u, ""); btn.innerHTML = DL; btn.append(tx); }
    }
  };
  run(); setInterval(run, 700);
  /* पत्ते: घने गुच्छे */
  const BR = `<svg viewBox="0 0 150 120"><path d="M0 6C40 14 74 34 110 90" stroke="#3f7d2c" stroke-width="3" fill="none" stroke-linecap="round"/>
${[[14,10,-30,"#4caf50"],[30,22,40,"#43a047"],[40,6,-50,"#66bb6a"],[58,30,35,"#388e3c"],[64,14,-40,"#4caf50"],[80,46,30,"#2e7d32"],[86,30,-35,"#66bb6a"],[98,62,25,"#43a047"],[106,46,-30,"#4caf50"],[8,28,60,"#81c784"],[24,40,70,"#4caf50"],[50,52,65,"#43a047"]].map(([x,y,r,c])=>`<ellipse cx="${x}" cy="${y}" rx="15" ry="7" fill="${c}" transform="rotate(${r} ${x} ${y})"/><path d="M${x-12} ${y}L${x+12} ${y}" stroke="#2e7d3266" stroke-width="1" transform="rotate(${r} ${x} ${y})"/>`).join("")}</svg>`;
  const lf = () => document.querySelectorAll("#login .rl-ltop .lf").forEach((l) => { if (l.dataset.b2) return; l.dataset.b2 = 1; l.dataset.b = 1; l.innerHTML = BR; l.style.cssText = "width:150px!important;height:120px!important"; });
  lf(); setInterval(lf, 700);
})();

/* ===== सुधार 72: पहला पेज — राहुल जी की भेजी तस्वीर ही ऊपर (पत्ते, ट्रॉली, नाम, नारा) और नीचे (बाज़ार, तिरंगा, मसाले) ===== */
(() => {
  const TOP = "data:image/webp;base64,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", BOT = "data:image/webp;base64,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";
  const st = document.createElement("style");
  st.textContent = `
body.lgn #login{background:#fffaf3!important}
#login.rl-simg .box{background:transparent!important;box-shadow:none!important;border:0!important}
#login.rl-simg .rl-ltop>.lgBrand,#login.rl-simg .rl-ltop>.lgSl,#login.rl-simg .rl-ltop>.rl-line,#login.rl-simg .rl-ltop>.dots,#login.rl-simg .rl-ltop>.lf,#login.rl-simg .rl-ltop .rl-tag{display:none!important}
#login.rl-simg .rl-ltop{background:none!important;padding-top:0!important}
#login .rl-stop{display:none;width:calc(100% + 32px);margin:0 -16px 4px;-webkit-mask-image:linear-gradient(180deg,#000 92%,transparent);mask-image:linear-gradient(180deg,#000 92%,transparent)}
#login.rl-simg .rl-stop{display:block}
#login.rl-simg .lgBag{border-radius:0!important;box-shadow:none!important;width:calc(100% + 32px)!important;max-width:none!important;margin:14px -16px -16px!important;-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 22%);mask-image:linear-gradient(180deg,transparent 0,#000 22%)}
#login.rl-simg .lgPt{font-size:.86em!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:9px 10px!important}
#login.rl-simg .lgCh span{font-size:1.25em!important;color:#1f2937!important}
#login.rl-simg{padding:0!important;margin-top:0!important}
body.lgn:has(#login.rl-simg){padding-top:0!important}
#login.rl-simg .box{border-radius:0!important;margin:0!important;overflow:hidden}
#login.rl-simg .lgBag{border-radius:0!important}
`;
  document.head.append(st);
  const run = () => {
    const L = $("login"); if (!L) return; const bx = L.querySelector(".box"); if (!bx) return;
    const hi = true; /* English में भी वही नई फ़ोटो */
    L.classList.toggle("rl-simg", hi);
    const top = bx.querySelector(".rl-ltop"); if (top && !top.querySelector(".rl-stop")) { const i = new Image(); i.className = "rl-stop"; i.alt = "Rate List Pro"; i.src = TOP; top.prepend(i); }
    const bag = L.querySelector(".lgBag");
    if (bag) { if (hi && !bag.dataset.o) { bag.dataset.o = bag.src; bag.src = BOT; } else if (!hi && bag.dataset.o) { bag.src = bag.dataset.o; delete bag.dataset.o; } }
  };
  run(); setInterval(run, 600);
})();

/* ===== सुधार 73: पहला पेज = राहुल जी की पूरी तस्वीर हूबहू; बटन उसी तस्वीर के ऊपर (हिंदी, English, Google, इंस्टॉल) ===== */
(() => {
  const IMG = "data:image/webp;base64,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";
  const st = document.createElement("style");
  st.textContent = `
#login.rl-simg .box>*:not(.rl-full){display:none!important}
#login.rl-simg .box{padding:0!important}
body.lgn:has(#login.rl-simg){background:#fbf3e8!important}
#login .rl-full{display:none;position:relative;width:100%;line-height:0}
#login.rl-simg .rl-full{display:block}
#login .rl-full img{width:100%;display:block}
#login .rl-full button{position:absolute;background:transparent;border:0;margin:0;padding:0;cursor:pointer;border-radius:999px;-webkit-tap-highlight-color:transparent}
#login .rl-full button:active{background:#0000000f}
#login .rl-full .g{background:linear-gradient(180deg,transparent 45%,color-mix(in srgb,#f57c00 13%,transparent) 100%);box-shadow:0 10px 22px #f57c0030}
`;
  document.head.append(st);
  const R = (x1, y1, x2, y2) => "left:" + (x1 / 9.92) + "%;top:" + (y1 / 15.85) + "%;width:" + ((x2 - x1) / 9.92) + "%;height:" + ((y2 - y1) / 15.85) + "%";
  const find = (fn) => [...document.querySelectorAll("#login button")].find(fn);
  const run = () => {
    const L = $("login"); if (!L) return; const bx = L.querySelector(".box"); if (!bx || bx.querySelector(".rl-full")) return;
    const w = E("div", "rl-full"); const im = new Image(); im.src = IMG; im.alt = "Rate List Pro"; w.append(im);
    const hs = (css, cls, fn, lab) => { const b = E("button", cls); b.style.cssText = css; b.setAttribute("aria-label", lab); b.onclick = fn; w.append(b); };
    hs(R(110, 972, 484, 1044), "", () => { const b = find((x) => /हिंदी/.test(x.textContent) && !x.closest(".rl-full")); if (b) b.click(); }, "हिंदी");
    hs(R(512, 972, 884, 1044), "", () => { const b = find((x) => x.textContent.replace("✓", "").trim() === "English"); if (b) b.click(); }, "English");
    hs(R(92, 1066, 902, 1178), "g", () => { const b = find((x) => x.classList.contains("rl-gbtn") || /Google/.test(x.textContent)); if (b) b.click(); }, "Google से लॉगिन करें");
    hs(R(78, 1200, 916, 1312), "", () => { const b = L.querySelector(".instBar button.btn"); if (b) b.click(); }, "इंस्टॉल करें");
    bx.append(w);
  };
  run(); setInterval(run, 600);
})();

/* ===== सुधार 75: Pro में मुख्य पेज के ऊपर "Rate List" के आगे छोटा सुनहरा "Pro" ===== */
(() => {
  const st = document.createElement("style");
  st.textContent = `header h1 .rl-hpro{display:inline-block;margin-left:6px;padding:1px 8px 2px;border-radius:7px;font-size:.5em;font-style:italic;font-weight:900;vertical-align:middle;color:#fff;background:linear-gradient(135deg,#fbbf24,#f59e0b);box-shadow:0 2px 6px #0003;transform:skewX(-6deg);line-height:1.4}`;
  document.head.append(st);
  const run = () => { const h = document.querySelector("header > h1"); if (h && !h.querySelector(".rl-hpro")) h.append(E("span", "rl-hpro", "Pro")); };
  run(); setInterval(run, 800);
})();

} else {
(() => { const st = document.createElement("style"); st.textContent = "body.lgn:has(#login.rl-simg) #login{margin-top:0!important;padding:0!important}#login.rl-simg .box{margin:0!important;border-radius:0!important;box-shadow:none!important;background:transparent!important;border:0!important}"; document.head.append(st); const f = () => { const L = $("login"); if (L) L.classList.toggle("rl-simg", true); }; f(); setInterval(f, 600); })();
/* ===== सुधार 73: पहला पेज = राहुल जी की पूरी तस्वीर हूबहू; बटन उसी तस्वीर के ऊपर (हिंदी, English, Google, इंस्टॉल) ===== */
(() => {
  const IMG = "data:image/webp;base64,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";
  const st = document.createElement("style");
  st.textContent = `
#login.rl-simg .box>*:not(.rl-full){display:none!important}
#login.rl-simg .box{padding:0!important}
body.lgn:has(#login.rl-simg){background:#fbf3e8!important}
#login .rl-full{display:none;position:relative;width:100%;line-height:0}
#login.rl-simg .rl-full{display:block}
#login .rl-full img{width:100%;display:block}
#login .rl-full button{position:absolute;background:transparent;border:0;margin:0;padding:0;cursor:pointer;border-radius:999px;-webkit-tap-highlight-color:transparent}
#login .rl-full button:active{background:#0000000f}
#login .rl-full .g{background:linear-gradient(180deg,transparent 45%,color-mix(in srgb,#f57c00 13%,transparent) 100%);box-shadow:0 10px 22px #f57c0030}
`;
  document.head.append(st);
  const R = (x1, y1, x2, y2) => "left:" + (x1 / 9.92) + "%;top:" + (y1 / 15.85) + "%;width:" + ((x2 - x1) / 9.92) + "%;height:" + ((y2 - y1) / 15.85) + "%";
  const find = (fn) => [...document.querySelectorAll("#login button")].find(fn);
  const run = () => {
    const L = $("login"); if (!L) return; const bx = L.querySelector(".box"); if (!bx || bx.querySelector(".rl-full")) return;
    const w = E("div", "rl-full"); const im = new Image(); im.src = IMG; im.alt = "Rate List Pro"; w.append(im);
    const hs = (css, cls, fn, lab) => { const b = E("button", cls); b.style.cssText = css; b.setAttribute("aria-label", lab); b.onclick = fn; w.append(b); };
    hs(R(110, 972, 484, 1044), "", () => { const b = find((x) => /हिंदी/.test(x.textContent) && !x.closest(".rl-full")); if (b) b.click(); }, "हिंदी");
    hs(R(512, 972, 884, 1044), "", () => { const b = find((x) => x.textContent.replace("✓", "").trim() === "English"); if (b) b.click(); }, "English");
    hs(R(92, 1066, 902, 1178), "g", () => { const b = find((x) => x.classList.contains("rl-gbtn") || /Google/.test(x.textContent)); if (b) b.click(); }, "Google से लॉगिन करें");
    hs(R(78, 1200, 916, 1312), "", () => { const b = L.querySelector(".instBar button.btn"); if (b) b.click(); }, "इंस्टॉल करें");
    bx.append(w);
  };
  run(); setInterval(run, 600);
})();

}

/* ===== सुधार 77: PIN — "बदलें" और "हटाएँ" अलग-अलग साफ़ बटन ===== */
(() => {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const run = () => {
    const b = [...document.querySelectorAll("#pSet button")].find((x) => /PIN बदलें|PIN लगाएँ|Change.*PIN|Set PIN|Remove PIN|PIN/.test(x.textContent) && /बदलें|लगाएँ|Change|Set/.test(x.textContent) && !x.dataset.rlpin);
    if (!b) return;
    b.dataset.rlpin = 1;
    const del = E("button", "btn btn2", "", "color:#d32f2f;margin-top:8px");
    const paint = () => {
      b.textContent = S.pin ? "🔁 " + T("PIN बदलें", "Change PIN") : "🔒 " + T("PIN लगाएँ", "Set PIN");
      del.textContent = "🗑️ " + T("PIN हटाएँ", "Remove PIN");
      del.style.display = S.pin ? "" : "none";
    };
    del.onclick = () => {
      if (!S.pin) return;
      if (!confirm(T("PIN लॉक हटाएँ?\nफिर ऐप खोलते समय PIN नहीं पूछा जाएगा", "Remove PIN lock?"))) return;
      S.pin = ""; saveS(); paint(); alert(T("✔️ PIN हटा दिया", "✔️ PIN removed"));
    };
    b.after(del); paint();
    b.addEventListener("click", () => setTimeout(paint, 300));
    setInterval(paint, 1500);
  };
  run(); setInterval(run, 1200);
})();

/* ===== सुधार 78: ज़रूरी बातें (डिस्क्लेमर) — पहली बार एक बार दिखे, फिर सेटिंग में हमेशा; PIN हटाएँ पर अपना डिलीट निशान ===== */
(() => {
  const T = (h, e) => (S.lang === "en" ? e : h);
  const st = document.createElement("style");
  st.textContent = `
.rl-disc-ov{position:fixed;inset:0;z-index:99990;background:#0006;backdrop-filter:blur(2px);display:flex;align-items:flex-end;justify-content:center}
.rl-disc{width:100%;max-width:520px;max-height:88vh;overflow:auto;background:linear-gradient(180deg,var(--card,#fff) 80%,color-mix(in srgb,var(--acc,#f57c00) 8%,var(--card,#fff)));color:var(--tx,#1f2937);border-radius:26px 26px 0 0;padding:18px 16px 16px;box-shadow:0 -10px 30px #0004}
.rl-disc h3{margin:0 0 4px;font-size:1.25em;display:flex;align-items:center;gap:10px}
.rl-disc h3 i{width:40px;height:40px;border-radius:12px;background:linear-gradient(135deg,#fbbf24,#f59e0b);display:flex;align-items:center;justify-content:center;flex:none}
.rl-disc .sub{opacity:.7;font-size:.9em;margin-bottom:10px}
.rl-disc .grp{font-weight:900;margin:10px 2px 6px;font-size:.95em}
.rl-disc .it{display:flex;gap:10px;align-items:flex-start;padding:9px 10px;border-radius:14px;margin:6px 0;font-size:.95em;line-height:1.45}
.rl-disc .do .it{background:#dcfce7}.rl-disc .dont .it{background:#fee2e2}.rl-disc .info .it{background:color-mix(in srgb,var(--acc,#f57c00) 10%,var(--card,#fff))}
.rl-disc .it b{flex:none;width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-size:.8em}
.rl-disc .do b{background:#16a34a}.rl-disc .dont b{background:#dc2626}.rl-disc .info b{background:var(--acc,#f57c00)}
.rl-disc .ok{width:100%;border:0;border-radius:14px;padding:14px;margin-top:12px;font:inherit;font-weight:800;font-size:1.05em;color:#fff;background:linear-gradient(135deg,var(--acc,#f57c00),var(--acc2,#bf360c))}
`;
  document.head.append(st);
  const DO = [
    ["नेट चालू हो तभी लॉगआउट करें।", "Log out only when internet is on."],
    ["हमेशा एक ही Gmail से लॉगिन करें — दूसरे Gmail में आपकी लिस्ट अलग (ख़ाली) दिखेगी।", "Always log in with the same Gmail — another Gmail has a separate (empty) list."],
    ["अपना PIN याद रखें।", "Remember your PIN."],
    ["कभी-कभी Excel बटन से अपनी लिस्ट की फ़ाइल निकालकर रख लें।", "Now and then, save your list using the Excel button."],
  ];
  const DONT = [
    ["बिना नेट के लॉगआउट न करें — जो बदलाव अभी सेव नहीं हुए, वो खो सकते हैं।", "Don't log out offline — unsaved changes can be lost."],
    ["Chrome का डेटा / कुकीज़ साफ़ न करें — बिना सेव बदलाव मिट सकते हैं।", "Don't clear Chrome data/cookies — unsaved changes can be erased."],
    ["वर्कर को अपना Gmail न दें — वर्कर कोड से जोड़ें।", "Don't give your Gmail to workers — add them with the worker code."],
  ];
  const INFO = [
    ["बिना नेट के: लिस्ट देखना, भाव देखना और सामान जोड़ना चलता है; नेट आते ही अपने-आप सेव हो जाता है।", "Offline: you can view the list and prices and add items; they save automatically when internet returns."],
    ["बिना नेट के नहीं चलेगा: Google लॉगिन, बोलकर लिखना (ज़्यादातर फ़ोन में), और वर्कर तक नया भाव पहुँचना।", "Needs internet: Google login, voice typing (on most phones), and sending new prices to workers."],
    ["भाव आप ख़ुद डालते हैं; ऐप सिर्फ़ याद रखने और हिसाब में मदद करता है। सही भाव की ज़िम्मेदारी आपकी है।", "You enter the prices; the app only helps you remember and calculate. Checking prices is your responsibility."],
  ];
  const open = () => {
    if (document.querySelector(".rl-disc-ov")) return;
    const ov = E("div", "rl-disc-ov"), c = E("div", "rl-disc");
    const h = E("h3"); h.innerHTML = '<i><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/></svg></i>'; h.append(T("ज़रूरी बातें", "Important notes"));
    c.append(h, E("div", "sub", T("ऐप चलाने से पहले एक बार पढ़ लीजिए", "Please read once before using the app")));
    const grp = (title, cls, arr, mark) => { const g = E("div", cls); g.append(E("div", "grp", title)); arr.forEach(([hi, en]) => { const it = E("div", "it"); it.append(E("b", "", mark), E("span", "", T(hi, en))); g.append(it); }); return g; };
    c.append(grp("✅ " + T("क्या करें", "Do"), "do", DO, "✓"), grp("⛔ " + T("क्या न करें", "Don't"), "dont", DONT, "✕"), grp("ℹ️ " + T("जानकारी", "Good to know"), "info", INFO, "i"));
    const ok = E("button", "ok", "✔ " + T("समझ गया", "Got it"));
    ok.onclick = () => { try { localStorage.setItem("rlDisc1", "1"); } catch (e) {} ov.remove(); };
    c.append(ok); ov.append(c); document.body.append(ov);
  };
  window.__rlDisc = open;
  /* पहली बार: ऐप खुलने के बाद (टूर के बाद) एक बार */
  const first = () => {
    if (localStorage.getItem("rlDisc1") === "1") return;
    const app = $("app"); if (!app || app.style.display === "none") return;
    if (document.querySelector(".rl-tour, .rl-tov, .rl-dov") || localStorage.getItem("rlTour1") !== "1") return;
    open();
  };
  setInterval(first, 2500);
  /* सेटिंग में डिब्बा */
  const box = () => {
    const P = $("pSet"); if (!P || P.querySelector(".rl-discbox")) return;
    const bx = E("div", "box rl-discbox");
    const hh = E("h3", "", "⚠️ " + T("ज़रूरी बातें", "Important notes"));
    const b = E("button", "btn btn2", T("क्या करें, क्या न करें — पढ़ें", "Do's and don'ts — read"));
    b.onclick = open; bx.append(hh, b);
    const lo = [...P.querySelectorAll("button")].find((x) => /लॉगआउट|Logout/i.test(x.textContent));
    const host = lo ? lo.closest("#pSet > *") : null;
    if (host && host !== P) host.before(bx); else P.append(bx);
  };
  box(); setInterval(box, 1500);
  /* PIN हटाएँ: इमोजी टोकरी की जगह अपना लाल डिलीट निशान */
  const DEL = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px;margin-right:6px"><path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12"/><path d="M9 7V4h6v3"/></svg>';
  setInterval(() => {
    document.querySelectorAll("#pSet button").forEach((x) => {
      if (/^🗑️\s*(PIN हटाएँ|Remove PIN)$/.test(x.textContent.trim())) { const t = x.textContent.replace("🗑️", "").trim(); x.innerHTML = DEL; x.append(t); x.style.cssText += ";border:1.5px solid #fecaca;background:linear-gradient(180deg,#fff,#fee2e2);color:#dc2626;font-weight:800"; }
    });
  }, 700);
})();

/* ===== सुधार 79: स्क्रीन पक्की — उँगलियों से छोटी-बड़ी (ज़ूम) न हो; फ़ोन पर अक्षर ज़रूरत से बड़े न दिखें ===== */
(() => {
  let m = document.querySelector('meta[name="viewport"]');
  if (!m) { m = document.createElement("meta"); m.name = "viewport"; document.head.append(m); }
  m.content = "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover";
  const st = document.createElement("style");
  st.textContent = `
html{-webkit-text-size-adjust:100%!important;text-size-adjust:100%!important;touch-action:manipulation}
body{touch-action:pan-x pan-y}
@media (max-width:430px){html{font-size:15px}body{font-size:15px}}
@media (max-width:370px){html{font-size:14px}body{font-size:14px}}
input,select,textarea{font-size:16px}
`;
  document.head.append(st);
  ["gesturestart", "gesturechange"].forEach((ev) => document.addEventListener(ev, (e) => e.preventDefault(), { passive: false }));
  document.addEventListener("touchmove", (e) => { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
})();

/* ===== सुधार 80: फ़ोन पर सामान का कार्ड सुगठित — नाम टूट-टूट कर न आए, भाव और फ़ोटो छोटे ===== */
(() => {
  const st = document.createElement("style");
  st.textContent = `
@media (max-width:480px){
#list .card{padding:10px 11px!important;gap:8px!important;border-radius:16px!important}
#list .card .rl-pic{width:46px!important;height:46px!important;font-size:24px!important;border-radius:12px!important}
#list .card .rl-pic img{width:100%;height:100%;object-fit:cover}
#list .card .nm{font-size:1em!important;line-height:1.25;word-break:normal;overflow-wrap:anywhere}
#list .card .nm>.mut{display:block;font-size:.78em!important;font-weight:600;margin-top:1px}
#list .card .tag{font-size:.7em!important;padding:1px 8px!important;white-space:nowrap;margin:3px 3px 0 0!important}
#list .card>div:nth-child(2)>div{white-space:nowrap}
#list .card>div:nth-child(2)>.nm{white-space:normal}
#list .card>div:last-child{padding-left:8px!important;min-width:0;flex:none}
#list .card .sell{font-size:1.28em!important;padding-left:4px!important}
#list .card>div:last-child>.mut:first-child{padding:1px 9px!important;font-size:.72em!important}
#list .card .pro,#list .card .loss{font-size:.75em!important;padding:2px 9px!important}
#list .card .mut{font-size:.78em}
}`;
  document.head.append(st);
})();

/* ===== सुधार 81: हर सामान की असली फ़ोटो अपने-आप (Wikipedia से, मुफ़्त) + लंबा नाम अपने-आप छोटा ===== */
(() => {
  const KEY = "rlImg3:";
  const get = (k) => { try { return JSON.parse(localStorage.getItem(KEY + k) || "null"); } catch (e) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) {} };
  const busy = {};
  /* कंपनी/ब्रांड वाले सामान पर फ़ोटो नहीं — वहाँ थैला ही रहेगा */
  const BRAND = /bournvita|bru\b|maggi|nescaf|nestle|horlicks|complan|boost|parle|britannia|tata|dabur|patanjali|baidyanath|himalaya|colgate|pepsodent|close ?up|dant ?kanti|surf|ariel|tide|rin\b|nirma|wheel|vim\b|lux\b|lifebuoy|dettol|santoor|lizol|harpic|pears|dove|ponds|vaseline|fair|lakme|parachute|fortune|saffola|dhara|amul|mother ?dairy|everest|mdh|catch|aashirvaad|kissan|maaza|frooti|coca|pepsi|sprite|thums|lays|kurkure|haldiram|bikaji|cadbury|dairy milk|kitkat|good ?day|marie|oreo|bisleri|kinley|red ?label|taj ?mahal|brooke|wagh ?bakri|zandu|vicks|iodex|moov|hajmola|pudin ?hara|eno\b|godrej|cinthol|medimix|vivel|hamam|boroplus|navratna|clinic|sunsilk|pantene|chik\b|meera|garnier|nivea|gillette|odomos|good ?knight|all ?out|mortein|hit\b|exo\b|pril\b|odonil|\bjar\b|bottle|packet|pouch|sachet|\bpack\b|\b\d+ ?(g|gm|kg|ml|l|ltr)\b/i;
  /* इंसान, फ़िल्म, जगह, कंपनी, बर्तन की फ़ोटो कभी नहीं */
  const BAD = /actor|actress|singer|politician|cricketer|player|footballer|wrestler|athlete|writer|author|poet|director|producer|musician|rapper|model|businessman|businesswoman|entrepreneur|journalist|person|people|born|\(\d{4}|\d{4}[–-]|film|movie|series|album|song|band\b|company|brand|manufacturer|corporation|newspaper|magazine|village|town|city|district|state|river|mountain|temple|school|university|railway|station|deity|god|goddess|king|queen|emperor|dynasty|character|novel|game|software|ship|vessel|container|pottery|vase|jar\b|pot\b|family name|surname|given name|disambiguation/i;
  /* सिर्फ़ ये चीज़ें हों तभी फ़ोटो: पौधा, जड़ी, मसाला, अनाज, फल वगैरह */
  const GOOD = /plant|species|tree|herb|shrub|spice|seed|fruit|flower|root|rhizome|bark|leaf|leaves|resin|gum\b|grain|cereal|legume|pulse|bean|lentil|nut\b|nuts|vegetable|tuber|bulb|mineral|salt|crystal|wax|oil|ghee|butter|flour|sugar|jaggery|honey|food|dish|condiment|powder|ingredient|ayurved|medicin|incense|camphor|genus|cultivar|fungus|mushroom|seaweed|alga|grass|vine|climber|creeper|perennial|annual|cactus|succulent|edible/i;
  const wiki = async (q) => {
    const u = "https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=8&gsrsearch=" +
      encodeURIComponent(q) + "&prop=pageimages|description&piprop=thumbnail&pithumbsize=240";
    const r = await fetch(u); const j = await r.json();
    const ps = Object.values((j.query && j.query.pages) || {}).sort((a, b) => a.index - b.index);
    return ps.filter((p) => { const d = (p.description || "") + " " + p.title; return p.thumbnail && !/\.svg/i.test(p.thumbnail.source) && !BAD.test(d) && GOOD.test(p.description || ""); })
      .map((p) => p.thumbnail.source);
  };
  const find = async (main, alt) => {
    if (BRAND.test(main) || BRAND.test(alt || "")) return [];
    let L = [];
    try { L = await wiki(main); } catch (e) {}
    return L.slice(0, 5);
  };
  const show = (p, src) => {
    p.textContent = ""; p.style.background = "#fff";
    const im = new Image(); im.alt = ""; im.referrerPolicy = "no-referrer";
    im.style.cssText = "width:100%;height:100%;object-fit:cover;border-radius:inherit";
    im.onerror = () => { im.remove(); p.textContent = "🛍️"; };
    im.src = src; p.append(im);
  };
  const parts = (nmEl) => {
    const main = ((nmEl.firstChild && nmEl.firstChild.nodeType === 3 ? nmEl.firstChild.textContent : nmEl.textContent) || "").trim();
    const a = nmEl.querySelector(".mut"); const alt = a ? a.textContent.replace(/[()]/g, "").trim() : "";
    return [main, alt];
  };
  const fit = (nmEl, main) => {
    const small = matchMedia("(max-width:480px)").matches; const n = main.length;
    nmEl.style.fontSize = !small ? "" : n > 24 ? ".8em" : n > 16 ? ".88em" : "";
  };
  const run = () => {
    document.querySelectorAll("#list .card").forEach((c) => {
      const nmEl = c.querySelector(".nm"); const p = c.querySelector(":scope>.rl-pic");
      if (!nmEl) return;
      const [main, alt] = parts(nmEl); if (!main) return;
      fit(nmEl, main);
      if (!p || p.dataset.w === main) return;
      if (p.querySelector("img") && !p.dataset.w) return; /* सुधार 50 वाली अपनी फ़ोटो रहने दो */
      const k = main.toLowerCase();
      const go = (rec) => {
        p.dataset.w = main;
        if (rec && rec.l && rec.l.length && rec.i < rec.l.length) show(p, rec.l[rec.i]);
        if (!p.dataset.tap) {
          p.dataset.tap = 1; p.title = "दूसरी फ़ोटो";
          p.addEventListener("click", (e) => {
            e.stopPropagation();
            const r = get((p.dataset.w || "").toLowerCase()); if (!r || !r.l || !r.l.length) return;
            r.i = (r.i + 1) % (r.l.length + 1); put(p.dataset.w.toLowerCase(), r);
            if (r.i < r.l.length) show(p, r.l[r.i]);
            else { const bag = window.__rlPic && window.__rlPic(main); p.innerHTML = ""; p.style.background = (bag && bag[1]) || ""; p.textContent = (bag && bag[0]) || "🛍️"; }
          });
        }
      };
      const rec = get(k);
      if (rec) return go(rec);
      if (busy[k]) return; busy[k] = 1;
      find(main, alt).then((l) => { const r = { l, i: 0 }; put(k, r); document.querySelectorAll("#list .card").forEach((c2) => { const n2 = c2.querySelector(".nm"); const p2 = c2.querySelector(":scope>.rl-pic"); if (n2 && p2 && parts(n2)[0] === main) { delete p2.dataset.w; } }); run(); }).catch(() => { busy[k] = 0; });
    });
  };
  const L = $("list"); if (L) { setTimeout(run, 300); new MutationObserver(() => setTimeout(run, 50)).observe(L, { childList: true, subtree: true }); }
})();

/* ===== सुधार 82: अपनी खींची फ़ोटो हो तो अपने-आप वाली फ़ोटो न दिखे; कार्ड स्क्रीन से बाहर न जाए ===== */
(() => {
  const st = document.createElement("style");
  st.textContent = `
html,body{overflow-x:hidden;max-width:100vw}
#list{overflow-x:hidden}
#list .card{max-width:100%;box-sizing:border-box}
#list .card:has(>img)>.rl-pic{display:none!important}
#list .card>img{width:64px!important;height:64px!important;border-radius:16px!important;object-fit:cover;flex:none;box-shadow:0 2px 6px #0000000f}
#list .card>div:not(.rl-pic):not(:last-child){flex:1;min-width:0}
#list .card>div:last-child{flex:none}
@media (max-width:480px){#list .card>img{width:46px!important;height:46px!important;border-radius:12px!important}}
`;
  document.head.append(st);
})();

/* ===== सुधार 84: "Important Notes" — राहुल जी की नमूना फ़ोटो जैसी की तैसी (सबके लिए, Pro और पुराना दोनों) ===== */
(() => {
  const POP = "data:image/webp;base64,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";
  const BOX = "data:image/webp;base64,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";
  const st = document.createElement("style");
  st.textContent = `
.rl-disc-ov.rl-dimg{align-items:center;overflow:auto;padding:12px 0;background:#0007}
.rl-dimgw{position:relative;width:min(94vw,430px);margin:auto;flex:none}
.rl-dimgw img{display:block;width:100%;height:auto;border-radius:7% / 3.6%;box-shadow:0 12px 40px #0006}
.rl-dimgw button{position:absolute;background:transparent;border:0;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
.rl-dimgw .x{left:86.5%;top:1.2%;width:11%;height:5.6%;border-radius:50%}
.rl-dimgw .ok{left:3.5%;top:91.8%;width:93%;height:5.8%;border-radius:40px}
.rl-dimgw .ok:active{background:#ffffff33}
.rl-discbox.rl-dbimg{padding:0!important;background:transparent!important;box-shadow:none!important;border:0!important;cursor:pointer}
.rl-discbox.rl-dbimg>*:not(img){display:none!important}
.rl-discbox.rl-dbimg img{display:block;width:100%;height:auto;border-radius:20px / 23%;box-shadow:0 4px 14px #f9731622}
`;
  document.head.append(st);
  const done = () => { try { localStorage.setItem("rlDisc1", "1"); } catch (e) {} };
  const swap = (ov) => {
    if (ov.dataset.img) return; ov.dataset.img = 1; ov.classList.add("rl-dimg");
    ov.innerHTML = "";
    const w = E("div", "rl-dimgw"), im = new Image(); im.src = POP; im.alt = "Important Notes";
    const x = E("button", "x"), ok = E("button", "ok");
    x.setAttribute("aria-label", "बंद करें"); ok.setAttribute("aria-label", "समझ गया");
    x.onclick = () => { done(); ov.remove(); };
    ok.onclick = () => { done(); ov.remove(); };
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
    w.append(im, x, ok); ov.append(w);
  };
  new MutationObserver(() => { const ov = document.querySelector(".rl-disc-ov:not([data-img])"); if (ov) swap(ov); }).observe(document.body, { childList: true });
  setInterval(() => {
    const bx = document.querySelector(".rl-discbox:not(.rl-dbimg)"); if (!bx) return;
    const b = bx.querySelector("button"); bx.classList.add("rl-dbimg");
    const im = new Image(); im.src = BOX; im.alt = "उपयोग के महत्वपूर्ण निर्देश";
    im.onclick = () => (b ? b.click() : window.__rlDisc && window.__rlDisc());
    bx.append(im);
  }, 800);
})();

/* ===== सुधार 85: सेटिंग वाली "महत्वपूर्ण निर्देश" फ़ोटो-पट्टी हमेशा दिखे (खुलने-बंद होने वाले डिब्बे में छिप रही थी) ===== */
(() => {
  const st = document.createElement("style");
  st.textContent = `
#pSet .box.rl-discbox.rl-dbimg,#pSet .box.acc.rl-discbox.rl-dbimg{padding:0!important;overflow:visible!important;display:block!important}
#pSet .box.rl-discbox.rl-dbimg>img,#pSet .box.acc.rl-discbox.rl-dbimg:not(.open)>img{display:block!important}
#pSet .box.rl-discbox.rl-dbimg>:not(img){display:none!important}
`;
  document.head.append(st);
})();

/* ===== सुधार 86: "महत्वपूर्ण निर्देश" पट्टी — डिज़ाइन वाले डिब्बे और "Key features / Pro" के बीच (नमूने जैसी जगह) ===== */
(() => {
  const place = () => {
    const P = $("pSet"); if (!P) return;
    const bx = P.querySelector(".rl-discbox"); if (!bx) return;
    const kf = [...P.querySelectorAll("*")].find((e) => e.children.length < 6 && /मुख्य विशेषताएँ \/ Pro|Key features \/ Pro/.test(e.textContent) && !e.contains(bx));
    if (!kf) return;
    let host = kf; while (host.parentElement && host.parentElement !== P && !host.parentElement.contains(bx)) host = host.parentElement;
    if (host.parentElement !== bx.parentElement) { if (host.parentElement !== P) return; }
    if (host.previousElementSibling !== bx) host.before(bx);
  };
  place(); setInterval(place, 1200);
})();

/* ===== सुधार 87: "महत्वपूर्ण निर्देश" पट्टी टैबलेट पर ज़रूरत से बड़ी न हो ===== */
(() => {
  const st = document.createElement("style");
  st.textContent = `#pSet .box.rl-discbox.rl-dbimg>img{max-width:500px!important;width:100%!important;margin:0 auto!important}`;
  document.head.append(st);
})();
