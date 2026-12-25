/**
 * The glass sphere that floats over the project directory (WebGL2).
 *
 * It is ray traced per pixel, not a blurred overlay. For every pixel of the
 * sphere the fragment shader sends a ray into the glass, bends it at the front
 * surface, crosses the ball, bends it again at the back and follows it down to
 * the page behind. What it finds there is the directory itself:
 *
 *   - the names, arrows and dividers are drawn into a mask texture from the
 *     exact positions of the HTML text (redrawn only on resize or font load)
 *   - the panel's, the dividers' and each row's colour are read from the HTML
 *     every frame, so a hover fade or a theme change happens inside the glass
 *     at the same moment as outside it
 *
 * The HTML text stays the real thing: the canvas only covers the sphere and
 * its shadow, never takes a click, and if WebGL2 is missing nothing is drawn
 * and the directory works the same. Where the sphere pokes out past the
 * directory's edge, the page simply shows through the clear glass.
 */

const DIAMETER = 0.29; // of the directory's width
const CANVAS = 1.7; // canvas size in sphere diameters, leaves room for the shadow
const MAX_DPR = 2;
const MASK_SCALE = 1.5; // the glass magnifies, so the mask is drawn sharper than the screen

// Motion. The sphere is a mass on a spring whose far end chases the pointer,
// so it starts late, speeds up, and settles with a slight overshoot.
const CHASE = 14; // 1/s, how fast the spring's end reaches the pointer
const STIFFNESS = 95;
const DAMPING = 14;
const STEP = 1 / 240; // s, physics step

export const ARROW_PATH = "M2.5 21.5L21 3M10.5 3H21V13.5"; // in a 24x24 box
export const ARROW_WIDTH = 2.4;

const VERT = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

