// ===== ตั้งค่าพรรค: แก้ตรงนี้ =====
const CONFIG = {
  partyName: "ชื่อพรรคของคุณ",
  number: "1",                      // หมายเลขผู้สมัคร
  slogan: "เสียงของนักเรียนทุกคนมีความหมาย",
  why: "เพราะเราเชื่อว่าเสียงของนักเรียนทุกคนสำคัญ เราจึงรวมคนจากหลายความถนัดมาทำนโยบายที่ทำได้จริง",
  marquee: ["ฟังทุกเสียง", "โปร่งใส", "ทำได้จริง", "เพื่อนักเรียน"],
};
const DEPARTMENTS = ["คณะบริหารสูงสุด", "ฝ่ายบริหาร", "ฝ่ายกิจกรรม", "ฝ่ายวิชาการ", "ฝ่ายการเงิน",
  "ฝ่ายประชาสัมพันธ์", "ฝ่ายเลขานุการ", "ฝ่ายกีฬา", "ฝ่ายสวัสดิการ"];
const ROLES = ["ประธานพรรค", "รองประธานพรรค", "กรรมการ"];

// ===== เครื่องมือ =====
const $ = (s) => document.querySelector(s);
const app = $("#app");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nl2br = (s) => esc(s).replace(/\n/g, "<br>");
async function api(path, opts = {}) {
  const res = await fetch(path, opts);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.message || "เกิดข้อผิดพลาด");
  return body.data;
}
const fullName = (m) => `${m.firstName} ${m.lastName || ""}`.trim();
const avatar = (m, cls) => m.image_url
  ? `<img src="${esc(m.image_url)}" alt="${esc(fullName(m))}" class="${cls} object-cover">`
  : `<div class="${cls} bg-red-100 text-red-500 flex items-center justify-center text-4xl font-black">${esc((m.nickname || m.firstName)[0])}</div>`;

function openModal(html) {
  const m = $("#modal");
  m.innerHTML = `<div class="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden fade-up" onclick="event.stopPropagation()">${html}</div>`;
  m.classList.remove("hidden");
  m.onclick = closeModal;
}
function closeModal() { $("#modal").classList.add("hidden"); }
const modalHeader = (title) => `
  <div class="bg-red-600 p-6 flex items-center justify-between">
    <h2 class="text-xl font-black text-white">${esc(title)}</h2>
    <button onclick="closeModal()" class="bg-white/20 hover:bg-white/30 w-9 h-9 rounded-full text-white">✕</button>
  </div>`;

