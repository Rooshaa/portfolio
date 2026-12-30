(() => {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let cleanups = [];
  const vertexSource = `
    attribute vec2 aPosition;
    varying vec2 vUv;
    void main() {
      vUv = aPosition * 0.5 + 0.5;
      gl_Position = vec4(aPosition, 0.0, 1.0);
    }
  `;
  const fragmentSource = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
    varying vec2 vUv;
    uniform float uTime;
    uniform vec2 uPointer;
    uniform vec3 uInk50;
    uniform vec3 uBrand1;
    uniform vec3 uBrand2;
    uniform float uAspect;
    uniform float uSeed;
    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7)) + uSeed) * 43758.5453);
    }
    float flowNoise(vec2 p) {
      vec2 cell = floor(p), f = fract(p);
      f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
      return mix(mix(hash(cell), hash(cell + vec2(1.0, 0.0)), f.x),
        mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0)), f.x), f.y);
    }
    void main() {
      float t = uTime * 1.62;
      vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0) * 2.1
        + 0.5 * vec2(uAspect, 1.0) * 2.8;
      p += (uPointer - 0.5) * 0.12;
      // Smooth domain warping stretches, splits and merges color currents.
      // Independent drifting noise fields have no fixed shape or short loop.
      vec2 warp = vec2(flowNoise(p * 0.8 + vec2(t * 0.13, -t * 0.09)),
        flowNoise(p * 0.8 + vec2(-t * 0.11, t * 0.17) + 19.3));
      vec2 q = p + (warp - 0.5) * 1.4;
      float field1 = 0.75 * flowNoise(q + vec2(t * 0.19, t * 0.07))
        + 0.25 * flowNoise(q * 2.1 + vec2(-t * 0.12, t * 0.16) + 47.2);
      float field2 = 0.75 * flowNoise(q + vec2(-t * 0.15, t * 0.21) + 93.7)
        + 0.25 * flowNoise(q * 2.3 + vec2(t * 0.14, -t * 0.11) + 11.8);
      float brand1 = smoothstep(0.47, 0.96, field1);
      float brand2 = smoothstep(0.47, 0.96, field2);
      vec3 inkBase = mix(vec3(1.0), uInk50, 0.9);
      vec3 color = mix(inkBase, uBrand1, brand1);
      color = mix(color, uBrand2, brand2);
      gl_FragColor = vec4(color, 1.0);
    }
  `;

  function mount(canvas) {
    const root = canvas.closest(".expertise-hero");
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
    if (!gl || !root) return () => {};
    let program, buffer, uniforms;
    let shaders = [];
    let frame, last, elapsed = 0, visible = true, lost = false, disposed = false;
    const pointer = [0.5, 0.5], target = [0.5, 0.5];
    const seed = Math.random() * 1000;
    const colorCanvas = document.createElement("canvas");
    colorCanvas.width = colorCanvas.height = 1;
    const colorContext = colorCanvas.getContext("2d");
    const styles = getComputedStyle(canvas);
    const sampleColor = value => {
      colorContext.fillStyle = value;
      colorContext.fillRect(0, 0, 1, 1);
      return [...colorContext.getImageData(0, 0, 1, 1).data].slice(0, 3).map(channel => channel / 255);
    };
    let ink50, brand1, brand2;
    // Safari can run this before the UI kit's stylesheets arrive. Until the
    // colors exist, the canvas stays clear and the CSS background shows.
    function readColors() {
      const first = styles.getPropertyValue("--color-brand-100").trim();
      const second = styles.getPropertyValue("--color-brand-2-200").trim();
      if (!first || !second) return false;
      ink50 = sampleColor(styles.color);
      brand1 = sampleColor(first);
      brand2 = sampleColor(second);
      canvas.style.opacity = "1";
      return true;
    }

    function setup() {
      function compile(type, source) {
        const shader = gl.createShader(type);
        shaders.push(shader);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
        return shader;
      }
      program = gl.createProgram();
      gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexSource));
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSource));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
      const position = gl.getAttribLocation(program, "aPosition");
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      uniforms = { time: gl.getUniformLocation(program, "uTime"), pointer: gl.getUniformLocation(program, "uPointer"), ink50: gl.getUniformLocation(program, "uInk50"), brand1: gl.getUniformLocation(program, "uBrand1"), brand2: gl.getUniformLocation(program, "uBrand2"), aspect: gl.getUniformLocation(program, "uAspect"), seed: gl.getUniformLocation(program, "uSeed") };
      canvas.dataset.ready = "true";
      canvas.style.opacity = ink50 ? "1" : "0";
    }

    function draw() {
      if (disposed || lost || !program || (!ink50 && !readColors())) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program);
      gl.uniform1f(uniforms.time, reducedMotion.matches ? 0 : elapsed);
      gl.uniform2fv(uniforms.pointer, reducedMotion.matches ? [0.5, 0.5] : pointer);
      gl.uniform3fv(uniforms.ink50, ink50);
      gl.uniform3fv(uniforms.brand1, brand1);
      gl.uniform3fv(uniforms.brand2, brand2);
      gl.uniform1f(uniforms.aspect, canvas.width / canvas.height);
      gl.uniform1f(uniforms.seed, seed);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    function tick(now) {
      frame = undefined;
      if (disposed || lost || !visible || document.hidden || reducedMotion.matches) { last = undefined; return; }
        const dt = Math.min(0.1, (now - (last ?? now)) / 1000);
        last = now;
        elapsed += dt;
        const follow = 1 - Math.exp(-dt * 5);
        pointer.forEach((value, i) => { pointer[i] = value + (target[i] - value) * follow; });
        draw();
      frame = requestAnimationFrame(tick);
    }

    function resume() {
      cancelAnimationFrame(frame);
      frame = last = undefined;
      draw();
      if (!disposed && !lost && visible && !document.hidden && !reducedMotion.matches) frame = requestAnimationFrame(tick);
    }

    function resize() {
      // Layout size, so the hero's 3D tilt does not affect it.
      const bounds = { width: canvas.clientWidth, height: canvas.clientHeight };
      const ratio = Math.min(devicePixelRatio || 1, 1.2, 1000 / Math.max(1, bounds.width));
      canvas.width = Math.max(1, Math.round(bounds.width * ratio));
      canvas.height = Math.max(1, Math.round(bounds.height * ratio));
      draw();
    }

    function move(event) {
      if (event.pointerType === "touch" || reducedMotion.matches) return;
      const bounds = canvas.getBoundingClientRect();
      target[0] = (event.clientX - bounds.left) / bounds.width;
      target[1] = 1 - (event.clientY - bounds.top) / bounds.height;
    }
    function leave() { target.fill(0.5); }
    function contextLost(event) {
      event.preventDefault(); lost = true; canvas.style.opacity = "0"; cancelAnimationFrame(frame);
    }
    function release() {
      shaders.forEach(shader => gl.deleteShader(shader));
      gl.deleteBuffer(buffer); gl.deleteProgram(program);
    }
    function contextRestored() {
      lost = false; shaders = [];
      try { setup(); resize(); resume(); } catch { canvas.style.opacity = "0"; lost = true; }
    }

    try { setup(); } catch { release(); canvas.style.opacity = "0"; return () => {}; }
    const sizeObserver = new ResizeObserver(resize);
    const visibilityObserver = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; resume(); });
    sizeObserver.observe(root); visibilityObserver.observe(root);
    root.addEventListener("pointermove", move); root.addEventListener("pointerleave", leave);
    canvas.addEventListener("webglcontextlost", contextLost); canvas.addEventListener("webglcontextrestored", contextRestored);
    document.addEventListener("visibilitychange", resume); reducedMotion.addEventListener("change", resume);
    window.addEventListener("load", draw);
    resize(); resume();
    return () => {
      window.removeEventListener("load", draw);
      disposed = true; cancelAnimationFrame(frame);
      sizeObserver.disconnect(); visibilityObserver.disconnect();
      root.removeEventListener("pointermove", move); root.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("webglcontextlost", contextLost); canvas.removeEventListener("webglcontextrestored", contextRestored);
      document.removeEventListener("visibilitychange", resume); reducedMotion.removeEventListener("change", resume);
      release();
    };
  }
  window.initPillShaders = (root = document) => {
    cleanups.forEach(cleanup => cleanup());
    cleanups = [...root.querySelectorAll("[data-pill-shader]")].map(mount);
  };
  window.initPillShaders();
})();
