(() => {
  "use strict";

  const root = document.documentElement;
  const slides = Array.from(document.querySelectorAll(".slide"));
  const thumbs = Array.from(document.querySelectorAll(".thumb"));
  const stage = document.getElementById("portfolioStage");
  const prevButton = document.getElementById("prevSlide");
  const nextButton = document.getElementById("nextSlide");
  const brandHome = document.getElementById("brandHome");
  const currentPage = document.getElementById("currentPage");
  const sectionName = document.getElementById("sectionName");
  const progressBar = document.getElementById("progressBar");
  const overview = document.getElementById("overview");
  const overviewToggle = document.getElementById("overviewToggle");
  const overviewClose = document.getElementById("overviewClose");
  const fullscreenToggle = document.getElementById("fullscreenToggle");
  const behindOverview = [
    document.querySelector(".site-header"),
    document.querySelector(".viewer"),
    document.querySelector(".site-footer")
  ].filter(Boolean);

  const total = slides.length;
  let current = 0;
  let pointerStart = null;
  let lastFocused = null;

  const pad = (number) => String(number).padStart(2, "0");
  const wrap = (number) => (number + total) % total;

  function warmAround(index) {
    [index - 1, index, index + 1].forEach((candidate) => {
      const slide = slides[wrap(candidate)];
      const image = slide && slide.querySelector("img");
      if (image) image.loading = "eager";
    });
  }

  function writeHash(index) {
    try {
      history.replaceState(null, "", `#slide-${index + 1}`);
    } catch (error) {
      // Local previews with strict file settings still work without hash sync.
    }
  }

  function setSlide(requestedIndex, options = {}) {
    const { updateHash = true } = options;
    current = wrap(requestedIndex);
    const activeSlide = slides[current];
    const accent = activeSlide.dataset.accent || "#e953d0";

    slides.forEach((slide, index) => {
      const isActive = index === current;
      slide.classList.toggle("is-active", isActive);
      slide.classList.toggle("is-before", index < current);
      slide.setAttribute("aria-hidden", String(!isActive));
      slide.inert = !isActive;
    });

    thumbs.forEach((thumb, index) => {
      const isCurrent = index === current;
      thumb.classList.toggle("is-current", isCurrent);
      if (isCurrent) {
        thumb.setAttribute("aria-current", "true");
      } else {
        thumb.removeAttribute("aria-current");
      }
    });

    root.style.setProperty("--accent", accent);
    progressBar.style.width = `${((current + 1) / total) * 100}%`;
    currentPage.textContent = pad(current + 1);
    sectionName.textContent = activeSlide.dataset.section || "";

    const previousSlide = slides[wrap(current - 1)];
    const nextSlide = slides[wrap(current + 1)];
    prevButton.setAttribute("aria-label", `上一页：${previousSlide.dataset.title}`);
    prevButton.title = `上一页：${previousSlide.dataset.title}`;
    nextButton.setAttribute("aria-label", `下一页：${nextSlide.dataset.title}`);
    nextButton.title = `下一页：${nextSlide.dataset.title}`;

    document.title = `${pad(current + 1)}｜${activeSlide.dataset.title}｜张玲玲 Lillian Zhang`;

    if (updateHash) writeHash(current);
    warmAround(current);
  }

  function slideFromHash() {
    const match = window.location.hash.match(/^#slide-(\d{1,2})$/);
    if (!match) return current;
    const parsed = Number(match[1]) - 1;
    return parsed >= 0 && parsed < total ? parsed : current;
  }

  function openOverview() {
    if (!overview.hidden) return;
    lastFocused = document.activeElement;
    overview.hidden = false;
    overviewToggle.setAttribute("aria-expanded", "true");
    behindOverview.forEach((element) => {
      element.inert = true;
    });
    overviewClose.focus({ preventScroll: true });
  }

  function closeOverview(options = {}) {
    const { restoreFocus = true } = options;
    if (overview.hidden) return;
    overview.hidden = true;
    overviewToggle.setAttribute("aria-expanded", "false");
    behindOverview.forEach((element) => {
      element.inert = false;
    });
    if (restoreFocus && lastFocused instanceof HTMLElement) {
      lastFocused.focus({ preventScroll: true });
    }
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await root.requestFullscreen();
      }
    } catch (error) {
      // The browser may decline fullscreen outside a direct user gesture.
    }
  }

  function syncFullscreenButton() {
    const isFullscreen = Boolean(document.fullscreenElement);
    fullscreenToggle.setAttribute("aria-pressed", String(isFullscreen));
    fullscreenToggle.setAttribute("aria-label", isFullscreen ? "退出全屏" : "进入全屏");
    fullscreenToggle.title = isFullscreen ? "退出全屏" : "进入全屏";
  }

  prevButton.addEventListener("click", () => setSlide(current - 1));
  nextButton.addEventListener("click", () => setSlide(current + 1));

  brandHome.addEventListener("click", (event) => {
    event.preventDefault();
    setSlide(0);
  });

  overviewToggle.setAttribute("aria-expanded", "false");
  overviewToggle.addEventListener("click", openOverview);
  overviewClose.addEventListener("click", () => closeOverview());

  thumbs.forEach((thumb) => {
    thumb.addEventListener("click", () => {
      setSlide(Number(thumb.dataset.slideIndex));
      closeOverview({ restoreFocus: false });
      stage.focus({ preventScroll: true });
    });
  });

  overview.addEventListener("keydown", (event) => {
    if (event.key !== "Tab") return;
    const focusable = [overviewClose, ...thumbs];
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  if (typeof root.requestFullscreen === "function") {
    fullscreenToggle.addEventListener("click", toggleFullscreen);
    document.addEventListener("fullscreenchange", syncFullscreenButton);
  } else {
    fullscreenToggle.hidden = true;
  }

  document.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    if (!overview.hidden) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeOverview();
      }
      return;
    }

    switch (event.key) {
      case "ArrowRight":
      case "PageDown":
        event.preventDefault();
        setSlide(current + 1);
        break;
      case "ArrowLeft":
      case "PageUp":
        event.preventDefault();
        setSlide(current - 1);
        break;
      case "Home":
        event.preventDefault();
        setSlide(0);
        break;
      case "End":
        event.preventDefault();
        setSlide(total - 1);
        break;
      case "g":
      case "G":
        event.preventDefault();
        openOverview();
        break;
      case "f":
      case "F":
        if (typeof root.requestFullscreen === "function") {
          event.preventDefault();
          toggleFullscreen();
        }
        break;
      default:
        break;
    }
  });

  stage.setAttribute("tabindex", "-1");
  stage.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pointerStart = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY
    };
  });

  stage.addEventListener("pointerup", (event) => {
    if (!pointerStart || pointerStart.id !== event.pointerId) return;
    const deltaX = event.clientX - pointerStart.x;
    const deltaY = event.clientY - pointerStart.y;
    pointerStart = null;

    if (Math.abs(deltaX) < 52 || Math.abs(deltaX) < Math.abs(deltaY) * 1.2) return;
    setSlide(current + (deltaX < 0 ? 1 : -1));
  });

  stage.addEventListener("pointercancel", () => {
    pointerStart = null;
  });

  window.addEventListener("hashchange", () => {
    const target = slideFromHash();
    if (target !== current) setSlide(target, { updateHash: false });
  });

  setSlide(slideFromHash(), { updateHash: false });
  writeHash(current);
  syncFullscreenButton();
})();
