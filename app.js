/* ===== टुकड़ा 1 ===== */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth, RecaptchaVerifier, signInWithPhoneNumber, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, addDoc as _addDoc, updateDoc, deleteDoc, doc, onSnapshot as _onSnapshot, setDoc, getDocs as _getDocs, getDoc, query, where } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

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
  const small = async (file) => {
    const src = await load(file);
    const r = Math.min(1, 360 / Math.max(src.width, src.height));
    const c = document.createElement("canvas");
    c.width = Math.round(src.width * r); c.height = Math.round(src.height * r);
    c.getContext("2d").drawImage(src, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.7);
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
  const show = (d, msg) => { pv.src = d || ""; pv.style.display = bx.style.display = d ? "" : "none"; ok.textContent = msg || ""; };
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
    try {
      img = await small(f);
      show(img, "✔️ " + T("फ़ोटो लग गई, अब सेव करें", "Photo added, now Save"));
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
    if (/दिखावट|Display|Look/i.test(t)) return T("रंग, डार्क मोड, अक्षर", "Colour, dark, font");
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
  const ORDER = [/खाता|Account|लॉगिन/i, /दिखावट|Display|Look/i, /भाषा|Language/i, /मुद्रा|Currency/i, /PIN/, /बैकअप|Backup/i, /Excel/i, /इतिहास|History/i, /सुझाव|Feedback|Suggest/i, /कैसे चलाएँ|How to use/i];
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
        const keep = ROLE !== "worker" || b === wkBox || /खाता|Account|लॉगिन|भाषा|Language|दिखावट|Display|Look/i.test(head(b));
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
    const L = E("div", "", null, "margin-top:8px");
    const bars = (g) => {
      const vals = [g.b0, ...g.a.map((r) => Number(r.newBuy) || 0)], mx = Math.max(...vals, 1);
      const w = E("div", "", null, "display:flex;align-items:flex-end;gap:3px;height:34px;margin:6px 0 2px");
      vals.forEach((v, i) => w.append(E("div", "", null, "flex:1;max-width:22px;border-radius:3px 3px 0 0;height:" + Math.max(4, (v / mx) * 34) + "px;background:" + (i === vals.length - 1 ? "var(--acc)" : "#bbb"))));
      return w;
    };
    const draw = () => {
      L.innerHTML = "";
      const w = q.value.trim().toLowerCase();
      let f = groups.filter((g) => !w || ((g.l.Item || "") + " " + (g.l.vendor || "")).toLowerCase().includes(w));
      const s = sort.value;
      f.sort((x, y) => (s === "new" ? y.l.t - x.l.t : s === "up" ? pct(y.b0, y.b1) - pct(x.b0, x.b1) : pct(x.b0, x.b1) - pct(y.b0, y.b1)));
      if (!f.length) L.append(E("div", "mut", T("अभी कोई बदलाव नहीं मिला। किसी सामान का भाव बदलेंगे, तो यहाँ दिखेगा।", "No changes yet. Change an item's price and it will show here.")));
      f.forEach((g) => {
        const c = E("div", "card", null, "display:block;padding:10px 12px;margin:6px 0;cursor:pointer");
        const hd = E("div", "", null, "display:flex;align-items:center;gap:6px;flex-wrap:wrap");
        hd.append(E("div", "nm", g.l.Item || "", "margin:0"));
        if (g.l.size) hd.append(E("span", "", "⚖️ " + g.l.size, "background:#ff8a0022;color:#e85d04;font-weight:800;border-radius:8px;padding:2px 8px;font-size:.85em"));
        hd.append(E("span", "tag", g.l.vendor || "—", "background:" + vColor(g.l.vendor)));
        c.append(hd);
        const cell = (lab, a, b) => {
          const d = E("div", "", null, "flex:1;min-width:0;background:#8881;border-radius:10px;padding:6px 8px");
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
          const del = E("button", "", "🗑️", "border:0;background:none;font-size:1.1em;width:auto;margin:0;padding:4px");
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
        c.onclick = () => { det.style.display = det.style.display === "none" ? "block" : "none"; };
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
    m.append(q, sort, L, clean, close);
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
    ".vl-big{width:82px!important;height:82px!important;margin:0!important;background:linear-gradient(135deg,#ff8a00,#e85d04)!important;color:#fff!important;box-shadow:0 0 0 8px #ff8a0022,0 6px 16px #e85d0455!important}" +
    ".vl-big svg{width:36px;height:36px}" +
    ".vl-big[data-on='1']{animation:vlp 1s infinite alternate!important}@keyframes vlp{to{box-shadow:0 0 0 16px #ff8a0011,0 6px 16px #e85d0455}}" +
    ".vl-side{width:54px;height:54px;border-radius:50%;border:1px solid #8883;background:var(--card);color:var(--tx);display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:20px;line-height:1;box-shadow:0 2px 6px #0001;padding:0}" +
    ".vl-side small{font-size:9.5px;opacity:.7;font-weight:700;margin-top:3px}" +
    ".vl-mrow{display:flex;align-items:center;justify-content:center;gap:22px;margin:8px 0 6px}" +
    ".vl-list{display:flex;flex-direction:column-reverse}" +
    ".vl-row{position:relative;padding-left:40px!important;background:var(--card)!important;box-shadow:0 1px 4px #0001}" +
    ".vl-row::before{content:attr(data-n);position:absolute;left:9px;top:12px;width:24px;height:24px;border-radius:50%;background:#ff8a0022;color:#e85d04;font-weight:900;font-size:12px;display:flex;align-items:center;justify-content:center}" +
    ".vl-c{border:1px solid #8884;border-radius:10px;padding:2px 6px 3px;background:var(--card);min-width:0}" +
    ".vl-c small{display:block;font-size:10px;opacity:.6;font-weight:700}" +
    ".vl-c input,.vl-c select{border:0!important;outline:none!important;padding:1px 0!important;background:transparent!important;font-weight:700;box-shadow:none!important;animation:none!important}" +
    ".vl-c:has(.vl-on){border:2px solid var(--acc);box-shadow:0 0 0 3px #ff980033}" +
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
    if (sv0) { const c = sv0.cloneNode(true); c.setAttribute("width", "20"); c.setAttribute("height", "20"); c.style.cssText = "vertical-align:-4px;margin-right:4px;color:#e85d04"; ttl.append(c); }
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
    open.style.cssText = "display:flex;align-items:center;gap:12px;width:100%;margin:0 0 12px;padding:14px;border:0;border-radius:16px;background:linear-gradient(135deg,#f97316,#ea580c);color:#fff;text-align:left;box-shadow:0 4px 12px #ea580c44;font:inherit";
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
    if (r) Object.assign(hole.style, { left: r.left - 6 + "px", top: r.top - 6 + "px", width: r.width + 12 + "px", height: r.height + 12 + "px", border: "3px solid #ff8a00" });
    else Object.assign(hole.style, { left: "50%", top: "50%", width: "0", height: "0" });
    const card = E("div", "", null, "position:fixed;left:14px;right:14px;max-width:420px;margin:auto;background:var(--card,#fff);color:var(--tx,#222);border-radius:18px;padding:16px;box-shadow:0 8px 30px #0006");
    const below = r && r.bottom < innerHeight * 0.55;
    if (!r) card.style.top = "30%"; else if (below) card.style.top = r.bottom + 16 + "px"; else card.style.bottom = innerHeight - r.top + 16 + "px";
    card.append(E("div", "", s.t, "font-weight:900;font-size:1.15em"), (() => { const d = E("div", "", null, "margin:6px 0 12px;line-height:1.6"); const MIC = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e85d04" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-4px"><rect x="9" y="2" width="6" height="12" rx="3" fill="#e85d04"/><path d="M5 10v1a7 7 0 0 0 14 0v-1"/><path d="M12 18v4"/><path d="M8 22h8"/></svg>'; const SCAN = '<svg width="18" height="18" viewBox="0 0 24 24" style="vertical-align:-4px;color:#e85d04"><path d="M3 7V4h3M18 4h3v3M21 17v3h-3M6 20H3v-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="6" y="8" width="2" height="8" fill="currentColor"/><rect x="9" y="8" width="1" height="8" fill="currentColor"/><rect x="11" y="8" width="2" height="8" fill="currentColor"/><rect x="14" y="8" width="1" height="8" fill="currentColor"/><rect x="16" y="8" width="2" height="8" fill="currentColor"/></svg>'; d.innerHTML = s.d.replace(/[<>&]/g, "").split("{mic}").join(MIC).split("{scan}").join(SCAN); return d; })());
    const bar = E("div", "", null, "display:flex;align-items:center;gap:8px");
    const skip = E("button", "", i === 0 ? T("छोड़ें", "Skip") : T("बंद करें", "Close"), "border:0;background:none;color:inherit;opacity:.7;font:inherit;padding:8px 4px;width:auto;margin:0");
    skip.onclick = end;
    bar.append(skip, E("div", "mut", i ? i + "/" + (list.length - 1) : "", "flex:1;text-align:center;font-size:.85em"));
    if (i === 0 && VIDEO_URL) {
      const v = E("button", "", "▶️ " + T("वीडियो", "Video"), "border:1px solid #ff8a00;background:none;color:#e85d04;border-radius:12px;padding:9px 12px;font:inherit;font-weight:800;width:auto;margin:0");
      v.onclick = () => { end(); open(VIDEO_URL, "_blank"); };
      bar.append(v);
    }
    const nx = E("button", "", i === 0 ? T("टूर देखें ›", "Start tour ›") : i === list.length - 1 ? T("✔ समझ गया", "✔ Got it") : T("आगे ›", "Next ›"), "border:0;background:linear-gradient(135deg,#f97316,#ea580c);color:#fff;border-radius:12px;padding:9px 16px;font:inherit;font-weight:800;width:auto;margin:0");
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
