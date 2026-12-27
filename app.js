"use strict";

/* ===== [3] الحساب الفلكي: دوال مثلثية بالدرجات، اليوم الجولياني، موقع الشمس ===== */
const $ = s => document.querySelector(s), esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])), D = Math.PI / 180, sin = x => Math.sin(x * D), cos = x => Math.cos(x * D), tan = x => Math.tan(x * D), asin = x => Math.asin(x) / D, acos = x => Math.acos(x) / D, atan2 = (a, b) => Math.atan2(a, b) / D, acot = x => Math.atan(1 / x) / D, fix = (a, b) => a - b * Math.floor(a / b);

/* ===== [4] البيانات: الدول | المنطقة الزمنية | طريقة الحساب | المدن (اسم:عرض:طول) ===== */
const C = "ليبيا|Africa/Tripoli|mwl|طرابلس:32.89:13.19,بنغازي:32.12:20.07,مصراتة:32.38:15.09,سبها:27.04:14.43,طبرق:32.08:23.98,البيضاء:32.77:21.75,درنة:32.77:22.64,المرج:32.49:20.83,صبراتة:32.79:12.49,الزاوية:32.76:12.73,الخمس:32.65:14.26,غريان:32.17:13.02,زوارة:32.93:12.08,نالوت:31.87:10.98,غدامس:30.13:9.5,غات:24.96:10.17,مرزق:25.91:13.92,أوباري:26.59:12.78,براك:27.55:14.27;مصر|Africa/Cairo|egy|القاهرة:30.04:31.24,الإسكندرية:31.2:29.92,الأقصر:25.69:32.64,أسوان:24.09:32.9,بورسعيد:31.26:32.3;تونس|Africa/Tunis|tun|تونس:36.81:10.18,صفاقس:34.74:10.76,سوسة:35.83:10.64;الجزائر|Africa/Algiers|alg|الجزائر:36.75:3.06,وهران:35.7:-0.63,قسنطينة:36.37:6.61;المغرب|Africa/Casablanca|mor|الرباط:34.02:-6.84,الدار البيضاء:33.57:-7.59,مراكش:31.63:-8,فاس:34.03:-5;موريتانيا|Africa/Nouakchott|mwl|نواكشوط:18.09:-15.98,نواذيبو:20.93:-17.03;السودان|Africa/Khartoum|egy|الخرطوم:15.5:32.56,بورتسودان:19.62:37.22,نيالا:12.05:24.88;السعودية|Asia/Riyadh|umq|مكة المكرمة:21.42:39.83,المدينة المنورة:24.47:39.61,الرياض:24.71:46.68,جدة:21.54:39.17,الدمام:26.43:50.1;الإمارات|Asia/Dubai|mwl|أبوظبي:24.45:54.38,دبي:25.2:55.27,الشارقة:25.35:55.42;قطر|Asia/Qatar|qat|الدوحة:25.29:51.53,الريان:25.29:51.42;الكويت|Asia/Kuwait|kwt|مدينة الكويت:29.38:47.99,الجهراء:29.35:47.68;البحرين|Asia/Bahrain|umq|المنامة:26.23:50.59,المحرق:26.26:50.61;عُمان|Asia/Muscat|mwl|مسقط:23.59:58.41,صلالة:17.02:54.09,صحار:24.35:56.71;اليمن|Asia/Aden|umq|صنعاء:15.37:44.19,عدن:12.78:45.04,تعز:13.58:44.02;العراق|Asia/Baghdad|mwl|بغداد:33.31:44.37,البصرة:30.51:47.78,الموصل:36.34:43.13,أربيل:36.19:44.01;الأردن|Asia/Amman|mwl|عمّان:31.95:35.93,إربد:32.56:35.85,العقبة:29.53:35;فلسطين|Asia/Hebron|mwl|القدس:31.77:35.21,غزة:31.5:34.47,رام الله:31.9:35.2;سوريا|Asia/Damascus|egy|دمشق:33.51:36.28,حلب:36.2:37.16,حمص:34.73:36.72;لبنان|Asia/Beirut|egy|بيروت:33.89:35.5,طرابلس:34.44:35.85,صيدا:33.56:35.37;جيبوتي|Africa/Djibouti|umq|جيبوتي:11.59:43.15;الصومال|Africa/Mogadishu|umq|مقديشو:2.05:45.32,هرجيسا:9.56:44.06;جزر القمر|Indian/Comoro|mwl|موروني:-11.7:43.26".split(";").map(s => { const [n, tz, m, cs] = s.split("|"); return { n, tz, m, c: cs.split(",").map(x => { const [a, b, c] = x.split(":"); return { n: a, lat: +b, lng: +c }; }) }; });

