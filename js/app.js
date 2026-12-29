// Menu, hộp chọn món, giỏ hàng, liên hệ, cuộn mượt
(() => {
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const S = SHOP, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const money = n => (n * 1000).toLocaleString("vi-VN") + "đ";
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]));
const all = Object.entries(MENU).flatMap(([cat, a]) => a.map(d => ({ ...d, cat, image: (SLIDES.find(s => s.item === d.name) || {}).image || img(CATS[cat][1]) })));
const find = n => all.find(d => d.name === n);

["address","hours"].forEach(k => $$(".js-" + k).forEach(e => e.textContent = S[k]));
$$(".js-phone").forEach(a => { a.textContent = S.phone; a.href = "tel:" + S.phone; });
$$(".js-call").forEach(a => a.href = "tel:" + S.phone);
$$(".js-email").forEach(a => { a.textContent = S.email; a.href = "mailto:" + S.email; });
$$(".js-fb").forEach(a => a.href = S.facebook);
$$(".js-zalo").forEach(a => a.href = "https://zalo.me/" + S.zalo);
$("#map").src = "https://maps.google.com/maps?output=embed&q=" + encodeURIComponent(S.mapQuery);

let toastT;
const toast = m => { const t = $("#toast"); t.textContent = m; t.classList.add("is-show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("is-show"), 2600); };

/* Cuộn mượt */
gsap.registerPlugin(ScrollTrigger);
const lenis = new Lenis({ lerp: .09, smoothWheel: !calm, virtualScroll: ({ deltaY, event }) => {
  // Đang cuộn mà sắp vượt qua hero thì dừng đúng ở hero
  if (event.type === "wheel" && !event.ctrlKey && !$("#opt").open && !document.body.classList.contains("cart-open")) {
    const top = $("#home").offsetTop, from = lenis.targetScroll, to = from + deltaY;
    if ((from < top - 2 && to > top) || (from > top + 2 && to < top)) { event.preventDefault(); lenis.scrollTo(top); return false; }
  }
  if (event.type === "wheel" && !event.ctrlKey && heroWheel(deltaY)) { event.preventDefault(); return false; }
  return true;
} });
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000));
const freeze = () => document.body.classList.contains("cart-open") || $("#opt").open || $("#nav").classList.contains("is-open") ? lenis.stop() : lenis.start();
document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  e.preventDefault(); $("#nav").classList.remove("is-open"); $("#burger").classList.remove("is-open");
  lenis.scrollTo(a.getAttribute("href") === "#home" ? 0 : a.getAttribute("href"), { duration: 1.4, force: true });
});
addEventListener("scroll", () => $(".header").classList.toggle("glass", scrollY > 40), { passive: true });
["home","menu","contact"].forEach(id => ScrollTrigger.create({ trigger: "#" + id, start: "top 50%", end: "bottom 50%",
  onToggle: s => s.isActive && $$(".nav a").forEach(a => a.classList.toggle("is-active", a.hash === "#" + id)) }));

/* Menu điện thoại */
const nav = $("#nav"), burger = $("#burger"), phone = matchMedia("(max-width: 720px)");
nav.insertAdjacentHTML("beforeend", `<div class="nav__foot"><p>${esc(S.hours)}</p><div><a href="tel:${S.phone}">Gọi quán</a><a href="https://zalo.me/${S.zalo}" target="_blank" rel="noopener">Zalo</a><a href="${S.facebook}" target="_blank" rel="noopener">Facebook</a></div></div>`);
let wasOpen = false, tl;
function navMotion() {
  const open = nav.classList.contains("is-open");
  burger.setAttribute("aria-expanded", open); freeze();
  if (open === wasOpen) return;
  wasOpen = open;
  if (!phone.matches) return;
  const links = $$(":scope > a", nav), foot = $(".nav__foot", nav), r = burger.getBoundingClientRect();
  const at = `at ${r.left + r.width / 2}px ${r.top + r.height / 2}px`;
  tl && tl.kill();
  tl = gsap.timeline();
  if (open) {
    tl.set(nav, { visibility: "visible" })
      .fromTo(nav, { clipPath: `circle(0% ${at})` }, { clipPath: `circle(160% ${at})`, duration: .85, ease: "power3.inOut" })
      .fromTo(links, { opacity: 0, x: -70, y: 30, rotation: -7 }, { opacity: 1, x: 0, y: 0, rotation: 0, duration: .8, stagger: .09, ease: "back.out(1.6)" }, .3)
      .fromTo(foot, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .5 }, .65);
  } else {
    tl.to([...links, foot], { opacity: 0, x: 50, duration: .25, stagger: .04, ease: "power2.in" })
      .to(nav, { clipPath: `circle(0% ${at})`, duration: .55, ease: "power3.inOut" }, .15)
      .set(nav, { visibility: "hidden" });
  }
}
new MutationObserver(navMotion).observe(nav, { attributes: true, attributeFilter: ["class"] });
const shut = () => { nav.classList.remove("is-open"); burger.classList.remove("is-open"); };
addEventListener("keydown", e => e.key === "Escape" && shut());
$("#cartBtn").addEventListener("click", shut);
phone.addEventListener("change", () => { shut(); tl && tl.kill(); gsap.set([nav, ...nav.children], { clearProps: "all" }); });

