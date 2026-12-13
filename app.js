/* ===== Tiếng Trung Hồng An — điều hướng các mục và phiếu đăng ký ===== */

/* Địa chỉ nhận phiếu đăng ký (Google Apps Script / Formspree...).
   Để trống: phiếu sẽ mở email soạn sẵn gửi về hộp thư trung tâm. */
const FORM_ENDPOINT = "";
const CENTER_EMAIL = "ngheantiengtrunghongan@gmail.com";

/* Số điện thoại từng cơ sở: sửa trực tiếp ở ô phone bên dưới (0912345678 là số tạm). */
const BRANCHES = [
  { tinh: "Thanh Hóa", items: [
    { code: "Trụ sở chính", hq: true, addr: "68 Đinh Lễ, Phường Hạc Thành", phone: "0912345678" },
    { code: "CS1", addr: "DV03.25 Shophouse Chợ Cột Đỏ, Phường Sầm Sơn (sau YODY Sầm Sơn)", phone: "0912345678" },
    { code: "CS2", addr: "130 Đường ĐT 510, thôn 1, Lê Lợi, Xã Hoằng Hóa (đối diện Trường Delta)", phone: "0912345678" },
    { code: "CS3", addr: "Lô 49, 50, MBQH 584 KĐT Nam Đông Phát, Phường Quảng Phú", phone: "0912345678" },
    { code: "CS5", addr: "SN 08, TTTM Hoàng Gia, Khu Phố 2, Xã Thiệu Hóa", phone: "0912345678" },
  ]},
  { tinh: "Nghệ An", items: [
    { code: "CS6", addr: "Số 105 Phạm Đình Toái, Phường Vinh Phú", phone: "0965390186" },
    { code: "CS8", addr: "20 Duy Tân B, Phường Trường Vinh", phone: "0839897688" },
    { code: "CS9", addr: "LK31-06 Khu đô thị mới Tecco Vinh Tân, đường Phạm Hồng Sơn, Phường Trường Vinh", phone: "0865988137" },
  ]},
];

/* ---- Danh sách cơ sở (Giới thiệu, Liên hệ, chân trang, ô chọn) ---- */
function branchHtml(withPhone) {
  const tel = p => p.replace(/\D/g, "");
  const fmt = p => tel(p).replace(/^(\d{4})(\d{3})(\d{3})$/, "$1.$2.$3");
  return BRANCHES.map(g => `
    <div class="branch">
      <h3>📍 Tỉnh ${g.tinh}</h3>
      <ol>${g.items.map(b => `<li><b class="${b.hq ? "hq" : ""}">${b.code}</b><span>${b.addr}${withPhone && b.phone
        ? `<br><a class="bphone" href="tel:${tel(b.phone)}">☎ ${fmt(b.phone)}</a>` : ""}</span></li>`).join("")}</ol>
    </div>`).join("");
}
function renderBranches() {
  document.getElementById("branch-list").innerHTML = branchHtml(false);
  document.getElementById("branch-list-2").innerHTML = branchHtml(true);

  document.getElementById("footer-branches").innerHTML = BRANCHES.map(g =>
    `<li><b>${g.tinh}:</b> ${g.items.map(b => b.code).join(" · ")}</li>`).join("") +
    `<li>Trụ sở chính: 68 Đinh Lễ, P. Hạc Thành, Thanh Hóa</li>`;

  const sel = document.getElementById("f-branch");
  BRANCHES.forEach(g => {
    const og = document.createElement("optgroup");
    og.label = g.tinh;
    g.items.forEach(b => { const o = document.createElement("option"); o.textContent = `${b.code} – ${b.addr}`; og.appendChild(o); });
    sel.appendChild(og);
  });
  const o = document.createElement("option"); o.textContent = "Học online / chưa chọn cơ sở"; sel.appendChild(o);
}

/* ---- Điều hướng theo dấu # (vd: #khoa-hoc/dang-ky) ---- */
const PAGES = ["trang-chu", "gioi-thieu", "khoa-hoc", "giao-vien", "doanh-nghiep", "tuyen-dung", "lien-he"];
function route() {
  const [first, sub] = decodeURIComponent(location.hash.slice(1)).split("/");
  let page = PAGES.includes(first) ? first : null;
  let target = sub || null;
  if (!page && first) {               // # trỏ tới một mục bên trong trang (vd #tin-chuyen)
    const el = document.getElementById(first);
    const host = el && el.closest(".page");
    if (host) { page = host.id; target = first; }
  }
  page = page || "trang-chu";
  document.querySelectorAll(".page").forEach(p => p.classList.toggle("active", p.id === page));
  document.querySelectorAll("nav.main a").forEach(a => a.classList.toggle("active", a.dataset.page === page));
  closeMenu();
  const el = target && document.getElementById(target);
  if (el) {
    if (el.tagName === "ARTICLE") { const d = el.querySelector("details"); if (d) d.open = true; }
    requestAnimationFrame(() => {
      const y = el.getBoundingClientRect().top + scrollY - document.querySelector("header.site").offsetHeight - 10;
      scrollTo({ top: y, behavior: "smooth" });
    });
  } else {
    scrollTo({ top: 0 });
  }
  document.title = (page === "trang-chu" ? "" : document.querySelector(`nav.main a[data-page="${page}"]`).textContent + " – ") +
    "Tiếng Trung Hồng An";
}