/* طرق الحساب: [الاسم، زاوية الفجر، زاوية العشاء، (دقائق بعد المغرب)] */
const M = { mwl: ["رابطة العالم الإسلامي", 18, 17], egy: ["الهيئة المصرية العامة للمساحة", 19.5, 17.5], umq: ["أم القرى (مكة المكرمة)", 18.5, 0, 90], khi: ["جامعة العلوم الإسلامية – كراتشي", 18, 18], isna: ["أمريكا الشمالية (ISNA)", 15, 15], tun: ["وزارة الشؤون الدينية – تونس", 18, 18], alg: ["وزارة الشؤون الدينية – الجزائر", 18, 17], mor: ["وزارة الأوقاف – المغرب", 19, 17], kwt: ["وزارة الأوقاف – الكويت", 18, 17.5], qat: ["قطر", 18, 0, 90] };

/* الصلوات المعروضة */
const P = [["fajr", "الفجر"], ["sunrise", "الشروق"], ["dhuhr", "الظهر"], ["asr", "العصر"], ["maghrib", "المغرب"], ["isha", "العشاء"]];

/* الحالة العامة (تُحفظ في localStorage) */
let S = { co: 7, ci: 0, my: null, method: null, asr: 1, theme: "", nt: { fajr: 1, dhuhr: 1, asr: 1, maghrib: 1, isha: 1 }, ln: {}, snd: { on: 1, tone: "chime", vol: 0.8, custom: 0 } }, mo = 0, view = "home", lastN = 0, nkey = "";
try {
    Object.assign(S, JSON.parse(localStorage.getItem("salati") || "{}"));
}
catch (e) { }
const save = () => { try {
    localStorage.setItem("salati", JSON.stringify(S));
}
catch (e) { } };
const city = () => S.my || C[S.co].c[S.ci] || C[S.co].c[0], tzn = () => S.my ? S.my.tz : C[S.co].tz, mkey = () => S.method || (S.my ? "mwl" : C[S.co].m);
function jd(y, m, d) { if (m <= 2) {
    y--;
    m += 12;
} const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5; }
function sp(j) { const d = j - 2451545, g = fix(357.529 + .98560028 * d, 360), q = fix(280.459 + .98564736 * d, 360), L = fix(q + 1.915 * sin(g) + .02 * sin(2 * g), 360), e = 23.439 - 3.6e-7 * d, ra = fix(atan2(cos(e) * sin(L), cos(L)) / 15, 24); return { dc: asin(sin(e) * sin(L)), eq: q / 15 - ra }; }
function parts(ts, tz) { return Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" }).formatToParts(ts).map(x => [x.type, +x.value])); }
function off(tz, y, m, d) { const dt = Date.UTC(y, m - 1, d, 12), p = parts(dt, tz); return (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - dt) / 36e5; }

/* حساب مواقيت يوم محدد: يرجع كائنًا بالطوابع الزمنية لكل صلاة */
function calc(y, m, d) {
    const c = city(), tz = tzn(), t0 = off(tz, y, m, d), me = M[mkey()], j = jd(y, m, d) - c.lng / 360, mid = t => fix(12 - sp(j + t / 24).eq, 24), ang = (a, t, ccw) => { const dc = sp(j + t / 24).dc, v = (-sin(a) - sin(dc) * sin(c.lat)) / (cos(dc) * cos(c.lat)); if (Math.abs(v) > 1)
        return NaN; const h = acos(v) / 15; return mid(t) + (ccw ? -h : h); }, adj = t0 - c.lng / 15, dc13 = sp(j + 13 / 24).dc, mg = ang(.833, 18), h = { fajr: ang(me[1], 5, 1), sunrise: ang(.833, 6, 1), dhuhr: mid(12), asr: ang(-acot(S.asr + tan(Math.abs(c.lat - dc13))), 13), maghrib: mg, isha: me[3] ? mg + me[3] / 60 : ang(me[2], 18) }, r = {};
    for (const k in h)
        r[k] = Math.round((Date.UTC(y, m - 1, d) + (h[k] + adj - t0) * 36e5) / 6e4) * 6e4; /* تقريب لأقرب دقيقة */
    return r;
}
const fmt = (ts, o) => isNaN(ts) ? "--:--" : new Intl.DateTimeFormat("ar-EG-u-nu-latn", Object.assign({ timeZone: tzn() }, o || { hour: "2-digit", minute: "2-digit", hour12: true })).format(ts);
const pad = n => String(n).padStart(2, "0");

/* تحديد الصلاة القادمة (والفجر غدًا بعد العشاء) */
function nextP() { const now = Date.now(), p = parts(now, tzn()); let t = calc(p.year, p.month, p.day); for (const [k] of P) {
    if (k != "sunrise" && t[k] > now)
        return { k, ts: t[k], t };
} const n = new Date(Date.UTC(p.year, p.month - 1, p.day + 1)), t2 = calc(n.getUTCFullYear(), n.getUTCMonth() + 1, n.getUTCDate()); return { k: "fajr", ts: t2.fajr, t }; }
function toast(s) { const e = $("#toast"); e.textContent = s; e.style.display = "block"; clearTimeout(toast.t); toast.t = setTimeout(() => e.style.display = "none", 5000); }

/* ===== [5] العرض: يُستدعى كل ثانية لتحديث الساعة والعداد والتنبيهات ===== */
function tick() {
    const now = Date.now(), tz = tzn();
    $("#clk").textContent = fmt(now, { hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
    const n = nextP();
    if (n.k + n.ts != nkey) {
        nkey = n.k + n.ts;
        render();
    }
    const l = Math.max(0, n.ts - now), el = $("#cd");
    if (el)
        el.textContent = pad(Math.floor(l / 36e5)) + ":" + pad(Math.floor(l % 36e5 / 6e4)) + ":" + pad(Math.floor(l % 6e4 / 1e3));
    checkN();
}
function head() { const now = Date.now(); $("#dt").innerHTML = new Intl.DateTimeFormat("ar-u-ca-islamic-umalqura-nu-latn", { dateStyle: "long", timeZone: tzn() }).format(now) + "<br>" + new Intl.DateTimeFormat("ar-u-ca-gregory-nu-latn", { dateStyle: "full", timeZone: tzn() }).format(now); $("#locb").innerHTML = PIN + " " + (S.my ? "" : C[S.co].n + " – ") + city().n + " ▾"; }
const PIN = '<svg viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
const IC = p => '<svg viewBox="0 0 24 24">' + p + '</svg>';
const TABS = [["home", IC('<path d="M5 21v-7a7 7 0 0 1 14 0v7M12 7V3m-1.500 2h3M3 21h18M9.500 21v-3a2.500 2.500 0 0 1 5 0v3"/>'), "الرئيسية"], ["month", IC('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>'), "الشهري"], ["cities", IC('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.500 3.500 3.500 14.500 0 18M12 3c-3.500 3.500-3.500 14.500 0 18"/>'), "المدن"], ["settings", IC('<path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.500" cy="7" r="2.500"/><circle cx="8.500" cy="17" r="2.500"/>'), "الإعدادات"], ["about", IC('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.500v.01"/>'), "عن الموقع"]];
function render() { head(); $("#nav").innerHTML = TABS.map(t => `<a href="#${t[0]}" class="${t[0] == view ? "act" : ""}"><i>${t[1]}</i>${t[2]}</a>`).join(""); $("#app").innerHTML = V[view](); }

/* صفحات التطبيق (hash routing): home / month / cities / settings / about */
const V = {
    home() {
        const p = parts(Date.now(), tzn()), t = calc(p.year, p.month, p.day), n = nextP(), nm = P.find(x => x[0] == n.k)[1];
        return `<div class="card next"><div class="nm">الصلاة القادمة: <b>${nm}</b> – ${fmt(n.ts)}</div><div class="cd" id="cd">--:--:--</div><div class="nm">الوقت المتبقي</div></div><div class="grid">${P.map(([k, a]) => `<div class="pc ${k == "sunrise" ? "sr" : ""} ${k == n.k ? "on" : ""}"><b>${a}</b><span>${fmt(t[k])}</span>${k == n.k ? "<small>الصلاة القادمة</small>" : k == "sunrise" ? "<small>ليست صلاة</small>" : ""}</div>`).join("")}</div><div class="card mu" style="margin-top:12px">طريقة الحساب: ${M[mkey()][0]} · العصر: ${S.asr == 2 ? "حنفي" : "جمهور (شافعي/مالكي/حنبلي)"}<br><button type="button" class="b alt" style="margin-top:10px" onclick="share()">مشاركة المواقيت</button></div>`;
    },
    month() {
        const p = parts(Date.now(), tzn()), b = new Date(Date.UTC(p.year, p.month - 1 + mo, 1)), y = b.getUTCFullYear(), m = b.getUTCMonth() + 1, n = new Date(Date.UTC(y, m, 0)).getUTCDate();
        let r = "";
        for (let d = 1; d <= n; d++) {
            const t = calc(y, m, d), w = new Intl.DateTimeFormat("ar", { weekday: "short", timeZone: "UTC" }).format(Date.UTC(y, m - 1, d));
            r += `<tr class="${mo == 0 && d == p.day ? "td" : ""}"><td style="direction:rtl">${w} ${d}</td>${P.map(([k]) => `<td>${fmt(t[k]).replace(/\s*[صم]\s*$/, "")}</td>`).join("")}</tr>`;
        }
        return `<div class="card"><div class="row"><button type="button" class="chip" onclick="mo++;render()">التالي ›</button><b>${new Intl.DateTimeFormat("ar-u-nu-latn", { month: "long", year: "numeric", timeZone: "UTC" }).format(b)}</b><button type="button" class="chip" onclick="mo--;render()">‹ السابق</button></div><div class="tw"><table><tr><th>اليوم</th>${P.map(x => `<th>${x[1]}</th>`).join("")}</tr>${r}</table></div></div>`;
    },
    cities() {
        const q = (window.q || "").trim(), all = [];
        if (q)
            C.forEach((c, i) => c.c.forEach((x, j) => { if ((x.n + " " + c.n).includes(q))
                all.push([i, j]); }));
        return `<div class="card"><h2>بحث عن مدينة</h2><input id="qi" type="search" aria-label="بحث عن مدينة" autocomplete="off" placeholder="اكتب اسم مدينة أو دولة…" value="${esc(q)}" oninput="window.q=this.value;sq()"><div class="chips" id="rs">${rs(all)}</div></div><div class="card"><h2>اختر الدولة</h2><select onchange="S.co=+this.value;S.ci=0;S.my=null;save();nkey='';render()">${C.map((c, i) => `<option value="${i}" ${i == S.co && !S.my ? "selected" : ""}>${c.n}</option>`).join("")}</select><div class="chips">${C[S.co].c.map((c, i) => `<button type="button" class="chip ${i == S.ci && !S.my ? "sel" : ""}" onclick="pick(${S.co},${i})">${c.n}</button>`).join("")}</div></div><div class="card"><button type="button" class="b" onclick="geo()">تحديد موقعي الجغرافي</button><div class="mu" id="gm">يتم استخدام موقعك داخل المتصفح فقط ولا يُرسل لأي جهة.</div></div>`;
    },
    settings() {
        const nt = ("Notification" in window) ? Notification.permission : "denied";
        return `<div class="card"><h2>طريقة الحساب</h2><select onchange="S.method=this.value||null;save();nkey='';render()"><option value="">تلقائي حسب الدولة (${M[C[S.co].m][0]})</option>${Object.keys(M).map(k => `<option value="${k}" ${S.method == k ? "selected" : ""}>${M[k][0]}</option>`).join("")}</select><h2>المذهب في صلاة العصر</h2><div class="chips"><button type="button" class="chip ${S.asr == 1 ? "sel" : ""}" onclick="S.asr=1;save();nkey='';render()">جمهور (ظل = 1)</button><button type="button" class="chip ${S.asr == 2 ? "sel" : ""}" onclick="S.asr=2;save();nkey='';render()">حنفي (ظل = 2)</button></div></div><div class="card"><h2>التنبيهات</h2>${nt == "granted" ? `<button type="button" class="b alt" onclick="notify('صلاتي','هذا إشعار تجريبي ✅')">إرسال إشعار تجريبي</button>` : `<button type="button" class="b" onclick="askN()">تفعيل الإشعارات</button>`}${P.filter(x => x[0] != "sunrise").map(([k, a]) => `<div class="row"><span>تنبيه ${a}</span><button type="button" class="sw ${S.nt[k] ? "on" : ""}" aria-label="${a}" onclick="S.nt['${k}']=S.nt['${k}']?0:1;save();render()"></button></div>`).join("")}<div class="mu">${nHint(nt)}</div></div>${soundCard()}${calCard()}${appCard()}<div class="card"><h2>المظهر</h2><div class="chips"><button type="button" class="chip" onclick="th('light')">نهاري</button><button type="button" class="chip" onclick="th('dark')">ليلي</button></div></div>`;
    },
    about() { return `<div class="card"><h2>عن «صلاتي»</h2><p class="mu">موقع مجاني يعرض مواقيت الصلاة في جميع الدول العربية الاثنتين والعشرين، بالتاريخين الهجري والميلادي.</p><h2>كيف تُحسب المواقيت؟</h2><p class="mu">تُحسب المواقيت فلكيًا مباشرةً في متصفحك من خط العرض والطول وموقع الشمس لكل يوم، مع مراعاة المنطقة الزمنية والتوقيت الصيفي للمدينة. تعتمد الطريقة المختارة زوايا الفجر والعشاء (مثل أم القرى ورابطة العالم الإسلامي والهيئة المصرية)، ويحدد المذهب ظل العصر. قد يختلف الحساب عن التقويم الرسمي بدقيقة إلى دقيقتين، فيُرجى الاعتماد على الجهة الرسمية في بلدك عند الحاجة.</p><p class="mu">التاريخ الهجري وفق تقويم أم القرى وقد يختلف يومًا عن رؤية الهلال المحلية. الإحداثيات تقريبية لمركز كل مدينة.</p></div>`; }
};
function rs(a) { return a.map(([i, j]) => `<button type="button" class="chip" onclick="pick(${i},${j})">${C[i].c[j].n} · ${C[i].n}</button>`).join("") || (window.q ? "<span class='mu'>لا توجد نتائج</span>" : ""); }
function sq() { const q = window.q.trim(), a = []; if (q)
    C.forEach((c, i) => c.c.forEach((x, j) => { if ((x.n + " " + c.n).includes(q))
        a.push([i, j]); })); $("#rs").innerHTML = rs(a); }

/* ===== [6] التفاعل: اختيار المدينة، تحديد الموقع، الإشعارات، المظهر، المشاركة ===== */
function pick(i, j) { S.co = i; S.ci = j; S.my = null; save(); nkey = ""; location.hash = "home"; render(); }
function geo() {
  const g = $("#gm");
  if (!navigator.geolocation) { g.innerHTML = "<span class='err'>المتصفح لا يدعم تحديد الموقع.</span>"; return; }
  g.textContent = "جارٍ تحديد الموقع… (قد يستغرق ثوانٍ)";
  const ok = p => {
    S.my = { n: "موقعي الحالي", lat: p.coords.latitude, lng: p.coords.longitude, tz: Intl.DateTimeFormat().resolvedOptions().timeZone };
    save(); nkey = ""; location.hash = "home"; render();
  };
  const fail = e => {
    const msg = e && e.code === 1
      ? "تم رفض إذن الموقع. على iPhone: الإعدادات ← الخصوصية والأمان ← خدمات الموقع ← فعّلها ثم اختر المتصفح (Safari أو Chrome) ← «أثناء استخدام التطبيق». ثم ارجع واضغط الزر مرة أخرى."
      : "تعذّر الحصول على الموقع الآن. تأكد من تشغيل خدمات الموقع (GPS) وجرّب مرة أخرى، أو اختر مدينتك يدويًا.";
    g.innerHTML = "<span class='err'>" + msg + "</span>";
  };
  /* محاولة أولى سريعة (شبكة/واي فاي)، ثم ثانية دقيقة (GPS) */
  navigator.geolocation.getCurrentPosition(ok, e => {
    if (e && e.code === 1) return fail(e);
    navigator.geolocation.getCurrentPosition(ok, fail, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
  }, { enableHighAccuracy: false, timeout: 8000, maximumAge: 600000 });
}
function askN() { try {
    Notification.requestPermission().then(r => { if (r === "granted") { { const none = !Object.values(S.nt).some(Boolean); if (none) for (const k of ["fajr", "dhuhr", "asr", "maghrib", "isha"]) S.nt[k] = 1; } save(); toast("تم تفعيل الإشعارات ✅"); notify("صلاتي", "الإشعارات تعمل بنجاح ✅"); } render(); });
}
catch (e) {
    toast("المتصفح لا يدعم الإشعارات");
} }
function th(t) { S.theme = t; document.documentElement.dataset.theme = t; save(); }
function share() { const p = parts(Date.now(), tzn()), t = calc(p.year, p.month, p.day), s = "مواقيت الصلاة – " + city().n + "\n" + P.map(([k, a]) => a + ": " + fmt(t[k])).join("\n") + "\nصلاتي"; if (navigator.share)
    navigator.share({ title: "صلاتي", text: s }).catch(() => { });
else
    navigator.clipboard.writeText(s).then(() => toast("تم نسخ المواقيت"), () => toast("تعذّرت المشاركة"));
} 
function route() { const h = location.hash.slice(1); view = V[h] ? h : "home"; render(); scrollTo(0, 0); }

/* ===== PWA: تسجيل Service Worker للعمل بدون إنترنت ===== */
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
  addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}

/* ===== الإشعارات: عبر Service Worker (يعمل على أندرويد وتطبيق iOS) مع بديل عادي ===== */
async function notify(title, body) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  const opts = { body, icon: "icon-192.png", badge: "icon-192.png", tag: "salati", renotify: true, vibrate: [200, 100, 200], lang: "ar", dir: "rtl" };
  try {
    const reg = "serviceWorker" in navigator ? await navigator.serviceWorker.getRegistration() : null;
    if (reg) return reg.showNotification(title, opts);
  } catch (e) { /* نستخدم البديل */ }
  try { new Notification(title, opts); } catch (e) {}
}

/* فحص التنبيهات: يُرسل التنبيه إذا دخل الوقت قبل أقل من 5 دقائق ولم يُرسل بعد.
   يُستدعى كل ثانية، وأيضًا عند العودة للتطبيق (لأن المتصفح يوقف المؤقتات في الخلفية). */
function checkN() {
  const now = Date.now(), p = parts(now, tzn()), t = calc(p.year, p.month, p.day);
  for (const [k, nm] of P) {
    if (!S.nt[k] || !t[k] || now < t[k] || now - t[k] > 3e5 || S.ln[k] === t[k]) continue;
    S.ln[k] = t[k]; save();
    toast("حان الآن موعد صلاة " + nm);
    playAlert();
    if ("Notification" in window && Notification.permission === "granted")
      notify("🕌 حان الآن وقت صلاة " + nm, city().n + " · " + fmt(t[k]) + " — حيّ على الصلاة");
  }
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) checkN(); });
addEventListener("pageshow", checkN);
addEventListener("focus", checkN);

