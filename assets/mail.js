// Anti-spam: no e-mail address in the HTML. Links with data-mail open the mail client on click;
// .email spans show the address once the page has loaded.
(function () {
  var addr = ["tomas", "elmosa.be"].join("\u0040");
  document.querySelectorAll(".email").forEach(function (el) { el.textContent = addr; });
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-mail]");
    if (!a) return;
    e.preventDefault();
    var q = a.getAttribute("data-mail");
    window.location.href = "mailto:" + addr + (q ? "?" + q : "");
  });
})();
