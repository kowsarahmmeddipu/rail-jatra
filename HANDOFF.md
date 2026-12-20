# রেলযাত্রা (Rail Jatra): Project Handoff

Date: 20 Dec 2026. State: **v0.30** (Station stop stars `★★★` + smooth braking bonus + persistent best score; v0.29 seamless PBR grass/soil terrain replacing polka dots; v0.28 glass tower reflections + flyover PBR concrete; v0.27 olive-grey diesel cab interior + analog needle gauge + wipers; v0.26 `settings.js`, v0.25 `physics.js`, v0.24 Modular/Data-Driven/PBR/Bloom). Earlier **v0.23** (cab first-person view + get off the train and walk the station, see 4e). Before that **v0.22** (real Kamalapur station model from the owner's SketchUp file added; see 4d). Before that v0.21 (real recorded railway audio integrated: CC0 Nathan P5 diesel air horn, CC BY 4.0 EMD G26C Class 664 diesel-electric locomotive engine, CC0 train running/wheel clack/rusty brake squeal/crossing bell in `d:\Rail jatra\sounds\` + `sounds/pack.js` for both `https://` and `file://` playback, automatic RMS steady-loop & blast/hit slicing with crossfaded seamless loops and speed/throttle DSP; laptop/PC only).

## 0b. Modularization & Realism Update (v0.24 — 20 Dec 2026)

- **Backup:** Full original single-file saved as `index.legacy.html`.
- **Modular structure:**
  - `index.html` (18.7 KB shell), `css/style.css`, `src/game.js`, `src/dataLoader.js`, `src/core/graphics.js`
  - `assets/models/kamlapur_packed.js` (extracted 1.56 MB Kamalapur mesh data), `assets/models/rickshaw.glb` (5.53 MB), `assets/models/locomotive.glb` (20.38 MB, full 81m consist), `tools/dae_to_glb.py` (SketchUp DAE -> GLB converter)
  - `assets/textures/`: 11 seamless 512×512 PBR textures (`ballast_*`, `embankment_*`, `sleeper_*`, `rail_rust_*`, `platform_*` with albedo/normal/roughness maps)
  - `data/`: `stations.json` (38 stations + OSM alignment), `trains.json` (4 trains), `zones.json` (10 zones), `locos.json` (loco 6602 spec), `fallback.js` (for `file://` compatibility)
  - `start-server.bat`: launches `python -m http.server 8080` so PBR textures, GLB models, and live `data/*.json` load cleanly.
- **Graphics & Physics:**
  - `src/core/graphics.js`: `createPBRMaterial()`, `loadModel()` (GLB/GLTF & DAE), `initPostProcessing()` (Three.js r128 `EffectComposer` + dynamic day/night `UnrealBloomPass` with safe fallback).
  - Dusty lower-contrast ballast PBR, weathered concrete Kamalapur platform PBR, aged matte Kamalapur canopy (`0xdcd6cb`), narrow-viewport `#top-ui` overlap fix.
  - Real 3D Bangladeshi Rickshaw (`assets/models/rickshaw.glb`) placed on the **level crossing road (`cr`)** (removed from Kamalapur platform per owner feedback).
  - Smooth 15-coach diesel-electric inertia physics (`window._thr`, `window._brk`, speed-tapered traction & drag) wired to cab levers and instrument panel.
- **Browser verified:** Checked at `http://localhost:8080/` — HTTP 200 across all assets, 0 console errors, PBR ballast/rails/sleepers crisp and visible.

**Upload to the new chat together:** this file and `rail-jatra.html` (current game source, about 54 KB). If available, also the 4 locomotive reference screenshots (not attached in the last chat) and photos of Kamalapur station (requested, not yet received).

Current artifact: https://claude.ai/artifact/HPtMdRPfEzVrMhfgwbfT1U (private; the previous link 6G9LwGh87yzL7uVbnWVFjJ could no longer be updated). Older links could not be updated from a new chat; if this one fails too, publish a new one.

## 0. Paste this as the first message in the new chat

> আমি একটা প্রজেক্ট চালিয়ে যাচ্ছি: ‘রেলযাত্রা’, বাংলাদেশ রেলওয়ে থিমের ৩ডি ট্রেন সিমুলেটর (সিঙ্গেল HTML + Three.js)। সাথে HANDOFF.md আর rail-jatra.html দিলাম। আগে HANDOFF.md পুরোটা পড়ো, তারপর গেমের কোড বুঝে নাও। আমার সাথে বাংলায় কথা বলবে, উত্তর ছোট রাখবে। ছোট ছোট ধাপে কাজ করবে, প্রতি ধাপের পর গেম যেন চালু থাকে। আমার লিমিট কম, তাই টোকেন বাঁচিয়ে কাজ করবে। পরের ধাপ: আমি গেম চালিয়ে যে সমস্যা বলব সেটা ঠিক করো, তারপর ড্রাইভিং মডেল (রোডম্যাপের ৩ নম্বর)।

## 1. What this is

- A 3D train-driving game: blue Bangladesh Railway locomotive **6602** with 15 green coaches, running the Silkcity Express route from Dhaka (Kamalapur) to Rajshahi. Stop on the yellow mark at each station, obey the signal, honk at cows.
- Single self-contained HTML. Three.js **r128** from cdnjs, Google Fonts (Hind Siliguri, Tiro Bangla). No build step. Textures are canvas-generated; the only image is the developer logo (base64 in CSS). All audio is synthesised with WebAudio.
- Plan: a series, with more locomotive classes chosen at "কমলাপুর ডিপো" (locked slots on the welcome screen).

## 2. Visual targets (from the original reference screenshots)

- **Loco:** royal-blue body, tan stripe on long hood and cab, lower blue band with fine vertical seams, white handrails at two heights, dark louvres near the top, two radiator fans on a black housing at the rear, brown exhaust mid-roof, black hatch near the cab, orange beacon, cab with small window + large window + door, white "৬৬০২" with a smaller line under it, red end beams with black couplers/buffers, black bogies with white coil springs, black fuel tank.
- **Wheels:** silver rounded rim and flange, black disc with round bolt studs and hub.
- **Track:** rusty brown rails, light-grey concrete sleepers, speckled grey ballast.

## 3. Owner and working style

- Bengali speaker (Dhaka). Always reply in Bengali, short and friendly. Messages are voice-dictated, so infer intent.
- Wants it to look **like real life** (real station, real route) and professionally designed.
- Gives one step at a time. Has limited usage, so keep work lean.
- Laptop/PC only: no effort on phone layouts or phone performance.
- After every task, hand over both files: the updated `rail-jatra.html` and the updated `HANDOFF.md` (the owner calls it the "header file").

## 4. Current state

Carried over from v0.3: detailed loco (number plate "৬৬০২" + "বিজি-০২", a guess), wheels and bogies, track, paddy-field ground, sky, fog, trees and palms, 15 coaches, X-ray view (key X), 4 cycling camera views (key C).

Added since:
- **Splash** (`#sp0`, 2.8 s) with the developer logo, then the ticket welcome screen. Logo also at the ticket bottom with the placeholder text "নির্মাতা প্রতিষ্ঠান". The ticket has a 7-point route line and the subtitle "সিল্কসিটি এক্সপ্রেস (৭৫৩), ঢাকা থেকে রাজশাহী".
- **Train picker (v0.8):** all 4 use loco 6602; each has its own stops, arrival times, off day and a name board on the coaches. Banalata stops only at Biman Bandar, then Rajshahi (real train continues to Chapainawabganj; the game ends at Rajshahi). Madhumati is left out because it runs via Padma Bridge.
- **Kamalapur start:** train stands at the platform. Simplified model of the real station: 3×11 pointed-arch concrete parasol shells on slim columns, low blocks under the roof, large Bangla/English sign. Built from text descriptions, not photos.
- **Real route**, 14 stations: কমলাপুর, বিমানবন্দর, জয়দেবপুর, মির্জাপুর, টাঙ্গাইল, ইব্রাহিমাবাদ, শহীদ এম. মনসুর আলী, জামতৈল, উল্লাপাড়া, বড়াল ব্রিজ, চাটমোহর, ঈশ্বরদী বাইপাস, আব্দুলপুর, রাজশাহী. HUD shows the next station with its timetable time (2:30 to 8:20 pm, static text, not a game clock).
- **Jamuna rail bridge** (simplified steel truss over water, 800 m) between Ibrahimabad and Monsur Ali.
- **Signals:** top bar `#sig` with a lamp-post icon and countdown, plus a trackside 3D signal. Red: dwell (start 5 s, station 3 s, after hitting a cow 3 s) and journey end. Yellow: cow ahead or approaching the mark. Green: go.
- **Sound:** engine, wheel clatter, brake hiss, air horn, green-signal chime, mute button. Suspends when the tab is hidden.

## 4b. Environment and stations (v0.11-v0.12)

- Regional zones by km along the real route: `ZN` rows = [from km, haze colour, fog far, ground colour, densities], `ZX` = extra densities (same row order). Ten zones: Dhaka city, Tongi-Gazipur industrial, Sal forest (to Mirzapur), Tangail villages, Jamuna sand, Sirajganj floodplain, Chalan beel, Ishwardi, Natore mango belt, Rajshahi. `zat(km)`, `zenv(dt)` (fog, sky tint, ground repaint via `zpaint`, clouds, treeline ring), `zok(t,s)` (zone density x village clustering `zv`).
- Recycled props live in `trees` (period 900 m, window -350..+550 m). `zprop(type,group,x0,x1,n)` wraps each copy with a random yaw and scale. House variety: `zhouse()` (tin gable, thatched hip roof, pucca flat roof, haystack), shanties, windowed towers with per-building texture repeat, mosques, bamboo, mango trees, pylons, poles with wires.
- Stations: `zdress(code)` is called from `next()` and rebuilds a seeded per-station set on `stn` (`zd` group): building, large name board on the roof, lamps, benches, passengers, bazaar shops; footbridge at big stations (jo ta is ab ra ma). Props are hidden around the platform area.
- Station architecture is generic, not from photos. Kamalapur (`home`) is unchanged.

## 4c. Graphics passes 1 & 2 (v0.13–v0.14)

- **Renderer & PBR:** `sRGBEncoding`, `ACESFilmicToneMapping` (exposure 0.98), toned-down procedural equirectangular `PMREMGenerator` environment reflections (`S.environment`, `envMapIntensity` ~0.28–0.32 on painted surfaces and 0.9 on bare steel/rims), `MeshStandardMaterial` across `mat()`/`tex()` with higher painted roughness (`0.7–0.74`) and deeper loco/coach colors (`#183899`, `#1d7537`) to avoid washed-out specular glare. Expanded `sun.shadow.camera` (`±44` m) with shadows enabled on `stn`, `home`, `br`, and `cow`, plus `S.fog.near = S.fog.far * 0.42`.
- **Time-of-day sky & night lighting:** `zenv()` reads `clock()` to drive sun angle/color (day, golden hour, night moonlight), sun disc + halo, moon disc, fading starfield (`starM`), cloud/horizon tint, and dusk/night lights: locomotive `SpotLight` (`headSpot`) + additive headlight beam cones (`beamMat`), glowing cab/coach/Kamalapur windows (`cabEmT`, `coachEmT`, `winEmT`), pulsing roof beacon (`beaconMat`), and station lamp light cones + `PointLight`s (`stnLight`, `homeLight`).
- **Locomotive, track, water & cow:** Dynamic pooled exhaust smoke (`smokePuffs`) reacting to throttle (`K.go`) and speed; 512×512 organic paddy field texture (`fld`/`zpaint`) and raised track embankment under ballast; scrolling ripple `bumpMap` water (`waterTex`, `zwm`) shared by ponds and the Jamuna river; Jamuna bridge (`br`) river piers, deck guardrails, and overhead cross-bracing; detailed cow with animated trotting legs (`cowLegs`) when scared.
- **Scenery & stations (v0.14):** Multi-cluster canopies for `trees` and mango (`mg`); arching 2-segment fronds + coconuts on `palms`; denser banana (`bn`) and bamboo (`bb`); corrugated tin texture (`tinM`), doors/windows, and front verandas on `zhouse()`; richer window texture (`zbw`) on buildings; trackside yellow-black km posts (`pl`); tiled platforms with trackside yellow safety stripe (`platTop`, `kmFloor`), slatted benches, and multi-part passengers (`zdress`).
- **Details, level crossings & weather (v0.15):** Shared `addLamp()`, `addBench()`, `addPax()` helpers used by both `zdress()` and Kamalapur (`home`) plus a hanging route board; loco 6602 cab wipers, side mirrors, air-brake hoses; coach roof vents, gangway vestibules, and glowing red tail lamps (`tailLampM`) on the 15th coach; reusable 3D level crossing (`cr`) with boom gates, blinking red warning lights (`crLightM`), guard hut, waiting green CNG & rickshaw; flock of 8 flying egrets (`birdList`); dynamic slanted rain streaks (`rain`) in Sirajganj–Chalan Beel zones.
- **Clearance, terrain relief & realistic trees (v0.16):** `zprop()` now computes exact horizontal `Box3` radius (`rad`) so houses, factories (`fa`), kilns (`ki`), and buildings (`bd`) always clear the track by ≥11 m (`t.visible` also uses `r` near stations, Kamalapur, bridge, and crossings). Added `bentProfile()` sloped railway embankment + borrow ditches + trapezoidal ballast bed, `1024×1024` irregular paddy fields with matching `512×512` `bumpMap` (`fldBump`), low grassy field mounds, embankment shrubs, Jamuna sandy riverbanks, perturbed `IcosahedronGeometry` canopies with `leafTex` + `barkM` branched trunks, and curved feathered-leaflet palms (`palmTex`, `frondG`).
- **Authentic Dhaka–Rajshahi scenery (v0.17):** Tuned `ZN`/`ZX` per-km zones (Dhaka urban, Tongi–Gazipur industrial, Bhawal red laterite soil `0x9c6c46`, Tangail villages, Jamuna sandbars with white `kf` kashful, Sirajganj/Chalan Beel wetlands with floating wooden boats + reeds on `po` ponds, Ishwardi town, Natore mango orchards, Rajshahi city). Upgraded `bd` (balconies, boundary walls, shopfronts, water tanks), `sh` (slanted tin & coloured tarpaulin awnings), `tw` (red-white telecom towers with beacon), `fa` (sawtooth roof + gatehouse), `ki` (brick stacks), and `zhouse()` (raised earthen plinth `ভিটা`, L-shaped courtyard homestead compounds `বাড়ি`, bamboo fences, haystacks, and roadside tea stalls).
- **Dhaka GTA-style corridor overhaul (v0.18):** Researched real Kamalapur–Tejgaon–Banani–Airport corridor. Added reflective Tejgaon/Banani glass corporate towers (`glassM`), night-lit city windows (`zbwEm`), glowing Bangla rooftop billboards (`bbMats`), distant high-rise skyline ring (`cityM`), concrete railway boundary walls (`wl`), Kamalapur Track 2 with 3 parked green coaches (`home`), 4 concrete overhead flyovers (`fly` at km 1.4/5.8/10.6/15.2) with 10 animated vehicles (`flyCars`), ascending passenger jet near Airport (`jet`), and speed-reactive camera FOV + subtle rail micro-shake.
- **HUD reorganization & terrain realism fix (v0.19):** Replaced cluttered top/bottom HUD boxes with a 3-zone frosted-glass layout (`#top-ui` with Next Station + Stop Distance left, compact `#sig` center, Time + Score + Camera/X-ray/Mute `#utils` right), GTA-style bottom-left `#map-wrap` radar, floating `#msg` pill, and bottom-right `#dock` with live SVG `#sp-arc` speedometer + Brake/Throttle/Horn pedals with keycaps. Replaced the `8×8` tile-grid ground (`fld`/`fldBump`/`zpaint`) with organic radial grass/soil patches and matching `24×24` (`50m`) world-locked texture coordinates, gave Dhaka urban zones realistic green-earth verges (`0x647252`), added dark asphalt + concrete sidewalk pads under `bd` buildings with weathered facade tones, replaced `34m` rigid wall planks with `9.5m` segmented pillared brick/concrete boundary walls (`wl`), and added flyover clearance (`flyS`) in `trees` visibility.
- **Realistic WebAudio sound engine (v0.20):** Upgraded `audio()`, `sound()`, and `horn()` with a master `DynamicsCompressorNode`, procedural stereo outdoor `ConvolverNode` reverb, pink-noise buffer (`pnb`), rhythmic V12 diesel chug (`lfo` modulating both amplitude and resonant `lowpass`), turbocharger spool (`tb`), exhaust rumble (`exg`), speed-scaled rolling rail roar (`rlg`) with Jamuna steel bridge boom, 4-beat bogie joint impacts (`[0, 1.45, 5.2, 6.65]`), low-speed brake shoe squeal (`sqg`) + pneumatic `airRelease()`, multi-chime `PeriodicWave` air horn (`293.7/295.4/370/440 Hz` with air-rush & pitch scoop), level-crossing warning bell, rain ambience (`rng`), and cow `moo()`.
- **Real recorded railway sounds (v0.21):** Downloaded genuine recordings into `sounds/` (`horn_p5.ogg` CC0 Nathan P5 horn, `engine_664.ogg` CC BY 4.0 Work With Sounds / Technical Museum of Slovenia EMD 664 diesel-electric loco, `run.mp3` CC0 Red Library train running, `clack.mp3` & `brake.mp3` CC0 SSE Library wheel clacks & rusty brake squeal, `bell.mp3` CC0 Gold Tape crossing bell) + `sounds/pack.js` (base64 bundle so both `https://` and `file://` work with zero CORS issues). Added client-side PCM scanners (`findSteadyLoop`, `makeLoop`, `findBlasts`, `findHits`) in `index.html` to extract seamless crossfaded loops and crisp horn/clack/bell slices driven by throttle, speed, and Jamuna bridge acoustics, keeping WebAudio synth as instant fallback.

## 4d. Real Kamalapur model (v0.22)

- Source: owner's `kamlapur.skp` (SketchUp 2026, unreadable here) exported as `model.dae` (31 MB, 4.8M triangles, inches, Z-up). Only 274k triangles are unique; the rest are repeated components, so it is packed with instancing.
- Contents: 3 groups of barrel-vault platform canopies (18 m wide, 9 m track gaps), pillars/beams, the terminal building and a tree garden behind it. The model is about 160 x 900 m and 18 m tall. The two heavy blocks (3M triangles) are the trees (32k triangles each), replaced by simple procedural trees (trunk + 3 leaf clumps) at the same positions; trees near the track end are skipped.
- Packing (script `pack.py`, not shipped): axis map model(x,y,z) -> game(x = -(x+21.5), y = z, z = y+15), crease-angle normals, geometries with 8+ instances become `InstancedMesh`, the rest are baked into one mesh. Binary blob (about 0.57 MB) is base64 in the constant inside the Kamalapur block of `start()` (`KM`, `KB`, `KT`). About 150k triangles on screen.
- Placement in `home` coordinates (local z 0 = loco stop mark): main track x=0 runs in the gap between the first two canopy groups; platform slabs (18 x 450 m) under the canopies at x = -13.5, 13.5, 40.5; Track 2 with 4 parked coaches moved to x=27. Old parasol shells, columns and low blocks were removed, and so were the generic platform, red roof, poles, sign and flag that `home` inherits from `stn` (only stop marks and signal are kept), so only the real model remains. Lamps, benches, passengers, route board and the big name sign were moved to fit. Scenery props are hidden in x -32..140, z -910..40 (relative to the mark) while d < 500.
- **Not checked visually** (no browser here): check canopy height vs loco/coaches, sign and board positions, night lighting under the canopy, frame rate near Kamalapur, track end vs terminal building, shadows.
- Open: model is all white (single material); add colours or textures if wanted. The "Chris" human figure was left out.

## 4e. Cab view and walking (v0.23)

- **Cab view = view 5, now the default.** `C` cycles 5 → 0 → 1 → 2 → 3 (`VO` array). Camera sits at `EYE` (-0.55, 3.5, 5.3) in the driver's seat, FOV 66, near plane 0.12 (0.5 elsewhere). Mouse drag turns the head (`lkY`, `lkP`, limits ±2.4 / -0.7..0.8) and eases back to centre when released. Slight speed-based shake.
- **Cab interior** (`cabIn` group, built before `smokeGrp`): floor, ceiling, side walls with window openings, rear wall with door, front wall with two windshield openings, desk, seat, throttle and brake levers (`lvT`, `lvB`, animate with W / S), live instrument panel (`cabCv` canvas, `cabDraw()` every 110 ms: speed arc and number, throttle/brake bars, next station and distance), night cab light (`cabLight`). `cabUpd(now)` runs each frame. The exterior cab box is single-sided, so the interior walls are separate boxes. Headlight housings in front of the windshield are in `cabHide` and are hidden in cab view.
- **Get off / on:** key `F` or the green `#wk` button in the top-right utils ("🚶 নামুন (F)"). Allowed only when stopped (v < 0.05) and near a stop station (`walkCtx()`: Kamalapur `home` while d < 60, otherwise `stn` within 45 m of the mark). The player appears on the platform beside the cab, facing the train. While walking: W A S D / arrows (up/down move, left/right turn), mouse drag or pointer lock to look, Shift to run, H horn. Boarding: press `F` within about 6 m of the loco door (|x| < 6.5, z -2..14), otherwise a hint is shown. Throttle and brake are disabled while walking (`body.walk` dims the pedals) and the game clock `el` is paused. `walkOff(true)` is called from `resetGame`.
- **Walking physics (simple):** state `walk, wx, wz, wy, lkY, lkP`; `WC` holds per-station platform rectangles (`pl`, height 0.9 m), bounds (`bd`) and obstacle rectangles (`ob`) in the station's local frame (`wg.worldToLocal`). Ground off the platform is 0.12 m (track bed). The train is a blocking box (|x| < 2, z < 9.5). Passengers are circles via `userData.pax` (filled in `addPax`, reset in `zdressTo`). Generic station: platform x 2.4..6.4, z -108..8, bounds x -7..8 (building wall at x 8.5). Kamalapur: platforms x -22.5..-4.5, 4.5..22.5, 31.5..49.5, z -435..15, parked coaches blocked.
- **Tested only in Node with a stubbed DOM and renderer** (three 0.128): default cab camera position, get-off at Kamalapur and at Biman Bandar (after driving there with a controller), platform height, wall/train collision, boarding back. **Not checked visually.** Check first: cab interior proportions and colours (windshield, dashboard, whether the nose top blocks the view), headlight housings hidden, instrument panel text, platform spawn point, Kamalapur canopy pillars (no collision, you can walk through them), footbridge columns at big stations (only one is a collider), night lighting inside the cab, frame rate.
- Ideas: walk inside the coaches, ticket counter and station building interiors, footsteps sound, collision for Kamalapur pillars, a visible driver figure when seen from outside, getting off on the other side.

## 5. Code map (inside `start()` in the last `<script>`)

Metres. `train` stays at the origin facing +z; the world moves. `d` = distance travelled; an object at distance X sits at z = X − d.

- Helpers: `mat`, `tex`, `box`, `cyl`, `add`, `plane`, `prism`, `label`, `font`, `dot`, `bogie`.
- Route data (top level, before `start()`): `STN` (stations), `TRAINS` (stops as 'code h:mm' pairs, 24 h), `route(i)` gives `names,en,times,run,END,JAMUNA`; `showTrain()` updates the ticket; `apply()` (set inside `start()`) reloads the route. Also `signTex(i)`, `next()`, `paintSide(name)`.
- Gap between marks: `(run*SPH − 20)*25` m, at least 600 (1300 on the Jamuna segment). `GM[k]` = game distance of stop k.
- Track: `lay()` builds the path table (2 m steps); `sample`, `pose(s,l)`, `place`; `track()` bends the `bent()` meshes, sleepers and coaches when `d` changes; `map()`, `kmAt`.
- Clock: `el` (play seconds), `clock()`, `hm()`, `late()`.
- `stn` = the reused station; `home` = its clone at Kamalapur plus the hall (shown while d < 500). `br`, `bs` = bridge. `L` = signal lamp materials (shared by `stn` and `home`).
- State: `d, v, score, n, mark, done, wait, tot, cowAt, cowX, scared, warned, view, playing`.
- Functions: `signal()` and `sound()` run every frame; `audio()`, `tone()`, `chime()`, `horn()`.
- Constants: max 33 m/s, accel 1.8, brake −4, coast −0.05; stop within ±15 m scores `100 − 4·|left|`; overshoot past 25 m −30; cow 75% (never on the bridge), horn works within 180 m; hit −20.

## 6. Verification status

- Run only in Node with a stubbed DOM and renderer (three@0.128.0). v0.9: all 4 trains ran without errors. v0.10: only Silkcity, with an autopilot; first 3 stations arrived within 1–3 clock minutes of timetable.
- **Nothing since v0.8 has been checked visually (v0.11–v0.21).** Check first: real recorded engine/horn/clack/brake/bell audio playback & loop smoothness (`sounds/pack.js` + `sounds/`), new frosted-glass HUD layout & speedometer arc, organic terrain without tile grid, segmented walls & urban asphalt lots around Dhaka buildings, flyovers + moving traffic, Kamalapur Track 2 parked coaches, Airport jet, zero buildings touching track, day-to-night lighting.

## 7. Open questions for the owner

1. Developer company name, to replace "নির্মাতা প্রতিষ্ঠান".
2. The logo glyph looks like Korean Hangul "갇". Mentioned once, no reply.
3. Photos of Kamalapur station (front and platform) to match it properly.
4. Confirm the small text under 6602, the engine series and depot names.
5. Blender/GLB models later for more realism?
6. Photos or references of the real stations (building style, colours, footbridges) to replace the generic per-station dressing.

## 8. Roadmap (approved order)

1. Welcome screen: done. Still to add: loading bar with tips, pause menu, per-station results (stars, time, brake smoothness).
2. Sound: done. Optional: Bangla announcements (SpeechSynthesis), birds and wind.
3. **Driving model (next):** notch throttle and brake lever, 15-coach inertia, gradients, speed-limit boards, red-signal penalty, level crossings, timetable scoring. Basic signals, a game clock and an early/late message exist.
4. Cab view: done in v0.23 (first-person cab, live gauges, levers, camera shake). Still to add: notch throttle, wipers, brake gauge needle.
5. Environment (regional daytime scenery done in v0.11-v0.12): evening to night (fits the 2:30 to 8:20 timetable), fog, rain, village details. Jamuna bridge exists in basic form.
6. Career mode with save (localStorage in try/catch), stars, unlockable engines, quality setting.
7. `buildLoco(spec)` refactor so new engine classes can be added at the depot.

## 9. Sources used

- Stops and timetables (third-party): https://www.trainjatri.com/trains/silkcity-express , /padma-express , /dhumketu-express , /banalata-express
- Route length 343 km: https://en.prothomalo.com/bangladesh/Non-stop-train-service-on-Dhaka-Rajshahi-route
- Kamalapur design (Daniel Dunham and Robert Boughey): https://www.tbsnews.net/node/184351

- Rail geometry: https://github.com/chayanforyou/live_train_tracking_flutter_demo (`assets/geo/rail_graph_v1.json`, labelled OpenStreetMap, ODbL: keep the attribution). Direct OSM access was not possible from the sandbox.

## 10. Working notes

- Keep it one self-contained HTML file; external scripts only from cdnjs/jsDelivr, styles only from Google Fonts. No `alert/confirm/prompt`. Keep the viewport meta, safe-area padding and `claude:search` meta.
- When printing the file, strip the long base64 logo string first. Use Python, not `cut -c` (it splits Bengali characters).
- Bengali letters such as য় and ড় can be encoded two ways, so anchor replacements on ASCII text where possible.
- Make targeted edits, not full rewrites.

