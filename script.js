(() => {
  const LANG_KEY = "gingi_exhibition_lang";
  let currentLang = "zh";

  try {
    const saved = window.localStorage.getItem(LANG_KEY);
    if (saved === "zh" || saved === "en") currentLang = saved;
  } catch {
    // localStorage may be unavailable under strict file:// contexts
  }

  const langToggle = document.getElementById("langToggle");
  const langOptions = langToggle ? langToggle.querySelectorAll(".lang-option") : [];
  const translatable = document.querySelectorAll("[data-zh][data-en]");

  const header = document.getElementById("siteHeader");
  const menuToggle = document.getElementById("menuToggle");
  const siteNav = document.getElementById("siteNav");
  const navLinks = siteNav ? Array.from(siteNav.querySelectorAll(".nav-link")) : [];

  const galleryCards = Array.from(document.querySelectorAll(".gallery-card"));
  const lightbox = document.getElementById("lightbox");
  const lightboxBackdrop = document.getElementById("lightboxBackdrop");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCode = document.getElementById("lightboxCode");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxDesc = document.getElementById("lightboxDesc");
  const lightboxInquire = document.getElementById("lightboxInquire");
  let activeIndex = -1;

  const toast = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2400);
  }

  function applyLanguage(lang) {
    currentLang = lang;
    document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
    document.title =
      lang === "zh"
        ? "GINGI天喻坊｜Dr. Ginger Lai Art & Jewelry 線上藝術與能量珠寶特展"
        : "GINGI™ | Dr. Ginger Lai Art & Jewelry Online Exhibition";

    translatable.forEach((el) => {
      const value = el.getAttribute(lang === "zh" ? "data-zh" : "data-en");
      if (value === null) return;
      if (el.querySelector("a.inline-link")) {
        if (lang === "zh") {
          el.innerHTML =
            '點擊任一作品可放大細賞。若欲了解尺寸、媒材與收藏資訊，歡迎來信洽詢 <a href="mailto:gingerlai@gingi.com" class="inline-link">gingerlai@gingi.com</a>。';
        } else {
          el.innerHTML =
            'Click any piece to view in full screen. For dimensions, materials, and acquisition inquiries, contact <a href="mailto:gingerlai@gingi.com" class="inline-link">gingerlai@gingi.com</a>.';
        }
      } else if (el.querySelector("code")) {
        if (lang === "zh") {
          el.innerHTML =
            '（若您有單幅畫作高清圖檔，隨時可放入 <code>assets/</code> 資料夾擴充線上畫廊）';
        } else {
          el.innerHTML =
            '(High-resolution painting images can be added to the <code>assets/</code> folder anytime to expand this gallery.)';
        }
      } else {
        el.textContent = value;
      }
    });

    langOptions.forEach((opt) => {
      opt.classList.toggle("is-active", opt.dataset.lang === lang);
    });

    if (activeIndex >= 0 && lightbox.classList.contains("is-open")) {
      renderLightbox(activeIndex);
    }

    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
  }

  if (langToggle) {
    langToggle.addEventListener("click", () => {
      applyLanguage(currentLang === "zh" ? "en" : "zh");
    });
  }

  // Mobile Menu
  function closeMenu() {
    if (!siteNav || !menuToggle) return;
    siteNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  }

  if (menuToggle && siteNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = siteNav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
    navLinks.forEach((link) => link.addEventListener("click", closeMenu));
  }

  // Header scroll state + active nav highlighting
  const sectionIds = navLinks
    .map((link) => link.getAttribute("href"))
    .filter((href) => href && href.startsWith("#"));
  const sections = sectionIds
    .map((id) => document.querySelector(id))
    .filter(Boolean);

  function updateScrollState() {
    if (header) {
      header.classList.toggle("is-scrolled", window.scrollY > 24);
    }
    const scrollPos = window.scrollY + 140;
    let currentId = "#home";
    sections.forEach((sec) => {
      if (sec.offsetTop <= scrollPos) {
        currentId = `#${sec.id}`;
      }
    });
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === currentId);
    });
  }

  window.addEventListener("scroll", updateScrollState, { passive: true });
  updateScrollState();

  // Scroll Reveal
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // Lightbox
  function renderLightbox(index) {
    const card = galleryCards[index];
    if (!card) return;
    const code = card.dataset.code || "";
    const title = currentLang === "zh" ? card.dataset.titleZh : card.dataset.titleEn;
    const desc = currentLang === "zh" ? card.dataset.descZh : card.dataset.descEn;
    lightboxImg.src = card.dataset.img || "";
    lightboxImg.alt = `${code} ${title}`;
    lightboxCode.textContent = code;
    lightboxTitle.textContent = title || "";
    lightboxDesc.textContent = desc || "";
    lightboxInquire.href = `mailto:gingerlai@gingi.com?subject=${encodeURIComponent(
      `GINGI Inquiry - ${code} ${card.dataset.titleEn || ""}`
    )}`;
  }

  function openLightbox(index) {
    activeIndex = (index + galleryCards.length) % galleryCards.length;
    renderLightbox(activeIndex);
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    const returnCard = galleryCards[activeIndex];
    activeIndex = -1;
    if (returnCard) {
      const btn = returnCard.querySelector(".gallery-trigger");
      if (btn) btn.focus();
    }
  }

  galleryCards.forEach((card, idx) => {
    const trigger = card.querySelector(".gallery-trigger");
    if (trigger) {
      trigger.addEventListener("click", () => openLightbox(idx));
    }
  });

  if (lightboxBackdrop) lightboxBackdrop.addEventListener("click", closeLightbox);
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxPrev) {
    lightboxPrev.addEventListener("click", () => openLightbox(activeIndex - 1));
  }
  if (lightboxNext) {
    lightboxNext.addEventListener("click", () => openLightbox(activeIndex + 1));
  }

  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") openLightbox(activeIndex - 1);
    if (e.key === "ArrowRight") openLightbox(activeIndex + 1);
  });

  // Copy Email Button
  const copyBtn = document.getElementById("copyEmailBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.copy || "gingerlai@gingi.com";
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          const temp = document.createElement("textarea");
          temp.value = email;
          temp.style.position = "fixed";
          temp.style.opacity = "0";
          document.body.appendChild(temp);
          temp.select();
          document.execCommand("copy");
          document.body.removeChild(temp);
        }
        showToast(
          currentLang === "zh"
            ? `已複製信箱：${email}`
            : `Copied email: ${email}`
        );
      } catch {
        showToast(email);
      }
    });
  }

  // Initialize language
  applyLanguage(currentLang);
})();
