/* ============================================================
   إعدادات الدعوة — كل البيانات القابلة للتبديل في مكان واحد
   ============================================================ */
const CONFIG = {
  groom: "يوسف",
  bride: "ليلى",
  // موعد الحفل (بتوقيت القاهرة)
  dateISO: "2027-06-18T19:00:00+02:00",
  dateText: "الجمعة ١٨ يونيو ٢٠٢٧ — ٧:٠٠ إلى ١١:٠٠ مساءً",
  hall: "قاعة اللؤلؤة — فندق النيل جراند",
  address: "كورنيش النيل، جاردن سيتي، القاهرة",
  mapsQuery: "Garden City Cairo",
  // رقم واتساب العروسين لاستقبال ردود الحضور (يُستبدل بالرقم الحقيقي عند الاستخدام)
  coupleWhatsApp: "2010XXXXXXXX",
  // رابط Google Apps Script لاستقبال الردود في Google Sheets (اختياري — اتركه فارغًا لتعطيله)
  sheetsEndpoint: "",
};

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const toAr = (n, pad = 2) => String(n).padStart(pad, "0").replace(/\d/g, (d) => AR_DIGITS[d]);

/* ---------- اسم الضيف من الرابط ?guest= ---------- */
const guest = new URLSearchParams(location.search).get("guest");
if (guest) {
  $("#introGuest").hidden = false;
  $("#introGuestName").textContent = guest;
  $("#heroGuest").hidden = false;
  $("#heroGuestName").textContent = guest;
  $("#fName").value = guest;
}

/* ---------- العدّ التنازلي ---------- */
const target = new Date(CONFIG.dateISO).getTime();
const cd = { d: $("#cdD"), h: $("#cdH"), m: $("#cdM"), s: $("#cdS") };
function setCd(el, val) {
  const txt = toAr(val);
  if (el.textContent !== txt) {
    el.textContent = txt;
    el.classList.remove("tick");
    void el.offsetWidth;
    el.classList.add("tick");
  }
}
function tickCountdown() {
  let diff = Math.max(0, target - Date.now());
  const d = Math.floor(diff / 864e5);
  const h = Math.floor(diff / 36e5) % 24;
  const m = Math.floor(diff / 6e4) % 60;
  const s = Math.floor(diff / 1e3) % 60;
  setCd(cd.d, d); setCd(cd.h, h); setCd(cd.m, m); setCd(cd.s, s);
}
tickCountdown();
setInterval(tickCountdown, 1000);

/* ---------- الموسيقى ---------- */
const music = $("#bgMusic");
const musicBtn = $("#musicBtn");
let musicWanted = false;
async function playMusic() {
  try {
    await music.play();
    musicWanted = true;
    musicBtn.classList.add("playing");
    musicBtn.setAttribute("aria-pressed", "true");
  } catch { /* المتصفح منع التشغيل — يبقى الزر متاحًا */ }
}
function stopMusic() {
  music.pause();
  musicWanted = false;
  musicBtn.classList.remove("playing");
  musicBtn.setAttribute("aria-pressed", "false");
}
musicBtn.addEventListener("click", () => (music.paused ? playMusic() : stopMusic()));

/* ---------- فتح المظروف ---------- */
const intro = $("#intro");
const envelope = $("#envelope");
const params = new URLSearchParams(location.search);
function dismissIntro(instant = false) {
  if (instant) intro.style.transition = "none";
  intro.classList.add("gone");
  document.body.classList.remove("locked");
  sessionStorage.setItem("wi-opened", "1");
}
function openInvitation() {
  if (envelope.classList.contains("open")) return;
  envelope.classList.add("open");
  playMusic();
  setTimeout(() => dismissIntro(), 1500);
}
if (params.get("open") === "1" || sessionStorage.getItem("wi-opened")) {
  dismissIntro(true);
} else {
  document.body.classList.add("locked");
}
$("#openBtn").addEventListener("click", openInvitation);
$("#sealBtn").addEventListener("click", openInvitation);

