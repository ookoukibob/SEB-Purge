(function () {
  window.__SRI__ = { good: "pending", bad: "pending" };
  document.addEventListener("load", function (event) {
    var id = event.target && event.target.id;
    if (id && Object.prototype.hasOwnProperty.call(window.__SRI__, id)) window.__SRI__[id] = "loaded";
  }, true);
  document.addEventListener("error", function (event) {
    var id = event.target && event.target.id;
    if (id && Object.prototype.hasOwnProperty.call(window.__SRI__, id)) window.__SRI__[id] = "error";
  }, true);
})();
