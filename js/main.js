/* =====================================================================
   حملة شبر أخضر — main.js
   - Automatic discovery of any new design images in assets/posts/manifest.json
   - Single-playback video coordination across dramatic ad & 5 reels
   - Full-screen lightbox viewer with keyboard navigation
   - Interactive article reader modal
   - Lazy-loaded live Facebook Page feed embed
   ===================================================================== */

(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
    );

  const ICONS = {
    pot: '<svg viewBox="0 0 24 24"><path d="M5 9h14l-1.5 11h-11L5 9zM4 6h16v3H4z"/></svg>',
    soil: '<svg viewBox="0 0 24 24"><path d="M3 18h18M5 14c2-1 4-1 6 0s4 1 6 0M12 14V8M12 8c-2 0-3-2-3-4 2 0 3 1 3 4zM12 8c2 0 3-2 3-4-2 0-3 1-3 4z"/></svg>',
    leaf: '<svg viewBox="0 0 24 24"><path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19c3-4 6-7 10-10"/></svg>',
    seed: '<svg viewBox="0 0 24 24"><path d="M12 20v-7M12 13c-4 0-6-3-6-7 4 0 6 3 6 7zM12 13c4 0 6-3 6-7-4 0-6 3-6 7zM5 20h14"/></svg>',
    drop: '<svg viewBox="0 0 24 24"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></svg>',
    sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 22v-8h2.7l.4-3.2h-3.1V8.8c0-.9.3-1.6 1.6-1.6h1.7V4.3c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.4H7.4V14h2.8v8h3.3z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
  };
  const icon = (name) => ICONS[name] || "";

  const fmtDate = (iso) => {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString("ar-EG-u-nu-latn", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  /* Pause every other playing video when a new video starts */
  function pauseOtherVideos(except) {
    document.querySelectorAll("video").forEach((v) => {
      if (v !== except && !v.paused) {
        v.pause();
      }
    });
  }

  /* =================================================================
     1. HERO & MAIN DRAMATIC AD
     ================================================================= */
  function renderHero() {
    $("#hero-promise").textContent = SITE.keyPromise;
    $("#hero-desc").textContent = SITE.description;
    $("#footer-desc").textContent = SITE.description;
    $("#year").textContent = new Date().getFullYear();

    const socialLinksHtml = SOCIAL.map(
      (s) =>
        `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(s.name)}" title="${esc(s.name)}">${icon(s.icon)}</a>`
    ).join("");
    $("#nav-social").innerHTML = socialLinksHtml;

    $("#hero-social").innerHTML = SOCIAL.map(
      (s) =>
        `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${icon(s.icon)}<span>${esc(s.name)}</span></a></li>`
    ).join("");

    const video = $("#ad-video");
    const stage = $("#video-card");
    const playBtn = $("#video-play");
    const watchBtn = $("#hero-watch-btn");

    video.poster = MAIN_AD.poster;
    video.src = MAIN_AD.src;
    video.setAttribute("aria-label", MAIN_AD.title);
    $("#video-duration").textContent = MAIN_AD.duration;

    const startAd = () => {
      pauseOtherVideos(video);
      stage.classList.add("is-playing");
      video.controls = true;
      video.play().catch(() => {});
    };

    playBtn.addEventListener("click", startAd);
    watchBtn.addEventListener("click", () => {
      stage.scrollIntoView({ behavior: "smooth", block: "center" });
      startAd();
    });
    video.addEventListener("play", () => pauseOtherVideos(video));
    video.addEventListener("ended", () => {
      stage.classList.remove("is-playing");
      video.controls = false;
    });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => {
            if (!e.isIntersecting && !video.paused) video.pause();
          }),
        { threshold: 0.2 }
      ).observe(video);
    }
  }

  /* =================================================================
     2. STATS BAND
     ================================================================= */
  function renderStats() {
    $("#stats-grid").innerHTML = STATS.map(
      (s) => `
      <article class="stat-card ${s.accent === "warm" ? "stat-card--warm" : ""} reveal">
        <div class="stat-card__value">${esc(s.value)}</div>
        <div class="stat-card__label">${esc(s.label)}</div>
        <p class="stat-card__note">${esc(s.note)}</p>
      </article>`
    ).join("");
  }

  /* =================================================================
     3. CAMPAIGN REELS
     ================================================================= */
  function renderReels() {
    const rail = $("#reels-grid");
    rail.innerHTML = REELS.map(
      (r) => `
      <article class="reel-card" data-reel-id="${esc(r.id)}">
        <div class="reel-card__media">
          <video
            preload="metadata"
            playsinline
            controlslist="nodownload"
            poster="${esc(r.poster)}"
            src="${esc(r.src)}"
            aria-label="${esc(r.title)}"
          ></video>
          <div class="reel-card__overlay">
            <div class="reel-card__top">
              <span class="badge badge--warm">${esc(r.tag)}</span>
              <span class="badge badge--dark">${esc(r.duration)}</span>
            </div>
            <button type="button" class="reel-card__play" aria-label="تشغيل ${esc(r.title)}">
              <svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg>
            </button>
            <span></span>
          </div>
        </div>
        <div class="reel-card__body">
          <h3>${esc(r.title)}</h3>
          <p>${esc(r.summary)}</p>
          ${
            r.postUrl
              ? `<a class="reel-card__link" href="${esc(r.postUrl)}" target="_blank" rel="noopener noreferrer">مشاهدة المنشور على X ↗</a>`
              : ""
          }
        </div>
      </article>`
    ).join("");

    rail.querySelectorAll(".reel-card").forEach((card) => {
      const video = $("video", card);
      const btn = $(".reel-card__play", card);
      btn.addEventListener("click", () => {
        pauseOtherVideos(video);
        card.classList.add("is-playing");
        video.controls = true;
        video.play().catch(() => {});
      });
      video.addEventListener("play", () => {
        pauseOtherVideos(video);
        card.classList.add("is-playing");
        video.controls = true;
      });
      video.addEventListener("ended", () => {
        card.classList.remove("is-playing");
        video.controls = false;
      });
    });

    const step = () => Math.min(rail.clientWidth * 0.8, 320);
    $("#reels-prev").addEventListener("click", () => rail.scrollBy({ left: step(), behavior: "smooth" }));
    $("#reels-next").addEventListener("click", () => rail.scrollBy({ left: -step(), behavior: "smooth" }));
  }

  /* =================================================================
     4. SOCIAL DESIGNS GALLERY + AUTO-MANIFEST LOADER
     ================================================================= */
  let allPosts = [...POSTS];
  let activeCategory = "all";
  let lightboxItems = [];
  let lightboxIdx = 0;

  async function loadAutoSyncedPosts() {
    try {
      const res = await fetch("assets/posts/manifest.json", { cache: "no-cache" });
      if (!res.ok) return;
      const manifest = await res.json();
      if (!Array.isArray(manifest.items)) return;

      const knownFiles = new Set(allPosts.map((p) => p.file));
      const extras = manifest.items
        .filter((item) => item.file && !knownFiles.has(item.file))
        .map((item, idx) => ({
          id: `auto-${idx + 1}`,
          file: item.file,
          image: item.image,
          category: "awareness",
          title: item.title || "تصميم جديد من حملة شبر أخضر",
          caption: "تصميم مضاف تلقائياً من مكتبة حملة شبر أخضر. #شبر_أخضر",
          date: item.addedAt || "",
          url: "https://www.facebook.com/ShebrAkhdar",
        }));

      if (extras.length) {
        allPosts = [...extras, ...allPosts];
        renderPosts();
      }
    } catch {
      /* Static fallback already rendered from POSTS */
    }
  }

  function renderPostFilters() {
    const container = $("#post-filters");
    container.innerHTML = Object.entries(POST_CATEGORIES)
      .map(
        ([key, label]) =>
          `<button type="button" class="filter" data-cat="${key}" aria-pressed="${key === activeCategory}">${esc(label)}</button>`
      )
      .join("");

    container.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter");
      if (!btn) return;
      activeCategory = btn.dataset.cat;
      container.querySelectorAll(".filter").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      renderPosts(true);
    });
  }

  function renderPosts(immediate = false) {
    const list = activeCategory === "all" ? allPosts : allPosts.filter((p) => p.category === activeCategory);
    const grid = $("#posts-grid");
    grid.innerHTML = list
      .map(
        (p, idx) => `
      <article class="post-card reveal${immediate ? " is-visible" : ""}">
        <button type="button" class="post-card__media" data-open-post="${idx}" aria-label="تكبير تصميم: ${esc(p.title)}">
          <img src="${esc(p.image)}" alt="${esc(p.title)}" loading="lazy" />
          <span class="post-card__zoom">تكبير التصميم</span>
        </button>
        <div class="post-card__body">
          <div class="post-card__top">
            <span class="badge badge--sage">${esc(POST_CATEGORIES[p.category] || "تصميم الحملة")}</span>
            <span class="post-card__date">${fmtDate(p.date)}</span>
          </div>
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.caption)}</p>
        </div>
      </article>`
      )
      .join("");

    grid.querySelectorAll("[data-open-post]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.openPost);
        openLightbox(
          list.map((p) => ({
            image: p.image,
            title: p.title,
            category: POST_CATEGORIES[p.category] || "تصميم الحملة",
            date: fmtDate(p.date),
            caption: p.caption,
            url: p.url,
          })),
          idx
        );
      });
    });

    observeReveals(grid);
  }

  function initLiveFacebookToggle() {
    const btn = $("#toggle-fb-feed");
    const wrap = $("#fb-embed-wrap");
    const slot = $("#fb-embed-slot");
    let loaded = false;

    btn.addEventListener("click", () => {
      const willOpen = wrap.hidden;
      wrap.hidden = !willOpen;
      btn.setAttribute("aria-expanded", String(willOpen));
      btn.textContent = willOpen ? "إخفاء منشورات فيسبوك المباشرة" : "عرض آخر منشورات فيسبوك مباشرة";

      if (willOpen && !loaded) {
        loaded = true;
        const w = Math.min(500, Math.max(300, Math.floor(slot.clientWidth - 24)));
        const src =
          "https://www.facebook.com/plugins/page.php?" +
          new URLSearchParams({
            href: "https://www.facebook.com/ShebrAkhdar",
            tabs: "timeline",
            width: String(w),
            height: "580",
            small_header: "true",
            adapt_container_width: "true",
            hide_cover: "false",
            show_facepile: "false",
          }).toString();

        slot.innerHTML = `<iframe title="صفحة حملة شبر أخضر على فيسبوك" src="${src}" width="${w}" height="580" style="border:none;overflow:hidden;border-radius:12px;" scrolling="no" frameborder="0" allowfullscreen="true" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"></iframe>`;
      }
    });
  }

  /* =================================================================
     5. 6-STEP PLANTING GUIDE & 6. BEGINNER PLANTS
     ================================================================= */
  function renderCareSteps() {
    $("#basics-grid").innerHTML = CARE_STEPS.map(
      (s) => `
      <li class="step-card reveal">
        <div class="step-card__head">
          <span class="step-card__num" aria-hidden="true">${esc(s.num)}</span>
          <span class="step-card__icon" aria-hidden="true">${icon(s.icon)}</span>
        </div>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.text)}</p>
      </li>`
    ).join("");
  }

  function renderPlants() {
    const rail = $("#plants-grid");
    rail.innerHTML = PLANTS.map(
      (p) => `
      <article class="plant-card ${p.featured ? "plant-card--featured" : ""}">
        <div class="plant-card__head">
          <div>
            <h3>${esc(p.name)}</h3>
            <span class="plant-card__place">${esc(p.place)}</span>
          </div>
          <span class="badge ${p.featured ? "badge--warm" : "badge--sage"}">${esc(p.level)}</span>
        </div>
        <ul class="plant-card__specs">
          <li>${icon("sun")}<div><b>الإضاءة</b><span>${esc(p.light)}</span></div></li>
          <li>${icon("drop")}<div><b>الري</b><span>${esc(p.water)}</span></div></li>
        </ul>
        <div class="plant-card__warn">
          <strong>خلّي بالك:</strong> ${esc(p.warning)}
        </div>
      </article>`
    ).join("");

    const step = () => Math.min(rail.clientWidth * 0.85, 350);
    $("#plants-prev").addEventListener("click", () => rail.scrollBy({ left: step(), behavior: "smooth" }));
    $("#plants-next").addEventListener("click", () => rail.scrollBy({ left: -step(), behavior: "smooth" }));
  }

  /* =================================================================
     7. PRINT & FIELD MATERIALS
     ================================================================= */
  function renderPrintItems() {
    const grid = $("#print-grid");
    grid.innerHTML = PRINT_ITEMS.map(
      (item, idx) => `
      <article class="print-card reveal">
        <button type="button" class="print-card__media" data-open-print="${idx}" aria-label="معاينة ${esc(item.title)}">
          <img src="${esc(item.image)}" alt="${esc(item.title)}" loading="lazy" />
        </button>
        <div class="print-card__body">
          <span class="badge badge--sage">${esc(item.badge)}</span>
          <h3>${esc(item.title)}</h3>
          <p>${esc(item.subtitle)}</p>
          <div class="print-card__actions">
            <button type="button" class="btn btn--outline" data-open-print="${idx}">عرض بالحجم الكامل</button>
            ${
              item.pdf
                ? `<a class="btn btn--primary" href="${esc(item.pdf)}" download>تحميل PDF</a>`
                : ""
            }
          </div>
        </div>
      </article>`
    ).join("");

    grid.querySelectorAll("[data-open-print]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.openPrint);
        openLightbox(
          PRINT_ITEMS.map((item) => ({
            image: item.image,
            title: item.title,
            category: item.badge,
            date: "",
            caption: item.subtitle,
            pdf: item.pdf,
          })),
          idx
        );
      });
    });
  }

  /* =================================================================
     8. ARTICLES + FULL READER MODAL
     ================================================================= */
  function renderArticles() {
    const [featured, ...rest] = ARTICLES;
    const stackHtml = rest
      .map(
        (a) => `
      <article class="article-item reveal">
        <div class="article-item__media">
          <img src="${esc(a.image)}" alt="${esc(a.title)}" loading="lazy" />
        </div>
        <div class="article-item__body">
          <span class="badge badge--sage">${esc(a.category)}</span>
          <h4>${esc(a.title)}</h4>
          <p>${esc(a.excerpt)}</p>
          <div class="article-item__foot">
            <span>${fmtDate(a.date)} · ${esc(a.readTime)}</span>
            <button type="button" class="read-more-btn" data-open-article="${esc(a.id)}">اقرأ المقال ←</button>
          </div>
        </div>
      </article>`
      )
      .join("");

    $("#articles-grid").innerHTML = `
      <article class="article-feature reveal">
        <img class="article-feature__bg" src="${esc(featured.image)}" alt="" loading="lazy" />
        <div class="article-feature__body">
          <span class="badge badge--warm">${esc(featured.category)}</span>
          <h3>${esc(featured.title)}</h3>
          <p>${esc(featured.excerpt)}</p>
          <div class="article-feature__foot">
            <span>${fmtDate(featured.date)} · ${esc(featured.readTime)}</span>
            <button type="button" class="read-more-btn read-more-btn--light" data-open-article="${esc(featured.id)}">اقرأ المقال كاملاً ←</button>
          </div>
        </div>
      </article>
      <div class="article-stack">${stackHtml}</div>`;

    document.querySelectorAll("[data-open-article]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const art = ARTICLES.find((a) => a.id === btn.dataset.openArticle);
        if (art) openArticleModal(art);
      });
    });
  }

  function openArticleModal(article) {
    const modal = $("#article-modal");
    $("#am-img").src = article.image;
    $("#am-img").alt = article.title;
    $("#am-cat").textContent = article.category;
    $("#am-meta").textContent = `${fmtDate(article.date)} · وقت القراءة: ${article.readTime}`;
    $("#article-modal-title").textContent = article.title;
    $("#am-content").innerHTML = article.body.map((para) => `<p>${esc(para)}</p>`).join("");
    modal.hidden = false;
    document.body.classList.add("modal-open");
  }

  /* =================================================================
     LIGHTBOX CONTROLLER
     ================================================================= */
  function openLightbox(items, idx) {
    lightboxItems = items;
    lightboxIdx = idx;
    updateLightbox();
    $("#lightbox").hidden = false;
    document.body.classList.add("modal-open");
  }

  function updateLightbox() {
    const item = lightboxItems[lightboxIdx];
    if (!item) return;
    $("#lb-img").src = item.image;
    $("#lb-img").alt = item.title;
    $("#lb-cat").textContent = item.category || "";
    $("#lb-date").textContent = item.date || "";
    $("#lightbox-title").textContent = item.title || "";
    $("#lb-caption").textContent = item.caption || "";

    const links = [];
    if (item.url) {
      links.push(
        `<a class="btn btn--primary" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">فتح على المنصة ↗</a>`
      );
    }
    if (item.pdf) {
      links.push(`<a class="btn btn--warm" href="${esc(item.pdf)}" download>تحميل الفلاير PDF</a>`);
    }
    $("#lb-links").innerHTML = links.join("");

    const single = lightboxItems.length <= 1;
    $("#lb-prev").hidden = single;
    $("#lb-next").hidden = single;
  }

  function initModals() {
    const closeAll = () => {
      $("#lightbox").hidden = true;
      $("#article-modal").hidden = true;
      document.body.classList.remove("modal-open");
    };

    document.querySelectorAll("[data-close-modal]").forEach((el) => el.addEventListener("click", closeAll));

    $("#lb-prev").addEventListener("click", () => {
      lightboxIdx = (lightboxIdx - 1 + lightboxItems.length) % lightboxItems.length;
      updateLightbox();
    });
    $("#lb-next").addEventListener("click", () => {
      lightboxIdx = (lightboxIdx + 1) % lightboxItems.length;
      updateLightbox();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAll();
      if (!$("#lightbox").hidden && lightboxItems.length > 1) {
        if (e.key === "ArrowLeft") {
          lightboxIdx = (lightboxIdx + 1) % lightboxItems.length;
          updateLightbox();
        } else if (e.key === "ArrowRight") {
          lightboxIdx = (lightboxIdx - 1 + lightboxItems.length) % lightboxItems.length;
          updateLightbox();
        }
      }
    });
  }

  /* =================================================================
     FOOTER, NAV & REVEAL
     ================================================================= */
  function renderFooter() {
    $("#footer-goals").innerHTML = GOALS.map((g) => `<li>${esc(g)}</li>`).join("");
    $("#footer-social").innerHTML = SOCIAL.map(
      (s) =>
        `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(s.name)}" title="${esc(s.name)}">${icon(s.icon)}</a></li>`
    ).join("");
  }

  function initNav() {
    const nav = $("#nav");
    const toggle = $("#nav-toggle");
    const links = $("#nav-links");

    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");
    });

    links.addEventListener("click", (e) => {
      if (e.target.tagName === "A") {
        links.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });

    const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const sectionIds = ["ad", "reels", "posts", "care", "print", "articles"];
    const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
    const anchors = [...links.querySelectorAll("a")];
    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              anchors.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${e.target.id}`));
            }
          });
        },
        { rootMargin: "-35% 0px -55% 0px" }
      );
      sections.forEach((s) => obs.observe(s));
    }
  }

  let _revealObs;
  function observeReveals(root = document) {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const els = root.querySelectorAll(".reveal:not(.is-visible)");
    if (reduce || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    _revealObs =
      _revealObs ||
      new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("is-visible");
              obs.unobserve(e.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
      );
    els.forEach((el) => _revealObs.observe(el));
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderHero();
    renderStats();
    renderReels();
    renderPostFilters();
    renderPosts();
    loadAutoSyncedPosts();
    initLiveFacebookToggle();
    renderCareSteps();
    renderPlants();
    renderPrintItems();
    renderArticles();
    renderFooter();
    initModals();
    initNav();
    observeReveals();
  });
})();
