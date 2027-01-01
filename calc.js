// Live unit price calculator (A vs B) — 100% in the browser, no server or API
(function () {
  "use strict";

  var root = document.getElementById("calc");
  if (!root) return;

  // Unit definitions: factor converts to the internal base unit (ml · g · m · pc)
  var UNITS = {
    count: { family: "count", suffix: "pcs", factor: 1, placeholder: "e.g. 100", minShow: 0.01,
      basis: [{ mult: 1, label: "/pc" }, { mult: 100, label: "/100 pcs" }] },
    g: { family: "mass", suffix: "g", factor: 1, placeholder: "e.g. 500", minShow: 0.01,
      basis: [{ mult: 100, label: "/100 g" }, { mult: 1000, label: "/1 kg" }] },
    kg: { family: "mass", suffix: "kg", factor: 1000, placeholder: "e.g. 1", minShow: 0.01,
      basis: [{ mult: 100, label: "/100 g" }, { mult: 1000, label: "/1 kg" }] },
    ml: { family: "volume", suffix: "ml", factor: 1, placeholder: "e.g. 100", minShow: 0.01,
      basis: [{ mult: 100, label: "/100 ml" }, { mult: 1000, label: "/1 L" }] },
    L: { family: "volume", suffix: "L", factor: 1000, placeholder: "e.g. 1.5", minShow: 0.01,
      basis: [{ mult: 100, label: "/100 ml" }, { mult: 1000, label: "/1 L" }] },
    m: { family: "length", suffix: "m", factor: 1, placeholder: "e.g. 50", minShow: 0.01,
      basis: [{ mult: 1, label: "/m" }, { mult: 100, label: "/100 m" }] }
  };

  var DEFAULT_A = "iHerb";
  var DEFAULT_B = "AliExpress";

  var state = { unit: "count" };

  function $(id) { return document.getElementById(id); }
  function el(side, field) { return $("calc-" + side + "-" + field); }

  // Safely read a number from input like "1,234.5" or "US$12.03"
  function parseNum(v) {
    var s = String(v == null ? "" : v).replace(/[\s,\u00a0$]/g, "").replace(/^usd/i, "").replace(/usd$/i, "");
    if (s === "") return null;
    if (!/^-?\d+(\.\d+)?$/.test(s)) return NaN;
    var n = Number(s);
    return isFinite(n) ? n : NaN;
  }

  function fmtNum(n, maxDigits) {
    if (!isFinite(n)) return "-";
    var d = maxDigits == null ? 2 : maxDigits;
    return Number(n).toLocaleString("en-US", { maximumFractionDigits: d });
  }

  function fmtUsd(n) {
    if (!isFinite(n)) return "-";
    return "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  // Unit price display: 2 decimals at $1+, 3 decimals below $1 ($0.032/pc, $1.45/100 g)
  function fmtUnitValue(v) {
    if (!isFinite(v)) return "-";
    var d = v >= 1 ? 2 : 3;
    return Number(v).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  // Total amount of the same size being compared
  function formatQtyBase(base, family) {
    if (family === "volume") {
      return base >= 1000 ? fmtNum(base / 1000, 2) + " L" : fmtNum(base, 2) + " ml";
    }
    if (family === "mass") {
      return base >= 1000 ? fmtNum(base / 1000, 2) + " kg" : fmtNum(base, 2) + " g";
    }
    if (family === "length") {
      return base >= 1000 ? fmtNum(base / 1000, 2) + " km" : fmtNum(base, 2) + " m";
    }
    return fmtNum(base, 2) + " pcs";
  }

  // Keep the displayed unit price readable; step up to a larger basis when tiny.
  function pickBasis(def, perBase) {
    var b = def.basis;
    var i = 0;
    while (i < b.length - 1 && perBase * b[i].mult < def.minShow) i += 1;
    return b[i];
  }

  function readSide(side, def) {
    var price = parseNum(el(side, "price").value);
    var qty = parseNum(el(side, "qty").value);
    var countRaw = parseNum(el(side, "count").value);
    var shipRaw = parseNum(el(side, "ship").value);

    var res = { ok: false, state: "ok", msg: "", price: price, qty: qty, count: 1, ship: 0 };

    if (price === null && qty === null) {
      res.state = "empty";
      res.msg = "Enter a price and size.";
      return res;
    }
    if (price === null || qty === null) {
      res.state = "partial";
      res.msg = "Enter the " + (price === null ? "price" : "size") + ".";
      return res;
    }
    if (isNaN(price) || isNaN(qty)) {
      res.state = "invalid";
      res.msg = "Use numbers only for price and size.";
      return res;
    }
    if (price <= 0 || qty <= 0) {
      res.state = "invalid";
      res.msg = "Price and size must be greater than 0.";
      return res;
    }

    var count = countRaw === null ? 1 : countRaw;
    if (isNaN(count)) {
      res.state = "invalid";
      res.msg = "Use numbers only for packs.";
      return res;
    }
    if (count <= 0) {
      res.state = "invalid";
      res.msg = "Packs must be greater than 0.";
      return res;
    }

    var ship = shipRaw === null ? 0 : shipRaw;
    if (isNaN(ship)) {
      res.state = "invalid";
      res.msg = "Use numbers only for shipping.";
      return res;
    }
    if (ship < 0) {
      res.state = "invalid";
      res.msg = "Shipping must be 0 or more.";
      return res;
    }

    res.count = count;
    res.ship = ship;
    res.totalQty = qty * count;                 // total in the input unit
    res.totalBase = res.totalQty * def.factor;  // total in the internal base unit
    res.eff = price + ship;                     // effective price with shipping
    res.perBase = res.eff / res.totalBase;      // price per base unit
    res.ok = true;
    return res;
  }

  function setLine(side, r, def) {
    var line = $("calc-line-" + side);
    var unitEl = $("calc-" + side + "-unit");
    var totalEl = $("calc-" + side + "-total");
    line.classList.remove("win");
    if (!r.ok) {
      unitEl.textContent = "—";
      totalEl.textContent = "";
      return;
    }
    var basis = pickBasis(def, r.perBase);
    unitEl.textContent = "$" + fmtUnitValue(r.perBase * basis.mult) + basis.label;
    var totalText = "Total " + fmtUsd(r.eff);
    if (r.ship > 0) {
      totalText += " (item " + fmtUsd(r.price) + " + shipping " + fmtUsd(r.ship) + ")";
    }
    totalText += " · " + fmtNum(r.totalQty, 2) + " " + def.suffix;
    totalEl.textContent = totalText;
  }

  function update() {
    var def = UNITS[state.unit];
    var a = readSide("a", def);
    var b = readSide("b", def);
    var nameA = String(el("a", "name").value || "").trim() || "Item A";
    var nameB = String(el("b", "name").value || "").trim() || "Item B";

    $("calc-a-label").textContent = nameA;
    $("calc-b-label").textContent = nameB;
    setLine("a", a, def);
    setLine("b", b, def);

    var result = $("calc-result");
    var badge = $("calc-badge");
    var saveEl = $("calc-save");
    var msgEl = $("calc-msg");
    var lineA = $("calc-line-a");
    var lineB = $("calc-line-b");

    if (a.ok && b.ok) {
      // Compare the total cost of the same amount (the larger of the two totals)
      var q = Math.max(a.totalBase, b.totalBase);
      var costA = a.perBase * q;
      var costB = b.perBase * q;
      var diff = costA - costB;

      if (Math.abs(diff) < 0.005) {
        result.setAttribute("data-state", "tie");
        badge.textContent = "Same price";
        saveEl.textContent = "Same " + formatQtyBase(q, def.family) + ": no difference";
        msgEl.textContent = "Both items have the same unit price.";
      } else {
        var aWins = diff < 0;
        var winName = aWins ? nameA : nameB;
        var save = Math.abs(diff);
        var pct = (save / Math.max(costA, costB)) * 100;
        result.setAttribute("data-state", aWins ? "a" : "b");
        badge.textContent = winName + " wins";
        saveEl.textContent = "Same " + formatQtyBase(q, def.family) + ": save " + fmtUsd(save) + " (" + pct.toFixed(1) + "%)";
        (aWins ? lineA : lineB).classList.add("win");
        msgEl.textContent = winName + " is cheaper by " + fmtUsd(save) + " for the same amount.";
      }
      return;
    }

    var aEmpty = !a.ok && a.state === "empty";
    var bEmpty = !b.ok && b.state === "empty";
    result.setAttribute("data-state", "idle");
    saveEl.textContent = "";
    if (aEmpty && bEmpty) {
      badge.textContent = "Compare";
      msgEl.textContent = "Enter a price and size to compare instantly — no button needed. (numbers above 0)";
      return;
    }
    badge.textContent = "Waiting for input";
    var msgs = [];
    if (!a.ok) msgs.push("A · " + nameA + ": " + a.msg);
    if (!b.ok) msgs.push("B · " + nameB + ": " + b.msg);
    msgEl.textContent = msgs.join(" · ");
  }

  function setUnit(unit) {
    if (!UNITS[unit]) return;
    state.unit = unit;
    Array.prototype.forEach.call(root.querySelectorAll(".calc-unit"), function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-unit") === unit ? "true" : "false");
    });
    el("a", "qty").setAttribute("placeholder", UNITS[unit].placeholder);
    el("b", "qty").setAttribute("placeholder", UNITS[unit].placeholder);
    update();
  }

  // Wire up events
  Array.prototype.forEach.call(root.querySelectorAll(".calc-unit"), function (btn) {
    btn.addEventListener("click", function () {
      setUnit(btn.getAttribute("data-unit"));
    });
  });

  ["a", "b"].forEach(function (side) {
    ["name", "price", "qty", "count", "ship"].forEach(function (field) {
      var input = el(side, field);
      if (!input) return;
      input.addEventListener("input", update);
    });
  });

  var toggle = $("calc-toggle");
  var body = $("calc-body");
  if (toggle && body) {
    toggle.addEventListener("click", function () {
      var hidden = body.hasAttribute("hidden");
      if (hidden) {
        body.removeAttribute("hidden");
        toggle.setAttribute("aria-expanded", "true");
        toggle.textContent = "Hide ▴";
      } else {
        body.setAttribute("hidden", "");
        toggle.setAttribute("aria-expanded", "false");
        toggle.textContent = "Show ▾";
      }
    });
  }

  var exampleBtn = $("calc-example");
  if (exampleBtn) {
    exampleBtn.addEventListener("click", function () {
      // Vitamin C 1,000 mg: iHerb 100 caplets $12.03 / AliExpress 120 capsules $6.51
      setUnit("count");
      el("a", "name").value = "iHerb";
      el("a", "price").value = "12.03";
      el("a", "qty").value = "100";
      el("a", "count").value = "1";
      el("a", "ship").value = "0";
      el("b", "name").value = "AliExpress";
      el("b", "price").value = "6.51";
      el("b", "qty").value = "120";
      el("b", "count").value = "1";
      el("b", "ship").value = "0";
      update();
    });
  }

  var resetBtn = $("calc-reset");
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      setUnit("count");
      ["a", "b"].forEach(function (side) {
        el(side, "name").value = side === "a" ? DEFAULT_A : DEFAULT_B;
        ["price", "qty", "count", "ship"].forEach(function (field) {
          el(side, field).value = "";
        });
      });
      update();
    });
  }

  update();
})();
