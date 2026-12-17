/* ==========================================================================
   Chapter 03 — Design Workflows (Slides 09–10)
   Slide 09: Developer Dashboard Lighting Studio (View Dropdown, 0% Light Fix,
             Scroll-Isolated 15+ Grid, Subtle Film Grain, Architecture-Only Poster)
   Slide 10: Midtown Modernism 5-Card Live 3D (Continuous Post-Drag Orbit) +
             Expanded 24-Hour Timelapse Card (Seamless Periodic Midnight Loop)
   ========================================================================== */
(function () {
  'use strict';

  function iconSvg(name, size) {
    return typeof window.dwIcon === 'function' ? window.dwIcon(name, size || 14) : '';
  }

  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function getBundle() {
    return (typeof window !== 'undefined' && window.DW_NYC_MODELS) || { order: [], buildings: {}, materials: [] };
  }

  function getOrderedBuildings() {
    var b = getBundle();
    return (b.order || []).map(function (id) { return b.buildings[id]; }).filter(Boolean);
  }

  function normalizeBuildingId(raw) {
    if (!raw) return null;
    var s = String(raw).toLowerCase().trim();
    var bundle = getBundle();
    if (bundle.buildings && bundle.buildings[s]) return s;
    if (s.indexOf('lever') !== -1) return 'lever-house';
    if (s.indexOf('seagram') !== -1) return 'seagram';
    if (s.indexOf('cbs') !== -1) return 'cbs-building';
    if (s.indexOf('345') !== -1) return '345-park';
    if (s.indexOf('601') !== -1 || s.indexOf('lex') !== -1) return '601-lexington';
    return null;
  }

  function tabLabelForBuilding(b) {
    if (!b) return '';
    return b.id === '601-lexington' ? '601 Lexington' : b.name;
  }

  function formatClock(hoursFloat) {
    var raw = Number(hoursFloat);
    if (!isFinite(raw)) raw = 12;
    var wrapped = ((raw % 24) + 24) % 24;
    var totalMins = Math.round(wrapped * 60) % 1440;
    var hh = Math.floor(totalMins / 60) % 24;
    var mm = totalMins % 60;
    return (hh < 10 ? '0' + hh : String(hh)) + ':' + (mm < 10 ? '0' + mm : String(mm));
  }

  function formatTimePhase(hoursFloat) {
    var h = ((Number(hoursFloat) % 24) + 24) % 24;
    if (h >= 8.0 && h < 16.5) return 'Daylight';
    if (h >= 16.5 && h < 19.5) return 'Occupied offices';
    if (h >= 19.5 && h < 22.0) return 'Dusk';
    if (h >= 5.25 && h < 8.0) return 'Morning light';
    return 'Late night';
  }

  function formatLightDescriptor(lightPct) {
    var p = Number(lightPct);
    if (!isFinite(p)) p = 50;
    if (p < 25) return 'Soft diffuse';
    if (p < 55) return 'Balanced side';
    if (p < 80) return 'Raking oblique';
    return 'Grazing relief';
  }

  function viewShortLabel(viewId) {
    if (viewId === 'closeup') return 'Facade close-up';
    if (viewId === 'oblique') return 'Low oblique';
    return 'Plaza & street';
  }

  /* ------------------------------------------------------------------------
     Persistent Chapter 03 State
     ------------------------------------------------------------------------ */
  var INITIAL_VARIATIONS = [
    { id: 'var-1',  buildingId: 'lever-house',   viewId: 'plaza',   timeHours: 9.5,   lightPct: 64 },
    { id: 'var-2',  buildingId: 'lever-house',   viewId: 'closeup', timeHours: 16.25, lightPct: 78 },
    { id: 'var-3',  buildingId: 'lever-house',   viewId: 'oblique', timeHours: 19.75, lightPct: 56 },
    { id: 'var-4',  buildingId: 'seagram',       viewId: 'plaza',   timeHours: 17.5,  lightPct: 74 },
    { id: 'var-5',  buildingId: 'seagram',       viewId: 'closeup', timeHours: 15.75, lightPct: 86 },
    { id: 'var-6',  buildingId: 'seagram',       viewId: 'oblique', timeHours: 20.25, lightPct: 62 },
    { id: 'var-7',  buildingId: 'cbs-building',  viewId: 'plaza',   timeHours: 10.25, lightPct: 70 },
    { id: 'var-8',  buildingId: 'cbs-building',  viewId: 'closeup', timeHours: 16.75, lightPct: 88 },
    { id: 'var-9',  buildingId: 'cbs-building',  viewId: 'oblique', timeHours: 20.5,  lightPct: 58 },
    { id: 'var-10', buildingId: '345-park',      viewId: 'plaza',   timeHours: 16.5,  lightPct: 72 },
    { id: 'var-11', buildingId: '345-park',      viewId: 'closeup', timeHours: 11.0,  lightPct: 80 },
    { id: 'var-12', buildingId: '345-park',      viewId: 'oblique', timeHours: 19.85, lightPct: 66 },
    { id: 'var-13', buildingId: '601-lexington', viewId: 'plaza',   timeHours: 16.0,  lightPct: 76 },
    { id: 'var-14', buildingId: '601-lexington', viewId: 'closeup', timeHours: 13.5,  lightPct: 82 },
    { id: 'var-15', buildingId: '601-lexington', viewId: 'oblique', timeHours: 21.0,  lightPct: 60 }
  ];

  function createChapterState() {
    var bundle = getBundle();
    var order = ['lever-house', 'seagram', 'cbs-building', '345-park', '601-lexington'];
    var variations = INITIAL_VARIATIONS.map(function (v, idx) {
      return {
        id: v.id,
        seq: idx + 1,
        buildingId: v.buildingId,
        viewId: v.viewId,
        timeHours: v.timeHours,
        lightPct: v.lightPct,
        isCopy: false
      };
    });

    var appliedByBuilding = {
      'lever-house':   { sourceVarId: 'var-1',  buildingId: 'lever-house',   viewId: 'plaza', timeHours: 9.5,   lightPct: 64 },
      'seagram':       { sourceVarId: 'var-4',  buildingId: 'seagram',       viewId: 'plaza', timeHours: 17.5,  lightPct: 74 },
      'cbs-building':  { sourceVarId: 'var-7',  buildingId: 'cbs-building',  viewId: 'plaza', timeHours: 10.25, lightPct: 70 },
      '345-park':      { sourceVarId: 'var-10', buildingId: '345-park',      viewId: 'plaza', timeHours: 16.5,  lightPct: 72 },
      '601-lexington': { sourceVarId: 'var-13', buildingId: '601-lexington', viewId: 'plaza', timeHours: 16.0,  lightPct: 76 }
    };

    var draftByBuilding = {};
    var yawByBuilding = {};
    for (var i = 0; i < order.length; i++) {
      var id = order[i];
      var ap = appliedByBuilding[id];
      var b = (bundle.buildings && bundle.buildings[id]) || {};
      draftByBuilding[id] = { sourceVarId: ap.sourceVarId, viewId: ap.viewId, timeHours: ap.timeHours, lightPct: ap.lightPct };
      yawByBuilding[id] = typeof b.defaultYawDeg === 'number' ? b.defaultYawDeg : -28;
    }

    return {
      studioMode: 'workspace',
      studioBuilding: 'seagram',
      draftByBuilding: draftByBuilding,
      variations: variations,
      nextVarSeq: variations.length + 1,
      appliedByBuilding: appliedByBuilding,
      posterBuilding: 'seagram',
      posterHideType: false,
      renderMode: 'shaded',
      yawByBuilding: yawByBuilding,
      expandedBuilding: null,
      timelapseHours: 19.5
    };
  }

  var STATE = createChapterState();

  /* ------------------------------------------------------------------------
     Mathematically C1-Periodic 24-Hour Atmosphere & Window Occupancy Curve
     f(0.00) === f(24.00) across light direction, occupancy, window glow & sky!
     ------------------------------------------------------------------------ */
  function smoothstep(e0, e1, x) {
    var u = clamp((x - e0) / (e1 - e0), 0, 1);
    return u * u * (3 - 2 * u);
  }

  function circDist24(t, center) {
    var d = Math.abs(t - center) % 24;
    return d > 12 ? 24 - d : d;
  }

  function computeAtmosphere(timeHours, lightPct, isBackdropEnabled, theme) {
    var t = ((Number(timeHours) % 24) + 24) % 24;
    var numLight = Number(lightPct);
    var lp = clamp((isFinite(numLight) ? numLight : 65) / 100, 0, 1);

    /* Day factor: 0 from 20:36..05:00, smooth rise & fall -> identically 0 at t=0 and t=24 */
    var dawnRise = smoothstep(5.0, 8.2, t);
    var duskFall = 1.0 - smoothstep(16.6, 20.6, t);
    var dayLevel = dawnRise * duskFall;

    /* Periodic Gaussian warm/twilight peaks using circular distance on 24h ring */
    var dMorn = circDist24(t, 6.6);
    var dEven = circDist24(t, 18.2);
    var dTwil = circDist24(t, 20.0);
    var morningWarm = Math.exp(-(dMorn * dMorn) / (1.35 * 1.35));
    var eveningWarm = Math.exp(-(dEven * dEven) / (1.55 * 1.55));
    var golden = clamp(morningWarm * 0.7 + eveningWarm, 0, 1);
    var twilight = Math.exp(-(dTwil * dTwil) / (1.4 * 1.4));

    /* Periodic NYC Office Window Occupancy across midnight (zero discontinuity at 00:00/24:00!) */
    /* Work hours ramp up 15:12..17:36, peak through 20:48, then decay smoothly across 24:00 until 03:45 */
    var since152 = ((t - 15.2) % 24 + 24) % 24; /* 0 at 15:12, 8.8 at 24:00, 12.6 at 03:48 */
    var eveningRise = smoothstep(0.0, 2.4, since152);
    var midnightDecay = 1.0 - smoothstep(5.6, 12.6, since152);
    var eveningWave = (since152 <= 13.0) ? (eveningRise * midnightDecay) : 0.0;

    var earlyArrival = smoothstep(5.8, 7.6, t) * (1.0 - smoothstep(8.2, 9.8, t)) * 0.22;
    var daytimeBase = smoothstep(7.8, 9.2, t) * (1.0 - smoothstep(15.0, 16.2, t)) * 0.05;

    var occFrac = clamp(0.09 + 0.75 * eveningWave + earlyArrival + daytimeBase, 0.09, 0.86);

    /* Window glow gain: smooth across midnight */
    var afternoonBoost = (since152 <= 12.0)
      ? (smoothstep(0.8, 3.2, since152) * (1.0 - smoothstep(7.0, 11.5, since152)) * 0.34)
      : 0.0;
    var nightVisibility = 1.0 - dayLevel * 0.88;
    var windowGain = clamp(nightVisibility * 1.02 + afternoonBoost, 0.09, 1.18);
    var lobbyGain = clamp(0.18 + (1.0 - dayLevel) * 0.88, 0.18, 1.05);

    /* Periodic Sun/Moon Azimuth: -sin(2*pi*t/24) is -1.12 at 06:00 (East), 0 at 12:00 (South),
       +1.12 at 18:00 (West), and 0 at BOTH 00:00 and 24:00 (North/Midnight) — zero midnight snap! */
    var azBase = -Math.sin((t / 24.0) * Math.PI * 2.0) * 1.12;
    var azOffset = (lp - 0.5) * 1.75;
    var az = azBase + azOffset;
    var elev = (0.16 + 0.62 * dayLevel) + (1.0 - lp) * 0.22;
    var lx = -Math.sin(az) * Math.cos(elev);
    var ly = Math.sin(elev);
    var lz = Math.cos(az) * Math.cos(elev);
    var lLen = Math.hypot(lx, ly, lz) || 1;
    lx /= lLen; ly /= lLen; lz /= lLen;

    /* Light slider (0%..100%) drives directional contrast cleanly all the way down to 0% */
    var keyIntensity = (0.14 + 0.86 * dayLevel) * (0.18 + 1.12 * lp) + (1.0 - dayLevel) * (0.08 + 0.42 * lp);
    var ambIntensity = (0.18 + 0.30 * dayLevel) * (1.22 - 0.46 * lp) + (1.0 - dayLevel) * 0.14;
    if (!isBackdropEnabled && theme === 'light') ambIntensity *= 1.08;

    var sunR = 0.62 + 0.38 * dayLevel + 0.24 * golden;
    var sunG = 0.66 + 0.28 * dayLevel + 0.04 * golden - 0.06 * twilight;
    var sunB = 0.82 + 0.12 * dayLevel - 0.22 * golden + 0.08 * twilight;

    var skyTopR = 0.045 + 0.22 * dayLevel + 0.05 * golden + 0.03 * twilight;
    var skyTopG = 0.065 + 0.34 * dayLevel + 0.02 * golden + 0.05 * twilight;
    var skyTopB = 0.115 + 0.47 * dayLevel - 0.04 * golden + 0.12 * twilight;

    var skyHorR = 0.085 + 0.44 * dayLevel + 0.34 * golden + 0.08 * twilight;
    var skyHorG = 0.105 + 0.46 * dayLevel + 0.15 * golden + 0.07 * twilight;
    var skyHorB = 0.165 + 0.49 * dayLevel - 0.10 * golden + 0.16 * twilight;

    return {
      dayLevel: dayLevel,
      occFrac: occFrac,
      windowGain: windowGain,
      lobbyGain: lobbyGain,
      lightDir: [lx, ly, lz],
      keyIntensity: keyIntensity,
      ambIntensity: ambIntensity,
      sunTint: [sunR, sunG, sunB],
      skyTop: [clamp(skyTopR, 0, 1), clamp(skyTopG, 0, 1), clamp(skyTopB, 0, 1)],
      skyHor: [clamp(skyHorR, 0, 1), clamp(skyHorG, 0, 1), clamp(skyHorB, 0, 1)]
    };
  }

  /* ------------------------------------------------------------------------
     Camera Matrix Builders
     ------------------------------------------------------------------------ */
  function buildPerspectiveMVP(camPos, target, fovDeg, aspect, near, far) {
    var safeAspect = Math.max(aspect || 1.5, 0.45);
    var fx = target[0] - camPos[0], fy = target[1] - camPos[1], fz = target[2] - camPos[2];
    var fl = Math.hypot(fx, fy, fz) || 1;
    fx /= fl; fy /= fl; fz /= fl;

    var rx = -fz, ry = 0, rz = fx;
    var rl = Math.hypot(rx, ry, rz) || 1;
    rx /= rl; rz /= rl;

    var ux = ry * fz - rz * fy;
    var uy = rz * fx - rx * fz;
    var uz = rx * fy - ry * fx;

    var fovyRad = (fovDeg || 38) * Math.PI / 180;
    var focal = 1.0 / Math.tan(fovyRad * 0.5);
    var nf = 1.0 / (near - far);

    var p00 = focal / safeAspect;
    var p11 = focal;
    var p22 = (far + near) * nf;
    var p23 = -1.0;
    var p32 = (2.0 * far * near) * nf;

    var tx = -(rx * camPos[0] + ry * camPos[1] + rz * camPos[2]);
    var ty = -(ux * camPos[0] + uy * camPos[1] + uz * camPos[2]);
    var tz = -(-fx * camPos[0] - fy * camPos[1] - fz * camPos[2]);

    return {
      mvp: new Float32Array([
        p00 * rx, p11 * ux, p22 * (-fx), p23 * (-fx),
        p00 * ry, p11 * uy, p22 * (-fy), p23 * (-fy),
        p00 * rz, p11 * uz, p22 * (-fz), p23 * (-fz),
        p00 * tx, p11 * ty, p22 * tz + p32, p23 * tz
      ]),
      camPos: camPos,
      rx: rx, ry: ry, rz: rz,
      ux: ux, uy: uy, uz: uz,
      fx: fx, fy: fy, fz: fz,
      focal: focal,
      aspect: safeAspect
    };
  }

  function buildFixedViewCamera(bldg, viewId, aspect) {
    var views = (bldg && bldg.fixedViews) || [];
    var chosen = views[0];
    for (var i = 0; i < views.length; i++) {
      if (views[i].id === viewId) chosen = views[i];
    }
    if (!chosen) chosen = { eye: [-56, 18, 86], target: [0, 42, 0], fovDeg: 39 };
    var safeAspect = Math.max(aspect || 1.6, 0.55);
    var fov = chosen.fovDeg;
    if (safeAspect < 1.25) fov = Math.min(60, fov * (1.26 / Math.max(safeAspect, 0.72)));
    var cam = buildPerspectiveMVP(chosen.eye, chosen.target, fov, safeAspect, 8.0, 1400.0);
    cam.maxY = bldg.mesh.bounds.max[1];
    cam.minY = bldg.mesh.bounds.min[1];
    return cam;
  }

  function buildTurntableCamera(mesh, aspect, isTrueScale, viewportHeight) {
    var safeAspect = Math.max(aspect || 0.75, 0.35);
    var minY, maxY, midY, camDist, fitHalfH, pitchRad;

    if (isTrueScale) {
      minY = -3.4;
      maxY = 280.0;
      var corridorSpan = maxY - minY;
      midY = 128.0;
      pitchRad = 9.5 * Math.PI / 180;
      camDist = 560.0;
      fitHalfH = Math.max(corridorSpan * 0.585, 44.0 / safeAspect);
    } else {
      minY = mesh.bounds.min[1];
      maxY = mesh.bounds.max[1];
      var hSpan = maxY - minY;
      var wSpan = Math.hypot(mesh.bounds.max[0] - mesh.bounds.min[0], mesh.bounds.max[2] - mesh.bounds.min[2]);
      midY = minY + hSpan * 0.475;
      pitchRad = 13.0 * Math.PI / 180;
      // Leave room around the model for the two floating control bars.
      var usableHeight = 1 - Math.min(0.46, 102 / Math.max(viewportHeight, 1));
      fitHalfH = Math.max(hSpan * 0.58 / usableHeight, (wSpan * 0.58) / safeAspect);
      camDist = clamp(Math.max(hSpan, wSpan, 95) * 2.45, 190, 620);
    }

    var camPos = [0, midY + Math.sin(pitchRad) * camDist, Math.cos(pitchRad) * camDist];
    var fovyDeg = (2.0 * Math.atan(fitHalfH / camDist)) * 180 / Math.PI;
    var cam = buildPerspectiveMVP(camPos, [0, midY, 0], fovyDeg, safeAspect, 8.0, 1400.0);
    cam.maxY = mesh.bounds.max[1];
    cam.minY = mesh.bounds.min[1];
    return cam;
  }

  /* ------------------------------------------------------------------------
     WebGL + 2D Fallback Architectural Engine with Stable Photographic Film Grain
     ------------------------------------------------------------------------ */
  function createNycEngine(canvas, opts) {
    var options = opts || {};
    var bundle = getBundle();
    var gl = null;
    var ctx2d = null;
    var skyProg = null;
    var triProg = null;
    var lineProg = null;
    var skyVBO = null;
    var bufferCache = {};
    var destroyed = false;
    var grainStrength = typeof options.filmGrain === 'number' ? options.filmGrain : 0.0;

    try {
      var glAttrs = {
        alpha: !options.drawSkyBackdrop,
        antialias: true,
        depth: true,
        premultipliedAlpha: false,
        preserveDrawingBuffer: !!options.preserveDrawingBuffer
      };
      gl = canvas.getContext('webgl', glAttrs) || canvas.getContext('experimental-webgl', glAttrs);
    } catch (err) { gl = null; }

    function compileShader(type, src) {
      var sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    }

    function linkProgram(vsSrc, fsSrc) {
      var vs = compileShader(gl.VERTEX_SHADER, vsSrc);
      var fs = compileShader(gl.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) return null;
      var p = gl.createProgram();
      gl.attachShader(p, vs);
      gl.attachShader(p, fs);
      gl.linkProgram(p);
      return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
    }

    if (gl) {
      var vsSky = [
        'attribute vec2 aQuad;',
        'varying vec2 vUv;',
        'void main() {',
        '  vUv = aQuad * 0.5 + 0.5;',
        '  gl_Position = vec4(aQuad, 0.999, 1.0);',
        '}'
      ].join('\n');

      var fsSky = [
        'precision highp float;',
        'varying vec2 vUv;',
        'uniform vec3 uSkyTop;',
        'uniform vec3 uSkyHor;',
        'uniform float uDayLevel;',
        'uniform float uGrain;',
        'float grainHash(vec2 p) {',
        '  vec3 p3 = fract(vec3(p.xyx) * 0.1031);',
        '  p3 += dot(p3, p3.yzx + 33.33);',
        '  return fract((p3.x + p3.y) * p3.z);',
        '}',
        'void main() {',
        '  float t = pow(clamp(vUv.y, 0.0, 1.0), 0.78);',
        '  vec3 col = mix(uSkyHor, uSkyTop, t);',
        '  float groundBand = 1.0 - smoothstep(0.0, 0.24, vUv.y);',
        '  vec3 groundTint = mix(vec3(0.05, 0.06, 0.085), vec3(0.17, 0.19, 0.22), uDayLevel);',
        '  col = mix(col, groundTint, groundBand * 0.65);',
        '  if (uGrain > 0.0) {',
        '    float n = (grainHash(floor(gl_FragCoord.xy)) + grainHash(floor(gl_FragCoord.xy * 0.5 + 17.0))) * 0.5 - 0.5;',
        '    col += vec3(n * uGrain);',
        '  }',
        '  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);',
        '}'
      ].join('\n');

      var vsTri = [
        'attribute vec3 aPos;',
        'attribute vec3 aNorm;',
        'attribute vec3 aCol;',
        'attribute vec2 aMat;',
        'uniform mat4 uMVP;',
        'uniform float uCosY;',
        'uniform float uSinY;',
        'varying vec3 vWorld;',
        'varying vec3 vNorm;',
        'varying vec3 vLocal;',
        'varying vec3 vLocalNorm;',
        'varying vec3 vCol;',
        'varying vec2 vMat;',
        'void main() {',
        '  vec3 wp = vec3(aPos.x * uCosY + aPos.z * uSinY, aPos.y, -aPos.x * uSinY + aPos.z * uCosY);',
        '  vec3 wn = vec3(aNorm.x * uCosY + aNorm.z * uSinY, aNorm.y, -aNorm.x * uSinY + aNorm.z * uCosY);',
        '  vWorld = wp;',
        '  vNorm = normalize(wn);',
        '  vLocal = aPos;',
        '  vLocalNorm = aNorm;',
        '  vCol = aCol;',
        '  vMat = aMat;',
        '  gl_Position = uMVP * vec4(wp, 1.0);',
        '}'
      ].join('\n');

      var fsTri = [
        'precision highp float;',
        'varying vec3 vWorld;',
        'varying vec3 vNorm;',
        'varying vec3 vLocal;',
        'varying vec3 vLocalNorm;',
        'varying vec3 vCol;',
        'varying vec2 vMat;',
        'uniform vec3 uCamPos;',
        'uniform float uMaxY;',
        'uniform float uMode;',
        'uniform vec3 uLightDir;',
        'uniform float uKeyInt;',
        'uniform float uAmbInt;',
        'uniform vec3 uSunTint;',
        'uniform vec3 uSkyTop;',
        'uniform vec3 uSkyHor;',
        'uniform float uDayLevel;',
        'uniform float uOccFrac;',
        'uniform float uWinGain;',
        'uniform float uLobbyGain;',
        'uniform float uSeed;',
        'uniform float uFloorBaseY;',
        'uniform float uFloorPitch;',
        'uniform vec2 uTowerRange;',
        'uniform vec2 uPodiumRange;',
        'uniform vec2 uMechRange;',
        'uniform float uLobbyMaxY;',
        'uniform float uBayWidth;',
        'uniform vec3 uWarmTint;',
        'uniform float uGrain;',
        '',
        'float hash12(vec2 p) {',
        '  vec3 p3 = fract(vec3(p.xyx) * 0.1031);',
        '  p3 += dot(p3, p3.yzx + 33.33);',
        '  return fract((p3.x + p3.y) * p3.z);',
        '}',
        '',
        'void main() {',
        '  if (uMode > 1.5) {',
        '    gl_FragColor = vec4(0.09, 0.12, 0.17, 0.94);',
        '    return;',
        '  }',
        '  vec3 N = normalize(vNorm);',
        '  vec3 V = normalize(uCamPos - vWorld);',
        '  vec3 Lkey = normalize(uLightDir);',
        '  vec3 Lrim = normalize(vec3(-Lkey.x, 0.32, -Lkey.z));',
        '  float ndl = max(dot(N, Lkey), 0.0);',
        '  float ndr = max(dot(N, Lrim), 0.0);',
        '  float ndv = max(dot(N, V), 0.0);',
        '  float fres = pow(1.0 - ndv, 3.0);',
        '  float hNorm = clamp(vWorld.y / max(uMaxY, 1.0), 0.0, 1.0);',
        '',
        '  if (uMode > 0.5) {',
        '    vec3 clayBase = vec3(0.77, 0.79, 0.82);',
        '    float clayAmb = 0.34 + 0.18 * (0.5 + 0.5 * N.y) + 0.08 * hNorm;',
        '    float clayDiff = 0.56 * ndl + 0.16 * ndr;',
        '    gl_FragColor = vec4(clamp(clayBase * (clayAmb + clayDiff), 0.0, 1.0), 1.0);',
        '    return;',
        '  }',
        '',
        '  float skyUp = 0.5 + 0.5 * N.y;',
        '  vec3 ambSky = mix(uSkyHor, uSkyTop, 0.55) * (0.45 + 0.55 * skyUp);',
        '  vec3 lit = vCol * (uAmbInt * (0.65 + 0.65 * ambSky) + uKeyInt * ndl * uSunTint);',
        '  lit += (0.24 * ndr + 0.16 * fres) * (vCol * 0.38 + uSkyHor * 0.28);',
        '',
        '  vec3 H = normalize(Lkey + V);',
        '  float spec = pow(max(dot(N, H), 0.0), 40.0) * (0.18 + 0.65 * vMat.x + 0.55 * vMat.y) * uKeyInt;',
        '  lit += spec * uSunTint * 0.65;',
        '',
        '  float streetBounce = (1.0 - smoothstep(0.0, 26.0, vLocal.y)) * (1.0 - uDayLevel) * max(0.25, 0.65 - 0.45 * N.y);',
        '  lit += vCol * vec3(0.42, 0.33, 0.22) * streetBounce * 0.75;',
        '',
        '  if (vMat.y > 0.5) {',
        '    vec3 envSky = mix(uSkyHor, uSkyTop, clamp(0.25 + 0.65 * hNorm, 0.0, 1.0));',
        '    lit += envSky * (0.14 + 0.42 * fres) * (0.35 + 0.75 * uDayLevel);',
        '',
        '    bool isVerticalGlass = abs(vLocalNorm.y) < 0.35;',
        '    bool inMech = (uMechRange.y > uMechRange.x) && (vLocal.y >= uMechRange.x && vLocal.y <= uMechRange.y);',
        '    bool inTower = (vLocal.y >= uTowerRange.x && vLocal.y <= uTowerRange.y);',
        '    bool inPodium = (uPodiumRange.y > uPodiumRange.x) && (vLocal.y >= uPodiumRange.x && vLocal.y <= uPodiumRange.y);',
        '',
        '    if (isVerticalGlass && !inMech && (inTower || inPodium)) {',
        '      float relY = (vLocal.y - uFloorBaseY) / max(uFloorPitch, 2.5);',
        '      float floorIdx = floor(relY);',
        '      float fy = fract(relY);',
        '      float hCoord = abs(vLocalNorm.z) > 0.5 ? vLocal.x : vLocal.z;',
        '      float faceId = abs(vLocalNorm.z) > 0.5 ? (vLocalNorm.z > 0.0 ? 0.0 : 1.0) : (vLocalNorm.x > 0.0 ? 2.0 : 3.0);',
        '      float bayScaled = hCoord / max(uBayWidth, 2.0);',
        '      float bayIdx = floor(bayScaled);',
        '      float bx = fract(bayScaled);',
        '',
        '      float winMaskY = smoothstep(0.18, 0.24, fy) * (1.0 - smoothstep(0.86, 0.92, fy));',
        '      float winMaskX = smoothstep(0.06, 0.11, bx) * (1.0 - smoothstep(0.89, 0.94, bx));',
        '      float aperture = winMaskY * winMaskX;',
        '',
        '      if (aperture > 0.01) {',
        '        float suiteIdx = floor(bayIdx / 3.0);',
        '        float hFloor = hash12(vec2(floorIdx * 1.13, uSeed * 0.07));',
        '        float hSuite = hash12(vec2(floorIdx * 3.71 + faceId * 19.0, suiteIdx * 2.3 + uSeed * 0.11));',
        '        float hBay   = hash12(vec2(floorIdx * 7.13 + bayIdx * 1.9, faceId * 31.0 + uSeed * 0.17));',
        '        float cornerBoost = smoothstep(10.0, 22.0, abs(hCoord)) * 0.09;',
        '        float priority = clamp(0.46 * hFloor + 0.38 * hSuite + 0.16 * hBay - cornerBoost, 0.0, 0.99);',
        '',
        '        if (priority < uOccFrac) {',
        '          float ceilingGlow = 0.58 + 0.48 * smoothstep(0.28, 0.82, fy);',
        '          float suiteDim = 0.72 + 0.34 * hash12(vec2(suiteIdx * 5.1, floorIdx + uSeed));',
        '          vec3 kelvinShift = mix(vec3(1.04, 0.93, 0.82), vec3(0.94, 1.0, 1.05), hSuite * 0.55);',
        '          vec3 interiorCol = uWarmTint * kelvinShift * ceilingGlow * suiteDim;',
        '          float viewTrans = 0.55 + 0.45 * ndv;',
        '          lit = mix(lit, interiorCol * 1.12, clamp(aperture * uWinGain * viewTrans * 0.88, 0.0, 0.94));',
        '          lit += interiorCol * aperture * uWinGain * 0.22;',
        '        } else {',
        '          lit *= (1.0 - 0.18 * aperture * (1.0 - uDayLevel));',
        '        }',
        '      }',
        '    } else if (isVerticalGlass && vLocal.y <= uLobbyMaxY && vLocal.y >= -1.8) {',
        '      float lobbyVert = 0.55 + 0.45 * clamp(vLocal.y / max(uLobbyMaxY, 2.0), 0.0, 1.0);',
        '      vec3 lobbyCol = uWarmTint * vec3(1.05, 0.92, 0.74) * lobbyVert;',
        '      lit += lobbyCol * uLobbyGain * (1.0 - fres * 0.38) * 0.62;',
        '    }',
        '  }',
        '',
        '  if (uGrain > 0.0) {',
        '    float gn = (hash12(floor(gl_FragCoord.xy)) + hash12(floor(gl_FragCoord.xy * 0.5 + 17.0))) * 0.5 - 0.5;',
        '    lit += vec3(gn * uGrain);',
        '  }',
        '  gl_FragColor = vec4(clamp(lit, 0.0, 1.0), 1.0);',
        '}'
      ].join('\n');

      var vsLine = [
        'attribute vec3 aPos;',
        'uniform mat4 uMVP;',
        'uniform float uCosY;',
        'uniform float uSinY;',
        'void main() {',
        '  vec3 wp = vec3(aPos.x * uCosY + aPos.z * uSinY, aPos.y, -aPos.x * uSinY + aPos.z * uCosY);',
        '  gl_Position = uMVP * vec4(wp, 1.0);',
        '}'
      ].join('\n');

      var fsLine = [
        'precision mediump float;',
        'uniform vec4 uLineCol;',
        'void main() { gl_FragColor = uLineCol; }'
      ].join('\n');

      skyProg = linkProgram(vsSky, fsSky);
      triProg = linkProgram(vsTri, fsTri);
      lineProg = linkProgram(vsLine, fsLine);

      if (!skyProg || !triProg || !lineProg) {
        gl = null;
      } else {
        skyVBO = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, skyVBO);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
      }
    }

    if (!gl && typeof canvas.getContext === 'function') {
      try { ctx2d = canvas.getContext('2d'); } catch (e) { ctx2d = null; }
    }

    function ensureBuffers(bldgId) {
      if (bufferCache[bldgId]) return bufferCache[bldgId];
      var bldg = bundle.buildings && bundle.buildings[bldgId];
      if (!bldg || !bldg.mesh) return null;
      var materials = bundle.materials || [];
      var mesh = bldg.mesh;
      var triCount = mesh.triMats.length;
      var P = mesh.positions, N = mesh.normals, IDX = mesh.indices, TM = mesh.triMats;
      var E = mesh.edges || [];
      var primaryList = [], secondaryList = [];
      for (var e = 0; e < E.length; e += 7) {
        if (E[e + 6] === 0) primaryList.push(E[e], E[e + 1], E[e + 2], E[e + 3], E[e + 4], E[e + 5]);
        else secondaryList.push(E[e], E[e + 1], E[e + 2], E[e + 3], E[e + 4], E[e + 5]);
      }

      /* Architectural ground-plane site grid (clean Plaza & street ground without cartoon backdrop buildings!) */
      var gR = 56;
      var gy = mesh.bounds.min[1] + 0.03;
      for (var g = -gR; g <= gR + 0.1; g += 14) {
        primaryList.push(g, gy, -gR, g, gy, gR);
        primaryList.push(-gR, gy, g, gR, gy, g);
      }

      var primaryFloats = new Float32Array(primaryList);
      var secondaryFloats = new Float32Array(secondaryList);
      var entry = {
        bldg: bldg,
        mesh: mesh,
        materials: materials,
        triCount: triCount,
        pCount: primaryFloats.length / 3,
        sCount: secondaryFloats.length / 3,
        triVBO: null,
        primaryVBO: null,
        secondaryVBO: null
      };

      if (gl) {
        var vertFloats = new Float32Array(triCount * 3 * 11);
        var ptr = 0;
        for (var t = 0; t < triCount; t++) {
          var mat = materials[TM[t]] || { rgb: [0.3, 0.3, 0.3], metallic: 0.5, glass: 0.0 };
          for (var k = 0; k < 3; k++) {
            var vi = IDX[t * 3 + k] * 3;
            vertFloats[ptr++] = P[vi];     vertFloats[ptr++] = P[vi + 1]; vertFloats[ptr++] = P[vi + 2];
            vertFloats[ptr++] = N[vi];     vertFloats[ptr++] = N[vi + 1]; vertFloats[ptr++] = N[vi + 2];
            vertFloats[ptr++] = mat.rgb[0]; vertFloats[ptr++] = mat.rgb[1]; vertFloats[ptr++] = mat.rgb[2];
            vertFloats[ptr++] = mat.metallic;
            vertFloats[ptr++] = mat.glass;
          }
        }
        entry.triVBO = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, entry.triVBO);
        gl.bufferData(gl.ARRAY_BUFFER, vertFloats, gl.STATIC_DRAW);

        entry.primaryVBO = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, entry.primaryVBO);
        gl.bufferData(gl.ARRAY_BUFFER, primaryFloats, gl.STATIC_DRAW);

        entry.secondaryVBO = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, entry.secondaryVBO);
        gl.bufferData(gl.ARRAY_BUFFER, secondaryFloats, gl.STATIC_DRAW);
      }

      bufferCache[bldgId] = entry;
      return entry;
    }

    function renderScene(params) {
      if (destroyed) return;
      var bldgId = normalizeBuildingId(params.buildingId) || 'seagram';
      var entry = ensureBuffers(bldgId);
      if (!entry) return;

      var w = Math.max(64, canvas.width || 320);
      var h = Math.max(48, canvas.height || 200);
      var aspect = w / h;

      var cam = params.fixedViewId
        ? buildFixedViewCamera(entry.bldg, params.fixedViewId, aspect)
        : buildTurntableCamera(entry.mesh, aspect, !!params.isTrueScale, canvas.clientHeight || h);

      var yawRad = params.fixedViewId ? 0 : ((params.yawDeg || 0) * Math.PI / 180);
      var cosY = Math.cos(yawRad), sinY = Math.sin(yawRad);

      var renderMode = params.renderMode || 'shaded';
      var modeNum = renderMode === 'wireframe' ? 2.0 : (renderMode === 'clay' ? 1.0 : 0.0);
      var drawSky = !!params.drawSkyBackdrop && renderMode === 'shaded';
      var atm = computeAtmosphere(
        params.timeHours != null ? params.timeHours : 15.5,
        params.lightPct != null ? params.lightPct : 68,
        drawSky,
        params.theme || 'dark'
      );
      var wz = entry.bldg.windowZones || {
        seed: 1958, floorBaseY: 9.6, floorPitchM: 3.9,
        towerMinY: 9.6, towerMaxY: 148, podiumMinY: -1, podiumMaxY: -1,
        mechMinY: -1, mechMaxY: -1, lobbyMaxY: 8.3, bayWidthM: 3.3,
        warmTint: [1.0, 0.8, 0.5]
      };
      var activeGrain = renderMode === 'shaded' ? grainStrength : 0.0;

      if (gl && triProg) {
        gl.viewport(0, 0, w, h);
        gl.clearColor(0, 0, 0, drawSky ? 1 : 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

        if (drawSky && skyProg) {
          gl.disable(gl.DEPTH_TEST);
          gl.depthMask(false);
          gl.useProgram(skyProg);
          gl.bindBuffer(gl.ARRAY_BUFFER, skyVBO);
          var qLoc = gl.getAttribLocation(skyProg, 'aQuad');
          gl.enableVertexAttribArray(qLoc);
          gl.vertexAttribPointer(qLoc, 2, gl.FLOAT, false, 8, 0);
          gl.uniform3fv(gl.getUniformLocation(skyProg, 'uSkyTop'), atm.skyTop);
          gl.uniform3fv(gl.getUniformLocation(skyProg, 'uSkyHor'), atm.skyHor);
          gl.uniform1f(gl.getUniformLocation(skyProg, 'uDayLevel'), atm.dayLevel);
          gl.uniform1f(gl.getUniformLocation(skyProg, 'uGrain'), activeGrain);
          gl.drawArrays(gl.TRIANGLES, 0, 6);
          gl.depthMask(true);
        }

        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LEQUAL);
        gl.enable(gl.CULL_FACE);
        gl.cullFace(gl.BACK);
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(1.0, 1.0);

        gl.useProgram(triProg);
        gl.bindBuffer(gl.ARRAY_BUFFER, entry.triVBO);
        var stride = 11 * 4;
        var locPos = gl.getAttribLocation(triProg, 'aPos');
        var locNorm = gl.getAttribLocation(triProg, 'aNorm');
        var locCol = gl.getAttribLocation(triProg, 'aCol');
        var locMat = gl.getAttribLocation(triProg, 'aMat');

        gl.enableVertexAttribArray(locPos);  gl.vertexAttribPointer(locPos, 3, gl.FLOAT, false, stride, 0);
        gl.enableVertexAttribArray(locNorm); gl.vertexAttribPointer(locNorm, 3, gl.FLOAT, false, stride, 12);
        gl.enableVertexAttribArray(locCol);  gl.vertexAttribPointer(locCol, 3, gl.FLOAT, false, stride, 24);
        gl.enableVertexAttribArray(locMat);  gl.vertexAttribPointer(locMat, 2, gl.FLOAT, false, stride, 36);

        gl.uniformMatrix4fv(gl.getUniformLocation(triProg, 'uMVP'), false, cam.mvp);
        gl.uniform1f(gl.getUniformLocation(triProg, 'uCosY'), cosY);
        gl.uniform1f(gl.getUniformLocation(triProg, 'uSinY'), sinY);
        gl.uniform3fv(gl.getUniformLocation(triProg, 'uCamPos'), cam.camPos);
        gl.uniform1f(gl.getUniformLocation(triProg, 'uMaxY'), cam.maxY);
        gl.uniform1f(gl.getUniformLocation(triProg, 'uMode'), modeNum);
        gl.uniform3fv(gl.getUniformLocation(triProg, 'uLightDir'), atm.lightDir);
        gl.uniform1f(gl.getUniformLocation(triProg, 'uKeyInt'), atm.keyIntensity);
        gl.uniform1f(gl.getUniformLocation(triProg, 'uAmbInt'), atm.ambIntensity);
        gl.uniform3fv(gl.getUniformLocation(triProg, 'uSunTint'), atm.sunTint);
        gl.uniform3fv(gl.getUniformLocation(triProg, 'uSkyTop'), atm.skyTop);
        gl.uniform3fv(gl.getUniformLocation(triProg, 'uSkyHor'), atm.skyHor);
        gl.uniform1f(gl.getUniformLocation(triProg, 'uDayLevel'), atm.dayLevel);
        gl.uniform1f(gl.getUniformLocation(triProg, 'uOccFrac'), atm.occFrac);
        gl.uniform1f(gl.getUniformLocation(triProg, 'uWinGain'), atm.windowGain);
        gl.uniform1f(gl.getUniformLocation(triProg, 'uLobbyGain'), atm.lobbyGain);
        gl.uniform1f(gl.getUniformLocation(triProg, 'uSeed'), wz.seed);
        gl.uniform1f(gl.getUniformLocation(triProg, 'uFloorBaseY'), wz.floorBaseY);
        gl.uniform1f(gl.getUniformLocation(triProg, 'uFloorPitch'), wz.floorPitchM);
        gl.uniform2fv(gl.getUniformLocation(triProg, 'uTowerRange'), [wz.towerMinY, wz.towerMaxY]);
        gl.uniform2fv(gl.getUniformLocation(triProg, 'uPodiumRange'), [wz.podiumMinY, wz.podiumMaxY]);
        gl.uniform2fv(gl.getUniformLocation(triProg, 'uMechRange'), [wz.mechMinY, wz.mechMaxY]);
        gl.uniform1f(gl.getUniformLocation(triProg, 'uLobbyMaxY'), wz.lobbyMaxY);
        gl.uniform1f(gl.getUniformLocation(triProg, 'uBayWidth'), wz.bayWidthM);
        gl.uniform3fv(gl.getUniformLocation(triProg, 'uWarmTint'), wz.warmTint);
        gl.uniform1f(gl.getUniformLocation(triProg, 'uGrain'), activeGrain);

        gl.drawArrays(gl.TRIANGLES, 0, entry.triCount * 3);
        gl.disable(gl.POLYGON_OFFSET_FILL);

        gl.useProgram(lineProg);
        gl.uniformMatrix4fv(gl.getUniformLocation(lineProg, 'uMVP'), false, cam.mvp);
        gl.uniform1f(gl.getUniformLocation(lineProg, 'uCosY'), cosY);
        gl.uniform1f(gl.getUniformLocation(lineProg, 'uSinY'), sinY);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

        var lPos = gl.getAttribLocation(lineProg, 'aPos');
        gl.enableVertexAttribArray(lPos);

        if (renderMode === 'wireframe' && entry.sCount > 0) {
          gl.bindBuffer(gl.ARRAY_BUFFER, entry.secondaryVBO);
          gl.vertexAttribPointer(lPos, 3, gl.FLOAT, false, 12, 0);
          var secAlpha = params.theme === 'light' ? [0.16, 0.24, 0.36, 0.34] : [0.58, 0.72, 0.90, 0.34];
          gl.uniform4fv(gl.getUniformLocation(lineProg, 'uLineCol'), secAlpha);
          gl.drawArrays(gl.LINES, 0, entry.sCount);
        }

        gl.bindBuffer(gl.ARRAY_BUFFER, entry.primaryVBO);
        gl.vertexAttribPointer(lPos, 3, gl.FLOAT, false, 12, 0);
        var pLineCol = renderMode === 'wireframe'
          ? (params.theme === 'light' ? [0.08, 0.11, 0.16, 0.86] : [0.88, 0.93, 0.99, 0.88])
          : (renderMode === 'clay' ? [0.14, 0.16, 0.20, 0.24] : [0.80, 0.85, 0.92, 0.14]);
        gl.uniform4fv(gl.getUniformLocation(lineProg, 'uLineCol'), pLineCol);
        gl.drawArrays(gl.LINES, 0, entry.pCount);
        gl.disable(gl.BLEND);
      } else if (ctx2d) {
        ctx2d.clearRect(0, 0, w, h);
        if (drawSky) {
          var grad = ctx2d.createLinearGradient(0, 0, 0, h);
          grad.addColorStop(0, 'rgb(' + Math.round(atm.skyTop[0] * 255) + ',' + Math.round(atm.skyTop[1] * 255) + ',' + Math.round(atm.skyTop[2] * 255) + ')');
          grad.addColorStop(1, 'rgb(' + Math.round(atm.skyHor[0] * 255) + ',' + Math.round(atm.skyHor[1] * 255) + ',' + Math.round(atm.skyHor[2] * 255) + ')');
          ctx2d.fillStyle = grad;
          ctx2d.fillRect(0, 0, w, h);
        }
      }
    }

    return {
      canvas: canvas,
      render: renderScene,
      destroy: function () {
        if (destroyed) return;
        destroyed = true;
        if (gl) {
          try {
            Object.keys(bufferCache).forEach(function (k) {
              var ent = bufferCache[k];
              if (ent.triVBO) gl.deleteBuffer(ent.triVBO);
              if (ent.primaryVBO) gl.deleteBuffer(ent.primaryVBO);
              if (ent.secondaryVBO) gl.deleteBuffer(ent.secondaryVBO);
            });
            if (skyVBO) gl.deleteBuffer(skyVBO);
            if (skyProg) gl.deleteProgram(skyProg);
            if (triProg) gl.deleteProgram(triProg);
            if (lineProg) gl.deleteProgram(lineProg);
            var ext = gl.getExtension('WEBGL_lose_context');
            if (ext) ext.loseContext();
          } catch (e) {}
        }
        bufferCache = {};
      }
    };
  }

  /* ------------------------------------------------------------------------
     SLIDE 09 — Image Dashboard & Architecture-Only Swiss Poster
     ------------------------------------------------------------------------ */
  var slide09 = {
    num: 9,
    id: 'design-workflows',
    chapterId: 'design-workflows',
    chapterTitle: 'Design workflows',
    title: 'Image dashboard & poster',
    reelMs: 8500,
    render: function (stageEl, api) {
      var buildings = getOrderedBuildings();
      var root = document.createElement('div');
      root.className = 'dw-wf-root';

      var buildingOptionsHtml = buildings.map(function (b) {
        return '<option value="' + esc(b.id) + '">' + esc(b.name) + '</option>';
      }).join('');

      root.innerHTML =
        '<article class="dw-card dw-wf-studio-card" data-no-deck-scroll>' +
          /* 1. WORKSPACE PANE */
          '<div class="dw-wf-studio-pane" data-s09-pane="workspace">' +
            '<header class="dw-wf-studio-topbar">' +
              '<div class="dw-wf-seg dw-wf-desktop-bldg-tabs" role="tablist" aria-label="Buildings" data-s09-bldg-tabs></div>' +
              '<div class="dw-wf-select-wrap dw-wf-mobile-bldg-select">' +
                '<select class="dw-wf-select" aria-label="Select building" data-s09-bldg-select>' + buildingOptionsHtml + '</select>' +
                '<span class="dw-wf-select-chevron">' + iconSvg('chevron-down', 13) + '</span>' +
              '</div>' +
              '<div>' +
                '<button type="button" class="dw-wf-btn dw-wf-btn--subtle" data-s09-open-poster>' +
                  '<span>View poster</span>' + iconSvg('arrow-right', 13) +
                '</button>' +
              '</div>' +
            '</header>' +

            '<div class="dw-wf-studio-body">' +
              '<section class="dw-wf-studio-left" tabindex="-1" aria-label="2D fixed-camera lighting preview">' +
                '<div class="dw-wf-preview-frame" data-s09-preview-frame>' +
                  '<div class="dw-wf-preview-badges" data-label>' +
                    '<span class="dw-wf-badge dw-wf-num" data-s09-preview-chip>' +
                      '<span data-preview-name></span>' +
                      '<span class="dw-wf-chip-details"><span data-preview-view></span><span data-preview-settings></span></span>' +
                    '</span>' +
                    '<span class="dw-wf-badge dw-wf-badge--applied" data-s09-applied-badge hidden>' +
                      iconSvg('check', 12) + '<span>On poster</span>' +
                    '</span>' +
                  '</div>' +
                '</div>' +

                '<p class="dw-wf-view-caption" data-s09-view-caption></p>' +

                '<div class="dw-wf-controls-panel" data-no-deck-swipe data-no-tilt>' +
                  /* Camera view */
                  '<div class="dw-wf-ctrl-row">' +
                    '<label class="dw-wf-ctrl-label" for="dw-wf-s09-view">Camera view</label>' +
                    '<div class="dw-wf-select-wrap">' +
                      '<select id="dw-wf-s09-view" class="dw-wf-select" data-s09-view-select>' +
                        '<option value="plaza">Plaza &amp; street</option>' +
                        '<option value="closeup">Facade close-up</option>' +
                        '<option value="oblique">Low oblique</option>' +
                      '</select>' +
                      '<span class="dw-wf-select-chevron">' + iconSvg('chevron-down', 13) + '</span>' +
                    '</div>' +
                  '</div>' +

                  '<div class="dw-wf-slider-grid">' +
                    '<div class="dw-wf-slider-field">' +
                      '<div class="dw-wf-slider-head">' +
                        '<label class="dw-wf-ctrl-label" for="dw-wf-s09-time">Time of day</label>' +
                        '<span class="dw-wf-ctrl-readout" data-s09-time-out></span>' +
                      '</div>' +
                      '<input id="dw-wf-s09-time" class="dw-wf-range" type="range" min="5" max="23.5" step="0.05" data-s09-time data-no-deck-swipe />' +
                    '</div>' +

                    '<div class="dw-wf-slider-field">' +
                      '<div class="dw-wf-slider-head">' +
                        '<label class="dw-wf-ctrl-label" for="dw-wf-s09-light">Light</label>' +
                        '<span class="dw-wf-ctrl-readout" data-s09-light-out></span>' +
                      '</div>' +
                      '<input id="dw-wf-s09-light" class="dw-wf-range" type="range" min="0" max="100" step="1" data-s09-light data-no-deck-swipe />' +
                    '</div>' +
                  '</div>' +

                  '<div class="dw-wf-actions-row">' +
                    '<div class="dw-wf-actions-left">' +
                      '<button type="button" class="dw-wf-btn" data-s09-save hidden>' + iconSvg('copy', 13) + '<span>Save a copy</span></button>' +
                      '<span class="dw-wf-status-hint" data-s09-save-hint role="status"></span>' +
                    '</div>' +
                    '<button type="button" class="dw-wf-btn dw-wf-btn--primary" data-s09-apply>' +
                      '<span>Apply to layout</span>' + iconSvg('arrow-right', 13) +
                    '</button>' +
                  '</div>' +
                '</div>' +
              '</section>' +

              '<aside class="dw-wf-studio-right" aria-label="Saved lighting variations">' +
                '<div class="dw-wf-grid-header">' +
                  '<div class="dw-wf-grid-title-wrap">' +
                    '<span class="dw-wf-grid-title">Variation grid</span>' +
                    '<span class="dw-wf-grid-count" data-s09-var-count>15</span>' +
                  '</div>' +
                '</div>' +
                '<div class="dw-wf-var-grid" role="listbox" aria-label="Saved architectural lighting variations" data-s09-var-grid data-no-deck-scroll data-no-tilt></div>' +
              '</aside>' +
            '</div>' +
          '</div>' +

          /* 2. IN-CARD SWISS ARCHITECTURAL POSTER PANE (100% Architecture Copy — Zero Image Metadata!) */
          '<div class="dw-wf-studio-pane" data-s09-pane="poster" hidden>' +
            '<div class="dw-wf-poster-stage" data-s09-poster-stage>' +
              '<div class="dw-wf-poster-overlay" data-s09-poster-overlay>' +
                '<div class="dw-wf-swiss-top">' +
                  '<div class="dw-wf-swiss-grid">' +
                    '<div class="dw-wf-swiss-cell">' +
                      '<span class="dw-wf-swiss-kicker">Completed</span>' +
                      '<span class="dw-wf-swiss-val dw-wf-num" data-poster-year></span>' +
                    '</div>' +
                    '<div class="dw-wf-swiss-cell">' +
                      '<span class="dw-wf-swiss-kicker">Architect</span>' +
                      '<span class="dw-wf-swiss-val" data-poster-arch></span>' +
                    '</div>' +
                    '<div class="dw-wf-swiss-cell">' +
                      '<span class="dw-wf-swiss-kicker">Address</span>' +
                      '<span class="dw-wf-swiss-val" data-poster-addr></span>' +
                    '</div>' +
                    '<div class="dw-wf-swiss-cell dw-wf-swiss-cell--right">' +
                      '<span class="dw-wf-swiss-kicker">Elevation</span>' +
                      '<span class="dw-wf-swiss-val dw-wf-num" data-poster-elev></span>' +
                    '</div>' +
                  '</div>' +
                  '<h2 class="dw-wf-swiss-headline" data-poster-name></h2>' +
                '</div>' +

                /* Strictly architectural bottom facts — zero angle/time/light image-construction metadata! */
                '<div class="dw-wf-swiss-bottom">' +
                  '<span data-poster-facade></span>' +
                  '<span data-poster-ground></span>' +
                '</div>' +
              '</div>' +

              '<div class="dw-wf-poster-toolbar" data-no-tilt>' +
                '<div class="dw-wf-seg dw-wf-desktop-bldg-tabs" role="group" aria-label="Switch poster building" data-poster-bldg-tabs></div>' +
                '<div class="dw-wf-select-wrap dw-wf-mobile-bldg-select">' +
                  '<select class="dw-wf-select" aria-label="Switch poster building" data-poster-bldg-select>' + buildingOptionsHtml + '</select>' +
                  '<span class="dw-wf-select-chevron">' + iconSvg('chevron-down', 13) + '</span>' +
                '</div>' +
                '<div class="dw-wf-poster-toolbar-right">' +
                  '<button type="button" class="dw-wf-btn dw-wf-btn--subtle" data-poster-toggle-type aria-pressed="false"></button>' +
                  '<button type="button" class="dw-wf-btn dw-wf-btn--primary" data-poster-edit aria-label="Edit image">' +
                    api.icon('settings-2', 13) + '<span>Edit image</span>' +
                  '</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</article>';

      stageEl.appendChild(root);

      var cardEl = root.querySelector('.dw-wf-studio-card');
      api.attachCardTilt(cardEl, { maxDeg: 3.0 });

      var workspacePane = root.querySelector('[data-s09-pane="workspace"]');
      var posterPane = root.querySelector('[data-s09-pane="poster"]');
      var bldgTabsEl = root.querySelector('[data-s09-bldg-tabs]');
      var bldgSelectEl = root.querySelector('[data-s09-bldg-select]');
      var previewFrame = root.querySelector('[data-s09-preview-frame]');
      var previewChip = root.querySelector('[data-s09-preview-chip]');
      var appliedBadge = root.querySelector('[data-s09-applied-badge]');
      var viewCaptionEl = root.querySelector('[data-s09-view-caption]');
      var viewSelectEl = root.querySelector('[data-s09-view-select]');
      var timeInput = root.querySelector('[data-s09-time]');
      var lightInput = root.querySelector('[data-s09-light]');
      var timeOutEl = root.querySelector('[data-s09-time-out]');
      var lightOutEl = root.querySelector('[data-s09-light-out]');
      var saveBtn = root.querySelector('[data-s09-save]');
      var saveHintEl = root.querySelector('[data-s09-save-hint]');
      var varCountEl = root.querySelector('[data-s09-var-count]');
      var varGridEl = root.querySelector('[data-s09-var-grid]');

      var posterStage = root.querySelector('[data-s09-poster-stage]');
      var posterTabsEl = root.querySelector('[data-poster-bldg-tabs]');
      var posterSelectEl = root.querySelector('[data-poster-bldg-select]');
      var posterYearEl = root.querySelector('[data-poster-year]');
      var posterArchEl = root.querySelector('[data-poster-arch]');
      var posterAddrEl = root.querySelector('[data-poster-addr]');
      var posterElevEl = root.querySelector('[data-poster-elev]');
      var posterNameEl = root.querySelector('[data-poster-name]');
      var posterFacadeEl = root.querySelector('[data-poster-facade]');
      var posterGroundEl = root.querySelector('[data-poster-ground]');
      var posterTypeBtn = root.querySelector('[data-poster-toggle-type]');

      api.lockSwipe(timeInput);
      api.lockSwipe(lightInput);

      /* Subtle stable photographic film grain (0.042) across preview, thumbnails & poster! */
      var mainCanvas = document.createElement('canvas');
      mainCanvas.className = 'dw-wf-preview-canvas';
      mainCanvas.setAttribute('data-tilt-surface', '');
      previewFrame.insertBefore(mainCanvas, previewFrame.firstChild);
      var mainEngine = createNycEngine(mainCanvas, {
        drawSkyBackdrop: true,
        preserveDrawingBuffer: true,
        filmGrain: 0.042
      });

      var stampCanvas = document.createElement('canvas');
      stampCanvas.width = 240;
      stampCanvas.height = 150;
      var stampEngine = createNycEngine(stampCanvas, {
        drawSkyBackdrop: true,
        preserveDrawingBuffer: true,
        filmGrain: 0.038
      });

      var userInteracted = false;

      function currentDraft() {
        var id = STATE.studioBuilding;
        if (!STATE.draftByBuilding[id]) {
          STATE.draftByBuilding[id] = { viewId: 'plaza', timeHours: 16.5, lightPct: 72 };
        }
        return STATE.draftByBuilding[id];
      }

      // A draft belongs to one building. Its source remains unchanged when
      // the viewer edits settings or switches buildings and comes back.
      function matchesDraft(variation) {
        var draft = currentDraft();
        return variation && variation.buildingId === STATE.studioBuilding &&
          variation.viewId === draft.viewId && variation.lightPct === draft.lightPct &&
          Math.abs(variation.timeHours - draft.timeHours) < 0.00001;
      }

      function savedVariation() {
        return STATE.variations.find(matchesDraft);
      }

      function syncMainCanvasParent() {
        if (STATE.studioMode === 'poster') {
          mainCanvas.className = 'dw-wf-poster-canvas';
          if (mainCanvas.parentNode !== posterStage) {
            posterStage.insertBefore(mainCanvas, posterStage.firstChild);
          }
        } else {
          mainCanvas.className = 'dw-wf-preview-canvas';
          if (mainCanvas.parentNode !== previewFrame) {
            previewFrame.insertBefore(mainCanvas, previewFrame.firstChild);
          }
        }
      }

      function drawMainCanvas(overrideTimeHours) {
        syncMainCanvasParent();
        var host = STATE.studioMode === 'poster' ? posterStage : previewFrame;
        var dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2);
        var rw = host.clientWidth || (STATE.studioMode === 'poster' ? 960 : 620);
        var rh = host.clientHeight || (STATE.studioMode === 'poster' ? 620 : 390);
        var w = Math.max(160, Math.round(rw * dpr));
        var h = Math.max(48, Math.round(rh * dpr));
        if (mainCanvas.width !== w || mainCanvas.height !== h) {
          mainCanvas.width = w;
          mainCanvas.height = h;
        }

        if (STATE.studioMode === 'poster') {
          var pBldgId = STATE.posterBuilding;
          var ap = STATE.appliedByBuilding[pBldgId] || STATE.draftByBuilding[pBldgId];
          mainCanvas.setAttribute('aria-label', pBldgId + ' architectural poster');
          mainEngine.render({
            buildingId: pBldgId,
            fixedViewId: ap.viewId,
            timeHours: ap.timeHours,
            lightPct: ap.lightPct,
            renderMode: 'shaded',
            drawSkyBackdrop: true,
            theme: api.getTheme()
          });
        } else {
          var sBldgId = STATE.studioBuilding;
          var draft = currentDraft();
          var tHours = overrideTimeHours != null ? overrideTimeHours : draft.timeHours;
          mainCanvas.setAttribute('aria-label', sBldgId + ' lighting preview');
          mainEngine.render({
            buildingId: sBldgId,
            fixedViewId: draft.viewId,
            timeHours: tHours,
            lightPct: draft.lightPct,
            renderMode: 'shaded',
            drawSkyBackdrop: true,
            theme: api.getTheme()
          });
        }
      }

      function paintVariationThumb(v, thumbCanvas) {
        var c2d = thumbCanvas.getContext('2d');
        if (!c2d) return;
        stampEngine.render({
          buildingId: v.buildingId,
          fixedViewId: v.viewId,
          timeHours: v.timeHours,
          lightPct: v.lightPct,
          renderMode: 'shaded',
          drawSkyBackdrop: true,
          theme: 'dark'
        });
        c2d.clearRect(0, 0, thumbCanvas.width, thumbCanvas.height);
        c2d.drawImage(stampCanvas, 0, 0, thumbCanvas.width, thumbCanvas.height);
      }

      function renderBuildingControls() {
        bldgTabsEl.innerHTML = buildings.map(function (b) {
          var act = b.id === STATE.studioBuilding;
          return (
            '<button type="button" role="tab" class="dw-wf-seg-btn' + (act ? ' is-active' : '') + '" ' +
            'aria-selected="' + (act ? 'true' : 'false') + '" data-s09-bldg="' + esc(b.id) + '">' +
            esc(tabLabelForBuilding(b)) + '</button>'
          );
        }).join('');
        bldgSelectEl.value = STATE.studioBuilding;
      }

      function syncViewDropdownAndCaption() {
        var b = getBundle().buildings[STATE.studioBuilding];
        var draft = currentDraft();
        viewSelectEl.value = draft.viewId;
        var views = (b && b.fixedViews) || [];
        var activeView = views[0];
        for (var i = 0; i < views.length; i++) {
          if (views[i].id === draft.viewId) activeView = views[i];
        }
        viewCaptionEl.textContent = (activeView && activeView.caption) || '';
      }

      function syncReadoutsAndButtons() {
        var id = STATE.studioBuilding;
        var b = getBundle().buildings[id];
        var draft = currentDraft();

        timeInput.value = String(draft.timeHours);
        lightInput.value = String(draft.lightPct);

        var clockStr = formatClock(draft.timeHours);
        var phaseStr = formatTimePhase(draft.timeHours);
        var lightPctStr = Math.round(draft.lightPct) + '%';

        timeOutEl.textContent = clockStr + ' · ' + phaseStr;
        lightOutEl.textContent = lightPctStr + ' · ' + formatLightDescriptor(draft.lightPct);
        timeInput.setAttribute('aria-valuetext', timeOutEl.textContent);
        lightInput.setAttribute('aria-valuetext', lightOutEl.textContent);
        previewChip.querySelector('[data-preview-name]').textContent = b ? b.name : id;
        previewChip.querySelector('[data-preview-view]').textContent = viewShortLabel(draft.viewId);
        previewChip.querySelector('[data-preview-settings]').textContent = clockStr + ' · Light ' + lightPctStr;
        appliedBadge.hidden = !matchesDraft(STATE.appliedByBuilding[id]);

        var saved = savedVariation();
        var selectedId = saved ? saved.id : draft.sourceVarId;
        var previous = varGridEl.querySelector('.is-selected');
        var selected = varGridEl.querySelector('[data-var-id="' + selectedId + '"]');
        if (previous && previous !== selected) {
          previous.classList.remove('is-selected');
          previous.setAttribute('aria-selected', 'false');
        }
        if (selected && previous !== selected) {
          selected.classList.add('is-selected');
          selected.setAttribute('aria-selected', 'true');
        }
        saveBtn.hidden = !!saved;
        saveHintEl.textContent = saved ? 'Loaded from grid' : 'Original preserved';
      }

      function revealVariation() {
        var selected = varGridEl.querySelector('.is-selected');
        if (!selected) return;
        var top = selected.offsetTop;
        if (top < varGridEl.scrollTop || top + selected.offsetHeight > varGridEl.scrollTop + varGridEl.clientHeight) {
          varGridEl.scrollTop = Math.max(0, top - 9);
        }
      }

      function renderVariationGrid(forceRepaintAll) {
        varCountEl.textContent = String(STATE.variations.length);
        var existingCanvases = {};
        if (!forceRepaintAll) {
          var oldCards = varGridEl.querySelectorAll('[data-var-id]');
          for (var c = 0; c < oldCards.length; c++) {
            var vid = oldCards[c].getAttribute('data-var-id');
            var oldCv = oldCards[c].querySelector('canvas');
            if (vid && oldCv) existingCanvases[vid] = oldCv;
          }
        }
        varGridEl.innerHTML = '';
        var bundle = getBundle();

        for (var i = 0; i < STATE.variations.length; i++) {
          var v = STATE.variations[i];
          var b = (bundle.buildings && bundle.buildings[v.buildingId]) || { name: v.buildingId };
          var isSelected = currentDraft().sourceVarId === v.id;
          var ap = STATE.appliedByBuilding[v.buildingId];
          var isApplied = ap && (
            ap.sourceVarId === v.id ||
            (ap.sourceVarId === null && ap.viewId === v.viewId &&
             Math.abs(ap.timeHours - v.timeHours) < 0.04 &&
             Math.abs(ap.lightPct - v.lightPct) < 0.6)
          );

          var btn = document.createElement('button');
          btn.type = 'button';
          btn.setAttribute('role', 'option');
          btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
          btn.setAttribute('data-var-id', v.id);
          btn.setAttribute('aria-label', b.name + ', ' + viewShortLabel(v.viewId) + ', ' + formatClock(v.timeHours) + ', light ' + v.lightPct + '%');
          btn.className = 'dw-wf-var-card' + (isSelected ? ' is-selected' : '');

          var thumbWrap = document.createElement('div');
          thumbWrap.className = 'dw-wf-var-thumb-wrap';
          var cv = existingCanvases[v.id];
          if (!cv) {
            cv = document.createElement('canvas');
            cv.className = 'dw-wf-var-thumb';
            cv.width = 240;
            cv.height = 150;
            paintVariationThumb(v, cv);
          }
          thumbWrap.appendChild(cv);

          if (isApplied) {
            var pill = document.createElement('span');
            pill.className = 'dw-wf-var-pill';
            pill.textContent = 'Poster';
            thumbWrap.appendChild(pill);
          }

          var meta = document.createElement('div');
          meta.className = 'dw-wf-var-meta';
          meta.innerHTML =
            '<span class="dw-wf-var-name">' + esc(tabLabelForBuilding(b)) + '</span>' +
            '<span class="dw-wf-var-view">' + esc(viewShortLabel(v.viewId)) + '</span>' +
            '<span class="dw-wf-var-sub">' + esc(formatClock(v.timeHours)) + ' · Light ' + Math.round(v.lightPct) + '%' + (v.isCopy ? ' · Copy' : '') + '</span>';

          btn.appendChild(thumbWrap);
          btn.appendChild(meta);
          varGridEl.appendChild(btn);
        }
      }

      function renderPosterView() {
        var pId = STATE.posterBuilding;
        var b = getBundle().buildings[pId];
        if (!b) return;

        posterStage.setAttribute('data-hide-type', STATE.posterHideType ? 'true' : 'false');
        posterYearEl.previousElementSibling.textContent = b.year ? 'Completed' : 'District';
        posterYearEl.textContent = b.year ? String(b.year) : 'Midtown';
        posterArchEl.textContent = b.architect;
        posterAddrEl.textContent = b.address + ', New York';
        posterElevEl.textContent = b.heightFt + ' ft · ' + b.floors + ' floors';
        posterNameEl.textContent = b.name;
        /* Strictly architectural copy — zero angle, time, or light metadata! */
        posterFacadeEl.textContent = b.structureFacade;
        posterGroundEl.textContent = b.groundPlane;

        posterTabsEl.innerHTML = buildings.map(function (item) {
          var act = item.id === pId;
          return (
            '<button type="button" class="dw-wf-seg-btn' + (act ? ' is-active' : '') + '" ' +
            'aria-pressed="' + (act ? 'true' : 'false') + '" data-poster-bldg="' + esc(item.id) + '">' +
            esc(tabLabelForBuilding(item)) + '</button>'
          );
        }).join('');
        posterSelectEl.value = pId;

        posterTypeBtn.setAttribute('aria-pressed', STATE.posterHideType ? 'true' : 'false');
        posterTypeBtn.setAttribute('aria-label', STATE.posterHideType ? 'Show type' : 'Hide type');
        posterTypeBtn.innerHTML = STATE.posterHideType
          ? (iconSvg('eye', 13) + '<span>Show type</span>')
          : (iconSvg('eye-off', 13) + '<span>Hide type</span>');
      }

      function syncModeVisibility() {
        var inPoster = STATE.studioMode === 'poster';
        workspacePane.hidden = inPoster;
        posterPane.hidden = !inPoster;
        if (inPoster) {
          renderPosterView();
        } else {
          workspacePane.scrollTop = 0;
          renderBuildingControls();
          syncViewDropdownAndCaption();
          syncReadoutsAndButtons();
        }
        drawMainCanvas();
      }

      /* Fixed 0% / 1% / 100% slider parsing (never falls back to 50% on 0!) */
      timeInput.addEventListener('input', function () {
        userInteracted = true;
        api.pauseReel();
        var draft = currentDraft();
        var val = parseFloat(timeInput.value);
        draft.timeHours = isFinite(val) ? clamp(val, 0, 24) : 12;
        syncReadoutsAndButtons();
        drawMainCanvas();
      });

      lightInput.addEventListener('input', function () {
        userInteracted = true;
        api.pauseReel();
        var draft = currentDraft();
        var val = parseFloat(lightInput.value);
        draft.lightPct = isFinite(val) ? clamp(val, 0, 100) : 50;
        syncReadoutsAndButtons();
        drawMainCanvas();
      });

      viewSelectEl.addEventListener('change', function () {
        userInteracted = true;
        api.pauseReel();
        var draft = currentDraft();
        draft.viewId = viewSelectEl.value || 'plaza';
        syncViewDropdownAndCaption();
        syncReadoutsAndButtons();
        drawMainCanvas();
      });

      bldgSelectEl.addEventListener('change', function () {
        userInteracted = true;
        api.pauseReel();
        var nb = normalizeBuildingId(bldgSelectEl.value);
        if (nb && nb !== STATE.studioBuilding) {
          STATE.studioBuilding = nb;
          renderBuildingControls();
          syncViewDropdownAndCaption();
          syncReadoutsAndButtons();
          revealVariation();
          drawMainCanvas();
        }
      });

      posterSelectEl.addEventListener('change', function () {
        userInteracted = true;
        api.pauseReel();
        var nb = normalizeBuildingId(posterSelectEl.value);
        if (nb && nb !== STATE.posterBuilding) {
          STATE.posterBuilding = nb;
          renderPosterView();
          drawMainCanvas();
        }
      });

      root.addEventListener('click', function (e) {
        var bldgBtn = e.target.closest('[data-s09-bldg]');
        if (bldgBtn) {
          userInteracted = true;
          api.pauseReel();
          var nb = normalizeBuildingId(bldgBtn.getAttribute('data-s09-bldg'));
          if (nb && nb !== STATE.studioBuilding) {
            STATE.studioBuilding = nb;
            renderBuildingControls();
            syncViewDropdownAndCaption();
            syncReadoutsAndButtons();
            revealVariation();
            drawMainCanvas();
          }
          return;
        }

        var varCard = e.target.closest('[data-var-id]');
        if (varCard) {
          userInteracted = true;
          api.pauseReel();
          var vid = varCard.getAttribute('data-var-id');
          for (var i = 0; i < STATE.variations.length; i++) {
            if (STATE.variations[i].id === vid) {
              var found = STATE.variations[i];
              STATE.studioBuilding = found.buildingId;
              STATE.draftByBuilding[found.buildingId] = {
                sourceVarId: found.id,
                viewId: found.viewId,
                timeHours: Number(found.timeHours),
                lightPct: Number(found.lightPct)
              };
              renderBuildingControls();
              syncViewDropdownAndCaption();
              syncReadoutsAndButtons();
              drawMainCanvas();
              if (workspacePane.scrollTop > 0) {
                previewFrame.closest('section').focus({ preventScroll: true });
                workspacePane.scrollTo({ top: 0, behavior: api.isReducedMotion() ? 'instant' : 'smooth' });
              }
              break;
            }
          }
          return;
        }

        if (e.target.closest('[data-s09-save]')) {
          userInteracted = true;
          api.pauseReel();
          var id = STATE.studioBuilding;
          var draft = currentDraft();
          if (savedVariation()) return;
          var newId = 'var-' + STATE.nextVarSeq;
          STATE.variations.unshift({
            id: newId,
            seq: STATE.nextVarSeq++,
            buildingId: id,
            viewId: draft.viewId,
            timeHours: Number(draft.timeHours),
            lightPct: Number(draft.lightPct),
            isCopy: true
          });
          draft.sourceVarId = newId;
          renderVariationGrid(false);
          syncReadoutsAndButtons();
          varGridEl.scrollTop = 0;
          saveHintEl.textContent = 'Copy saved';
          varGridEl.firstElementChild.focus({ preventScroll: true });
          varGridEl.firstElementChild.scrollIntoView({ block: 'nearest' });
          return;
        }

        if (e.target.closest('[data-s09-apply]')) {
          userInteracted = true;
          api.pauseReel();
          var sid = STATE.studioBuilding;
          var dr = currentDraft();
          var saved = savedVariation();
          STATE.appliedByBuilding[sid] = {
            sourceVarId: saved ? saved.id : null,
            originalId: dr.sourceVarId,
            buildingId: sid,
            viewId: dr.viewId,
            timeHours: Number(dr.timeHours),
            lightPct: Number(dr.lightPct)
          };
          STATE.posterBuilding = sid;
          STATE.studioMode = 'poster';
          renderVariationGrid(false);
          syncModeVisibility();
          return;
        }

        if (e.target.closest('[data-s09-open-poster]')) {
          userInteracted = true;
          api.pauseReel();
          STATE.posterBuilding = STATE.studioBuilding;
          STATE.studioMode = 'poster';
          syncModeVisibility();
          return;
        }

        var pBldgBtn = e.target.closest('[data-poster-bldg]');
        if (pBldgBtn) {
          userInteracted = true;
          api.pauseReel();
          var npb = normalizeBuildingId(pBldgBtn.getAttribute('data-poster-bldg'));
          if (npb && npb !== STATE.posterBuilding) {
            STATE.posterBuilding = npb;
            renderPosterView();
            drawMainCanvas();
          }
          return;
        }

        if (e.target.closest('[data-poster-toggle-type]')) {
          userInteracted = true;
          api.pauseReel();
          STATE.posterHideType = !STATE.posterHideType;
          renderPosterView();
          return;
        }

        if (e.target.closest('[data-poster-edit]')) {
          userInteracted = true;
          api.pauseReel();
          var pid = STATE.posterBuilding;
          var ap = STATE.appliedByBuilding[pid];
          STATE.studioBuilding = pid;
          if (ap) {
            STATE.draftByBuilding[pid] = {
              sourceVarId: ap.sourceVarId || ap.originalId,
              viewId: ap.viewId,
              timeHours: Number(ap.timeHours),
              lightPct: Number(ap.lightPct)
            };
          }
          STATE.studioMode = 'workspace';
          syncModeVisibility();
          revealVariation();
          root.querySelector('[data-s09-apply]').focus({ preventScroll: true });
        }
      });

      var ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(function () { drawMainCanvas(); }) : null;
      if (ro) {
        ro.observe(previewFrame);
        ro.observe(posterStage);
      }

      renderVariationGrid(true);
      syncModeVisibility();

      return {
        onReelTick: function (progress) {
          if (userInteracted || STATE.studioMode !== 'workspace' || api.isReducedMotion()) return;
          var draft = currentDraft();
          var previewTime = clamp(draft.timeHours + Math.sin(progress * Math.PI) * 2.5, 5.5, 22.5);
          drawMainCanvas(previewTime);
        },
        onThemeChange: function () { drawMainCanvas(); },
        onEscape: function () {
          if (STATE.studioMode === 'poster') {
            STATE.studioMode = 'workspace';
            syncModeVisibility();
            root.querySelector('[data-s09-open-poster]').focus({ preventScroll: true });
            return true;
          }
          return false;
        },
        onLeave: function () {
          if (ro) ro.disconnect();
        },
        onDispose: function () {
          mainEngine.destroy();
          stampEngine.destroy();
        }
      };
    }
  };

  /* ------------------------------------------------------------------------
     SLIDE 10 — Midtown Modernism: 5 True-Height-Scale Live 3D Cards + Detail
     - Start slow auto-rotation on every arrival (manual or autoplay)
     - Drag to rotate; release resumes rotation from release angle even while hovered!
     - Clean minimal card badges without pause-lock pill
     - Expanded Full Building 3D Card stays stationary; seamless 24h midnight loop!
     ------------------------------------------------------------------------ */
  var slide10 = {
    num: 10,
    id: 'midtown-3d',
    chapterId: 'design-workflows',
    chapterTitle: 'Design workflows',
    title: 'Midtown Modernism 3D',
    reelMs: 9000,
    render: function (stageEl, api) {
      var buildings = getOrderedBuildings();
      var root = document.createElement('div');
      root.className = 'dw-wf-root';

      function buildPassSegHtml() {
        var modes = [
          { id: 'wireframe', label: 'Wireframe' },
          { id: 'clay', label: 'Clay' },
          { id: 'shaded', label: 'Shaded' }
        ];
        return (
          '<div class="dw-wf-seg" role="group" aria-label="3D render pass">' +
          modes.map(function (m) {
            var act = STATE.renderMode === m.id;
            return (
              '<button type="button" class="dw-wf-seg-btn' + (act ? ' is-active' : '') + '" ' +
              'aria-pressed="' + (act ? 'true' : 'false') + '" data-s10-pass="' + m.id + '">' +
              m.label + '</button>'
            );
          }).join('') +
          '</div>'
        );
      }

      root.innerHTML =
        '<div class="dw-wf-s10-wrap" data-s10-wrap>' +
          '<div class="dw-wf-s10-collection" data-no-deck-scroll>' +
            '<header class="dw-card dw-wf-s10-bar">' +
              '<div class="dw-wf-s10-bar-meta">' +
                '<span class="dw-wf-s10-bar-title">Midtown Modernism, 1952–1977</span>' +
                '<span class="dw-wf-s10-bar-sub">True height scale · 307 ft to 915 ft</span>' +
              '</div>' +
              '<div data-s10-pass-host>' + buildPassSegHtml() + '</div>' +
            '</header>' +

            '<div class="dw-wf-five-grid">' +
              buildings.map(function (b) {
                return (
                  '<article class="dw-card dw-wf-tower-card" tabindex="0" role="button" ' +
                    'data-tower-card="' + esc(b.id) + '" aria-label="' + esc(b.cardTitle + ', ' + b.heightFt + ' feet. Drag to rotate or click to open details.') + '">' +
                    '<div class="dw-wf-tower-stage" data-tower-stage="' + esc(b.id) + '" data-no-deck-swipe data-no-tilt>' +
                      '<span class="dw-wf-tower-elev-tag" data-label>' + b.heightFt + ' ft</span>' +
                      '<div class="dw-wf-3d-vp" data-tower-vp="' + esc(b.id) + '" data-no-deck-swipe></div>' +
                    '</div>' +
                    '<div class="dw-wf-tower-info">' +
                      '<h2 class="dw-wf-tower-title">' + esc(b.cardTitle) + '</h2>' +
                      '<div class="dw-wf-tower-arch"><span>' + esc(b.architect) + '</span><span>' + esc(b.architectShort) + '</span></div>' +
                      '<div class="dw-wf-tower-stats">' +
                        '<span>' + esc(b.address) + '</span>' +
                        '<span>' + b.floors + ' floors</span>' +
                      '</div>' +
                    '</div>' +
                  '</article>'
                );
              }).join('') +
            '</div>' +
          '</div>' +

          /* Expanded Stationary Full Building 3D Card with Seamless 24h Timelapse */
          '<article class="dw-card dw-wf-expanded-card" data-s10-expanded hidden aria-label="Expanded building 3D inspector">' +
            '<header class="dw-wf-expanded-header">' +
              '<button type="button" class="dw-wf-btn" data-exp-close>' +
                iconSvg('arrow-left', 13) + '<span>Back to overview</span>' +
              '</button>' +
              '<div class="dw-wf-select-wrap">' +
                '<select class="dw-wf-select" aria-label="Select building" data-exp-bldg-switcher>' +
                  buildings.map(function (b) {
                    return '<option value="' + esc(b.id) + '">' + esc(tabLabelForBuilding(b)) + '</option>';
                  }).join('') +
                '</select>' +
                '<span class="dw-wf-select-chevron">' + iconSvg('chevron-down', 13) + '</span>' +
              '</div>' +
            '</header>' +
            '<div class="dw-wf-expanded-main">' +
              '<div class="dw-wf-expanded-stage" data-exp-stage data-no-deck-swipe data-no-tilt>' +
                '<div class="dw-wf-expanded-top-ui">' +
                  '<div class="dw-wf-floating-bar" data-exp-pass-host>' + buildPassSegHtml() + '</div>' +
                  '<div class="dw-wf-floating-bar" role="group" aria-label="Rotate building model">' +
                    '<button type="button" class="dw-wf-icon-btn" data-exp-rot="-30" aria-label="Rotate left">' + iconSvg('arrow-left', 14) + '</button>' +
                    '<button type="button" class="dw-wf-icon-btn" data-exp-rot="reset" aria-label="Reset angle">' + iconSvg('rotate-ccw', 13) + '</button>' +
                    '<button type="button" class="dw-wf-icon-btn" data-exp-rot="30" aria-label="Rotate right">' + iconSvg('arrow-right', 14) + '</button>' +
                  '</div>' +
                '</div>' +

                '<div class="dw-wf-3d-vp" tabindex="0" role="application" data-exp-vp data-no-deck-swipe ' +
                  'aria-label="Interactive 3D architectural model. Drag or press Left and Right arrow keys to rotate."></div>' +

                '<div class="dw-wf-timelapse-bar" data-exp-timelapse data-no-deck-swipe>' +
                  '<label class="dw-wf-tl-label-group" for="dw-wf-s10-tl">' +
                    iconSvg('clock', 14) +
                    '<span class="dw-wf-tl-title">Time of day</span>' +
                  '</label>' +
                  '<div class="dw-wf-tl-slider-wrap">' +
                    '<input id="dw-wf-s10-tl" class="dw-wf-range" type="range" aria-label="Time of day" min="0" max="24" step="0.05" data-exp-tl-input data-no-deck-swipe />' +
                  '</div>' +
                  '<div class="dw-wf-tl-readout">' +
                    '<span class="dw-wf-tl-clock" data-exp-tl-clock></span>' +
                    '<span class="dw-wf-tl-phase" data-exp-tl-phase></span>' +
                  '</div>' +
                '</div>' +
              '</div>' +

              '<aside class="dw-wf-expanded-aside">' +
                '<div>' +
                  '<h2 class="dw-wf-aside-title" data-exp-title></h2>' +
                  '<div class="dw-wf-aside-addr" data-exp-address></div>' +
                '</div>' +
                '<dl class="dw-wf-spec-list">' +
                  '<div><dt class="dw-wf-spec-dt">Architect</dt><dd class="dw-wf-spec-dd" data-exp-arch></dd></div>' +
                  '<div><dt class="dw-wf-spec-dt">Height &amp; floors</dt><dd class="dw-wf-spec-dd" data-exp-height></dd></div>' +
                  '<div><dt class="dw-wf-spec-dt">Structure &amp; facade</dt><dd class="dw-wf-spec-dd" data-exp-facade></dd></div>' +
                  '<div><dt class="dw-wf-spec-dt">Public ground plane</dt><dd class="dw-wf-spec-dd" data-exp-plaza></dd></div>' +
                '</dl>' +
                '<p class="dw-wf-aside-history" data-exp-history></p>' +
              '</aside>' +
            '</div>' +

          '</article>' +
        '</div>';

      stageEl.appendChild(root);

      var wrapEl = root.querySelector('[data-s10-wrap]');
      var passHost5 = root.querySelector('[data-s10-pass-host]');
      var expandedCard = root.querySelector('[data-s10-expanded]');
      var expStage = root.querySelector('[data-exp-stage]');
      var expVp = root.querySelector('[data-exp-vp]');
      var expPassHost = root.querySelector('[data-exp-pass-host]');
      var expTlInput = root.querySelector('[data-exp-tl-input]');
      var expTlClock = root.querySelector('[data-exp-tl-clock]');
      var expTlPhase = root.querySelector('[data-exp-tl-phase]');
      var expTitle = root.querySelector('[data-exp-title]');
      var expAddress = root.querySelector('[data-exp-address]');
      var expArch = root.querySelector('[data-exp-arch]');
      var expHeight = root.querySelector('[data-exp-height]');
      var expFacade = root.querySelector('[data-exp-facade]');
      var expPlaza = root.querySelector('[data-exp-plaza]');
      var expHistory = root.querySelector('[data-exp-history]');
      var expSwitcher = root.querySelector('[data-exp-bldg-switcher]');

      var collection = root.querySelector('.dw-wf-s10-collection');
      api.attachCardTilt(root.querySelector('.dw-wf-s10-bar'), { maxDeg: 2 });
      api.attachCardTilt(expandedCard, { maxDeg: 3 });
      api.lockSwipe(expStage);
      api.lockSwipe(expVp);
      api.lockSwipe(expTlInput);

      var cardControllers = {};
      buildings.forEach(function (b) {
        var cardEl = root.querySelector('[data-tower-card="' + b.id + '"]');
        var stageBox = root.querySelector('[data-tower-stage="' + b.id + '"]');
        var vpBox = root.querySelector('[data-tower-vp="' + b.id + '"]');
        api.attachCardTilt(cardEl, { maxDeg: 3 });
        api.lockSwipe(stageBox);
        api.lockSwipe(vpBox);

        var cv = document.createElement('canvas');
        cv.setAttribute('data-no-deck-swipe', 'true');
        cv.setAttribute('aria-label', b.name + ' true-scale 3D model');
        vpBox.appendChild(cv);

        var eng = createNycEngine(cv, { drawSkyBackdrop: false, filmGrain: 0.0 });
        var ctrl = {
          id: b.id,
          bldg: b,
          cardEl: cardEl,
          stageBox: stageBox,
          vpBox: vpBox,
          canvas: cv,
          engine: eng,
          isPointerDown: false,
          didDrag: false,
          suppressNextClick: false,
          startX: 0,
          startY: 0,
          startYawDeg: STATE.yawByBuilding[b.id]
        };

        stageBox.addEventListener('pointerdown', function (e) {
          if (e.button != null && e.button !== 0) return;
          ctrl.isPointerDown = true;
          ctrl.didDrag = false;
          ctrl.suppressNextClick = false;
          ctrl.startX = e.clientX || 0;
          ctrl.startY = e.clientY || 0;
          ctrl.startYawDeg = STATE.yawByBuilding[b.id];
          if (stageBox.setPointerCapture && e.pointerId != null) {
            try { stageBox.setPointerCapture(e.pointerId); } catch (err) {}
          }
        });

        stageBox.addEventListener('pointermove', function (e) {
          if (!ctrl.isPointerDown) return;
          var dx = (e.clientX || 0) - ctrl.startX;
          var dy = (e.clientY || 0) - ctrl.startY;
          if (!ctrl.didDrag && Math.hypot(dx, dy) >= 5) {
            ctrl.didDrag = true;
            api.pauseReel();
          }
          if (ctrl.didDrag) {
            var rect = stageBox.getBoundingClientRect ? stageBox.getBoundingClientRect() : { width: 200 };
            var w = Math.max(rect.width || 200, 100);
            STATE.yawByBuilding[b.id] = ctrl.startYawDeg + (dx / w) * 290;
            drawCardController(ctrl);
          }
        });

        function finishPointer(e) {
          if (!ctrl.isPointerDown) return;
          ctrl.isPointerDown = false;
          if (stageBox.releasePointerCapture && e && e.pointerId != null) {
            try { stageBox.releasePointerCapture(e.pointerId); } catch (err) {}
          }
          if (ctrl.didDrag) {
            ctrl.suppressNextClick = true;
            setTimeout(function () { ctrl.suppressNextClick = false; }, 80);
          }
          /* Releasing drag immediately resumes continuous orbiting from the released angle! */
        }

        stageBox.addEventListener('pointerup', finishPointer);
        stageBox.addEventListener('pointercancel', finishPointer);
        stageBox.addEventListener('lostpointercapture', finishPointer);

        cardEl.addEventListener('click', function () {
          if (ctrl.suppressNextClick || ctrl.didDrag) {
            ctrl.suppressNextClick = false;
            ctrl.didDrag = false;
            return;
          }
          expandBuildingCard(b.id, cardEl);
        });

        cardEl.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            expandBuildingCard(b.id, cardEl);
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault();
            e.stopPropagation();
            api.pauseReel();
            STATE.yawByBuilding[b.id] += (e.key === 'ArrowRight' ? 24 : -24);
            drawCardController(ctrl);
          }
        });

        cardControllers[b.id] = ctrl;
      });

      /* Expanded Full Building 3D Engine (Subtle film grain in shaded sky backdrop, ZERO auto-rotation!) */
      var expCanvas = document.createElement('canvas');
      expCanvas.setAttribute('data-no-deck-swipe', 'true');
      expVp.appendChild(expCanvas);
      var expEngine = createNycEngine(expCanvas, { drawSkyBackdrop: true, filmGrain: 0.035 });

      function drawCardController(ctrl) {
        var dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2);
        var w = Math.max(64, Math.round((ctrl.vpBox.clientWidth || 220) * dpr));
        var h = Math.max(48, Math.round((ctrl.vpBox.clientHeight || 360) * dpr));
        if (ctrl.canvas.width !== w || ctrl.canvas.height !== h) {
          ctrl.canvas.width = w;
          ctrl.canvas.height = h;
        }
        ctrl.engine.render({
          buildingId: ctrl.id,
          yawDeg: STATE.yawByBuilding[ctrl.id],
          isTrueScale: true,
          renderMode: STATE.renderMode,
          timeHours: 16.2,
          lightPct: 70,
          drawSkyBackdrop: false,
          theme: api.getTheme()
        });
      }

      function drawAllFiveCards() {
        buildings.forEach(function (b) {
          var ctrl = cardControllers[b.id];
          if (ctrl) drawCardController(ctrl);
        });
      }

      function drawExpandedModel() {
        var id = STATE.expandedBuilding;
        if (!id) return;
        var dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2);
        var w = Math.max(200, Math.round((expStage.clientWidth || 820) * dpr));
        var h = Math.max(160, Math.round((expStage.clientHeight || 560) * dpr));
        if (expCanvas.width !== w || expCanvas.height !== h) {
          expCanvas.width = w;
          expCanvas.height = h;
        }
        expEngine.render({
          buildingId: id,
          yawDeg: STATE.yawByBuilding[id],
          isTrueScale: false,
          renderMode: STATE.renderMode,
          timeHours: STATE.timelapseHours,
          lightPct: 72,
          drawSkyBackdrop: true,
          theme: api.getTheme()
        });
      }

      function syncPassControls() {
        var html = buildPassSegHtml();
        passHost5.innerHTML = html;
        expPassHost.innerHTML = html;
      }

      function syncTimelapseUI() {
        if (expTlInput.valueAsNumber !== STATE.timelapseHours) expTlInput.value = String(STATE.timelapseHours);
        expTlClock.textContent = formatClock(STATE.timelapseHours);
        expTlPhase.textContent = formatTimePhase(STATE.timelapseHours);
        expTlInput.setAttribute('aria-valuetext', expTlClock.textContent + ', ' + expTlPhase.textContent);
      }

      function syncExpandedMetadata() {
        var id = STATE.expandedBuilding;
        if (!id) return;
        var b = getBundle().buildings[id];
        if (!b) return;
        expTitle.textContent = b.cardTitle;
        expAddress.textContent = b.address + ' · ' + b.crossStreet;
        expArch.textContent = b.architect;
        expHeight.textContent = b.heightFt + ' ft (' + Math.round(b.heightM) + ' m) · ' + b.floors + ' floors';
        expFacade.textContent = b.structureFacade;
        expPlaza.textContent = b.groundPlane;
        expHistory.textContent = b.cardHistory;

        expSwitcher.value = id;
        root.querySelector('.dw-wf-expanded-aside').scrollTop = 0;
        syncTimelapseUI();
      }

      expSwitcher.addEventListener('change', function () {
        var next = normalizeBuildingId(expSwitcher.value);
        if (!next || next === STATE.expandedBuilding) return;
        api.pauseReel();
        STATE.expandedBuilding = next;
        syncExpandedMetadata();
        drawExpandedModel();
      });

      function expandBuildingCard(bldgId, sourceCardEl) {
        var norm = normalizeBuildingId(bldgId);
        if (!norm) return;
        api.pauseReel();
        api.setOverlayActive(true);
        var firstRect = (!api.isReducedMotion() && sourceCardEl && sourceCardEl.getBoundingClientRect)
          ? sourceCardEl.getBoundingClientRect()
          : null;

        STATE.expandedBuilding = norm;
        wrapEl.classList.add('is-expanded');
        collection.inert = true;
        expandedCard.hidden = false;
        syncExpandedMetadata();
        drawExpandedModel();

        if (firstRect && firstRect.width > 0) {
          var lastRect = expandedCard.getBoundingClientRect();
          if (lastRect.width > 0 && lastRect.height > 0) {
            var sx = clamp(firstRect.width / lastRect.width, 0.15, 1);
            var sy = clamp(firstRect.height / lastRect.height, 0.15, 1);
            var dx = (firstRect.left + firstRect.width * 0.5) - (lastRect.left + lastRect.width * 0.5);
            var dy = (firstRect.top + firstRect.height * 0.5) - (lastRect.top + lastRect.height * 0.5);
            // Do not leave an inline transform that would override card tilt.
            expandedCard.animate([
              { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sx + ',' + sy + ')', opacity: 0.65 },
              { transform: 'none', opacity: 1 }
            ], { duration: 220, easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)' });
          }
        }
        try { expVp.focus({ preventScroll: true }); } catch (e) {}
      }

      function collapseExpandedCard(restoreFocus) {
        if (!STATE.expandedBuilding) return false;
        var prevId = STATE.expandedBuilding;
        STATE.expandedBuilding = null;
        expandedCard.hidden = true;
        wrapEl.classList.remove('is-expanded');
        collection.inert = false;
        api.setOverlayActive(false);
        drawAllFiveCards();
        if (restoreFocus && cardControllers[prevId] && cardControllers[prevId].cardEl) {
          try { cardControllers[prevId].cardEl.focus({ preventScroll: true }); } catch (e) {}
        }
        return true;
      }

      /* Stationary Manual Drag inside Expanded View (Holds Angle Permanently!) */
      var expDragging = false;
      var expStartX = 0;
      var expStartYaw = 0;

      expStage.addEventListener('pointerdown', function (e) {
        if (!STATE.expandedBuilding) return;
        if (e.target && e.target.closest && e.target.closest('button, input, label, .dw-wf-timelapse-bar, .dw-wf-expanded-top-ui')) return;
        api.pauseReel();
        expDragging = true;
        expStartX = e.clientX || 0;
        expStartYaw = STATE.yawByBuilding[STATE.expandedBuilding];
        if (expStage.setPointerCapture && e.pointerId != null) {
          try { expStage.setPointerCapture(e.pointerId); } catch (err) {}
        }
      });

      expStage.addEventListener('pointermove', function (e) {
        if (!expDragging || !STATE.expandedBuilding) return;
        var rect = expStage.getBoundingClientRect ? expStage.getBoundingClientRect() : { width: 640 };
        var w = Math.max(rect.width || 640, 180);
        STATE.yawByBuilding[STATE.expandedBuilding] = expStartYaw + ((e.clientX - expStartX) / w) * 280;
        drawExpandedModel();
      });

      function endExpDrag(e) {
        if (!expDragging) return;
        expDragging = false;
        if (expStage.releasePointerCapture && e && e.pointerId != null) {
          try { expStage.releasePointerCapture(e.pointerId); } catch (err) {}
        }
      }
      expStage.addEventListener('pointerup', endExpDrag);
      expStage.addEventListener('pointercancel', endExpDrag);
      expStage.addEventListener('lostpointercapture', endExpDrag);

      expVp.addEventListener('keydown', function (e) {
        if (!STATE.expandedBuilding) return;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          e.stopPropagation();
          api.pauseReel();
          STATE.yawByBuilding[STATE.expandedBuilding] += (e.key === 'ArrowRight' ? 24 : -24);
          drawExpandedModel();
        }
      });

      expTlInput.addEventListener('input', function () {
        api.pauseReel();
        var val = parseFloat(expTlInput.value);
        STATE.timelapseHours = isFinite(val) ? clamp(val, 0, 24) : 19.5;
        syncTimelapseUI();
        drawExpandedModel();
      });

      root.addEventListener('click', function (e) {
        var passBtn = e.target.closest('[data-s10-pass]');
        if (passBtn) {
          api.pauseReel();
          var nm = passBtn.getAttribute('data-s10-pass');
          if (nm === 'wireframe' || nm === 'clay' || nm === 'shaded') {
            STATE.renderMode = nm;
            syncPassControls();
            if (STATE.expandedBuilding) drawExpandedModel();
            else drawAllFiveCards();
          }
          return;
        }
        var rotBtn = e.target.closest('[data-exp-rot]');
        if (rotBtn && STATE.expandedBuilding) {
          api.pauseReel();
          var act = rotBtn.getAttribute('data-exp-rot');
          if (act === 'reset') {
            var b = getBundle().buildings[STATE.expandedBuilding];
            STATE.yawByBuilding[STATE.expandedBuilding] = (b && typeof b.defaultYawDeg === 'number') ? b.defaultYawDeg : -28;
          } else {
            STATE.yawByBuilding[STATE.expandedBuilding] += Number(act) || 0;
          }
          drawExpandedModel();
          return;
        }
        if (e.target.closest('[data-exp-close]')) {
          api.pauseReel();
          collapseExpandedCard(true);
        }
      });

      /* Continuous Slow Auto-Rotation in 5-Card Collection (Resumes immediately on drag release!) */
      var autoRaf = 0;
      var lastTs = 0;
      var unmounted = false;
      var AUTO_DEG_PER_SEC = 4.2;

      function tickAutoRotate(ts) {
        autoRaf = 0;
        if (unmounted) return;
        var now = ts || Date.now();
        var dtSec = lastTs ? clamp((now - lastTs) / 1000, 0, 0.1) : 0.016;
        lastTs = now;

        if (!STATE.expandedBuilding && !api.isReducedMotion()) {
          for (var i = 0; i < buildings.length; i++) {
            var id = buildings[i].id;
            var ctrl = cardControllers[id];
            if (ctrl && !ctrl.isPointerDown) {
              STATE.yawByBuilding[id] = (STATE.yawByBuilding[id] + AUTO_DEG_PER_SEC * dtSec) % 360;
              drawCardController(ctrl);
            }
          }
        }
        autoRaf = requestAnimationFrame(tickAutoRotate);
      }

      /* Always open 5-card collection rotating on fresh arrival unless deep-linked */
      STATE.expandedBuilding = null;
      drawAllFiveCards();
      autoRaf = requestAnimationFrame(tickAutoRotate);

      var ro = typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(function () {
            if (STATE.expandedBuilding) drawExpandedModel();
            else drawAllFiveCards();
          })
        : null;
      if (ro) {
        ro.observe(root);
        ro.observe(expStage);
        ro.observe(cardControllers[buildings[0].id].vpBox);
      }

      return {
        onThemeChange: function () {
          if (STATE.expandedBuilding) drawExpandedModel();
          else drawAllFiveCards();
        },
        onEscape: function () {
          return collapseExpandedCard(true);
        },
        onLeave: function () {
          unmounted = true;
          cancelAnimationFrame(autoRaf);
          if (ro) ro.disconnect();
        },
        onDispose: function () {
          Object.keys(cardControllers).forEach(function (k) {
            cardControllers[k].engine.destroy();
          });
          expEngine.destroy();
        }
      };
    }
  };

  var batch = [slide09, slide10];
  if (typeof window.registerWorkSlides === 'function') {
    window.registerWorkSlides(batch);
  } else {
    window.DW_SLIDES = window.DW_SLIDES || [];
    window.DW_SLIDES.push.apply(window.DW_SLIDES, batch);
  }
})();
