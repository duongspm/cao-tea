(() => {
  const drinks = window.DRINKS;
  const PSRC = window.PARTICLE_SRC;
  const AUTOPLAY_MS = 6000;

  const $ = (s) => document.querySelector(s);
  const titleEl = $("#title");
  const descEl = $("#desc");
  const cupStage = $("#cupStage");
  const thumbsEl = $("#thumbs");
  const marqueeTrack = $("#marqueeTrack");
  const particlesEl = $("#particles");
  const progressBar = $("#progressBar");

  let current = 0;
  let busy = true; // khoá cho tới khi intro chạy xong
  let currentCup = null;
  let currentParticles = [];
  let marqueeTween = null;
  let autoplay = null;
  const mouse = { x: 0, y: 0 };

  // ---------- Preload ảnh ----------
  const preload = (src) =>
    new Promise((res) => {
      const i = new Image();
      i.onload = i.onerror = res;
      i.src = src;
    });

  // ---------- Thumbnails ----------
  drinks.forEach((d, i) => {
    const b = document.createElement("button");
    b.className = "thumb";
    b.setAttribute("role", "tab");
    b.setAttribute("aria-label", `${d.titleTop} ${d.titleBottom}`);
    b.innerHTML = `<img src="${d.image}" alt="">`;
    b.addEventListener("click", () => goTo(i));
    thumbsEl.appendChild(b);
  });
  const thumbs = [...thumbsEl.children];

  // ---------- Helpers dựng chữ ----------
  function renderTitle(d) {
    titleEl.innerHTML = `<span class="line"><span>${d.titleTop}</span></span><span class="line"><span>${d.titleBottom}</span></span>`;
    return titleEl.querySelectorAll(".line > span");
  }
  function renderDesc(d) {
    descEl.innerHTML = d.desc
      .split(" ")
      .map((w) => `<span class="w">${w}</span>`)
      .join(" ");
    return descEl.querySelectorAll(".w");
  }
  function renderMarquee(d) {
    const text = d.marquee;
    // lặp 2 nửa giống nhau để chạy vô tận
    marqueeTrack.innerHTML = Array.from({ length: 6 }, () => `<span class="marquee__item">${text}</span>`).join("");
    if (marqueeTween) marqueeTween.kill();
    gsap.set(marqueeTrack, { x: 0 });
    marqueeTween = gsap.to(marqueeTrack, {
      x: () => -marqueeTrack.scrollWidth / 2,
      duration: 40,
      ease: "none",
      repeat: -1,
    });
  }
  function makeCup(d) {
    const el = document.createElement("div");
    el.className = "cup";
    el.innerHTML = `<img src="${d.image}" alt="${d.titleTop} ${d.titleBottom}">`;
    cupStage.appendChild(el);
    return el;
  }

  // ---------- Hạt / lá / chanh ----------
  // vị trí cố định theo % màn hình; depth: 0 xa (mờ, nhỏ) → 1 gần (to, rõ)
  const LAYOUT = [
    { x: 3, y: 18, s: 70, depth: 0.9, r: -30 },
    { x: 26, y: 8, s: 34, depth: 0.3, r: 20 },
    { x: 33, y: 30, s: 30, depth: 0.25, r: 60 },
    { x: 62, y: 28, s: 46, depth: 0.5, r: -10 },
    { x: 88, y: 4, s: 64, depth: 0.85, r: 40 },
    { x: 8, y: 88, s: 64, depth: 0.95, r: 15 },
    { x: 52, y: 6, s: 28, depth: 0.2, r: -40 },
    { x: 80, y: 62, s: 30, depth: 0.25, r: 75 },
    { x: 58, y: 92, s: 54, depth: 0.7, r: -60 },
    { x: 44, y: 60, s: 24, depth: 0.15, r: 30 },
  ];
  // Mobile: ít hạt hơn, nằm ở mép + quanh ly, tránh vùng chữ phía trên
  const LAYOUT_MOBILE = [
    { x: -4, y: 40, s: 62, depth: 0.9, r: -30 },
    { x: 84, y: 36, s: 54, depth: 0.85, r: 40 },
    { x: 12, y: 54, s: 28, depth: 0.3, r: 20 },
    { x: 74, y: 52, s: 30, depth: 0.35, r: 60 },
    { x: 28, y: 44, s: 22, depth: 0.2, r: -40 },
    { x: 64, y: 66, s: 24, depth: 0.25, r: 75 },
    { x: 4, y: 70, s: 40, depth: 0.6, r: -60 },
    { x: 88, y: 72, s: 36, depth: 0.55, r: 30 },
  ];

  function spawnParticles(d, { instant = false } = {}) {
    const isMobile = window.innerWidth < 720;
    const scale = isMobile ? 1 : 1;
    const list = (isMobile ? LAYOUT_MOBILE : LAYOUT).map((p, idx) => {
      const el = document.createElement("div");
      el.className = "particle" + (p.depth > 0.8 ? " is-front" : "");
      const size = p.s * scale * (d.particle === "lemon" ? 0.95 : d.particle === "leaf" ? 0.8 : 0.85);
      el.style.width = size + "px";
      el.style.left = p.x + "vw";
      el.style.top = p.y + "vh";
      el.style.filter = `blur(${((1 - p.depth) * 3).toFixed(1)}px) brightness(${0.55 + p.depth * 0.45})`;
      el.innerHTML = `<img src="${PSRC[d.particle]}" alt="">`;
      el.dataset.depth = p.depth;
      particlesEl.appendChild(el);

      // trạng thái bay lơ lửng liên tục
      const inner = el.firstElementChild;
      gsap.set(inner, { rotation: p.r });
      const float = gsap.to(inner, {
        y: `+=${8 + p.depth * 14}`,
        x: `+=${(idx % 2 ? -1 : 1) * (4 + p.depth * 6)}`,
        rotation: p.r + (idx % 2 ? -14 : 14),
        duration: 3 + (idx % 4) * 0.7,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        delay: idx * 0.15,
      });
      el._float = float;

      if (!instant) {
        gsap.fromTo(
          el,
          { y: window.innerHeight * (0.35 + p.depth * 0.4), opacity: 0, rotation: (idx % 2 ? 1 : -1) * 120, scale: 0.6 },
          { y: 0, opacity: 1, rotation: 0, scale: 1, duration: 1.4 + p.depth * 0.4, ease: "expo.out", delay: 0.25 + idx * 0.045 }
        );
      }
      return el;
    });
    return list;
  }

  function removeParticles(list) {
    list.forEach((el, idx) => {
      const depth = +el.dataset.depth;
      gsap.to(el, {
        y: -window.innerHeight * (0.35 + depth * 0.5),
        x: (idx % 2 ? 1 : -1) * 60 * depth,
        rotation: (idx % 2 ? -1 : 1) * 160,
        opacity: 0,
        duration: 1 + depth * 0.3,
        ease: "power3.in",
        delay: idx * 0.025,
        onComplete: () => {
          el._float && el._float.kill();
          el.remove();
        },
      });
    });
  }

  // ---------- Chuyển đồ uống ----------
  function setActive(i) {
    thumbs.forEach((t, k) => {
      t.classList.toggle("is-active", k === i);
      t.setAttribute("aria-selected", k === i);
    });
    const d = drinks[i];
    document.body.dataset.theme = d.id;
    document.documentElement.style.setProperty("--accent", d.accent);
  }

  function goTo(i, { fromAuto = false } = {}) {
    if (busy || i === current) {
      if (!fromAuto) restartAutoplay();
      return;
    }
    busy = true;
    const dir = fromAuto || i === (current + 1) % drinks.length || (i > current && !(current === 0 && i === drinks.length - 1)) ? 1 : -1;
    const next = drinks[i];
    current = i;
    setActive(i);
    restartAutoplay();

    const tl = gsap.timeline({ defaults: { ease: "power3.inOut" }, onComplete: () => (busy = false) });

    // 1. Chữ cũ bay lên + mờ
    tl.to(titleEl.querySelectorAll(".line > span"), { yPercent: -110, opacity: 0, duration: 0.6, stagger: 0.08, ease: "power3.in" }, 0);
    tl.to(descEl.querySelectorAll(".w"), { y: -12, opacity: 0, filter: "blur(4px)", duration: 0.45, stagger: 0.008, ease: "power2.in" }, 0);
    tl.to("#orderBtn", { opacity: 0, y: -10, duration: 0.4, ease: "power2.in" }, 0.1);

    // 2. Chữ lớn phía sau
    tl.to(marqueeTrack, { opacity: 0, filter: "blur(10px)", duration: 0.6, ease: "power2.in" }, 0);
    tl.add(() => renderMarquee(next), 0.65);
    tl.fromTo(marqueeTrack, { opacity: 0, filter: "blur(10px)" }, { opacity: 1, filter: "blur(0px)", duration: 1.2, ease: "power2.out" }, 0.7);

    // 3. Ly cũ bay lên, ly mới trồi từ dưới lên
    const oldCup = currentCup;
    if (oldCup) {
      tl.to(oldCup, { yPercent: -35 * dir, opacity: 0, scale: 0.86, rotation: -6 * dir, filter: "blur(8px)", duration: 0.95, ease: "power3.in" }, 0.05);
      tl.add(() => oldCup.remove());
    }
    const newCup = makeCup(next);
    currentCup = newCup;
    gsap.set(newCup, { xPercent: -50, x: 0, left: "50%" });
    tl.fromTo(
      newCup,
      { yPercent: 70 * dir, opacity: 0, scale: 0.9, rotation: 8 * dir, filter: "blur(6px)" },
      { yPercent: 0, opacity: 1, scale: 1, rotation: 0, filter: "blur(0px)", duration: 1.4, ease: "expo.out" },
      0.55
    );

    // 4. Hạt bay ra / vào
    removeParticles(currentParticles);
    tl.add(() => (currentParticles = spawnParticles(next)), 0.35);

    // 5. Chữ mới
    tl.add(() => {
      const lines = renderTitle(next);
      const words = renderDesc(next);
      gsap.fromTo(lines, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1, stagger: 0.1, ease: "expo.out" });
      gsap.fromTo(words, { y: 14, opacity: 0, filter: "blur(4px)" }, { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.8, stagger: 0.012, ease: "power3.out", delay: 0.2 });
      gsap.fromTo("#orderBtn", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", delay: 0.35 });
    }, 0.7);
  }

  // ---------- Autoplay + thanh tiến độ ----------
  let hover = false;
  function restartAutoplay() {
    if (autoplay) autoplay.kill();
    autoplay = gsap.fromTo(
      progressBar,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: AUTOPLAY_MS / 1000,
        ease: "none",
        onComplete: () => goTo((current + 1) % drinks.length, { fromAuto: true }),
      }
    );
  }
  thumbsEl.addEventListener("mouseenter", () => (hover = true));
  thumbsEl.addEventListener("mouseleave", () => (hover = false));
  gsap.ticker.add(() => autoplay && autoplay.paused(hover || !onHome() || document.hidden));

  // ---------- Điều khiển: phím, cuộn, vuốt ----------
  const onHome = () => Math.abs(document.getElementById("home").getBoundingClientRect().top) < window.innerHeight * 0.5 && !document.body.classList.contains("cart-open") && !document.getElementById("opt").open;
  const nextSlide = () => onHome() && goTo((current + 1) % drinks.length);
  const prevSlide = () => onHome() && goTo((current - 1 + drinks.length) % drinks.length);
  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") nextSlide();
    if (e.key === "ArrowLeft") prevSlide();
  });
  // Trả về true khi hero còn món để đổi (chặn cuộn trang)
  let wheelAt = 0;
  window.heroWheel = (dy) => {
    const d = Math.sign(dy);
    if (!onHome() || Math.abs(document.getElementById("home").getBoundingClientRect().top) > 10 || !d || (d > 0 && current === drinks.length - 1) || (d < 0 && current === 0)) return false;
    if (Math.abs(dy) > 20 && Date.now() - wheelAt > 1400) { wheelAt = Date.now(); d > 0 ? nextSlide() : prevSlide(); }
    return true;
  };
  const heroEl = $(".hero");
  let touchX = null, touchY = 0;
  heroEl.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; touchY = e.touches[0].clientY; }, { passive: true });
  heroEl.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - touchY)) dx < 0 ? nextSlide() : prevSlide();
    touchX = null;
  });

  // ---------- Parallax theo chuột ----------
  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX / window.innerWidth - 0.5;
    mouse.y = e.clientY / window.innerHeight - 0.5;
  });
  const cursorLeavesEnabled =
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (cursorLeavesEnabled) {
    const leafLayer = document.createElement("div");
    leafLayer.className = "cursor-leaf-layer";
    leafLayer.setAttribute("aria-hidden", "true");
    document.body.appendChild(leafLayer);

    let lastLeafAt = 0;
    const random = (min, max) => min + Math.random() * (max - min);

    window.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;

      const now = performance.now();
      if (now - lastLeafAt < 80) return;
      lastLeafAt = now;

      const leaf = document.createElement("img");
      leaf.className = "cursor-leaf";
      leaf.src = PSRC.leaf;
      leaf.alt = "";
      leaf.draggable = false;
      leaf.style.left = `${e.clientX - 15}px`;
      leaf.style.top = `${e.clientY - 15}px`;
      leafLayer.appendChild(leaf);

      gsap.fromTo(
        leaf,
        {
          x: random(-4, 4),
          y: random(-4, 4),
          rotation: random(-35, 35),
          scale: random(0.8, 1.1),
          opacity: 0.9,
        },
        {
          x: random(-35, 35),
          y: random(25, 65),
          rotation: random(-160, 160),
          scale: 0.25,
          opacity: 0,
          duration: 1.1,
          ease: "power2.out",
          onComplete: () => leaf.remove(),
        },
      );
    });
  }
  const cupX = gsap.quickTo(cupStage, "x", { duration: 1.2, ease: "power3.out" });
  const cupRot = gsap.quickTo(cupStage, "rotation", { duration: 1.2, ease: "power3.out" });
  const mqY = gsap.quickTo(".marquee", "y", { duration: 1.4, ease: "power3.out" });
  gsap.ticker.add(() => {
    cupX(mouse.x * 18);
    cupRot(mouse.x * 2.2);
    mqY(mouse.y * -14);
    currentParticles.forEach((el) => {
      const d = +el.dataset.depth;
      const img = el.firstElementChild;
      img.style.translate = `${(-mouse.x * 60 * d).toFixed(1)}px ${(-mouse.y * 40 * d).toFixed(1)}px`;
    });
  });

  // ---------- Menu mobile ----------
  $("#burger").addEventListener("click", (e) => {
    e.currentTarget.classList.toggle("is-open");
    $("#nav").classList.toggle("is-open");
  });

  $("#orderBtn").addEventListener("click", () => window.choose(drinks[current].item));

  // ---------- Hiệu ứng mở đầu ----------
  async function init() {
    await Promise.all([...drinks.map((d) => preload(d.image)), ...Object.values(PSRC).map(preload)]);
    const d = drinks[0];
    setActive(0);
    renderMarquee(d);
    const lines = renderTitle(d);
    const words = renderDesc(d);
    currentCup = makeCup(d);
    gsap.set(currentCup, { xPercent: -50, left: "50%" });

    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.from(".bg", { opacity: 0, duration: 1.2, ease: "power2.out" })
      .from(".logo", { y: -20, opacity: 0, duration: 1 }, 0.2)
      .from(".nav a", { y: -20, opacity: 0, duration: 1, stagger: 0.07 }, 0.3)
      .from(marqueeTrack, { opacity: 0, x: 200, duration: 2, ease: "power3.out" }, 0.2)
      .from(currentCup, { yPercent: 80, opacity: 0, scale: 0.9, rotation: 6, duration: 1.8 }, 0.35)
      .from(lines, { yPercent: 110, opacity: 0, duration: 1.2, stagger: 0.12 }, 0.6)
      .from(words, { y: 14, opacity: 0, filter: "blur(4px)", duration: 0.8, stagger: 0.012, ease: "power3.out" }, 0.8)
      .from("#orderBtn", { y: 16, opacity: 0, duration: 1 }, 1)
      .from(".tagline", { y: 20, opacity: 0, duration: 1.1 }, 0.7)
      .from(".tagline-desc", { y: 20, opacity: 0, duration: 1.1 }, 0.8)
      .from(".thumb", { y: 40, opacity: 0, duration: 1.1, stagger: 0.08, clearProps: "transform,opacity" }, 0.9)
      .from(".progress, .socials a", { opacity: 0, duration: 1, stagger: 0.08 }, 1.2)
      .add(() => (currentParticles = spawnParticles(d)), 0.4)
      .add(() => {
        busy = false;
        restartAutoplay();
      }, 1.6);
  }

  init();
})();
