/* Felipe Fonseca · Portfólio — interações */
(function () {
  "use strict";

  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Tema claro / escuro ---------- */
  const THEME_KEY = "ff-theme";
  const store = (v) => { try { localStorage.setItem(THEME_KEY, v); } catch (e) { /* ignore */ } };

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#00041c" : "#f4f7fc");
    document.querySelectorAll(".theme-toggle").forEach((b) =>
      b.setAttribute("aria-label", theme === "dark" ? "Ativar modo claro" : "Ativar modo escuro"));
  }
  applyTheme(root.getAttribute("data-theme") || "dark");

  document.querySelectorAll(".theme-toggle").forEach((btn) => {
    btn.addEventListener("click", (ev) => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      store(next);
      if (!document.startViewTransition || reduceMotion) { applyTheme(next); return; }
      // Transição circular a partir do botão
      const r = btn.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const t = document.startViewTransition(() => applyTheme(next));
      t.ready.then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
          { duration: 600, easing: "cubic-bezier(.2,.8,.2,1)", pseudoElement: "::view-transition-new(root)" }
        );
      }).catch(() => {});
    });
  });

  /* ---------- Header / menu mobile ---------- */
  const header = document.querySelector(".site-header");
  const onScrollHeader = () => header && header.classList.toggle("scrolled", scrollY > 8);
  onScrollHeader();
  addEventListener("scroll", onScrollHeader, { passive: true });

  const menuBtn = document.querySelector(".menu-toggle");
  if (menuBtn) {
    menuBtn.addEventListener("click", () => {
      const open = document.body.classList.toggle("nav-open");
      menuBtn.setAttribute("aria-expanded", open);
    });
    document.querySelectorAll(".main-nav a").forEach((a) =>
      a.addEventListener("click", () => document.body.classList.remove("nav-open")));
    addEventListener("keydown", (e) => { if (e.key === "Escape") document.body.classList.remove("nav-open"); });
  }

  /* ---------- Ano no rodapé ---------- */
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- Reveal ao rolar ---------- */
  const revealEls = document.querySelectorAll(".reveal, .lang");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* ---------- Efeito de digitação ---------- */
  const typed = document.querySelector("[data-typed]");
  if (typed) {
    const words = JSON.parse(typed.getAttribute("data-typed"));
    if (reduceMotion) { typed.textContent = words[0]; }
    else {
      let w = 0, c = 0, del = false;
      (function tick() {
        const word = words[w];
        typed.textContent = word.slice(0, c);
        if (!del && c < word.length) { c++; setTimeout(tick, 70); }
        else if (!del) { del = true; setTimeout(tick, 1600); }
        else if (c > 0) { c--; setTimeout(tick, 35); }
        else { del = false; w = (w + 1) % words.length; setTimeout(tick, 300); }
      })();
    }
  }

  /* ---------- Contadores ---------- */
  const counters = document.querySelectorAll("[data-count]");
  if (counters.length) {
    const run = (el) => {
      const target = +el.getAttribute("data-count");
      const suffix = el.getAttribute("data-suffix") || "";
      if (reduceMotion) { el.textContent = target + suffix; return; }
      const start = performance.now(), dur = 1400;
      (function step(now) {
        const p = Math.min((now - start) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
        if (p < 1) requestAnimationFrame(step);
      })(start);
    };
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { run(en.target); cio.unobserve(en.target); } });
    }, { threshold: 0.5 });
    counters.forEach((el) => cio.observe(el));
  }

  /* ---------- Tilt da foto (Home) ---------- */
  const frame = document.querySelector(".photo-frame");
  if (frame && !reduceMotion && matchMedia("(hover: hover)").matches) {
    const hero = document.querySelector(".hero");
    hero.addEventListener("mousemove", (e) => {
      const r = frame.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / innerWidth;
      const dy = (e.clientY - (r.top + r.height / 2)) / innerHeight;
      frame.style.setProperty("--ry", (dx * 14).toFixed(2) + "deg");
      frame.style.setProperty("--rx", (-dy * 14).toFixed(2) + "deg");
    });
    hero.addEventListener("mouseleave", () => {
      frame.style.setProperty("--ry", "0deg");
      frame.style.setProperty("--rx", "0deg");
    });
  }

  /* ---------- Parallax ---------- */
  const layers = document.querySelectorAll("[data-speed]");
  if (layers.length && !reduceMotion) {
    let mx = 0, my = 0, ticking = false;
    const update = () => {
      const sy = scrollY;
      layers.forEach((el) => {
        const s = parseFloat(el.getAttribute("data-speed"));
        const base = el.closest(".parallax-band") ? (el.closest(".parallax-band").offsetTop - innerHeight / 2) : 0;
        const ty = (sy - base) * s;
        const mxv = el.hasAttribute("data-mouse") ? mx * s * 60 : 0;
        const myv = el.hasAttribute("data-mouse") ? my * s * 60 : 0;
        el.style.transform = `translate3d(${mxv}px, ${ty + myv}px, 0)`;
      });
      ticking = false;
    };
    const req = () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } };
    addEventListener("scroll", req, { passive: true });
    addEventListener("mousemove", (e) => {
      mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; req();
    }, { passive: true });
    update();
  }

  /* ---------- Linha do tempo: progresso + expandir ---------- */
  const timeline = document.querySelector(".timeline");
  if (timeline) {
    const bar = timeline.querySelector(".progress");
    const upd = () => {
      const r = timeline.getBoundingClientRect();
      const p = Math.min(Math.max((innerHeight * 0.6 - r.top) / r.height, 0), 1);
      bar.style.height = (p * 100) + "%";
    };
    addEventListener("scroll", upd, { passive: true }); upd();

    timeline.querySelectorAll(".t-toggle").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".t-item");
        const open = item.classList.toggle("open");
        btn.setAttribute("aria-expanded", open);
        btn.querySelector("span").textContent = open ? "Mostrar menos" : "Ver detalhes";
      });
    });
  }

  /* ---------- Navegação interna do currículo (scrollspy) ---------- */
  const cvLinks = document.querySelectorAll(".cv-nav a");
  if (cvLinks.length) {
    const sections = [...cvLinks].map((a) => document.querySelector(a.getAttribute("href")));
    const spy = () => {
      let idx = 0;
      sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * 0.35) idx = i; });
      cvLinks.forEach((a, i) => a.classList.toggle("active", i === idx));
    };
    addEventListener("scroll", spy, { passive: true }); spy();
  }

  /* ---------- Filtro de cursos ---------- */
  const filterBtns = document.querySelectorAll(".filter-btn");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => { b.classList.remove("active"); b.setAttribute("aria-pressed", "false"); });
      btn.classList.add("active"); btn.setAttribute("aria-pressed", "true");
      const f = btn.getAttribute("data-filter");
      document.querySelectorAll(".course").forEach((c, i) => {
        const show = f === "all" || c.getAttribute("data-cat").split(" ").includes(f);
        c.classList.toggle("hide", !show);
        if (show && !reduceMotion) {
          c.animate([{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }],
            { duration: 400, delay: i * 25, easing: "ease-out", fill: "backwards" });
        }
      });
    });
  });

  /* ---------- Botão flutuante de download ---------- */
  const fab = document.querySelector(".fab-download");
  if (fab) {
    const t = () => fab.classList.toggle("show", scrollY > innerHeight * 0.6);
    addEventListener("scroll", t, { passive: true }); t();
  }

  /* ---------- Brilho que segue o mouse (Serviços) ---------- */
  document.querySelectorAll(".service").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - r.left) + "px");
      card.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  /* ---------- Copiar contato ---------- */
  const toast = document.querySelector(".toast");
  let toastTimer;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg; toast.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  };
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      e.preventDefault(); e.stopPropagation();
      const text = btn.getAttribute("data-copy");
      try { await navigator.clipboard.writeText(text); showToast("Copiado: " + text); }
      catch (err) { showToast(text); }
    });
  });

  /* =========================================================
     Layout v2 · interações extras
     ========================================================= */

  /* Barra de progresso de leitura */
  const prog = document.createElement("div");
  prog.className = "scroll-progress"; prog.setAttribute("aria-hidden", "true");
  document.body.appendChild(prog);
  const updProg = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = "scaleX(" + (max > 0 ? Math.min(scrollY / max, 1) : 0) + ")";
  };
  addEventListener("scroll", updProg, { passive: true }); addEventListener("resize", updProg); updProg();

  /* WhatsApp flutuante */
  const wa = document.createElement("a");
  wa.className = "wa-float";
  wa.href = "https://wa.me/5511945352003?text=Ol%C3%A1%20Felipe%21%20Vi%20seu%20portf%C3%B3lio%20e%20gostaria%20de%20conversar.";
  wa.target = "_blank"; wa.rel = "noopener"; wa.setAttribute("aria-label", "Conversar no WhatsApp");
  wa.innerHTML = '<span>Fale comigo no WhatsApp</span><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.48-1.75-1.65-2.05-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.3 1.27.49 1.7.63.71.23 1.36.2 1.88.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.04 21.8h-.01a9.8 9.8 0 0 1-5-1.37l-.36-.21-3.72.98 1-3.63-.24-.37a9.78 9.78 0 0 1-1.5-5.22c0-5.41 4.4-9.8 9.83-9.8a9.8 9.8 0 0 1 9.8 9.82c0 5.41-4.4 9.8-9.8 9.8zm8.36-18.16A11.75 11.75 0 0 0 12.04.2C5.5.2.2 5.5.2 12.04c0 2.09.55 4.13 1.59 5.93L.1 24l6.17-1.62a11.8 11.8 0 0 0 5.66 1.44h.01c6.53 0 11.84-5.31 11.84-11.84 0-3.16-1.230-6.140-3.470-8.370z"/></svg>';
  document.body.appendChild(wa);

  /* Brilho que segue o mouse nos cartões */
  document.querySelectorAll(".svc-card, .proj-card, .stat, .edu-card, .contact-card, .t-card, .course, .faq-item, .step, .skill-group").forEach((el) => {
    el.classList.add("spot");
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", (e.clientX - r.left) + "px");
      el.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  /* Carrossel (setas, teclado e arrastar com o mouse) */
  document.querySelectorAll("[data-carousel]").forEach((car) => {
    const track = car.querySelector(".carousel-track");
    const btns = car.querySelectorAll(".car-btn");
    const stepSize = () => { const c = track.firstElementChild; return c ? c.getBoundingClientRect().width + 22 : track.clientWidth; };
    const upd = () => {
      const max = track.scrollWidth - track.clientWidth - 2;
      btns.forEach((b) => { b.disabled = (+b.dataset.dir < 0) ? track.scrollLeft <= 2 : track.scrollLeft >= max; });
    };
    btns.forEach((b) => b.addEventListener("click", () => track.scrollBy({ left: +b.dataset.dir * stepSize(), behavior: "smooth" })));
    track.addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd); upd();
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); track.scrollBy({ left: stepSize() }); }
      if (e.key === "ArrowLeft") { e.preventDefault(); track.scrollBy({ left: -stepSize() }); }
    });
    let down = false, moved = false, sx = 0, sl = 0;
    track.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") return;
      down = true; moved = false; sx = e.clientX; sl = track.scrollLeft;
    });
    addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (!moved && Math.abs(dx) > 5) { moved = true; track.classList.add("dragging"); }
      if (moved) track.scrollLeft = sl - dx;
    });
    addEventListener("pointerup", () => {
      if (!down) return; down = false;
      if (moved) {
        track.classList.remove("dragging");
        const w = stepSize();
        track.scrollTo({ left: Math.round(track.scrollLeft / w) * w, behavior: "smooth" });
        track.addEventListener("click", (ev) => { ev.preventDefault(); ev.stopPropagation(); }, { capture: true, once: true });
      }
    });
  });

  /* Perguntas frequentes (abre uma por vez) */
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    const q = item.querySelector(".faq-q");
    q.addEventListener("click", () => {
      const open = !item.classList.contains("open");
      faqItems.forEach((o) => { o.classList.remove("open"); o.querySelector(".faq-q").setAttribute("aria-expanded", "false"); });
      if (open) { item.classList.add("open"); q.setAttribute("aria-expanded", "true"); }
    });
  });

  /* "Ver todas as áreas" */
  document.querySelectorAll("[data-more]").forEach((btn) => {
    const target = document.querySelector(btn.dataset.more);
    const label = btn.querySelector("span"); const txt = label.textContent;
    btn.addEventListener("click", () => {
      const open = target.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
      label.textContent = open ? "Mostrar menos" : txt;
    });
  });
})();
