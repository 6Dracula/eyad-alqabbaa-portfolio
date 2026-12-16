/* ============================================================
   Eyad Alqabbaa — portfolio scripts (dependency-free)
   1. Mobile nav toggle
   2. Scroll-reveal (IntersectionObserver)
   3. Footer year
   4. Project filter tabs
   5. Expandable showcases
   6. DeepGuard modal (tabs, Escape, backdrop, focus)
   7. Saudi BI interactive dashboard (region filter + SVG charts)
   ============================================================ */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. mobile nav ---------- */
  var navToggle = document.querySelector('.nav-toggle');
  var navMenu = document.getElementById('nav-menu');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      var open = navMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    navMenu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A' && navMenu.classList.contains('open')) {
        navMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navMenu.classList.contains('open')) {
        navMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.focus();
      }
    });
  }

  /* ---------- 2. scroll reveal ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) { el.classList.add('visible'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
      revealEls.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---------- 3. footer year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- 4. project filter tabs ---------- */
  var tabs = document.querySelectorAll('.filter-tab');
  var projects = document.querySelectorAll('#projects-grid > .project');

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      tabs.forEach(function (t) {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      var filter = tab.getAttribute('data-filter');
      projects.forEach(function (p) {
        var cat = p.getAttribute('data-category');
        var show = filter === 'all' || cat === filter;
        p.hidden = !show;
        if (show) p.classList.add('visible'); // don't wait for observer on re-filter
      });
    });
  });

  /* ---------- 5. expandable showcases ---------- */
  document.querySelectorAll('.show-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var panel = document.getElementById(btn.getAttribute('data-target'));
      if (!panel) return;
      var open = panel.hidden;
      panel.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.textContent = open ? 'Hide showcase' : 'View full showcase';
      if (open) {
        panel.querySelectorAll('.reveal').forEach(function (el) {
          el.classList.add('visible');
        });
      }
    });
  });

  /* ---------- 6. DeepGuard modal ---------- */
  var modal = document.getElementById('deepguard-modal');
  var lastFocused = null;

  function openModal() {
    if (!modal) return;
    lastFocused = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    var closeBtn = modal.querySelector('.modal-close');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  document.querySelectorAll('[data-modal-open]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = document.getElementById(btn.getAttribute('data-modal-open'));
      if (target) openModal(target);
    });
  });

  if (modal) {
    modal.querySelectorAll('[data-modal-close]').forEach(function (el) {
      el.addEventListener('click', closeModal);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.hidden) closeModal();
    });
    // simple focus trap
    modal.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var focusables = modal.querySelectorAll('button, [href], img');
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });

    // modal example tabs (real / ai)
    var dgTabs = modal.querySelectorAll('.dg-tab');
    var dgPanels = modal.querySelectorAll('.dg-shot');
    dgTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var key = tab.getAttribute('data-dg');
        dgTabs.forEach(function (t) {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
        dgPanels.forEach(function (p) {
          p.hidden = p.getAttribute('data-dg-panel') !== key;
        });
      });
    });
  }

  /* ---------- 7. Saudi BI interactive dashboard ---------- */
  var data = window.SAUDI_BI_DATA;
  var kpiRow = document.getElementById('dash-kpis');
  var chipRow = document.querySelector('.chip-row');
  var lineHolder = document.getElementById('chart-line');
  var donutHolder = document.getElementById('chart-donut');
  var barHolder = document.getElementById('chart-bar');

  if (data && kpiRow && chipRow && lineHolder && donutHolder && barHolder) {
    var quarters = data.quarters;
    var regions = data.regions;
    var colors = data.regionColors;
    var series = data.revenueByRegionQuarter; // region -> number[20]
    var nQ = quarters.length;

    // selected = Set of region names; empty set = all regions
    var selected = new Set();

    function activeRegions() {
      return selected.size ? regions.filter(function (r) { return selected.has(r); }) : regions;
    }

    function sum(arr) {
      return arr.reduce(function (a, b) { return a + b; }, 0);
    }

    function regionTotal(r) { return sum(series[r]); }

    function fmt1(x) { return (Math.round(x * 10) / 10).toFixed(1); }

    /* ----- KPI cards ----- */
    function renderKpis() {
      var regs = activeRegions();
      var totalAll = sum(regions.map(regionTotal));
      var totalSel = sum(regs.map(regionTotal));

      // YoY Q4: compare last quarter vs same quarter one year earlier
      var lastQ = nQ - 1;
      var prevQ = lastQ - 4;
      var yoy = 0;
      if (prevQ >= 0) {
        var cur = sum(regs.map(function (r) { return series[r][lastQ]; }));
        var prev = sum(regs.map(function (r) { return series[r][prevQ]; }));
        yoy = prev ? ((cur - prev) / prev) * 100 : 0;
      }

      // CAGR across quarters (per-year growth of the selected aggregate)
      var first = sum(regs.map(function (r) { return series[r][0]; }));
      var last = sum(regs.map(function (r) { return series[r][lastQ]; }));
      var years = lastQ / 4; // 4 quarters per year
      var cagr = (first > 0 && years > 0) ? (Math.pow(last / first, 1 / years) - 1) * 100 : 0;

      // top sector overall
      var sectors = Object.keys(data.sectorTotals);
      var topSector = sectors.reduce(function (a, b) {
        return data.sectorTotals[b] > data.sectorTotals[a] ? b : a;
      }, sectors[0]);

      var share = totalAll ? (totalSel / totalAll) * 100 : 0;

      var cards = [
        { v: fmt1(totalSel / 1000) + ' bn', l: 'Revenue, SAR (20 quarters)' },
        { v: (yoy >= 0 ? '+' : '') + fmt1(yoy) + '%', l: 'YoY change, latest Q' },
        { v: fmt1(cagr) + '%', l: 'CAGR across window' },
        { v: fmt1(share) + '%', l: 'Share of national revenue' },
        { v: regs.length + ' / ' + regions.length, l: 'Regions in view' }
      ];
      if (regs.length === regions.length) {
        cards[4] = { v: topSector, l: 'Top sector' };
      }

      kpiRow.innerHTML = cards.map(function (c) {
        return '<div class="kpi"><span class="kpi-value">' + c.v + '</span>' +
               '<span class="kpi-label">' + c.l + '</span></div>';
      }).join('');
    }

    /* ----- region chips ----- */
    function renderChips() {
      var allBtn = chipRow.querySelector('.chip-all');
      regions.forEach(function (r) {
        var btn = document.createElement('button');
        btn.className = 'chip';
        btn.type = 'button';
        btn.setAttribute('data-region', r);
        btn.setAttribute('aria-pressed', 'false');
        btn.innerHTML = '<span class="chip-dot" style="background:' + colors[r] + '"></span>' + r;
        chipRow.appendChild(btn);
      });

      chipRow.addEventListener('click', function (e) {
        var btn = e.target.closest('.chip');
        if (!btn) return;
        var region = btn.getAttribute('data-region');
        if (region === 'all') {
          selected.clear();
        } else {
          if (selected.has(region)) selected.delete(region);
          else selected.add(region);
        }
        syncChips();
        renderAll();
      });
    }

    function syncChips() {
      chipRow.querySelectorAll('.chip').forEach(function (btn) {
        var region = btn.getAttribute('data-region');
        var on;
        if (region === 'all') on = selected.size === 0;
        else on = selected.has(region);
        btn.classList.toggle('active', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }

    /* ----- line chart: revenue by quarter per region ----- */
    function renderLine() {
      var regs = activeRegions();
      var W = 720, H = 300;
      var padL = 46, padR = 12, padT = 14, padB = 34;
      var plotW = W - padL - padR;
      var plotH = H - padT - padB;

      var maxV = 0;
      regs.forEach(function (r) {
        series[r].forEach(function (v) { if (v > maxV) maxV = v; });
      });
      maxV = maxV * 1.08 || 1;

      var x = function (i) { return padL + (i / (nQ - 1)) * plotW; };
      var y = function (v) { return padT + plotH - (v / maxV) * plotH; };

      var parts = [];
      // gridlines + y labels (4 steps)
      for (var g = 0; g <= 4; g++) {
        var gv = (maxV / 4) * g;
        var gy = y(gv);
        parts.push('<line class="chart-grid-line" x1="' + padL + '" y1="' + gy + '" x2="' + (W - padR) + '" y2="' + gy + '"/>');
        parts.push('<text class="chart-axis-text" x="' + (padL - 6) + '" y="' + (gy + 3) + '" text-anchor="end">' + Math.round(gv) + '</text>');
      }
      // x labels: every 4th quarter
      for (var i = 0; i < nQ; i += 4) {
        parts.push('<text class="chart-axis-text" x="' + x(i) + '" y="' + (H - 10) + '" text-anchor="middle">' + quarters[i] + '</text>');
      }
      // one polyline per region
      regs.forEach(function (r) {
        var pts = series[r].map(function (v, idx) {
          return x(idx).toFixed(1) + ',' + y(v).toFixed(1);
        }).join(' ');
        parts.push('<polyline class="chart-region-line" stroke="' + colors[r] + '" points="' + pts + '"><title>' + r + '</title></polyline>');
      });

      var legend = '<ul class="chart-legend">' + regs.map(function (r) {
        return '<li><span class="chip-dot" style="background:' + colors[r] + '"></span>' + r + '</li>';
      }).join('') + '</ul>';

      lineHolder.innerHTML =
        '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Revenue by quarter, one line per selected region">' +
        parts.join('') + '</svg>' + legend;
    }

    /* ----- donut chart: regional share ----- */
    function renderDonut() {
      var regs = activeRegions();
      var totals = regs.map(function (r) { return { r: r, v: regionTotal(r) }; });
      var total = sum(totals.map(function (t) { return t.v; }));
      var W = 240, H = 240, cx = 120, cy = 120, R = 88, r2 = 56;
      var start = -Math.PI / 2;
      var parts = [];

      totals.forEach(function (t) {
        var frac = total ? t.v / total : 0;
        var end = start + frac * Math.PI * 2;
        // donut segment via two arcs
        var large = frac > 0.5 ? 1 : 0;
        var x1 = cx + R * Math.cos(start), y1 = cy + R * Math.sin(start);
        var x2 = cx + R * Math.cos(end), y2 = cy + R * Math.sin(end);
        var x3 = cx + r2 * Math.cos(end), y3 = cy + r2 * Math.sin(end);
        var x4 = cx + r2 * Math.cos(start), y4 = cy + r2 * Math.sin(start);
        if (frac >= 0.9999) {
          // full circle
          parts.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + ((R + r2) / 2) + '" fill="none" stroke="' + colors[t.r] + '" stroke-width="' + (R - r2) + '"/>');
        } else {
          parts.push('<path d="M ' + x1 + ' ' + y1 +
            ' A ' + R + ' ' + R + ' 0 ' + large + ' 1 ' + x2 + ' ' + y2 +
            ' L ' + x3 + ' ' + y3 +
            ' A ' + r2 + ' ' + r2 + ' 0 ' + large + ' 0 ' + x4 + ' ' + y4 + ' Z" fill="' + colors[t.r] + '"><title>' +
            t.r + ' — ' + fmt1(frac * 100) + '%</title></path>');
        }
        start = end;
      });

      parts.push('<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" fill="var(--text)" font-size="18" font-weight="700" font-family="var(--font-mono)">' + fmt1(total / 1000) + '</text>');
      parts.push('<text x="' + cx + '" y="' + (cy + 16) + '" text-anchor="middle" fill="var(--text-muted)" font-size="10" font-family="var(--font-mono)">bn SAR</text>');

      donutHolder.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Regional share of revenue">' + parts.join('') + '</svg>';
    }

    /* ----- bar chart: sector totals (static, all regions) ----- */
    function renderBar() {
      var entries = Object.keys(data.sectorTotals).map(function (s) {
        return { s: s, v: data.sectorTotals[s] };
      }).sort(function (a, b) { return b.v - a.v; });

      var W = 360, rowH = 44, padL = 8, padT = 8;
      var H = padT + entries.length * rowH;
      var barMaxW = W - padL - 70;
      var maxV = Math.max.apply(null, entries.map(function (e) { return e.v; }));
      var parts = [];

      entries.forEach(function (e, i) {
        var yy = padT + i * rowH;
        var w = (e.v / maxV) * barMaxW;
        parts.push('<text class="chart-axis-text" x="' + padL + '" y="' + (yy + 12) + '">' + e.s + '</text>');
        parts.push('<rect x="' + padL + '" y="' + (yy + 18) + '" width="' + w.toFixed(1) + '" height="14" rx="3" fill="#e8b04b" opacity="0.85"><title>' + e.s + ' — ' + e.v + ' M SAR</title></rect>');
        parts.push('<text class="chart-axis-text" x="' + (padL + w + 6).toFixed(1) + '" y="' + (yy + 29) + '">' + fmt1(e.v / 1000) + 'bn</text>');
      });

      barHolder.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Sector totals in millions SAR">' + parts.join('') + '</svg>';
    }

    function renderAll() {
      renderKpis();
      renderLine();
      renderDonut();
    }

    renderChips();
    renderBar();
    renderAll();
  }
})();