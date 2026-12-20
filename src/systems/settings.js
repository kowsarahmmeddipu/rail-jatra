/* Rail Jatra — Persistent Settings & Quality Profiles (localStorage safe) */
(function () {
  const KEY = 'rail_jatra_settings_v1';
  const PRESETS = {
    low:  { label: 'লো',     dpr: 1.0,  shadow: false, bloom: false, exposure: 1.05 },
    med:  { label: 'মিডিয়াম', dpr: 1.5,  shadow: true,  bloom: true,  exposure: 1.03 },
    high: { label: 'হাই',    dpr: 2.0,  shadow: true,  bloom: true,  exposure: 1.03 }
  };
  const ORDER = ['low', 'med', 'high'];

  let data = { quality: 'high', bestScore: 0 };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && typeof saved === 'object') {
      if (PRESETS[saved.quality]) data.quality = saved.quality;
      if (typeof saved.bestScore === 'number') data.bestScore = saved.bestScore;
    }
  } catch (_) {}

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (_) {}
  }

  function applyQuality(renderer, pp, sun) {
    const p = PRESETS[data.quality] || PRESETS.high;
    if (renderer) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, p.dpr));
      renderer.shadowMap.enabled = p.shadow;
      renderer.toneMappingExposure = p.exposure;
    }
    if (sun) sun.castShadow = p.shadow;
    if (pp && pp.bloom) pp.bloom.enabled = p.bloom;
    return p;
  }

  function cycleQuality(renderer, pp, sun) {
    const idx = ORDER.indexOf(data.quality);
    data.quality = ORDER[(idx + 1) % ORDER.length];
    save();
    return applyQuality(renderer, pp, sun);
  }

  function recordScore(score) {
    if (score > data.bestScore) {
      data.bestScore = Math.round(score);
      save();
      return true;
    }
    return false;
  }

  window.RailSettings = { data, PRESETS, applyQuality, cycleQuality, recordScore };
})();
