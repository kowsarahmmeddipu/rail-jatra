/* Rail Jatra — Modular Driving Physics & Traction System
 * Simulates a 15-coach Bangladesh Railway broad-gauge diesel-electric train
 * with smooth throttle ramp, air-brake pressure, speed-tapered traction,
 * aerodynamic drag, and rolling resistance.
 */
(function () {
  const MAX_SPEED = 33.0; // ~118.8 km/h
  const state = {
    throttle: 0,     // 0..1 smooth throttle lever position
    brake: 0,        // 0..1 smooth air-brake pipe application
    notch: 0,        // 0..8 discrete diesel-electric notch
    speedLimit: 33.0
  };

  function reset() {
    state.throttle = 0;
    state.brake = 0;
    state.notch = 0;
    state.speedLimit = MAX_SPEED;
  }

  /**
   * Advance train velocity by dt seconds.
   * @param {number} v current speed (m/s)
   * @param {number} dt delta time (s)
   * @param {object} inp { go: boolean, br: boolean, blocked: boolean }
   * @param {object} opts { maxSpeed, onBridge, nearStation }
   * @returns {number} updated speed (m/s)
   */
  function step(v, dt, inp, opts = {}) {
    const maxS = opts.maxSpeed || MAX_SPEED;
    const brkMult = opts.brakeMult || 1.0;
    const hasThrHold = typeof inp.thrHold === 'number' && !inp.blocked;
    const hasBrkHold = typeof inp.brkHold === 'number';
    const wantThr = inp.blocked ? 0 : (inp.go ? 1 : (hasThrHold ? Math.max(0, Math.min(1, inp.thrHold)) : 0));
    const wantBrk = inp.br ? 1 : (hasBrkHold ? Math.max(0, Math.min(1, inp.brkHold)) : 0);

    // Gradual diesel throttle & pneumatic air-brake ramps
    state.throttle += (wantThr - state.throttle) * Math.min(1, dt * (inp.go || inp.blocked ? 1.85 : 2.8));
    state.brake += (wantBrk - state.brake) * Math.min(1, dt * (inp.br ? 3.4 : 4.2));
    state.notch = Math.round(state.throttle * 8);

    // Gentle speed limit hint (station approach / bridge)
    state.speedLimit = opts.onBridge ? (opts.bridgeLimit || 22.0) : (opts.nearStation ? 18.0 : maxS);

    const r = v / maxS;
    const rollingDrag = 0.045 + 0.18 * r * r;
    const tractiveAccel = 1.95 * (1 - 0.55 * r) * state.throttle;
    const brakeDecel = 4.2 * brkMult * state.brake;

    // Expose legacy debug mirrors used by cab gauges & levers
    window._thr = state.throttle;
    window._brk = state.brake;

    return Math.max(0, Math.min(maxS, v + (tractiveAccel - brakeDecel - rollingDrag) * dt));
  }

  window.RailPhysics = { state, reset, step, MAX_SPEED };
})();