// ===== หน้าแรก =====
async function pageHome() {
  const [members, policies] = await Promise.all([api("/api/students/list"), api("/api/policies")]);
  const leader = members.find((m) => m.role === "ประธานพรรค") || members[0];
  const expCount = members.reduce((n, m) => n + (m.experience?.length || 0), 0);
  const words = [...CONFIG.marquee, ...CONFIG.marquee].map((w) => `<span class="mx-8">${esc(w)} ✦</span>`).join("");
  app.innerHTML = `<div class="page">
    <section class="relative overflow-hidden bg-dots">
      <div class="aura -top-20 -left-20"></div><div class="aura bottom-0 right-0"></div>
      <div class="relative max-w-6xl mx-auto px-4 py-20 md:py-28 grid md:grid-cols-2 gap-10 items-center">
        <div>
          <p class="inline-block bg-red-50 text-red-600 rounded-full px-4 py-1 text-sm font-medium mb-6">เบอร์ ${esc(CONFIG.number)} · เลือกตั้งสภานักเรียน</p>
          <h1 class="text-5xl md:text-7xl font-black leading-tight">พรรค<br><span class="text-red-600">${esc(CONFIG.partyName)}</span></h1>
          <p class="text-outline text-3xl md:text-4xl font-black mt-2">No. ${esc(CONFIG.number)}</p>
          <p class="text-lg text-gray-500 mt-6">${esc(CONFIG.slogan)}</p>
          <div class="flex flex-wrap gap-3 mt-8">
            <a href="#/policies" class="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-full font-bold shadow-lg shadow-red-200">อ่านนโยบาย →</a>
            <a href="#/members" class="border-2 border-red-600 text-red-600 hover:bg-red-50 px-6 py-3 rounded-full font-bold">รู้จักสมาชิก</a>
          </div>
        </div>
        ${leader ? `<a href="#/members/${leader.id}" class="float block mx-auto w-72">
          <div class="bg-white rounded-3xl p-4 shadow-2xl shadow-red-100 border border-red-50">
            ${avatar(leader, "w-full aspect-[3/4] rounded-2xl")}
            <p class="mt-4 text-sm text-red-600 font-bold">${esc(leader.role)}</p>
            <p class="text-xl font-black">${esc(fullName(leader))}</p>
            <p class="text-gray-400 text-sm">${esc(leader.nickname || "")} · ${esc(leader.classroom || "")}</p>
          </div></a>` : ""}
      </div>
    </section>

    <div class="bg-red-600 text-white py-4 overflow-hidden text-xl font-bold"><div class="marquee">${words}</div></div>

    <section class="max-w-6xl mx-auto px-4 py-16 grid grid-cols-3 gap-4 text-center">
      ${[["นโยบายหลัก", policies.length, "ข้อ"], ["สมาชิกในพรรค", members.length, "คน"], ["ประสบการณ์", expCount, "งาน"]]
        .map(([l, n, u]) => `<div class="rounded-3xl bg-red-50 p-6"><p class="text-4xl md:text-6xl font-black text-red-600" data-count="${n}">0</p>
          <p class="text-gray-600 mt-2">${l} <span class="text-gray-400">${u}</span></p></div>`).join("")}
    </section>

    <section class="max-w-4xl mx-auto px-4 pb-20 text-center">
      <h2 class="text-4xl font-black">ทำไมต้อง <span class="text-red-600">${esc(CONFIG.partyName)}</span>?</h2>
      <p class="text-gray-500 mt-6 text-lg leading-relaxed">${esc(CONFIG.why)}</p>
    </section>
  </div>`;
  // ตัวเลขนับขึ้น
  document.querySelectorAll("[data-count]").forEach((el) => {
    const target = +el.dataset.count; let n = 0;
    const step = () => { n = Math.min(target, n + Math.ceil(target / 30) || 1); el.textContent = n; if (n < target) requestAnimationFrame(step); };
    step();
  });
}

// ===== นโยบาย =====
async function pagePolicies(dept = "ทั้งหมด") {
  const policies = await api("/api/policies");
  const depts = ["ทั้งหมด", ...new Set(policies.map((p) => p.department))];
  const shown = dept === "ทั้งหมด" ? policies : policies.filter((p) => p.department === dept);
  window._policies = policies;
  app.innerHTML = `<div class="page max-w-6xl mx-auto px-4 py-16">
    <h1 class="text-5xl font-black">นโยบาย<span class="text-red-600">พรรค</span></h1>
    <div class="flex gap-2 overflow-x-auto py-6">
      ${depts.map((d) => `<button onclick="pagePolicies('${esc(d)}')" class="shrink-0 px-4 py-2 rounded-full border ${d === dept ? "bg-red-600 text-white border-red-600" : "border-gray-200 hover:border-red-300"}">${esc(d)}</button>`).join("")}
    </div>
    <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      ${shown.map((p) => `<button onclick="showPolicy(${p.id})" class="text-left bg-white border border-gray-100 hover:border-red-200 hover:shadow-xl hover:-translate-y-1 transition rounded-3xl p-6">
        <p class="text-xs text-red-500 font-bold">${esc(p.department)}</p>
        <h3 class="text-xl font-bold mt-2">${esc(p.title)}</h3>
        <p class="text-gray-500 mt-2 line-clamp-2">${esc(p.description)}</p>
        <p class="text-red-600 text-sm font-bold mt-4">อ่านเพิ่มเติม →</p></button>`).join("") || `<p class="text-gray-400">ยังไม่มีนโยบาย</p>`}
    </div></div>`;
}
function showPolicy(id) {
  const p = window._policies.find((x) => x.id === id);
  openModal(`${modalHeader(p.title)}<div class="p-6"><p class="text-sm text-red-500 font-bold mb-2">${esc(p.department)}</p>
    <p class="text-gray-600 leading-relaxed">${nl2br(p.description)}</p>
    <button onclick="closeModal()" class="mt-6 w-full bg-red-600 text-white py-3 rounded-full font-bold">เข้าใจแล้ว</button></div>`);
}