/* نص توضيحي لحالة الإشعارات حسب الجهاز والإذن */
function nHint(nt) {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent), app = navigator.standalone || matchMedia("(display-mode: standalone)").matches;
  if (!("Notification" in window) || (ios && !app)) return "⚠️ على iPhone لا تعمل الإشعارات من المتصفح: افتح الموقع في Safari ← زر المشاركة ← «إضافة إلى الشاشة الرئيسية» ثم افتحه من الأيقونة وفعّل الإشعارات.";
  if (nt === "denied") return "⚠️ الإذن مرفوض. فعّله من إعدادات المتصفح/الموقع ثم أعد المحاولة.";
  return "تصل التنبيهات عند دخول الوقت والتطبيق مفتوح أو في الخلفية القريبة. إذا أُغلق التطبيق تمامًا قد لا تصل (قيد من المتصفح). افتحه لتصلك التنبيهات المتأخرة (حتى 5 دقائق).";
}

/* ===== الصوتيات: نغمات مولَّدة بالمتصفح + إمكانية اختيار ملف أذان خاص ===== */
let actx = null, curAudio = null;
const TONES = { chime: "نغمة هادئة", bell: "جرس", soft: "دينغ دونغ" };

function ac() {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === "suspended") actx.resume();
  } catch (e) { /* المتصفح لا يدعم الصوت */ }
  return actx;
}
addEventListener("pointerdown", ac, { once: true }); /* فتح الصوت بعد أول لمسة (شرط المتصفحات) */