/* Menu kiểu Glacé */
$("#shopGrid").innerHTML = all.map(d => `<article class="product" data-type="${d.cat}"><div class="product__media"><img src="${d.image}" alt="" loading="lazy"></div><div class="product__body"><h3 class="product__name">${d.name}</h3><p class="product__desc">${CATS[d.cat][0]}</p><div class="product__foot"><span class="product__price">${money(d.price)}</span><button class="add-btn" data-add="${d.name}" aria-label="Chọn ${d.name}">+</button></div></div></article>`).join("");
$("#filters").innerHTML = [["all","Tất cả"], ...Object.entries(CATS).map(([k, v]) => [k, v[0]])].map(([k, n]) => `<button class="filter${k === "all" ? " is-active" : ""}" data-filter="${k}">${n}</button>`).join("");
const rise = els => gsap.fromTo(els, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1, stagger: .07, ease: "expo.out", overwrite: true, clearProps: "transform,opacity" });
const LIMIT = 8, cards = $$(".product"), more = document.createElement("button");
let filter = "all", open = false;
more.className = "more"; $("#shopGrid").after(more);
const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().trim();
let query = "";
const matched = () => cards.filter(c => (filter === "all" || c.dataset.type === filter) && plain($(".product__name", c).textContent).includes(query));
function layout() {
  const list = matched(), shown = open || query ? list : list.slice(0, LIMIT);
  $("#noResult").hidden = list.length > 0;
  cards.forEach(c => c.style.display = shown.includes(c) ? "" : "none");
  more.hidden = !!query || list.length <= LIMIT;
  more.textContent = open ? "Thu gọn" : `Xem thêm ${list.length - LIMIT} món`;
  more.classList.toggle("is-open", open); more.setAttribute("aria-expanded", open);
  ScrollTrigger.refresh();
  return shown;
}
const deal = els => gsap.fromTo(els, { opacity: 0, y: 70, rotationX: -35, scale: .9, transformPerspective: 800 }, { opacity: 1, y: 0, rotationX: 0, scale: 1, duration: .9, stagger: .06, ease: "back.out(1.4)", overwrite: true, clearProps: "all" });
const fold = (els, done) => gsap.to(els, { opacity: 0, y: 30, scale: .85, duration: .3, stagger: { each: .02, from: "end" }, ease: "power2.in", overwrite: true, onComplete: done });
$("#filters").onclick = e => {
  const b = e.target.closest(".filter"); if (!b) return;
  $$(".filter").forEach(f => f.classList.toggle("is-active", f === b));
  fold(cards.filter(c => c.style.display !== "none"), () => { filter = b.dataset.filter; open = false; deal(layout()); });
};
more.onclick = () => {
  if (!open) { open = true; deal(layout().slice(LIMIT)); return; }
  fold(matched().slice(LIMIT), () => { open = false; layout(); lenis.scrollTo("#filters", { offset: -110 }); });
};
$("#search").oninput = e => {
  query = plain(e.target.value); open = false;
  // đang tìm thì tìm trên toàn bộ menu
  if (query && filter !== "all") { filter = "all"; $$(".filter").forEach(f => f.classList.toggle("is-active", f.dataset.filter === "all")); }
  gsap.killTweensOf(cards);
  gsap.fromTo(layout(), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .35, stagger: .02, clearProps: "all" });
};
SOLD_OUT.forEach(n => {
  const b = $(`[data-add="${n}"]`); if (!b) return;
  b.closest(".product").classList.add("is-sold"); b.disabled = true; b.setAttribute("aria-label", `${n}: tạm hết`);
  b.closest(".product").querySelector(".product__desc").textContent = "Tạm hết";
});
layout();
gsap.set(cards, { opacity: 0 });
ScrollTrigger.create({ trigger: "#shopGrid", start: "top 85%", once: true, onEnter: () => deal(layout()) });
gsap.set("[data-anim]", { opacity: 0 });
ScrollTrigger.batch("[data-anim]", { start: "top 90%", once: true, onEnter: rise });
$$(".backword").forEach(w => { const t = `<span>${w.textContent}</span>`.repeat(4); w.innerHTML = `<div><p>${t}</p><p>${t}</p></div>`; });