// ===== สมาชิก =====
async function pageMembers(dept = "ทั้งหมด") {
  const members = await api("/api/students/list");
  const depts = ["ทั้งหมด", ...new Set(members.map((m) => m.department).filter(Boolean))];
  const shown = dept === "ทั้งหมด" ? members : members.filter((m) => m.department === dept);
  app.innerHTML = `<div class="page max-w-6xl mx-auto px-4 py-16">
    <h1 class="text-5xl font-black">สมาชิก<span class="text-red-600">ในพรรค</span></h1>
    <div class="flex gap-2 overflow-x-auto py-6">
      ${depts.map((d) => `<button onclick="pageMembers('${esc(d)}')" class="shrink-0 px-4 py-2 rounded-full border ${d === dept ? "bg-red-600 text-white border-red-600" : "border-gray-200 hover:border-red-300"}">${esc(d)}</button>`).join("")}
    </div>
    <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      ${shown.map((m) => `<a href="#/members/${m.id}" class="group bg-white rounded-3xl overflow-hidden border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition">
        <div class="overflow-hidden">${avatar(m, "w-full aspect-[3/4] group-hover:scale-105 transition")}</div>
        <div class="p-4"><p class="text-xs text-red-500 font-bold">${esc(m.role || "")}</p>
        <p class="font-bold">${esc(fullName(m))}</p><p class="text-sm text-gray-400">${esc(m.nickname || "")} · ${esc(m.classroom || "")}</p></div></a>`).join("")
        || `<p class="text-gray-400">ไม่พบสมาชิกในฝ่ายนี้</p>`}
    </div></div>`;
}

async function pageMember(id) {
  const m = await api(`/api/students/${id}`);
  app.innerHTML = `<div class="page max-w-5xl mx-auto px-4 py-16">
    <a href="#/members" class="text-red-600 font-bold">← กลับหน้ารวมสมาชิก</a>
    <div class="grid md:grid-cols-[320px_1fr] gap-10 mt-8">
      <div>${avatar(m, "w-full aspect-[3/4] rounded-3xl shadow-2xl shadow-red-100")}</div>
      <div>
        <p class="text-red-600 font-bold">${esc(m.role || "สมาชิก")} · ${esc(m.department || "ไม่ระบุฝ่าย")}</p>
        <h1 class="text-4xl font-black mt-2">${esc(fullName(m))}</h1>
        <p class="text-gray-400 mt-1">ชื่อเล่น ${esc(m.nickname || "-")} · ห้อง ${esc(m.classroom || "-")}</p>
        <h2 class="text-2xl font-black mt-10">เกี่ยวกับฉัน</h2>
        <p class="text-gray-600 mt-3 leading-relaxed">${m.bio ? nl2br(m.bio) : "ไม่มีข้อมูลแนะนำตัว"}</p>
        <h2 class="text-2xl font-black mt-10">ประสบการณ์<span class="text-red-600">การทำงาน</span></h2>
        <ol class="mt-4 border-l-2 border-red-100 space-y-6">
          ${(m.experience || []).map((e) => `<li class="pl-6 relative"><span class="absolute -left-[7px] top-2 w-3 h-3 rounded-full bg-red-600"></span>
            <p class="text-sm text-red-500 font-bold">${esc(e.year)}</p><p class="font-bold">${esc(e.title)}</p>
            <p class="text-gray-500">${nl2br(e.description || "ไม่มีรายละเอียด")}</p></li>`).join("") || `<li class="pl-6 text-gray-400">ไม่มีข้อมูลประสบการณ์</li>`}
        </ol>
      </div>
    </div></div>`;
}

// ===== Admin =====
let token = sessionStorage.getItem("adminToken");
const authHeader = () => ({ Authorization: `Bearer ${token}` });

