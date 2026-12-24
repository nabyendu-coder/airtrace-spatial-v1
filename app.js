(() => {
  const $ = (id) => document.getElementById(id);
  const WIND_FALLBACK = { speed: 14, direction: 215 };
  const weights = { distance: 35, population: 25, wind: 20, vulnerability: 20 };
  const simulated = new Set();
  let planning = null;
  let spatial = null;
  const A = AirtraceAnalysis;
  const N = AirtraceNetwork;
  const radius = () => planning ? planning.state.radius : 2000;
  const documented = () => planning ? planning.stations() : EXISTING_STATIONS;
  const quality = AirtraceValidation.validate([...EXISTING_STATIONS, ...CANDIDATE_ZONES], DATASETS);
  const candidateMarkers = new Map();
  const virtualMarkers = new Map();
  const virtualRings = new Map();
  let stationMarkers = [];
  let wind = { ...WIND_FALLBACK };
  let windIsLive = false;
  let windAt = null;
  let windLoaded = false;
  let selectedId = null;
  let searchPin = null;
  let searchRing = null;
  let lastSearchResult = null;
  let activeRoute = 'cover';
  let currentLang = localStorage.getItem('airtrace_lang') === 'bn' ? 'bn' : 'en';
  const savedTheme = localStorage.getItem('airtrace_theme');
  let currentTheme = savedTheme === 'light' ? 'light' : 'dark';
  let lastCoverage = 0;
  let coverageAnimFrame = null;
  let scoreAnimFrame = null;
  let toastTimer = null;
  let helpInitialized = false;
  let layerControl = null;

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const t = () => I18N[currentLang];
  const zoneText = (id) => t().zones[id];
  const stationText = (id) => t().stations[id];

  function getNested(obj, path) {
    return path.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), obj);
  }

  /* =========================================================
     Leaflet Map (Esri Satellite DEFAULT + Light/Dark Street)
     ========================================================= */
  const map = L.map('map', { zoomControl: false }).setView(MAP_CENTER, DEFAULT_ZOOM);
  L.control.zoom({ position: 'bottomright' }).addTo(map);
  const referenceGrid=AirtraceReferenceGrid(map);
  const workspaceMap=AirtraceWorkspaceMap(map);

  const satellite = L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    { attribution: 'Tiles &copy; Esri', maxZoom: 19 }
  );
  const lightStreet = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    maxZoom: 19,
    className: 'osm-light-tiles'
  });
  const darkStreet = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    maxZoom: 19,
    className: 'osm-dark-tiles'
  });
  for (const layer of [satellite, lightStreet, darkStreet]) {
    layer.on('tileerror', () => { $('tile-status').hidden=false; });
    layer.on('tileload', () => { $('tile-status').hidden=true; });
  }

  // Esri Satellite opens first by default
  satellite.addTo(map);

  function buildLayerControl() {
    if (layerControl) map.removeControl(layerControl);
    const p = t().planner;
    const baseMaps = {};
    baseMaps[p.baseSatellite] = satellite;
    baseMaps[p.baseLight] = lightStreet;
    baseMaps[p.baseDark] = darkStreet;
    layerControl = L.control.layers(baseMaps, null, { position: 'topright', collapsed: false }).addTo(map);
  }

  function markerIcon(kind, extra = '', size = 20) {
    return L.divIcon({
      className: 'marker-wrap '+kind,
      html: `<span class="marker ${kind} ${extra}"></span>`,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2]
    });
  }

  /* =========================================================
     Core Scoring & Geospatial Logic (preserved verbatim)
     ========================================================= */
  function windRelationAt(lat, lng) {
    return A.windRelation(INDUSTRIAL_CORE, [lat,lng], wind.direction);
  }

  function activeStations() {
    const virtual = [...simulated].map((id) => {
      const zone = CANDIDATE_ZONES.find((item) => item.id === id);
      return { ...zone, radius: radius(), type: 'Simulated sensor', isVirtual: true };
    });
    return [...documented(), ...virtual];
  }

  function nearestStationInfo(lat, lng, useBaselineOnly = false) {
    return A.nearest({lat, lng}, useBaselineOnly ? documented() : activeStations());
  }

  function nearestDistance(zone) {
    return nearestStationInfo(zone.lat, zone.lng, false).distance;
  }
  const kmText = (metres, digits=2) => Number.isFinite(metres) ? (metres/1000).toFixed(digits)+' km' : '—';
  const populationText = (zone, locale) => Number.isFinite(zone.estimatedPopulation) && zone.estimatedPopulation>=0
    ? zone.estimatedPopulation.toLocaleString(locale) : '—';

  function baselineCoveragePercent() {
    const f=N.coverage(CANDIDATE_ZONES, documented(), radius()).popFraction;
    return f===null?null:f*100;
  }
  function coveragePercent() {
    const f=N.coverage(CANDIDATE_ZONES, activeStations(), radius()).popFraction;
    return f===null?null:f*100;
  }
  function scoreDetails(zone) {
    const {toward:windTo, alignment} = windRelationAt(zone.lat,zone.lng);
    const result = N.scoreCandidate(zone, documented(), weights);
    const {distance,population,activity,sensitivity}=result.contributions;
    return {score: result.value===null?null:Math.round(result.value*100),
      components: Object.fromEntries(Object.entries({distance,population,wind:activity,vulnerability:sensitivity})
        .filter(([,v])=>Number.isFinite(v))),
      alignment, windTo};
  }
  function tierFor(score, isSimulated = false) {
    const p = t().planner;
    if (isSimulated) return { key: 'virtual', label: p.tierVirtual };
    if (score===null) return { key:'unknown', label:p.scoreUnavailable };
    if (score >= 70) return { key: 'high', label: p.tierHigh };
    if (score >= 45) return { key: 'medium', label: p.tierMedium };
    return { key: 'low', label: p.tierLow };
  }

  function showToast(message) {
    const toast = $('toast');
    if (!toast) return;
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('show');
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3600);
  }

  function animateNumber(el, from, to, suffix, duration, frameSetter) {
    if (prefersReducedMotion() || duration <= 0 || from === to) {
      el.textContent = `${to}${suffix}`;
      return;
    }
    const start = performance.now();
    const tick = (now) => {
      const k = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - k, 3);
      el.textContent = `${Math.round(from + (to - from) * eased)}${suffix}`;
      if (k < 1) {
        frameSetter(requestAnimationFrame(tick));
      } else {
        el.textContent = `${to}${suffix}`;
        frameSetter(null);
      }
    };
    frameSetter(requestAnimationFrame(tick));
  }

  function compass(degrees) {
    return ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(degrees / 45) % 8];
  }

  /* =========================================================
     Map Rendering
     ========================================================= */
  function renderStationsOnMap() {
    stationMarkers.forEach((layer) => map.removeLayer(layer));
    stationMarkers = [];
    const tealColor = currentTheme === 'dark' ? '#34d3bf' : '#0f766e';

    documented().forEach((station) => {
      const st = stationText(station.id);
      const verified=station.status==='operational-verified' && !!station.statusEvidence;
      const m = L.marker([station.lat, station.lng], { icon: markerIcon('station', verified?'verified-station':'', 17) })
        .addTo(map)
        .bindTooltip(`<strong>${st.name}</strong><br>${station.status==='operational-verified' && station.statusEvidence?station.statusEvidence:(currentLang==='bn'?'অবস্থা যাচাইহীন':'Status unverified')}`, { direction: 'top', offset: [0, -8] });
      const c = L.circle([station.lat, station.lng], {
        radius: radius(),
        className: 'station-ring',
        color: tealColor,
        weight: 1.5,
        opacity: 0.65,
        fillColor: tealColor,
        fillOpacity: 0.08
      }).addTo(map);
      stationMarkers.push(m, c);
    });
  }

  function renderMarkers() {
    CANDIDATE_ZONES.forEach((zone) => {
      const prior = candidateMarkers.get(zone.id);
      if (prior) map.removeLayer(prior);
      if (simulated.has(zone.id)) return;
      const score = scoreDetails(zone).score;
      const zt = zoneText(zone.id);
      const kind = score >= 70 ? 'high' : score >= 45 ? 'medium' : 'low';
      const size = kind === 'high' ? 20 : kind === 'medium' ? 18 : 16;
      const classes = [
        score >= 70 ? 'pulse' : '',
        nearestDistance(zone) <= radius() ? 'coverage-covered' : 'coverage-gap',
        A.nearest(zone, documented()).distance > radius() && nearestDistance(zone) <= radius() ? 'newly-covered' : '',
        selectedId === zone.id ? 'is-selected' : ''
      ].filter(Boolean).join(' ');
      const marker = L.marker([zone.lat, zone.lng], {
        icon: markerIcon(kind, classes, size),
        zIndexOffset: selectedId === zone.id ? 600 : score >= 70 ? 300 : 100
      })
        .addTo(map)
        .bindTooltip(`<strong>${zt.short}</strong><br>${t().planner.unmonitored} · ${t().planner.tooltipPriority} ${score ?? '—'}`, { direction: 'top', offset: [0, -10] });
      marker.on('click', () => selectZone(zone.id, { animate: true, fly: true }));
      candidateMarkers.set(zone.id, marker);
    });

    virtualMarkers.forEach((marker, id) => {
      const el = marker.getElement()?.querySelector('.marker');
      if (el) el.classList.toggle('is-selected', selectedId === id);
      marker.setTooltipContent(`${t().planner.tooltipSim} · ${zoneText(id).short}`);
    });
  }

  function renderPriorityList() {
    const p = t().planner;
    const ranked = CANDIDATE_ZONES
      .filter((zone) => !simulated.has(zone.id))
      .map((zone) => ({ zone, score: scoreDetails(zone).score }))
      .sort((a, b) => b.score - a.score);

    $('priority-list').innerHTML = ranked.map(({ zone, score }, index) => {
      const tier = tierFor(score, false);
      const zt = zoneText(zone.id);
      const isSelected = selectedId === zone.id;
      return `
        <button
          type="button"
          class="zone ${isSelected ? 'selected' : ''}"
          data-zone="${zone.id}"
          data-tier="${tier.key}"
          aria-pressed="${isSelected}"
        >
          <span class="zone-rank">${String(index + 1).padStart(2, '0')}</span>
          <span class="zone-body">
            <span class="zone-name">${zt.name}</span>
            <span class="zone-meta">${p.unmonitored} · ${kmText(nearestDistance(zone),1)}</span>
          </span>
          <span class="zone-score">${score ?? '—'}</span>
        </button>`;
    }).join('') || `<p class="empty-list">${p.emptyList}</p>`;

    $('priority-list').querySelectorAll('[data-zone]').forEach((button) => {
      button.addEventListener('click', () => selectZone(button.dataset.zone, { animate: true, fly: true }));
    });
  }

  function renderPlanChips() {
    const wrap = $('plan-chips');
    if (!wrap) return;
    if (simulated.size === 0) {
      wrap.textContent = t().planner.planEmpty;
      return;
    }
    wrap.innerHTML = [...simulated].map((id) => `
      <button type="button" class="plan-chip" data-chip-zone="${id}">
        ${zoneText(id).short}
      </button>`).join('');
    wrap.querySelectorAll('[data-chip-zone]').forEach((btn) => {
      btn.addEventListener('click', () => selectZone(btn.dataset.chipZone, { animate: true, fly: true }));
    });
  }

  function updateCoverage() {
    workspaceMap.render(CANDIDATE_ZONES,documented(),activeStations(),radius(),currentLang);
    const base = baselineCoveragePercent();
    const pct = coveragePercent();
    const ring = $('coverage-ring');
    const displayPct=x=>x===null?'—':Math.round(x)+'%';
    if (ring) ring.style.setProperty('--p', pct ?? 0);

    if (coverageAnimFrame) cancelAnimationFrame(coverageAnimFrame);
    const startVal = $('coverage-kpi').textContent === '—' ? 0 : lastCoverage;
    if (pct===null) $('coverage-kpi').textContent='—';
    else animateNumber($('coverage-kpi'), startVal ?? 0, Math.round(pct), '%', 620, (ref) => { coverageAnimFrame = ref; });
    lastCoverage = pct;

    $('sensor-kpi').textContent = documented().length + simulated.size;

    // Before vs After bars
    $('ba-base-bar').style.width = `${base ?? 0}%`;
    $('ba-plan-bar').style.width = `${pct ?? 0}%`;
    $('ba-base-val').textContent = displayPct(base);
    $('ba-plan-val').textContent = displayPct(pct);
    const diff = base===null || pct===null ? null : pct-base;
    $('ba-delta').textContent = diff > 0 ? `+${diff.toFixed(1)} pp` : '';

    // Cover & story stats synced with live data
    $('cover-stat-stations').textContent = EXISTING_STATIONS.length;
    $('cover-stat-zones').textContent = CANDIDATE_ZONES.length;
    const defaultFraction=N.coverage(CANDIDATE_ZONES, EXISTING_STATIONS, 2000).popFraction;
    const defaultBase=defaultFraction===null?null:Number((defaultFraction*100).toFixed(1));
    $('cover-stat-covered').textContent = displayPct(defaultBase);

    const totalPop = N.coverage(CANDIDATE_ZONES, EXISTING_STATIONS, 2000).popTotal;
    const locale = currentLang === 'bn' ? 'bn-IN' : 'en-IN';
    $('story-covered-pct').textContent = displayPct(defaultBase);
    $('story-uncovered-pct').textContent = displayPct(defaultBase===null?null:100-defaultBase);
    $('story-total-pop').textContent = totalPop===null?'—':totalPop.toLocaleString(locale);
    $('story-gap-copy').textContent =
      `${t().story.ch2BodyPrefix}${displayPct(defaultBase)}${t().story.ch2BodyMid}${displayPct(defaultBase===null?null:100-defaultBase)}${t().story.ch2BodySuffix}`;

    renderPlanChips();
  }

  function syncSliderUI(key, value) {
    const input = $(`w-${key}`);
    const out = $(`val-${key}`);
    if (input) input.style.setProperty('--val', `${value}%`);
    if (out) out.textContent = value;
  }

  /* =========================================================
     Zone Inspector (with Real Haldia Photo Header)
     ========================================================= */
  function selectZone(id, { animate = false, fly = false } = {}) {
    const changedZone = selectedId !== id;
    selectedId = id;
    const zone = CANDIDATE_ZONES.find((item) => item.id === id);
    if (!zone) return;

    const p = t().planner;
    const zt = zoneText(id);
    const media = ZONE_MEDIA[id];
    const { score, components, alignment, windTo } = scoreDetails(zone);
    const isSimulated = simulated.has(id);
    const tier = tierFor(score, isSimulated);
    const locale = currentLang === 'bn' ? 'bn-IN' : 'en-IN';

    const labels = {
      distance: p.wDistance,
      population: p.wPopulation,
      wind: p.wWind,
      vulnerability: p.wVulnerability
    };

    if (fly) {
      const targetZoom = Math.max(map.getZoom(), 14);
      map.stop();
      map.invalidateSize({pan:false});
      map.setView([zone.lat, zone.lng], targetZoom, {animate:false});
    }

    $('inspector-empty').hidden = true;
    const inspector = $('inspector-content');
    inspector.hidden = false;

    const shouldAnimate = animate || changedZone;
    const existingRing = inspector.querySelector('.score-ring');

    if (shouldAnimate || !existingRing) {
      if (scoreAnimFrame) cancelAnimationFrame(scoreAnimFrame);
      $('inspector-panel').scrollTop = 0;

      inspector.innerHTML = `
        <div class="inspector-photo">
          <img src="${media.image}" alt="${zt.name}">
          <span class="photo-badge">${media.isExact ? t().places.exactBadge : t().places.repBadge}</span>
        </div>
        <div class="inspector-body">
          <span class="tier-chip" data-tier="${tier.key}">${tier.label}</span>
          <h2>${zt.name}</h2>
          <p class="detail-status">${isSimulated ? p.statusSimulated : p.statusUnmonitored}</p>

          <div class="detail-score" data-tier="${tier.key}">
            <div class="score-ring" style="--p:0" aria-label="${p.priorityLabel} ${score ?? '—'}/100">
              <div class="score-ring-inner">
                <span class="score-ring-num" id="inspector-score-num">0</span>
                <span class="score-ring-denom">/ 100</span>
              </div>
            </div>
            <div>
              <span class="detail-score-title">${p.priorityLabel}</span>
              <span class="detail-score-sub">${p.prioritySub}</span>
            </div>
          </div>

          <section class="detail-section">
            <h3>${p.spatialHeading}</h3>
            <dl class="context-list">
              <div class="context-row"><dt>${p.ctxNearest}</dt><dd id="ctx-dist">${kmText(nearestDistance(zone))}</dd></div>
              <div class="context-row"><dt>${p.ctxWindRel}</dt><dd id="ctx-wind-rel">${alignment===null?'—':alignment >= 0.65 ? p.downwind : p.crosswind} · ${windTo}°</dd></div>
              <div class="context-row"><dt>${p.ctxWindSpeed}</dt><dd id="ctx-wind-speed">${windDescription()}</dd></div>
              <div class="context-row"><dt>${p.ctxLand}</dt><dd>${zt.landUse}</dd></div>
              <div class="context-row"><dt>${p.ctxPop}</dt><dd>${populationText(zone,locale)}</dd></div>
            </dl>
          </section>

          <section class="detail-section">
            <h3>${p.landmarksHeading}</h3>
            <ul class="landmark-chips">${zt.landmarks.map((item) => `<li>${item}</li>`).join('')}</ul>
          </section>

          <section class="detail-section">
            <h3>${p.breakdownHeading}</h3>
            ${Object.entries(components).map(([key, value]) => {
              const normalized = Math.round(value * 100);
              return `
                <div class="breakdown" data-key="${key}">
                  <div class="breakdown-head"><span>${labels[key]}</span><b>${normalized}%</b></div>
                  <div class="bar"><i style="width:0%" data-target="${normalized}"></i></div>
                </div>`;
            }).join('')}
          </section>

          <button class="simulate-button ${isSimulated ? 'active' : ''}" id="simulate-btn" type="button">
            ${isSimulated ? p.simulateRemove : p.simulateAdd}
          </button>

          <p class="detail-footnote">${p.footnote}</p>
        </div>`;

      $('simulate-btn').addEventListener('click', () => toggleSensor(id));

      inspector.classList.remove('slide-in');
      void inspector.offsetWidth;
      if (shouldAnimate && !prefersReducedMotion()) inspector.classList.add('slide-in');

      const ringEl = inspector.querySelector('.score-ring');
      const numEl = $('inspector-score-num');
      const bars = inspector.querySelectorAll('.bar i');

      if (prefersReducedMotion() || score===null) {
        ringEl.style.setProperty('--p', score ?? 0);
        numEl.textContent = score ?? '—';
        bars.forEach((bar) => { bar.style.width = `${bar.dataset.target}%`; });
      } else {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            ringEl.style.setProperty('--p', score);
            bars.forEach((bar) => { bar.style.width = `${bar.dataset.target}%`; });
          });
        });
        animateNumber(numEl, 0, score, '', 680, (ref) => { scoreAnimFrame = ref; });
      }
    } else {
      const chip = inspector.querySelector('.tier-chip');
      chip.dataset.tier = tier.key;
      chip.textContent = tier.label;
      inspector.querySelector('.detail-status').textContent = isSimulated ? p.statusSimulated : p.statusUnmonitored;

      const scoreBox = inspector.querySelector('.detail-score');
      scoreBox.dataset.tier = tier.key;
      existingRing.style.setProperty('--p', score ?? 0);
      existingRing.setAttribute('aria-label', `${p.priorityLabel} ${score ?? '—'}/100`);
      $('inspector-score-num').textContent = score ?? '—';
      $('ctx-dist').textContent = kmText(nearestDistance(zone));
      $('ctx-wind-rel').textContent = `${alignment===null?'—':alignment >= 0.65 ? p.downwind : p.crosswind} · ${windTo}°`;
      $('ctx-wind-speed').textContent = windDescription();

      Object.entries(components).forEach(([key, value]) => {
        const normalized = Math.round(value * 100);
        const row = inspector.querySelector(`.breakdown[data-key="${key}"]`);
        if (!row) return;
        row.querySelector('b').textContent = `${normalized}%`;
        const bar = row.querySelector('.bar i');
        bar.dataset.target = normalized;
        bar.style.width = `${normalized}%`;
      });

      const simBtn = $('simulate-btn');
      simBtn.classList.toggle('active', isSimulated);
      simBtn.textContent = isSimulated ? p.simulateRemove : p.simulateAdd;
    }

    inspector.querySelector('.recommendation-detail')?.remove();
    const recommendation=planning?.recommendationHTML(id);
    if (recommendation) inspector.querySelector('.inspector-body').insertAdjacentHTML('beforeend',recommendation);
    renderPriorityList();
    renderMarkers();
  }

  function toggleSensor(id) {
    if (planning) planning.clearResult();
    const zone = CANDIDATE_ZONES.find((item) => item.id === id);
    const p = t().planner;
    const beforePct = coveragePercent();
    const shortName = zoneText(id).short;
    const simColor = currentTheme === 'dark' ? '#769eff' : '#2c5be0';
    let added = false;

    if (simulated.has(id)) {
      simulated.delete(id);
      map.removeLayer(virtualMarkers.get(id));
      map.removeLayer(virtualRings.get(id));
      virtualMarkers.delete(id);
      virtualRings.delete(id);
    } else {
      simulated.add(id);
      added = true;
      const marker = L.marker([zone.lat, zone.lng], {
        icon: markerIcon('virtual', selectedId === id ? 'is-selected' : '', 20),
        zIndexOffset: 500
      })
        .addTo(map)
        .bindTooltip(`${p.tooltipSim} · ${shortName}`, { direction: 'top', offset: [0, -10] });
      marker.on('click', () => selectZone(zone.id, { animate: true, fly: true }));
      const ring = L.circle([zone.lat, zone.lng], {
        radius: radius(),
        className: 'proposal-ring',
        color: simColor,
        weight: 2,
        opacity: 0.8,
        fillColor: simColor,
        fillOpacity: 0.1
      }).addTo(map);
      virtualMarkers.set(id, marker);
      virtualRings.set(id, ring);
    }

    const afterPct = coveragePercent();
    const delta = afterPct===null || beforePct===null ? null : Math.round((afterPct-beforePct)*10)/10;
    const deltaMsg = delta === null ? p.toastDeltaUnknown : delta === 0 ? p.toastDeltaZero : p.toastDelta(delta);
    showToast(added ? p.toastAdded(shortName, deltaMsg) : p.toastRemoved(shortName, deltaMsg));

    updateCoverage();
    renderPriorityList();
    renderMarkers();
    selectZone(id, { animate: false, fly: false });
    if (lastSearchResult) showSearchVerdict(lastSearchResult);
  }

  function updateModel() {
    if (planning) planning.clearResult();
    Object.keys(weights).forEach((key) => {
      const val = Number($(`w-${key}`).value);
      weights[key] = val;
      syncSliderUI(key, val);
    });
    renderPriorityList();
    renderMarkers();
    renderPlacesGallery();
    if (planning) planning.refresh();
    if (selectedId) selectZone(selectedId, { animate: false, fly: false });
  }

  Object.keys(weights).forEach((key) => {
    syncSliderUI(key, weights[key]);
    $(`w-${key}`).addEventListener('input', updateModel);
  });

  $('reset-btn').addEventListener('click', () => {
    if (planning) planning.clearResult();
    const removedCount = simulated.size;
    [...simulated].forEach((id) => {
      map.removeLayer(virtualMarkers.get(id));
      map.removeLayer(virtualRings.get(id));
      virtualMarkers.delete(id);
      virtualRings.delete(id);
    });
    simulated.clear();
    selectedId = null;
    $('inspector-content').hidden = true;
    $('inspector-empty').hidden = false;
    updateCoverage();
    renderPriorityList();
    renderMarkers();
    renderPlacesGallery();
    if (lastSearchResult) showSearchVerdict(lastSearchResult);
    showToast(t().planner.toastReset(removedCount));
  });

  $('recommend-btn').addEventListener('click', () => {
    const candidates = CANDIDATE_ZONES
      .filter((z) => !simulated.has(z.id))
      .map((z) => ({ z, score: scoreDetails(z).score }))
      .sort((a, b) => b.score - a.score);
    if (candidates.length === 0) {
      showToast(t().planner.toastAllPlaced);
      return;
    }
    const best = candidates[0];
    selectZone(best.z.id, { animate: true, fly: true });
    showToast(t().planner.toastBest(zoneText(best.z.id).short, best.score));
  });

  /* =========================================================
     Smart Location Search (Known Zones + Stations + Nominatim)
     ========================================================= */
  function clearSearchPin() {
    if (searchPin) { map.removeLayer(searchPin); searchPin = null; }
    if (searchRing) { map.removeLayer(searchRing); searchRing = null; }
    lastSearchResult = null;
    $('search-verdict').hidden = true;
  }

  function showSearchVerdict(res) {
    lastSearchResult = res;
    const p = t().planner;
    const nearest = nearestStationInfo(res.lat, res.lng, false);
    const distKm = kmText(nearest.distance);
    const isCovered = nearest.distance <= radius();
    const {toward:windTo, alignment} = windRelationAt(res.lat,res.lng);
    const nearestName = !nearest.station ? "—" : nearest.station.isVirtual
      ? `${p.tooltipSim}: ${zoneText(nearest.station.id).short}`
      : stationText(nearest.station.id).name;

    const verdict = $('search-verdict');
    verdict.hidden = false;
    verdict.innerHTML = `
      <div class="verdict-head">
        <span class="verdict-title">${String(res.label).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}</span>
        <button type="button" class="verdict-close" id="verdict-close-btn" aria-label="${p.searchClose}">×</button>
      </div>
      <span class="verdict-pill ${isCovered ? 'covered' : 'gap'}">${isCovered ? p.searchCovered : p.searchGap}</span>
      <p class="verdict-facts">
        <strong>${p.searchDistance}:</strong> ${distKm}<br>
        <strong>${p.searchStation}:</strong> ${nearestName}<br>
        <strong>${p.searchWind}:</strong> ${alignment===null?'—':alignment >= 0.65 ? p.downwind : p.crosswind} (${windTo}°) · ${windDescription()}
      </p>
      <p class="verdict-honesty">${p.searchHonesty}</p>`;
    $('verdict-close-btn').addEventListener('click', clearSearchPin);
  }

  function dropCustomPin(lat, lng, label) {
    clearSearchPin();
    const pinColor = currentTheme === 'dark' ? '#c084fc' : '#7c3aed';
    searchPin = L.marker([lat, lng], {
      icon: markerIcon('search-pin', '', 22),
      zIndexOffset: 700
    }).addTo(map).bindTooltip(label, { direction: 'top', offset: [0, -10] });
    searchRing = L.circle([lat, lng], {
      radius: radius(),
      color: pinColor,
      weight: 2,
      dashArray: '6 6',
      fillColor: pinColor,
      fillOpacity: 0.08
    }).addTo(map);
    map.stop();
    map.invalidateSize({pan:false});
    map.setView([lat, lng], 14, {animate:false});
    showSearchVerdict({ lat, lng, label });
  }

  function renderSuggestions(query) {
    const sugBox = $('search-suggestions');
    const q = query.trim().toLowerCase();
    if (!q) {
      sugBox.hidden = true;
      return;
    }

    const items = [];
    CANDIDATE_ZONES.forEach((z) => {
      const en = I18N.en.zones[z.id];
      const bn = I18N.bn.zones[z.id];
      const hay = `${en.name} ${en.short} ${en.landmarks.join(' ')} ${bn.name} ${bn.short}`.toLowerCase();
      if (hay.includes(q)) {
        items.push({ type: 'zone', id: z.id, label: zoneText(z.id).name, tag: t().planner.unmonitored });
      }
    });
    (planning ? planning.inventory() : EXISTING_STATIONS).forEach((s) => {
      const en = I18N.en.stations[s.id];
      const bn = I18N.bn.stations[s.id];
      const hay = `${en.name} ${bn.name} ${s.id}`.toLowerCase();
      if (hay.includes(q)) {
        items.push({ type: 'station', id: s.id, lat: s.lat, lng: s.lng, label: stationText(s.id).name, tag: stationText(s.id).type });
      }
    });

    if (items.length === 0) {
      sugBox.hidden = true;
      return;
    }

    sugBox.hidden = false;
    sugBox.innerHTML = items.slice(0, 6).map((item) => `
      <button type="button" class="search-sug-item" data-type="${item.type}" data-id="${item.id}">
        <span>${item.label}</span>
        <span class="search-sug-tag">${item.tag}</span>
      </button>`).join('');

    sugBox.querySelectorAll('.search-sug-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        sugBox.hidden = true;
        if (btn.dataset.type === 'zone') {
          clearSearchPin();
          $('location-search-input').value = zoneText(btn.dataset.id).short;
          selectZone(btn.dataset.id, { animate: true, fly: true });
        } else {
          const st = (planning ? planning.inventory() : EXISTING_STATIONS).find((s) => s.id === btn.dataset.id);
          $('location-search-input').value = stationText(st.id).name;
          dropCustomPin(st.lat, st.lng, stationText(st.id).name);
        }
      });
    });
  }

  $('location-search-input').addEventListener('input', (e) => renderSuggestions(e.target.value));

  $('location-search-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const q = $('location-search-input').value.trim();
    if (!q) return;
    $('search-suggestions').hidden = true;

    const lower = q.toLowerCase();
    // 1. Check candidate zones first
    const matchedZone = CANDIDATE_ZONES.find((z) => {
      const en = I18N.en.zones[z.id];
      const bn = I18N.bn.zones[z.id];
      return `${en.name} ${en.short} ${bn.name} ${bn.short}`.toLowerCase().includes(lower);
    });
    if (matchedZone) {
      clearSearchPin();
      selectZone(matchedZone.id, { animate: true, fly: true });
      return;
    }

    // 2. Check existing stations
    const matchedStation = (planning ? planning.inventory() : EXISTING_STATIONS).find((s) => {
      const en = I18N.en.stations[s.id];
      const bn = I18N.bn.stations[s.id];
      return `${en.name} ${bn.name} ${s.id}`.toLowerCase().includes(lower);
    });
    if (matchedStation) {
      dropCustomPin(matchedStation.lat, matchedStation.lng, stationText(matchedStation.id).name);
      return;
    }

    // 3. Query OpenStreetMap Nominatim bounded around Haldia
    const verdict = $('search-verdict');
    verdict.hidden = false;
    verdict.innerHTML = `<p class="verdict-honesty">${t().planner.searchLoading}</p>`;
    try {
      const searchQ = encodeURIComponent(`${q}, Haldia, West Bengal`);
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&viewbox=87.98,22.14,88.22,21.97&bounded=1&q=${searchQ}`;
      const res = await fetch(url, {signal:AbortSignal.timeout(10000)});
      if (!res.ok) throw new Error('Search unavailable');
      const data = await res.json();
      if (!data.length) {
        verdict.innerHTML = `
          <div class="verdict-head">
            <p class="verdict-honesty">${t().planner.searchNoResult}</p>
            <button type="button" class="verdict-close" id="verdict-err-close">×</button>
          </div>`;
        $('verdict-err-close').addEventListener('click', () => { verdict.hidden = true; });
        return;
      }
      const hit = data[0];
      const shortName = hit.display_name.split(',').slice(0, 2).join(', ');
      dropCustomPin(parseFloat(hit.lat), parseFloat(hit.lon), shortName);
    } catch {
      verdict.innerHTML = `
        <div class="verdict-head">
          <p class="verdict-honesty">${t().planner.searchError}</p>
          <button type="button" class="verdict-close" id="verdict-err-close">×</button>
        </div>`;
      $('verdict-err-close').addEventListener('click', () => { verdict.hidden = true; });
    }
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.map-search-wrap')) {
      $('search-suggestions').hidden = true;
    }
  });

  /* =========================================================
     Neighbourhood Gallery & Spotlight Modal
     ========================================================= */
  function renderPlacesGallery() {
    const pl = t().places;
    const locale = currentLang === 'bn' ? 'bn-IN' : 'en-IN';
    const ranked = CANDIDATE_ZONES
      .map((zone) => ({ zone, score: scoreDetails(zone).score }))
      .sort((a, b) => b.score - a.score);

    $('places-grid').innerHTML = ranked.map(({ zone, score }) => {
      const zt = zoneText(zone.id);
      const media = ZONE_MEDIA[zone.id];
      const tier = tierFor(score, simulated.has(zone.id));
      const dist = kmText(nearestDistance(zone),1);
      return `
        <button type="button" class="place-card" data-open-place="${zone.id}">
          <div class="place-photo">
            <img src="${media.image}" alt="${zt.name}" loading="lazy">
            <span class="tier-chip" data-tier="${tier.key}">${tier.label}</span>
            <span class="photo-badge">${media.isExact ? pl.exactBadge : pl.repBadge}</span>
          </div>
          <div class="place-body">
            <h3>${zt.short}</h3>
            <p class="place-tagline">${zt.tagline}</p>
            <div class="place-meta-row">
              <span>${pl.nearestLabel}: <strong>${dist}</strong></span>
              <span class="place-score-num" data-tier="${tier.key}">${score ?? '—'}/100</span>
            </div>
          </div>
        </button>`;
    }).join('');

    $('places-grid').querySelectorAll('[data-open-place]').forEach((btn) => {
      btn.addEventListener('click', () => openPlaceModal(btn.dataset.openPlace));
    });

    $('stations-grid').innerHTML = EXISTING_STATIONS.map((station) => {
      const st = stationText(station.id);
      return `
        <article class="station-card">
          <img src="${STATION_MEDIA[station.id]}" alt="${st.name}" loading="lazy">
          <div class="station-card-body">
            <span class="station-card-type">${st.type}</span>
            <h3>${st.name}</h3>
            <span class="station-card-rad">${pl.radiusLabel}: ${kmText(radius(),1)}</span>
          </div>
        </article>`;
    }).join('');
  }

  function openPlaceModal(id) {
    const zone = CANDIDATE_ZONES.find((z) => z.id === id);
    if (!zone) return;
    const zt = zoneText(id);
    const pl = t().places;
    const media = ZONE_MEDIA[id];
    const credit = PHOTO_CREDITS.find((c) => c.file === media.creditKey);
    const { score, alignment, windTo } = scoreDetails(zone);
    const tier = tierFor(score, simulated.has(id));
    const locale = currentLang === 'bn' ? 'bn-IN' : 'en-IN';

    $('place-modal-body').innerHTML = `
      <div class="modal-hero">
        <img src="${media.image}" alt="${zt.name}">
        <span class="photo-badge">${media.isExact ? pl.exactBadge : pl.repBadge}</span>
      </div>
      <div class="modal-body">
        <span class="tier-chip" data-tier="${tier.key}">${tier.label} · ${score ?? '—'}/100</span>
        <h2 id="place-modal-title">${zt.name}</h2>
        <p class="modal-story-text">${zt.story}</p>
        <div class="modal-facts">
          <div class="modal-fact"><span>${pl.nearestLabel}</span><strong>${kmText(nearestDistance(zone))}</strong></div>
          <div class="modal-fact"><span>${pl.popLabel}</span><strong>${populationText(zone,locale)}</strong></div>
          <div class="modal-fact"><span>${pl.modalWind}</span><strong>${alignment===null?'—':alignment >= 0.65 ? t().planner.downwind : t().planner.crosswind} · ${windTo}° · ${windDescription()}</strong></div>
          <div class="modal-fact"><span>${pl.modalLand}</span><strong>${zt.landUse}</strong></div>
        </div>
        <ul class="landmark-chips">${zt.landmarks.map((l) => `<li>${l}</li>`).join('')}</ul>
        <div class="callout-actions">
          <button type="button" class="btn btn-primary" id="modal-go-map">${pl.modalOpenMap}</button>
        </div>
        <p class="modal-credit">${pl.modalSimNote}</p>
        ${credit ? `<p class="modal-credit">${credit.author} · ${credit.license} (Wikimedia Commons)</p>` : ''}
      </div>`;

    $('place-modal').hidden = false;
    $('modal-go-map').addEventListener('click', () => {
      $('place-modal').hidden = true;
      navigate('planner');
      setTimeout(() => selectZone(id, { animate: true, fly: true }), 120);
    });
  }

  $('modal-close-btn').addEventListener('click', () => { $('place-modal').hidden = true; });
  $('place-modal').addEventListener('click', (e) => {
    if (e.target === $('place-modal')) $('place-modal').hidden = true;
  });

  function renderCredits() {
    $('photo-credits-list').innerHTML = PHOTO_CREDITS.map((c) => `
      <div class="credit-card">
        <img src="assets/${c.file}" alt="${currentLang === 'bn' ? c.labelBn : c.labelEn}" loading="lazy">
        <div>
          <strong>${currentLang === 'bn' ? c.labelBn : c.labelEn}</strong>
          <span>${c.author} · ${c.license}</span>
        </div>
      </div>`).join('');
  }

  /* =========================================================
     Wind Badge (Open-Meteo + Offline Fallback)
     ========================================================= */
  function updateWindBadge() {
    const badge = $('wind-badge');
    const c = t().cover;
    const windTo = (wind.direction + 180) % 360;
    const status=windDisplayStatus();
    badge.classList.toggle('is-live', windLoaded && status==='modelled');
    badge.classList.toggle('is-fallback', windLoaded && status!=='modelled');
    const arrow = badge.querySelector('.wind-arrow');
    if (arrow) arrow.style.transform = `rotate(${windTo}deg)`;
    const label = badge.querySelector('.wind-label');
    if (!windLoaded) {
      label.textContent = c.liveWindLoading;
      return;
    }
    const prefix = c.windStatus[status];
    label.textContent = `${prefix} · ${wind.speed} km/h · ${c.from} ${compass(wind.direction)}`;
    badge.title = `${windDescription()} · ${c.toward} ${windTo}° ${compass(windTo)}`;
  }

  function windDisplayStatus() {
    if (!windIsLive || windAt===null) return 'assumed';
    const status=A.weatherStatus({time:windAt/1000,wind_speed_10m:wind.speed,wind_direction_10m:wind.direction}).status;
    return status==='unavailable'?'stale':status;
  }
  function windDescription() {
    const c=t().cover, status=windDisplayStatus();
    const time=windAt===null?'':new Intl.DateTimeFormat(currentLang==='bn'?'bn-IN':'en-IN',{
      timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'}).format(windAt)+' IST';
    return [c.windStatus[status],`${wind.speed} km/h · ${c.from} ${wind.direction}°`,time].filter(Boolean).join(' · ');
  }

  async function loadWind() {
    try {
      const response = await fetch('https://api.open-meteo.com/v1/forecast?latitude=22.0630&longitude=88.1050&current=wind_speed_10m,wind_direction_10m&wind_speed_unit=kmh&timeformat=unixtime', {signal:AbortSignal.timeout(10000)});
      if (!response.ok) throw new Error('Wind unavailable');
      const current = A.weatherStatus((await response.json()).current);
      if (current.status==='unavailable') throw new Error('Invalid wind');
      wind = {speed:current.speed,direction:current.direction};
      windAt = current.at;
      windIsLive = true;
    } catch {
      wind = { ...WIND_FALLBACK };
      windIsLive = false;
      windAt = null;
    }
    windLoaded = true;
    updateWindBadge();
    renderPriorityList();
    renderMarkers();
    renderPlacesGallery();
    if (selectedId) selectZone(selectedId, { animate: true, fly: false });
    if (lastSearchResult) showSearchVerdict(lastSearchResult);
  }

  /* =========================================================
     Inbuilt Help Desk / FAQ Chatbot (Bilingual EN / BN)
     ========================================================= */
  function appendHelpMessage(text, sender = 'bot', action = null) {
    const box = $('help-messages');
    const div = document.createElement('div');
    div.className = `help-msg ${sender}`;
    div.textContent = text;
    if (action) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'help-action-btn';
      btn.textContent = action.label;
      btn.addEventListener('click', () => runHelpAction(action));
      div.appendChild(document.createElement('br'));
      div.appendChild(btn);
    }
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  function runHelpAction(action) {
    if (action.type === 'route') {
      navigate(action.value);
      toggleHelp(false);
    } else if (action.type === 'zone') {
      navigate('planner');
      toggleHelp(false);
      setTimeout(() => selectZone(action.value, { animate: true, fly: true }), 140);
    } else if (action.type === 'search') {
      navigate('planner');
      toggleHelp(false);
      setTimeout(() => $('location-search-input').focus(), 200);
    } else if (action.type === 'lang') {
      setLanguage(currentLang === 'en' ? 'bn' : 'en');
    }
  }

  function renderHelpUI() {
    const h = t().help;
    const chips = $('help-chips');
    chips.innerHTML = h.faqs.map((faq) => `
      <button type="button" class="help-chip" data-faq="${faq.id}">${faq.q}</button>`).join('');
    chips.querySelectorAll('[data-faq]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const faq = h.faqs.find((f) => f.id === btn.dataset.faq);
        if (!faq) return;
        appendHelpMessage(faq.q, 'user');
        setTimeout(() => appendHelpMessage(faq.a, 'bot', faq.action), 180);
      });
    });

    if (!helpInitialized) {
      $('help-messages').innerHTML = '';
      appendHelpMessage(h.welcome, 'bot');
      helpInitialized = true;
    }
  }

  function answerHelpQuery(query) {
    const h = t().help;
    const q = query.trim().toLowerCase();
    if (!q) return;
    appendHelpMessage(query, 'user');

    if (q.includes('photo') || q.includes('image') || q.includes('picture') || q.includes('credit') || q.includes('ছবি')) {
      setTimeout(() => appendHelpMessage(h.photoAnswer, 'bot', h.photoAction), 200);
      return;
    }

    let matchedFaq = null;
    for (const rule of h.keywords) {
      if (rule.match.some((kw) => q.includes(kw))) {
        matchedFaq = h.faqs.find((f) => f.id === rule.faqId);
        break;
      }
    }
    setTimeout(() => {
      if (matchedFaq) {
        appendHelpMessage(matchedFaq.a, 'bot', matchedFaq.action);
      } else {
        appendHelpMessage(h.fallback, 'bot');
      }
    }, 200);
  }

  function toggleHelp(forceOpen) {
    const drawer = $('help-drawer');
    const isOpen = typeof forceOpen === 'boolean' ? forceOpen : drawer.hidden;
    drawer.hidden = !isOpen;
    $('help-toggle').setAttribute('aria-expanded', String(isOpen));
    if (isOpen) renderHelpUI();
  }

  $('help-toggle').addEventListener('click', () => toggleHelp());
  $('help-close').addEventListener('click', () => toggleHelp(false));
  $('help-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = $('help-input').value;
    if (!val.trim()) return;
    $('help-input').value = '';
    answerHelpQuery(val);
  });

  /* =========================================================
     Theme Toggle (Light default / Dark graphite)
     ========================================================= */
  function setTheme(theme) {
    currentTheme = theme;
    localStorage.setItem('airtrace_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#111619' : '#faf7f2');
    $('theme-toggle').setAttribute('aria-label', theme === 'dark' ? t().nav.themeLight : t().nav.themeDark);
    $('theme-toggle').setAttribute('title', theme === 'dark' ? t().nav.themeLight : t().nav.themeDark);

    // Swap street map tiles automatically if user is viewing a street map
    if (map.hasLayer(lightStreet) && theme === 'dark') {
      map.removeLayer(lightStreet);
      darkStreet.addTo(map);
    } else if (map.hasLayer(darkStreet) && theme === 'light') {
      map.removeLayer(darkStreet);
      lightStreet.addTo(map);
    }

    renderStationsOnMap();
    if (lastSearchResult) {
      dropCustomPin(lastSearchResult.lat, lastSearchResult.lng, lastSearchResult.label);
    }
    virtualRings.forEach((ring) => {
      const col = theme === 'dark' ? '#769eff' : '#2c5be0';
      ring.setStyle({ color: col, fillColor: col });
    });
  }

  $('theme-toggle').addEventListener('click', () => setTheme(currentTheme === 'light' ? 'dark' : 'light'));

  /* =========================================================
     Language Toggle (English default / Bengali বাংলা)
     ========================================================= */
  function setLanguage(lang) {
    currentLang = lang;
    if (planning) planning.setLanguage(lang);
    if (spatial) spatial.setLanguage(lang);
    localStorage.setItem('airtrace_lang', lang);
    document.documentElement.lang = lang;
    document.title = t().pageTitle;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const val = getNested(t(), el.dataset.i18n);
      if (typeof val === 'string') el.textContent = val;
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const val = getNested(t(), el.dataset.i18nPlaceholder);
      if (typeof val === 'string') el.setAttribute('placeholder', val);
    });

    $('lang-toggle').textContent = t().nav.langToggle;
    $('lang-toggle').setAttribute('aria-label', lang === 'en' ? 'Switch language to Bengali' : 'Switch language to English');

    buildLayerControl();
    updateWindBadge();
    updateCoverage();
    renderStationsOnMap();
    renderPriorityList();
    renderMarkers();
    renderPlacesGallery();
    renderCredits();
    if (selectedId) selectZone(selectedId, { animate: true, fly: false });
    if (lastSearchResult) showSearchVerdict(lastSearchResult);

    // Reset help desk greeting in new language
    helpInitialized = false;
    if (!$('help-drawer').hidden) renderHelpUI();
  }

  $('lang-toggle').addEventListener('click', () => setLanguage(currentLang === 'en' ? 'bn' : 'en'));

  /* =========================================================
     Multi-page Hash Routing
     ========================================================= */
  const ROUTES = ['cover', 'story', 'places', 'planner', 'about'];

  function navigate(route, updateHash = true) {
    if (!ROUTES.includes(route)) route = 'cover';
    activeRoute = route;

    ROUTES.forEach((r) => {
      const view = $(`view-${r}`);
      const isActive = r === route;
      view.hidden = !isActive;
      view.classList.toggle('active', isActive);
    });

    document.querySelectorAll('[data-route]').forEach((link) => {
      if (link.classList.contains('nav-link') || link.classList.contains('mobile-nav-link')) {
        link.classList.toggle('active', link.dataset.route === route);
      }
    });

    $('site-header').classList.toggle('over-cover', route === 'cover');
    document.body.classList.toggle('on-planner', route === 'planner');
    $('mobile-nav').hidden = true;
    $('mobile-menu-btn').setAttribute('aria-expanded', 'false');

    if (updateHash) {
      const nextHash = route === 'cover' ? '#/' : `#/${route}`;
      if (window.location.hash !== nextHash) window.location.hash = nextHash;
    }

    window.scrollTo({ top: 0, behavior: 'auto' });

    if (route === 'planner') {
      map.invalidateSize({pan:false});
      if (spatial) spatial.onShow();
      setTimeout(() => map.invalidateSize(), 80);
    }
  }

  function routeFromHash() {
    const raw = (window.location.hash || '#/').replace(/^#\/?/, '').split('?')[0];
    return ROUTES.includes(raw) ? raw : 'cover';
  }

  document.querySelectorAll('a[data-route]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      navigate(a.dataset.route);
    });
  });

  window.addEventListener('hashchange', () => navigate(routeFromHash(), false));

  $('mobile-menu-btn').addEventListener('click', () => {
    const open = $('mobile-nav').hidden;
    $('mobile-nav').hidden = !open;
    $('mobile-menu-btn').setAttribute('aria-expanded', String(open));
  });

  window.addEventListener('resize', () => {
    if (activeRoute === 'planner') map.invalidateSize();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!$('place-modal').hidden) $('place-modal').hidden = true;
      else if (!$('help-drawer').hidden) toggleHelp(false);
    }
  });

  /* =========================================================
     Initialize App
     ========================================================= */
  planning = AirtracePlanningUI({
    priorityWeights: () => ({distance:weights.distance,population:weights.population,
      activity:weights.wind,sensitivity:weights.vulnerability}),
    quality,
    refreshInspector: () => { if (selectedId) selectZone(selectedId); },
    resetPriority: () => {
      for (const [key,value] of Object.entries({distance:35,population:25,wind:20,vulnerability:20})) $('w-'+key).value=value;
      updateModel();
    },
    setPriority: (key,value) => {
      const id={distance:'distance',population:'population',activity:'wind',sensitivity:'vulnerability'}[key];
      if (id) { $('w-'+id).value=value; updateModel(); }
    },
    selected: () => [...simulated],
    layers: layers => {
      for (const [key,visible] of Object.entries(layers))
        map.getContainer().classList.toggle('hide-'+key,!visible);
    },
    inspect: id => selectZone(id, {animate:true, fly:true}),
    apply: ids => {
      [...simulated].filter(id=>!ids.includes(id)).forEach(toggleSensor);
      ids.filter(id=>!simulated.has(id)).forEach(toggleSensor);
      updateCoverage();
    },
    changed: () => {
      [...simulated].forEach(toggleSensor);
      renderStationsOnMap(); updateCoverage(); renderPriorityList(); renderMarkers(); renderPlacesGallery();
      if (selectedId) selectZone(selectedId);
    }
  });
  planning.setLanguage(currentLang);
  spatial = AirtraceSpatialUI(map);
  setTheme(currentTheme);
  setLanguage(currentLang);
  navigate(routeFromHash(), false);
  loadWind();
  setInterval(() => {
    if (!windLoaded) return;
    updateWindBadge();
    if (selectedId) selectZone(selectedId);
    if (lastSearchResult) showSearchVerdict(lastSearchResult);
  },60000);
})();