/* Hộp chọn món */
const dlg = $("#opt"), form = $("form", dlg);
let pick, qty = 1;
const chips = (type, name, title, opts) => `<fieldset><legend>${title}</legend><div class="chips">${opts.map(([v, t], i) => `<label><input type="${type}" name="${name}" value="${v}"${type === "radio" && !i ? " checked" : ""}><span>${t}</span></label>`).join("")}</div></fieldset>`;
function selection() {
  const f = new FormData(form), [size, extra] = OPTIONS.size[f.get("size")], tops = f.getAll("top").map(i => TOPPINGS[i]);
  return { info: [`Size ${size}`, `Đường ${f.get("sugar")}`, f.get("ice"), ...tops.map(t => t.name), f.get("note").trim()].filter(Boolean).join(", "), price: pick.price + extra + tops.reduce((s, t) => s + t.price, 0) };
}
const update = () => { $("#optQty").textContent = qty; $("#optTotal").textContent = money(selection().price * qty); };
window.choose = (name, from = $("#orderBtn")) => {
  if (SOLD_OUT.includes(name)) return toast(`${name} đang tạm hết, bạn chọn món khác nhé`);
  const r = from.getBoundingClientRect();
  dlg.style.setProperty("--x", `${r.left + r.width / 2 - innerWidth / 2}px`);
  dlg.style.setProperty("--y", `${r.top + r.height / 2 - innerHeight / 2}px`);
  pick = find(name); qty = 1; form.reset();
  $("#optImg").src = pick.image; $("#optName").textContent = name; $("#optBase").textContent = money(pick.price);
  $("#optFields").innerHTML = chips("radio", "size", "Size", OPTIONS.size.map(([s, p], i) => [i, p ? `${s} +${money(p)}` : s])) +
    chips("radio", "sugar", "Mức đường", OPTIONS.sugar.map(v => [v, v])) + chips("radio", "ice", "Đá", OPTIONS.ice.map(v => [v, v])) +
    chips("checkbox", "top", "Thêm topping", TOPPINGS.map((t, i) => [i, `${t.name} +${money(t.price)}`]));
  dlg.returnValue = ""; dlg.showModal(); $(".opt__body").scrollTop = 0; update(); freeze();
  gsap.fromTo("#optImg", { y: 40, rotation: 8, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: .9, delay: .1, ease: "expo.out" });
  gsap.fromTo("#optFields fieldset", { y: 20, opacity: 0 }, { y: 0, opacity: 1, stagger: .07, delay: .15, clearProps: "all" });
};
form.addEventListener("input", update);
$(".step").onclick = e => { const b = e.target.closest("[data-q]"); if (b) { qty = Math.min(50, Math.max(1, qty + +b.dataset.q)); update(); } };
dlg.addEventListener("click", e => e.target === dlg && dlg.close("x"));

