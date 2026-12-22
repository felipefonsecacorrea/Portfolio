/* Aplica o tema antes da página renderizar (evita "piscar" ao carregar). Padrão: escuro. */
(function () {
  var t = null;
  try { t = localStorage.getItem("ff-theme"); } catch (e) {}
  document.documentElement.setAttribute("data-theme", t === "light" ? "light" : "dark");
  /* Vidro de abertura: uma vez por sessão (primeiro acesso ou ao reabrir o site) */
  var seen = false;
  try { seen = sessionStorage.getItem("ff-glass") === "1"; } catch (e) {}
  if (!seen) document.documentElement.classList.add("glass-pending");
})();
