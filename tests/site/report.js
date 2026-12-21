(function (global) {
  "use strict";
  if (global.RPT) return;

  var rows = [];
  var activeRun = null;
  var sequence = 0;

  function log(name, pass, detail, rid) {
    if (rid && activeRun && rid !== activeRun.id) return;
    rows.push({
      name: String(name),
      pass: !!pass,
      detail: detail == null ? "" : String(detail),
      runId: rid || (activeRun && activeRun.id) || null,
      at: new Date().toISOString()
    });
    render();
  }

  function render() {
    var target = document.getElementById("report");
    if (!target) return;
    target.replaceChildren();
    rows.forEach(function (row) {
      var item = document.createElement("li");
      item.textContent = (row.pass ? "PASS " : "FAIL ") + row.name +
        (row.detail ? " — " + row.detail : "");
      item.dataset.pass = row.pass ? "true" : "false";
      target.appendChild(item);
    });
  }

  function begin(kind) {
    if (activeRun) throw new Error("A report run is already active; runs must be serial.");
    rows = [];
    activeRun = { id: "run-" + (++sequence), kind: kind, startedAt: new Date().toISOString() };
    render();
    return activeRun.id;
  }

  function end(rid) {
    if (!activeRun || activeRun.id !== rid) return null;
    var result = {
      id: activeRun.id,
      kind: activeRun.kind,
      startedAt: activeRun.startedAt,
      finishedAt: new Date().toISOString(),
      rows: rows.slice()
    };
    activeRun = null;
    try {
      var history = JSON.parse(localStorage.getItem("fixture-report-history") || "[]");
      history.push(result);
      localStorage.setItem("fixture-report-history", JSON.stringify(history.slice(-20)));
    } catch (e) {
      result.persistenceError = String(e);
    }
    return result;
  }

  global.RPT = { log: log, begin: begin, end: end, render: render };
})(window);
