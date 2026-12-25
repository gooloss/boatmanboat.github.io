/* ============================================================
 * 船夫 BOATMAN 官网 · 渲染与交互脚本
 * 一般无需修改；如需调整展示逻辑，可参考下方注释
 * ============================================================ */
(function () {
  const SITE = window.SITE || {};
  const CATEGORIES = window.CATEGORIES || [];
  const PRODUCTS = window.PRODUCTS || [];

  const $ = (sel) => document.querySelector(sel);
  // 数据文件里的图片路径相对 images/ 目录
  const imgPath = (p) => `images/${p}`;

  /* ---------- 站点基础信息 ---------- */
  function fillText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text || "";
  }

  function renderSite() {
    const heroCompany = document.getElementById("heroCompany");
    if (heroCompany) heroCompany.innerHTML =
      `<span class="hero-company-cn">${SITE.company}</span><span class="hero-company-en">${SITE.companyEn}</span>`;
    fillText("profile1", SITE.profile);
    fillText("profile2", SITE.profile2);
    fillText("profile3", SITE.profile3);
    fillText("honorLead", SITE.honorLead);
    fillText("contactCompany", SITE.company);
    fillText("contactAddress", SITE.address);
    fillText("contactUrl", SITE.url);
    fillText("contactPhone", SITE.phone);
    fillText("contactEmail", SITE.email);
    fillText("footerCompany", SITE.company);
    fillText("footerAddress", SITE.address);
    fillText("footerUrl", SITE.url);
    document.title = `${SITE.brand} ${SITE.brandCn} · 智能垂钓设备 | ${SITE.company}`;
  }

  /* ---------- 荣誉列表 ---------- */
  function renderHonors() {
    const box = $("#honorList");
    if (!box) return;
    box.innerHTML = (SITE.honors || [])
      .map((h) => `<li>${h}</li>`)
      .join("");
  }

  /* ---------- 数据统计 ---------- */
  function renderStats() {
    const box = $("#statsGrid");
    if (!box) return;
    box.innerHTML = (SITE.stats || [])
      .map(
        (s) => `
        <div class="stat-card">
          <div class="stat-num">${s.num}</div>
          <div class="stat-label">${s.label}</div>
        </div>`
      )
      .join("");
  }

  /* ---------- 企业文化 ---------- */
  function renderCulture() {
    const box = $("#cultureBox");
    if (!box) return;
    box.innerHTML = (SITE.culture || [])
      .map(
        (c) => `
        <div class="culture-item">
          <div><span class="c-title">${c.title}</span><span class="c-en">${c.en}</span></div>
          <div class="c-text">${c.text}</div>
        </div>`
      )
      .join("");
  }

  /* ---------- 分类筛选 ---------- */
  let activeCat = "all";

  function renderFilters() {
    const bar = $("#filterBar");
    if (!bar) return;
    bar.innerHTML = CATEGORIES.map(
      (c) =>
        `<button class="filter-btn ${c.id === activeCat ? "active" : ""}" data-cat="${c.id}">${c.name}</button>`
    ).join("");
    bar.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCat = btn.dataset.cat;
        bar.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderProducts();
      });
    });
  }

  function catName(id) {
    const c = CATEGORIES.find((x) => x.id === id);
    return c ? c.name : "";
  }

  /* ---------- 产品卡片 ---------- */
  function renderProducts() {
    const grid = $("#productGrid");
    const tip = $("#emptyTip");
    if (!grid) return;
    const list =
      activeCat === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.cat === activeCat);

    if (!list.length) {
      grid.innerHTML = "";
      if (tip) tip.hidden = false;
      return;
    }
    if (tip) tip.hidden = true;

    grid.innerHTML = list
      .map((p) => {
        const cardImg = p.colors ? p.colors[0].img : p.img;
        return `
        <article class="product-card" data-id="${p.id}">
          <div class="product-img"><img src="${imgPath(cardImg)}" alt="${p.name}" loading="lazy" /></div>
          <div class="product-name">${p.name}</div>
        </article>`;
      })
      .join("");

    grid.querySelectorAll(".product-card").forEach((card) => {
      card.addEventListener("click", () => openModal(card.dataset.id));
    });
  }

  /* ---------- 产品详情弹窗 ---------- */
  const modal = $("#productModal");
  const modalBody = $("#modalBody");

  function specRows(p) {
    return (p.specs || [])
      .filter(([k, v]) => k || v)
      .map(([k, v]) => {
        // 颜色项：若配置了多色，渲染为可点击色块，点击切换左侧大图
        if (k === "颜色" && p.colors) {
          const sw = p.colors
            .map(
              (c, i) =>
                `<span class="swatch ${i === 0 ? "active" : ""}" data-img="${imgPath(c.img)}" data-name="${c.name}" title="${c.name}"><span class="dot ${c.name === "碳纤" ? "dot-carbon" : ""}" ${c.name === "碳纤" ? "" : `style="background:${c.swatch}"`}></span>${c.name}</span>`
            )
            .join("");
          return `<tr><td>${k}</td><td><div class="swatches">${sw}</div></td></tr>`;
        }
        return `<tr><td>${k}</td><td>${v}</td></tr>`;
      })
      .join("");
  }

  function priceRows(prices) {
    return (prices || [])
      .map(
        ([label, price]) =>
          `<div class="price-row"><span class="p-label">${label}</span><span class="p-price">${price}</span></div>`
      )
      .join("");
  }

  function openModal(id) {
    const p = PRODUCTS.find((x) => x.id === id);
    if (!p || !modalBody) return;
    const modalImg = p.colors ? p.colors[0].img : p.img;
    modalBody.innerHTML = `
      <div class="modal-left">
        <div class="modal-img"><img src="${imgPath(modalImg)}" alt="${p.name}" /></div>
        <p class="modal-desc">${p.desc || ""}</p>
      </div>
      <div class="modal-detail">
        <div class="modal-name">${p.name}</div>
        <div class="modal-en">${p.en}</div>
        <table class="spec-table">${specRows(p)}</table>
        <div class="price-box">
          <h4>产品配置 / 零售价</h4>
          ${priceRows(p.prices)}
        </div>
      </div>`;
    // 弹窗内颜色选择：切换左侧大图
    modalBody.querySelectorAll(".swatch").forEach((sw) => {
      sw.addEventListener("click", () => {
        modalBody.querySelectorAll(".swatch").forEach((x) => x.classList.remove("active"));
        sw.classList.add("active");
        const img = modalBody.querySelector(".modal-img img");
        if (img) img.src = sw.dataset.img;
      });
    });
    // 点击弹窗大图 → 打开全屏应用画廊
    const gImg = modalBody.querySelector(".modal-img img");
    if (gImg) {
      gImg.style.cursor = "zoom-in";
      gImg.addEventListener("click", () => openGallery(p));
    }
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  if (modal) {
    modal.querySelectorAll("[data-close]").forEach((el) =>
      el.addEventListener("click", closeModal)
    );
  }

  // 移动端：顶部下滑 / 底部上滑手势关闭详情弹窗
  const modalPanel = $("#modalPanel");
  let touchStartY = 0;
  let touchStartTop = 0;
  let touchStartMax = 0;
  if (modalPanel) {
    modalPanel.addEventListener(
      "touchstart",
      (e) => {
        touchStartY = e.touches[0].clientY;
        touchStartTop = modalBody.scrollTop;
        touchStartMax = modalBody.scrollHeight - modalBody.clientHeight;
      },
      { passive: true }
    );
    modalPanel.addEventListener("touchend", (e) => {
      const dy = e.changedTouches[0].clientY - touchStartY;
      const atTop = touchStartTop <= 1;
      const atBottom = touchStartTop >= touchStartMax - 1;
      if ((atTop && dy > 80) || (atBottom && dy < -80)) closeModal();
    });
  }

  /* ---------- 产品应用画廊（全屏胶片，左右循环拖拽） ---------- */
  const GALLERY_COUNT = 6;
  const overlay = $("#galleryOverlay");
  const reel = $("#galleryReel");
  const dotsBox = $("#galleryDots");
  const galleryBack = $("#galleryBack");
  const galleryPrev = $("#galleryPrev");
  const galleryNext = $("#galleryNext");

  let frames = [];
  let cur = 0;
  let frameW = 0;
  let gap = 26;
  let dragging = false;

  function gallerySources(p) {
    const g = p.gallery || [];
    const out = [];
    for (let i = 0; i < GALLERY_COUNT; i++) {
      out.push(g[i] || "brand/gallery-placeholder.webp");
    }
    return out;
  }

  function measureFrame() {
    const f = reel.querySelector(".film-frame");
    if (!f) return;
    gap = parseFloat(getComputedStyle(reel).gap) || 26;
    frameW = f.offsetWidth + gap;
  }

  function positionReel(animate) {
    measureFrame();
    const f = reel.querySelector(".film-frame");
    const fW = f ? f.offsetWidth : 0;
    const view = reel.parentElement.getBoundingClientRect();
    const idx = cur + frames.length; // 第二份副本，保证两端可无缝循环
    const center = idx * frameW + fW / 2;
    const x = view.width / 2 - center;
    reel.style.transition = animate ? "transform .35s ease" : "none";
    reel.style.transform = `translateX(${x}px)`;
  }

  function syncDots() {
    dotsBox.querySelectorAll(".gallery-dot").forEach((d, i) =>
      d.classList.toggle("active", i === cur)
    );
  }

  // 中央帧高亮悬浮，相邻帧弱化
  function syncFrameStates() {
    const all = reel.querySelectorAll(".film-frame");
    const N = frames.length;
    const center = cur + N;
    all.forEach((f, i) => {
      const diff = Math.abs(i - center);
      const d = Math.min(diff, N - diff);
      f.classList.toggle("is-active", d === 0);
      f.classList.toggle("is-side", d !== 0);
    });
  }

  function goTo(i) {
    cur = (i + frames.length) % frames.length;
    positionReel(true);
    syncDots();
    syncFrameStates();
  }

  function renderGallery(p) {
    frames = gallerySources(p);
    const doubled = frames.concat(frames);
    reel.innerHTML = doubled
      .map(
        (src, i) => `
        <div class="film-frame">
          <span class="corner tl"></span><span class="corner tr"></span>
          <span class="corner bl"></span><span class="corner br"></span>
          <div class="film-photo">
            <img src="${imgPath(src)}" alt="${p.name} 应用场景 ${(i % frames.length) + 1}" loading="lazy" />
            <span class="film-no">${(i % frames.length) + 1} / ${frames.length}</span>
          </div>
        </div>`
      )
      .join("");
    dotsBox.innerHTML = frames
      .map((_, i) => `<span class="gallery-dot ${i === 0 ? "active" : ""}" data-i="${i}"></span>`)
      .join("");
    cur = 0;
    requestAnimationFrame(() => {
      positionReel(false);
      syncFrameStates();
    });
  }

  function openGallery(p) {
    renderGallery(p);
    overlay.hidden = false;
  }

  function closeGallery() {
    overlay.hidden = true;
  }

  if (galleryPrev) galleryPrev.addEventListener("click", () => goTo(cur - 1));
  if (galleryNext) galleryNext.addEventListener("click", () => goTo(cur + 1));
  if (galleryBack) galleryBack.addEventListener("click", closeGallery);

  // 画廊：上滑超过 80px 直接退出
  let galStartY = 0;
  if (overlay) {
    overlay.addEventListener(
      "touchstart",
      (e) => {
        galStartY = e.touches[0].clientY;
      },
      { passive: true }
    );
    overlay.addEventListener("touchend", (e) => {
      const dy = e.changedTouches[0].clientY - galStartY;
      if (dy < -80) closeGallery();
    });
  }
  if (dotsBox) {
    dotsBox.addEventListener("click", (e) => {
      const dot = e.target.closest(".gallery-dot");
      if (dot) goTo(Number(dot.dataset.i));
    });
  }

  // 拖拽循环切换
  let startX = 0;
  let startDx = 0;
  if (reel) {
    reel.addEventListener("pointerdown", (e) => {
      dragging = true;
      startX = e.clientX;
      startDx = 0;
      reel.classList.add("dragging");
      reel.setPointerCapture(e.pointerId);
      reel.style.transition = "none";
    });
    reel.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      startDx = e.clientX - startX;
      const view = reel.parentElement.getBoundingClientRect();
      const idx = cur + frames.length;
      const fW = reel.querySelector(".film-frame").offsetWidth;
      const center = idx * frameW + fW / 2;
      reel.style.transform = `translateX(${view.width / 2 - center + startDx}px)`;
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      reel.classList.remove("dragging");
      const threshold = Math.min(60, frameW * 0.18);
      if (startDx < -threshold) goTo(cur + 1);
      else if (startDx > threshold) goTo(cur - 1);
      else positionReel(true);
    };
    reel.addEventListener("pointerup", endDrag);
    reel.addEventListener("pointercancel", endDrag);
  }

  // Esc：先关画廊，再关详情弹窗
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (overlay && !overlay.hidden) closeGallery();
    else if (modal && !modal.hidden) closeModal();
  });

  window.addEventListener("resize", () => {
    if (overlay && !overlay.hidden) positionReel(false);
  });

  /* ---------- 渠道 ---------- */
  function renderChannels() {
    const box = $("#channelGrid");
    if (!box) return;
    box.innerHTML = (SITE.channels || [])
      .map(
        (c, i) => `
        <div class="channel-card">
          <div class="channel-num">0${i + 1}</div>
          <div class="channel-name">${c.name}</div>
          <div class="channel-en">${c.en}</div>
        </div>`
      )
      .join("");
  }

  /* ---------- 二维码 ---------- */
  function renderQr() {
    const box = $("#qrGrid");
    if (!box) return;
    box.innerHTML = (SITE.qrcodes || [])
      .map(
        (q) => `
        <div class="qr-item">
          <img src="${imgPath(q.img)}" alt="${q.label}" loading="lazy" />
          <div class="qr-label">${q.label}</div>
        </div>`
      )
      .join("");
  }

  /* ---------- 移动端菜单（顶部汉堡，App 式下隐藏保留） ---------- */
  function initNav() {
    const toggle = $("#navToggle");
    const menu = $("#navMenu");
    if (!toggle || !menu) return;
    toggle.addEventListener("click", () => menu.classList.toggle("open"));
    menu.querySelectorAll(".nav-link").forEach((a) =>
      a.addEventListener("click", () => menu.classList.remove("open"))
    );
  }

  /* ---------- 底部 Tab 导航：点击 + 滚动联动高亮 ---------- */
  function initTabbar() {
    const bar = $("#appTabbar");
    if (!bar) return;
    const tabs = Array.from(bar.querySelectorAll(".tab-item"));
    const setActive = (id) =>
      tabs.forEach((t) => t.classList.toggle("active", t.dataset.target === id));
    tabs.forEach((t) =>
      t.addEventListener("click", () => setActive(t.dataset.target))
    );
    const sections = ["home", "products", "factory", "channels", "contact"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (!sections.length) return;
    window.addEventListener(
      "scroll",
      () => {
        const y = window.scrollY + 120;
        let current = sections[0].id;
        for (const s of sections) { if (s.offsetTop <= y) current = s.id; }
        setActive(current);
      },
      { passive: true }
    );
  }

  /* ---------- 初始化 ---------- */
  renderSite();
  renderHonors();
  renderStats();
  renderCulture();
  renderFilters();
  renderProducts();
  renderChannels();
  renderQr();
  initNav();
  initTabbar();
})();