// Space: x right, y DOWN (like the page), z toward the viewer. The sphere has
// radius 1 and the page is the plane z = -FLOOR.
const FRAG = `#version 300 es
precision highp float;
precision highp int;

uniform sampler2D uMask;   // r: names and arrows, g: dividers
uniform sampler2D uColors; // one texel per row
uniform vec3 uPanel;       // the directory's background, sRGB
uniform vec3 uRule;        // its dividers, sRGB
uniform vec2 uOrigin;      // canvas corner on the directory, px
uniform vec2 uCenter;      // sphere centre on the directory, px
uniform vec2 uSize;        // directory size, px
uniform float uCorner;     // directory corner radius, px
uniform float uRadius;     // px
uniform float uDpr;
uniform float uHeight;     // canvas height, device px
uniform vec2 uStretch;     // direction and amount the moving glass stretches
uniform vec2 uSway;        // how far the room's reflections lag behind
uniform float uTime;
out vec4 outColor;

const float PI = 3.14159265;
const float FLOOR = 1.16;       // the ball hovers a little above the page
const float BEND = 0.21;        // index above air at the core; it thins out toward the rim,
                                // which magnifies the middle and squeezes the edges
const float DISPERSION = 0.05;  // index spread between green and red/blue near the rim
const int BANDS = 18;           // wavelengths traced per pixel

vec3 toLinear(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
vec3 toSrgb(vec3 c) { return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }

// The directory's colour at a point (in sphere radii from the centre), with
// alpha 0 past its rounded corners.
vec4 page(vec2 at, float lod) {
  vec2 q = abs(uCenter + at * uRadius - uSize * 0.5) - uSize * 0.5 + uCorner;
  float edge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uCorner;
  vec2 uv = (uCenter + at * uRadius) / uSize;
  vec2 ink = textureLod(uMask, uv, lod).rg;
  int rows = textureSize(uColors, 0).x;
  int row = clamp(int(floor(uv.y * float(rows))), 0, rows - 1);
  vec3 color = toLinear(texelFetch(uColors, ivec2(row, 0), 0).rgb);
  float on = clamp(0.5 - edge, 0.0, 1.0);
  return vec4(mix(mix(toLinear(uPanel), toLinear(uRule), ink.g), color, ink.r) * on, on);
}

// Where the ray for front-surface point n lands on the page, for one index.
vec2 throughGlass(vec3 n, float ior) {
  vec3 d = refract(vec3(0.0, 0.0, -1.0), n, 1.0 / ior);
  vec3 back = n - 2.0 * dot(n, d) * d;
  vec3 o = refract(d, -back, ior);
  return back.xy + o.xy * (back.z + FLOOR) / max(-o.z, 0.12);
}

// A rectangular light with soft edges, seen in direction d.
float softbox(vec3 d, vec3 dir, vec2 size, float roll, float soft) {
  float f = dot(d, dir);
  if (f <= 0.02) return 0.0;
  vec3 u = normalize(cross(vec3(0.0, 1.0, 0.0), dir));
  vec3 v = cross(dir, u);
  vec2 q = vec2(dot(d, u), dot(d, v)) / f;
  q = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * q;
  vec2 e = smoothstep(size + soft, size - soft, abs(q));
  return e.x * e.y;
}

// The studio around the ball: a dim room, a window, a strip light and a low kicker.
vec3 room(vec3 d) {
  d = normalize(d + vec3(uSway, 0.0));
  float up = -d.y;
  vec3 c = mix(vec3(0.02, 0.02, 0.03), vec3(0.30, 0.34, 0.42), smoothstep(-0.5, 1.0, up));
  vec3 key = normalize(vec3(-0.66, -0.74, 0.12));
  float window = softbox(d, key, vec2(0.34, 0.24), 0.45, 0.03);
  window *= 1.0 - 0.85 * softbox(d, key, vec2(0.012, 1.0), 0.45, 0.012);
  c += window * mix(5.0, 17.0, smoothstep(0.35, 1.0, up)) * vec3(0.95, 0.98, 1.0);
  c += softbox(d, normalize(vec3(0.97, 0.1, -0.1)), vec2(0.07, 0.8), 0.12, 0.05) * vec3(6.0, 6.6, 8.0);
  c += softbox(d, normalize(vec3(0.3, 0.95, -0.05)), vec2(0.6, 0.06), -0.3, 0.06) * vec3(4.2, 3.4, 3.8);
  return c;
}

float schlick(float c, float f0) { return f0 + (1.0 - f0) * pow(1.0 - c, 5.0); }

// Interference colours of a thin film (thickness in nm) at a viewing angle.
vec3 film(float c, float nm) {
  float inside = sqrt(1.0 - (1.0 - c * c) / (1.38 * 1.38));
  return 0.5 - 0.5 * cos(4.0 * PI * 1.38 * nm * inside / vec3(640.0, 535.0, 455.0));
}

vec3 band(float t) { return max(1.0 - abs(t - vec3(0.12, 0.5, 0.88)) * vec3(2.9), 0.0); }

// Colour (premultiplied) and how much of the page behind it hides.
vec4 glass(vec2 p, float r, vec2 frag) {
  vec3 n = vec3(p, sqrt(max(1.0 - r * r, 0.0)));

  // Refraction, one ray per wavelength. The middle stays clean; toward the rim
  // the colours part.
  float ior = 1.0 + BEND * (1.0 - r * r * r);
  float spread = DISPERSION * mix(0.12, 1.0, smoothstep(0.3, 0.85, r)) * mix(1.0, 0.35, smoothstep(0.88, 1.0, r));
  vec2 mid = throughGlass(n, ior) * uRadius / uSize * vec2(textureSize(uMask, 0));
  float lod = clamp(log2(max(length(dFdx(mid)), length(dFdy(mid)))) - 0.35, 0.0, 4.0);
  float jitter = fract(52.9829189 * fract(dot(frag, vec2(0.06711056, 0.00583715)))) - 0.5;
  vec3 seen = vec3(0.0), sum = vec3(0.0);
  float solid = 0.0;
  for (int i = 0; i < BANDS; i++) {
    float t = clamp((float(i) + 0.5 + jitter) / float(BANDS), 0.0, 1.0);
    vec3 w = band(t);
    vec4 s = page(throughGlass(n, max(ior + (t - 0.5) * 2.0 * spread, 1.001)), lod);
    seen += w * s.rgb;
    solid += s.a / float(BANDS);
    sum += w;
  }
  seen /= sum;

  // Reflection off the front. Near the rim the reflected ray runs down to the
  // page, so the glass picks up the letters around it.
  float fresnel = schlick(n.z, 0.045);
  vec3 up = reflect(vec3(0.0, 0.0, -1.0), n);
  vec3 mirrored = room(up);
  if (up.z < -0.02) {
    vec2 hit = n.xy + up.xy * min((n.z + FLOOR) / -up.z, 4.0);
    mirrored = mix(mirrored, page(hit, 4.5).rgb, smoothstep(0.1, 0.8, -up.z) * 0.6);
  }

  // One bounce inside the ball: a second, upside-down copy of the lights.
  vec3 d = refract(vec3(0.0, 0.0, -1.0), n, 1.0 / 1.45);
  vec3 back = n - 2.0 * dot(n, d) * d;
  vec3 d2 = reflect(d, back);
  vec3 exitAt = back - 2.0 * dot(back, d2) * d2;
  vec3 inner = room(refract(d2, -exitAt, 1.45)) * schlick(dot(-d2, back), 0.05);

  // A film a few hundred nanometres thick gives the rim its rainbow.
  float swirl = sin(p.x * 2.6 + p.y * 1.7 + uTime * 0.25) + sin(p.y * 3.1 - p.x * 1.3 - uTime * 0.19);
  vec3 rainbow = film(n.z, 520.0 + 80.0 * swirl);
  float rim = pow(1.0 - n.z, 2.6);
  float lit = mix(0.45, 1.0, smoothstep(-0.2, 1.0, abs(dot(p, vec2(0.78, 0.62)))));
  vec3 sheen = rainbow * rainbow * rim * lit * 0.8;

  vec3 c = mirrored * fresnel * mix(vec3(1.0), rainbow * 1.7, 0.3 + 0.5 * rim);
  c += inner * mix(vec3(1.0), rainbow * 1.5, 0.5) * 0.4 + sheen;
  // The hairline of light that rounds off polished glass.
  c += vec3(0.75, 0.82, 0.95) * smoothstep(0.965, 0.995, r) * mix(0.35, 1.0, lit);
  float hides = max(fresnel, rim * 0.6 * lit);
  return vec4(seen * (1.0 - hides) + c, 1.0 - (1.0 - solid) * (1.0 - hides));
}

void main() {
  vec2 frag = vec2(gl_FragCoord.x, uHeight - gl_FragCoord.y);
  vec2 p = (uOrigin + frag / uDpr - uCenter) / uRadius;
  float speed = length(uStretch);
  if (speed > 0.0001) {
    vec2 a = uStretch / speed;
    float along = dot(p, a);
    p += a * along * (1.0 / (1.0 + speed) - 1.0) + (p - a * along) * speed * 0.5;
  }
  float r = length(p);
  float px = 1.0 / (uRadius * uDpr);
  float cover = smoothstep(1.0 + px * 0.5, 1.0 - px * 1.5, r);

  // Derivatives need every pixel of a quad traced, so the ball is always evaluated.
  vec4 ball = glass(r > 0.9995 ? p / r * 0.9995 : p, min(r, 0.9995), frag);

  // The shadow falls away from the window, tight where the ball nearly touches
  // the page, with a faint pool of focused light inside it.
  float wide = exp(-pow(max(length((p - vec2(0.12, 0.17)) * vec2(1.0, 0.97)) - 0.72, 0.0) * 3.4, 2.0));
  float tight = exp(-max(r - 1.0, 0.0) * 13.0) * smoothstep(-0.9, 0.9, dot(p, vec2(0.62, 0.72)));
  float shade = clamp(wide * 0.5 + tight * 0.35, 0.0, 0.8) * smoothstep(1.68, 1.3, r);
  float pool = exp(-pow((length(p - vec2(0.80, 0.93)) - 0.02) * 4.6, 2.0));
  vec3 glow = pool * film(0.7, 430.0 + 260.0 * length(p - vec2(0.7, 0.8))) * 0.055;

  outColor = vec4(mix(glow, toSrgb(clamp(ball.rgb, 0.0, 1.0)), cover), mix(shade, ball.a, cover));
}`;

