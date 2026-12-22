/* Aplica o tema antes da página renderizar (evita "piscar" ao carregar). Padrão: escuro. */
(function () {
  var t = null;
  try { t = localStorage.getItem("ff-theme"); } catch (e) {}
  document.documentElement.setAttribute("data-theme", t === "light" ? "light" : "dark");
})();
