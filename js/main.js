(() => {
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const S = SHOP, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const money = n => (n * 1000).toLocaleString("vi-VN") + "đ";
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]));
const all = Object.entries(MENU).flatMap(([cat, a]) => a.map(d => ({ ...d, cat, image: img(CATS[cat][1]) })));
const find = n => all.find(d => d.name === n);

/* Thông tin quán */
["address","hours"].forEach(k => $$(".js-" + k).forEach(e => e.textContent = S[k]));
$$(".js-phone").forEach(a => { a.textContent = S.phone; a.href = "tel:" + S.phone; });
$$(".js-call").forEach(a => a.href = "tel:" + S.phone);
$$(".js-email").forEach(a => { a.textContent = S.email; a.href = "mailto:" + S.email; });
$("#map").src = "https://maps.google.com/maps?output=embed&q=" + encodeURIComponent(S.mapQuery);

let toastT;
const toast = m => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2600); };

/* Slider */
const hero = $("#hero"), stage = $("#stage"), parts = $("#particles"), big = $(".big span", hero);
let cur = 0, lock = 0, hover = false, cup, auto;
const spots = [[4,20,70,1],[30,12,34,.3],[62,16,46,.55],[91,24,60,.9],[8,76,58,.85],[38,84,30,.35],[68,72,26,.2],[86,86,52,.75]];
SLIDES.forEach((s, i) => {
  new Image().src = s.image;
  const b = document.createElement("button");
  b.className = "thumb"; b.setAttribute("aria-label", s.item); b.innerHTML = `<img src="${s.image}" alt="">`;
  b.onclick = () => go(i, i > cur ? 1 : -1);
  $("#thumbs").append(b);
});
function render(dir) {
  const s = SLIDES[cur], d = find(s.item);
  hero.style.backgroundColor = s.bg; hero.style.setProperty("--accent", s.accent);
  $$(".thumb").forEach((t, i) => t.classList.toggle("on", i === cur));
  $("#title").innerHTML = `<span class="line"><span>${s.item}</span></span>`;
  $("#desc").innerHTML = s.desc.split(" ").map(w => `<span class="w">${w}</span>`).join(" ");
  $("#price").textContent = money(d.price); big.textContent = s.item;
  gsap.from("#title .line span", { yPercent: 110, duration: .9, ease: "expo.out" });
  gsap.from("#desc .w", { y: 12, opacity: 0, stagger: .03, delay: .2 });
  const old = cup;
  if (old) gsap.to(old, { yPercent: -35 * dir, opacity: 0, rotation: -6 * dir, filter: "blur(8px)", duration: .7, ease: "power3.in", onComplete: () => old.remove() });
  cup = new Image(); cup.className = "cup"; cup.src = s.image; cup.alt = s.item; stage.append(cup);
  gsap.from(cup, { yPercent: 65 * dir, opacity: 0, scale: .9, rotation: 8 * dir, duration: 1.3, delay: old ? .4 : .2, ease: "expo.out" });
  $$(".bit", parts).forEach(el => gsap.to(el, { y: -innerHeight * .5 * dir, opacity: 0, rotation: 160, duration: .8, ease: "power3.in", onComplete: () => { gsap.killTweensOf([el, el.firstChild]); el.remove(); } }));
  spots.forEach(([x, y, size, depth], i) => {
    const el = document.createElement("div");
    el.className = "bit"; el.dataset.d = depth; el.innerHTML = `<img src="${s.bit}" alt="">`;
    const w = innerWidth < 780 ? size * .65 : size;
    Object.assign(el.style, { left: x + "%", top: y + "%", width: w + "px", filter: `blur(${(1 - depth) * 4}px)` });
    parts.append(el);
    gsap.from(el, { y: innerHeight * .5 * dir, opacity: 0, rotation: -120, duration: 1.5, delay: .3 + i * .05, ease: "expo.out" });
    if (!calm) gsap.to(el.firstChild, { y: 10 + depth * 14, rotation: i % 2 ? 18 : -18, duration: 3 + i % 3, repeat: -1, yoyo: true, ease: "sine.inOut" });
  });
}
function restart() {
  auto && auto.kill();
  if (!calm) auto = gsap.fromTo("#bar", { scaleX: 0 }, { scaleX: 1, duration: 6, ease: "none", onComplete: () => go((cur + 1) % SLIDES.length, 1) });
}
function go(i, dir) {
  if (i === cur || Date.now() < lock) return;
  lock = Date.now() + 1200; cur = i; render(dir); restart();
}
const step = d => go((cur + d + SLIDES.length) % SLIDES.length, d);
const atHero = () => document.body.dataset.view === "home" && scrollY < 10 && !document.body.classList.contains("open") && !$("#opt").open;
// Cuộn đổi món; hết món cuối thì cuộn xuống nội dung
addEventListener("wheel", e => {
  const d = Math.sign(e.deltaY);
  if (!atHero() || !d || e.ctrlKey || (d > 0 && cur === SLIDES.length - 1) || (d < 0 && cur === 0)) return;
  e.preventDefault();
  if (Math.abs(e.deltaY) > 20) step(d);
}, { passive: false });
addEventListener("keydown", e => { if (atHero() && /^Arrow(Left|Right)$/.test(e.key)) step(e.key === "ArrowRight" ? 1 : -1); });
let tx, ty;
hero.addEventListener("touchstart", e => ({ clientX: tx, clientY: ty } = e.touches[0]), { passive: true });
hero.addEventListener("touchend", e => { const t = e.changedTouches[0], dx = t.clientX - tx; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(t.clientY - ty)) step(dx < 0 ? 1 : -1); });
$("#thumbs").onmouseenter = () => hover = true; $("#thumbs").onmouseleave = () => hover = false;
gsap.ticker.add(() => auto && auto.paused(hover || !atHero() || document.hidden));
addEventListener("mousemove", e => {
  if (calm || !atHero()) return;
  const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
  gsap.to(stage, { x: x * 20, rotation: x * 3, duration: 1 });
  $$(".bit", parts).forEach(el => el.style.translate = `${-x * 60 * el.dataset.d}px ${-y * 40 * el.dataset.d}px`);
});