function buildProgram(gl) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (!gl.isContextLost()) console.warn("Glass sphere is off:", gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

function makeTexture(gl, unit, minFilter, magFilter) {
  const texture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, minFilter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, magFilter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

// The directory's top-left corner inside its border, in window coordinates.
function corner(directory) {
  const box = directory.getBoundingClientRect();
  return { left: box.left + directory.clientLeft, top: box.top + directory.clientTop };
}

// Draws what the glass looks at. Letters are placed one by one from the
// browser's own layout, so tracking and kerning match the HTML exactly.
function drawMask(mask, directory, rows, scale) {
  const box = { ...corner(directory), width: directory.clientWidth, height: directory.clientHeight };
  mask.width = Math.round(box.width * scale);
  mask.height = Math.round(box.height * scale);
  const ctx = mask.getContext("2d");
  ctx.scale(mask.width / box.width, mask.height / box.height);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, box.width, box.height);
  const range = document.createRange();
  rows.forEach((row, i) => {
    const rowBox = row.getBoundingClientRect();
    if (i) {
      ctx.fillStyle = "#0f0";
      ctx.fillRect(0, rowBox.top - box.top - 1, box.width, 1);
    }

    const name = row.querySelector(".prism-name");
    const text = name.firstChild;
    const style = getComputedStyle(name);
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#f00";
    const stretch = name.getBoundingClientRect().width / name.offsetWidth; // from CSS, see .prism-name
    const { fontBoundingBoxAscent: ascent, fontBoundingBoxDescent: descent } = ctx.measureText("H");
    let at = 0;
    for (const letter of text.data) {
      range.setStart(text, at);
      range.setEnd(text, (at += letter.length));
      const r = range.getBoundingClientRect();
      const baseline = r.top + (r.height - ascent - descent) / 2 + ascent;
      ctx.save();
      ctx.translate(r.left - box.left, baseline - box.top);
      ctx.scale(stretch, 1);
      ctx.fillText(letter, 0, 0);
      ctx.restore();
    }

    const arrow = row.querySelector(".prism-arrow").getBoundingClientRect();
    ctx.save();
    ctx.translate(arrow.left - box.left, arrow.top - box.top);
    ctx.scale(arrow.width / 24, arrow.height / 24);
    ctx.strokeStyle = "#f00";
    ctx.lineWidth = ARROW_WIDTH;
    ctx.stroke(new Path2D(ARROW_PATH));
    ctx.restore();
  });
}

const rgb = (color) => color.match(/[\d.]+/g).slice(0, 3).map(Number); // from "rgb(r, g, b)"
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

/**
 * Starts the sphere on a directory. `canvas` must be inside `directory`, whose
 * rows are `.prism-row` elements of equal height.
 * Returns { setPaused, stop }.
 */
export function startGlassSphere(directory, canvas) {
  const off = { setPaused() {}, stop() {} };
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) return off;

  const rows = [...directory.querySelectorAll(".prism-row")];
  const mask = document.createElement("canvas");
  const colors = new Uint8Array(rows.length * 4);
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const cleanup = new AbortController();
  const on = (target, type, fn) => target.addEventListener(type, fn, { signal: cleanup.signal, passive: true });

  let gpu = null; // program, textures and uniforms; rebuilt if the context is lost
  let width = 0, height = 0, corners = 0, radius = 0, dpr = 1, side = 0;
  let quality = 1; // drops on machines that can't keep up
  let pointer = null; // last pointer position in the window while it is over the directory
  let focused = null; // row with keyboard focus
  let visible = false, paused = false, stopped = false;
  let frame = 0, last = 0, clock = 0, slow = 0;
  const pos = { x: 0, y: 0 }, vel = { x: 0, y: 0 }, lead = { x: 0, y: 0 };

  const setup = () => {
    const program = buildProgram(gl);
    if (!program) return false;
    gl.useProgram(program);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    const u = {};
    for (const name of ["uMask", "uColors", "uPanel", "uRule", "uOrigin", "uCenter", "uSize", "uCorner", "uRadius", "uDpr", "uHeight", "uStretch", "uSway", "uTime"]) {
      u[name] = gl.getUniformLocation(program, name);
    }
    gl.uniform1i(u.uMask, 0);
    gl.uniform1i(u.uColors, 1);
    gpu = {
      u,
      program,
      mask: makeTexture(gl, 0, gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR),
      colors: makeTexture(gl, 1, gl.NEAREST, gl.NEAREST),
    };
    return true;
  };

  const measure = () => {
    if (!gpu) return;
    const first = !width;
    const before = { width, height };
    ({ clientWidth: width, clientHeight: height } = directory);
    if (!width || !height) return;
    corners = parseFloat(getComputedStyle(directory).borderTopLeftRadius) - directory.clientLeft;
    radius = (width * DIAMETER) / 2;
    dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR) * quality;
    side = Math.ceil(radius * 2 * CANVAS);
    canvas.width = canvas.height = Math.round(side * dpr);
    canvas.style.width = canvas.style.height = `${canvas.width / dpr}px`;
    if (first) {
      Object.assign(pos, resting());
      Object.assign(lead, pos);
    } else {
      // Keep the sphere at the same relative spot when the layout changes.
      for (const o of [pos, lead]) {
        o.x *= width / before.width;
        o.y *= height / before.height;
      }
    }
    const sharp = Math.min(window.devicePixelRatio || 1, MAX_DPR) * MASK_SCALE;
    drawMask(mask, directory, rows, Math.min(sharp, gl.getParameter(gl.MAX_TEXTURE_SIZE) / Math.max(width, height)));
    gl.activeTexture(gl.TEXTURE0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, gl.RG, gl.UNSIGNED_BYTE, mask);
    gl.generateMipmap(gl.TEXTURE_2D);
    draw();
  };

  // Where the sphere sits when it isn't allowed to move: over the end of the second name.
  const resting = () => inside(width * 0.6, height * 0.4);
  // The sphere may lean out past the edges a little, enough to reach every name and arrow.
  const inside = (x, y) => ({
    x: clamp(x, radius * 0.9, width - radius * 0.9),
    y: clamp(y, radius * 0.7, height - radius * 0.7),
  });

  const target = () => {
    const bobX = Math.sin(clock * 1.1) * radius * 0.05;
    const bobY = Math.sin(clock * 1.7 + 1) * radius * 0.07;
    if (pointer) {
      const box = corner(directory);
      return inside(pointer.x - box.left + bobX, pointer.y - box.top + bobY);
    }
    if (focused) {
      const box = corner(directory);
      const name = focused.querySelector(".prism-name").getBoundingClientRect();
      return inside(name.right - box.left - radius * 0.6 + bobX, name.top + name.height / 2 - box.top + bobY);
    }
    // Idle: a slow wandering loop over the whole directory.
    const roomX = width / 2 - radius - 6;
    const roomY = Math.max(height / 2 - radius - 6, 0);
    return {
      x: width / 2 + roomX * 0.92 * Math.sin(clock * 0.31 + 0.5),
      y: height / 2 + roomY * (0.75 * Math.sin(clock * 0.47 + 0.4) + 0.2 * Math.sin(clock * 1.13)),
    };
  };

  const move = (dt) => {
    const to = target();
    const k = 1 - Math.exp(-CHASE * STEP);
    for (let t = 0; t < dt; t += STEP) {
      for (const a of ["x", "y"]) {
        lead[a] += (to[a] - lead[a]) * k;
        vel[a] += ((lead[a] - pos[a]) * STIFFNESS - vel[a] * DAMPING) * STEP;
        pos[a] += vel[a] * STEP;
      }
    }
  };

  const draw = () => {
    if (!gpu || !width) return;
    // Straight from the HTML, so CSS owns the colours and their fades.
    rows.forEach((row, i) => {
      colors.set([...rgb(getComputedStyle(row).color), 255], i * 4);
    });
    const { u } = gpu;
    gl.uniform3fv(u.uPanel, rgb(getComputedStyle(directory).backgroundColor).map((v) => v / 255));
    gl.uniform3fv(u.uRule, rgb(getComputedStyle(rows.at(-1).closest("li")).borderTopColor).map((v) => v / 255));
    gl.activeTexture(gl.TEXTURE1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, rows.length, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, colors);

    // The canvas moves in whole device pixels; the shader takes up the rest.
    const snap = window.devicePixelRatio || 1;
    const x = Math.round((pos.x - side / 2) * snap) / snap;
    const y = Math.round((pos.y - side / 2) * snap) / snap;
    canvas.style.transform = `translate3d(${x}px, ${y}px, 0)`;

    const speed = Math.hypot(vel.x, vel.y) / radius; // radii per second
    const stretch = speed ? (0.055 * (1 - Math.exp(-speed / 9))) / (speed * radius) : 0;
    const sway = (v) => clamp((-v / radius) * 0.012, -0.12, 0.12);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u.uOrigin, x, y);
    gl.uniform2f(u.uCenter, pos.x, pos.y);
    gl.uniform2f(u.uSize, width, height);
    gl.uniform1f(u.uCorner, corners);
    gl.uniform1f(u.uRadius, radius);
    gl.uniform1f(u.uDpr, dpr);
    gl.uniform1f(u.uHeight, canvas.height);
    gl.uniform2f(u.uStretch, vel.x * stretch, vel.y * stretch);
    gl.uniform2f(u.uSway, sway(vel.x), sway(vel.y));
    gl.uniform1f(u.uTime, clock);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.classList.add("is-ready");
  };

  const tick = (now) => {
    frame = requestAnimationFrame(tick);
    const dt = last ? (now - last) / 1000 : 0;
    last = now;
    clock += Math.min(dt, 0.05);
    // Under about 45 fps for a while: draw fewer pixels.
    slow = dt > 0.022 ? slow + 1 : Math.max(slow - 1, 0);
    if (slow > 45 && quality > 0.5) {
      quality -= 0.25;
      slow = 0;
      measure();
    }
    move(Math.min(dt, 0.05));
    draw();
  };

  // Runs only while there is something to see. With reduced motion there is no
  // loop at all: the sphere rests in place and is redrawn when a colour changes.
  const update = () => {
    const run = visible && !paused && !calm.matches && gpu && !stopped;
    if (run && !frame) {
      last = 0;
      frame = requestAnimationFrame(tick);
    } else if (!run && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };
  const settle = () => {
    if (calm.matches && width) {
      Object.assign(pos, resting());
      Object.assign(lead, pos);
      vel.x = vel.y = 0;
      draw();
    }
    update();
  };

  const track = (e) => { pointer = { x: e.clientX, y: e.clientY }; };
  const release = () => { pointer = null; };
  on(directory, "pointermove", track);
  on(directory, "pointerdown", track);
  on(directory, "pointerleave", release);
  on(directory, "pointercancel", release);
  on(directory, "pointerup", (e) => e.pointerType !== "mouse" && release());
  on(directory, "focusin", (e) => {
    focused = e.target.matches(":focus-visible") ? e.target.closest(".prism-row") : null;
    if (focused) pointer = null;
  });
  on(directory, "focusout", () => { focused = null; });
  for (const type of ["pointerover", "pointerout", "focusin", "focusout"]) {
    on(directory, type, () => calm.matches && requestAnimationFrame(() => !stopped && draw()));
  }
  // A new theme or palette changes the colours too.
  const themes = new MutationObserver(() => calm.matches && draw());
  themes.observe(document.documentElement, { attributeFilter: ["data-theme", "data-palette"] });
  on(calm, "change", settle);
  on(canvas, "webglcontextrestored", () => {
    if (setup()) measure();
    update();
  });
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault(); // lets the browser give it back
    gpu = null;
    canvas.classList.remove("is-ready");
    update();
  }, { signal: cleanup.signal });

  if (!setup()) {
    cleanup.abort();
    themes.disconnect();
    return off;
  }
  const resizes = new ResizeObserver(measure);
  resizes.observe(directory);
  const views = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  });
  views.observe(directory);
  // The web font can arrive after the first drawing.
  on(document.fonts, "loadingdone", measure);

  return {
    setPaused(value) {
      paused = value;
      pointer = null;
      update();
    },
    stop() {
      stopped = true;
      update();
      cleanup.abort();
      resizes.disconnect();
      views.disconnect();
      themes.disconnect();
      canvas.classList.remove("is-ready");
      if (!gpu) return;
      gl.deleteTexture(gpu.mask);
      gl.deleteTexture(gpu.colors);
      gl.deleteProgram(gpu.program);
      gpu = null;
    },
  };
}
