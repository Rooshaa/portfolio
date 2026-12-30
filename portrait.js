(() => {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let cleanups = [];
  const smoothstep = (low, high, value) => {
    const t = Math.max(0, Math.min(1, (value - low) / (high - low)));
    return t * t * (3 - 2 * t);
  };

  const vertexSource = `
    precision highp float;
    attribute vec3 aHome;
    attribute vec3 aScatter;
    attribute vec3 aOffset;
    attribute float aSeed;
    attribute float aTone;
    attribute float aEdge;
    varying float vTone;
    varying float vPresence;
    varying float vGradient;
    uniform float uTime;
    uniform float uMotion;
    uniform float uAssembly;
    uniform float uDrift;
    uniform float uPointSize;
    uniform vec2 uAngles;
    uniform vec4 uRipple0;
    uniform vec4 uRipple1;
    uniform vec4 uRipple2;

    float ripple(vec4 source, vec2 position) {
      float age = uTime - source.z;
      if (source.w == 0.0 || age < 0.0 || age > 3.0) return 0.0;
      float distance = length(position - source.xy);
      float ring = distance - age * 0.85;
      return exp(-pow(ring / 0.11, 2.0)) * cos(ring * 24.0)
        * exp(-age * 0.9) * source.w;
    }

    void main() {
      float progress = clamp((uAssembly - aSeed * 0.18) / 0.82, 0.0, 1.0);
      float settle = progress >= 1.0 ? 1.0 : 1.0 - exp(-7.0 * progress) * cos(6.0 * progress);
      vec3 position = mix(aScatter, aHome, settle) + aOffset;
      float life = uTime * 0.35;
      // Keep the face rigid; only hair and silhouette carry local waves.
      float faceDistance = length((aHome.xy - vec2(-0.074, 0.1295)) / vec2(0.40, 0.54));
      float flexibility = smoothstep(0.9, 1.4, faceDistance);
      position.x += sin(life * 0.8 + aSeed * 31.0) * 0.003 * uMotion * flexibility;
      position.y += cos(life * 0.6 + aSeed * 23.0) * 0.003 * uMotion * flexibility;
      position.z += (sin(life + aHome.y * 4.0 + aHome.x * 2.0) * 0.025
        + cos(life * 0.7 + aHome.x * 3.0 - aHome.y * 2.0) * 0.01) * uMotion * flexibility;
      position.z += (ripple(uRipple0, aHome.xy) + ripple(uRipple1, aHome.xy)
        + ripple(uRipple2, aHome.xy)) * uMotion * flexibility;
      // Staggered departure/return at the actual silhouette, not the face interior.
      float cycle = 0.5 + 0.5 * sin(uTime * 0.6 + aSeed * 6.283185);
      float departure = smoothstep(0.25, 0.95, cycle) * aEdge * flexibility
        * uMotion * smoothstep(0.85, 1.0, uAssembly);
      vec2 outward = normalize(aHome.xy - vec2(-0.074, 0.1295));
      vec2 tangent = vec2(-outward.y, outward.x);
      position.xy += (outward * 0.12 + tangent * sin(aSeed * 12.0) * 0.035) * departure;
      position.z += sin(aSeed * 9.0) * 0.18 * departure;
      vPresence = (1.0 - smoothstep(0.35, 0.8, departure));
      // Scrolling away: particles lift off one by one, spread and fade.
      float leave = smoothstep(aSeed * 0.6, aSeed * 0.6 + 0.4, uDrift);
      position.xy += (outward * 0.22 + tangent * sin(aSeed * 40.0) * 0.12 + vec2(0.0, 0.2)) * leave;
      position.z += sin(aSeed * 17.0) * 0.4 * leave;
      vPresence *= 1.0 - leave;
      float cy = cos(uAngles.x), sy = sin(uAngles.x);
      float cx = cos(uAngles.y), sx = sin(uAngles.y);
      vec3 turned = vec3(position.x * cy + position.z * sy, position.y,
        position.z * cy - position.x * sy);
      turned = vec3(turned.x, turned.y * cx - turned.z * sx,
        turned.y * sx + turned.z * cx);
      float distance = 3.5 - turned.z;
      // Perspective camera, near=0.1, far=10.0. Each particle has a real XYZ position.
      gl_Position = vec4(turned.xy * 3.4, 1.020202 * distance - 0.2020202, distance);
      // Drifting particles fade out before the canvas edge, never cut by it.
      vec2 edge = abs(gl_Position.xy / distance);
      vPresence *= 1.0 - smoothstep(0.86, 1.0, max(edge.x, edge.y)) * min(uDrift * 6.0, 1.0);
      gl_PointSize = clamp(uPointSize * 3.5 / distance, 1.0, 9.0);
      vTone = aTone;
      vGradient = clamp(aHome.x / 1.85 + 0.5, 0.0, 1.0);
    }
  `;
  const fragmentSource = `
    precision mediump float;
    uniform vec3 uBrand;
    uniform vec3 uBrand2;
    uniform float uGradientShift;
    varying float vTone;
    varying float vPresence;
    varying float vGradient;
    void main() {
      vec2 point = gl_PointCoord * 2.0 - 1.0;
      float squared = dot(point, point);
      if (squared > 1.0) discard;
      // A wider tonal range preserves photo detail without losing circular dots.
      float edge = 1.0 - smoothstep(0.82, 1.0, squared);
      float gradient = clamp(vGradient + uGradientShift, 0.0, 1.0);
      gl_FragColor = vec4(mix(uBrand, uBrand2, gradient), mix(0.35, 1.0, vTone) * edge * vPresence);
    }
  `;

  function webGLRenderer(canvas) {
    const gl = canvas.getContext("webgl", {
      alpha: true, antialias: false, premultipliedAlpha: false,
      powerPreference: "low-power", preserveDrawingBuffer: true
    });
    if (!gl) return null;
    const shaders = [];
    const buffers = [];
    let program;
    let locations;
    let data;
    let lost = false;
    function compile(type, source) {
      const shader = gl.createShader(type);
      shaders.push(shader);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      return shader;
    }
    function setup() {
      program = gl.createProgram();
      gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexSource));
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSource));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);
      locations = Object.fromEntries([
        "uTime", "uMotion", "uAssembly", "uDrift", "uPointSize", "uAngles", "uBrand", "uBrand2", "uGradientShift",
        "uRipple0", "uRipple1", "uRipple2"
      ].map((name) => [name, gl.getUniformLocation(program, name)]));
      if (data) bindData(data);
    }
    function attribute(name, values, size, dynamic = false) {
      const buffer = gl.createBuffer();
      buffers.push(buffer);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, values, dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
      const location = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
      return buffer;
    }
    let offsetBuffer;
    function bindData(next) {
      data = next;
      attribute("aHome", data.homes, 3);
      attribute("aScatter", data.scatter, 3);
      attribute("aSeed", data.seeds, 1);
      attribute("aTone", data.tones, 1);
      attribute("aEdge", data.edges, 1);
      offsetBuffer = attribute("aOffset", data.offsets, 3, true);
    }
    setup();
    return {
      kind: "webgl",
      setData: bindData,
      draw(state) {
        if (lost || !data) return;
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, offsetBuffer);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.offsets);
        gl.uniform1f(locations.uTime, state.time);
        gl.uniform1f(locations.uMotion, state.motion ? 1 : 0);
        gl.uniform1f(locations.uAssembly, state.assembly);
        gl.uniform1f(locations.uDrift, state.drift);
        gl.uniform1f(locations.uPointSize, state.size);
        gl.uniform2fv(locations.uAngles, state.angles);
        gl.uniform3fv(locations.uBrand, state.brand);
        gl.uniform3fv(locations.uBrand2, state.brand2);
        gl.uniform1f(locations.uGradientShift, state.gradientShift);
        state.ripples.forEach((ripple, i) => gl.uniform4fv(locations[`uRipple${i}`], ripple));
        gl.drawArrays(gl.POINTS, 0, data.seeds.length);
      },
      contextLost() { lost = true; },
      contextRestored() {
        lost = false;
        shaders.length = buffers.length = 0;
        setup();
      },
      dispose() {
        buffers.forEach((buffer) => gl.deleteBuffer(buffer));
        shaders.forEach((shader) => gl.deleteShader(shader));
        gl.deleteProgram(program);
      }
    };
  }

  function fallbackRenderer(canvas) {
    const context = canvas.getContext("2d");
    let data;
    return {
      kind: "canvas",
      setData(next) { data = next; },
      draw(state) {
        if (!context || !data) return;
        const width = canvas.width;
        context.clearRect(0, 0, width, width);
        const [yaw, pitch] = state.angles;
        context.globalAlpha = 1;
        for (let i = 0; i < data.seeds.length; i++) {
          const index = i * 3;
          // Match WebGL's source-space gradient, independent of cursor rotation.
          const gradient = Math.max(0, Math.min(1, data.homes[index] / 1.85 + 0.5 + state.gradientShift));
          context.fillStyle = `rgb(${state.brand.map((value, channel) =>
            Math.round((value + (state.brand2[channel] - value) * gradient) * 255)).join(",")})`;
          const t = Math.max(0, Math.min(1, (state.assembly - data.seeds[i] * 0.18) / 0.82));
          const settle = t >= 1 ? 1 : 1 - Math.exp(-7 * t) * Math.cos(6 * t);
          let x = data.scatter[index] + (data.homes[index] - data.scatter[index]) * settle + data.offsets[index];
          let y = data.scatter[index + 1] + (data.homes[index + 1] - data.scatter[index + 1]) * settle + data.offsets[index + 1];
          let z = data.scatter[index + 2] + (data.homes[index + 2] - data.scatter[index + 2]) * settle + data.offsets[index + 2];
          let presence = 1;
          if (state.motion) {
            const life = state.time * 0.35;
            const flexibility = data.flexibility[i];
            x += Math.sin(life * 0.8 + data.seeds[i] * 31) * 0.003 * flexibility;
            y += Math.cos(life * 0.6 + data.seeds[i] * 23) * 0.003 * flexibility;
            z += (Math.sin(life + data.homes[index + 1] * 4 + data.homes[index] * 2) * 0.025
              + Math.cos(life * 0.7 + data.homes[index] * 3 - data.homes[index + 1] * 2) * 0.01) * flexibility;
            for (const ripple of state.ripples) {
              const age = state.time - ripple[2];
              if (ripple[3] && age >= 0 && age < 3) {
                const ring = Math.hypot(data.homes[index] - ripple[0], data.homes[index + 1] - ripple[1]) - age * 0.85;
                z += Math.exp(-((ring / 0.11) ** 2)) * Math.cos(ring * 24) * Math.exp(-age * 0.9) * ripple[3] * flexibility;
              }
            }
            const cycle = 0.5 + 0.5 * Math.sin(state.time * 0.6 + data.seeds[i] * Math.PI * 2);
            const departure = smoothstep(0.25, 0.95, cycle)
              * data.edges[i] * flexibility
              * smoothstep(0.85, 1, state.assembly);
            const outwardX = data.homes[index] + 0.074;
            const outwardY = data.homes[index + 1] - 0.1295;
            const length = Math.max(0.001, Math.hypot(outwardX, outwardY));
            const tangent = Math.sin(data.seeds[i] * 12) * 0.035;
            x += (outwardX * 0.12 - outwardY * tangent) / length * departure;
            y += (outwardY * 0.12 + outwardX * tangent) / length * departure;
            z += Math.sin(data.seeds[i] * 9) * 0.18 * departure;
            presence = (1 - smoothstep(0.35, 0.8, departure));
            const seed = data.seeds[i];
            const leave = smoothstep(seed * 0.6, seed * 0.6 + 0.4, state.drift);
            const swirl = Math.sin(seed * 40) * 0.12;
            x += (outwardX * 0.22 - outwardY * swirl) / length * leave;
            y += ((outwardY * 0.22 + outwardX * swirl) / length + 0.2) * leave;
            z += Math.sin(seed * 17) * 0.4 * leave;
            presence *= 1 - leave;
          }
          const turnedX = x * Math.cos(yaw) + z * Math.sin(yaw);
          const turnedZ = z * Math.cos(yaw) - x * Math.sin(yaw);
          const turnedY = y * Math.cos(pitch) - turnedZ * Math.sin(pitch);
          const depth = y * Math.sin(pitch) + turnedZ * Math.cos(pitch);
          const scale = 3.4 / (3.5 - depth);
          x = width / 2 + turnedX * scale * width / 2;
          y = width / 2 - turnedY * scale * width / 2;
          context.globalAlpha = (0.35 + data.tones[i] * 0.65) * presence;
          context.beginPath();
          context.arc(x, y, state.size * 0.5 * 3.5 / (3.5 - depth), 0, Math.PI * 2);
          context.fill();
        }
        context.globalAlpha = 1;
      },
      contextLost() {}, contextRestored() {}, dispose() {}
    };
  }

  function samplePortrait(image) {
    const sample = document.createElement("canvas");
    sample.width = sample.height = 300;
    const context = sample.getContext("2d", { willReadFrequently: true });
    context.drawImage(image, 0, 0, 300, 300);
    const pixels = context.getImageData(0, 0, 300, 300).data;
    const luminance = new Float32Array(300 * 300);
    for (let i = 0; i < luminance.length; i++) {
      luminance[i] = (pixels[i * 4] * 0.2126 + pixels[i * 4 + 1] * 0.7152 + pixels[i * 4 + 2] * 0.0722) / 255;
    }
    // Filled row envelopes ignore light facial features when locating the outer contour.
    const boundaryDistance = new Float32Array(300 * 300);
    for (let y = 1; y < 299; y++) {
      let left = 300, right = -1;
      for (let x = 1; x < 299; x++) {
        if (luminance[y * 300 + x] < 0.94) { left = Math.min(left, x); right = x; }
      }
      for (let x = left; x <= right; x++) boundaryDistance[y * 300 + x] = 600;
    }
    for (let y = 1; y < 299; y++) for (let x = 1; x < 299; x++) {
      const i = y * 300 + x;
      if (boundaryDistance[i]) boundaryDistance[i] = Math.min(boundaryDistance[i],
        boundaryDistance[i - 1] + 1, boundaryDistance[i - 300] + 1);
    }
    for (let y = 298; y > 0; y--) for (let x = 298; x > 0; x--) {
      const i = y * 300 + x;
      if (boundaryDistance[i]) boundaryDistance[i] = Math.min(boundaryDistance[i],
        boundaryDistance[i + 1] + 1, boundaryDistance[i + 300] + 1);
    }
    const gaussian = (x, y, cx, cy, rx, ry) => Math.exp(-(((x - cx) / rx) ** 2) - ((y - cy) / ry) ** 2);
    const points = [];
    for (let y = 1; y < 300; y += 2) {
      for (let x = 1; x < 300; x += 2) {
        const value = luminance[y * 300 + x];
        // Density preserves the silhouette; tonal variation adds fine detail.
        const density = Math.min(1, Math.max(0, (0.96 - value) / 0.72)) ** 0.8
          * Math.min(1, (1 - y / 300) / 0.15);
        const densityNoise = Math.sin(x * 269.5 + y * 183.3) * 43758.5453;
        if (density < 0.055 || densityNoise - Math.floor(densityNoise) >= density) continue;
        const nx = x / 300, ny = y / 300;
        let smooth = 0;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          smooth += luminance[Math.max(0, Math.min(299, y + dy * 2)) * 300 + Math.max(0, Math.min(299, x + dx * 2))];
        }
        smooth /= 25;
        // Estimated relief, not a scan: face oval, nose, cheeks, eye sockets, hair and shoulders.
        const face = gaussian(nx, ny, 0.46, 0.43, 0.21, 0.29);
        const nose = gaussian(nx, ny, 0.445, 0.405, 0.045, 0.075);
        const cheeks = gaussian(nx, ny, 0.36, 0.46, 0.08, 0.1) + gaussian(nx, ny, 0.56, 0.46, 0.08, 0.1);
        const eyes = gaussian(nx, ny, 0.365, 0.335, 0.05, 0.033) + gaussian(nx, ny, 0.535, 0.335, 0.05, 0.033);
        const shoulders = gaussian(nx, ny, 0.49, 0.8, 0.42, 0.17);
        const hair = (1 - smooth) * gaussian(nx, ny, 0.5, 0.4, 0.44, 0.43);
        const depth = face * 0.22 + nose * 0.12 + cheeks * 0.025 - eyes * 0.025 + hair * 0.1 + shoulders * 0.065;
        const seedValue = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
        const seed = seedValue - Math.floor(seedValue);
        const tone = Math.min(1, Math.max(0, (0.96 - value) / 0.72));
        const edgeWeight = 1 - smoothstep(2, 14, boundaryDistance[y * 300 + x]);
        points.push({ x: (nx - 0.5) * 1.85, y: (0.5 - ny) * 1.85, z: depth, seed, tone, edgeWeight });
      }
    }
    points.sort((a, b) => a.z - b.z);
    const count = points.length;
    const data = {
      homes: new Float32Array(count * 3), scatter: new Float32Array(count * 3),
      offsets: new Float32Array(count * 3), velocities: new Float32Array(count * 3),
      seeds: new Float32Array(count), tones: new Float32Array(count),
      flexibility: new Float32Array(count), edges: new Float32Array(count)
    };
    points.forEach((point, i) => {
      const offset = i * 3;
      data.homes.set([point.x, point.y, point.z], offset);
      const angle = point.seed * Math.PI * 10;
      data.scatter.set([point.x * 0.4 + Math.sin(angle) * (0.6 + point.seed * 0.4),
        point.y * 0.4 + Math.cos(angle) * (0.6 + point.seed * 0.4),
        point.z + (point.seed - 0.5) * 1.2], offset);
      data.seeds[i] = point.seed;
      data.tones[i] = point.tone;
      data.edges[i] = point.edgeWeight;
      const faceDistance = Math.hypot((point.x + 0.074) / 0.40, (point.y - 0.1295) / 0.54);
      const edge = Math.max(0, Math.min(1, (faceDistance - 0.9) / 0.5));
      data.flexibility[i] = edge * edge * (3 - 2 * edge);
    });
    return data;
  }

  function mountPortrait(canvas) {
    const image = canvas.parentElement.querySelector("[data-portrait-source]");
    if (!image || !window.PortraitSource) return () => {};
    let renderer;
    try { renderer = webGLRenderer(canvas); } catch { /* Graceful static renderer below. */ }
    if (!renderer) {
      // A failed WebGL context cannot be changed to 2D on the same canvas.
      const replacement = canvas.cloneNode();
      canvas.replaceWith(replacement);
      canvas = replacement;
      renderer = fallbackRenderer(canvas);
    }
    canvas.dataset.renderer = renderer.kind;
    const cursor = { x: 0, y: 0, targetX: 0, targetY: 0, strength: 0, active: false };
    const look = { x: 0, y: 0, active: false };
    const angles = new Float32Array(2);
    const ripples = Array.from({ length: 3 }, () => new Float32Array([0, 0, -10, 0]));
    let rippleIndex = 0;
    let data;
    let width = 0;
    let ratio = 1;
    let visible = false;
    let disposed = false;
    let drift = 0;
    let parallax = 0;
    let contextLost = false;
    let frameId;
    let lastFrame;
    let clock = 0;
    let brand = [0, 0, 0];
    let brand2 = [0, 0, 0];
    let colorChecked = -1;
    const colorCanvas = document.createElement("canvas");
    colorCanvas.width = colorCanvas.height = 1;
    const colorContext = colorCanvas.getContext("2d", { willReadFrequently: true });

    function updateColor() {
      colorContext.clearRect(0, 0, 1, 1);
      colorContext.fillStyle = getComputedStyle(canvas).color;
      colorContext.fillRect(0, 0, 1, 1);
      brand = [...colorContext.getImageData(0, 0, 1, 1).data].slice(0, 3).map((value) => value / 255);
      brand2 = brand;
      if (document.body.dataset.page === "about") {
        colorContext.fillStyle = getComputedStyle(canvas).getPropertyValue("--color-brand-2").trim();
        colorContext.fillRect(0, 0, 1, 1);
        brand2 = [...colorContext.getImageData(0, 0, 1, 1).data].slice(0, 3).map((value) => value / 255);
      }
      colorChecked = clock;
    }

    function springStep(dt, motion) {
      const follow = 1 - Math.exp(-dt * 10);
      cursor.x += (cursor.targetX - cursor.x) * follow;
      cursor.y += (cursor.targetY - cursor.y) * follow;
      cursor.strength += ((cursor.active && motion ? 1 : 0) - cursor.strength) * follow;
      const yaw = motion && look.active ? look.x * 0.14 : 0;
      const pitch = motion && look.active ? -look.y * 0.09 : 0;
      angles[0] += (yaw - angles[0]) * follow;
      angles[1] += (pitch - angles[1]) * follow;
      if (!motion) {
        data.offsets.fill(0);
        data.velocities.fill(0);
        angles.fill(0);
        return;
      }
      for (let i = 0; i < data.seeds.length; i++) {
        const offset = i * 3;
        const dx = data.homes[offset] - cursor.x;
        const dy = data.homes[offset + 1] - cursor.y;
        const distance = Math.hypot(dx, dy);
        const force = (1 - smoothstep(0, 0.48, distance)) * cursor.strength * data.flexibility[i];
        for (let axis = 0; axis < 3; axis++) {
          const index = offset + axis;
          // Proportional displacement opens small gaps, not a cleared cursor-shaped hole.
          const target = axis === 2 ? force * 0.025
            : (axis === 0 ? dx : dy) * force * 0.28;
          const acceleration = (target - data.offsets[index]) * 70 - data.velocities[index] * 12;
          data.velocities[index] += acceleration * dt;
          data.offsets[index] += data.velocities[index] * dt;
        }
      }
    }

    function draw(dt = 0) {
      if (!data || !width || disposed || contextLost) return;
      const motion = !reducedMotion.matches;
      springStep(dt, motion);
      if (clock - colorChecked > 1 || colorChecked < 0) updateColor();
      const assembly = 1;
      // 0 while the portrait is in view, 1 when it has mostly scrolled away.
      const rect = canvas.parentElement.getBoundingClientRect();
      const leaving = motion ? Math.min(1, Math.max(0, (innerHeight * 0.04 - rect.top) / (rect.height * 0.75))) : 0;
      drift = dt ? drift + (leaving - drift) * (1 - Math.exp(-dt * 10)) : leaving;
      canvas.dataset.drift = drift.toFixed(2);
      // Parallax: the portrait scrolls a little slower than the page.
      const lag = motion ? Math.min(140, Math.max(0, scrollY) * 0.18) : 0;
      parallax = dt ? parallax + (lag - parallax) * (1 - Math.exp(-dt * 14)) : lag;
      canvas.style.transform = parallax > 0.05 ? `translate3d(0, ${parallax.toFixed(2)}px, 0)` : "";
      const state = motion ? "alive" : "still";
      canvas.dataset.state = state;
      canvas.dataset.motion = motion ? "enabled" : "reduced";
      // A gentle ~14-second color drift, without moving or scaling the portrait.
      const gradientShift = motion ? Math.sin(clock * 0.45) * 0.32 : 0;
      renderer.draw({ time: clock, motion, assembly, drift, angles, brand, brand2, gradientShift, ripples,
        size: Math.max(1.4, width / 350) * ratio });
    }

    function tick(time) {
      frameId = undefined;
      const elapsed = Math.min(0.25, Math.max(0, (time - (lastFrame ?? time)) / 1000));
      const dt = Math.min(1 / 30, elapsed);
      lastFrame = time;
      // Ambient waves follow elapsed time even when rendering drops below 30fps.
      clock += elapsed;
      draw(dt);
      if (visible && !document.hidden && !reducedMotion.matches && !disposed && !contextLost) {
        frameId = requestAnimationFrame(tick);
      }
    }

    function updateAnimation() {
      cancelAnimationFrame(frameId);
      frameId = undefined;
      lastFrame = undefined;
      draw();
      if (data && visible && !document.hidden && !reducedMotion.matches && !disposed && !contextLost) {
        frameId = requestAnimationFrame(tick);
      }
    }

    function resize() {
      // Layout size, so the hero's 3D tilt does not affect it.
      width = canvas.clientWidth;
      ratio = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(width * ratio);
      draw();
    }

    function buildParticles() {
      if (disposed || data || !image.naturalWidth) return;
      data = samplePortrait(image);
      renderer.setData(data);
      canvas.dataset.particles = String(data.seeds.length);
      canvas.dataset.edgeParticles = String(data.edges.filter((value, i) => value * data.flexibility[i] > 0.35).length);
      canvas.dataset.depthRange = `${Math.min(...data.homes.filter((_, i) => i % 3 === 2)).toFixed(3)}–${Math.max(...data.homes.filter((_, i) => i % 3 === 2)).toFixed(3)}`;
      canvas.dataset.ready = "true";
      resize();
      updateAnimation();
    }

    function pointerPosition(event) {
      const rect = canvas.getBoundingClientRect();
      return [(event.clientX - rect.left) / rect.width * 2 - 1,
        1 - (event.clientY - rect.top) / rect.height * 2];
    }
    function pointerMove(event) {
      if (event.pointerType === "touch") return;
      const [x, y] = pointerPosition(event);
      cursor.targetX = x;
      cursor.targetY = y;
      cursor.active = true;
    }
    function pointerLeave() { cursor.active = false; }
    function pagePointerMove(event) {
      if (event.pointerType === "touch") return;
      look.x = Math.max(-1, Math.min(1, event.clientX / Math.max(innerWidth, 1) * 2 - 1));
      look.y = Math.max(-1, Math.min(1, 1 - event.clientY / Math.max(innerHeight, 1) * 2));
      look.active = true;
    }
    function pagePointerLeave() {
      look.active = false;
      cursor.active = false;
    }
    function rippleAt(x, y) {
      if (!data || reducedMotion.matches) return;
      ripples[rippleIndex].set([x, y, clock, 0.15]);
      rippleIndex = (rippleIndex + 1) % ripples.length;
      canvas.dataset.ripples = String(Number(canvas.dataset.ripples || 0) + 1);
      updateAnimation();
    }
    function click(event) { rippleAt(...pointerPosition(event)); }
    function keydown(event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        rippleAt(0, 0);
      }
    }
    function lost(event) {
      event.preventDefault();
      contextLost = true;
      renderer.contextLost();
      cancelAnimationFrame(frameId);
    }
    function restored() {
      contextLost = false;
      renderer.contextRestored();
      resize();
      updateAnimation();
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updateAnimation();
    });
    intersectionObserver.observe(canvas);
    canvas.addEventListener("pointermove", pointerMove);
    canvas.addEventListener("pointerleave", pointerLeave);
    document.addEventListener("pointermove", pagePointerMove, { passive: true });
    document.addEventListener("pointerleave", pagePointerLeave);
    window.addEventListener("blur", pagePointerLeave);
    canvas.addEventListener("click", click);
    canvas.addEventListener("keydown", keydown);
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    document.addEventListener("visibilitychange", updateAnimation);
    reducedMotion.addEventListener("change", updateAnimation);
    image.addEventListener("load", buildParticles);
    image.src = window.PortraitSource;
    if (image.complete) buildParticles();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      canvas.removeEventListener("pointermove", pointerMove);
      canvas.removeEventListener("pointerleave", pointerLeave);
      document.removeEventListener("pointermove", pagePointerMove);
      document.removeEventListener("pointerleave", pagePointerLeave);
      window.removeEventListener("blur", pagePointerLeave);
      canvas.removeEventListener("click", click);
      canvas.removeEventListener("keydown", keydown);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
      document.removeEventListener("visibilitychange", updateAnimation);
      reducedMotion.removeEventListener("change", updateAnimation);
      image.removeEventListener("load", buildParticles);
      renderer.dispose();
    };
  }

  window.initPortraits = (root = document) => {
    cleanups.forEach((cleanup) => cleanup());
    cleanups = [...root.querySelectorAll("[data-particle-portrait]")].map(mountPortrait);
  };
  window.initPortraits();
})();
