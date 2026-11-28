'use strict';

(() => {
  const _0x8fe9ed = _0xd2abcd => new THREE.Color(_0xd2abcd);
  const _0x144c40 = {
    uFur: {
      value: _0x8fe9ed("#151515")
    },
    uLight: {
      value: _0x8fe9ed("#f7f4ea")
    },
    uDark: {
      value: _0x8fe9ed("#151515")
    },
    uPatchA: {
      value: _0x8fe9ed("#151515")
    },
    uPatchB: {
      value: _0x8fe9ed("#151515")
    },
    uPoint: {
      value: _0x8fe9ed("#151515")
    },
    uInner: {
      value: _0x8fe9ed("#151515")
    },
    uStripes: {
      value: 0
    },
    uMuzzle: {
      value: 0
    },
    uBib: {
      value: 0
    },
    uCalico: {
      value: 0
    },
    uTuxedo: {
      value: 0
    },
    uPoints: {
      value: 0
    },
    uSoftPoints: {
      value: 0
    },
    uInnerAmt: {
      value: 0
    },
    uShade: {
      value: 0
    },
    uSpots: {
      value: 0
    },
    uVan: {
      value: 0
    },
    uSocks: {
      value: 0
    }
  };
  const _0x46e521 = `
    attribute vec3 rest;
    attribute float along;
    varying vec3 vRest;
    varying vec3 vNormal;
    varying float vAlong;
    void main() {
      #if defined(BODY) || defined(EAR)
        vRest = rest;
      #else
        vRest = position;
      #endif
      vAlong = along;
      vNormal = normalize(normalMatrix * normal);
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      #ifdef ARM
        ${K.ARM_ROOT_PUSH}
      #endif
      gl_Position = projectionMatrix * mv;
    }`;
  const _0x1a42e1 = "\n    uniform vec3 uFur, uLight, uDark, uPatchA, uPatchB, uPoint, uInner;\n    uniform float uStripes, uMuzzle, uBib, uCalico, uTuxedo, uPoints, uSoftPoints, uInnerAmt, uShade, uSpots, uVan, uSocks;\n    varying vec3 vRest;\n    varying vec3 vNormal;\n    varying float vAlong;\n    // Soft-edged ellipse: 1 inside, 0 outside, with a thin anti-aliased edge.\n    // Edges are only a pixel or two wide: flat colour shapes, as in a 2D illustration.\n    float blob(vec2 p, vec2 c, vec2 r) { return 1.0 - smoothstep(0.96, 1.0, length((p - c) / r)); }\n    float blob3(vec3 p, vec3 c, float r) { return 1.0 - smoothstep(r * 0.97, r, length(p - c)); }\n    // A tapering line from a to b, half-width w at a, w * taper at b.\n    float stroke(vec2 p, vec2 a, vec2 b, float w, float taper) {\n      vec2 ab = b - a;\n      float h = clamp(dot(p - a, ab) / dot(ab, ab), 0.0, 1.0);\n      float r = w * mix(1.0, taper, h);\n      return 1.0 - smoothstep(r * 0.88, r, length(p - a - ab * h));\n    }\n    // Rings across a 0..1 coordinate: n bands, each `fill` of a period wide.\n    float rings(float x, float n, float fill) {\n      float f = fract(x * n);\n      float d = abs(f - 0.5);\n      return 1.0 - smoothstep(fill * 0.5 - 0.025, fill * 0.5, d);\n    }\n    void main() {\n      vec3 col = uFur;\n      vec3 p = vRest;\n      // `point`: how far into the colourpoint this spot is.\n      float light = 0.0, dark = 0.0, inner = 0.0, point = 0.0;\n      #ifdef HEAD\n        // Head geometry is a unit sphere scaled (0.56, 0.47, 0.47) by the mesh.\n        if (p.z > 0.0) {\n          vec2 q = p.xy;\n          // Colourpoint mask: a crisp-edged oval over the nose and muzzle that reaches up under the eyes, like a cut-paper shape.\n          // Soft points: a wider oval over eyes, nose and muzzle that fades out towards the brow.\n          point = mix(blob(q, vec2(0.0, -0.3), vec2(0.64, 0.54)),\n                      1.0 - smoothstep(0.62, 1.0, length((q - vec2(0.0, -0.2)) / vec2(0.74, 0.74))), uSoftPoints);\n          // Two lobes under the nose and a little chin: the classic pale cat muzzle.\n          float m = max(max(blob(q, vec2(-0.2, -0.47), vec2(0.27, 0.22)), blob(q, vec2(0.2, -0.47), vec2(0.27, 0.22))),\n                        blob(q, vec2(0.0, -0.66), vec2(0.26, 0.18)));\n          light = max(light, m * uMuzzle);\n          // Tuxedo blaze: the muzzle widens and runs up between the eyes.\n          float blaze = max(m, blob(q, vec2(0.0, -0.1), vec2(0.12, 0.42)) * step(q.y, 0.35));\n          light = max(light, blaze * uTuxedo);\n          // Tabby: three short strokes on the forehead and two on each cheek, like brush marks.\n          float mk = stroke(q, vec2(0.0, 0.48), vec2(0.0, 0.82), 0.055, 0.5);\n          mk = max(mk, stroke(vec2(abs(q.x), q.y), vec2(0.17, 0.46), vec2(0.25, 0.78), 0.045, 0.45));\n          mk = max(mk, stroke(vec2(abs(q.x), q.y), vec2(0.74, 0.02), vec2(0.98, 0.1), 0.045, 0.35));\n          mk = max(mk, stroke(vec2(abs(q.x), q.y), vec2(0.76, -0.17), vec2(0.99, -0.15), 0.04, 0.35));\n          dark = max(dark, mk * uStripes);\n        }\n        // Calico: an orange patch over the left brow and ear, a black one over the right.\n        float pa = blob3(p, vec3(-0.6, 0.7, 0.35), 0.62);\n        float pb = blob3(p, vec3(0.72, 0.55, 0.1), 0.55);\n        // Van: a cap over the crown, parted by a pale blaze down the middle of the brow.\n        float cap = smoothstep(0.0, 0.02, p.y - (p.z > 0.0 ? 0.3 + 0.15 * abs(p.x) : 0.0));\n        cap *= 1.0 - blob(p.xy, vec2(0.0, 0.25), vec2(0.11, 0.42)) * step(0.0, p.z);\n        dark = max(dark, cap * uVan);\n      #endif\n      #ifdef BODY\n        // Lathe body: y is height, angle from the front is atan(x, z).\n        float a = abs(atan(p.x, p.z));\n        float bibW = mix(0.55, 0.85, smoothstep(0.75, 1.2, p.y));\n        float bib = 1.0 - smoothstep(bibW * 0.96, bibW, a);\n        light = max(light, bib * max(uBib, uTuxedo));\n        // Tabby: four bold strokes on each flank that come in from the back and taper to a point\n        // before the chest, as a brush would lay them, rather than rings round the body.\n        float wave = p.y + 0.04 * sin(a * 3.0);\n        float reach = smoothstep(0.95, 1.6, a);\n        float band = 0.0;\n        for (int i = 0; i < 4; i++) {\n          float d = abs(wave - (0.4 + 0.21 * float(i)) + 0.05 * (a - 1.6));\n          float w = 0.055 * reach;\n          band = max(band, 1.0 - smoothstep(w * 0.85, w, d));\n        }\n        dark = max(dark, band * uStripes);\n        float pa = blob3(p, vec3(-0.5, 0.95, -0.3), 0.55);\n        float pb = blob3(p, vec3(0.55, 0.55, -0.15), 0.5) * (1.0 - bib);\n        // Spots: a scatter of round dots over the flanks, where they show from the front, laid\n        // out by angle round the body and height, clear of the bib.\n        float sa = atan(p.x, p.z), spots = 0.0;\n        for (int i = 0; i < 26; i++) {\n          float fi = float(i);\n          float ca = (0.12 + fract(fi * 0.618) * 1.8) * (mod(fi, 2.0) * 2.0 - 1.0);\n          float cy = 0.18 + fract(fi * 0.382 + 0.17) * 0.9;\n          vec2 d = vec2((sa - ca) * 0.55, p.y - cy);\n          float r = 0.055 + 0.02 * fract(fi * 0.7);\n          spots = max(spots, 1.0 - smoothstep(r * 0.88, r, length(d)));\n        }\n        dark = max(dark, spots * (1.0 - bib * max(uBib, uTuxedo)) * uSpots);\n      #endif\n      #ifdef EAR\n        // Ear lathe: radius shrinks from 0.28 at the base to 0 at the tip (y 0.37).\n        // Every point lies on the lathe radius, so the inner ear is a band across the front face.\n        // The point colour starts a little above the base with a crisp edge, like the mask; soft\n        // points come in gradually, so the ear grows out of the head's colour.\n        point = mix(smoothstep(0.09, 0.1, p.y), smoothstep(0.06, 0.2, p.y), uSoftPoints);\n        float rMax = mix(0.28, 0.0, clamp((p.y + 0.06) / 0.43, 0.0, 1.0));\n        inner = (1.0 - smoothstep(0.52, 0.58, abs(p.x) / max(rMax, 0.001))) * smoothstep(0.13, 0.14, p.y) * (1.0 - smoothstep(0.3, 0.31, p.y)) * step(0.0, p.z);\n        dark = max(dark, uVan);\n        #ifdef LEFT\n          float pa = 1.0, pb = 0.0;\n        #else\n          float pa = 0.0, pb = 1.0;\n        #endif\n      #endif\n      #ifdef TAIL\n        // Three wide bands down the tail and a dark tip. Calico tails: white, a black band, an\n        // orange end. Points: dark from a third of the way along.\n        dark = max(dark, rings(vAlong + 0.08, 3.5, 0.42) * step(0.3, vAlong) * uStripes);\n        dark = max(dark, smoothstep(0.88, 0.89, vAlong) * uStripes);\n        float pa = smoothstep(0.62, 0.63, vAlong), pb = smoothstep(0.32, 0.33, vAlong) * (1.0 - pa);\n        point = mix(smoothstep(0.3, 0.31, vAlong), smoothstep(0.0, 0.3, vAlong), uSoftPoints);\n        // Spots run down the tail as short broken bands; a Van's tail is coloured from the root.\n        dark = max(dark, rings(vAlong, 6.0, 0.3) * step(0.15, vAlong) * uSpots);\n        dark = max(dark, smoothstep(0.08, 0.09, vAlong) * uVan);\n      #endif\n      #ifdef ARM\n        // No stripes on the legs: at this size they read as rings round a tube.\n        // Calico forelegs are white, as on most real calicos.\n        float pa = 0.0, pb = 0.0;\n        // Points: dark boots from halfway down the leg, crisp at the top; soft points darken the\n        // leg gradually from the elbow down.\n        point = mix(smoothstep(0.55, 0.56, vAlong), smoothstep(0.3, 0.8, vAlong), uSoftPoints);\n        light = max(light, smoothstep(0.6, 0.61, vAlong) * uSocks);\n      #endif\n      col = mix(col, uPatchA, pa * uCalico);\n      col = mix(col, uPatchB, pb * uCalico);\n      col = mix(col, uPoint, point * uPoints);\n      col = mix(col, uDark, dark);\n      col = mix(col, uLight, light);\n      col = mix(col, uInner, inner * uInnerAmt);\n      // Soft volume: lit from the top left, a touch darker towards the silhouette and underneath.\n      vec3 n = normalize(vNormal);\n      // Only the sides darken: a dark top edge would draw a seam where the ears meet the head.\n      float lit = dot(n, normalize(vec3(-0.35, 0.75, 0.55)));\n      float edge = (1.0 - clamp(n.z, 0.0, 1.0)) * abs(n.x);\n      // Where the ears grow out of the head, the ear's front face sits over the head's turning\n      // edge; shading them differently outlines the skull through the ear. So the top of the head\n      // and the ears share one even shade, matching the light the brow already gets.\n      #ifdef HEAD\n        float calm = smoothstep(0.05, 0.45, p.y);\n        lit = mix(lit, 0.8, calm);\n        edge *= 1.0 - calm;\n      #endif\n      #ifdef EAR\n        lit = 0.8;\n        edge = 0.0;\n      #endif\n      col *= 1.0 + uShade * (0.18 * lit - 0.4 * edge * edge - 0.05);\n      gl_FragColor = vec4(col, 1.0);\n    }";
  K.furMaterial = (_0x7b35fc, _0x2e9f3a = 0) => {
    const _0x9da218 = {
      [_0x7b35fc]: 1
    };
    if (_0x2e9f3a < 0) {
      _0x9da218.LEFT = 1;
    }
    return new THREE.ShaderMaterial({
      uniforms: _0x144c40,
      vertexShader: _0x46e521,
      fragmentShader: _0x1a42e1,
      defines: _0x9da218
    });
  };
  K.setFur = _0x1c8251 => {
    for (const _0x4a3862 of ["fur", "light", "dark", "patchA", "patchB", "point", "inner"]) {
      _0x144c40["u" + _0x4a3862[0].toUpperCase() + _0x4a3862.slice(1)].value.set(_0x1c8251[_0x4a3862] || _0x1c8251.fur);
    }
    for (const _0x1bcd14 of ["stripes", "muzzle", "bib", "calico", "tuxedo", "points", "softPoints", "innerAmt", "shade", "spots", "van", "socks"]) {
      _0x144c40["u" + _0x1bcd14[0].toUpperCase() + _0x1bcd14.slice(1)].value = _0x1c8251[_0x1bcd14] || 0;
    }
  };
})();