/* Menu */
const card = d => `<article class="card" data-cat="${d.cat}"><img src="${d.image}" alt="" loading="lazy"><h3>${d.name}</h3><p>${money(d.price)}</p><button class="pill" data-add="${d.name}">Thêm</button></article>`;
$("#menu").innerHTML = all.map(card).join("");
$("#featured").innerHTML = SLIDES.map(s => card({ ...find(s.item), image: s.image })).join("");
$("#topNote").textContent = "Topping: " + TOPPINGS.map(t => `${t.name} ${money(t.price)}`).join(", ") + ".";
$("#filters").innerHTML = [["all","Tất cả"], ...Object.entries(CATS).map(([k, v]) => [k, v[0]])].map(([k, n]) => `<button class="pill${k === "all" ? " on" : ""}" data-f="${k}">${n}</button>`).join("");
$("#filters").onclick = e => {
  const b = e.target.closest("[data-f]"); if (!b) return;
  $$("#filters button").forEach(x => x.classList.toggle("on", x === b));
  $$("#menu .card").forEach(c => c.hidden = b.dataset.f !== "all" && c.dataset.cat !== b.dataset.f);
  gsap.fromTo("#menu .card:not([hidden])", { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: .03, clearProps: "all" });
};

/* Tuỳ chọn món */
const radios = (name, title, opts) => `<fieldset><legend>${title}</legend>${opts.map(([v, t], i) => `<label><input type="radio" name="${name}" value="${v}"${i ? "" : " checked"}>${t}</label>`).join("")}</fieldset>`;
let picking, pickImg;
function choose(name, image) {
  picking = find(name); pickImg = image;
  $("#optName").textContent = name; $("#opt form").reset();
  $("#optFields").innerHTML =
    radios("size", "Size", OPTIONS.size.map(([s, p], i) => [i, p ? `${s} (+${money(p)})` : s])) +
    radios("sugar", "Đường", OPTIONS.sugar.map(v => [v, v])) +
    radios("ice", "Đá", OPTIONS.ice.map(v => [v, v])) +
    `<fieldset><legend>Topping</legend>${TOPPINGS.map((t, i) => `<label><input type="checkbox" name="top" value="${i}">${t.name} +${money(t.price)}</label>`).join("")}</fieldset>`;
  $("#opt").returnValue = ""; $("#opt").showModal();
}
document.addEventListener("click", e => { const b = e.target.closest("[data-add]"); if (b) choose(b.dataset.add, $("img", b.closest(".card"))); });
$("#order").onclick = () => choose(SLIDES[cur].item, cup);