/* ---- Menu trên điện thoại ---- */
const menuBtn = document.querySelector(".menu-btn");
const nav = document.querySelector("nav.main");
function closeMenu() { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }
menuBtn.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(open));
});

/* ---- Nút "Đăng ký" chọn sẵn khóa học ---- */
document.addEventListener("click", e => {
  const a = e.target.closest("[data-course]");
  if (!a) return;
  const sel = document.getElementById("f-course");
  const want = a.dataset.course;
  [...sel.options].forEach(o => { if (o.textContent === want) sel.value = o.value || o.textContent; });
  if (location.hash === "#khoa-hoc/dang-ky") route();
});

/* ---- Phiếu đăng ký ---- */
const form = document.getElementById("form-dangky");
const okBox = form.querySelector(".ok-box");

function setErr(input, msg) {
  const f = input.closest(".field");
  f.classList.toggle("bad", !!msg);
  f.querySelector(".err").textContent = msg || "";
  return !msg;
}

function validate() {
  const name = form.hoTen, phone = form.soDienThoai, email = form.email, year = form.namSinh;
  let ok = true;
  ok = setErr(name, name.value.trim().length < 2 ? "Vui lòng nhập họ và tên." : "") && ok;
  const digits = phone.value.replace(/[^\d+]/g, "").replace(/^\+84/, "0");
  ok = setErr(phone, /^0\d{9}$/.test(digits) ? "" : "Số điện thoại chưa đúng (gồm 10 chữ số, bắt đầu bằng 0).") && ok;
  ok = setErr(email, email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? "Email chưa đúng định dạng." : "") && ok;
  const y = year.value.trim();
  ok = setErr(year, y && !(/^\d{4}$/.test(y) && +y > 1940 && +y <= new Date().getFullYear()) ? "Năm sinh gồm 4 chữ số, ví dụ 2008." : "") && ok;
  ok = setErr(form.khoaHoc, form.khoaHoc.value ? "" : "Vui lòng chọn khóa học.") && ok;
  ok = setErr(form.coSo, form.coSo.value ? "" : "Vui lòng chọn cơ sở.") && ok;
  return ok;
}

form.addEventListener("input", e => { if (e.target.closest(".field.bad")) setErr(e.target, ""); });

form.addEventListener("submit", async e => {
  e.preventDefault();
  okBox.classList.remove("show");
  if (!validate()) { form.querySelector(".field.bad input, .field.bad select").focus(); return; }

  const data = Object.fromEntries(new FormData(form));
  data.thoiDiemGui = new Date().toLocaleString("vi-VN");
  const btn = form.querySelector("button[type=submit]");

  if (FORM_ENDPOINT) {
    btn.disabled = true; btn.textContent = "Đang gửi…";
    try {
      const r = await fetch(FORM_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(data) });
      if (!r.ok) throw new Error();
      okBox.innerHTML = `<b>🎉 Cảm ơn ${escapeHtml(data.hoTen)}!</b><br>Hồng An đã nhận phiếu đăng ký và sẽ gọi lại cho bạn qua số ${escapeHtml(data.soDienThoai)} sớm nhất.`;
      okBox.classList.add("show");
      form.reset();
    } catch {
      okBox.innerHTML = `Rất tiếc, chưa gửi được phiếu do lỗi kết nối. Bạn vui lòng thử lại hoặc gọi <a href="tel:0964290891">0964.290.891</a> để đăng ký trực tiếp.`;
      okBox.classList.add("show");
    } finally {
      btn.disabled = false; btn.textContent = "Gửi đăng ký";
    }
    return;
  }

  // Chưa có máy nhận phiếu: soạn sẵn email gửi về trung tâm
  const lines = [
    "PHIẾU ĐĂNG KÝ KHÓA HỌC – TIẾNG TRUNG HỒNG AN", "",
    `Họ và tên: ${data.hoTen}`, `Số điện thoại: ${data.soDienThoai}`, `Email: ${data.email || "-"}`,
    `Năm sinh: ${data.namSinh || "-"}`, `Khóa học: ${data.khoaHoc}`, `Cơ sở: ${data.coSo}`,
    `Hình thức: ${data.hinhThuc}`, `Thời gian có thể học: ${data.thoiGian || "-"}`, `Ghi chú: ${data.ghiChu || "-"}`,
  ];
  const href = `mailto:${CENTER_EMAIL}?subject=${encodeURIComponent("Đăng ký khóa học – " + data.hoTen)}&body=${encodeURIComponent(lines.join("\n"))}`;
  okBox.innerHTML = `<b>Còn một bước nữa!</b><br>Bấm nút dưới đây để gửi phiếu qua email cho Hồng An, hoặc gọi <a href="tel:0964290891">0964.290.891</a> để đăng ký ngay.<br><a class="btn btn-green" style="margin-top:10px" href="${href}">✉️ Gửi phiếu qua email</a>`;
  okBox.classList.add("show");
  location.href = href;
});

function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

renderBranches();
addEventListener("hashchange", route);
route();
