/* =========================================================
   Dashboard Segmentasi Pelanggan Telco
   D3 (grafik) · GSAP + ScrollTrigger (scroll & entry) ·
   Motion (micro-interaction) · Lenis (smooth scroll) · Shiny
   ========================================================= */
(function () {
  "use strict";

  const RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = typeof window.gsap !== "undefined";
  const M = window.Motion || null;
  if (hasGsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  const loc = d3.formatLocale({ decimal: ",", thousands: ".", grouping: [3], currency: ["USD ", ""] });
  const F = { int: loc.format(",.0f"), dec: loc.format(",.1f") };
  const isNum = (v) => typeof v === "number" && isFinite(v);

  const SEG = [
    { c: 1, name: "Loyal Bundle Users", desc: "Pelanggan lama dengan banyak layanan tambahan, kontrak 1–2 tahun, bayar otomatis." },
    { c: 2, name: "Basic Phone Users", desc: "Mayoritas tanpa internet, tagihan terendah, banyak bayar lewat mailed check." },
    { c: 3, name: "At-Risk Newcomers", desc: "Pelanggan baru pengguna fiber tanpa add-on, kontrak bulanan, electronic check." },
  ];
  const css = getComputedStyle(document.documentElement);
  const COL = { 1: css.getPropertyValue("--c1").trim(), 2: css.getPropertyValue("--c2").trim(), 3: css.getPropertyValue("--c3").trim() };
  const cOf = (name) => (SEG.find((s) => s.name === name) || {}).c;

  const state = { data: null, focus: null, scatterMode: "all", drawn: {} };

  /* ---------------- Lenis smooth scroll ---------------- */
  let lenis = null;
  if (!RM && window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    if (hasGsap) {
      lenis.on("scroll", () => window.ScrollTrigger && ScrollTrigger.update());
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const target = document.querySelector(a.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: -70, duration: 1.2 });
      else target.scrollIntoView({ behavior: RM ? "auto" : "smooth" });
    });
  });

  /* ---------------- Tooltip ---------------- */
  const tip = document.getElementById("tip");
  function showTip(ev, nodes) {
    tip.replaceChildren(...nodes);
    tip.hidden = false;
    const pad = 14, w = tip.offsetWidth, h = tip.offsetHeight;
    let x = ev.clientX + pad, y = ev.clientY - h - pad;
    if (x + w > window.innerWidth - 8) x = ev.clientX - w - pad;
    if (y < 8) y = ev.clientY + pad;
    tip.style.left = x + "px"; tip.style.top = y + "px";
  }
  const hideTip = () => { tip.hidden = true; };
  function tipNodes(c, title, lines) {
    const sw = document.createElement("span"); sw.className = "sw"; sw.style.background = COL[c] || "#999";
    const b = document.createElement("b"); b.textContent = title;
    const out = [sw, b];
    lines.forEach((l) => { out.push(document.createElement("br"), document.createTextNode(l)); });
    return out;
  }

  /* ---------------- Motion: micro-interaction ---------------- */
  function springy(el, lift) {
    if (RM || !M || !M.animate) return;
    const sp = { type: "spring", stiffness: 380, damping: 24 };
    el.addEventListener("pointerenter", () => M.animate(el, { y: lift ? -6 : -2, scale: lift ? 1.015 : 1.03 }, sp));
    el.addEventListener("pointerleave", () => M.animate(el, { y: 0, scale: 1 }, sp));
    el.addEventListener("pointerdown", () => M.animate(el, { scale: 0.97 }, { duration: 0.08 }));
    el.addEventListener("pointerup", () => M.animate(el, { scale: lift ? 1.015 : 1.03 }, sp));
  }

  /* ---------------- Hero intro (GSAP) ---------------- */
  function splitWords(el) {
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(part); return; }
            const s = document.createElement("span"); s.className = "w"; s.textContent = part; frag.append(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains("w")) {
          if (n.tagName === "EM") { n.classList.add("w"); } else walk(n);
        }
      });
    };
    walk(el);
    return el.querySelectorAll(".w");
  }
  if (hasGsap && !RM) {
    const words = splitWords(document.querySelector(".hero-title"));
    gsap.from(words, { yPercent: 110, opacity: 0, rotate: 4, duration: 0.9, ease: "power4.out", stagger: 0.07, delay: 0.15 });
    gsap.from(".hero .eyebrow", { y: 16, opacity: 0, duration: 0.6, ease: "power2.out" });
    gsap.from(".hero .kpi", { y: 30, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.08, delay: 0.5 });
    gsap.from(".nav", { y: -40, opacity: 0, duration: 0.7, ease: "power3.out", delay: 0.2 });
    gsap.to(".b1", { x: 80, y: 40, duration: 9, yoyo: true, repeat: -1, ease: "sine.inOut" });
    gsap.to(".b2", { x: -60, y: 70, duration: 11, yoyo: true, repeat: -1, ease: "sine.inOut" });
    gsap.to(".b3", { x: 90, y: -50, duration: 10, yoyo: true, repeat: -1, ease: "sine.inOut" });
    gsap.to(".hero-blob", { yPercent: 40, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  }

  /* Reveal saat scroll */
  function setupReveals() {
    if (!hasGsap || RM || !window.ScrollTrigger) return;
    gsap.utils.toArray(".section .reveal").forEach((el) => {
      gsap.set(el, { y: 40, opacity: 0 });
      ScrollTrigger.create({ trigger: el, start: "top 88%", once: true,
        onEnter: () => gsap.to(el, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", clearProps: "opacity,transform" }) });
    });
    document.querySelectorAll(".nav-links a").forEach((a) => {
      const sec = document.querySelector(a.getAttribute("href"));
      if (!sec) return;
      ScrollTrigger.create({
        trigger: sec, start: "top 50%", end: "bottom 50%",
        onToggle: (s) => a.classList.toggle("active", s.isActive),
      });
    });
  }
  setupReveals();

  /* Jalankan fn saat el masuk layar (sekali) */
  function onEnter(el, fn) {
    if (!hasGsap || RM || !window.ScrollTrigger) { fn(true); return; }
    ScrollTrigger.create({ trigger: el, start: "top 85%", once: true, onEnter: () => fn(false) });
  }

  /* Angka berjalan */
  function countTo(el, value, fmt, dur) {
    if (!isNum(value)) { el.textContent = "–"; return; }
    if (!hasGsap || RM) { el.textContent = F[fmt](value); return; }
    const from = parseFloat(el.dataset.cur || "0");
    const o = { v: from };
    gsap.to(o, { v: value, duration: dur || 1.4, ease: "power2.out", onUpdate: () => { el.textContent = F[fmt](o.v); } });
    el.dataset.cur = value;
  }

  /* ---------------- Fokus segmen (lintas grafik) ---------------- */
  function setFocus(c) {
    state.focus = state.focus === c ? null : c;
    applyFocus();
  }
  function applyFocus() {
    const f = state.focus;
    document.querySelectorAll(".seg").forEach((el) => {
      const c = +el.dataset.c;
      el.classList.toggle("on", f === c);
      el.classList.toggle("dim", f != null && f !== c);
      el.setAttribute("aria-pressed", f === c ? "true" : "false");
    });
    document.querySelectorAll(".legend .chip").forEach((el) => {
      el.classList.toggle("on", f === +el.dataset.c);
      el.setAttribute("aria-pressed", f === +el.dataset.c ? "true" : "false");
    });
    document.querySelectorAll(".mark").forEach((el) => {
      el.classList.toggle("dim", f != null && +el.dataset.c !== f);
    });
    drawScatterPoints();
  }

  /* ---------------- Builders ---------------- */
  function buildTakeaway(seg, kpi) {
    const top = seg.reduce((a, b) => (b.churn_rate > a.churn_rate ? b : a));
    const el = document.getElementById("takeaway");
    const b = (t, cls) => { const x = document.createElement("b"); x.textContent = t; if (cls) x.className = cls; return x; };
    el.replaceChildren(
      b(top.segmen, "hl"), " menyumbang ", b(F.dec(top.porsi_churn) + "%"),
      " dari seluruh pelanggan yang churn, padahal hanya ", b(F.dec(top.persen) + "%"),
      " dari total pelanggan. Churn rate-nya ", b(F.dec(top.churn_rate) + "%"),
      ", hampir dua kali rata-rata (", b(F.dec(kpi.churn_rate) + "%"), ")."
    );
  }

  function buildKpi(kpi) {
    document.querySelectorAll("[data-kpi]").forEach((el) => countTo(el, kpi[el.dataset.kpi], el.dataset.fmt, 1.8));
  }

  function buildSegCards(seg) {
    const grid = document.getElementById("seg-grid");
    const C = 2 * Math.PI * 34;
    grid.replaceChildren(...seg.map((s) => {
      const meta = SEG.find((x) => x.name === s.segmen);
      const card = document.createElement("button");
      card.className = "seg"; card.dataset.c = meta.c; card.type = "button";
      card.setAttribute("aria-pressed", "false");
      card.innerHTML = `
        <div class="seg-top">
          <div><div class="seg-name"></div><div class="seg-share"></div></div>
          <div class="ring"><svg viewBox="0 0 84 84" aria-hidden="true"><circle class="bg" cx="42" cy="42" r="34"/><circle class="fg" cx="42" cy="42" r="34"/></svg>
            <div class="ring-txt"><div><b class="rv">0</b><b>%</b><small>churn</small></div></div></div>
        </div>
        <p class="seg-desc"></p>
        <div class="seg-stats">
          <div><span>Tenure</span><b class="st-t">0</b></div>
          <div><span>Tagihan</span><b class="st-m">0</b></div>
          <div><span>Total (med)</span><b class="st-tc">0</b></div>
        </div>`;
      card.querySelector(".seg-name").textContent = s.segmen;
      card.querySelector(".seg-share").textContent = `${F.int(s.n)} pelanggan · ${F.dec(s.persen)}%`;
      card.querySelector(".seg-desc").textContent = meta.desc;
      const fg = card.querySelector(".fg");
      fg.style.strokeDasharray = C; fg.style.strokeDashoffset = C;
      card.addEventListener("click", () => setFocus(meta.c));
      springy(card, true);
      onEnter(card, (instant) => {
        const off = C * (1 - s.churn_rate / 100);
        if (instant || !hasGsap) fg.style.strokeDashoffset = off;
        else gsap.to(fg, { strokeDashoffset: off, duration: 1.4, ease: "power3.out" });
        countTo(card.querySelector(".rv"), s.churn_rate, "dec", 1.4);
        const st = card.querySelector(".st-t"), sm = card.querySelector(".st-m"), stc = card.querySelector(".st-tc");
        countTo(st, s.tenure, "dec"); countTo(sm, s.tagihan, "dec"); countTo(stc, s.total_median, "int");
        setTimeout(() => {
          st.textContent = F.dec(s.tenure) + " bln";
          sm.textContent = "$" + F.dec(s.tagihan);
          stc.textContent = "$" + F.int(s.total_median);
        }, instant || RM ? 0 : 1500);
      });
      return card;
    }));
    if (hasGsap && !RM) {
      gsap.set(grid.children, { y: 50, opacity: 0 });
      onEnter(grid, () => gsap.to(grid.children, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", stagger: 0.12, clearProps: "opacity,transform" }));
    }
  }

  function buildLegend() {
    const lg = document.getElementById("legend");
    lg.replaceChildren(...SEG.map((s) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.dataset.c = s.c; b.setAttribute("aria-pressed", "false");
      const d = document.createElement("span"); d.className = "dot";
      b.append(d, s.name);
      b.addEventListener("click", () => setFocus(s.c));
      springy(b, false);
      return b;
    }));
  }

  /* ---------------- Chart 1: churn per segmen ---------------- */
  function drawChurn(animate) {
    const el = document.getElementById("c-churn");
    const { segmen: data, kpi } = state.data;
    const W = el.clientWidth, H = 270, m = { t: 30, r: 10, b: 36, l: 38 };
    const x = d3.scaleBand().domain(data.map((d) => d.segmen)).range([m.l, W - m.r]).padding(0.32);
    const y = d3.scaleLinear().domain([0, 60]).range([H - m.b, m.t]);
    const svg = d3.create("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img")
      .attr("aria-label", "Churn rate per segmen: " + data.map((d) => `${d.segmen} ${F.dec(d.churn_rate)}%`).join(", "));
    svg.append("g").attr("class", "grid").selectAll("line").data(y.ticks(4)).join("line")
      .attr("x1", m.l).attr("x2", W - m.r).attr("y1", y).attr("y2", y);
    svg.append("g").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4).tickFormat((v) => v + "%").tickSize(0).tickPadding(8)).call((g) => g.select(".domain").remove());
    const g = svg.append("g").selectAll("g").data(data).join("g").attr("class", "mark").attr("data-c", (d) => cOf(d.segmen));
    const rect = g.append("rect").attr("x", (d) => x(d.segmen)).attr("width", x.bandwidth()).attr("rx", 10)
      .attr("y", (d) => (animate ? y(0) : y(d.churn_rate))).attr("height", (d) => (animate ? 0 : y(0) - y(d.churn_rate)))
      .style("fill", (d) => COL[cOf(d.segmen)]);
    const lab = g.append("text").attr("class", "val").attr("text-anchor", "middle")
      .attr("x", (d) => x(d.segmen) + x.bandwidth() / 2).attr("y", (d) => y(d.churn_rate) - 8)
      .style("opacity", animate ? 0 : 1).text((d) => F.dec(d.churn_rate) + "%");
    g.append("text").attr("text-anchor", "middle").attr("x", (d) => x(d.segmen) + x.bandwidth() / 2).attr("y", H - m.b + 20)
      .text((d) => (W < 440 ? d.segmen.split(" ")[0] : d.segmen));
    svg.append("line").attr("class", "ref").attr("x1", m.l).attr("x2", W - m.r).attr("y1", y(kpi.churn_rate)).attr("y2", y(kpi.churn_rate));
    svg.append("text").attr("x", m.l + 4).attr("y", y(kpi.churn_rate) - 6).attr("text-anchor", "start").text("rata-rata " + F.dec(kpi.churn_rate) + "%");
    g.on("pointermove", (ev, d) => showTip(ev, tipNodes(cOf(d.segmen), d.segmen, [`Churn rate ${F.dec(d.churn_rate)}%`, `${F.int(d.n)} pelanggan`])))
      .on("pointerleave", hideTip).on("click", (ev, d) => setFocus(cOf(d.segmen))).style("cursor", "pointer");
    el.replaceChildren(svg.node());
    if (animate && hasGsap) {
      rect.each(function (d, i) {
        gsap.to(this, { attr: { y: y(d.churn_rate), height: y(0) - y(d.churn_rate) }, duration: 1.1, ease: "elastic.out(1, 0.75)", delay: i * 0.12 });
      });
      gsap.to(lab.nodes(), { opacity: 1, duration: 0.5, delay: 0.6, stagger: 0.12 });
    }
  }

  /* ---------------- Chart 2: porsi pelanggan vs churn ---------------- */
  function drawPorsi(animate) {
    const el = document.getElementById("c-porsi");
    const data = state.data.segmen;
    const W = el.clientWidth, rowH = 82, m = { t: 10, r: 110, l: 4 };
    const H = m.t + data.length * rowH;
    const x = d3.scaleLinear().domain([0, 70]).range([m.l, W - m.r]);
    const svg = d3.create("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img")
      .attr("aria-label", "Porsi pelanggan dan porsi churn: " + data.map((d) => `${d.segmen} ${F.dec(d.persen)}% pelanggan, ${F.dec(d.porsi_churn)}% churn`).join("; "));
    const g = svg.selectAll("g").data(data).join("g").attr("class", "mark").attr("data-c", (d) => cOf(d.segmen))
      .attr("transform", (d, i) => `translate(0,${m.t + i * rowH})`);
    g.append("text").attr("x", m.l).attr("y", 13).style("fill", "var(--ink)").style("font-weight", 600).text((d) => d.segmen);
    const rows = [["persen", "pelanggan", 0.35, 22], ["porsi_churn", "churn", 1, 44]];
    const bars = [];
    rows.forEach(([f, lab, op, yy]) => {
      const r = g.append("rect").attr("x", m.l).attr("y", yy).attr("height", 16).attr("rx", 8)
        .attr("width", (d) => (animate ? 0 : x(d[f]) - m.l)).style("fill", (d) => COL[cOf(d.segmen)]).style("opacity", op);
      bars.push([r, f]);
      g.append("text").attr("class", "val").attr("x", (d) => x(d[f]) + 8).attr("y", yy + 13)
        .text((d) => F.dec(d[f]) + "% " + lab);
    });
    g.on("pointermove", (ev, d) => showTip(ev, tipNodes(cOf(d.segmen), d.segmen, [`${F.dec(d.persen)}% dari semua pelanggan`, `${F.dec(d.porsi_churn)}% dari semua yang churn`])))
      .on("pointerleave", hideTip);
    el.replaceChildren(svg.node());
    if (animate && hasGsap) bars.forEach(([r, f], k) => r.each(function (d, i) {
      gsap.to(this, { attr: { width: x(d[f]) - m.l }, duration: 1.1, ease: "power3.out", delay: i * 0.12 + k * 0.15 });
    }));
  }

  /* ---------------- Chart 3: scatter ---------------- */
  let sc = null;
  function drawScatter(animate) {
    const el = document.getElementById("c-scatter");
    const s = state.data.scatter;
    const pts = s.t.map((t, i) => ({ t, m: s.m[i], c: s.c[i], ch: s.ch[i] }));
    const W = el.clientWidth, H = 380, m = { t: 12, r: 12, b: 42, l: 50 };
    const x = d3.scaleLinear().domain([0, 72]).range([m.l, W - m.r]);
    const y = d3.scaleLinear().domain([15, 122]).range([H - m.b, m.t]);
    const svg = d3.create("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img")
      .attr("aria-label", "Sebaran pelanggan menurut tenure dan tagihan bulanan per segmen");
    const clipId = "clip-sc";
    const clip = svg.append("clipPath").attr("id", clipId).append("rect").attr("x", 0).attr("y", 0).attr("height", H).attr("width", animate ? 0 : W);
    svg.append("g").attr("class", "grid").selectAll("line").data(y.ticks(5)).join("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", y).attr("y2", y);
    svg.append("g").attr("transform", `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(W < 460 ? 4 : 8).tickSize(0).tickPadding(8));
    svg.append("g").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickFormat((v) => "$" + v).tickSize(0).tickPadding(8)).call((g) => g.select(".domain").remove());
    svg.append("text").attr("x", (m.l + W - m.r) / 2).attr("y", H - 4).attr("text-anchor", "middle").text("tenure (bulan)");
    const dots = svg.append("g").attr("clip-path", `url(#${clipId})`).selectAll("circle").data(pts).join("circle")
      .attr("cx", (d) => x(d.t)).attr("cy", (d) => y(d.m)).attr("r", 2.6).style("fill", (d) => COL[d.c]);
    const hl = svg.append("circle").attr("r", 7).style("fill", "none").style("stroke", "var(--ink)").style("stroke-width", 2).attr("visibility", "hidden");
    el.replaceChildren(svg.node());
    const dl = d3.Delaunay.from(pts, (d) => x(d.t), (d) => y(d.m));
    sc = { dots, pts, dl, x, y, hl };
    drawScatterPoints();
    const node = svg.node();
    node.addEventListener("pointermove", (ev) => {
      const [px, py] = d3.pointer(ev, node);
      const k = W / node.getBoundingClientRect().width;
      const i = dl.find(px * k, py * k);
      const d = pts[i];
      if (!d || !visible(d)) { hideTip(); hl.attr("visibility", "hidden"); return; }
      hl.attr("cx", x(d.t)).attr("cy", y(d.m)).attr("visibility", "visible");
      showTip(ev, tipNodes(d.c, SEG[d.c - 1].name, [`Tenure ${d.t} bulan`, `Tagihan USD ${F.dec(d.m)}/bulan`, d.ch ? "Status: churn" : "Status: bertahan"]));
    });
    node.addEventListener("pointerleave", () => { hideTip(); hl.attr("visibility", "hidden"); });
    if (animate && hasGsap) gsap.to(clip.node(), { attr: { width: W }, duration: 1.6, ease: "power2.inOut" });
  }
  const visible = (d) => (state.scatterMode === "all" || String(d.ch) === state.scatterMode) && (state.focus == null || d.c === state.focus);
  function drawScatterPoints() {
    if (!sc) return;
    sc.dots.style("opacity", (d) => (visible(d) ? 0.62 : 0.04));
  }
  document.querySelectorAll("#scatter-toggle .chip").forEach((b) => {
    springy(b, false);
    b.addEventListener("click", () => {
      state.scatterMode = b.dataset.v;
      document.querySelectorAll("#scatter-toggle .chip").forEach((x) => x.classList.toggle("on", x === b));
      drawScatterPoints();
    });
  });

  /* ---------------- Chart 4: churn per kontrak ---------------- */
  function drawKontrak(animate) {
    const el = document.getElementById("c-kontrak");
    const data = state.data.kontrak;
    const order = ["Month-to-month", "One year", "Two year"];
    const label = { "Month-to-month": "Bulanan", "One year": "1 tahun", "Two year": "2 tahun" };
    const W = el.clientWidth, H = 290, m = { t: 28, r: 10, b: 34, l: 38 };
    const x0 = d3.scaleBand().domain(order).range([m.l, W - m.r]).padding(0.22);
    const x1 = d3.scaleBand().domain([1, 2, 3]).range([0, x0.bandwidth()]).padding(0.14);
    const y = d3.scaleLinear().domain([0, 60]).range([H - m.b, m.t]);
    const svg = d3.create("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("aria-label", "Churn rate per jenis kontrak dan segmen");
    svg.append("g").attr("class", "grid").selectAll("line").data(y.ticks(4)).join("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", y).attr("y2", y);
    svg.append("g").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4).tickFormat((v) => v + "%").tickSize(0).tickPadding(8)).call((g) => g.select(".domain").remove());
    svg.append("g").selectAll("text").data(order).join("text").attr("x", (d) => x0(d) + x0.bandwidth() / 2).attr("y", H - m.b + 22)
      .attr("text-anchor", "middle").style("fill", "var(--ink)").style("font-weight", 600).text((d) => label[d]);
    const g = svg.append("g").selectAll("g").data(data).join("g").attr("class", "mark").attr("data-c", (d) => cOf(d.segmen))
      .attr("transform", (d) => `translate(${x0(d.Contract) + x1(cOf(d.segmen))},0)`);
    const r = g.append("rect").attr("width", x1.bandwidth()).attr("rx", 6).style("fill", (d) => COL[cOf(d.segmen)])
      .attr("y", (d) => (animate ? y(0) : y(d.churn_rate))).attr("height", (d) => (animate ? 0 : y(0) - y(d.churn_rate)));
    if (x1.bandwidth() >= 26) {
      g.append("text").attr("class", "val").attr("text-anchor", "middle").attr("x", x1.bandwidth() / 2)
        .attr("y", (d) => y(d.churn_rate) - 6).text((d) => Math.round(d.churn_rate) + "%");
    }
    g.on("pointermove", (ev, d) => showTip(ev, tipNodes(cOf(d.segmen), d.segmen, [`Kontrak ${label[d.Contract].toLowerCase()}`, `Churn rate ${F.dec(d.churn_rate)}%`, `${F.int(d.n)} pelanggan`])))
      .on("pointerleave", hideTip);
    el.replaceChildren(svg.node());
    if (animate && hasGsap) r.each(function (d, i) {
      gsap.to(this, { attr: { y: y(d.churn_rate), height: y(0) - y(d.churn_rate) }, duration: 1, ease: "power3.out", delay: (i % 9) * 0.06 });
    });
  }

  /* ---------------- Heatmap profil ---------------- */
  function buildHeat() {
    const t = document.getElementById("heat");
    const segs = SEG.map((s) => s.name);
    const thead = document.createElement("thead"), hr = document.createElement("tr");
    const th0 = document.createElement("th"); th0.textContent = "Karakteristik"; hr.append(th0);
    SEG.forEach((s) => {
      const th = document.createElement("th"), d = document.createElement("span");
      d.className = "dot"; d.style.background = COL[s.c]; th.append(d, W() < 640 ? s.name.split(" ")[0] : s.name); hr.append(th);
    });
    thead.append(hr);
    const tb = document.createElement("tbody");
    const cells = [];
    state.data.profil.forEach((r) => {
      const tr = document.createElement("tr");
      const td0 = document.createElement("td"); td0.className = "lbl"; td0.textContent = r.indikator; tr.append(td0);
      segs.forEach((sg, i) => {
        const v = r[sg], td = document.createElement("td"), c = document.createElement("div");
        c.className = "cell mark"; c.dataset.c = i + 1;
        c.style.background = d3.interpolateRgb("#f6f4ee", COL[i + 1])(Math.min(1, v / 100) * 0.95);
        c.style.color = v >= 55 ? "#fff" : "var(--ink)";
        c.textContent = v + "%";
        c.addEventListener("pointermove", (ev) => showTip(ev, tipNodes(i + 1, sg, [`${r.indikator}: ${v}%`])));
        c.addEventListener("pointerleave", hideTip);
        td.append(c); tr.append(td); cells.push(c);
      });
      tb.append(tr);
    });
    t.replaceChildren(thead, tb);
    if (hasGsap && !RM) {
      gsap.set(cells, { scale: 0.6, opacity: 0 });
      onEnter(t, () => gsap.to(cells, { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.7)", stagger: { amount: 0.9 }, clearProps: "opacity,transform" }));
    }
  }
  const W = () => window.innerWidth;

  /* ---------------- Simulator (Shiny server) ---------------- */
  const sim = { Contract: "Semua", InternetService: "Semua", PaymentMethod: "Semua", TechSupport: "Semua" };
  function sendSim() {
    if (window.Shiny && Shiny.setInputValue) Shiny.setInputValue("sim", Object.assign({}, sim), { priority: "event" });
  }
  document.querySelectorAll("#sim-controls .ctl").forEach((ctl) => {
    const key = ctl.dataset.key;
    ctl.querySelectorAll(".chip").forEach((b) => {
      springy(b, false);
      b.setAttribute("aria-pressed", b.classList.contains("on") ? "true" : "false");
      b.addEventListener("click", () => {
        sim[key] = b.dataset.v;
        ctl.querySelectorAll(".chip").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        sendSim();
      });
    });
  });
  document.getElementById("sim-reset").addEventListener("click", () => {
    Object.keys(sim).forEach((k) => { sim[k] = "Semua"; });
    document.querySelectorAll("#sim-controls .ctl").forEach((ctl) =>
      ctl.querySelectorAll(".chip").forEach((x) => { const on = x.dataset.v === "Semua"; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on ? "true" : "false"); }));
    sendSim();
  });

  const GC = 2 * Math.PI * 50;
  const gfg = document.getElementById("g-fg");
  gfg.style.strokeDasharray = GC; gfg.style.strokeDashoffset = GC;
  function renderSim(r) {
    const rate = isNum(r.churn_rate) ? r.churn_rate : null;
    const off = GC * (1 - (rate || 0) / 100);
    const color = rate == null ? "rgba(255,255,255,.2)" : rate >= 40 ? COL[3] : rate >= 20 ? "#ffc857" : COL[1];
    if (hasGsap && !RM) gsap.to(gfg, { strokeDashoffset: off, stroke: color, duration: 0.9, ease: "power3.out" });
    else { gfg.style.strokeDashoffset = off; gfg.style.stroke = color; }
    countTo(document.getElementById("sim-rate"), rate, "dec", 0.8);
    countTo(document.getElementById("sim-n"), r.n, "int", 0.8);
    const box = document.getElementById("sim-bars");
    if (!box.children.length) {
      box.replaceChildren(...SEG.map((s) => {
        const row = document.createElement("div"); row.className = "sb-row"; row.dataset.c = s.c;
        row.innerHTML = '<div class="sb-top"><span></span><b>–</b></div><div class="sb-track"><div class="sb-fill"></div></div>';
        row.querySelector("span").textContent = s.name;
        return row;
      }));
    }
    r.per_seg.forEach((p) => {
      const row = box.querySelector(`[data-c="${cOf(p.segmen)}"]`);
      const ok = isNum(p.churn_rate);
      row.querySelector("b").textContent = ok ? `${F.dec(p.churn_rate)}% · n=${F.int(p.n)}` : "tidak ada data";
      const w = (ok ? p.churn_rate : 0) + "%";
      const fill = row.querySelector(".sb-fill");
      if (hasGsap && !RM) gsap.to(fill, { width: w, duration: 0.8, ease: "power3.out" }); else fill.style.width = w;
    });
  }

  /* ---------------- Shiny handlers ---------------- */
  function init(d) {
    state.data = d;
    buildTakeaway(d.segmen, d.kpi);
    buildKpi(d.kpi);
    buildSegCards(d.segmen);
    buildLegend();
    [["churn", drawChurn], ["porsi", drawPorsi], ["scatter", drawScatter], ["kontrak", drawKontrak]].forEach(([id, fn]) => {
      const el = document.getElementById("c-" + id);
      onEnter(el, (instant) => { state.drawn[id] = true; fn(!instant && !RM); applyFocus(); });
    });
    buildHeat();
    applyFocus();
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }

  let rz;
  window.addEventListener("resize", () => {
    clearTimeout(rz);
    rz = setTimeout(() => {
      if (!state.data) return;
      if (state.drawn.churn) drawChurn(false);
      if (state.drawn.porsi) drawPorsi(false);
      if (state.drawn.scatter) drawScatter(false);
      if (state.drawn.kontrak) drawKontrak(false);
      applyFocus();
    }, 180);
  });

  if (window.Shiny) {
    Shiny.addCustomMessageHandler("init", init);
    Shiny.addCustomMessageHandler("sim", renderSim);
    $(document).on("shiny:connected", () => setTimeout(sendSim, 50));
  }
})();