/* ---------- إضافة إلى التقويم ---------- */
function icsDate(iso) { return new Date(iso).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z"; }
$("#calBtn").addEventListener("click", () => {
  const start = new Date(CONFIG.dateISO);
  const end = new Date(start.getTime() + 4 * 36e5);
  const title = `حفل زفاف ${CONFIG.groom} و${CONFIG.bride}`;
  const details = `نتشرف بحضوركم حفل الزفاف. القاعة: ${CONFIG.hall}، ${CONFIG.address}`;
  const menu = document.createElement("div");
  menu.className = "cal-menu";
  menu.innerHTML = `
    <a href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${icsDate(start.toISOString())}/${icsDate(end.toISOString())}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(CONFIG.hall + "، " + CONFIG.address)}" target="_blank" rel="noopener">Google Calendar</a>
    <button type="button">تنزيل ملف التقويم (.ics)</button>`;
  menu.querySelector("button").addEventListener("click", () => {
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedding Invite//AR", "BEGIN:VEVENT",
      `UID:${Date.now()}@wedding-invite`, `DTSTAMP:${icsDate(new Date().toISOString())}`,
      `DTSTART:${icsDate(start.toISOString())}`, `DTEND:${icsDate(end.toISOString())}`,
      `SUMMARY:${title}`, `DESCRIPTION:${details}`, `LOCATION:${CONFIG.hall}، ${CONFIG.address}`,
      "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = "wedding-invite.ics";
    a.click();
    URL.revokeObjectURL(a.href);
    menu.remove();
  });
  document.body.appendChild(menu);
  const r = $("#calBtn").getBoundingClientRect();
  menu.style.top = r.bottom + window.scrollY + 8 + "px";
  menu.style.insetInlineStart = Math.max(8, r.left + window.scrollX) + "px";
  setTimeout(() => document.addEventListener("click", function h(e) {
    if (!menu.contains(e.target)) { menu.remove(); document.removeEventListener("click", h); }
  }), 0);
});

/* ---------- نموذج تأكيد الحضور ---------- */
const form = $("#rsvpForm");
const attendRadios = $$('input[name="attend"]', form);
attendRadios.forEach((r) => r.addEventListener("change", () => {
  const attending = form.querySelector('input[name="attend"]:checked').value.includes("سأحضر");
  $("#companionsFld").style.display = attending ? "" : "none";
}));
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("#fName").value.trim();
  const nameFld = $("#fName").closest(".fld");
  if (!name) {
    nameFld.classList.add("invalid");
    $("#fName").focus();
    return;
  }
  nameFld.classList.remove("invalid");
  const attend = form.querySelector('input[name="attend"]:checked').value;
  const attending = attend.includes("سأحضر");
  const comp = attending ? $("#fComp").value : "0";
  const phone = $("#fPhone").value.trim();
  const msg = $("#fMsg").value.trim();
  const rsvp = { name, phone, attend, comp, msg, at: new Date().toISOString() };
  const saved = JSON.parse(localStorage.getItem("wi-rsvps") || "[]");
  saved.push(rsvp);
  localStorage.setItem("wi-rsvps", JSON.stringify(saved));
  if (CONFIG.sheetsEndpoint) {
    fetch(CONFIG.sheetsEndpoint, { method: "POST", mode: "no-cors", body: JSON.stringify(rsvp) }).catch(() => {});
  }
  const lines = [
    "تأكيد حضور — حفل زفاف " + CONFIG.groom + " و" + CONFIG.bride,
    "الاسم: " + name,
    "الرد: " + attend,
    ...(attending ? ["عدد المرافقين: " + comp] : []),
    ...(phone ? ["الهاتف: " + phone] : []),
    ...(msg ? ["رسالة: " + msg] : []),
  ];
  $("#waSend").href = `https://wa.me/${CONFIG.coupleWhatsApp}?text=${encodeURIComponent(lines.join("\n"))}`;
  $("#doneTxt").textContent = attending
    ? `سعيدون بحضورك يا ${name}. اضغط الزر التالي لإتمام إرسال ردك إلى العروسين عبر واتساب.`
    : `شكرًا لردك يا ${name}، سنفتقدك. اضغط الزر التالي لإيصال اعتذارك إلى العروسين عبر واتساب.`;
  $("#rsvpDone").hidden = false;
  $("#rsvpDone").scrollIntoView({ behavior: "smooth", block: "center" });
});
$("#editBtn").addEventListener("click", () => { $("#rsvpDone").hidden = true; });

/* ---------- مشاركة عبر واتساب ---------- */
$("#shareBtn").addEventListener("click", async () => {
  const text = `أدعوك لحضور حفل زفاف ${CONFIG.groom} و${CONFIG.bride} — ${CONFIG.dateText}، ${CONFIG.hall}. التفاصيل وتأكيد الحضور هنا: ${location.href.split("?")[0]}`;
  if (navigator.share) {
    try { await navigator.share({ title: document.title, text }); return; } catch { /* أكمل إلى واتساب */ }
  }
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
});

/* ---------- عارض الصور ---------- */
const items = $$(".g-item");
const lb = $("#lightbox"), lbImg = $("#lbImg");
let cur = 0;
function showLb(i) {
  cur = (i + items.length) % items.length;
  lbImg.src = items[cur].dataset.full;
  lb.hidden = false;
  document.body.classList.add("locked");
}
function hideLb() { lb.hidden = true; document.body.classList.remove("locked"); }
items.forEach((b, i) => b.addEventListener("click", () => showLb(i)));
$("#lbClose").addEventListener("click", hideLb);
$("#lbPrev").addEventListener("click", () => showLb(cur - 1));
$("#lbNext").addEventListener("click", () => showLb(cur + 1));
lb.addEventListener("click", (e) => { if (e.target === lb) hideLb(); });
document.addEventListener("keydown", (e) => {
  if (lb.hidden) return;
  if (e.key === "Escape") hideLb();
  if (e.key === "ArrowLeft") showLb(cur + 1);
  if (e.key === "ArrowRight") showLb(cur - 1);
});

/* ---------- ظهور الأقسام ---------- */
if (params.get("noreveal") === "1") document.documentElement.classList.add("noreveal");
const io = new IntersectionObserver((es) => es.forEach((en) => {
  if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
}), { threshold: 0.12 });
$$(".reveal").forEach((el) => io.observe(el));
