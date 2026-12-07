/* Felipe Fonseca · Portfólio — Jogos
   1. Caça ao erro na planilha   2. Adivinhe o gráfico
   3. Automatize o processo      4. Monte o site                 */
(function () {
  "use strict";

  /* ================= Utilidades ================= */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const num = (v, d = 0) => v.toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d });
  const pct = (v) => num(v * 100, 1) + "%";
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const wait = (ms) => new Promise((r) => setTimeout(r, reduceMotion ? 0 : ms));
  const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg>';
  const EXT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7"/><path d="M7 7h10v10"/></svg>';

  function say(box, html, kind) {
    box.className = "jg-msg" + (kind ? " " + kind : "");
    box.innerHTML = html;
    void box.offsetWidth; box.classList.add("pop");
  }
  function shake(node) { node.classList.remove("shake"); void node.offsetWidth; node.classList.add("shake"); }

  /* Recordes (localStorage) */
  const BEST_KEY = "ff-jogos-best";
  let bests = {};
  try { bests = JSON.parse(localStorage.getItem(BEST_KEY)) || {}; } catch (e) { bests = {}; }
  function updateBest() {
    $$("[data-best]").forEach((b) => {
      const v = bests[b.dataset.best];
      b.textContent = v ? "Seu recorde: " + num(v) + " pts" : "Ainda sem recorde";
    });
  }
  function saveBest(game, score) {
    const isNew = score > (bests[game] || 0);
    if (isNew) { bests[game] = score; try { localStorage.setItem(BEST_KEY, JSON.stringify(bests)); } catch (e) { /* ignore */ } }
    updateBest();
    return isNew;
  }
  updateBest();

  function confetti(host) {
    if (reduceMotion) return;
    const colors = ["#4f46e5", "#7c3aed", "#06b6d4", "#f59e0b", "#10b981", "#ec4899"];
    const wrap = document.createElement("div");
    wrap.className = "jg-confetti";
    for (let i = 0; i < 44; i++) {
      const s = document.createElement("i");
      s.style.left = Math.random() * 100 + "%";
      s.style.background = colors[i % colors.length];
      s.style.animationDelay = Math.random() * 0.35 + "s";
      s.style.setProperty("--x", Math.random() * 160 - 80 + "px");
      s.style.setProperty("--r", Math.random() * 720 - 360 + "deg");
      wrap.appendChild(s);
    }
    host.appendChild(wrap);
    setTimeout(() => wrap.remove(), 2400);
  }

  /* Arrastar com mouse ou dedo (Pointer Events). Toque/clique curto = onTap. */
  function draggable(item, opts) {
    let sx = 0, sy = 0, pid = null, ghost = null, over = null, dx = 0, dy = 0;
    item.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || (opts.canDrag && !opts.canDrag())) return;
      sx = e.clientX; sy = e.clientY; pid = e.pointerId; ghost = null;
      try { item.setPointerCapture(pid); } catch (err) { /* ignore */ }
    });
    item.addEventListener("pointermove", (e) => {
      if (e.pointerId !== pid) return;
      if (!ghost && Math.hypot(e.clientX - sx, e.clientY - sy) > 8) {
        const r = item.getBoundingClientRect();
        ghost = item.cloneNode(true);
        ghost.classList.add("jg-ghost");
        ghost.classList.remove("picked");
        ghost.style.width = r.width + "px";
        dx = sx - r.left; dy = sy - r.top;
        document.body.appendChild(ghost);
        item.classList.add("dragging");
        opts.onStart && opts.onStart();
      }
      if (ghost) {
        e.preventDefault();
        ghost.style.transform = `translate(${e.clientX - dx}px, ${e.clientY - dy}px) rotate(-2deg)`;
        const t = document.elementFromPoint(e.clientX, e.clientY);
        const slot = t && t.closest("[data-drop]");
        if (slot !== over) { over && over.classList.remove("over"); over = slot; over && over.classList.add("over"); }
      }
    });
    const end = (e) => {
      if (e.pointerId !== pid) return;
      pid = null;
      if (ghost) {
        ghost.remove(); ghost = null;
        item.classList.remove("dragging");
        const target = over; over && over.classList.remove("over"); over = null;
        if (target && e.type === "pointerup") opts.onDrop(target);
      } else if (e.type === "pointerup") {
        opts.onTap();
      }
    };
    item.addEventListener("pointerup", end);
    item.addEventListener("pointercancel", end);
    // Teclado (Enter/Espaço geram click com detail 0)
    item.addEventListener("click", (e) => { if (e.detail === 0) opts.onTap(); });
  }

  /* Tela final comum */
  function endScreen(game, play, o) {
    const isNew = saveBest(game, o.score);
    play.innerHTML = `
      <div class="jg-end">
        <div class="jg-end-emoji" aria-hidden="true">${o.emoji || "🏆"}</div>
        <h3>${o.title}</h3>
        <p>${o.text}</p>
        <div class="jg-end-score"><strong>${num(o.score)}</strong><span>pontos${isNew ? " · novo recorde!" : ""}</span></div>
        ${o.extra || ""}
        <div class="jg-end-actions">
          <button type="button" class="btn btn-primary" data-again>Jogar de novo</button>
          <a class="btn btn-ghost" href="#jogos-lista" data-other>Escolher outro jogo</a>
          <a class="btn btn-ghost" href="${o.ctaHref || "contato.html"}">${o.cta || "Quero isso na minha empresa"} ${ARROW}</a>
        </div>
      </div>`;
    confetti(play.closest(".jg-panel"));
    play.closest(".jg-panel").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    $("[data-again]", play).addEventListener("click", () => games[game].start());
    $("[data-other]", play).addEventListener("click", (e) => {
      e.preventDefault();
      $("#jogos-lista").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    });
  }

  const games = {};

  /* =========================================================
     1. Caça ao erro na planilha
     ========================================================= */
  games.planilha = (function () {
    const panel = $("#jogo-planilha");
    const intro = $(".jg-intro", panel), play = $(".jg-play", panel);
    const PRODUTOS = [["Caderno", 18.9], ["Caneta azul", 2.5], ["Mochila", 129.9], ["Estojo", 24.9], ["Marca-texto", 6.9],
      ["Agenda 2027", 39.9], ["Calculadora", 54.9], ["Grampeador", 32.5], ["Pasta A4", 9.9], ["Post-it", 12.5], ["Régua 30 cm", 4.5]];
    const ROUNDS = [{ errors: 3, time: 60 }, { errors: 4, time: 55 }, { errors: 5, time: 50 }];
    const ERR = {
      soma: { col: "D", why: "A fórmula usa <b>+</b>: o total certo é Qtd <b>×</b> Preço." },
      ref: { col: "D", why: "A fórmula pega o preço de <b>outra linha</b>." },
      fixo: { col: "D", why: "Tem um <b>número digitado à mão</b> no lugar da fórmula: não atualiza sozinho." },
      range: { col: "D", why: "A <b>SOMA</b> para em D6 e esquece a última linha." },
      div0: { col: "E", why: "<b>#DIV/0!</b>: divide por uma célula vazia (D9). O certo é dividir pelo total D$8." },
      nome: { col: "E", why: "<b>#NOME?</b>: a função SOMAA não existe. Erro de digitação." }
    };
    let round, score, timeLeft, timer, sheet, found, sel, msg, ui;

    function build(nErr) {
      const rows = shuffle(PRODUTOS).slice(0, 6).map((p, i) => ({ r: i + 2, name: p[0], q: rand(2, 40), p: p[1] }));
      const types = shuffle(Object.keys(ERR)).slice(0, nErr);
      const dRows = shuffle([2, 3, 4, 5, 6, 7]), eRows = shuffle([2, 3, 4, 5, 6, 7]);
      const errs = {};
      types.forEach((t) => {
        if (t === "range") errs.D8 = t;
        else if (ERR[t].col === "D") errs["D" + dRows.pop()] = t;
        else errs["E" + eRows.pop()] = t;
      });
      const cells = {};
      rows.forEach((row) => {
        const r = row.r, t = errs["D" + r];
        cells["A" + r] = { v: row.name, f: row.name, txt: true };
        cells["B" + r] = { v: row.q, f: String(row.q) };
        cells["C" + r] = { v: brl.format(row.p), f: num(row.p, 2) };
        let total = row.q * row.p, f = `=B${r}*C${r}`;
        if (t === "soma") { total = row.q + row.p; f = `=B${r}+C${r}`; }
        if (t === "ref") { const o = r === 7 ? 6 : r + 1; total = row.q * rows[o - 2].p; f = `=B${r}*C${o}`; }
        if (t === "fixo") { total = Math.round((row.q * row.p * (1.2 + Math.random() * 0.4)) / 10) * 10 + 10; f = num(total, 2); }
        row.total = total;
        cells["D" + r] = { v: brl.format(total), f };
      });
      const last = errs.D8 ? 6 : 7;
      const soma = rows.filter((x) => x.r <= last).reduce((s, x) => s + x.total, 0);
      cells.A8 = { v: "Total", f: "Total", txt: true };
      cells.D8 = { v: brl.format(soma), f: `=SOMA(D2:D${last})` };
      rows.forEach((row) => {
        const r = row.r, t = errs["E" + r];
        let v = pct(row.total / soma), f = `=D${r}/D$8`;
        if (t === "div0") { v = "#DIV/0!"; f = `=D${r}/D9`; }
        if (t === "nome") { v = "#NOME?"; f = `=D${r}/SOMAA(D$2:D$7)`; }
        cells["E" + r] = { v, f };
      });
      return { cells, errs, total: types.length };
    }

    function render() {
      const R = ROUNDS[round];
      sheet = build(R.errors);
      found = new Set(); sel = null; timeLeft = R.time;
      const heads = ["Produto", "Qtd", "Preço unit.", "Total", "% do total"];
      let rowsHtml = `<tr><th class="rn"></th>${"ABCDE".split("").map((c) => `<th>${c}</th>`).join("")}</tr>`;
      rowsHtml += `<tr><th class="rn">1</th>${heads.map((h) => `<td class="head">${h}</td>`).join("")}</tr>`;
      for (let r = 2; r <= 8; r++) {
        rowsHtml += `<tr${r === 8 ? ' class="tot"' : ""}><th class="rn">${r}</th>`;
        "ABCDE".split("").forEach((c) => {
          const id = c + r, cell = sheet.cells[id];
          rowsHtml += cell
            ? `<td data-cell="${id}" tabindex="0" class="${cell.txt ? "txt" : ""}">${cell.v}</td>`
            : `<td class="empty"></td>`;
        });
        rowsHtml += "</tr>";
      }
      play.innerHTML = `
        <div class="jg-hud">
          <h3>Rodada ${round + 1} de ${ROUNDS.length}</h3>
          <span class="jg-chip">Erros <b data-k="found">0/${sheet.total}</b></span>
          <span class="jg-chip" data-k="timechip">⏱ <b data-k="time">${timeLeft}s</b></span>
          <span class="jg-chip">Pontos <b data-k="score">${num(score)}</b></span>
        </div>
        <div class="xl">
          <div class="xl-bar">
            <span class="xl-name" data-k="name">A1</span><span class="xl-fx">fx</span>
            <span class="xl-formula" data-k="formula">Clique em uma célula para ver a fórmula</span>
            <button type="button" class="xl-mark" data-k="mark">🚩 <span>Marcar erro</span></button>
          </div>
          <div class="xl-wrap"><table>${rowsHtml}</table></div>
        </div>
        <p class="xl-tip">Dica: clique para ver a fórmula na barra e use <b>🚩 Marcar erro</b> (ou dê dois cliques). Marcação errada custa 5 segundos.</p>
        <div class="jg-msg" data-k="msg">Encontre <b>${sheet.total} erros</b> nesta planilha de vendas.</div>
        <div class="jg-actions" data-k="next" hidden></div>`;
      ui = {};
      $$("[data-k]", play).forEach((n) => (ui[n.dataset.k] = n));
      msg = ui.msg;
      $$("td[data-cell]", play).forEach((td) => {
        td.addEventListener("click", () => select(td));
        td.addEventListener("dblclick", () => { select(td); mark(); });
        td.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(td); mark(); } });
        td.addEventListener("focus", () => select(td));
      });
      ui.mark.addEventListener("click", mark);
      clearInterval(timer);
      timer = setInterval(tick, 1000);
    }

    function select(td) {
      if (!timer) return;
      $$("td.sel", play).forEach((x) => x.classList.remove("sel"));
      td.classList.add("sel");
      sel = td;
      ui.name.textContent = td.dataset.cell;
      ui.formula.textContent = sheet.cells[td.dataset.cell].f || " ";
    }

    function mark() {
      if (!timer) return;
      if (!sel) { say(msg, "Primeiro clique em uma célula da planilha."); return; }
      const id = sel.dataset.cell, type = sheet.errs[id];
      if (found.has(id)) { say(msg, "Esse erro você já encontrou. Procure os outros!"); return; }
      if (type) {
        found.add(id);
        sel.classList.add("found");
        score += 100;
        say(msg, `✅ <b>${id}</b>: ${ERR[type].why}`, "ok");
        ui.found.textContent = `${found.size}/${sheet.total}`;
        ui.score.textContent = num(score);
        if (found.size === sheet.total) finishRound(true);
      } else {
        timeLeft = Math.max(0, timeLeft - 5);
        ui.time.textContent = timeLeft + "s";
        sel.classList.remove("miss"); void sel.offsetWidth; sel.classList.add("miss");
        say(msg, `❌ <b>${id}</b> está correta. −5 segundos.`, "bad");
        if (timeLeft <= 0) finishRound(false);
      }
    }

    function tick() {
      timeLeft--;
      ui.time.textContent = Math.max(timeLeft, 0) + "s";
      ui.timechip.classList.toggle("warn", timeLeft <= 10);
      if (timeLeft <= 0) finishRound(false);
    }

    function finishRound(all) {
      clearInterval(timer); timer = null;
      ui.timechip.classList.remove("warn");
      let text;
      if (all) {
        const bonus = timeLeft * 5;
        score += bonus;
        text = `🎉 Achou todos! Bônus de tempo: <b>+${bonus}</b> pontos.`;
      } else {
        Object.keys(sheet.errs).forEach((id) => { if (!found.has(id)) $(`td[data-cell="${id}"]`, play).classList.add("missed"); });
        text = `⏰ Tempo esgotado! Os erros que faltaram estão destacados em amarelo.`;
      }
      ui.score.textContent = num(score);
      say(msg, text, all ? "ok" : "bad");
      ui.next.hidden = false;
      const last = round === ROUNDS.length - 1;
      ui.next.innerHTML = `<button type="button" class="btn btn-primary">${last ? "Ver resultado" : "Próxima rodada"} ${ARROW}</button>`;
      ui.next.firstElementChild.addEventListener("click", () => {
        if (last) {
          endScreen("planilha", play, {
            emoji: "📊", score,
            title: "Auditoria concluída!",
            text: "Planilhas com fórmula errada passam despercebidas e geram decisões erradas. Revisar, padronizar e automatizar planilhas é parte do meu trabalho com Excel e VBA.",
            cta: "Revisar minhas planilhas", ctaHref: "servicos.html"
          });
        } else { round++; render(); }
      });
    }

    return {
      start() { intro.hidden = true; play.hidden = false; round = 0; score = 0; render(); },
      reset() { clearInterval(timer); timer = null; intro.hidden = false; play.hidden = true; play.innerHTML = ""; }
    };
  })();

  /* =========================================================
     2. Adivinhe o gráfico
     ========================================================= */
  games.graficos = (function () {
    const panel = $("#jogo-graficos");
    const intro = $(".jg-intro", panel), play = $(".jg-play", panel);
    const C = ["#7c3aed", "#06b6d4", "#f59e0b", "#10b981", "#ec4899", "#4f46e5"];
    const TOTAL = 6;

    const TYPES = {
      linha: { name: "Linha", icon: '<svg viewBox="0 0 72 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 40 L18 28 L30 32 L44 16 L56 20 L68 6"/></svg>' },
      pizza: { name: "Rosca (pizza)", icon: '<svg viewBox="0 0 72 48"><circle cx="36" cy="24" r="17" fill="none" stroke="currentColor" stroke-width="9" stroke-dasharray="48 107" opacity=".95"/><circle cx="36" cy="24" r="17" fill="none" stroke="currentColor" stroke-width="9" stroke-dasharray="36 107" stroke-dashoffset="-50" opacity=".55"/><circle cx="36" cy="24" r="17" fill="none" stroke="currentColor" stroke-width="9" stroke-dasharray="19 107" stroke-dashoffset="-88" opacity=".3"/></svg>' },
      barras: { name: "Barras horizontais", icon: '<svg viewBox="0 0 72 48" fill="currentColor"><rect x="6" y="5" width="60" height="7" rx="3"/><rect x="6" y="16" width="46" height="7" rx="3" opacity=".8"/><rect x="6" y="27" width="34" height="7" rx="3" opacity=".6"/><rect x="6" y="38" width="20" height="7" rx="3" opacity=".4"/></svg>' },
      colunas: { name: "Colunas agrupadas", icon: '<svg viewBox="0 0 72 48" fill="currentColor"><rect x="6" y="22" width="7" height="22" rx="2" opacity=".5"/><rect x="14" y="14" width="7" height="30" rx="2"/><rect x="28" y="18" width="7" height="26" rx="2" opacity=".5"/><rect x="36" y="8" width="7" height="36" rx="2"/><rect x="50" y="26" width="7" height="18" rx="2" opacity=".5"/><rect x="58" y="16" width="7" height="28" rx="2"/></svg>' },
      funil: { name: "Funil", icon: '<svg viewBox="0 0 72 48" fill="currentColor"><rect x="6" y="4" width="60" height="9" rx="3"/><rect x="14" y="15" width="44" height="9" rx="3" opacity=".8"/><rect x="22" y="26" width="28" height="9" rx="3" opacity=".6"/><rect x="29" y="37" width="14" height="9" rx="3" opacity=".4"/></svg>' },
      kpi: { name: "Cartão (KPI)", icon: '<svg viewBox="0 0 72 48"><rect x="6" y="4" width="60" height="40" rx="8" fill="none" stroke="currentColor" stroke-width="2.5"/><text x="36" y="30" text-anchor="middle" font-size="16" font-weight="700" fill="currentColor" font-family="Space Grotesk, sans-serif">82%</text><rect x="16" y="35" width="40" height="3" rx="1.5" fill="currentColor" opacity=".35"/></svg>' },
      dispersao: { name: "Dispersão", icon: '<svg viewBox="0 0 72 48" fill="currentColor"><path d="M6 4v40h62" fill="none" stroke="currentColor" stroke-width="2" opacity=".5"/><circle cx="16" cy="36" r="3"/><circle cx="24" cy="30" r="3"/><circle cx="30" cy="33" r="3"/><circle cx="38" cy="22" r="3"/><circle cx="46" cy="24" r="3"/><circle cx="52" cy="14" r="3"/><circle cx="60" cy="10" r="3"/></svg>' },
      cascata: { name: "Cascata", icon: '<svg viewBox="0 0 72 48" fill="currentColor"><rect x="6" y="6" width="11" height="38" rx="2"/><rect x="20" y="6" width="11" height="12" rx="2" opacity=".45"/><rect x="34" y="18" width="11" height="8" rx="2" opacity=".45"/><rect x="48" y="26" width="11" height="6" rx="2" opacity=".45"/><rect x="62" y="32" width="8" height="12" rx="2"/></svg>' }
    };

    const CASES = [
      { type: "linha", ctx: "Financeiro", title: "Faturamento mês a mês em 2026",
        q: "Você quer mostrar como o faturamento evoluiu ao longo do ano.",
        cols: ["Mês", "Faturamento (R$ mil)"],
        data: [["Jan", 82], ["Fev", 78], ["Mar", 91], ["Abr", 88], ["Mai", 97], ["Jun", 104], ["Jul", 99], ["Ago", 112], ["Set", 118], ["Out", 115], ["Nov", 131], ["Dez", 148]],
        why: "Linha é a melhor escolha para dados ao longo do tempo: dá para ver a tendência, as quedas e a sazonalidade de uma vez." },
      { type: "pizza", ctx: "Vendas", title: "Participação de cada canal nas vendas",
        q: "Você quer mostrar quanto cada canal representa do total.",
        cols: ["Canal", "% das vendas"],
        data: [["Loja física", 45], ["Site", 35], ["WhatsApp", 20]],
        why: "Poucas categorias que somam 100%: a rosca mostra a fatia de cada uma de forma imediata. Com mais de 5 fatias, prefira barras." },
      { type: "barras", ctx: "Comercial", title: "Ranking de vendas por vendedor",
        q: "Você quer comparar os vendedores e destacar quem vendeu mais.",
        cols: ["Vendedor", "Vendas (R$ mil)"],
        data: [["Mariana Souza", 142], ["Carlos Lima", 128], ["Juliana Alves", 117], ["Rafael Costa", 96], ["Patrícia Rocha", 88], ["Bruno Martins", 74], ["Fernanda Dias", 61]],
        why: "Ranking com nomes longos: barras horizontais ordenadas deixam os nomes legíveis e a comparação fica óbvia." },
      { type: "colunas", ctx: "Diretoria", title: "Vendas por trimestre: 2025 x 2026",
        q: "Você quer comparar os dois anos em cada trimestre.",
        cols: ["Trimestre", "2025", "2026"],
        data: [["T1", 240, 268], ["T2", 262, 301], ["T3", 255, 322], ["T4", 310, 365]],
        why: "Duas séries em poucas categorias: colunas agrupadas colocam os anos lado a lado em cada trimestre." },
      { type: "funil", ctx: "Marketing", title: "Jornada do cliente até a compra",
        q: "Você quer mostrar em qual etapa mais clientes desistem.",
        cols: ["Etapa", "Clientes"],
        data: [["Leads", 1200], ["Propostas", 480], ["Negociação", 210], ["Fechados", 96]],
        why: "Etapas em sequência que vão diminuindo: o funil mostra onde se perdem mais clientes e onde agir." },
      { type: "kpi", ctx: "Gestão", title: "Meta de vendas do mês",
        q: "O gerente quer ver, em 1 segundo, se a meta está perto de ser batida.",
        cols: ["Indicador", "Valor"],
        data: [["Realizado", "R$ 82 mil"], ["Meta", "R$ 100 mil"]],
        why: "Um único número importante: um cartão grande com o % da meta é lido instantaneamente, sem precisar interpretar eixos." },
      { type: "dispersao", ctx: "Marketing", title: "Anúncios x vendas por loja",
        q: "Você quer descobrir se as lojas que investem mais em anúncios vendem mais.",
        cols: ["Loja", "Anúncios (R$ mil)", "Vendas (R$ mil)"],
        data: [["Centro", 4, 52], ["Norte", 7, 68], ["Sul", 2, 35], ["Leste", 9, 84], ["Oeste", 5, 49], ["Shopping", 11, 97], ["Bairro", 3, 41], ["Vila", 8, 70], ["Praia", 6, 66], ["Serra", 10, 88]],
        why: "Relação entre duas medidas numéricas: a dispersão mostra se uma cresce junto com a outra (aqui, sim!)." },
      { type: "cascata", ctx: "Financeiro", title: "Do faturamento ao lucro",
        q: "Você quer mostrar o que \"come\" o faturamento até sobrar o lucro.",
        cols: ["Item", "R$ mil"],
        data: [["Faturamento", 500], ["Custos", -210], ["Impostos", -85], ["Despesas", -120], ["Lucro", 85]],
        why: "A cascata mostra como cada parcela soma ou subtrai até chegar ao resultado final." }
    ];

    /* ---------- Desenho dos gráficos (SVG 320×180) ---------- */
    const svg = (inner) => `<svg class="ch-svg" viewBox="0 0 320 180" role="img">${inner}</svg>`;
    const DRAW = {
      linha(d) {
        const max = 160, x = (i) => 24 + i * 26, y = (v) => 150 - (v / max) * 130;
        const pts = d.map((r, i) => `${x(i)},${y(r[1])}`).join(" ");
        return svg(`<defs><linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C[0]}" stop-opacity=".35"/><stop offset="1" stop-color="${C[0]}" stop-opacity="0"/></linearGradient></defs>
          <line class="axis" x1="16" y1="150" x2="312" y2="150"/>
          <polygon points="${x(0)},150 ${pts} ${x(d.length - 1)},150" fill="url(#gl)"/>
          <polyline points="${pts}" fill="none" stroke="${C[0]}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
          ${d.map((r, i) => `<circle cx="${x(i)}" cy="${y(r[1])}" r="3" fill="${C[0]}"/><text x="${x(i)}" y="166" text-anchor="middle">${r[0]}</text>`).join("")}
          <text class="lbl" x="${x(11)}" y="${y(148) - 8}" text-anchor="end">R$ 148 mil</text>`);
      },
      pizza(d) {
        const r = 52, L = 2 * Math.PI * r; let off = 0;
        const arcs = d.map((row, i) => { const len = (row[1] / 100) * L; const s = `<circle cx="100" cy="90" r="${r}" fill="none" stroke="${C[i]}" stroke-width="26" stroke-dasharray="${len - 2} ${L}" stroke-dashoffset="${-off}" transform="rotate(-90 100 90)"/>`; off += len; return s; }).join("");
        const leg = d.map((row, i) => `<rect x="190" y="${54 + i * 26}" width="12" height="12" rx="3" fill="${C[i]}"/><text class="lbl" x="208" y="${64 + i * 26}">${row[0]} · ${row[1]}%</text>`).join("");
        return svg(arcs + leg);
      },
      barras(d) {
        const s = d.slice().sort((a, b) => b[1] - a[1]), max = s[0][1];
        return svg(s.map((r, i) => { const w = (r[1] / max) * 170, yy = 8 + i * 24;
          return `<text class="lbl" x="92" y="${yy + 12}" text-anchor="end">${r[0]}</text><rect x="98" y="${yy}" width="${w}" height="16" rx="4" fill="${i === 0 ? C[2] : C[0]}" opacity="${i === 0 ? 1 : 0.85 - i * 0.07}"/><text x="${104 + w}" y="${yy + 12}">${r[1]}</text>`; }).join(""));
      },
      colunas(d) {
        const max = 400, y = (v) => 150 - (v / max) * 130;
        const bars = d.map((r, i) => { const gx = 40 + i * 70;
          return `<rect x="${gx}" y="${y(r[1])}" width="22" height="${150 - y(r[1])}" rx="3" fill="${C[1]}" opacity=".6"/><rect x="${gx + 25}" y="${y(r[2])}" width="22" height="${150 - y(r[2])}" rx="3" fill="${C[0]}"/><text x="${gx + 23}" y="166" text-anchor="middle">${r[0]}</text>`; }).join("");
        return svg(`<line class="axis" x1="24" y1="150" x2="312" y2="150"/>${bars}<rect x="214" y="6" width="10" height="10" rx="2" fill="${C[1]}" opacity=".6"/><text class="lbl" x="228" y="15">2025</text><rect x="264" y="6" width="10" height="10" rx="2" fill="${C[0]}"/><text class="lbl" x="278" y="15">2026</text>`);
      },
      funil(d) {
        const max = d[0][1];
        return svg(d.map((r, i) => { const w = 60 + (r[1] / max) * 200, yy = 10 + i * 40;
          return `<rect x="${160 - w / 2}" y="${yy}" width="${w}" height="32" rx="6" fill="${C[i]}"/><text x="160" y="${yy + 20}" text-anchor="middle" style="fill:#fff;font-weight:600">${r[0]} · ${num(r[1])}${i ? " (" + Math.round((r[1] / d[i - 1][1]) * 100) + "%)" : ""}</text>`; }).join(""));
      },
      kpi() {
        const r = 62, L = Math.PI * r;
        return svg(`<path class="track" d="M98 140 A62 62 0 0 1 222 140" fill="none" stroke-width="16" stroke-linecap="round"/>
          <path d="M98 140 A62 62 0 0 1 222 140" fill="none" stroke="${C[3]}" stroke-width="16" stroke-linecap="round" stroke-dasharray="${L * 0.82} ${L}"/>
          <text class="big" x="160" y="132" text-anchor="middle">82%</text>
          <text class="lbl" x="160" y="164" text-anchor="middle">R$ 82 mil de R$ 100 mil</text>`);
      },
      dispersao(d) {
        const x = (v) => 30 + (v / 12) * 275, y = (v) => 150 - (v / 110) * 135;
        return svg(`<line class="axis" x1="30" y1="150" x2="312" y2="150"/><line class="axis" x1="30" y1="10" x2="30" y2="150"/>
          <line x1="${x(1.5)}" y1="${y(31)}" x2="${x(11.5)}" y2="${y(101)}" stroke="${C[2]}" stroke-width="2" stroke-dasharray="5 4"/>
          ${d.map((r) => `<circle cx="${x(r[1])}" cy="${y(r[2])}" r="6" fill="${C[0]}" opacity=".8"/>`).join("")}
          <text x="312" y="166" text-anchor="end">Anúncios →</text><text x="36" y="16">↑ Vendas</text>`);
      },
      cascata(d) {
        const y = (v) => 150 - (v / 520) * 135; let acc = 0;
        return svg(`<line class="axis" x1="16" y1="150" x2="312" y2="150"/>` + d.map((r, i) => {
          const gx = 22 + i * 60; let top, bot, col;
          if (i === 0) { top = r[1]; bot = 0; acc = r[1]; col = C[0]; }
          else if (i === d.length - 1) { top = r[1]; bot = 0; col = C[3]; }
          else { top = acc; acc += r[1]; bot = acc; col = "#ef4444"; }
          return `<rect x="${gx}" y="${y(top)}" width="44" height="${Math.max(2, y(bot) - y(top))}" rx="3" fill="${col}"/><text class="lbl" x="${gx + 22}" y="${y(top) - 4}" text-anchor="middle">${r[1] > 0 ? r[1] : "−" + -r[1]}</text><text x="${gx + 22}" y="166" text-anchor="middle">${r[0]}</text>`;
        }).join(""));
      }
    };

    let list, idx, score, streak, results;

    function dataTable(c) {
      const rows = c.data.slice(0, 5);
      const more = c.data.length > 5 ? `<tr><td colspan="${c.cols.length}" style="text-align:center;color:var(--text-mute)">… mais ${c.data.length - 5} linhas</td></tr>` : "";
      return `<table class="ch-data"><thead><tr>${c.cols.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((v) => `<td>${typeof v === "number" ? num(v) : v}</td>`).join("")}</tr>`).join("")}${more}</tbody></table>`;
    }

    function render() {
      const c = list[idx];
      const opts = shuffle([c.type, ...shuffle(Object.keys(TYPES).filter((t) => t !== c.type)).slice(0, 3)]);
      play.innerHTML = `
        <div class="jg-hud">
          <h3>Pergunta ${idx + 1} de ${TOTAL}</h3>
          <span class="ch-progress" aria-hidden="true">${list.map((_, i) => `<i class="${results[i] === true ? "ok" : results[i] === false ? "no" : i === idx ? "now" : ""}"></i>`).join("")}</span>
          <span class="jg-chip">Sequência <b data-k="streak">${streak}🔥</b></span>
          <span class="jg-chip">Pontos <b data-k="score">${num(score)}</b></span>
        </div>
        <div class="ch-grid">
          <div class="ch-case">
            <span class="ch-ctx">${c.ctx}</span>
            <h4>${c.title}</h4>
            <p>${c.q}</p>
            ${dataTable(c)}
          </div>
          <div>
            <p class="ch-q">Qual gráfico você usaria no Power BI?</p>
            <div class="ch-opts">${opts.map((t) => `<button type="button" class="ch-opt" data-t="${t}">${TYPES[t].icon}<span>${TYPES[t].name}</span></button>`).join("")}</div>
            <div data-k="res"></div>
          </div>
        </div>`;
      $$(".ch-opt", play).forEach((b) => b.addEventListener("click", () => answer(b, c)));
    }

    function answer(btn, c) {
      const ok = btn.dataset.t === c.type;
      $$(".ch-opt", play).forEach((b) => {
        b.disabled = true;
        if (b.dataset.t === c.type) b.classList.add("right");
        else if (b === btn) b.classList.add("wrong");
        else b.classList.add("dim");
      });
      results[idx] = ok;
      if (ok) { streak++; score += 100 + (streak > 1 ? (streak - 1) * 20 : 0); } else { streak = 0; shake(btn); }
      const last = idx === TOTAL - 1;
      const res = $("[data-k=res]", play);
      res.innerHTML = `<div class="ch-result">
          <h5>${ok ? "✅ Isso mesmo!" : "❌ Melhor opção: " + TYPES[c.type].name}</h5>
          <p>${c.why}</p>
          ${DRAW[c.type](c.data)}
          <div class="jg-actions"><button type="button" class="btn btn-primary">${last ? "Ver resultado" : "Próxima"} ${ARROW}</button></div>
        </div>`;
      $("[data-k=score]", play).textContent = num(score);
      $("[data-k=streak]", play).textContent = streak + "🔥";
      $(".ch-progress", play).children[idx].className = ok ? "ok" : "no";
      $("button", res).addEventListener("click", () => {
        if (last) {
          const hits = results.filter(Boolean).length;
          endScreen("graficos", play, {
            emoji: hits >= 5 ? "📈" : "📊", score,
            title: `Você acertou ${hits} de ${TOTAL}!`,
            text: hits >= 5 ? "Olhar de analista! Escolher o gráfico certo é metade de um bom dashboard." : "Escolher o gráfico certo faz o dashboard falar sozinho. É isso que eu faço em Power BI: indicadores claros para decidir rápido.",
            cta: "Quero um dashboard", ctaHref: "servicos.html"
          });
        } else { idx++; render(); play.closest(".jg-panel").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" }); }
      });
      res.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
    }

    return {
      start() { intro.hidden = true; play.hidden = false; list = shuffle(CASES).slice(0, TOTAL); idx = 0; score = 0; streak = 0; results = []; render(); },
      reset() { intro.hidden = false; play.hidden = true; play.innerHTML = ""; }
    };
  })();

  /* =========================================================
     3. Automatize o processo
     ========================================================= */
  games.automacao = (function () {
    const panel = $("#jogo-automacao");
    const intro = $(".jg-intro", panel), play = $(".jg-play", panel);
    const LEVELS = [
      { title: "Relatório semanal de vendas",
        story: "Toda segunda-feira alguém abre o sistema, copia as vendas, filtra a semana, soma tudo e manda por e-mail para o gerente. <b>Leva 2 horas.</b>",
        manual: 120, auto: "40 s", autoMin: 0.67, perYear: 52, freq: "toda semana",
        steps: [["⏰", "Agendar: toda segunda, 8h"], ["📊", "Abrir a planilha de vendas"], ["🔍", "Filtrar só a última semana"], ["🧮", "Calcular total por vendedor"], ["✉️", "Enviar e-mail ao gerente"]],
        traps: [["🖨️", "Imprimir e digitar de novo"], ["📋", "Copiar e colar à mão"]] },
      { title: "Cobrança de clientes atrasados",
        story: "Todo dia o financeiro confere quem está com boleto vencido e manda mensagem um por um. <b>Leva 1h30 por dia.</b>",
        manual: 90, auto: "30 s", autoMin: 0.5, perYear: 250, freq: "todo dia útil",
        steps: [["⏰", "Agendar: todo dia, 9h"], ["📂", "Ler contas a receber"], ["📅", "Filtrar boletos vencidos"], ["💬", "Enviar lembrete a cada cliente"], ["✅", "Registrar a cobrança na planilha"]],
        traps: [["📞", "Ligar para um por um"], ["🗒️", "Anotar tudo no caderno"]] },
      { title: "Dashboard das filiais",
        story: "Todo mês as 5 filiais mandam planilhas diferentes. Alguém junta tudo, corrige os erros e monta os gráficos. <b>Leva 1 dia inteiro (8h).</b>",
        manual: 480, auto: "2 min", autoMin: 2, perYear: 12, freq: "todo mês",
        steps: [["📁", "Receber planilhas das filiais"], ["🔗", "Juntar tudo (Power Query)"], ["🧹", "Limpar e padronizar os dados"], ["📈", "Atualizar o dashboard Power BI"], ["🔔", "Avisar a diretoria"]],
        traps: [["✂️", "Recortar e colar cada aba"], ["🤞", "Torcer para não ter erro"]] }
    ];
    let lvl, score, tries, slots, msg, totalHours;

    const blockHtml = (b) => `<span class="em" aria-hidden="true">${b.em}</span><span>${b.label}</span>`;

    function render() {
      const L = LEVELS[lvl];
      tries = 0;
      const blocks = shuffle([...L.steps.map((s, i) => ({ em: s[0], label: s[1], pos: i })), ...L.traps.map((s) => ({ em: s[0], label: s[1], pos: -1 }))]);
      slots = L.steps.map(() => null);
      play.innerHTML = `
        <div class="jg-hud">
          <h3>Nível ${lvl + 1} de ${LEVELS.length} · ${L.title}</h3>
          <span class="jg-chip">Tentativas <b data-k="tries">0</b></span>
          <span class="jg-chip">Pontos <b data-k="score">${num(score)}</b></span>
        </div>
        <div class="au-story">😩 <b>Hoje:</b> ${L.story}</div>
        <div class="au-board">
          <div class="au-col"><h4>Blocos disponíveis</h4><div class="au-palette" data-drop="palette"></div></div>
          <div class="au-col"><h4>Seu fluxo automático</h4><ol class="au-flow">${L.steps.map((_, i) => `<li class="au-slot"><div class="au-drop" data-drop="${i}" data-hint="${i === 0 ? "Comece pelo gatilho…" : "Solte um bloco aqui"}"></div></li>`).join("")}</ol></div>
        </div>
        <div class="jg-msg" data-k="msg">Toque em um bloco para colocá-lo no próximo espaço livre, ou arraste até a posição. Toque de novo para tirar. Cuidado: <b>2 blocos são armadilhas</b> manuais!</div>
        <div class="jg-actions"><button type="button" class="btn btn-primary" data-k="run" disabled>▶ Executar automação</button><button type="button" class="btn btn-ghost" data-k="clear">Limpar</button></div>`;
      msg = $("[data-k=msg]", play);
      const pal = $(".au-palette", play);
      blocks.forEach((b) => {
        const n = document.createElement("button");
        n.type = "button"; n.className = "au-block"; n.innerHTML = blockHtml(b);
        n._b = b;
        pal.appendChild(n);
        draggable(n, {
          canDrag: () => !n.closest(".au-slot.ok"),
          onTap: () => tap(n),
          onDrop: (t) => drop(n, t)
        });
      });
      $("[data-k=run]", play).addEventListener("click", run);
      $("[data-k=clear]", play).addEventListener("click", () => {
        $$(".au-slot:not(.ok) .au-block", play).forEach((n) => pal.appendChild(n));
        sync();
      });
    }

    function sync() {
      $$(".au-drop", play).forEach((d, i) => { slots[i] = d.firstElementChild || null; });
      $("[data-k=run]", play).disabled = slots.some((s) => !s);
    }

    function tap(n) {
      if (n.closest(".au-slot.ok")) return;
      if (n.closest(".au-drop")) { $(".au-palette", play).appendChild(n); }
      else {
        const free = $$(".au-drop", play).find((d) => !d.firstElementChild);
        if (!free) { say(msg, "Todos os espaços estão ocupados. Toque em um bloco do fluxo para tirá-lo."); return; }
        free.appendChild(n);
      }
      sync();
    }

    function drop(n, target) {
      const pal = $(".au-palette", play);
      if (target.dataset.drop === "palette") { if (!n.closest(".au-slot.ok")) pal.appendChild(n); sync(); return; }
      if (target.closest(".au-slot.ok")) return;
      const existing = target.firstElementChild;
      const from = n.parentElement;
      if (existing && existing !== n) {
        if (from.classList.contains("au-drop")) from.appendChild(existing); else pal.appendChild(existing);
      }
      target.appendChild(n);
      sync();
    }

    async function run() {
      tries++;
      $("[data-k=tries]", play).textContent = tries;
      let wrong = 0, trap = 0;
      const items = $$(".au-slot", play);
      items.forEach((li, i) => {
        const n = slots[i];
        if (n._b.pos === i) li.classList.add("ok");
        else { wrong++; if (n._b.pos === -1) trap++; }
      });
      if (wrong) {
        const pal = $(".au-palette", play);
        items.forEach((li, i) => { if (!li.classList.contains("ok")) { shake(li); setTimeout(() => pal.appendChild(slots[i]), 350); } });
        setTimeout(sync, 380);
        say(msg, `⚠️ ${wrong} etapa${wrong > 1 ? "s" : ""} fora do lugar${trap ? ` (e ${trap} armadilha${trap > 1 ? "s" : ""} manua${trap > 1 ? "is" : "l"}: automação não tem copiar e colar!)` : ""}.${wrong < items.length ? " As certas ficaram travadas em verde." : ""} Tente de novo.`, "bad");
        return;
      }
      // Sucesso: animação do fluxo rodando
      $("[data-k=run]", play).disabled = true;
      $("[data-k=clear]", play).disabled = true;
      say(msg, "⚙️ Executando…");
      for (const li of items) { li.classList.add("run"); await wait(380); li.classList.remove("run"); }
      const L = LEVELS[lvl];
      const gained = Math.max(100, 300 - (tries - 1) * 60);
      score += gained;
      const hours = Math.round(((L.manual - L.autoMin) * L.perYear) / 60);
      totalHours += hours;
      $("[data-k=score]", play).textContent = num(score);
      const last = lvl === LEVELS.length - 1;
      const box = document.createElement("div");
      box.innerHTML = `
        <div class="au-race">
          <div class="au-lane man"><span>✋ Manual</span><span class="track"><span class="fill"></span></span><span>${L.manual >= 60 ? num(L.manual / 60, L.manual % 60 ? 1 : 0) + " h" : L.manual + " min"}</span></div>
          <div class="au-lane auto"><span>🤖 Automático</span><span class="track"><span class="fill"></span></span><span>${L.auto}</span></div>
        </div>
        <div class="au-save"><span>Rodando ${L.freq}, você ganha de volta</span><strong>≈ ${num(hours)} horas por ano</strong></div>
        <div class="jg-actions"><button type="button" class="btn btn-primary">${last ? "Ver resultado" : "Próximo nível"} ${ARROW}</button></div>`;
      msg.after(box);
      $("[data-k=run]", play).parentElement.hidden = true;
      say(msg, `✅ Fluxo perfeito${tries === 1 ? " de primeira" : ""}! <b>+${gained} pontos</b>. A tarefa manual virou automática.`, "ok");
      confetti(panel);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        $(".man .fill", box).style.width = "100%";
        $(".auto .fill", box).style.width = Math.max(1.5, (L.autoMin / L.manual) * 100) + "%";
      }));
      box.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
      $("button", box).addEventListener("click", () => {
        if (last) {
          endScreen("automacao", play, {
            emoji: "🤖", score,
            title: "Você automatizou 3 processos!",
            text: `Juntos, eles devolvem cerca de <b>${num(totalHours)} horas por ano</b> para a equipe. É isso que eu faço com VBA, Python, Power Query e Power BI.`,
            cta: "Automatizar um processo", ctaHref: "contato.html"
          });
        } else { lvl++; render(); panel.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" }); }
      });
    }

    return {
      start() { intro.hidden = true; play.hidden = false; lvl = 0; score = 0; totalHours = 0; render(); },
      reset() { intro.hidden = false; play.hidden = true; play.innerHTML = ""; }
    };
  })();

  /* =========================================================
     4. Monte o site
     ========================================================= */
  games.site = (function () {
    const panel = $("#jogo-site");
    const intro = $(".jg-intro", panel), play = $(".jg-play", panel);

    const MK = {
      header: (n) => `<div class="mk mk-header"><i class="logo"></i><b>${n}</b><span></span><span></span><span></span></div>`,
      hero: (n, t) => `<div class="mk mk-hero"><b>${t}</b><span></span><u></u><i></i></div>`,
      cardapio: () => `<div class="mk mk-grid"><b>Cardápio</b>${"<em><i></i><span></span><u></u></em>".repeat(6)}</div>`,
      mapa: () => `<div class="mk mk-map"><i></i><em><b>Onde estamos</b><span></span><span></span><span></span></em></div>`,
      modalidades: () => `<div class="mk mk-grid mk-cards"><b>Modalidades</b>${"<em><i></i><span></span><u></u></em>".repeat(3)}</div>`,
      horarios: () => `<div class="mk mk-table"><b>Horários</b>${"<em><span></span><span></span><span></span><span></span></em>".repeat(4)}</div>`,
      contato: () => `<div class="mk mk-form"><b>Agende uma aula experimental</b><span></span><span></span><u></u></div>`,
      rodape: (n) => `<div class="mk mk-footer"><b>© ${n} · Todos os direitos reservados</b><i></i><i></i><i></i></div>`
    };

    const LEVELS = [
      { title: "Restaurante de sushi", theme: "theme-sushi", name: "Sushi Bar", hero: "O melhor sushi da cidade, direto na sua casa",
        url: "sushibar.com.br", client: "okayama",
        parts: [["header", "🧭", "Cabeçalho com logo e menu"], ["hero", "🖼️", "Banner com foto e chamada"], ["cardapio", "🍣", "Cardápio com preços"], ["mapa", "📍", "Mapa e horário"], ["rodape", "📄", "Rodapé com contatos"]],
        traps: [["popup", "📢", "Pop-up de cadastro"], ["musica", "🎵", "Música tocando sozinha"]] },
      { title: "Academia de artes marciais", theme: "theme-dojo", name: "Dojo", hero: "Jiu-Jitsu e Muay Thai para toda a família",
        url: "meudojo.com.br", client: "dojo",
        parts: [["header", "🧭", "Cabeçalho com logo e menu"], ["hero", "🖼️", "Banner com foto e chamada"], ["modalidades", "🥋", "Cards das modalidades"], ["horarios", "🗓️", "Tabela de horários"], ["contato", "✍️", "Formulário de aula grátis"], ["rodape", "📄", "Rodapé com contatos"]],
        traps: [["contador", "🔢", "Contador de visitas"], ["pisca", "✨", "Texto piscando"]] }
    ];
    const TRAP_MSG = {
      popup: "Pop-up logo na entrada irrita o visitante e muita gente fecha o site.",
      musica: "Música automática assusta quem está no trabalho ou no ônibus. Fora!",
      contador: "Contador de visitas é coisa dos anos 2000 e não ajuda o cliente em nada.",
      pisca: "Texto piscando atrapalha a leitura e prejudica a acessibilidade."
    };
    const CLIENTS = {
      okayama: { name: "Okayama Sushi", url: "https://okayama-sushi.github.io/Okayama/", host: "okayama-sushi.github.io", img: "images/projetos/okayama-sushi.jpg",
        text: "Site de delivery para um restaurante de culinária japonesa, com cardápio completo e pedido pelo WhatsApp." },
      dojo: { name: "Dojo Sendai", url: "https://sendaidojo.github.io/Sendai/", host: "sendaidojo.github.io", img: "images/projetos/dojo-sendai.jpg",
        text: "Site institucional para uma academia de Jiu-Jitsu, Muay Thai e Defesa Pessoal, inspirado na tradição japonesa." }
    };
    const clientCard = (k) => { const c = CLIENTS[k]; return `
      <article class="service project">
        <div class="project-shot"><div class="project-bar" aria-hidden="true"><i></i><i></i><i></i><span>${c.host}</span></div>
          <img src="${c.img}" alt="Página inicial do site ${c.name}" width="960" height="600" loading="lazy"></div>
        <span class="project-status live">No ar</span>
        <h3>${c.name}</h3><p>${c.text}</p>
        <a href="${c.url}" class="btn btn-primary" target="_blank" rel="noopener">Ver site ${EXT}</a>
      </article>`; };

    let lvl, score, errors, picked, msg, t0, clock, done;

    function render() {
      const L = LEVELS[lvl];
      errors = 0; picked = null; done = 0;
      const pieces = shuffle([...L.parts.map((p) => ({ k: p[0], em: p[1], label: p[2] })), ...L.traps.map((p) => ({ k: p[0], em: p[1], label: p[2], trap: true }))]);
      play.innerHTML = `
        <div class="jg-hud">
          <h3>Site ${lvl + 1} de ${LEVELS.length} · ${L.title}</h3>
          <span class="jg-chip">Peças <b data-k="done">0/${L.parts.length}</b></span>
          <span class="jg-chip">⏱ <b data-k="time">0s</b></span>
          <span class="jg-chip">Erros <b data-k="err">0</b></span>
        </div>
        <div class="sb-board">
          <div class="sb-palette" aria-label="Peças do site">
            <p class="sb-tip">Toque numa peça e depois no espaço certo, ou arraste.</p>
          </div>
          <div class="sb-browser ${L.theme}">
            <div class="project-bar" aria-hidden="true"><i></i><i></i><i></i><span>${L.url}</span></div>
            <div class="sb-page">${L.parts.map((p) => `<div class="sb-slot" data-drop="${p[0]}" role="button" tabindex="0" aria-label="Espaço vazio do site">${MK[p[0]](L.name, L.hero)}</div>`).join("")}</div>
          </div>
        </div>
        <div class="jg-msg" data-k="msg">Cada espaço tem o <b>formato</b> da peça que encaixa nele. Encaixe tudo e evite as peças que atrapalham o visitante.</div>`;
      msg = $("[data-k=msg]", play);
      const pal = $(".sb-palette", play);
      pieces.forEach((p) => {
        const n = document.createElement("button");
        n.type = "button"; n.className = "sb-piece";
        n.innerHTML = `<span class="em" aria-hidden="true">${p.em}</span><span>${p.label}</span>`;
        n._p = p;
        pal.appendChild(n);
        draggable(n, {
          onStart: () => pick(null),
          onTap: () => pick(picked === n ? null : n),
          onDrop: (slot) => place(n, slot)
        });
      });
      $$(".sb-slot", play).forEach((s) => {
        const go = () => { if (s.classList.contains("done")) return; if (!picked) { say(msg, "Primeiro escolha uma peça na lista."); return; } place(picked, s); };
        s.addEventListener("click", go);
        s.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      });
      t0 = Date.now();
      clearInterval(clock);
      clock = setInterval(() => { const el = $("[data-k=time]", play); if (el) el.textContent = Math.round((Date.now() - t0) / 1000) + "s"; }, 1000);
    }

    function pick(n) {
      picked = n;
      $$(".sb-piece", play).forEach((x) => x.classList.toggle("picked", x === n));
      $(".sb-board", play).classList.toggle("sb-has-pick", !!n);
    }

    function place(n, slot) {
      if (slot.classList.contains("done")) return;
      const L = LEVELS[lvl], p = n._p;
      pick(null);
      if (p.trap) {
        errors += 2;
        n.remove();
        shake(slot);
        say(msg, `🚫 <b>${p.label}</b>: ${TRAP_MSG[p.k]} (essa peça foi descartada)`, "bad");
      } else if (slot.dataset.drop === p.k) {
        slot.classList.add("done");
        slot.removeAttribute("role"); slot.removeAttribute("tabindex");
        slot.setAttribute("aria-label", p.label);
        n.remove();
        done++;
        say(msg, `✅ <b>${p.label}</b> encaixado!`, "ok");
        $("[data-k=done]", play).textContent = `${done}/${L.parts.length}`;
        if (done === L.parts.length) finish();
      } else {
        errors++;
        shake(slot);
        say(msg, `Hmm, <b>${p.label}</b> não tem esse formato. Olhe bem a silhueta do espaço.`, "bad");
      }
      $("[data-k=err]", play).textContent = errors;
    }

    function finish() {
      clearInterval(clock);
      const L = LEVELS[lvl];
      const secs = Math.round((Date.now() - t0) / 1000);
      const gained = Math.max(100, 500 - errors * 50) + Math.max(0, 60 - secs) * 4;
      score += gained;
      $$(".sb-piece", play).forEach((x) => x.remove());
      $(".sb-palette", play).hidden = true;
      $(".sb-board", play).style.gridTemplateColumns = "1fr";
      confetti(panel);
      say(msg, `🎉 Site montado em <b>${secs}s</b> com ${errors} erro${errors === 1 ? "" : "s"}: <b>+${num(gained)} pontos</b>. Agora veja um site de verdade com essa mesma estrutura:`, "ok");
      const last = lvl === LEVELS.length - 1;
      const box = document.createElement("div");
      box.className = "sb-reveal";
      box.innerHTML = `${clientCard(L.client)}<div class="jg-actions" style="justify-content:center"><button type="button" class="btn btn-primary">${last ? "Ver resultado" : "Próximo site"} ${ARROW}</button></div>`;
      msg.after(box);
      box.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      $(".jg-actions button", box).addEventListener("click", () => {
        if (last) {
          endScreen("site", play, {
            emoji: "🌐", score,
            title: "Você montou 2 sites!",
            text: "Estes são os sites reais que eu desenvolvi com essa mesma estrutura. Rápidos, responsivos, com modo claro/escuro e prontos para converter visitantes em clientes.",
            extra: `<div class="sb-reveal-grid">${clientCard("okayama")}${clientCard("dojo")}</div>`,
            cta: "Quero um site assim", ctaHref: "contato.html"
          });
        } else { lvl++; render(); panel.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" }); }
      });
    }

    return {
      start() { intro.hidden = true; play.hidden = false; lvl = 0; score = 0; render(); },
      reset() { clearInterval(clock); intro.hidden = false; play.hidden = true; play.innerHTML = ""; }
    };
  })();

  /* ================= Navegação entre jogos ================= */
  const picks = $$(".jg-pick");
  const panels = $$(".jg-panel");
  let current = null;

  function openGame(id, scroll) {
    if (!games[id]) return;
    if (current && current !== id) games[current].reset();
    current = id;
    picks.forEach((c) => { const on = c.dataset.game === id; c.classList.toggle("active", on); c.setAttribute("aria-selected", on); });
    panels.forEach((p) => { p.hidden = p.id !== "jogo-" + id; });
    if (scroll) $("#arena").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    try { history.replaceState(null, "", "#" + id); } catch (e) { /* ignore */ }
  }

  picks.forEach((c) => c.addEventListener("click", () => openGame(c.dataset.game, true)));
  $$("[data-start]").forEach((b) => b.addEventListener("click", () => {
    const id = b.closest(".jg-panel").id.replace("jogo-", "");
    games[id].start();
  }));

  addEventListener("hashchange", () => {
    const id = location.hash.replace("#", "");
    if (games[id] && id !== current) openGame(id, true);
  });

  const fromHash = location.hash.replace("#", "");
  openGame(games[fromHash] ? fromHash : "planilha", !!games[fromHash]);
})();