function note(f, t0, dur, vol) {
  const o = actx.createOscillator(), g = actx.createGain();
  o.type = "sine"; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(actx.destination);
  o.start(t0); o.stop(t0 + dur + 0.05);
}
function playTone(name) {
  if (!ac()) return;
  const t = actx.currentTime + 0.05, v = S.snd.vol * 0.5;
  if (name === "bell") [[523.25, 1], [1046.5, .5], [1568, .3], [2093, .15]].forEach(([f, a]) => note(f, t, 3, v * a));
  else if (name === "soft") { note(659.25, t, 1.4, v); note(523.25, t + 0.6, 2, v); }
  else [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => note(f, t + i * 0.28, 1.6, v));
}

/* تخزين ملف الأذان في IndexedDB (يبقى على الجهاز فقط) */
const idb = (mode, fn) => new Promise((res, rej) => {
  const r = indexedDB.open("salati-audio", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("f");
  r.onerror = () => rej(r.error);
  r.onsuccess = () => {
    const tx = r.result.transaction("f", mode), q = fn(tx.objectStore("f"));
    tx.oncomplete = () => res(q && q.result);
    tx.onerror = () => rej(tx.error);
  };
});
async function playCustom() {
  try {
    const b = await idb("readonly", st => st.get("adhan"));
    if (!b) return false;
    sndStop();
    curAudio = new Audio(URL.createObjectURL(b));
    curAudio.volume = S.snd.vol;
    await curAudio.play();
    return true;
  } catch (e) { return false; }
}
function sndStop() { if (curAudio) { curAudio.pause(); curAudio = null; } }
async function playAlert(force) {
  if (!S.snd.on && !force) return;
  if (S.snd.custom && await playCustom()) return;
  playTone(S.snd.tone);
}
function sndSet(k, v) { S.snd[k] = v; save(); render(); }
async function sndFile(inp) {
  const f = inp.files[0];
  if (!f) return;
  if (f.size > 15e6) return toast("الملف كبير (الحد 15 ميغابايت)");
  try {
    await idb("readwrite", st => st.put(f, "adhan"));
    S.snd.custom = f.name; save(); toast("تم حفظ ملف الأذان ✅"); render();
  } catch (e) { toast("تعذّر حفظ الملف"); }
}
async function sndDel() {
  try { await idb("readwrite", st => st.delete("adhan")); } catch (e) { }
  S.snd.custom = 0; save(); sndStop(); render();
}
function soundCard() {
  const s = S.snd;
  return `<div class="card"><h2>الصوت</h2>
<div class="row"><span>تشغيل الصوت عند دخول الوقت</span><button type="button" class="sw ${s.on ? "on" : ""}" aria-label="الصوت" onclick="sndSet('on',S.snd.on?0:1)"></button></div>
<select aria-label="النغمة" onchange="sndSet('tone',this.value)">${Object.keys(TONES).map(k => `<option value="${k}" ${s.tone == k ? "selected" : ""}>${TONES[k]}</option>`).join("")}</select>
<input type="range" min="0.1" max="1" step="0.1" value="${s.vol}" aria-label="مستوى الصوت" onchange="S.snd.vol=+this.value;save()">
<div class="chips"><button type="button" class="chip" onclick="playAlert(true)">▶ تجربة الصوت</button><button type="button" class="chip" onclick="sndStop()">■ إيقاف</button></div>
<label class="b alt" style="display:block;text-align:center;cursor:pointer;margin-top:10px">${s.custom ? "تغيير ملف الأذان" : "اختيار ملف أذان من جهازك"}<input type="file" accept="audio/*" hidden onchange="sndFile(this)"></label>
${s.custom ? `<div class="mu">الملف الحالي: ${esc(s.custom)} · <a href="#settings" onclick="sndDel();return false">حذف</a></div>` : ""}
<div class="mu">يعمل الصوت والتطبيق مفتوح، وعلى iPhone يتبع زر الصمت. عند إغلاق التطبيق يُستعمل صوت إشعار الجهاز.</div></div>`;
}

/* تنبيهات التقويم: تعمل حتى والتطبيق مغلق، لأن تقويم الهاتف هو الذي ينبّه */
function calCard() {
  return `<div class="card"><h2>تنبيهات والتطبيق مغلق</h2><button type="button" class="b" onclick="calFile()">إضافة أوقات 30 يومًا إلى التقويم</button><div class="mu">يضيف الصلوات الخمس لمدينة <b>${esc(city().n)}</b> إلى تقويم هاتفك مع تنبيه عند كل وقت. أعد الإضافة بعد شهر، أو إذا غيّرت المدينة أو طريقة الحساب.</div></div>`;
}
function calFile() {
  const z = ts => new Date(ts).toISOString().replace(/[-:]/g, "").replace(/\.\d+/, ""), now = parts(Date.now(), tzn()), id = `${city().lat},${city().lng}`;
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Salati//AR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
  for (let i = 0; i < 30; i++) {
    const d = new Date(Date.UTC(now.year, now.month - 1, now.day + i)), t = calc(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
    for (const [k, nm] of P) {
      if (k === "sunrise" || isNaN(t[k]) || t[k] < Date.now()) continue;
      L.push("BEGIN:VEVENT", `UID:${d.toISOString().slice(0, 10)}-${k}-${id}@salati`, "DTSTAMP:" + z(Date.now()), "DTSTART:" + z(t[k]), "DTEND:" + z(t[k] + 6e5),
        "SUMMARY:🕌 صلاة " + nm, "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:حان وقت صلاة " + nm, "TRIGGER:PT0M", "END:VALARM", "END:VEVENT");
    }
  }
  L.push("END:VCALENDAR");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([L.join("\r\n")], { type: "text/calendar;charset=utf-8" }));
  a.download = "salati.ics"; document.body.appendChild(a); a.click(); a.remove();
  toast("تم تجهيز ملف التقويم ✅ اختر «إضافة الكل»");
}

/* تنزيل ملف التعريف: يضيف أيقونة صلاتي إلى الشاشة الرئيسية (مخفي داخل التطبيق المثبّت) */
function appCard() {
  if (navigator.standalone || matchMedia("(display-mode: standalone)").matches) return "";
  return `<div class="card"><h2>تطبيق الآيفون</h2><a class="b" style="display:block;text-align:center;text-decoration:none;padding:12px;border-radius:12px;background:linear-gradient(135deg,var(--g2),var(--g));color:#fff;font-weight:700;margin-bottom:10px" href="Salati.mobileconfig">تنزيل ملف التعريف</a><div class="mu">اضغط «السماح»، ثم افتح الإعدادات ← «تم تنزيل ملف التعريف» ← «تثبيت». افتح الموقع من Safari.</div></div>`;
}

/* ===== التشغيل: يجب أن يكون في آخر الملف بعد تعريف كل الثوابت ===== */
addEventListener("hashchange", route);
if (S.theme)
    document.documentElement.dataset.theme = S.theme;
try {
    route();
    setInterval(tick, 1000);
    tick();
}
catch (e) {
    $("#app").innerHTML = "<div class='card err'>تعذّر حساب المواقيت. يرجى تحديث الصفحة.</div>";
}
