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

  /* Carrossel com profundidade (serviços da home) */
  document.querySelectorAll("[data-coverflow]").forEach((cf) => {
    const stage = cf.querySelector(".cf-stage");
    const cards = [...stage.querySelectorAll(".svc-card")];
    const n = cards.length;
    if (!n) return;
    let cur = 0, timer = null, first = true;
    cards.forEach((c, i) => {
      const sk = document.createElement("div");
      sk.className = "skel"; sk.setAttribute("aria-hidden", "true");
      sk.innerHTML = '<i class="s-img"></i><i class="s-t"></i><i class="s-l"></i><i class="s-l short"></i><i class="s-b"></i>';
      c.appendChild(sk);
      c.addEventListener("click", (e) => { if (c.dataset.pos !== "0") { e.preventDefault(); go(i); restart(); } });
    });
    const dots = document.createElement("div");
    dots.className = "cf-dots";
    dots.innerHTML = cards.map((c, i) => '<button type="button" aria-label="Ir para o serviço ' + (i + 1) + '"></button>').join("");
    stage.after(dots);
    const dotBtns = [...dots.children];
    dotBtns.forEach((b, i) => b.addEventListener("click", () => { go(i); restart(); }));
    function render() {
      cards.forEach((c, i) => {
        let d = (i - cur + n) % n;
        if (d > n / 2) d -= n;
        c.dataset.pos = Math.abs(d) <= 2 ? String(d) : "hide";
        c.setAttribute("aria-hidden", d === 0 ? "false" : "true");
      });
      dotBtns.forEach((b, i) => b.classList.toggle("on", i === cur));
    }
    function go(i) {
      const next = (i + n) % n;
      if (next === cur && !first) return;
      cur = next; render();
      if (!first && !reduceMotion) {
        const c = cards[cur];
        c.classList.add("loading");
        clearTimeout(c._sk);
        c._sk = setTimeout(() => c.classList.remove("loading"), 550);
      }
      first = false;
    }
    cf.querySelectorAll(".car-btn").forEach((b) => b.addEventListener("click", () => { go(cur + +b.dataset.dir); restart(); }));
    stage.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); restart(); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); restart(); }
    });
    // arrastar / deslizar
    let sx = null;
    stage.addEventListener("pointerdown", (e) => { sx = e.clientX; });
    addEventListener("pointerup", (e) => {
      if (sx === null) return;
      const dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 40) { go(cur + (dx < 0 ? 1 : -1)); restart(); }
    });
    // troca automática, pausa com o mouse em cima
    const start = () => { if (!reduceMotion) timer = setInterval(() => go(cur + 1), 3000); };
    const stop = () => clearInterval(timer);
    function restart() { stop(); start(); }
    cf.addEventListener("mouseenter", stop); cf.addEventListener("mouseleave", start);
    go(0); start();
  });

  /* Vidro de abertura: clique (ou Enter/Espaço) quebra o vidro */
  if (root.classList.contains("glass-pending")) {
    const intro = document.createElement("div");
    intro.className = "glass-intro";
    intro.setAttribute("role", "button"); intro.tabIndex = 0;
    intro.setAttribute("aria-label", "Clique para entrar no portfólio");
    intro.innerHTML = '<div class="glass-pane"></div><div class="glass-msg"><svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="venom-goo" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceGraphic" stdDeviation="9"/><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11"/></filter></svg><div class="venom"><div class="venom-goo"><svg class="venom-strand" aria-hidden="true"><path class="goo-body"/></svg><i class="venom-core"></i></div><span class="venom-label"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11V5a2 2 0 0 1 4 0v6"/><path d="M13 9a2 2 0 0 1 4 0v3"/><path d="M17 11a2 2 0 0 1 4 0v4a7 7 0 0 1-7 7h-1a7 7 0 0 1-6-3.4L4.3 14.6a2 2 0 0 1 3.4-2.1L9 14.5"/></svg>Clique para <b>quebrar o vidro</b></span></div></div>';
    document.body.appendChild(intro);
    root.classList.add("glass-lock");
    root.classList.remove("glass-pending");
    intro.focus({ preventScroll: true });
    const done = () => {
      try { sessionStorage.setItem("ff-glass", "1"); } catch (e) {}
      root.classList.remove("glass-lock"); intro.remove();
    };
    const shatter = (cx, cy) => {
      if (intro.classList.contains("broken")) return;
      intro.classList.add("broken");
      const pane = intro.querySelector(".glass-pane");
      if (reduceMotion) { intro.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400 }).onfinish = done; return; }
      const W = innerWidth, H = innerHeight, far = Math.hypot(W, H) * 1.2;
      const rays = 16, rings = [0, 50, 130, 250, 420, 650, far];
      const rnd = (a, b) => a + Math.random() * (b - a);
      const base = [];
      for (let i = 0; i < rays; i++) base.push((i + rnd(-.3, .3)) * (Math.PI * 2 / rays));
      // grade de vértices (compartilhada entre cacos vizinhos, para encaixarem)
      const V = base.map((a) => rings.map((r, j) => {
        if (j === 0) return [cx, cy];
        const rr = j === rings.length - 1 ? r : r * rnd(.8, 1.2), aa = a + (j === rings.length - 1 ? 0 : rnd(-.08, .08));
        return [cx + Math.cos(aa) * rr, cy + Math.sin(aa) * rr];
      }));
      const svgNS = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(svgNS, "svg");
      svg.setAttribute("class", "glass-cracks");
      let d = "";
      const shards = [];
      for (let i = 0; i < rays; i++) {
        const A = V[i], B = V[(i + 1) % rays];
        for (let j = 0; j < rings.length - 1; j++) {
          const pts = j === 0 ? [A[0], A[1], B[1]] : [A[j], B[j], B[j + 1], A[j + 1]];
          shards.push({ pts, j });
        }
        d += "M" + A.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L");
        for (let j = 1; j < rings.length - 1; j++) d += " M" + A[j][0].toFixed(1) + " " + A[j][1].toFixed(1) + " L" + B[j][0].toFixed(1) + " " + B[j][1].toFixed(1);
      }
      const path = document.createElementNS(svgNS, "path");
      path.setAttribute("d", d); svg.appendChild(path); intro.appendChild(svg);
      const len = 6000;
      path.style.strokeDasharray = len; path.style.strokeDashoffset = len;
      path.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 260, easing: "ease-out", fill: "forwards" });
      setTimeout(() => {
        const frag = document.createDocumentFragment();
        const els = shards.map((s) => {
          const el = document.createElement("div");
          el.className = "glass-shard";
          el.style.clipPath = "polygon(" + s.pts.map((p) => p[0].toFixed(1) + "px " + p[1].toFixed(1) + "px").join(",") + ")";
          el.style.setProperty("--ga", Math.round(rnd(90, 200)) + "deg");
          frag.appendChild(el); return [el, s];
        });
        intro.insertBefore(frag, svg);
        pane.remove();
        svg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: "forwards" });
        let left = els.length;
        els.forEach(([el, s]) => {
          const mx = s.pts.reduce((a, p) => a + p[0], 0) / s.pts.length, my = s.pts.reduce((a, p) => a + p[1], 0) / s.pts.length;
          const dx = mx - cx, dy = my - cy, dist = Math.hypot(dx, dy) || 1;
          const push = rnd(60, 220) * (1 + 120 / (dist + 60));
          const tx = dx / dist * push, ty = dy / dist * push * .6 + rnd(H * .5, H * 1.1);
          const rot = rnd(-70, 70), delay = Math.min(dist / 4, 260) + rnd(0, 60);
          el.style.transformOrigin = mx + "px " + my + "px";
          el.animate([
            { transform: "translate(0,0) rotate(0deg)", opacity: 1 },
            { transform: "translate(" + (tx * .35) + "px," + (ty * .12) + "px) rotate(" + rot * .3 + "deg)", opacity: 1, offset: .25 },
            { transform: "translate(" + tx + "px," + ty + "px) rotate(" + rot + "deg) scale(.9)", opacity: 0 }
          ], { duration: rnd(900, 1300), delay, easing: "cubic-bezier(.45,0,.75,.4)", fill: "forwards" }).onfinish = () => { if (--left === 0) done(); };
        });
      }, 230);
    };
    /* Gosma do botão: segue o cursor por perto; se o cursor entrou e saiu, estica até estourar */
    const venom = intro.querySelector(".venom");
    const core = intro.querySelector(".venom-core");
    const strand = intro.querySelector(".venom-strand");
    if (venom && core && strand && !reduceMotion) {
      const NS = "http://www.w3.org/2000/svg", body = strand.querySelector(".goo-body"), drops = [];
      for (let i = 0; i < 7; i++) { const el = document.createElementNS(NS, "circle"); el.setAttribute("class", "goo-drop"); strand.appendChild(el); drops.push({ el, x: 0, y: 0, vx: 0, vy: 0, life: 0, s: 0 }); }
      // corrente de pontos com atraso e balanço: a gosma curva, chicoteia e demora a assentar
      const M = 16, P = []; for (let i = 0; i < M; i++) P.push({ x: 0, y: 0, vx: 0, vy: 0 });
      let lastT = performance.now(), baseX = null, baseY = null;
      let mx = -9999, my = -9999, tx = 0, ty = 0, vx = 0, vy = 0;
      let armed = false, cooldown = false, retract = false, wasInside = false;
      const NEAR = 130, POP = 240;
      intro.addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; });
      intro.addEventListener("pointerleave", () => { mx = my = -9999; });
      const geo = () => {
        const vr = venom.getBoundingClientRect(), cr = core.getBoundingClientRect();
        const r = cr.height / 2, cx = cr.left + cr.width / 2 - vr.left, cy = cr.top + r - vr.top;
        return { vr, r, x1: cx - cr.width / 2 + r, x2: cx + cr.width / 2 - r, cy };
      };
      const pop = (x, y, dx, dy) => {
        drops.forEach((d, i) => {
          const a = Math.atan2(dy, dx) + (Math.random() - .5) * 1.6;
          const sp = 2 + Math.random() * 4;
          d.x = x; d.y = y; d.vx = Math.cos(a) * sp; d.vy = Math.sin(a) * sp - 1; d.life = 1; d.s = 5 + Math.random() * 9;
        });
        venom.classList.add("popped"); setTimeout(() => venom.classList.remove("popped"), 400);
      };
      const tick = () => {
        if (!intro.isConnected) return;
        if (intro.classList.contains("broken")) { strand.style.opacity = 0; return; }
        const g = geo();
        const px = mx - g.vr.left, py = my - g.vr.top;
        const ccx = Math.max(g.x1, Math.min(g.x2, px)), dxc = px - ccx, dyc = py - g.cy;
        const dist = Math.hypot(dxc, dyc) || 1, nx = dxc / dist, ny = dyc / dist;
        const inside = dist < g.r;
        const edge = dist - g.r;
        const rax = ccx + nx * (g.r - 12), ray = g.cy + ny * (g.r - 12);
        if (baseX === null) { baseX = rax; baseY = ray; }
        baseX += (rax - baseX) * .12; baseY += (ray - baseY) * .12;
        const ax = baseX, ay = baseY;
        if (inside) { armed = true; cooldown = false; retract = false; }
        if (wasInside !== inside) { venom.classList.toggle("inside", inside); wasInside = inside; }
        if (cooldown && edge > NEAR + 40) cooldown = false;
        let gx = ax, gy = ay;
        if (!inside && !retract) {
          if (armed) {
            gx = px; gy = py;
          } else if (!cooldown && edge < NEAR) {
            const reach = Math.min(edge * .6, 60) + 10;
            gx = ax + nx * reach; gy = ay + ny * reach;
          }
        }
        if (inside) { gx = ax; gy = ay; }
        const now = performance.now(), steps = Math.min(4, Math.max(1, Math.round((now - lastT) / 16.7))); lastT = now;
        for (let n = 0; n < steps; n++) {
          // ponta: mola mole e pouco amortecida quando grudada no cursor (elástica, demora a curar)
          const k = retract ? .08 : armed ? .05 : .12, damp = retract ? .8 : armed ? .87 : .74;
          vx = (vx + (gx - tx) * k) * damp; vy = (vy + (gy - ty) * k) * damp;
          tx += vx; ty += vy;
          for (let i = 0; i < M; i++) {
            const t = (i + 1) / (M + 1), q = P[i];
            // cada ponto busca seu lugar na reta base→ponta, com mais atraso no meio
            const ox = ax + (tx - ax) * t, oy = ay + (ty - ay) * t;
            const prev = i ? P[i - 1] : { x: ax, y: ay }, next = i < M - 1 ? P[i + 1] : { x: tx, y: ty };
            const kk = .03 + .06 * Math.abs(t - .5) * 2;
            q.vx = (q.vx + (ox - q.x) * kk) * .88; q.vy = (q.vy + (oy - q.y) * kk) * .88;
            q.x += q.vx; q.y += q.vy;
          }
          // rigidez de dobra: várias passadas de suavização, a gosma curva em arco e nunca faz quina
          for (let pass = 0; pass < 4; pass++) for (let i = 0; i < M; i++) {
            const q = P[i], prev = i ? P[i - 1] : { x: ax, y: ay }, next = i < M - 1 ? P[i + 1] : { x: tx, y: ty };
            q.x += ((prev.x + next.x) / 2 - q.x) * .5; q.y += ((prev.y + next.y) / 2 - q.y) * .5;
          }
        }
        if (retract && Math.hypot(tx - ax, ty - ay) < 4) retract = false;
        const len = Math.hypot(tx - ax, ty - ay);
        if (armed && !inside && len > POP + 40) { pop(tx, ty, nx, ny); armed = false; cooldown = true; retract = true; }
        if (len < 3) { body.setAttribute("d", ""); P.forEach((q) => { q.x = ax; q.y = ay; q.vx = q.vy = 0; }); }
        else {
          let pts = [{ x: ax, y: ay }].concat(P, [{ x: tx, y: ty }]);
          for (let c = 0; c < 2; c++) { // Chaikin: arredonda a linha central
            const o = [pts[0]];
            for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[i], p1 = pts[i + 1]; o.push({ x: p0.x * .75 + p1.x * .25, y: p0.y * .75 + p1.y * .25 }, { x: p0.x * .25 + p1.x * .75, y: p0.y * .25 + p1.y * .75 }); }
            o.push(pts[pts.length - 1]); pts = o;
          }
          const S = pts.length - 1, L = [], R = [];
          const tip = Math.max(9, 14 - len * .01), thin = Math.max(4, 11 - len * .025);
          for (let i = 0; i <= S; i++) {
            const t = i / S, u = 1 - t, c = pts[i], a0 = pts[Math.max(0, i - 3)], a1 = pts[Math.min(S, i + 3)];
            const dx = a1.x - a0.x, dy = a1.y - a0.y, dl = Math.hypot(dx, dy) || 1, nx2 = -dy / dl, ny2 = dx / dl;
            const w = thin + 18 * Math.pow(u, 3) + (tip - thin) * Math.pow(t, 6);
            L.push((c.x + nx2 * w).toFixed(1) + " " + (c.y + ny2 * w).toFixed(1));
            R.unshift((c.x - nx2 * w).toFixed(1) + " " + (c.y - ny2 * w).toFixed(1));
          }
          const sm = (arr) => { // curva suave passando pelos pontos (meio-pontos + quadráticas)
            const xy = arr.map((v) => v.split(" ").map(Number)); let d = "M" + arr[0];
            for (let i = 1; i < xy.length - 1; i++) d += " Q" + arr[i] + " " + ((xy[i][0] + xy[i + 1][0]) / 2).toFixed(1) + " " + ((xy[i][1] + xy[i + 1][1]) / 2).toFixed(1);
            return d + " L" + arr[arr.length - 1];
          };
          const tr = tip + 3;
          body.setAttribute("d", sm(L) + " L" + sm(R).slice(1) + "Z M" + (tx - tr).toFixed(1) + " " + ty.toFixed(1) + " a" + tr + " " + tr + " 0 1 0 " + (2 * tr) + " 0 a" + tr + " " + tr + " 0 1 0 " + (-2 * tr) + " 0Z");
        }
        drops.forEach((d) => {
          if (d.life <= 0) { d.el.style.opacity = 0; return; }
          d.x += d.vx; d.y += d.vy; d.vy += .25; d.life -= .03;
          d.el.style.opacity = 1;
          d.el.setAttribute("cx", d.x.toFixed(1)); d.el.setAttribute("cy", d.y.toFixed(1)); d.el.setAttribute("r", (d.s * d.life * .9 + 4).toFixed(1));
        });
        requestAnimationFrame(tick);
      };
      const g0 = geo(); tx = (g0.x1 + g0.x2) / 2; ty = g0.cy;
      requestAnimationFrame(tick);
    }
    intro.addEventListener("click", (e) => shatter(e.clientX, e.clientY));
    intro.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " " || e.key === "Escape") { e.preventDefault(); shatter(innerWidth / 2, innerHeight / 2); }
    });
  }
})();
