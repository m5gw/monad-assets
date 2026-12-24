/* فضاء موناد — خريطة المجرات
   القاعدة (مجد، 2026-12-16): المجرة تصنيف/هاشتاغ.
   أي تصنيف يظهر على مقال منشور على الموقع يأخذ أول مجرة وهمية
   ويصير اسمها التصنيف نفسه حرفياً، حتى لو لم يبدأ بـ«مجرة»
   (مثال: «مساحة هابدة»)، وبنفس بنية وجوهر مجرة مجد.
   التصنيفات القديمة في الأرشيف وحدها لا مجرات لها؛ المصدر الوحيد
   هنا هو مقالات الموقع المنشورة (feed)، فلا يظهر تصنيف إلا إذا
   استُخدم فعلاً على مقال منشور.
   ولو امتلأت المجرات الوهمية كلها بتصنيفات، كل تصنيف جديد آخر
   تُبنى له مجرة خاصة به بنفس البنية، وكلما زاد عدد المجرات عن
   السبع الأساسيات صغُر حجمها تناسبياً (sqrt(7/العدد)) وأُعيد
   توزيعها على شبكة الخريطة حتى تستوعب الكل بلا تراكب. */
!function() {
  "use strict";
  var KNOWN = ["مجرة مجد", "مجرة موناد"];
  var slots = [
    {id:"majd",  name:"مجرة مجد",   label:"مجرة مجد",   dataG:0, depth:.92, x:72, y:44, pulse:0, companion:0},
    {id:"monad", name:"مجرة موناد", label:"مجرة موناد", dataG:1, depth:.34, x:24, y:36, pulse:1, companion:1},
    {id:"echo",  fake:"مجرة الصدى",  label:"مجرة فلان",  depth:.22, x:50, y:15, pulse:1, companion:1},
    {id:"dust",  fake:"مجرة الغبار", label:null,          depth:.55, x:84, y:17, pulse:0, companion:0},
    {id:"orbit", fake:"مجرة المدار", label:null,          depth:.28, x:15, y:64, pulse:1, companion:0},
    {id:"tide",  fake:"مجرة المدّ",  label:null,          depth:.62, x:60, y:76, pulse:0, companion:0},
    {id:"veil",  fake:"مجرة الحجاب", label:null,          depth:.16, x:40, y:88, pulse:1, companion:1}
  ];
  var counts = {"مجرة فلان": 1};
  var entriesByLabel = {};
  var stack = [];
  var mapEl = null;

  function slotName(s) { return s.label || s.fake; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function articleCount(s) {
    if (!s.label) return 0;
    if (counts[s.label] != null) return counts[s.label];
    var div = document.querySelectorAll("#gdata > div")[s.dataG];
    return div ? div.querySelectorAll("a").length : 0;
  }

  /* تفصيل أي تصنيف جديد بنفس بنية مجرة مجد: glabel + قسم في #gdata
     باسمه، فيفتحه معالج الموقع نفسه ويجلب نصوصه من feed التصنيف. */
  function ensureDetail(map, s) {
    if (!s.label) return;
    var gdata = document.getElementById("gdata");
    if (!gdata) {
      gdata = document.createElement("div");
      gdata.id = "gdata";
      gdata.style.display = "none";
      map.parentNode.appendChild(gdata);
    }
    var div = s.dataG != null ? gdata.children[s.dataG] : null;
    if (!div) {
      div = document.createElement("div");
      gdata.appendChild(div);
      s.dataG = gdata.children.length - 1;
    }
    div.setAttribute("data-name", s.label);
    div.innerHTML = "";
    (entriesByLabel[s.label] || []).forEach(function(e) {
      var a = document.createElement("a");
      a.href = e.href;
      a.textContent = e.title;
      div.appendChild(a);
    });
    var lab = map.querySelector('.glabel[data-g="' + s.dataG + '"]');
    if (!lab) {
      lab = document.createElement("button");
      lab.type = "button";
      lab.className = "glabel";
      lab.setAttribute("data-g", String(s.dataG));
      lab.style.display = "none";
      map.appendChild(lab);
    }
    lab.textContent = s.label;
    s.detailLabel = s.label;
  }

  function enter(map, s) {
    ensureDetail(map, s);
    var lab = map.querySelector('.glabel[data-g="' + s.dataG + '"]');
    if (lab) lab.click();
    var inner = document.getElementById("ginner");
    if (lab && inner && !inner.classList.contains("on")) {
      lab.dispatchEvent(new MouseEvent("click", {bubbles:true, cancelable:true, view:window}));
    }
    layout(map);
  }

  function layout(map) {
    var inner = document.getElementById("ginner");
    var detailOn = !(!inner || !inner.classList.contains("on"));
    map.classList.toggle("gx-detail", detailOn);
    var centerId = stack.length ? stack[stack.length - 1] : null;
    var active = slots.filter(function(s) { return s.active !== false; });
    var total = active.length;
    /* تصغير تناسبي: السبع الأساسيات بحجمها الحالي، وكل زيادة فوقها
       تصغّر الكل بنسبة sqrt(7/العدد) حتى تستوعب الخريطة الجميع. */
    var scale = total <= 7 ? 1 : Math.sqrt(7 / total);
    var mapW = map.clientWidth || 360, mapH = map.clientHeight || 560;
    var cols = Math.max(2, Math.ceil(Math.sqrt(total * mapW / mapH)));
    var rows = Math.ceil(total / cols);
    var cellW = mapW / cols, cellH = mapH / rows;
    map.dataset.gxCount = String(total);
    map.dataset.gxScale = scale.toFixed(3);
    function gridPos(i) {
      var col = i % cols, row = Math.floor(i / cols);
      var inRow = Math.min(cols, total - row * cols);
      var x = (col + .5 + (cols - inRow) / 2) / cols * 100;
      var y = (row + .5) / rows * 100;
      /* إزاحة خفيفة حتمية داخل الخلية حتى لا تبدو الشبكة جامدة،
         محصورة بجزء صغير من الخلية فلا يحدث تراكب. */
      x += ((i * 37) % 5 - 2) * Math.min(1.1, 18 / cols);
      y += ((i * 53) % 5 - 2) * Math.min(1.1, 18 / rows);
      return {x: clamp(x, 7, 93), y: clamp(y, 7, 93)};
    }
    var others = active.filter(function(s) { return s.id !== centerId; });
    var seed = 0;
    if (centerId) for (var c = 0; c < centerId.length; c++) seed += centerId.charCodeAt(c);

    slots.forEach(function(s, slotIndex) {
      var el = map.querySelector('.gx-gal[data-id="' + s.id + '"]');
      if (!el) return;
      if (s.active === false) { el.style.display = "none"; return; }
      el.style.display = "";
      var x, y, d, pulse = s.pulse, isCenter = false;
      if (centerId) {
        if (s.id === centerId) { x = 50; y = 44; d = 1; isCenter = true; pulse = 0; }
        else {
          var m = others.indexOf(s);
          var p = m / others.length * Math.PI * 2 + .7 * stack.length + .13 * seed;
          x = clamp(50 + 43 * Math.cos(p), 9, 91);
          y = clamp(46 + 41 * Math.sin(p), 9, 91);
          d = .13 + (37 * m + 13 * stack.length + seed) % 36 / 100;
          pulse = d < .38 ? 1 : 0;
        }
      } else if (total > 7) {
        var gp = gridPos(active.indexOf(s));
        x = gp.x; y = gp.y;
        d = s.id === "majd" ? .92 : .3 + ((slotIndex * 37) % 55) / 100;
      } else { x = s.x; y = s.y; d = s.depth; }

      var prevX = parseFloat(el.dataset.gxX), prevY = parseFloat(el.dataset.gxY);
      el.dataset.gxX = x; el.dataset.gxY = y;
      el.style.left = x + "%"; el.style.top = y + "%";
      el.style.opacity = (.45 + .55 * d).toFixed(2);
      el.style.zIndex = String(Math.round(10 * d) + (isCenter ? 5 : 0));
      el.setAttribute("aria-label", slotName(s));
      el.querySelector(".gx-name").textContent = slotName(s);

      var count = articleCount(s);
      var spin = count > 0 ? Math.max(9, 30 / Math.sqrt(count)) : 0;
      el.setAttribute("data-articles", String(count));
      var countEl = el.querySelector(".gx-count");
      if (countEl) countEl.textContent = count > 0
        ? (count === 1 ? "مقال واحد ★" : count === 2 ? "مقالان ★" : count + " مقالات ★")
        : "صفر مقالات · واقفة";
      el.classList.toggle("gx-still", spin === 0);
      if (spin) el.style.setProperty("--gx-spin", spin.toFixed(1) + "s");
      else el.style.removeProperty("--gx-spin");
      el.classList.toggle("gx-center", isCenter);
      el.classList.toggle("gx-pulse", !!pulse);
      el.classList.toggle("gx-far", d < .35);

      var effScale = isCenter ? Math.max(scale, .74) : scale;
      var size = Math.round((34 + 66 * d) * effScale);
      if (!centerId && total > 7) {
        size = Math.round(Math.min(size, cellW * .58, cellH * .4));
      }
      if (centerId && !isCenter && total > 8) {
        var orbitCap = 2 * Math.PI * Math.min(mapW * .43, mapH * .41) / (total - 1) * .82;
        size = Math.round(Math.min(size, orbitCap));
      }
      size = Math.max(12, size);
      var icon = el.querySelector(".gx-icon");
      icon.style.width = size + "px";
      icon.style.height = Math.round(.9 * size) + "px";
      el.style.padding = Math.max(3, 10 * effScale).toFixed(1) + "px";
      var nameEl = el.querySelector(".gx-name");
      var font = Math.max(8.8, (12 + 5 * d) * Math.pow(effScale, .72));
      nameEl.style.fontSize = font.toFixed(1) + "px";
      nameEl.style.opacity = (.55 + .45 * d).toFixed(2);
      var countFont = Math.max(8.2, (isCenter ? 13 : 11.5) * Math.pow(effScale, .72));
      if (countEl) countEl.style.fontSize = countFont.toFixed(1) + "px";
      if (!centerId && total > 7) {
        nameEl.style.maxWidth = Math.max(34, cellW - 4) + "px";
        nameEl.style.whiteSpace = "normal";
        nameEl.style.overflowWrap = "anywhere";
        nameEl.style.lineHeight = "1.25";
        if (countEl) {
          countEl.style.maxWidth = Math.max(34, cellW - 4) + "px";
          countEl.style.whiteSpace = "normal";
          countEl.style.lineHeight = "1.25";
        }
      } else {
        nameEl.style.maxWidth = ""; nameEl.style.whiteSpace = "";
        nameEl.style.overflowWrap = ""; nameEl.style.lineHeight = "";
        if (countEl) { countEl.style.maxWidth = ""; countEl.style.whiteSpace = ""; countEl.style.lineHeight = ""; }
      }

      var prevW = parseFloat(el.dataset.gxW), prevF = parseFloat(el.dataset.gxF), prevM = parseFloat(el.dataset.gxM);
      var prevC = parseFloat(el.dataset.gxC);
      var margin = isCenter ? 26 * Math.max(scale, .7) : 6 * scale;
      nameEl.style.marginTop = margin.toFixed(1) + "px";
      el.dataset.gxW = size; el.dataset.gxF = font; el.dataset.gxM = margin; el.dataset.gxC = countFont;
      if (!(isNaN(prevX) || isNaN(prevY) || (prevX === x && prevY === y && prevW === size))) {
        var dx = (prevX - x) / 100 * (map.clientWidth || 1);
        var dy = (prevY - y) / 100 * (map.clientHeight || 1);
        var wrap = el.querySelector(".gx-wrap");
        el.style.transition = "none"; wrap.style.transition = "none";
        nameEl.style.transition = "none"; if (countEl) countEl.style.transition = "none";
        el.style.transform = "translate(calc(-50% + " + dx.toFixed(1) + "px),calc(-50% + " + dy.toFixed(1) + "px))";
        if (prevW && prevW !== size) wrap.style.transform = "scale(" + (prevW / size).toFixed(3) + ")";
        nameEl.style.transform = "translateY(" + ((isNaN(prevM) ? margin : prevM) - margin) + "px) scale(" + ((prevF || font) / font).toFixed(3) + ")";
        if (countEl) countEl.style.transform = "scale(" + (((isNaN(prevC) ? countFont : prevC)) / countFont).toFixed(3) + ")";
        el.offsetWidth;
        el.style.transition = ""; wrap.style.transition = "";
        nameEl.style.transition = ""; if (countEl) countEl.style.transition = "";
        el.style.transform = "translate(-50%,-50%)";
        wrap.style.transform = ""; nameEl.style.transform = "";
        if (countEl) countEl.style.transform = "";
        map.classList.add("gx-moving");
        clearTimeout(map._gxMoveT);
        map._gxMoveT = setTimeout(function() { map.classList.remove("gx-moving"); }, 980);
      }
      var comp = el.querySelector(".gx-comp");
      if (comp) {
        comp.style.display = (s.companion || pulse) ? "block" : "none";
        var compSize = Math.max(3, 7 * effScale);
        comp.style.width = compSize.toFixed(1) + "px";
        comp.style.height = compSize.toFixed(1) + "px";
      }
      var enterEl = el.querySelector(".gx-enter");
      if (enterEl) {
        enterEl.textContent = s.label ? "ادخل المجرة 🌀" : "تعمّق أكثر 🌠";
        enterEl.style.fontSize = Math.max(11, 13 * Math.max(scale, .8)).toFixed(1) + "px";
        enterEl.style.padding = (9 * Math.max(scale, .8)).toFixed(1) + "px " + (22 * Math.max(scale, .8)).toFixed(1) + "px";
      }
    });

    var back = map.querySelector(".gx-back");
    if (back) back.classList.toggle("on", stack.length > 0);
  }

  function buildButton(map, field, s) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "gx-gal";
    btn.setAttribute("data-id", s.id);
    btn.setAttribute("aria-label", slotName(s));
    btn.innerHTML = '<span class="gx-wrap"><span class="gx-belt" aria-hidden="true"></span>' +
      '<span class="gx-icon"></span><span class="gx-comp"></span></span>' +
      '<span class="gx-name"></span><span class="gx-count"></span><span class="gx-enter"></span>';
    btn.querySelector(".gx-name").textContent = slotName(s);
    var belt = btn.querySelector(".gx-belt");
    for (var r = 0; r < 30; r++) {
      var ang = r / 30 * Math.PI * 2 + 37 * r % 10 * .045;
      var rad = 45 + 53 * r % 13;
      var dot = document.createElement("i");
      var sz = (2.2 + 29 * r % 10 * .36).toFixed(1);
      dot.style.left = (50 + Math.cos(ang) * rad * .86).toFixed(1) + "%";
      dot.style.top = (50 + Math.sin(ang) * rad * .78).toFixed(1) + "%";
      dot.style.width = sz + "px"; dot.style.height = sz + "px";
      dot.style.opacity = (.3 + 41 * r % 10 * .065).toFixed(2);
      belt.appendChild(dot);
    }
    btn.addEventListener("pointerup", function(ev) {
      if ("touch" === ev.pointerType &&
          (stack.length ? stack[stack.length - 1] : null) === s.id && s.label &&
          ev.target.closest && ev.target.closest(".gx-enter")) {
        btn.dataset.gxEnterAt = String(Date.now());
        enter(map, s);
      }
    });
    btn.addEventListener("click", function() {
      if (btn.dataset.gxEnterAt && Date.now() - Number(btn.dataset.gxEnterAt) < 700) return;
      if ((stack.length ? stack[stack.length - 1] : null) === s.id) {
        if (s.label) enter(map, s);
      } else {
        stack = [s.id];
        layout(map);
      }
    });
    field.appendChild(btn);
  }

  /* تطبيق القاعدة: التصنيفات الزائدة عن المعروفة، مرتبة بأول ظهور لها
     على مقال منشور، تأخذ المجرات الوهمية بالترتيب. ما زاد عن الوهمية
     تُبنى له خانة جديدة بنفس البنية. */
  function applyLabels(map, extraLabels) {
    var baseFake = slots.filter(function(s) { return s.fake && !s.dynamic; });
    var dynamic = slots.filter(function(s) { return s.dynamic; });
    var neededDynamic = Math.max(0, extraLabels.length - baseFake.length);
    /* كل تصنيف زائد عن الوهمية تُبنى له مجرة خاصة به، بلا سقف؛
       والخانات الديناميكية تُعاد استعمالها فلا تتكرر عند إعادة الجلب. */
    while (dynamic.length < neededDynamic) {
      var n = dynamic.length;
      var slot = {
        id: "label-" + n, fake: null, label: null, dynamic: true, active: false,
        depth: .3 + (n % 4) * .12,
        x: 50, y: 50,
        pulse: n % 2, companion: (n + 1) % 2
      };
      slots.push(slot);
      dynamic.push(slot);
    }
    extraLabels.forEach(function(label, i) {
      if (i < baseFake.length) {
        baseFake[i].label = label;
        baseFake[i].active = true;
      } else {
        var dyn = dynamic[i - baseFake.length];
        dyn.label = label;
        dyn.fake = label;
        dyn.active = true;
      }
    });
    for (var i = extraLabels.length; i < baseFake.length; i++) {
      baseFake[i].label = null;
      baseFake[i].detailLabel = null;
      baseFake[i].active = true;
    }
    dynamic.forEach(function(dyn, j) {
      if (j >= neededDynamic) { dyn.label = null; dyn.active = false; }
    });
    if (stack.length && !slots.some(function(s) { return s.id === stack[0] && s.active !== false; })) stack = [];
    var field = map.querySelector(".gx-field");
    if (field) {
      slots.forEach(function(s) {
        if (s.active === false) {
          var stale = map.querySelector('.gx-gal[data-id="' + s.id + '"]');
          if (stale) stale.style.display = "none";
          return;
        }
        if (!map.querySelector('.gx-gal[data-id="' + s.id + '"]')) buildButton(map, field, s);
        if (s.label) ensureDetail(map, s);
      });
      layout(map);
    }
  }

  var labelsFetching = false, labelsFetchedAt = 0;
  function fetchAllEntries(start, acc) {
    return (window.__monadFeed
      ? window.__monadFeed("/feeds/posts/summary?alt=json&max-results=150&start-index=" + start, 18e5)
      : fetch("/feeds/posts/summary?alt=json&max-results=150&start-index=" + start)
          .then(function(r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }))
      .then(function(json) {
        var page = (json.feed && json.feed.entry) || [];
        var all = acc.concat(page);
        /* كل المقالات المنشورة، لا أول 150 فقط، حتى لا يضيع تصنيف قديم
           ما زال مستخدماً على مقال منشور. سقف أمان 3000 مقال. */
        if (page.length === 150 && all.length < 3000) return fetchAllEntries(start + 150, all);
        return all;
      });
  }
  function fetchLabels(map) {
    if (labelsFetching || Date.now() - labelsFetchedAt < 60000) return;
    labelsFetching = true;
    fetchAllEntries(1, [])
      .then(function(entries) {
        var firstSeen = {};
        counts = {}; entriesByLabel = {};
        entries.forEach(function(e) {
          var link = (e.link || []).filter(function(l) { return "alternate" === l.rel; })[0];
          var when = (e.updated && e.updated.$t) || (e.published && e.published.$t) || "";
          (e.category || []).forEach(function(cat) {
            var term = cat && cat.term;
            if (!term) return;
            counts[term] = (counts[term] || 0) + 1;
            if (!firstSeen[term] || when < firstSeen[term]) firstSeen[term] = when;
            if (link && e.title && e.title.$t) {
              (entriesByLabel[term] = entriesByLabel[term] || []).push({
                href: new URL(link.href).pathname, title: e.title.$t
              });
            }
          });
        });
        var extra = Object.keys(counts)
          .filter(function(term) { return KNOWN.indexOf(term) < 0; })
          .sort(function(a, b) {
            if (firstSeen[a] !== firstSeen[b]) return firstSeen[a] < firstSeen[b] ? -1 : 1;
            return a < b ? -1 : 1;
          });
        labelsFetchedAt = Date.now();
        labelsFetching = false;
        applyLabels(map, extra);
      })
      .catch(function() {
        labelsFetching = false;
        /* يبقى الاسم الأولي «مجرة فلان» كما هو */
      });
  }

  function clearStarFocus() {
    var inner = document.getElementById("ginner");
    if (inner) inner.classList.remove("gstar-focus-on");
    var star = document.querySelector("#glinks .gstar.gstar-focus");
    if (star) star.classList.remove("gstar-focus");
  }

  function build() {
    var map = document.querySelector(".gmap2");
    if (!map) { mapEl = null; stack = []; return; }
    if (map !== mapEl) { mapEl = map; stack = []; }
    if (map.dataset.gxBuilt) { layout(map); fetchLabels(map); return; }
    if (!map.querySelector(".glabel")) return;
    var oldBack = document.getElementById("gback");
    if (oldBack) oldBack.remove();
    var field = document.createElement("div");
    field.className = "gx-field";
    slots.forEach(function(s) { buildButton(map, field, s); });
    map.appendChild(field);
    var back = document.createElement("button");
    back.type = "button";
    back.className = "gx-back";
    back.setAttribute("aria-label", "عودة");
    back.innerHTML = '<svg width="18" height="18" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16,9 25,20 16,31"/></svg>';
    back.addEventListener("click", function() {
      var inner = document.getElementById("ginner");
      clearStarFocus();
      if (inner) inner.classList.remove("on");
      stack = [];
      layout(map);
    });
    map.appendChild(back);
    map.classList.add("gx-on");
    map.dataset.gxBuilt = "1";
    slots.forEach(function(s) { if (s.label) ensureDetail(map, s); });
    layout(map);
    fetchLabels(map);
  }

  document.addEventListener("click", function(ev) {
    if (!ev.target || !ev.target.closest) return;
    var star = ev.target.closest("#glinks .gstar");
    if (star) {
      if (star.classList.contains("gstar-focus")) return;
      ev.preventDefault(); ev.stopPropagation();
      clearStarFocus();
      star.classList.add("gstar-focus");
      var inner = document.getElementById("ginner");
      if (inner) inner.classList.add("gstar-focus-on");
    } else if (ev.target.closest("#ginner") && !ev.target.closest(".gsearch")) {
      clearStarFocus();
    }
  }, true);
  document.addEventListener("monad:stars", clearStarFocus);
  if ("loading" === document.readyState) document.addEventListener("DOMContentLoaded", build);
  else build();
  document.addEventListener("monad:init", function() { setTimeout(build, 60); });
  var resizeT = null;
  window.addEventListener("resize", function() {
    clearTimeout(resizeT);
    resizeT = setTimeout(function() { if (mapEl) layout(mapEl); }, 160);
  });
}();
!function(){"use strict";var e=null,t=[],a=0,n=0,s=0,i=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;function o(){var o=document.getElementById("nomadVinyl");if(o){if(!e||e[0].parentNode!==o){e&&(e.forEach(function(e){e.remove()}),e=null,t=[]),e=[],t=[],["vinyl-belt vinyl-belt-back","vinyl-belt vinyl-belt-front"].forEach(function(t){var a=document.createElement("span");a.className=t,a.setAttribute("aria-hidden","true"),o.appendChild(a),e.push(a)});for(var c=0;c<72;c++){var d={phase:c/72*Math.PI*2+37*c%10*.05,rf:.92+53*c%13*.013,size:1.8+29*c%10*.27,alpha:.35+41*c%10*.065,els:[]};e.forEach(function(e){var t=document.createElement("i");t.style.width=d.size.toFixed(1)+"px",t.style.height=d.size.toFixed(1)+"px",e.appendChild(t),d.els.push(t)}),t.push(d)}r(n),i||a||(s=performance.now(),a=requestAnimationFrame(l))}}else e&&(e.forEach(function(e){e.remove()}),e=null,t=[])}function r(e){var a=-16*Math.PI/180,n=Math.cos(a),s=Math.sin(a);t.forEach(function(t){var a=t.phase+e*(2*Math.PI/16e3),i=50*Math.cos(a)*t.rf,o=14.5*Math.sin(a)*t.rf,r=56+i*n-o*s,l=38+i*s+o*n,c=Math.sin(a)>0,d=Math.min(1,3*Math.abs(Math.sin(a)));t.els[0].style.opacity=c?"0":(t.alpha*d).toFixed(2),t.els[1].style.opacity=c?(t.alpha*d).toFixed(2):"0";var u="translate("+(r-t.size/2).toFixed(1)+"px,"+(l-t.size/2).toFixed(1)+"px)";t.els[0].style.transform=u,t.els[1].style.transform=u})}function l(e){var t=document.getElementById("nomadVinyl");t&&t.classList.contains("spin")&&r(n+=e-s),s=e,a=requestAnimationFrame(l)}"loading"===document.readyState?document.addEventListener("DOMContentLoaded",o):o(),document.addEventListener("monad:init",function(){setTimeout(o,60)})}();

