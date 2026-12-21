(function () {
  "use strict";
  async function settle(id, timeoutMs) {
    var started = performance.now();
    while (window.__SRI__[id] === "pending" && performance.now() - started < timeoutMs) {
      await new Promise(function (resolve) { setTimeout(resolve, 16); });
    }
    if (window.__SRI__[id] === "pending") window.__SRI__[id] = "timeout";
    return window.__SRI__[id];
  }

  window.SELFTEST = async function (rid) {
    var goodState = await settle("good", 5000);
    var badState = await settle("bad", 5000);
    parent.RPT.log("sri-good-state", goodState === "loaded", "state=" + goodState, rid);
    parent.RPT.log("sri-good-marker", window.HASHED_OK === true, "", rid);

    var resourceAvailable = false;
    try {
      var response = await fetch("/fixtures/hashed-bad.js", { cache: "no-store" });
      resourceAvailable = response.ok;
    } catch (error) {}
    parent.RPT.log("sri-bad-resource-available", resourceAvailable, "", rid);
    parent.RPT.log("sri-bad-error-event", badState === "error", "state=" + badState, rid);
    parent.RPT.log("sri-bad-not-executed", window.BAD_SRI_OK !== true, "", rid);
    parent.RPT.log("sri-bad-blocked-by-sri-candidate",
      resourceAvailable && badState === "error" && window.BAD_SRI_OK !== true,
      "requires HTTP resource availability plus error event plus no execution", rid);

    var big = document.getElementById("big").textContent;
    parent.RPT.log("big-codepoints", Array.from(big).length === Number("{{CP}}"), "", rid);
    parent.RPT.log("big-utf16-units", big.length === Number("{{U16}}"), "", rid);
    parent.RPT.log("big-utf8-bytes", new TextEncoder().encode(big).length === Number("{{BYTES}}"), "", rid);
    parent.RPT.log("astral-intact", big.indexOf("😀") >= 0, "", rid);
    parent.RPT.log("combining-intact", big.indexOf("e\u0301") >= 0, "", rid);
  };

  // The probe calls SELFTEST after this fixture's load event.
})();
