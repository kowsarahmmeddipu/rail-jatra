/* Data-driven loader for Rail Jatra.
 * Reads JSON files from data/ when served over http(s)://,
 * and falls back to window.RAIL_DATA (data/fallback.js) on file://.
 */
(function () {
  function hydrate(raw) {
    const stnObj = raw.stations.stations;
    const STN = {};
    const RK = {};
    const STN_SIDE = {};
    for (const [code, info] of Object.entries(stnObj)) {
      STN[code] = [info.bn, info.en];
      RK[code] = info.km;
      STN_SIDE[code] = info.side === -1 ? -1 : 1;
    }
    const ALL_STN = Object.keys(RK).sort((a, b) => RK[a] - RK[b]);
    const RB = raw.stations.bearingPerKm;
    const TRAINS = raw.trains.trains;
    const TOD_INFO = TRAINS.map(t => t.tod);
    const ZN = raw.zones.zones.map(z => [
      z.fromKm,
      typeof z.haze === 'string' ? parseInt(z.haze, 16) : z.haze,
      z.fogFar,
      typeof z.groundColor === 'string' ? parseInt(z.groundColor, 16) : z.groundColor,
      z.densities
    ]);
    const LOCOS = raw.locos;
    return { STN, RK, STN_SIDE, ALL_STN, RB, TRAINS, TOD_INFO, ZN, LOCOS, raw };
  }

  window.loadRailData = async function () {
    if (location.protocol === 'http:' || location.protocol === 'https:') {
      try {
        const [stations, trains, zones, locos] = await Promise.all([
          fetch('data/stations.json').then(r => r.json()),
          fetch('data/trains.json').then(r => r.json()),
          fetch('data/zones.json').then(r => r.json()),
          fetch('data/locos.json').then(r => r.json())
        ]);
        window.RAIL_DATA = { stations, trains, zones, locos };
      } catch (err) {
        console.warn('Could not fetch data/*.json, using fallback:', err);
      }
    }
    return hydrate(window.RAIL_DATA);
  };

  window.HYDRATED_RAIL_DATA = window.RAIL_DATA ? hydrate(window.RAIL_DATA) : null;
})();