/* Giờ mở cửa (theo giờ Việt Nam), giờ nhận món, phí giao */
const mins = t => { const [h, m] = t.split(":"); return h * 60 + +m; };
const hhmm = m => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const vnNow = () => new Date(Date.now() + 7 * 3600e3); // đọc bằng getUTC*
function shopState() {
  const n = vnNow(), now = n.getUTCHours() * 60 + n.getUTCMinutes(), day = n.getUTCDay();
  const o = mins(OPEN_HOURS.open), c = mins(OPEN_HOURS.close), on = !OPEN_HOURS.offDays.includes(day);
  return { now, o, c, day, isOpen: on && now >= o && now < c, today: on && now < c };
}
const co = $("#checkout"), sel = n => co.querySelector(`[name="${n}"]`);
function fillTimes() {
  const s = shopState(), keep = sel("time").value, list = [];
  let day = 0;
  if (!s.today || s.now + PREP_MINUTES > s.c) do day++; while (day < 7 && OPEN_HOURS.offDays.includes((s.day + day) % 7));
  const from = day ? s.o + PREP_MINUTES : Math.max(s.now + PREP_MINUTES, s.o + PREP_MINUTES);
  const date = new Date(vnNow().getTime() + day * 864e5), tag = day ? ` ngày ${date.getUTCDate()}/${date.getUTCMonth() + 1}` : " hôm nay";
  if (!day && s.isOpen) list.push("Càng sớm càng tốt");
  for (let m = Math.ceil(from / 15) * 15; m <= s.c; m += 15) list.push(hhmm(m) + tag);
  sel("time").innerHTML = list.map(t => `<option>${t}</option>`).join("");
  if (list.includes(keep)) sel("time").value = keep;
}
function status() {
  const s = shopState();
  $$(".js-status").forEach(e => {
    e.textContent = s.isOpen ? `Đang mở cửa · đến ${OPEN_HOURS.close}` : `Đã đóng cửa · mở lúc ${OPEN_HOURS.open}${s.today && s.now < s.o ? " hôm nay" : ""}`;
    e.classList.toggle("is-open", s.isOpen);
  });
}
sel("zone").innerHTML = DELIVERY.map((z, i) => `<option value="${i}">${z.name} · ${z.fee == null ? "phí báo sau" : z.fee ? money(z.fee) : "miễn phí"}</option>`).join("");
const zone = () => sel("method").value === "Giao tận nơi" ? DELIVERY[sel("zone").value] : null;
function ship() {
  const z = zone(), line = $("#shipLine");
  sel("zone").hidden = sel("address").hidden = !z; line.hidden = !z;
  if (z) line.textContent = z.fee == null ? "Phí giao: quán báo khi xác nhận đơn" : `Phí giao: ${money(z.fee)}`;
  $("#cartTotal").textContent = money(total() + (z?.fee || 0));
}
sel("method").addEventListener("change", ship); sel("zone").addEventListener("change", ship);
$("#cartBtn").addEventListener("click", fillTimes);
status(); setInterval(status, 60000);

