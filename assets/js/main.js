/* RAILTech 2027 · Summit edition — interactions */
(function () {
  "use strict";
  var body = document.body;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mqNav = window.matchMedia("(max-width: 1100px)");
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var raf = window.requestAnimationFrame.bind(window);

  /* ---------- Header state + scroll progress ---------- */
  var hdHost = $("rt-header"), bar = $(".scrollbar"), totop = $(".totop");
  function onScroll() {
    var y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight;
    body.classList.toggle("is-stuck", y > 24);
    if (bar) bar.style.setProperty("--p", h > 0 ? Math.min(1, y / h) : 0);
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  if (totop) totop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); });

  /* ---------- Navigation ---------- */
  var burger = $(".burger"), nav = $(".nav");
  function closeNav() { body.classList.remove("nav-open"); if (burger) { burger.setAttribute("aria-expanded", "false"); burger.setAttribute("aria-label", "Open menu"); } }
  if (burger) burger.addEventListener("click", function () {
    if (hdHost) document.documentElement.style.setProperty("--navtop", Math.max(0, hdHost.getBoundingClientRect().bottom) + "px");
    var o = body.classList.toggle("nav-open");
    burger.setAttribute("aria-expanded", o ? "true" : "false");
    burger.setAttribute("aria-label", o ? "Close menu" : "Open menu");
  });
  function closeDD(except) {
    $$(".nav .dd.is-open").forEach(function (li) { if (li !== except) { li.classList.remove("is-open"); $("button", li).setAttribute("aria-expanded", "false"); } });
  }
  $$(".nav .dd").forEach(function (li) {
    var b = $("button", li), t;
    b.addEventListener("click", function (ev) {
      ev.stopPropagation();
      var open = !li.classList.contains("is-open"); closeDD(li);
      li.classList.toggle("is-open", open); b.setAttribute("aria-expanded", open ? "true" : "false");
    });
    li.addEventListener("mouseenter", function () { if (mqNav.matches) return; clearTimeout(t); closeDD(li); li.classList.add("is-open"); b.setAttribute("aria-expanded", "true"); });
    li.addEventListener("mouseleave", function () { if (mqNav.matches) return; t = setTimeout(function () { li.classList.remove("is-open"); b.setAttribute("aria-expanded", "false"); }, 160); });
  });
  $$(".nav a").forEach(function (a) { a.addEventListener("click", function () { closeNav(); closeDD(); }); });
  document.addEventListener("click", function (ev) { if (!mqNav.matches && nav && !nav.contains(ev.target)) closeDD(); });
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") { closeNav(); closeDD(); } });
  if (mqNav.addEventListener) mqNav.addEventListener("change", function () { closeNav(); closeDD(); });

  /* ---------- Word-split headings + reveal ---------- */
  $$("[data-words]").forEach(function (el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            var w = document.createElement("span"); w.className = "w";
            var s = document.createElement("span"); s.textContent = part; s.style.setProperty("--i", i++);
            w.appendChild(s); frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== "BR") {
          if (n.tagName === "EM") { var w2 = document.createElement("span"); w2.className = "w"; var s2 = document.createElement("span"); s2.style.setProperty("--i", i++); n.parentNode.replaceChild(w2, n); s2.appendChild(n); w2.appendChild(s2); }
          else walk(n);
        }
      });
    })(el);
    el.classList.add("words", "rv-w");
  });
  var rv = $$(".rv, .rv-w");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add("in"); });

  function whenVisible(el, cb, opts) {
    if (!("IntersectionObserver" in window)) { cb(true); return; }
    new IntersectionObserver(function (en) { cb(en[0].isIntersecting); }, opts || {}).observe(el);
  }

  /* ---------- Network animation (hero + banners) ---------- */
  $$("canvas.net").forEach(function (cv) {
    var host = cv.parentElement, ctx = cv.getContext("2d"), dense = cv.hasAttribute("data-dense");
    var W, H, dpr = Math.min(window.devicePixelRatio || 1, 2), pts = [], mouse = { x: -9999, y: -9999 }, visible = true, running = false;
    function size() {
      W = host.clientWidth; H = host.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(dense ? 110 : 60, Math.max(28, W * H / (dense ? 11000 : 15000))));
      pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3, r: Math.random() * 1.5 + .6, g: Math.random() < .08 });
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      var lim = dense ? 17000 : 14000;
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        if (!reduce) { p.x += p.vx; p.y += p.vy; }
        if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10; if (p.y < -10) p.y = H + 10; if (p.y > H + 10) p.y = -10;
        var dx = p.x - mouse.x, dy = p.y - mouse.y, dm = Math.sqrt(dx * dx + dy * dy) || 1;
        if (dm < 160 && !reduce) { p.x += dx / dm * .6; p.y += dy / dm * .6; }
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], ex = p.x - q.x, ey = p.y - q.y, d = ex * ex + ey * ey;
          if (d < lim) { ctx.strokeStyle = "rgba(124,196,255," + (0.22 * (1 - d / lim)) + ")"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
        if (dm < 190) { ctx.strokeStyle = "rgba(246,213,126," + (0.35 * (1 - dm / 190)) + ")"; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
        ctx.fillStyle = p.g ? "rgba(246,213,126,.95)" : (dm < 190 ? "#fff" : "rgba(150,205,250,.8)");
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      if (visible && !reduce) raf(draw); else running = false;
    }
    function start() { if (!running) { running = true; raf(draw); } }
    size(); start();
    window.addEventListener("resize", function () { size(); if (reduce) draw(); });
    host.addEventListener("pointermove", function (ev) { var r = host.getBoundingClientRect(); mouse.x = ev.clientX - r.left; mouse.y = ev.clientY - r.top; });
    host.addEventListener("pointerleave", function () { mouse.x = mouse.y = -9999; });
    whenVisible(host, function (v) { visible = v; if (v && !reduce) start(); });
  });

  /* ---------- Delegate pass: 3D tilt + QR ---------- */
  $$("[data-tilt]").forEach(function (card) {
    if (reduce || window.matchMedia("(hover: none)").matches) return;
    var zone = card.closest(".stage") || card;
    zone.addEventListener("pointermove", function (ev) {
      var r = card.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
      card.classList.add("is-tilting");
      card.style.setProperty("--ry", ((x - .5) * 16).toFixed(2) + "deg");
      card.style.setProperty("--rx", ((.5 - y) * 14).toFixed(2) + "deg");
      card.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
      card.style.setProperty("--my", (y * 100).toFixed(1) + "%");
    });
    zone.addEventListener("pointerleave", function () {
      card.classList.remove("is-tilting");
      card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg");
    });
  });
  $$("[data-qr]").forEach(function (el) {
    var n = 21, seed = 2027, rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    var finder = function (x, y) { return '<rect x="' + x + '" y="' + y + '" width="7" height="7" fill="#071230"/><rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="5" height="5" fill="#fff"/><rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="3" height="3" fill="#071230"/>'; };
    var cells = "";
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      var inF = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
      if (!inF && rnd() > .52) cells += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>';
    }
    el.innerHTML = '<svg viewBox="0 0 ' + n + ' ' + n + '" shape-rendering="crispEdges" aria-hidden="true" style="stroke:none"><g fill="#071230">' + cells + "</g>" + finder(0, 0) + finder(n - 7, 0) + finder(0, n - 7) + "</svg>";
  });

  /* ---------- Countdown ---------- */
  $$("[data-countdown]").forEach(function (cd) {
    var t = new Date(cd.getAttribute("data-countdown")).getTime();
    var el = { d: $("[data-d]", cd), h: $("[data-h]", cd), m: $("[data-m]", cd), s: $("[data-s]", cd) };
    var pad = function (n) { return (n < 10 ? "0" : "") + n; };
    function tick() {
      var x = Math.max(0, t - Date.now());
      el.d.textContent = Math.floor(x / 864e5); el.h.textContent = pad(Math.floor(x / 36e5) % 24);
      el.m.textContent = pad(Math.floor(x / 6e4) % 60); el.s.textContent = pad(Math.floor(x / 1e3) % 60);
    }
    tick(); setInterval(tick, 1000);
  });

  /* ---------- Important dates: status + progress line + next deadline ---------- */
  $$("[data-dates]").forEach(function (list) {
    var items = $$("[data-date]", list), now = Date.now(), done = 0, next = null;
    items.forEach(function (it) {
      var end = new Date(it.getAttribute("data-date") + "T23:59:59+05:30").getTime(), st = $(".st", it);
      if (end < now) { it.classList.add("is-done"); done++; if (st) st.textContent = "Closed"; }
      else if (!next) { next = it; it.classList.add("is-next"); if (st) st.textContent = "Next"; }
      else if (st) st.textContent = it.classList.contains("is-final") ? "Conference" : "Upcoming";
    });
    var line = $(".tl__line i", list);
    if (line && items.length) {
      var pct = Math.min(1, (done + (next ? .5 : 0)) / items.length);
      whenVisible(list, function (v) {
        if (!v) return;
        line.style.transform = mqNav.matches ? "scaleY(" + pct + ")" : "scaleX(" + pct + ")";
      }, { threshold: .25 });
    }
    var box = $("[data-next]");
    if (box && next) {
      var days = Math.ceil((new Date(next.getAttribute("data-date") + "T23:59:59+05:30").getTime() - now) / 864e5);
      $("b", box).textContent = days;
      $("strong", box).textContent = $("p", next).textContent;
    } else if (box) box.style.display = "none";
  });

  /* ---------- Pillars morph (AI · Law · Forensics) ---------- */
  var viewer = $("[data-morph]");
  if (viewer) (function () {
    var cv = $("canvas", viewer), ctx = cv.getContext("2d"), tabs = $$(".ptab", viewer.closest(".pillars"));
    var hudName = $("[data-hud-name]"), hudIdx = $("[data-hud-idx]"), hudPts = $("[data-hud-pts]");
    var dpr = Math.min(window.devicePixelRatio || 1, 2), W, H, N = 1300, parts = [], shapes = [], cur = 0, visible = false, running = false, timer, mouse = { x: -999, y: -999 };
    var DUR = 6500;
    function drawShape(k, c, w, h) {
      c.clearRect(0, 0, w, h);
      var s = Math.min(w, h) / 460, cx = w / 2, cy = h / 2;
      c.save(); c.translate(cx, cy); c.scale(s, s);
      c.strokeStyle = "#fff"; c.fillStyle = "#fff"; c.lineCap = "round"; c.lineJoin = "round";
      if (k === 0) { /* AI chip */
        c.lineWidth = 7; roundRect(c, -125, -125, 250, 250, 28); c.stroke();
        c.lineWidth = 4; roundRect(c, -100, -100, 200, 200, 18); c.stroke();
        c.lineWidth = 6;
        for (var i = -3; i <= 3; i++) {
          var o = i * 30;
          line(c, o, -125, o, -175); line(c, o, 125, o, 175); line(c, -125, o, -175, o); line(c, 125, o, 175, o);
          circle(c, o, -183, 7); circle(c, o, 183, 7); circle(c, -183, o, 7); circle(c, 183, o, 7);
        }
        c.font = "800 120px Manrope, Arial, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("AI", 0, 8);
      } else if (k === 1) { /* Scales of justice */
        c.lineWidth = 8;
        line(c, 0, -165, 0, 150); line(c, -165, -110, 165, -110);
        circle(c, 0, -178, 14, true);
        c.lineWidth = 4;
        line(c, -150, -110, -200, 30); line(c, -150, -110, -100, 30);
        line(c, 150, -110, 100, 30); line(c, 150, -110, 200, 30);
        c.lineWidth = 8;
        c.beginPath(); c.arc(-150, 30, 52, 0, Math.PI); c.stroke(); line(c, -205, 30, -95, 30);
        c.beginPath(); c.arc(150, 30, 52, 0, Math.PI); c.stroke(); line(c, 95, 30, 205, 30);
        c.beginPath(); c.moveTo(-90, 185); c.quadraticCurveTo(0, 130, 90, 185); c.closePath(); c.fill();
        line(c, -110, 192, 110, 192);
      } else { /* Forensics: magnifying glass examining a DNA double helix */
        var lx = -35, ly = -35, lr = 125;
        c.lineWidth = 9; circle(c, lx, ly, lr);
        c.lineWidth = 4; circle(c, lx, ly, lr - 14);
        /* handle */
        c.save(); c.translate(lx, ly); c.rotate(Math.PI / 4);
        roundRect(c, lr + 6, -11, 26, 22, 6); c.fill();
        roundRect(c, lr + 30, -19, 118, 38, 18); c.stroke();
        c.restore();
        /* DNA helix inside the lens */
        var top = ly - 82, bot = ly + 82, amp = 42;
        c.lineWidth = 6;
        for (var s = 0; s < 2; s++) {
          c.beginPath();
          for (var y = top; y <= bot; y += 2) {
            var x = lx + amp * Math.sin((y - top) / (bot - top) * Math.PI * 2.4 + s * Math.PI);
            if (y === top) c.moveTo(x, y); else c.lineTo(x, y);
          }
          c.stroke();
        }
        c.lineWidth = 3.5;
        for (var yy = top + 8; yy < bot; yy += 15) {
          var ph = (yy - top) / (bot - top) * Math.PI * 2.4, x1 = lx + amp * Math.sin(ph), x2 = lx + amp * Math.sin(ph + Math.PI);
          if (Math.abs(x1 - x2) > 14) line(c, x1, yy, x2, yy);
        }
      }
      c.restore();
    }
    function line(c, a, b, x, y) { c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke(); }
    function circle(c, x, y, r, f) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); f ? c.fill() : c.stroke(); }
    function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function sample(k) {
      var off = document.createElement("canvas"); off.width = W; off.height = H;
      var c = off.getContext("2d"); drawShape(k, c, W, H);
      var data = c.getImageData(0, 0, W, H).data, pts = [], step = Math.max(2, Math.round(Math.min(W, H) / 230));
      for (var y = 0; y < H; y += step) for (var x = 0; x < W; x += step) if (data[(y * W + x) * 4 + 3] > 120) pts.push([x, y]);
      for (var i = pts.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = pts[i]; pts[i] = pts[j]; pts[j] = t; }
      return pts;
    }
    function size() {
      W = Math.max(10, Math.round(viewer.clientWidth)); H = Math.max(10, Math.round(viewer.clientHeight));
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      shapes = [sample(0), sample(1), sample(2)];
      if (!parts.length) for (var i = 0; i < N; i++) parts.push({ x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0, tx: 0, ty: 0, d: Math.random() * 20, g: Math.random() < .1, free: false });
      assign(cur, false);
    }
    function assign(k, burst) {
      var pts = shapes[k];
      parts.forEach(function (p, i) {
        if (i < pts.length) { p.tx = pts[i][0] + (Math.random() - .5) * 1.2; p.ty = pts[i][1] + (Math.random() - .5) * 1.2; p.free = false; }
        else { p.tx = Math.random() * W; p.ty = Math.random() * H; p.free = true; }
        p.d = Math.random() * 24;
        if (burst) { var a = Math.random() * Math.PI * 2, f = 3 + Math.random() * 7; p.vx += Math.cos(a) * f; p.vy += Math.sin(a) * f; }
      });
      if (hudPts) hudPts.textContent = Math.min(pts.length, N);
    }
    function frame() {
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (p.d > 0) p.d -= 1;
        else { p.vx += (p.tx - p.x) * (p.free ? .0015 : .012); p.vy += (p.ty - p.y) * (p.free ? .0015 : .012); }
        var dx = p.x - mouse.x, dy = p.y - mouse.y, dd = dx * dx + dy * dy;
        if (dd < 6400) { var f = (6400 - dd) / 6400 * 2.2, m = Math.sqrt(dd) || 1; p.vx += dx / m * f; p.vy += dy / m * f; }
        p.vx *= .86; p.vy *= .86; p.x += p.vx; p.y += p.vy;
        if (p.free) { ctx.fillStyle = "rgba(124,196,255,.22)"; ctx.fillRect(p.x, p.y, 1.4, 1.4); }
        else { ctx.fillStyle = p.g ? "rgba(246,213,126,.95)" : "rgba(170,215,255,.85)"; ctx.fillRect(p.x - .9, p.y - .9, 1.9, 1.9); }
      }
      ctx.globalCompositeOperation = "source-over";
      if (visible && !reduce) raf(frame); else running = false;
    }
    function start() { if (!running) { running = true; raf(frame); } }
    function select(k, user) {
      cur = k;
      tabs.forEach(function (t, i) { t.classList.toggle("on", i === k); var b = $("button", t); b.setAttribute("aria-selected", i === k ? "true" : "false"); var bi = $(".bar i", t); if (bi) { bi.style.animation = "none"; void bi.offsetWidth; bi.style.animation = ""; } });
      assign(k, true);
      if (hudName) hudName.textContent = ["Responsible Artificial Intelligence", "Law", "Forensic Technologies"][k];
      if (hudIdx) hudIdx.textContent = "0" + (k + 1);
      if (reduce) { parts.forEach(function (p) { p.x = p.tx; p.y = p.ty; p.vx = p.vy = 0; p.d = 0; }); frame(); }
      schedule();
    }
    function schedule() { clearTimeout(timer); if (!reduce && visible) timer = setTimeout(function () { select((cur + 1) % 3); }, DUR); }
    tabs.forEach(function (t, i) { $("button", t).addEventListener("click", function () { select(i, true); }); });
    viewer.addEventListener("pointermove", function (ev) { var r = viewer.getBoundingClientRect(); mouse.x = ev.clientX - r.left; mouse.y = ev.clientY - r.top; });
    viewer.addEventListener("pointerleave", function () { mouse.x = mouse.y = -999; });
    var rs; window.addEventListener("resize", function () { clearTimeout(rs); rs = setTimeout(size, 200); });
    var go = function () { size(); select(0); if (reduce) frame(); };
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(go);
    whenVisible(viewer, function (v) { visible = v; if (v) { start(); schedule(); } else clearTimeout(timer); });
  })();

  /* ---------- Tracks accordion ---------- */
  $$(".tracks:not(.tracks--doc) .trk").forEach(function (t) {
    var b = $(".trk__h", t);
    b.addEventListener("click", function () {
      var open = !t.classList.contains("open");
      t.classList.toggle("open", open); b.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  /* ---------- Count-up numbers ---------- */
  $$("[data-count]").forEach(function (el) {
    var target = parseFloat(el.getAttribute("data-count")), done = false;
    whenVisible(el, function (v) {
      if (!v || done) return; done = true;
      if (reduce) { el.textContent = target; return; }
      var t0 = performance.now(), dur = 1400;
      (function step(t) { var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(target * e); if (k < 1) raf(step); })(t0);
    });
  });

  /* ---------- Live fee cards ---------- */
  var FEES = { student: { on: [1500, 30], off: [2000, 35] }, scholar: { on: [2500, 100], off: [3000, 105] }, academic: { on: [3000, 125], off: [3500, 130] }, industry: { on: [3500, 150], off: [4000, 155] }, attendee: { on: [1000, 50], off: [1500, 55] } };
  var DISC = { on: [300, 3], off: [500, 5] };
  $$("[data-fees]").forEach(function (root) {
    var st = { mode: "off", reg: 0 }, mem = $("input[type=checkbox]", root);
    var fmt = function (v, r) { return r === 0 ? "₹" + v.toLocaleString("en-IN") : "USD " + v; };
    function render() {
      $$("[data-cat]", root).forEach(function (card) {
        var base = FEES[card.getAttribute("data-cat")][st.mode][st.reg], d = mem && mem.checked ? DISC[st.mode][st.reg] : 0;
        $(".pr__v", card).textContent = fmt(base - d, st.reg);
        $(".pr__w", card).textContent = d ? fmt(base, st.reg) : "";
        $(".pr__m", card).textContent = (st.mode === "on" ? "Online" : "Offline") + " · " + (st.reg === 0 ? "Indian delegate" : "Foreign delegate");
      });
    }
    $$("[data-set]", root).forEach(function (seg) {
      $$("button", seg).forEach(function (b) {
        b.addEventListener("click", function () {
          $$("button", seg).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
          var k = seg.getAttribute("data-set"); st[k] = k === "reg" ? parseInt(b.value, 10) : b.value; render();
        });
      });
    });
    if (mem) mem.addEventListener("change", render);
    render();
  });
  $$("[data-fee-filter]").forEach(function (seg) {
    var table = $(seg.getAttribute("data-fee-filter"));
    $$("button", seg).forEach(function (b) {
      b.addEventListener("click", function () {
        $$("button", seg).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        var mode = b.getAttribute("data-mode");
        $$("[data-col]", table).forEach(function (c) { c.classList.toggle("hl", mode !== "all" && c.getAttribute("data-col") === mode); });
      });
    });
  });

  /* ---------- Spotlight hover ---------- */
  $$(".card, .pr").forEach(function (c) {
    c.addEventListener("pointermove", function (ev) { var r = c.getBoundingClientRect(); c.style.setProperty("--x", ev.clientX - r.left + "px"); c.style.setProperty("--y", ev.clientY - r.top + "px"); });
  });

  /* ---------- Table of contents scroll-spy ---------- */
  var toc = $$(".toc ol a");
  if (toc.length && "IntersectionObserver" in window) {
    var map = {};
    toc.forEach(function (a) { var s = document.getElementById(a.getAttribute("href").slice(1)); if (s) map[s.id] = a; });
    var spy = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { toc.forEach(function (a) { a.classList.remove("on"); }); if (map[x.target.id]) map[x.target.id].classList.add("on"); } });
    }, { rootMargin: "-30% 0px -60% 0px" });
    Object.keys(map).forEach(function (id) { spy.observe(document.getElementById(id)); });
  }

  /* ---------- Contact form → visitor's mail app ---------- */
  var form = $("[data-mailform]");
  if (form) {
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var ok = true;
      $$("[required]", form).forEach(function (f) {
        var v = f.value.trim(), good = v !== "" && (f.type !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
        f.closest(".fld").classList.toggle("bad", !good); if (!good) ok = false;
      });
      if (!ok) { var b = $(".bad input, .bad select, .bad textarea", form); if (b) b.focus(); return; }
      var g = function (n) { return (form.elements[n] && form.elements[n].value.trim()) || ""; };
      var subject = "[RAILTech 2027] " + g("topic") + " — " + g("subject");
      var text = "Name: " + g("name") + "\nEmail: " + g("email") + "\nPhone: " + g("phone") + "\nInstitution: " + g("org") + "\nTopic: " + g("topic") + "\n\n" + g("message");
      window.location.href = "mailto:" + form.getAttribute("data-mailform") + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(text);
      var okb = $(".form-ok"); if (okb) okb.classList.add("show");
    });
    $$("input, select, textarea", form).forEach(function (f) { f.addEventListener("input", function () { f.closest(".fld").classList.remove("bad"); }); });
  }

  /* ---------- Photo fallback → initials ---------- */
  $$("img[data-ini]").forEach(function (img) {
    function swap() { var s = document.createElement("span"); s.className = "ini"; s.textContent = img.getAttribute("data-ini"); img.replaceWith(s); }
    if (img.complete && img.naturalWidth === 0) swap(); else img.addEventListener("error", swap);
  });
})();

/* Keep the current page's chip visible in the phone section menu */
(function () {
  var on = document.querySelector(".toc--sec ol a.on");
  if (on) { var ol = on.closest("ol"); ol.scrollLeft = on.offsetLeft - 20; }
})();
