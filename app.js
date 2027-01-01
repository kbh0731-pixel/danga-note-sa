(function () {
  "use strict";

  var DATA_URL = "data/items.json";
  var state = { data: null, category: "all", sort: "pct", currency: "USD" };
  var STORES = ["iherb", "aliexpress"];

  // Wrap dates / times in Unicode LTR isolates so they keep their order inside Arabic (RTL) text.
  function iso(s) {
    return String(s).replace(/(\d{4}-\d{2}-\d{2}(?: \d{2}:\d{2})?(?: KST)?)/g, "\u2066$1\u2069");
  }

  function esc(s) {
    return iso(String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;"));
  }

  function decimalsFor(v) {
    var a = Math.abs(v);
    if (a >= 100) return 0;
    if (a >= 10) return 1;
    if (a >= 1) return 2;
    return 3;
  }

  function fmtNum(v, dec) {
    return Number(v).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }

  function currencyInfo(code) {
    var list = (state.data && state.data.fx && state.data.fx.currencies) || [];
    for (var i = 0; i < list.length; i++) if (list[i].code === code) return list[i];
    return { code: "USD", sym: "$", dec: 2 };
  }

  // amount in USD -> display string in the selected currency (USD by default)
  // kind: "pack" = full pack price (2 decimals in USD), "unit" = per-unit price (3 decimals under $1)
  function money(usd, kind) {
    var cur = state.currency;
    kind = kind || "pack";
    if (cur === "USD") {
      var d = kind === "unit" ? (usd < 1 ? 3 : 2) : 2;
      return { text: "$" + fmtNum(usd, d), local: false };
    }
    var rate = state.data.fx.rates[cur];
    var info = currencyInfo(cur);
    var v = usd * rate;
    var dl = v >= 100 ? 0 : (v >= 10 ? 1 : 2);
    return { text: info.sym + " " + fmtNum(v, dl), local: true };
  }

  function moneyHtml(usd, kind) {
    var m = money(usd, kind);
    return '<span class="num">' + esc(m.text) + "</span>";
  }

  function storeLabel(key) { return key === "iherb" ? "iHerb" : "AliExpress"; }

  function unitPrice(item, key) {
    var o = item.offers[key];
    if (!o || o.price_usd == null || !o.amount) return null;
    return o.price_usd / (o.amount / item.unit_size);
  }

  function evaluate(item) {
    var ih = item.offers.iherb ? unitPrice(item, "iherb") : null;
    var ae = item.offers.aliexpress ? unitPrice(item, "aliexpress") : null;
    if (ih == null && ae == null) return { kind: "none", pct: null, save: null };
    if (ih == null) return { kind: "aliexpress_only", ih: null, ae: ae, pct: null, save: null };
    if (ae == null) return { kind: "iherb_only", ih: ih, ae: null, pct: null, save: null };
    if (Math.abs(ih - ae) < 1e-9) return { kind: "tie", ih: ih, ae: ae, pct: 0, save: 0 };
    var winner = ih < ae ? "iherb" : "aliexpress";
    var save = Math.abs(ih - ae);
    var pct = (save / Math.max(ih, ae)) * 100;
    return { kind: winner, ih: ih, ae: ae, pct: pct, save: save, unit: winner === "iherb" ? ih : ae };
  }

  function pctLabel(p) {
    return p >= 10 ? String(Math.round(p)) : (Math.round(p * 10) / 10).toString();
  }

  var toastTimer = null;
  function showToast(html) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.innerHTML = html;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 3600);
  }

  function legacyCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.top = "-1000px"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(
        function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function packText(o) { return esc(o.pack); }

  function storeBlock(item, key, res, data) {
    var o = item.offers[key];
    var ui = data.ui;
    var isWin = res.kind === key;
    var u = unitPrice(item, key);
    var cls = key === "iherb" ? "iherb" : "aliexpress";
    var calc = money(o.price_usd, "pack").text + " ÷ " + o.pack + " → " + (u == null ? "-" : money(u, "unit").text + " " + item.unit_label);
    var links = '<a href="' + esc(o.url) + '" target="_blank" rel="noopener noreferrer">' +
      esc(key === "iherb" ? ui.detail_view_ih : ui.detail_view_ae) + "</a>" +
      '<a class="d-buy" href="#" data-soon="1">' + esc(ui.detail_soon) + "</a>";
    return (
      '<div class="d-shop' + (isWin ? " win " + cls : "") + '">' +
        '<div class="d-head"><span class="d-name ' + cls + '"><span class="en">' + storeLabel(key) + "</span></span>" +
        '<span class="d-price">' + moneyHtml(o.price_usd, "pack") + "</span></div>" +
        '<p class="d-prod"><span class="en">' + esc(o.name) + "</span></p>" +
        '<p class="d-calc">' + esc(ui.detail_per) + ": " + esc(calc) + "</p>" +
        '<p class="d-note">' + esc(o.note) + "</p>" +
        '<p class="d-meta"><span>' + esc(ui.detail_checked) + " " + esc(o.checked_at) + "</span>" + links + "</p>" +
      "</div>"
    );
  }

  function detailHtml(item, res, data) {
    var ui = data.ui;
    var meta = data.meta;
    var out = "";
    if (res.kind === "iherb" || res.kind === "aliexpress") {
      out += '<p class="d-save">' + moneyHtml(res.save, "unit") + " " + esc(ui.saved_per) + " " + esc(item.unit_label) +
        " (" + '<span class="num">' + esc(pctLabel(res.pct)) + "%</span>) · " +
        '<span class="en">' + storeLabel(res.kind) + "</span></p>";
    } else if (res.kind === "tie") {
      out += '<p class="d-save neutral"><span class="num">' + esc(item.unit_label) + "</span></p>";
    } else {
      out += '<p class="d-save neutral">' + esc(ui.not_counted) + "</p>";
    }
    out += '<p class="d-basis"><b>' + esc(ui.detail_basis) + ":</b> " + esc(item.unit_note) + "</p>";
    STORES.forEach(function (k) {
      if (item.offers[k]) {
        out += storeBlock(item, k, res, data);
      } else {
        out += '<p class="d-none">' + esc(ui.detail_none) + "</p>";
      }
    });
    out += '<p class="d-rule">' + esc(meta.price_rule) + "</p>";
    out += '<p class="d-warn">' + esc(meta.disclaimer) + "</p>";
    out += '<p class="d-img">' + esc(meta.image_notice) + "</p>";
    return out;
  }

  function cardHtml(item, data) {
    var res = evaluate(item);
    var ui = data.ui;
    var meta = data.meta;
    var sid = esc(item.id);
    var img = esc(item.image || "icons/icon-192.png");

    var line1 = "";
    if (res.kind === "iherb" || res.kind === "aliexpress") {
      line1 =
        '<span class="win-badge ' + res.kind + '">' + esc(res.kind === "iherb" ? ui.badge_iherb : ui.badge_ali) + "</span>" +
        '<span class="discount num">−' + esc(pctLabel(res.pct)) + "%</span>" +
        '<span class="save">' + moneyHtml(res.save, "unit") + " " + esc(ui.saved_per) + " " + esc(item.unit_label) + "</span>";
    } else if (res.kind === "tie") {
      line1 = '<span class="win-badge single">' + esc(ui.badge_same) + "</span>";
    } else if (res.kind === "iherb_only") {
      line1 = '<span class="win-badge single">' + esc(ui.badge_ih_only) + "</span>";
    } else if (res.kind === "aliexpress_only") {
      line1 = '<span class="win-badge single">' + esc(ui.badge_ae_only) + "</span>";
    }

    var mainStore = res.kind === "aliexpress" || res.kind === "aliexpress_only" ? "aliexpress" : "iherb";
    var mainUnit = unitPrice(item, mainStore);
    if (mainUnit == null) mainUnit = unitPrice(item, mainStore === "iherb" ? "aliexpress" : "iherb");
    var mainOffer = item.offers[mainStore] || item.offers[mainStore === "iherb" ? "aliexpress" : "iherb"];

    var subParts = [];
    subParts.push('<span class="store-pill"><span class="en">' + storeLabel(mainStore) + "</span> " +
      moneyHtml(mainOffer.price_usd, "pack") + " · " + packText(mainOffer) + "</span>");
    var otherKey = mainStore === "iherb" ? "aliexpress" : "iherb";
    if (item.offers[otherKey]) {
      var oo = item.offers[otherKey];
      var ou = unitPrice(item, otherKey);
      subParts.push('<span class="other"><span class="en">' + storeLabel(otherKey) + "</span> <s>" +
        moneyHtml(oo.price_usd, "pack") + " · " + esc(oo.pack) + "</s> · <s>" + moneyHtml(ou, "unit") + "</s></span>");
    } else {
      subParts.push('<span class="other warn">' + esc(ui.not_counted) + "</span>");
    }

    var localLine = "";
    if (state.currency !== "USD") {
      var lu = mainUnit == null ? null : money(mainUnit, "unit").text;
      var lp = money(mainOffer.price_usd, "pack").text;
      localLine = '<div class="local-line">' + esc(ui.approx_prefix) + " " +
        '<span class="num">' + esc(lu || "-") + "</span> " + esc(item.unit_label) +
        " · " + esc(ui.pack_label) + ' <span class="num">' + esc(lp) + "</span></div>";
    }

    var checked = (mainOffer.checked_at || "").replace("KST", "").trim();
    var micro = "PR · " + esc(ui.micro_checked) + " <span class=\"num\">" + esc(checked) + "</span> · " + esc(meta.affiliate_status);

    return (
      '<article class="item" id="item-' + sid + '" data-category="' + esc(item.category) + '">' +
        '<div class="item-main">' +
          '<div class="thumb"><img src="' + img + '" alt="' + esc(item.title) + '" width="88" height="88" loading="lazy" decoding="async"></div>' +
          '<div class="info">' +
            '<div class="line1">' + line1 + "</div>" +
            '<h2 class="title">' + esc(item.title) + "</h2>" +
            '<div class="prices"><span class="now">' + moneyHtml(mainUnit, "unit") + '</span><span class="unit-cap">' + esc(item.unit_label) + "</span></div>" +
            '<div class="sub">' + subParts.join("") + "</div>" +
            localLine +
            '<div class="actions">' +
              '<button type="button" class="btn-search" data-search="' + esc(item.short) + '">' + esc(ui.copy_btn) + "</button>" +
              '<button type="button" class="btn-detail" aria-expanded="false" aria-controls="d-' + sid + '">' + esc(ui.detail_open) + "</button>" +
            "</div>" +
          "</div>" +
        "</div>" +
        '<p class="micro">' + micro + "</p>" +
        '<div class="detail" id="d-' + sid + '" hidden>' + detailHtml(item, res, data) + "</div>" +
      "</article>"
    );
  }

  function bestHtml(list, data) {
    var ui = data.ui;
    var ranked = list.map(function (it) { return { item: it, res: evaluate(it) }; })
      .filter(function (x) { return x.res.pct != null && x.res.pct > 0; })
      .sort(function (a, b) { return b.res.pct - a.res.pct; })
      .slice(0, 3);
    if (!ranked.length) return "";
    var cards = ranked.map(function (x, i) {
      return (
        '<button type="button" class="best-card" data-goto="item-' + esc(x.item.id) + '">' +
          '<span class="best-rank">' + (i + 1) + "</span>" +
          '<span class="best-name">' + esc(x.item.short) + "</span>" +
          '<span class="best-save num">−' + esc(pctLabel(x.res.pct)) + "%</span>" +
          '<span class="best-sub"><b class="' + x.res.kind + '"><span class="en">' + storeLabel(x.res.kind) + "</span></b> " +
            moneyHtml(x.res.save, "unit") + " " + esc(ui.saved_per) + "</span>" +
        "</button>"
      );
    }).join("");
    return (
      '<div class="best-head"><h2>' + esc(ui.best_title) + " <em>" + esc(ui.best_em) + "</em></h2><span>" + esc(ui.best_hint) + "</span></div>" +
      '<div class="best-row">' + cards + "</div>"
    );
  }

  function statsHtml(list, data) {
    var ui = data.ui;
    var c = { iherb: 0, aliexpress: 0, tie: 0, single: 0 };
    list.forEach(function (it) {
      var k = evaluate(it).kind;
      if (k === "iherb" || k === "aliexpress" || k === "tie") c[k] += 1; else c.single += 1;
    });
    var out = ['<span class="stat">' + esc(ui.stat_all) + " <strong>" + list.length + "</strong></span>"];
    out.push('<span class="stat iherb"><span class="en">iHerb</span> <strong>' + c.iherb + "</strong></span>");
    out.push('<span class="stat ali"><span class="en">AliExpress</span> <strong>' + c.aliexpress + "</strong></span>");
    out.push('<span class="stat single">' + esc(ui.stat_single) + " <strong>" + c.single + "</strong></span>");
    return out.join("");
  }

  function flash(el) {
    if (!el) return;
    el.classList.add("is-flash");
    setTimeout(function () { el.classList.remove("is-flash"); }, 1800);
  }

  function sortedList(list, data) {
    var arr = list.slice();
    if (state.sort === "cat") {
      var order = data.categories.map(function (c) { return c.id; });
      arr.sort(function (x, y) { return order.indexOf(x.category) - order.indexOf(y.category); });
      return arr;
    }
    arr.sort(function (x, y) {
      var rx = evaluate(x), ry = evaluate(y);
      var vx = state.sort === "pct" ? rx.pct : rx.save;
      var vy = state.sort === "pct" ? ry.pct : ry.save;
      if (vx == null && vy == null) return 0;
      if (vx == null) return 1;
      if (vy == null) return -1;
      return vy - vx;
    });
    return arr;
  }

  function render() {
    var data = state.data;
    if (!data) return;
    var ui = data.ui, meta = data.meta;

    document.getElementById("brand-name").textContent = meta.service_name;
    document.getElementById("brand-tagline").textContent = meta.subtitle;
    document.getElementById("updated").textContent = iso(ui.updated_prefix + " " + meta.updated_label);
    document.getElementById("pr-notice").textContent = iso(meta.pr_notice);
    document.getElementById("widget-title").textContent = iso(meta.widget_title);
    document.getElementById("widget-sub").textContent = iso(meta.widget_sub);
    document.getElementById("widget-disclosure").textContent = iso(meta.widget_disclosure);
    document.getElementById("currency-label").textContent = ui.currency_label;
    document.getElementById("rule").textContent = iso(meta.price_rule);
    document.getElementById("basis-rule").textContent = iso(meta.basis_rule);
    document.getElementById("local-note").textContent = iso(ui.local_note);
    document.getElementById("disclosure").textContent = iso(meta.disclosure);
    document.getElementById("disclaimer").textContent = iso(meta.disclaimer);
    document.getElementById("affiliate-note").textContent = iso(meta.affiliate_note);
    document.getElementById("sources").textContent = iso(meta.sources);
    document.getElementById("image-notice").textContent = iso(meta.image_notice);
    document.getElementById("footer-note").textContent = iso(meta.footer_note);
    document.getElementById("copyright").textContent = iso("© 2027 " + meta.service_name + " · " + meta.region);

    var sel = document.getElementById("currency-select");
    if (sel && !sel.options.length) {
      data.fx.currencies.forEach(function (c) {
        var op = document.createElement("option");
        op.value = c.code; op.textContent = c.label;
        sel.appendChild(op);
      });
      sel.value = state.currency;
      sel.addEventListener("change", function () {
        state.currency = sel.value;
        render();
      });
    }

    var chips = document.getElementById("chips");
    chips.innerHTML = data.categories.map(function (c) {
      return '<button type="button" class="chip" role="tab" data-cat="' + esc(c.id) + '" aria-selected="' +
        (state.category === c.id ? "true" : "false") + '">' + esc(c.label) + "</button>";
    }).join("");

    var list = data.items.filter(function (it) {
      return state.category === "all" || it.category === state.category;
    });

    var sortDefs = [
      { id: "pct", label: ui.sort_pct },
      { id: "save", label: ui.sort_save },
      { id: "cat", label: ui.sort_cat }
    ];
    var sortrow = document.getElementById("sortrow");
    sortrow.innerHTML = '<span class="sort-label">' + esc(ui.sort_label) + "</span>" +
      sortDefs.map(function (s) {
        return '<button type="button" class="sort-chip" data-sort="' + s.id + '" aria-pressed="' +
          (state.sort === s.id ? "true" : "false") + '">' + esc(s.label) + "</button>";
      }).join("");
    Array.prototype.forEach.call(sortrow.querySelectorAll(".sort-chip"), function (btn) {
      btn.addEventListener("click", function () { state.sort = btn.getAttribute("data-sort"); render(); });
    });

    var shown = sortedList(list, data);
    document.getElementById("best").innerHTML = bestHtml(list, data);
    document.getElementById("stats").innerHTML = statsHtml(list, data);
    document.getElementById("cards").innerHTML = shown.map(function (it) { return cardHtml(it, data); }).join("");

    Array.prototype.forEach.call(chips.querySelectorAll(".chip"), function (btn) {
      btn.addEventListener("click", function () {
        state.category = btn.getAttribute("data-cat");
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll(".best-card"), function (btn) {
      btn.addEventListener("click", function () {
        var target = document.getElementById(btn.getAttribute("data-goto"));
        if (!target) return;
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        flash(target);
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll(".btn-detail"), function (btn) {
      btn.addEventListener("click", function () {
        var box = document.getElementById(btn.getAttribute("aria-controls"));
        if (!box) return;
        var open = box.hasAttribute("hidden");
        if (open) {
          box.removeAttribute("hidden");
          btn.setAttribute("aria-expanded", "true");
          btn.textContent = ui.detail_close;
        } else {
          box.setAttribute("hidden", "");
          btn.setAttribute("aria-expanded", "false");
          btn.textContent = ui.detail_open;
        }
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-search]"), function (btn) {
      btn.addEventListener("click", function () {
        var term = btn.getAttribute("data-search") || "";
        var widget = document.getElementById("search-widget");
        if (widget) { widget.scrollIntoView({ behavior: "smooth", block: "start" }); flash(widget); }
        copyText(term).then(function (ok) {
          if (ok) showToast(esc(ui.toast_copied) + '<br><strong dir="ltr">“' + esc(term) + '”</strong>');
          else showToast(esc(ui.toast_fail) + '<br><strong dir="ltr">“' + esc(term) + '”</strong>');
        });
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-soon]"), function (a) {
      a.addEventListener("click", function (ev) {
        ev.preventDefault();
        showToast(esc(ui.toast_soon));
      });
    });
  }

  fetch(DATA_URL)
    .then(function (r) { return r.json(); })
    .then(function (json) { state.data = json; render(); })
    .catch(function (err) {
      document.getElementById("cards").innerHTML = '<p class="d-warn">' + esc(err) + "</p>";
    });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
})();