/* Giỏ hàng */
let cart = [];
try { cart = JSON.parse(localStorage.getItem("caotea-cart")) || []; } catch {}
const total = () => cart.reduce((s, i) => s + i.price * i.qty, 0);
function draw() {
  try { localStorage.setItem("caotea-cart", JSON.stringify(cart)); } catch {}
  const n = cart.reduce((s, i) => s + i.qty, 0);
  $("#cartCount").textContent = n; $("#cartCount").classList.toggle("has-items", n > 0);
  $("#cartEmpty").hidden = n > 0; ship();
  $("#cartList").innerHTML = cart.map((i, k) => `<li class="cart-item"><img src="${find(i.name)?.image}" alt=""><div><div class="cart-item__name">${esc(i.name)}</div><small>${esc(i.info)}</small><div class="cart-item__price">${money(i.price)}</div></div><div class="qty"><button data-k="${k}" data-d="-1" aria-label="Bớt">−</button><span>${i.qty}</span><button data-k="${k}" data-d="1" aria-label="Thêm">+</button></div></li>`).join("");
}
$("#cartList").onclick = e => {
  const b = e.target.closest("[data-k]"); if (!b) return;
  const k = +b.dataset.k; cart[k].qty += +b.dataset.d; if (cart[k].qty < 1) cart.splice(k, 1); draw();
};
dlg.addEventListener("close", () => {
  freeze();
  if (dlg.returnValue !== "ok") return;
  const { info, price } = selection(), same = cart.find(i => i.name === pick.name && i.info === info);
  same ? same.qty += qty : cart.push({ name: pick.name, info, price, qty });
  toast(`Đã thêm ${pick.name} vào giỏ`);
  const btn = $(`[data-add="${pick.name}"]`), src = btn.closest(".product").getBoundingClientRect().bottom > 0 && btn.closest(".product").getBoundingClientRect().top < innerHeight ? $("img", btn.closest(".product")) : $("#cupStage .cup:last-child img");
  btn.classList.add("is-added"); btn.textContent = "✓"; setTimeout(() => { btn.classList.remove("is-added"); btn.textContent = "+"; }, 1400);
  const a = src.getBoundingClientRect(), t = $("#cartBtn").getBoundingClientRect(), c = src.cloneNode();
  c.style.cssText = `position:fixed;z-index:60;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;object-fit:contain;pointer-events:none`;
  document.body.append(c);
  gsap.to(c, { x: t.left + t.width / 2 - a.left - a.width / 2, y: t.top + t.height / 2 - a.top - a.height / 2, scale: .08, rotation: 25, duration: .9, ease: "power3.in", onComplete: () => { c.remove(); draw(); $("#cartCount").classList.add("bump"); setTimeout(() => $("#cartCount").classList.remove("bump"), 500); } });
});
document.addEventListener("click", e => { const b = e.target.closest("[data-add]"); if (b) choose(b.dataset.add, b); });
const drawer = on => { document.body.classList.toggle("cart-open", on); freeze(); };
$("#cartBtn").onclick = () => drawer(true); $("#cartClose").onclick = $("#cartOverlay").onclick = () => drawer(false);
addEventListener("keydown", e => e.key === "Escape" && drawer(false));

/* Gửi qua Zalo */
function send(text) {
  const fail = () => prompt("Chưa sao chép được. Hãy chép nội dung này rồi dán vào Zalo:", text);
  navigator.clipboard ? navigator.clipboard.writeText(text).catch(fail) : fail();
  window.open("https://zalo.me/" + S.zalo, "_blank", "noopener");
  toast("Dán nội dung vào khung chat Zalo rồi bấm gửi");
}
function check(f, extra) {
  const v = Object.fromEntries(new FormData(f));
  const err = !v.name.trim() ? "Bạn chưa nhập tên." : !/^(0|\+84)\d{9}$/.test(v.phone.replace(/[\s.]/g, "")) ? "Số điện thoại chưa đúng." : extra(v);
  $(".form-error", f).textContent = err;
  if (err) gsap.fromTo(f, { x: -8 }, { x: 0, duration: .5, ease: "elastic.out(1, .3)" });
  return err ? null : v;
}
$("#checkout").onsubmit = e => {
  e.preventDefault();
  const sold = cart.find(i => SOLD_OUT.includes(i.name)), old = sel("time").value;
  fillTimes();
  const v = check(e.target, v => !cart.length ? "Giỏ hàng đang trống." : sold ? `${sold.name} đang tạm hết, bạn bỏ món này giúp quán.` : v.method === "Giao tận nơi" && !v.address.trim() ? "Bạn chưa nhập địa chỉ giao." : old && sel("time").value !== old ? "Giờ nhận đã qua, bạn kiểm tra lại giờ mới." : "");
  if (!v) return;
  const z = zone(), fee = z ? `Giao tận nơi (${z.name}): ${v.address}\nPhí giao: ${z.fee == null ? "quán báo sau" : money(z.fee)}` : "Lấy tại quán";
  send(`ĐƠN CẢO TEA\n${cart.map(i => `- ${i.qty} x ${i.name} (${i.info})`).join("\n")}\n${fee}\nTổng: ${money(total() + (z?.fee || 0))}${z && z.fee == null ? " (chưa gồm phí giao)" : ""}\nGiờ nhận: ${v.time}\n${v.name} - ${v.phone}`);
};
$("#contactForm").onsubmit = e => {
  e.preventDefault();
  const v = check(e.target, v => v.msg.trim() ? "" : "Bạn chưa viết lời nhắn.");
  if (v) send(`LIÊN HỆ CẢO TEA\n${v.name} - ${v.phone}\n${v.msg}`);
};
draw(); fillTimes();
})();