async function pageAdmin(tab = "members") {
  if (!token) {
    app.innerHTML = `<div class="page min-h-[70vh] flex items-center justify-center px-4">
      <form id="login" class="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full border-t-4 border-red-600">
        <h1 class="text-2xl font-black mb-6">เข้าสู่ระบบ Admin</h1>
        <input name="t" type="password" placeholder="Admin token" class="w-full border rounded-xl px-4 py-3">
        <p id="loginErr" class="text-red-600 text-sm mt-2"></p>
        <button class="mt-4 w-full bg-red-600 text-white py-3 rounded-xl font-bold">เข้าสู่ระบบ</button></form></div>`;
    $("#login").onsubmit = async (e) => {
      e.preventDefault();
      token = e.target.t.value.trim();
      const res = await fetch("/check-auth", { headers: authHeader() });
      if (res.ok) { sessionStorage.setItem("adminToken", token); pageAdmin(); }
      else { token = null; $("#loginErr").textContent = "token ไม่ถูกต้อง"; }
    };
    return;
  }
  const tabs = { members: "สมาชิก", policies: "นโยบาย", announcements: "ประกาศ" };
  app.innerHTML = `<div class="page max-w-6xl mx-auto px-4 py-12">
    <div class="flex flex-wrap items-center gap-2 mb-8">
      ${Object.entries(tabs).map(([k, v]) => `<button onclick="pageAdmin('${k}')" class="px-4 py-2 rounded-full ${k === tab ? "bg-red-600 text-white" : "bg-gray-100"}">${v}</button>`).join("")}
      <button onclick="sessionStorage.removeItem('adminToken'); token=null; pageAdmin()" class="ml-auto text-sm text-gray-400">ออกจากระบบ</button>
    </div><div id="adminBody"></div></div>`;
  await { members: adminMembers, policies: adminPolicies, announcements: adminAnnouncements }[tab]();
}

const input = (name, label, v = "", type = "text") =>
  `<label class="block text-sm text-gray-500">${label}<input name="${name}" type="${type}" value="${esc(v)}" class="mt-1 w-full border rounded-xl px-3 py-2 text-gray-900"></label>`;
const select = (name, label, opts, v) =>
  `<label class="block text-sm text-gray-500">${label}<select name="${name}" class="mt-1 w-full border rounded-xl px-3 py-2 text-gray-900">${opts.map((o) => `<option ${o === v ? "selected" : ""}>${esc(o)}</option>`).join("")}</select></label>`;
const textarea = (name, label, v = "") =>
  `<label class="block text-sm text-gray-500">${label}<textarea name="${name}" rows="3" class="mt-1 w-full border rounded-xl px-3 py-2 text-gray-900">${esc(v)}</textarea></label>`;
const delBtn = (fn) => `<button onclick="${fn}" class="text-sm text-red-600 hover:underline">ลบ</button>`;

async function adminDelete(path, tab) {
  if (!confirm("ยืนยันการลบ?")) return;
  await api(path, { method: "DELETE", headers: authHeader() });
  pageAdmin(tab);
}

async function adminMembers() {
  const members = await api("/api/students/list");
  window._members = members;
  $("#adminBody").innerHTML = `
    <button onclick="memberForm()" class="bg-red-600 text-white px-5 py-2 rounded-full font-bold mb-6">+ เพิ่มสมาชิก</button>
    <div class="space-y-2">${members.map((m) => `<div class="flex items-center gap-4 bg-gray-50 rounded-2xl p-3">
      ${avatar(m, "w-12 h-12 rounded-xl text-base")}<div class="flex-1"><p class="font-bold">${esc(fullName(m))}</p>
      <p class="text-sm text-gray-400">${esc(m.role)} · ${esc(m.department)} · ${esc(m.classroom)}</p></div>
      <button onclick="memberForm(${m.id})" class="text-sm hover:underline">แก้ไข</button>${delBtn(`adminDelete('/api/students/${m.id}','members')`)}</div>`).join("")}</div>`;
}

