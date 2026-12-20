/* =====================================================================
 * CHAHAT — Vanilla Three.js 3D Universe Scene
 * Exact port of UniverseCanvas, HeroWorld, AboutWorld, ProjectsWorld,
 * ExperienceWorld, MunWorld, AchievementsWorld, SkillsWorld,
 * ContactPortal, and LightningTransitions.
 * =================================================================== */
(function () {
  'use strict';

  const LIGHTNING_THRESHOLDS = [0.09, 0.20, 0.43, 0.55, 0.68, 0.81, 0.93];

  const sceneState = {
    scrollProgress: 0,
    smoothProgress: 0,
    scrollVelocity: 0,
    pointerX: 0,
    pointerY: 0,
    activeSection: 'home',
    activeProject: 'nudge-ai',
    activeSkillCluster: null,
    lightningPulse: 0,
    lightningZoneIndex: 0,
    reducedMotion: false,
    isMobile: false,
  };

  window.sceneState = sceneState;
  window.LIGHTNING_THRESHOLDS = LIGHTNING_THRESHOLDS;

  const SKILL_CLUSTER_META = [
    { id: 'programming', color: '#76C7FF', count: 2, pos: [-3.8, 1.85, -1.2] },
    { id: 'data-analysis', color: '#2979FF', count: 6, pos: [-0.2, 2.15, -2.0] },
    { id: 'visualisation', color: '#76C7FF', count: 3, pos: [3.65, 1.5, -1.1] },
    { id: 'tools', color: '#76C7FF', count: 5, pos: [-2.5, -1.65, -0.4] },
    { id: 'core-strengths', color: '#2979FF', count: 8, pos: [2.55, -1.4, -0.6] },
  ];

  function mod01(v) {
    return ((v % 1) + 1) % 1;
  }

  function checkWebGLSupport() {
    try {
      const canvas = document.createElement('canvas');
      return Boolean(
        window.WebGLRenderingContext &&
          (canvas.getContext('webgl2') || canvas.getContext('webgl'))
      );
    } catch (e) {
      return false;
    }
  }

  function createGlowHalo(THREE, scale, opacity, color) {
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColor: { value: new THREE.Color(color) },
        uOpacity: { value: opacity },
      },
      vertexShader: [
        'varying vec2 vUv;',
        'void main() {',
        '  vUv = uv;',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
        '}',
      ].join('\n'),
      fragmentShader: [
        'uniform vec3 uColor;',
        'uniform float uOpacity;',
        'varying vec2 vUv;',
        'void main() {',
        '  float d = distance(vUv, vec2(0.5));',
        '  float alpha = pow(max(0.0, 1.0 - d * 2.0), 2.4) * uOpacity;',
        '  gl_FragColor = vec4(uColor, alpha);',
        '}',
      ].join('\n'),
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
    mesh.scale.set(scale, scale, 1);
    return mesh;
  }

  function latLonToVec3(THREE, lat, lon, r) {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);
    return new THREE.Vector3(
      -r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi),
      r * Math.sin(phi) * Math.sin(theta)
    );
  }

  function buildBranchingBolt(THREE, seed, start, end, segments) {
    segments = segments || 10;
    const rand = (n) => {
      const x = Math.sin(seed * 127.1 + n * 311.7) * 43758.5453;
      return x - Math.floor(x);
    };

    const pts = [];
    const main = [];
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const p = new THREE.Vector3().lerpVectors(start, end, t);
      if (i > 0 && i < segments) {
        p.x += (rand(i * 3) - 0.5) * 0.85;
        p.y += (rand(i * 3 + 1) - 0.5) * 0.65;
        p.z += (rand(i * 3 + 2) - 0.5) * 0.35;
      }
      main.push(p);
    }
    for (let i = 0; i < main.length - 1; i++) {
      pts.push(main[i].x, main[i].y, main[i].z, main[i + 1].x, main[i + 1].y, main[i + 1].z);
    }

    [3, 6].forEach((idx, b) => {
      const origin = main[idx];
      const dir = new THREE.Vector3(
        (rand(b * 19 + 1) - 0.5) * 1.4,
        (rand(b * 19 + 2) - 0.5) * 1.1,
        (rand(b * 19 + 3) - 0.5) * 0.3
      );
      const mid = origin.clone().addScaledVector(dir, 0.55).add(new THREE.Vector3(0.1, -0.15, 0));
      const tip = origin.clone().add(dir);
      pts.push(origin.x, origin.y, origin.z, mid.x, mid.y, mid.z);
      pts.push(mid.x, mid.y, mid.z, tip.x, tip.y, tip.z);
    });

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return geo;
  }

  /* ===================================================================
   * WORLD BUILDERS
   * ================================================================= */
  function buildCosmicParticles(THREE, count) {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#76C7FF'),
      new THREE.Color('#2979FF'),
      new THREE.Color('#F5F8FF'),
      new THREE.Color('#102746'),
    ];

    for (let i = 0; i < count; i++) {
      const r1 = Math.sin(i * 12.9898) * 43758.5453;
      const r2 = Math.sin(i * 78.233) * 43758.5453;
      const r3 = Math.sin(i * 39.425) * 43758.5453;
      const u1 = r1 - Math.floor(r1);
      const u2 = r2 - Math.floor(r2);
      const u3 = r3 - Math.floor(r3);

      const angle = u1 * Math.PI * 2;
      const radius = 3.2 + Math.pow(u2, 0.7) * 20;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.sin(angle) * radius * 0.72;
      positions[i * 3 + 2] = 10 - u3 * 168;

      const col = palette[i % palette.length];
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.09,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(geo, mat);

    return {
      object: points,
      update: function (t, dt) {
        if (!sceneState.reducedMotion) {
          points.rotation.z += dt * 0.012;
        }
      },
    };
  }

  function buildHeroWorld(THREE) {
    const root = new THREE.Group();

    // Horizon rings
    const hRing1 = new THREE.Mesh(
      new THREE.RingGeometry(2.5, 9.5, 64),
      new THREE.MeshStandardMaterial({
        color: '#08152B',
        metalness: 0.85,
        roughness: 0.25,
        transparent: true,
        opacity: 0.35,
      })
    );
    hRing1.position.set(0, -3.4, -1);
    hRing1.rotation.x = -Math.PI / 2;
    root.add(hRing1);

    const hRing2 = new THREE.Mesh(
      new THREE.RingGeometry(4.4, 4.46, 96),
      new THREE.MeshBasicMaterial({ color: '#2979FF', transparent: true, opacity: 0.35 })
    );
    hRing2.position.set(0, -3.38, -1);
    hRing2.rotation.x = -Math.PI / 2;
    root.add(hRing2);

    const group = new THREE.Group();
    group.position.set(sceneState.isMobile ? 0 : 2.35, sceneState.isMobile ? 1.15 : 0.05, 0);
    root.add(group);

    group.add(createGlowHalo(THREE, 7.5, 0.26, '#2979FF'));
    group.add(createGlowHalo(THREE, 3.6, 0.32, '#76C7FF'));

    // Volumetric light cone
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(2.8, 8.2, 24, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#2979FF',
        transparent: true,
        opacity: 0.055,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      })
    );
    cone.position.set(0, 1.4, -0.5);
    cone.rotation.set(0.15, 0, 0.28);
    group.add(cone);

    // Outer glass icosahedron + edges
    const outerShell = new THREE.Group();
    const icosaGeo = new THREE.IcosahedronGeometry(2.05, 1);
    const icosaEdges = new THREE.EdgesGeometry(icosaGeo);
    icosaGeo.dispose();

    outerShell.add(
      new THREE.Mesh(
        new THREE.IcosahedronGeometry(2.02, 1),
        new THREE.MeshPhysicalMaterial({
          color: '#08152B',
          emissive: '#102746',
          emissiveIntensity: 0.45,
          metalness: 0.25,
          roughness: 0.14,
          transparent: true,
          opacity: 0.22,
          clearcoat: 1,
          clearcoatRoughness: 0.1,
        })
      )
    );
    outerShell.add(
      new THREE.LineSegments(
        icosaEdges,
        new THREE.LineBasicMaterial({ color: '#76C7FF', transparent: true, opacity: 0.58 })
      )
    );
    group.add(outerShell);

    // Inner glowing crystal core
    const innerCore = new THREE.Group();
    const octaGeo = new THREE.OctahedronGeometry(1.18, 0);
    const octaEdges = new THREE.EdgesGeometry(octaGeo);
    octaGeo.dispose();

    innerCore.add(
      new THREE.Mesh(
        new THREE.OctahedronGeometry(0.92, 0),
        new THREE.MeshStandardMaterial({
          color: '#F5F8FF',
          emissive: '#2979FF',
          emissiveIntensity: 1.65,
          metalness: 0.6,
          roughness: 0.12,
        })
      )
    );
    innerCore.add(
      new THREE.LineSegments(
        octaEdges,
        new THREE.LineBasicMaterial({ color: '#F5F8FF', transparent: true, opacity: 0.78 })
      )
    );
    group.add(innerCore);

    // Gyroscopic rings
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.85, 0.025, 16, 120),
      new THREE.MeshStandardMaterial({
        color: '#76C7FF',
        emissive: '#2979FF',
        emissiveIntensity: 0.95,
        metalness: 0.85,
        roughness: 0.2,
      })
    );
    group.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(3.35, 0.016, 16, 128),
      new THREE.MeshStandardMaterial({
        color: '#F5F8FF',
        emissive: '#2979FF',
        emissiveIntensity: 0.45,
        metalness: 0.9,
        roughness: 0.15,
        transparent: true,
        opacity: 0.75,
      })
    );
    group.add(ring2);

    const ring3 = new THREE.Mesh(
      new THREE.TorusGeometry(3.95, 0.01, 12, 128),
      new THREE.MeshBasicMaterial({ color: '#76C7FF', transparent: true, opacity: 0.28 })
    );
    group.add(ring3);

    // Interconnected idea nodes
    const nodesGroup = new THREE.Group();
    const orbitNodes = [];
    for (let i = 0; i < 12; i++) {
      const phi = Math.acos(-1 + (2 * i + 1) / 12);
      const theta = Math.sqrt(12 * Math.PI) * phi;
      const r = 2.65 + (i % 3) * 0.25;
      orbitNodes.push(
        new THREE.Vector3(
          r * Math.cos(theta) * Math.sin(phi),
          r * Math.sin(theta) * Math.sin(phi),
          r * Math.cos(phi)
        )
      );
    }
    const linePts = [];
    for (let i = 0; i < orbitNodes.length; i++) {
      linePts.push(0, 0, 0, orbitNodes[i].x, orbitNodes[i].y, orbitNodes[i].z);
      const next = orbitNodes[(i + 1) % orbitNodes.length];
      linePts.push(
        orbitNodes[i].x, orbitNodes[i].y, orbitNodes[i].z,
        next.x, next.y, next.z
      );
    }
    const nodeLinesGeo = new THREE.BufferGeometry();
    nodeLinesGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePts, 3));
    nodesGroup.add(
      new THREE.LineSegments(
        nodeLinesGeo,
        new THREE.LineBasicMaterial({ color: '#2979FF', transparent: true, opacity: 0.3 })
      )
    );
    orbitNodes.forEach((pos, idx) => {
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(idx % 3 === 0 ? 0.08 : 0.055, 14, 14),
        new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? '#76C7FF' : '#F5F8FF' })
      );
      sphere.position.copy(pos);
      nodesGroup.add(sphere);
    });
    group.add(nodesGroup);

    return {
      object: root,
      update: function (t, dt) {
        const p = sceneState.smoothProgress;
        const motionFactor = sceneState.reducedMotion ? 0.15 : 1;

        const desktopOffsetX = sceneState.isMobile ? 0 : 2.35;
        group.position.x = THREE.MathUtils.lerp(
          group.position.x,
          desktopOffsetX + sceneState.pointerX * 0.45 * motionFactor,
          0.06
        );
        group.position.y = THREE.MathUtils.lerp(
          group.position.y,
          (sceneState.isMobile ? 1.15 : 0.05) +
            Math.sin(t * 0.65) * 0.18 * motionFactor +
            sceneState.pointerY * 0.25 * motionFactor,
          0.06
        );

        const heroExpand = THREE.MathUtils.smoothstep(p, 0.02, 0.18);
        const s = (sceneState.isMobile ? 0.68 : 1.0) * (1 + heroExpand * 0.55);
        group.scale.setScalar(s);

        outerShell.rotation.y += dt * 0.14 * motionFactor;
        outerShell.rotation.x += dt * 0.07 * motionFactor;

        innerCore.rotation.y -= dt * 0.32 * motionFactor;
        innerCore.rotation.z += dt * 0.18 * motionFactor;
        innerCore.scale.setScalar(1 + Math.sin(t * 2.1) * 0.05 * motionFactor);

        ring1.rotation.z += dt * 0.18 * motionFactor;
        ring1.rotation.x = 1.18 + Math.sin(t * 0.5) * 0.08 * motionFactor;

        ring2.rotation.z -= dt * 0.13 * motionFactor;
        ring2.rotation.y = 0.72 + Math.cos(t * 0.45) * 0.1 * motionFactor;

        ring3.rotation.x -= dt * 0.09 * motionFactor;
        ring3.rotation.y += dt * 0.11 * motionFactor;

        nodesGroup.rotation.y += dt * 0.09 * motionFactor;
      },
    };
  }

  function buildAboutWorld(THREE) {
    const root = new THREE.Group();
    root.position.set(0, 0, -20);

    // Neural network cluster
    const neural = new THREE.Group();
    neural.position.set(-3.2, 0.3, -1.5);
    const nodes = [];
    for (let i = 0; i < 26; i++) {
      const a = i * 2.39996;
      const r = 1.6 + ((i * 37) % 100) / 38;
      nodes.push(
        new THREE.Vector3(
          Math.cos(a) * r * 1.45,
          (((i * 53) % 100) / 100 - 0.5) * 4.2,
          Math.sin(a) * r * 0.9
        )
      );
    }
    const linePositions = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        if (nodes[i].distanceTo(nodes[j]) < 2.65) {
          linePositions.push(nodes[i].x, nodes[i].y, nodes[i].z, nodes[j].x, nodes[j].y, nodes[j].z);
        }
      }
    }
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    neural.add(
      new THREE.LineSegments(
        lineGeo,
        new THREE.LineBasicMaterial({ color: '#2979FF', transparent: true, opacity: 0.38 })
      )
    );
    nodes.forEach((n, i) => {
      const sp = new THREE.Mesh(
        new THREE.SphereGeometry(i % 4 === 0 ? 0.11 : 0.06, 12, 12),
        new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? '#76C7FF' : '#F5F8FF' })
      );
      sp.position.copy(n);
      neural.add(sp);
    });
    root.add(neural);

    // Wireframe globe
    const globe = new THREE.Group();
    globe.position.set(3.8, 1.4, -2.2);
    globe.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(1.25, 18, 14),
        new THREE.MeshBasicMaterial({ color: '#76C7FF', wireframe: true, transparent: true, opacity: 0.25 })
      )
    );
    globe.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(0.92, 24, 24),
        new THREE.MeshStandardMaterial({
          color: '#08152B',
          emissive: '#102746',
          emissiveIntensity: 0.6,
          transparent: true,
          opacity: 0.4,
        })
      )
    );
    root.add(globe);

    // Code-inspired translucent slabs
    const slabs = new THREE.Group();
    slabs.position.set(4.1, -1.6, -0.5);
    slabs.rotation.set(0.15, -0.45, 0.08);
    for (let i = 0; i < 3; i++) {
      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 0.08, 0.9),
        new THREE.MeshPhysicalMaterial({
          color: '#102746',
          emissive: '#2979FF',
          emissiveIntensity: 0.25,
          transparent: true,
          opacity: 0.42 - i * 0.08,
          roughness: 0.2,
          metalness: 0.6,
        })
      );
      slab.position.set(i * 0.25, i * 0.32, -i * 0.4);
      slabs.add(slab);
    }
    root.add(slabs);

    // Sound-wave ribbons
    const waveGroup = new THREE.Group();
    waveGroup.position.set(0, -2.4, -3.5);
    const waveGeos = [];
    for (let band = 0; band < 3; band++) {
      const segments = 64;
      const arr = new Float32Array((segments + 1) * 3);
      for (let i = 0; i <= segments; i++) {
        const u = i / segments;
        arr[i * 3] = (u - 0.5) * 11;
        arr[i * 3 + 1] = Math.sin(u * Math.PI * 3.5 + band * 1.2) * (0.45 + band * 0.14);
        arr[i * 3 + 2] = (band - 1) * 0.45;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
      const mat = new THREE.LineBasicMaterial({
        color: band === 1 ? '#76C7FF' : '#2979FF',
        transparent: true,
        opacity: 0.42 - band * 0.06,
      });
      waveGeos.push(g);
      waveGroup.add(new THREE.Line(g, mat));
    }
    root.add(waveGroup);

    return {
      object: root,
      update: function (t, dt) {
        const motion = sceneState.reducedMotion ? 0.15 : 1;
        neural.rotation.y += dt * 0.08 * motion;
        neural.position.y = 0.3 + Math.sin(t * 0.5) * 0.15 * motion;

        globe.rotation.y += dt * 0.18 * motion;
        globe.rotation.z = 0.2;

        if (!sceneState.reducedMotion) {
          waveGeos.forEach((geo, band) => {
            const attr = geo.attributes.position;
            for (let i = 0; i < attr.count; i++) {
              const u = i / (attr.count - 1);
              const env = Math.sin(u * Math.PI);
              const y =
                Math.sin(u * Math.PI * 3.8 + t * (1.2 + band * 0.25) + band * 1.3) *
                (0.38 + band * 0.12) *
                env;
              attr.setY(i, y);
            }
            attr.needsUpdate = true;
          });
        }
      },
    };
  }

  function buildProjectsWorld(THREE, isMobile) {
    const root = new THREE.Group();

    // ---- 01. NUDGE AI: Opportunity Graph ----
    const nudgeGroup = new THREE.Group();
    nudgeGroup.position.set(isMobile ? 0 : 2.35, 0.15, -40.5);
    root.add(nudgeGroup);

    nudgeGroup.add(
      new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.72, 1),
        new THREE.MeshStandardMaterial({
          color: '#E4F2FF',
          emissive: '#2979FF',
          emissiveIntensity: 1.5,
          metalness: 0.5,
          roughness: 0.18,
        })
      )
    );
    nudgeGroup.add(
      new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.08, 0),
        new THREE.MeshBasicMaterial({ color: '#76C7FF', wireframe: true, transparent: true, opacity: 0.42 })
      )
    );
    const nudgeRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.72, 0.014, 10, 72),
      new THREE.MeshBasicMaterial({ color: '#2979FF', transparent: true, opacity: 0.4 })
    );
    nudgeRing.rotation.x = Math.PI / 2;
    nudgeGroup.add(nudgeRing);

    const sourceNodes = [
      { label: 'LinkedIn', pos: new THREE.Vector3(-2.8, 1.35, 0.4), color: '#76C7FF' },
      { label: 'Gmail', pos: new THREE.Vector3(-2.5, -1.2, 0.6), color: '#2979FF' },
      { label: 'GitHub', pos: new THREE.Vector3(0.2, 2.25, -0.4), color: '#76C7FF' },
    ];
    const opportunityNodes = [
      new THREE.Vector3(2.4, 1.45, 0.35),
      new THREE.Vector3(2.9, -0.25, -0.5),
      new THREE.Vector3(2.05, -1.65, 0.65),
      new THREE.Vector3(-0.3, -2.05, -0.7),
    ];

    const allEnds = sourceNodes.map((s) => s.pos).concat(opportunityNodes);
    const curves = allEnds.map((end, idx) => {
      const mid = end.clone().multiplyScalar(0.5).add(new THREE.Vector3(0, idx % 2 === 0 ? 0.5 : -0.4, 0.45));
      return new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), mid, end);
    });

    curves.forEach((c, i) => {
      nudgeGroup.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(c, 28, 0.018, 6, false),
          new THREE.MeshBasicMaterial({
            color: i < 3 ? '#76C7FF' : '#2979FF',
            transparent: true,
            opacity: 0.48,
          })
        )
      );
    });

    const pulses = curves.map(() => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 10, 10),
        new THREE.MeshBasicMaterial({ color: '#F5F8FF' })
      );
      nudgeGroup.add(m);
      return m;
    });

    // Source nodes + projected HTML anchors
    const labelAnchors = [];
    sourceNodes.forEach((node) => {
      const ng = new THREE.Group();
      ng.position.copy(node.pos);
      ng.add(
        new THREE.Mesh(
          new THREE.OctahedronGeometry(0.26, 0),
          new THREE.MeshStandardMaterial({
            color: node.color,
            emissive: '#2979FF',
            emissiveIntensity: 1.1,
            metalness: 0.4,
            roughness: 0.2,
          })
        )
      );
      ng.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(0.42, 16, 16),
          new THREE.MeshBasicMaterial({ color: '#76C7FF', wireframe: true, transparent: true, opacity: 0.28 })
        )
      );
      const anchor = new THREE.Object3D();
      anchor.position.set(0, 0.6, 0);
      ng.add(anchor);
      nudgeGroup.add(ng);

      const el = document.querySelector('.graph-node-label[data-node="' + node.label + '"]');
      if (el) {
        labelAnchors.push({ anchor: anchor, el: el });
      }
    });

    opportunityNodes.forEach((pos) => {
      const sp = new THREE.Mesh(
        new THREE.SphereGeometry(0.17, 16, 16),
        new THREE.MeshStandardMaterial({
          color: '#C8E4FF',
          emissive: '#2979FF',
          emissiveIntensity: 0.85,
        })
      );
      sp.position.copy(pos);
      nudgeGroup.add(sp);
    });

    // ---- 02. MARGSYNC: Miniature 3D City & Transit Grid ----
    const cityGroup = new THREE.Group();
    cityGroup.position.set(isMobile ? 0 : -2.25, -0.75, -53.5);
    cityGroup.rotation.set(0.24, -0.55, 0);
    root.add(cityGroup);

    const platform = new THREE.Mesh(
      new THREE.BoxGeometry(7.4, 0.12, 7.4),
      new THREE.MeshStandardMaterial({ color: '#061224', metalness: 0.85, roughness: 0.28 })
    );
    platform.position.set(0, -0.06, 0);
    cityGroup.add(platform);

    const grid = new THREE.GridHelper(7.2, 12, '#2979FF', '#102746');
    grid.position.set(0, 0.01, 0);
    cityGroup.add(grid);

    for (let gx = -3; gx <= 3; gx++) {
      for (let gz = -3; gz <= 3; gz++) {
        if (gx === 0 || gz === 0) continue;
        const seed = Math.abs(Math.sin(gx * 12.9898 + gz * 78.233));
        const h = 0.45 + seed * 2.15;
        const accent = seed > 0.62;
        const bg = new THREE.Group();
        bg.position.set(gx * 0.92, h / 2, gz * 0.92);
        bg.add(
          new THREE.Mesh(
            new THREE.BoxGeometry(0.56, h, 0.56),
            new THREE.MeshPhysicalMaterial({
              color: accent ? '#102746' : '#08152B',
              emissive: accent ? '#2979FF' : '#08152B',
              emissiveIntensity: accent ? 0.28 : 0.12,
              metalness: 0.6,
              roughness: 0.22,
              transparent: true,
              opacity: 0.88,
            })
          )
        );
        if (accent) {
          const cap = new THREE.Mesh(
            new THREE.BoxGeometry(0.56 * 0.92, 0.02, 0.56 * 0.92),
            new THREE.MeshBasicMaterial({ color: '#76C7FF', transparent: true, opacity: 0.78 })
          );
          cap.position.set(0, h / 2 + 0.01, 0);
          bg.add(cap);
        }
        cityGroup.add(bg);
      }
    }

    const routes = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-3.4, 0.08, 0),
        new THREE.Vector3(-1.2, 0.08, 0),
        new THREE.Vector3(0, 0.08, 0),
        new THREE.Vector3(1.8, 0.08, 0),
        new THREE.Vector3(3.4, 0.08, 0),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.09, -3.4),
        new THREE.Vector3(0, 0.09, -1.4),
        new THREE.Vector3(0, 0.09, 0.1),
        new THREE.Vector3(0, 0.09, 1.8),
        new THREE.Vector3(0, 0.09, 3.4),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.76, 0.1, -2.76),
        new THREE.Vector3(-1.84, 0.1, -1.84),
        new THREE.Vector3(0, 0.1, 0),
        new THREE.Vector3(1.84, 0.1, 1.84),
        new THREE.Vector3(2.76, 0.1, 2.76),
      ]),
    ];

    routes.forEach((r, i) => {
      cityGroup.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(r, 40, 0.032, 6, false),
          new THREE.MeshBasicMaterial({
            color: i === 2 ? '#76C7FF' : '#2979FF',
            transparent: true,
            opacity: 0.78,
          })
        )
      );
    });

    const buses = [];
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 10, 10),
        new THREE.MeshBasicMaterial({ color: '#F5F8FF' })
      );
      cityGroup.add(m);
      buses.push(m);
    }

    const beacon = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.54, 32),
      new THREE.MeshBasicMaterial({ color: '#76C7FF', transparent: true, opacity: 0.72 })
    );
    beacon.position.set(0, 0.14, 0);
    beacon.rotation.x = -Math.PI / 2;
    cityGroup.add(beacon);

    const projVec = new THREE.Vector3();

    return {
      object: root,
      update: function (t, dt, camera, width, height) {
        const motion = sceneState.reducedMotion ? 0.15 : 1;

        const nudgeFocused = sceneState.activeProject === 'nudge-ai';
        nudgeGroup.rotation.y += dt * (nudgeFocused ? 0.18 : 0.09) * motion;
        nudgeGroup.scale.setScalar(
          THREE.MathUtils.lerp(nudgeGroup.scale.x, nudgeFocused ? 1.05 : 0.88, 0.06)
        );
        pulses.forEach((mesh, i) => {
          const u = mod01(t * 0.42 + i * 0.19);
          mesh.position.copy(curves[i].getPoint(i < 3 ? 1 - u : u));
        });

        const cityFocused = sceneState.activeProject === 'margsync';
        cityGroup.rotation.y += dt * (cityFocused ? 0.16 : 0.08) * motion;
        cityGroup.scale.setScalar(
          THREE.MathUtils.lerp(cityGroup.scale.x, cityFocused ? 1.06 : 0.88, 0.06)
        );
        buses.forEach((mesh, i) => {
          const speed = 0.22 + (i % 3) * 0.07;
          const u = mod01(t * speed + i * 0.31);
          mesh.position.copy(routes[i % routes.length].getPoint(u));
        });

        // Update projected 2D HTML labels for Opportunity Graph source nodes
        if (camera && width && height) {
          const dist = Math.abs(camera.position.z - nudgeGroup.position.z);
          const visibleBand = dist < 24 && camera.position.z > -46.5;
          labelAnchors.forEach((item) => {
            if (!visibleBand) {
              item.el.style.opacity = '0';
              item.el.style.pointerEvents = 'none';
              return;
            }
            item.anchor.getWorldPosition(projVec);
            projVec.project(camera);
            if (projVec.z < -1 || projVec.z > 1) {
              item.el.style.opacity = '0';
              item.el.style.pointerEvents = 'none';
              return;
            }
            const x = (projVec.x * 0.5 + 0.5) * width;
            const y = (-projVec.y * 0.5 + 0.5) * height;
            const fade = THREE.MathUtils.clamp(1 - Math.abs(dist - 10) / 14, 0, 1);
            item.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) translate(-50%,-50%)';
            item.el.style.opacity = fade.toFixed(2);
            item.el.style.pointerEvents = fade > 0.25 ? 'auto' : 'none';
          });
        }
      },
    };
  }

  function buildExperienceWorld(THREE) {
    const root = new THREE.Group();
    root.position.set(0, 0, -72);

    const spine = new THREE.Group();
    spine.rotation.set(0, 0, -0.18);
    root.add(spine);

    spine.add(
      new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.028, 12, 12),
        new THREE.MeshBasicMaterial({ color: '#76C7FF', transparent: true, opacity: 0.68 })
      )
    );
    spine.add(
      new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.09, 12, 12),
        new THREE.MeshBasicMaterial({ color: '#2979FF', transparent: true, opacity: 0.14 })
      )
    );

    const hub1 = new THREE.Group();
    hub1.position.set(0, 2.2, 0.4);
    hub1.add(
      new THREE.Mesh(
        new THREE.OctahedronGeometry(0.42, 0),
        new THREE.MeshStandardMaterial({ color: '#F5F8FF', emissive: '#2979FF', emissiveIntensity: 1.4 })
      )
    );
    hub1.add(
      new THREE.Mesh(
        new THREE.TorusGeometry(0.92, 0.02, 12, 48),
        new THREE.MeshBasicMaterial({ color: '#76C7FF', transparent: true, opacity: 0.75 })
      )
    );
    const h1r2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.25, 0.012, 12, 48),
      new THREE.MeshBasicMaterial({ color: '#2979FF', transparent: true, opacity: 0.45 })
    );
    h1r2.rotation.x = Math.PI / 2;
    hub1.add(h1r2);
    spine.add(hub1);

    const hub2 = new THREE.Group();
    hub2.position.set(0, -2.0, -0.4);
    hub2.add(
      new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.44, 0),
        new THREE.MeshStandardMaterial({ color: '#F5F8FF', emissive: '#2979FF', emissiveIntensity: 1.4 })
      )
    );
    const h2r1 = new THREE.Mesh(
      new THREE.TorusGeometry(0.98, 0.02, 12, 48),
      new THREE.MeshBasicMaterial({ color: '#76C7FF', transparent: true, opacity: 0.75 })
    );
    h2r1.rotation.set(0.5, 0.2, 0);
    hub2.add(h2r1);
    const h2r2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.38, 0.012, 12, 48),
      new THREE.MeshBasicMaterial({ color: '#2979FF', transparent: true, opacity: 0.42 })
    );
    h2r2.rotation.set(-0.6, 0.8, 0);
    hub2.add(h2r2);
    spine.add(hub2);

    [-3.8, 3.8].forEach((x, idx) => {
      const panel = new THREE.Mesh(
        new THREE.PlaneGeometry(2.6, 4.4),
        new THREE.MeshPhysicalMaterial({
          color: '#0B1F3E',
          transparent: true,
          opacity: 0.18,
          roughness: 0.2,
          metalness: 0.6,
        })
      );
      panel.position.set(x, idx === 0 ? -0.6 : 0.8, -2.5);
      panel.rotation.y = idx === 0 ? 0.35 : -0.35;
      root.add(panel);
    });

    return {
      object: root,
      update: function (t, dt) {
        const motion = sceneState.reducedMotion ? 0.15 : 1;
        spine.rotation.z = -0.18 + Math.sin(t * 0.35) * 0.03 * motion;
        hub1.rotation.y += dt * 0.45 * motion;
        hub1.rotation.x += dt * 0.2 * motion;
        hub2.rotation.y -= dt * 0.4 * motion;
        hub2.rotation.z += dt * 0.18 * motion;
      },
    };
  }

  function buildMunWorld(THREE, isMobile) {
    const root = new THREE.Group();
    root.position.set(0, 0, -92);

    const globe = new THREE.Group();
    globe.position.set(isMobile ? 0 : 2.1, 0.35, -1.2);
    root.add(globe);

    globe.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(2.12, 32, 32),
        new THREE.MeshPhysicalMaterial({
          color: '#08152B',
          emissive: '#102746',
          emissiveIntensity: 0.45,
          transparent: true,
          opacity: 0.78,
          roughness: 0.3,
          metalness: 0.5,
        })
      )
    );
    globe.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(2.17, 24, 18),
        new THREE.MeshBasicMaterial({ color: '#2979FF', wireframe: true, transparent: true, opacity: 0.22 })
      )
    );

    const dotPts = [];
    const total = 420;
    for (let i = 0; i < total; i++) {
      const phi = Math.acos(-1 + (2 * i + 1) / total);
      const theta = Math.sqrt(total * Math.PI) * phi;
      const r = 2.18;
      dotPts.push(
        r * Math.cos(theta) * Math.sin(phi),
        r * Math.sin(theta) * Math.sin(phi),
        r * Math.cos(phi)
      );
    }
    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute('position', new THREE.Float32BufferAttribute(dotPts, 3));
    globe.add(
      new THREE.Points(
        dotGeo,
        new THREE.PointsMaterial({ color: '#76C7FF', size: 0.045, transparent: true, opacity: 0.75, sizeAttenuation: true })
      )
    );

    const markers = [
      { lat: 28.6, lon: 77.2 },
      { lat: 46.2, lon: 6.1 },
      { lat: 40.7, lon: -74.0 },
      { lat: 51.5, lon: -0.12 },
      { lat: 35.7, lon: 139.7 },
      { lat: -33.8, lon: 151.2 },
      { lat: -1.3, lon: 36.8 },
    ];
    markers.forEach((m, idx) => {
      const sp = new THREE.Mesh(
        new THREE.SphereGeometry(idx === 0 || idx === 1 ? 0.075 : 0.052, 12, 12),
        new THREE.MeshBasicMaterial({ color: idx === 0 ? '#F5F8FF' : '#76C7FF' })
      );
      sp.position.copy(latLonToVec3(THREE, m.lat, m.lon, 2.22));
      globe.add(sp);
    });

    const pairs = [
      [0, 1], [0, 2], [1, 2], [0, 4], [0, 6], [3, 1], [4, 5],
    ];
    pairs.forEach((pair) => {
      const p1 = latLonToVec3(THREE, markers[pair[0]].lat, markers[pair[0]].lon, 2.2);
      const p2 = latLonToVec3(THREE, markers[pair[1]].lat, markers[pair[1]].lon, 2.2);
      const mid = p1.clone().add(p2).multiplyScalar(0.5).normalize().multiplyScalar(3.15);
      const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
      globe.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(curve, 32, 0.015, 6, false),
          new THREE.MeshBasicMaterial({ color: '#76C7FF', transparent: true, opacity: 0.58 })
        )
      );
    });

    // UN-inspired conference chamber ring
    const ringGroup = new THREE.Group();
    ringGroup.position.set(isMobile ? 0 : 2.1, -1.85, -1.2);
    ringGroup.rotation.x = -Math.PI / 2;
    ringGroup.add(
      new THREE.Mesh(
        new THREE.RingGeometry(3.15, 3.65, 64),
        new THREE.MeshStandardMaterial({
          color: '#102746',
          emissive: '#2979FF',
          emissiveIntensity: 0.18,
          metalness: 0.8,
          roughness: 0.28,
          transparent: true,
          opacity: 0.7,
        })
      )
    );
    const outerRim = new THREE.Mesh(
      new THREE.RingGeometry(3.65, 3.7, 64),
      new THREE.MeshBasicMaterial({ color: '#76C7FF', transparent: true, opacity: 0.55 })
    );
    outerRim.position.z = 0.02;
    ringGroup.add(outerRim);
    const innerRim = new THREE.Mesh(
      new THREE.RingGeometry(2.55, 2.58, 64),
      new THREE.MeshBasicMaterial({ color: '#2979FF', transparent: true, opacity: 0.42 })
    );
    innerRim.position.z = 0.01;
    ringGroup.add(innerRim);
    root.add(ringGroup);

    // Illuminated speaking podium & microphone
    const podium = new THREE.Group();
    podium.position.set(isMobile ? 0 : -2.6, -1.25, 1.4);
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.56, 0.2, 24),
      new THREE.MeshStandardMaterial({ color: '#102746', metalness: 0.85, roughness: 0.25 })
    );
    base.position.y = -0.5;
    podium.add(base);
    const stand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.055, 1.4, 16),
      new THREE.MeshStandardMaterial({ color: '#76C7FF', metalness: 0.9, roughness: 0.2 })
    );
    stand.position.y = 0.25;
    podium.add(stand);
    const capsule = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.14, 0.22, 10, 18),
      new THREE.MeshStandardMaterial({
        color: '#E8F4FF',
        emissive: '#2979FF',
        emissiveIntensity: 1.25,
        metalness: 0.75,
        roughness: 0.18,
      })
    );
    capsule.position.y = 1.05;
    podium.add(capsule);

    const waveRings = [];
    for (let i = 0; i < 3; i++) {
      const wr = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.012, 10, 48),
        new THREE.MeshBasicMaterial({ color: '#76C7FF', transparent: true, opacity: 0.4 })
      );
      wr.position.y = 1.08;
      podium.add(wr);
      waveRings.push(wr);
    }
    root.add(podium);

    return {
      object: root,
      update: function (t, dt) {
        const motion = sceneState.reducedMotion ? 0.15 : 1;
        globe.rotation.y += dt * 0.11 * motion;
        waveRings.forEach((mesh, i) => {
          const phase = mod01(t * 0.55 + i * 0.33);
          mesh.scale.setScalar(0.4 + phase * 2.1);
          mesh.material.opacity = (1 - phase) * 0.48;
        });
      },
    };
  }

  function buildAchievementsWorld(THREE) {
    const root = new THREE.Group();
    root.position.set(0, 0, -110);

    const boxGeo = new THREE.BoxGeometry(1.38, 2.05, 0.08);
    const edgeGeo = new THREE.EdgesGeometry(boxGeo);
    boxGeo.dispose();

    const monolithData = [
      { pos: [-4.4, 0.65, -1.8], rot: [0.05, 0.42, -0.04] },
      { pos: [-2.2, -0.45, -0.5], rot: [-0.04, 0.24, 0.02] },
      { pos: [0, 0.75, 0.2], rot: [0.06, 0, 0] },
      { pos: [2.25, -0.4, -0.55], rot: [-0.03, -0.24, -0.02] },
      { pos: [4.45, 0.6, -1.9], rot: [0.04, -0.42, 0.04] },
    ];

    const monoliths = monolithData.map((m, idx) => {
      const g = new THREE.Group();
      g.position.set(m.pos[0], m.pos[1], m.pos[2]);
      g.rotation.set(m.rot[0], m.rot[1], m.rot[2]);
      g.add(
        new THREE.Mesh(
          new THREE.BoxGeometry(1.38, 2.05, 0.08),
          new THREE.MeshPhysicalMaterial({
            color: '#08152B',
            emissive: idx < 2 ? '#2979FF' : '#102746',
            emissiveIntensity: idx < 2 ? 0.36 : 0.2,
            metalness: 0.45,
            roughness: 0.14,
            transparent: true,
            opacity: 0.42,
            clearcoat: 1,
          })
        )
      );
      g.add(
        new THREE.LineSegments(
          edgeGeo,
          new THREE.LineBasicMaterial({
            color: idx < 2 ? '#76C7FF' : '#2979FF',
            transparent: true,
            opacity: idx < 2 ? 0.85 : 0.58,
          })
        )
      );
      const crest = new THREE.Mesh(
        new THREE.PlaneGeometry(0.72, 0.03),
        new THREE.MeshBasicMaterial({ color: '#76C7FF', transparent: true, opacity: 0.8 })
      );
      crest.position.set(0, 0.62, 0.05);
      g.add(crest);
      root.add(g);
      return { group: g, baseY: m.pos[1] };
    });

    return {
      object: root,
      update: function (t) {
        const motion = sceneState.reducedMotion ? 0.12 : 1;
        monoliths.forEach((m, idx) => {
          m.group.position.y = m.baseY + Math.sin(t * 0.75 + idx * 1.1) * 0.16 * motion;
        });
      },
    };
  }

  function buildSkillsWorld(THREE) {
    const root = new THREE.Group();
    root.position.set(0, 0, -124);

    // Bridge lines between clusters
    const arr = [];
    for (let i = 0; i < SKILL_CLUSTER_META.length; i++) {
      const a = SKILL_CLUSTER_META[i].pos;
      const b = SKILL_CLUSTER_META[(i + 1) % SKILL_CLUSTER_META.length].pos;
      arr.push(a[0], a[1], a[2], b[0], b[1], b[2]);
    }
    const p0 = SKILL_CLUSTER_META[0].pos;
    const p4 = SKILL_CLUSTER_META[4].pos;
    arr.push(p0[0], p0[1], p0[2], p4[0], p4[1], p4[2]);
    const bridgeGeo = new THREE.BufferGeometry();
    bridgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    root.add(
      new THREE.LineSegments(
        bridgeGeo,
        new THREE.LineBasicMaterial({ color: '#2979FF', transparent: true, opacity: 0.28 })
      )
    );

    const nodes = SKILL_CLUSTER_META.map((cluster, idx) => {
      const g = new THREE.Group();
      g.position.set(cluster.pos[0], cluster.pos[1], cluster.pos[2]);

      const count = Math.max(4, cluster.count);
      const localPts = [];
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const r = 0.62 + (i % 2) * 0.28;
        localPts.push(
          new THREE.Vector3(Math.cos(angle) * r, Math.sin(angle) * r * 0.72, ((i % 3) - 1) * 0.35)
        );
      }

      g.add(
        new THREE.Mesh(
          new THREE.OctahedronGeometry(0.24, 0),
          new THREE.MeshStandardMaterial({
            color: '#F5F8FF',
            emissive: cluster.color,
            emissiveIntensity: 1.6,
          })
        )
      );

      const eArr = [];
      for (let i = 0; i < localPts.length; i++) {
        eArr.push(0, 0, 0, localPts[i].x, localPts[i].y, localPts[i].z);
        const next = localPts[(i + 1) % localPts.length];
        eArr.push(localPts[i].x, localPts[i].y, localPts[i].z, next.x, next.y, next.z);
      }
      const edgeGeo = new THREE.BufferGeometry();
      edgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(eArr, 3));
      g.add(
        new THREE.LineSegments(
          edgeGeo,
          new THREE.LineBasicMaterial({ color: cluster.color, transparent: true, opacity: 0.5 })
        )
      );

      localPts.forEach((pt, i) => {
        const sp = new THREE.Mesh(
          new THREE.SphereGeometry(0.075, 10, 10),
          new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? '#F5F8FF' : cluster.color })
        );
        sp.position.copy(pt);
        g.add(sp);
      });

      root.add(g);
      return { group: g, id: cluster.id, baseY: cluster.pos[1], index: idx };
    });

    return {
      object: root,
      update: function (t, dt) {
        const motion = sceneState.reducedMotion ? 0.15 : 1;
        nodes.forEach((n) => {
          const selected = sceneState.activeSkillCluster === n.id;
          const dimmed = sceneState.activeSkillCluster && !selected;
          n.group.rotation.y += dt * (selected ? 0.42 : 0.14) * motion;
          n.group.position.y = n.baseY + Math.sin(t * 0.7 + n.index * 1.4) * 0.12 * motion;
          const targetScale = selected ? 1.32 : dimmed ? 0.85 : 1.0;
          n.group.scale.setScalar(THREE.MathUtils.lerp(n.group.scale.x, targetScale, 0.08));
        });
      },
    };
  }

  function buildContactPortal(THREE) {
    const root = new THREE.Group();
    root.position.set(0, 0, -140);

    const portalShader = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 } },
      vertexShader: [
        'varying vec2 vUv;',
        'void main() {',
        '  vUv = uv;',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
        '}',
      ].join('\n'),
      fragmentShader: [
        'uniform float uTime;',
        'varying vec2 vUv;',
        'void main() {',
        '  vec2 c = vUv - 0.5;',
        '  float r = length(c) * 2.0;',
        '  float core = smoothstep(1.0, 0.0, r);',
        '  float pulse = 0.85 + 0.15 * sin(uTime * 1.9 - r * 7.0);',
        '  vec3 col = mix(vec3(0.05, 0.25, 0.85), vec3(0.46, 0.78, 1.0), core) * pulse;',
        '  float alpha = pow(core, 2.1) * 0.52;',
        '  gl_FragColor = vec4(col, alpha);',
        '}',
      ].join('\n'),
    });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), portalShader);
    plane.scale.set(9.2, 9.2, 1);
    root.add(plane);

    const outer = new THREE.Group();
    outer.add(
      new THREE.Mesh(
        new THREE.TorusGeometry(3.9, 0.05, 16, 120),
        new THREE.MeshStandardMaterial({
          color: '#2979FF',
          emissive: '#2979FF',
          emissiveIntensity: 1.1,
          metalness: 0.8,
          roughness: 0.2,
        })
      )
    );
    outer.add(
      new THREE.Mesh(
        new THREE.TorusGeometry(4.35, 0.015, 12, 120, Math.PI * 1.4),
        new THREE.MeshBasicMaterial({ color: '#76C7FF', transparent: true, opacity: 0.55 })
      )
    );
    root.add(outer);

    const mid = new THREE.Group();
    mid.add(
      new THREE.Mesh(
        new THREE.TorusGeometry(3.15, 0.032, 16, 110),
        new THREE.MeshStandardMaterial({
          color: '#76C7FF',
          emissive: '#76C7FF',
          emissiveIntensity: 0.85,
          transparent: true,
          opacity: 0.85,
        })
      )
    );
    root.add(mid);

    const inner = new THREE.Group();
    inner.add(
      new THREE.Mesh(
        new THREE.TorusGeometry(2.35, 0.022, 16, 96, Math.PI * 1.65),
        new THREE.MeshBasicMaterial({ color: '#F5F8FF', transparent: true, opacity: 0.78 })
      )
    );
    root.add(inner);

    return {
      object: root,
      update: function (t, dt) {
        const motion = sceneState.reducedMotion ? 0.15 : 1;
        portalShader.uniforms.uTime.value = t;
        outer.rotation.z += dt * 0.18 * motion;
        mid.rotation.z -= dt * 0.26 * motion;
        inner.rotation.z += dt * 0.34 * motion;
      },
    };
  }

  function buildLightning(THREE) {
    const light = new THREE.PointLight('#76C7FF', 0, 26);
    const group = new THREE.Group();
    group.visible = false;

    const specs = [
      buildBranchingBolt(THREE, 1.3, new THREE.Vector3(-4.2, 2.2, 0), new THREE.Vector3(-1.3, 0.4, 0)),
      buildBranchingBolt(THREE, 4.7, new THREE.Vector3(4.1, -1.6, 0), new THREE.Vector3(1.1, 0.3, 0)),
      buildBranchingBolt(THREE, 9.2, new THREE.Vector3(-2.6, -2.5, 0), new THREE.Vector3(0.4, -0.6, 0)),
    ];

    const mats = specs.map((geo, idx) => {
      const mat = new THREE.LineBasicMaterial({
        color: idx === 1 ? '#F5F8FF' : '#76C7FF',
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      group.add(new THREE.LineSegments(geo, mat));
      return mat;
    });

    const forwardVec = new THREE.Vector3();

    return {
      light: light,
      group: group,
      update: function (t, dt, camera) {
        if (sceneState.reducedMotion) {
          sceneState.lightningPulse = 0;
        } else if (sceneState.lightningPulse > 0) {
          sceneState.lightningPulse = Math.max(0, sceneState.lightningPulse - dt * 2.2);
        }

        const intensity = sceneState.lightningPulse;
        forwardVec.set(0, 0, -1).applyQuaternion(camera.quaternion);
        group.position.copy(camera.position).addScaledVector(forwardVec, 8.5);
        group.quaternion.copy(camera.quaternion);
        group.rotation.z += sceneState.lightningZoneIndex * 1.15;
        group.visible = intensity > 0.02;

        mats.forEach((mat, i) => {
          const flicker = 0.65 + 0.35 * Math.sin(intensity * 26 + i * 2.1);
          mat.opacity = Math.min(0.85, intensity * 0.82 * flicker);
        });

        light.intensity = intensity * 3.2;
        light.position.copy(camera.position);
      },
    };
  }

  /* ===================================================================
   * INITIALISE FULL SCENE
   * =================================================================== */
  window.initUniverseScene = function (onReady, onError) {
    const THREE = window.THREE;
    if (!THREE || !checkWebGLSupport()) {
      if (onError) onError(new Error('WebGL unavailable'));
      return null;
    }

    const canvas = document.getElementById('universe-canvas');
    if (!canvas) {
      if (onError) onError(new Error('Canvas element missing'));
      return null;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch (err) {
      if (onError) onError(err);
      return null;
    }

    const isMobile = window.innerWidth < 768;
    sceneState.isMobile = isMobile;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#050B18');
    scene.fog = new THREE.FogExp2('#050B18', 0.025);

    const camera = new THREE.PerspectiveCamera(
      isMobile ? 58 : 48,
      window.innerWidth / window.innerHeight,
      0.1,
      180
    );
    camera.position.set(0, 0.25, 9.2);

    // Lighting Rig
    scene.add(new THREE.AmbientLight('#76C7FF', 0.44));
    const dir = new THREE.DirectionalLight('#F5F8FF', 1.18);
    dir.position.set(8, 10, 12);
    scene.add(dir);

    const pointLights = [
      [2.5, 1.5, 2, 2.4, 18, '#2979FF'],
      [-3, 1, -20, 1.9, 22, '#76C7FF'],
      [2, 1, -42, 2.2, 24, '#2979FF'],
      [-2, 1, -55, 2.0, 24, '#76C7FF'],
      [0, 2, -72, 1.9, 24, '#2979FF'],
      [2, 1.5, -92, 2.1, 26, '#76C7FF'],
      [0, 2, -110, 1.9, 22, '#2979FF'],
      [0, 1, -124, 2.1, 22, '#76C7FF'],
      [0, 0, -138, 3.2, 28, '#2979FF'],
    ];
    pointLights.forEach((p) => {
      const pl = new THREE.PointLight(p[5], p[3], p[4]);
      pl.position.set(p[0], p[1], p[2]);
      scene.add(pl);
    });

    // Build all worlds
    const particles = buildCosmicParticles(THREE, isMobile ? 650 : 1400);
    const heroWorld = buildHeroWorld(THREE);
    const aboutWorld = buildAboutWorld(THREE);
    const projectsWorld = buildProjectsWorld(THREE, isMobile);
    const experienceWorld = buildExperienceWorld(THREE);
    const munWorld = buildMunWorld(THREE, isMobile);
    const achievementsWorld = buildAchievementsWorld(THREE);
    const skillsWorld = buildSkillsWorld(THREE);
    const contactPortal = buildContactPortal(THREE);
    const lightning = buildLightning(THREE);

    scene.add(particles.object);
    scene.add(heroWorld.object);
    scene.add(aboutWorld.object);
    scene.add(projectsWorld.object);
    scene.add(experienceWorld.object);
    scene.add(munWorld.object);
    scene.add(achievementsWorld.object);
    scene.add(skillsWorld.object);
    scene.add(contactPortal.object);
    scene.add(lightning.light);
    scene.add(lightning.group);

    // Camera spline curves
    const camCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.25, 9.2),
      new THREE.Vector3(-0.9, 0.3, -10.5),
      new THREE.Vector3(0.4, 0.45, -31.0),
      new THREE.Vector3(-0.35, 0.2, -45.5),
      new THREE.Vector3(0.6, 0.15, -62.5),
      new THREE.Vector3(-0.4, 0.35, -81.5),
      new THREE.Vector3(0.0, 0.25, -101.0),
      new THREE.Vector3(0.0, 0.3, -114.5),
      new THREE.Vector3(0.0, 0.0, -130.5),
    ]);

    const lookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.75, 0.0, -1.0),
      new THREE.Vector3(-0.2, 0.0, -21.0),
      new THREE.Vector3(1.1, 0.1, -40.5),
      new THREE.Vector3(-1.0, -0.45, -53.5),
      new THREE.Vector3(0.0, 0.0, -72.0),
      new THREE.Vector3(0.6, -0.1, -92.0),
      new THREE.Vector3(0.0, 0.1, -110.0),
      new THREE.Vector3(0.0, 0.0, -124.0),
      new THREE.Vector3(0.0, 0.0, -141.0),
    ]);

    const colorStops = [
      new THREE.Color('#050B18'),
      new THREE.Color('#08152B'),
      new THREE.Color('#050B18'),
      new THREE.Color('#08152B'),
      new THREE.Color('#050B18'),
      new THREE.Color('#08152B'),
      new THREE.Color('#050B18'),
      new THREE.Color('#02040A'),
    ];

    const posVec = new THREE.Vector3();
    const lookVec = new THREE.Vector3();
    const tempColor = new THREE.Color();

    let width = window.innerWidth;
    let height = window.innerHeight;

    function handleResize() {
      width = window.innerWidth;
      height = window.innerHeight;
      const mobile = width < 768;
      sceneState.isMobile = mobile;
      camera.fov = mobile ? 58 : 48;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.75));
      renderer.setSize(width, height, false);
    }
    window.addEventListener('resize', handleResize);

    let readyFired = false;
    let lastTime = null;
    let startTime = null;
    let stopped = false;

    function animate(now) {
      if (stopped) return;
      try {
        if (startTime === null) {
          startTime = now;
          lastTime = now;
        }
        const dt = Math.max(0, Math.min((now - lastTime) / 1000, 0.05));
        lastTime = now;
        const t = Math.max(0, (now - startTime) / 1000);

        // Smooth camera progress lerp
        const lerpSpeed = sceneState.reducedMotion ? 0.18 : 1 - Math.exp(-dt * 5.2);
        sceneState.smoothProgress = THREE.MathUtils.lerp(
          sceneState.smoothProgress,
          sceneState.scrollProgress,
          lerpSpeed
        );
        const p = THREE.MathUtils.clamp(sceneState.smoothProgress, 0, 1);

        camCurve.getPointAt(p, posVec);
        lookCurve.getPointAt(p, lookVec);

        const parallaxScale = sceneState.reducedMotion ? 0 : sceneState.isMobile ? 0.25 : 0.72;
        camera.position.set(
          posVec.x + sceneState.pointerX * parallaxScale,
          posVec.y + sceneState.pointerY * parallaxScale * 0.55,
          posVec.z
        );
        camera.lookAt(
          lookVec.x + sceneState.pointerX * parallaxScale * 0.35,
          lookVec.y + sceneState.pointerY * parallaxScale * 0.2,
          lookVec.z
        );

        // Smooth atmospheric background / fog color shift
        const scaled = p * (colorStops.length - 1);
        const idx = Math.min(colorStops.length - 2, Math.floor(scaled));
        const frac = scaled - idx;
        tempColor.copy(colorStops[idx]).lerp(colorStops[idx + 1], frac);
        scene.background.copy(tempColor);
        scene.fog.color.copy(tempColor);

        // Update worlds
        particles.update(t, dt);
        heroWorld.update(t, dt);
        aboutWorld.update(t, dt);
        projectsWorld.update(t, dt, camera, width, height);
        experienceWorld.update(t, dt);
        munWorld.update(t, dt);
        achievementsWorld.update(t, dt);
        skillsWorld.update(t, dt);
        contactPortal.update(t, dt);
        lightning.update(t, dt, camera);

        renderer.render(scene, camera);

        if (!readyFired) {
          readyFired = true;
          if (onReady) onReady();
        }
        requestAnimationFrame(animate);
      } catch (err) {
        stopped = true;
        console.error('3D scene render error:', err);
        if (onError) onError(err);
      }
    }

    requestAnimationFrame(animate);
    return { renderer: renderer, scene: scene, camera: camera };
  };
})();
