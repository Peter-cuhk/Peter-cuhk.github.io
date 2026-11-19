// Travel map: renders window.TRAVELS (from travel-data.js) onto a world map with d3.
(function () {
  var data = (window.TRAVELS || []).slice();                       // places visited (counted in stats)
  var wish = (window.WISHLIST || []).map(function (t) { return Object.assign({ wish: true }, t); });
  var everything = data.concat(wish);
  var root = document.getElementById('travel');
  if (!root) return;

  var mapEl = document.getElementById('travel-map');
  var tip = document.getElementById('travel-tip');
  var yearBar = document.getElementById('travel-years');
  var listEl = document.getElementById('travel-list');
  var lang = function () { return document.documentElement.getAttribute('data-lang') === 'zh' ? 'zh' : 'en'; };
  var activeYear = 'all';

  function label(t, l) {
    l = l || lang();
    var country = l === 'zh' ? (t.countryZh || t.country) : t.country;
    var city = l === 'zh' ? (t.cityZh || t.city) : t.city;
    if (!city || city === country || t.city === t.country) return city || country;
    return l === 'zh' ? country + ' · ' + city : city + ', ' + country;
  }
  var UNDATED = 'undated', WISH = 'wish';
  function yearOf(t) { return t.wish ? WISH : t.year == null ? UNDATED : String(t.year); }
  function filtered() {
    return activeYear === 'all' ? everything : everything.filter(function (t) { return yearOf(t) === String(activeYear); });
  }
  // years newest first, then undated, then wishlist
  var RANK = { undated: 1, wish: 2 };
  function sortedYears(list) {
    return Array.from(new Set(list.map(yearOf))).sort(function (a, b) {
      var ra = RANK[a] || 0, rb = RANK[b] || 0;
      if (ra || rb) return ra - rb;
      return b - a;
    });
  }
  var WISH_EN = '✦ Want to go', WISH_ZH = '✦ 想去';
  var UNDATED_EN = 'Over the years', UNDATED_ZH = '多年间';

  // ---------- stats ----------
  function renderStats() {
    var countries = {};
    var years = data.filter(function (t) { return t.year != null; }).map(function (t) { return t.year; });
    data.forEach(function (t) { countries[t.iso] = 1; });
    document.getElementById('stat-countries').textContent = Object.keys(countries).length;
    document.getElementById('stat-cities').textContent = data.length;
    document.getElementById('stat-since').textContent = years.length ? Math.min.apply(null, years) : '—';
  }

  // ---------- year filter ----------
  function renderYears() {
    yearBar.innerHTML = '';
    var mk = function (val, en, zh) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'year-chip' + (String(activeYear) === String(val) ? ' active' : '');
      b.innerHTML = '<span lang="en">' + en + '</span><span lang="zh">' + zh + '</span>';
      b.addEventListener('click', function () { activeYear = val; update(); if (svg) svg.transition().duration(600).call(zoom.transform, fitView()); });
      yearBar.appendChild(b);
    };
    mk('all', 'All', '全部');
    sortedYears(everything).forEach(function (y) {
      if (y === UNDATED) mk(y, UNDATED_EN, UNDATED_ZH);
      else if (y === WISH) mk(y, WISH_EN, WISH_ZH);
      else mk(y, y, y);
    });
  }

  // ---------- list grouped by year ----------
  function esc(x) { return String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function renderList() {
    var groups = {};
    filtered().forEach(function (t) { var y = yearOf(t); (groups[y] = groups[y] || []).push(t); });
    listEl.innerHTML = sortedYears(filtered()).map(function (y) {
      var items = groups[y];
      // when a group is all one country, chips show just the place and the country goes in the group label
      var oneCountry = items.length > 1 && items.every(function (t) { return t.iso === items[0].iso; });
      var head = y === UNDATED ? '<span lang="en">' + UNDATED_EN + '</span><span lang="zh">' + UNDATED_ZH + '</span>'
        : y === WISH ? '<span lang="en">' + WISH_EN + '</span><span lang="zh">' + WISH_ZH + '</span>' : y;
      if (oneCountry) head += '<span class="trip-year-country">' + (items[0].flag || '') + ' <span lang="en">' + esc(items[0].country) + '</span><span lang="zh">' + esc(items[0].countryZh || items[0].country) + '</span></span>';
      return '<div class="trip-year"><div class="trip-year-label">' + head + '</div><div class="trip-chips">' +
        items.map(function (t) {
          var en = oneCountry && t.city ? t.city : label(t, 'en');
          var zh = oneCountry && t.city ? (t.cityZh || t.city) : label(t, 'zh');
          return '<button type="button" class="trip-chip' + (oneCountry ? ' compact' : '') + (t.wish ? ' wish' : '') + '" data-key="' + esc(key(t)) + '">' +
            (oneCountry ? '' : '<span class="flag">' + (t.flag || '📍') + '</span>') +
            '<span lang="en">' + esc(en) + '</span><span lang="zh">' + esc(zh) + '</span></button>';
        }).join('') + '</div></div>';
    }).join('');
    listEl.querySelectorAll('.trip-chip').forEach(function (el) {
      el.addEventListener('mouseenter', function () { highlight(el.getAttribute('data-key'), true); });
      el.addEventListener('mouseleave', function () { highlight(el.getAttribute('data-key'), false); });
      el.addEventListener('click', function () { focusOn(el.getAttribute('data-key')); });
    });
  }
  function key(t) { return (yearOf(t) + '-' + t.iso + '-' + (t.city || '')).replace(/[\s']+/g, '_'); }

  // ---------- map ----------
  var svg, gAll, gPins, path, projection, features = {}, zoom, W = 960, H = 480;

  function drawMap(world) {
    var countries = topojson.feature(world, world.objects.countries).features
      .filter(function (f) { return String(f.id) !== '010'; });   // drop Antarctica
    // France's shape includes French Guiana; keep only the European part so it isn't highlighted in South America
    countries.forEach(function (f) {
      if (String(f.id) === '250' && f.geometry.type === 'MultiPolygon') {
        f.geometry.coordinates = f.geometry.coordinates.filter(function (poly) { return poly[0][0][0] > -20; });
      }
    });
    countries.forEach(function (f) { features[String(f.id).padStart(3, '0')] = f; });

    projection = d3.geoNaturalEarth1().fitExtent([[8, 8], [W - 8, H - 8]], { type: 'FeatureCollection', features: countries });
    path = d3.geoPath(projection);

    svg = d3.select(mapEl).append('svg')
      .attr('viewBox', '0 0 ' + W + ' ' + H)
      .attr('role', 'img')
      .attr('aria-label', 'World map of places visited');

    gAll = svg.append('g');
    gAll.append('path').attr('class', 'sphere').attr('d', path({ type: 'Sphere' }));
    gAll.append('path').attr('class', 'graticule').attr('d', path(d3.geoGraticule10()));
    gAll.append('g').attr('class', 'countries')
      .selectAll('path').data(countries).enter().append('path')
      .attr('class', 'country')
      .attr('data-iso', function (d) { return String(d.id).padStart(3, '0'); })
      .attr('d', path);
    gPins = gAll.append('g').attr('class', 'pins');

    zoom = d3.zoom().scaleExtent([1, 8])
      .translateExtent([[0, 0], [W, H]])
      .filter(function (e) { return e.type !== 'wheel' || e.ctrlKey || e.metaKey; })
      .on('zoom', function (e) {
        gAll.attr('transform', e.transform);
        gPins.selectAll('.pin').attr('transform', function (d) {
          return 'translate(' + d.xy[0] + ',' + d.xy[1] + ') scale(' + (1 / e.transform.k) + ')';
        });
      });
    svg.call(zoom).on('dblclick.zoom', null);

    document.getElementById('zoom-in').onclick = function () { svg.transition().duration(350).call(zoom.scaleBy, 1.8); };
    document.getElementById('zoom-out').onclick = function () { svg.transition().duration(350).call(zoom.scaleBy, 1 / 1.8); };
    document.getElementById('zoom-reset').onclick = function () { svg.transition().duration(600).call(zoom.transform, fitView()); };

    root.classList.add('map-ready');
    update();
    svg.call(zoom.transform, fitView());
  }

  // view that frames every visited place (countries + pins), zoom clamped to [1, 4]
  function fitView() {
    var pts = [];
    filtered().forEach(function (t) {
      var p = pinPoint(t); if (p) pts.push(p);
      var f = features[t.iso];
      if (f && !(t.lat != null)) { var b = path.bounds(f); pts.push(b[0], b[1]); }
    });
    if (!pts.length) return d3.zoomIdentity;
    var x0 = d3.min(pts, function (p) { return p[0]; }), x1 = d3.max(pts, function (p) { return p[0]; });
    var y0 = d3.min(pts, function (p) { return p[1]; }), y1 = d3.max(pts, function (p) { return p[1]; });
    var pad = 60;
    var k = Math.max(1, Math.min(4, Math.min(W / (x1 - x0 + 2 * pad), H / (y1 - y0 + 2 * pad))));
    var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return d3.zoomIdentity.translate(W / 2 - cx * k, H / 2 - cy * k).scale(k);
  }

  function pinPoint(t) {
    if (t.lat != null && t.lon != null) return projection([t.lon, t.lat]);
    var f = features[t.iso];
    return f ? projection(d3.geoCentroid(f)) : null;
  }

  function renderMap() {
    if (!svg) return;
    var items = filtered();
    var visited = {}, wished = {};
    items.forEach(function (t) {
      if (!t.wish) visited[t.iso] = 1;
      else if (!t.city) wished[t.iso] = 1;      // whole-country wishes get a light tint
    });
    gAll.selectAll('.country')
      .classed('visited', function () { return !!visited[this.getAttribute('data-iso')]; })
      .classed('wish', function () { var i = this.getAttribute('data-iso'); return !visited[i] && !!wished[i]; });

    var pins = items.map(function (t) { return { t: t, key: key(t), xy: pinPoint(t) }; }).filter(function (d) { return d.xy; });
    var k = d3.zoomTransform(svg.node()).k;
    var sel = gPins.selectAll('.pin').data(pins, function (d) { return d.key; });
    sel.exit().remove();
    var enter = sel.enter().append('g').attr('class', function (d) { return 'pin' + (d.t.wish ? ' wish' : ''); });
    enter.append('circle').attr('class', 'pulse').attr('r', 6);
    enter.append('circle').attr('class', 'dot').attr('r', 5);
    enter.on('mouseenter', function (e, d) { showTip(e, d.t); highlight(d.key, true); })
      .on('mousemove', function (e, d) { showTip(e, d.t); })
      .on('mouseleave', function (e, d) { hideTip(); highlight(d.key, false); })
      .on('click', function (e, d) { focusOn(d.key); });
    enter.merge(sel).attr('data-key', function (d) { return d.key; })
      .attr('transform', function (d) { return 'translate(' + d.xy[0] + ',' + d.xy[1] + ') scale(' + (1 / k) + ')'; });
  }

  function showTip(e, t) {
    var r = mapEl.getBoundingClientRect();
    var note = lang() === 'zh' ? (t.noteZh || t.note) : t.note;
    var when = t.wish ? (lang() === 'zh' ? '想去' : 'Want to go') : t.year == null ? '' : String(t.year);
    var sub = [when, note].filter(Boolean).join(' · ');
    tip.innerHTML = '<strong>' + (t.flag || '') + ' ' + label(t) + '</strong>' + (sub ? '<span>' + sub + '</span>' : '');
    tip.style.left = (e.clientX - r.left) + 'px';
    tip.style.top = (e.clientY - r.top) + 'px';
    tip.classList.add('show');
  }
  function hideTip() { tip.classList.remove('show'); }

  function highlight(k, on) {
    if (gPins) gPins.selectAll('.pin').classed('hot', function (d) { return on && d.key === k; });
    listEl.querySelectorAll('.trip-chip').forEach(function (el) { el.classList.toggle('hot', on && el.getAttribute('data-key') === k); });
  }

  function focusOn(k) {
    if (!svg) return;
    var d = gPins.selectAll('.pin').data().find(function (p) { return p.key === k; });
    if (!d) return;
    var s = 4;
    svg.transition().duration(700).call(zoom.transform,
      d3.zoomIdentity.translate(W / 2 - d.xy[0] * s, H / 2 - d.xy[1] * s).scale(s));
  }

  function update() { renderYears(); renderList(); renderMap(); }

  renderStats();
  update();
  // re-render labels in tooltip language when the language toggle is used
  document.querySelectorAll('[data-set-lang]').forEach(function (b) { b.addEventListener('click', hideTip); });

  if (window.d3 && window.topojson) {
    d3.json('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
      .then(drawMap)
      .catch(function () { root.classList.add('map-failed'); });
  } else {
    root.classList.add('map-failed');
  }
})();