function memberForm(id) {
  const m = window._members.find((x) => x.id === id) || { experience: [] };
  const expRow = (e = {}) => `<div class="exp grid grid-cols-[80px_1fr] gap-2 border rounded-xl p-2">
    <input placeholder="ปี" value="${esc(e.year)}" class="border rounded-lg px-2 py-1" data-k="year">
    <input placeholder="หัวข้อ" value="${esc(e.title)}" class="border rounded-lg px-2 py-1" data-k="title">
    <textarea placeholder="รายละเอียด" class="col-span-2 border rounded-lg px-2 py-1" data-k="description">${esc(e.description)}</textarea></div>`;
  window._expRow = expRow;
  openModal(`${modalHeader(id ? "แก้ไขสมาชิก" : "เพิ่มสมาชิก")}
    <form id="mForm" class="p-6 space-y-3 max-h-[70vh] overflow-y-auto">
      <div class="grid grid-cols-2 gap-3">${input("firstName", "ชื่อ", m.firstName)}${input("lastName", "นามสกุล", m.lastName)}
      ${input("nickname", "ชื่อเล่น", m.nickname)}${input("classroom", "ห้อง (เช่น ม.5/1)", m.classroom)}
      ${select("department", "ฝ่าย", DEPARTMENTS, m.department)}${select("role", "บทบาท", ROLES, m.role)}</div>
      ${input("sort_order", "ลำดับการแสดง (น้อยขึ้นก่อน)", m.sort_order ?? 100, "number")}
      ${textarea("bio", "แนะนำตัว", m.bio)}
      <label class="block text-sm text-gray-500">รูป<input name="image" type="file" accept="image/*" class="mt-1 block"></label>
      <p class="text-sm text-gray-500">ประสบการณ์</p><div id="exps" class="space-y-2">${m.experience.map(expRow).join("")}</div>
      <button type="button" onclick="$('#exps').insertAdjacentHTML('beforeend', _expRow())" class="text-sm text-red-600">+ เพิ่มประสบการณ์</button>
      <button class="w-full bg-red-600 text-white py-3 rounded-xl font-bold">บันทึก</button></form>`);
  $("#mForm").onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    if (!fd.get("image").size) fd.delete("image");
    const exp = [...document.querySelectorAll(".exp")].map((r) =>
      Object.fromEntries([...r.querySelectorAll("[data-k]")].map((i) => [i.dataset.k, i.value.trim()])))
      .filter((x) => x.title);
    fd.set("experience", JSON.stringify(exp));
    try {
      await api(id ? `/api/students/${id}` : "/api/students", { method: id ? "PUT" : "POST", headers: authHeader(), body: fd });
      closeModal(); pageAdmin("members");
    } catch (err) { alert(err.message); }
  };
}