/* Giỏ hàng */
let cart = [];
try { cart = JSON.parse(localStorage.getItem("caotea-cart")) || []; } catch {}
const total = () => cart.reduce((s, i) => s + i.price * i.qty, 0);
function draw() {
  try { localStorage.setItem("caotea-cart", JSON.stringify(cart)); } catch {}
  $("#count").textContent = cart.reduce((s, i) => s + i.qty, 0);
  $("#total").textContent = money(total());
  $("#items").innerHTML = cart.map((i, k) => `<div class="item"><div class="row"><b>${esc(i.name)}</b><span>${money(i.price * i.qty)}</span></div><small>${esc(i.info)}</small><div class="qty"><button data-k="${k}" data-d="-1" aria-label="Bớt">−</button>${i.qty}<button data-k="${k}" data-d="1" aria-label="Thêm">+</button></div></div>`).join("") || "<p>Giỏ đang trống. Mở menu để chọn món.</p>";
}
$("#items").onclick = e => {
  const b = e.target.closest("[data-k]"); if (!b) return;
  const k = +b.dataset.k; cart[k].qty += +b.dataset.d;
  if (cart[k].qty < 1) cart.splice(k, 1);
  draw();
};
$("#opt").addEventListener("close", () => {
  if ($("#opt").returnValue !== "ok") return;
  const f = new FormData($("#opt form")), [size, extra] = OPTIONS.size[f.get("size")], tops = f.getAll("top").map(i => TOPPINGS[i]);
  const info = [`Size ${size}`, `Đường ${f.get("sugar")}`, f.get("ice"), ...tops.map(t => t.name), f.get("note").trim()].filter(Boolean).join(", ");
  const price = picking.price + extra + tops.reduce((s, t) => s + t.price, 0);
  const same = cart.find(i => i.name === picking.name && i.info === info);
  same ? same.qty++ : cart.push({ name: picking.name, info, price, qty: 1 });
  toast("Đã thêm " + picking.name + " vào giỏ");
  const a = pickImg.getBoundingClientRect(), b = $("#cartBtn").getBoundingClientRect(), c = pickImg.cloneNode();
  c.className = ""; c.style.cssText = `position:fixed;z-index:40;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;object-fit:contain;pointer-events:none`;
  document.body.append(c);
  gsap.to(c, { x: b.left + b.width / 2 - a.left - a.width / 2, y: b.top + b.height / 2 - a.top - a.height / 2, scale: .08, rotation: 25, duration: .9, ease: "power3.in", onComplete: () => { c.remove(); draw(); } });
});
const drawer = on => document.body.classList.toggle("open", on);
$("#cartBtn").onclick = () => drawer(true); $("#close").onclick = $("#overlay").onclick = () => drawer(false);
addEventListener("keydown", e => e.key === "Escape" && drawer(false));

/* Gửi qua Zalo: sao chép nội dung rồi mở khung chat */
function send(text) {
  const fail = () => prompt("Chưa sao chép được. Hãy chép nội dung này rồi dán vào Zalo:", text);
  navigator.clipboard ? navigator.clipboard.writeText(text).catch(fail) : fail();
  window.open("https://zalo.me/" + S.zalo, "_blank", "noopener");
  toast("Dán nội dung vào khung chat Zalo rồi bấm gửi");
}
function check(form, extra) {
  const v = Object.fromEntries(new FormData(form));
  const err = !v.name.trim() ? "Bạn chưa nhập tên." : !/^(0|\+84)\d{9}$/.test(v.phone.replace(/[\s.]/g, "")) ? "Số điện thoại chưa đúng." : extra(v);
  $(".error", form).textContent = err || "";
  return err ? null : v;
}
$("#checkout").onsubmit = e => {
  e.preventDefault();
  const v = check(e.target, v => !cart.length ? "Giỏ hàng đang trống." : v.method === "Giao tận nơi" && !v.address.trim() ? "Bạn chưa nhập địa chỉ giao." : "");
  if (v) send(`ĐƠN CẢO TEA\n${cart.map(i => `- ${i.qty} x ${i.name} (${i.info})`).join("\n")}\nTổng: ${money(total())}\n${v.name} - ${v.phone}\n${v.method} ${v.address}`);
};
$("#form").onsubmit = e => {
  e.preventDefault();
  const v = check(e.target, v => v.msg.trim() ? "" : "Bạn chưa viết lời nhắn.");
  if (v) send(`LIÊN HỆ CẢO TEA\n${v.name} - ${v.phone}\n${v.msg}`);
};

/* Chuyển trang */
let view = "home";
function show(first) {
  const n = ["menu","contact"].includes(location.hash.slice(1)) ? location.hash.slice(1) : "home";
  $("#nav").classList.remove("on"); drawer(false);
  const swap = () => { view = n; document.body.dataset.view = n; $$(".view").forEach(v => v.hidden = v.dataset.view !== n); scrollTo(0, 0); };
  if (first) return swap();
  if (n === view) return scrollTo({ top: 0, behavior: "smooth" });
  gsap.timeline().set("#curtain", { transformOrigin: "bottom" }).to("#curtain", { scaleY: 1, duration: .5, ease: "power4.inOut" })
    .add(swap).set("#curtain", { transformOrigin: "top" }).to("#curtain", { scaleY: 0, duration: .6, ease: "power4.inOut" });
}
addEventListener("hashchange", () => show());
$("#burger").onclick = () => $("#nav").classList.toggle("on");

draw(); show(true); render(1); restart();
gsap.from(".header > *", { y: -20, opacity: 0, stagger: .12, duration: .8 });
})();