async function adminPolicies() {
  const policies = await api("/api/policies");
  $("#adminBody").innerHTML = `
    <form id="pForm" class="grid md:grid-cols-[200px_1fr] gap-3 bg-gray-50 rounded-2xl p-4 mb-6">
      ${select("department", "ฝ่าย", DEPARTMENTS.slice(1))}${input("title", "ชื่อนโยบาย")}
      <div class="md:col-span-2">${textarea("description", "รายละเอียด")}</div>
      <button class="md:col-span-2 bg-red-600 text-white py-2 rounded-xl font-bold">+ เพิ่มนโยบาย</button></form>
    <div class="space-y-2">${policies.map((p) => `<div class="flex items-start gap-4 bg-gray-50 rounded-2xl p-3">
      <div class="flex-1"><p class="text-xs text-red-500">${esc(p.department)}</p><p class="font-bold">${esc(p.title)}</p></div>
      ${delBtn(`adminDelete('/api/policies/${p.id}','policies')`)}</div>`).join("")}</div>`;
  $("#pForm").onsubmit = async (e) => {
    e.preventDefault();
    try {
      await api("/api/policies", { method: "POST", headers: { ...authHeader(), "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(e.target))) });
      pageAdmin("policies");
    } catch (err) { alert(err.message); }
  };
}

async function adminAnnouncements() {
  const list = await api("/api/announcements");
  $("#adminBody").innerHTML = `
    <form id="aForm" class="space-y-3 bg-gray-50 rounded-2xl p-4 mb-6">
      <p class="text-sm text-gray-500">ประกาศจะเด้งขึ้นครั้งแรกที่นักเรียนเปิดเว็บ</p>
      ${input("title", "หัวข้อ")}${textarea("content", "เนื้อหา")}
      <label class="block text-sm text-gray-500">รูป (ไม่บังคับ)<input name="image" type="file" accept="image/*" class="mt-1 block"></label>
      <button class="w-full bg-red-600 text-white py-2 rounded-xl font-bold">+ โพสต์ประกาศ</button></form>
    <div class="space-y-2">${list.map((a) => `<div class="flex items-start gap-4 bg-gray-50 rounded-2xl p-3">
      <div class="flex-1"><p class="font-bold">${esc(a.title)}</p><p class="text-sm text-gray-400">${esc(a.created_at)}</p></div>
      ${delBtn(`adminDelete('/api/announcements/${a.id}','announcements')`)}</div>`).join("")}</div>`;
  $("#aForm").onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    if (!fd.get("image").size) fd.delete("image");
    try { await api("/api/announcements", { method: "POST", headers: authHeader(), body: fd }); pageAdmin("announcements"); }
    catch (err) { alert(err.message); }
  };
}

// ===== ป๊อปอัปประกาศ (แสดงครั้งเดียวต่อการเปิดเว็บ) =====
async function showAnnouncements() {
  if (sessionStorage.getItem("seenAnnouncements")) return;
  const list = await api("/api/announcements").catch(() => []);
  if (!list.length) return;
  sessionStorage.setItem("seenAnnouncements", "1");
  openModal(`${modalHeader("ประกาศสำคัญ")}<div class="max-h-[70vh] overflow-y-auto p-6 space-y-8">
    ${list.map((a) => `<div class="border-b border-gray-100 last:border-0 pb-6">
      ${a.image_url ? `<img src="${esc(a.image_url)}" class="rounded-2xl mb-4 w-full">` : ""}
      <h3 class="text-lg font-bold">${esc(a.title)}</h3><p class="text-gray-600 text-sm mt-2">${nl2br(a.content)}</p>
      <p class="text-xs text-gray-400 mt-3">${new Date(a.created_at.replace(" ", "T") + "Z").toLocaleString("th-TH", { dateStyle: "long", timeStyle: "short" })}</p></div>`).join("")}
    </div><div class="p-4 bg-gray-50 text-center"><button onclick="closeModal()" class="bg-red-600 text-white px-8 py-2 rounded-full font-bold">รับทราบ</button></div>`);
}

// ===== หิมะ/อนุภาคพื้นหลัง =====
function snow() {
  const c = $("#snow"), ctx = c.getContext("2d");
  const resize = () => { c.width = innerWidth; c.height = innerHeight; };
  resize(); addEventListener("resize", resize);
  const flakes = Array.from({ length: 40 }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: 1 + Math.random() * 3, s: .3 + Math.random() }));
  (function tick() {
    ctx.clearRect(0, 0, c.width, c.height); ctx.fillStyle = "#fca5a5";
    for (const f of flakes) {
      f.y += f.s; f.x += Math.sin(f.y / 40) * .4;
      if (f.y > c.height) { f.y = -5; f.x = Math.random() * c.width; }
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill();
    }
    requestAnimationFrame(tick);
  })();
}

// ===== Router =====
async function route() {
  const hash = location.hash.slice(1) || "/";
  document.querySelectorAll(".nav").forEach((a) => {
    const on = a.getAttribute("href") === "#" + hash || (hash.startsWith("/members") && a.getAttribute("href") === "#/members");
    a.className = `nav px-4 py-2 rounded-full ${on ? "bg-red-600 text-white" : "hover:bg-red-50"}`;
  });
  $("#menu").classList.add("hidden");
  closeModal();
  scrollTo(0, 0);
  try {
    const m = hash.match(/^\/members\/(\d+)$/);
    if (m) await pageMember(m[1]);
    else if (hash === "/policies") await pagePolicies();
    else if (hash === "/members") await pageMembers();
    else if (hash === "/admin") await pageAdmin();
    else await pageHome();
  } catch (e) {
    app.innerHTML = `<p class="text-center py-32 text-gray-400">${esc(e.message)}</p>`;
  }
}

document.title = `พรรค${CONFIG.partyName}`;
document.querySelectorAll("[data-party-name]").forEach((el) => (el.textContent = CONFIG.partyName));
$("#menuBtn").onclick = () => $("#menu").classList.toggle("hidden");
addEventListener("hashchange", route);
route(); showAnnouncements(); snow();
