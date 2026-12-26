"use client";

import { useEffect, useRef } from "react";

interface Props {
  /** xs: 24px · sm: 40px · md: 80px · lg: 160px · xl: 240px. */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** Hold the orb still. */
  paused?: boolean;
  /** What the orb stands for, for screen readers, e.g. "Listening". Leave out when it is decoration. */
  label?: string;
}

const sizes = {
  xs: "size-6",
  sm: "size-10",
  md: "size-20",
  lg: "size-40",
  xl: "size-60",
};

/* One loop, after which the shape is back where it started. */
const LOOP_MS = 2200;

/** How many pixels wide to draw an orb. Its shapes are soft, so large ones look the same with fewer. */
const drawingSize = (width: number) =>
  Math.round(
    Math.min(
      width * Math.min(window.devicePixelRatio || 1, 2),
      Math.max(160, width),
    ),
  );

/* Two triangles that cover the canvas. */
const VERTEX = `#version 300 es
in vec2 corner;
out vec2 at;
void main() { at = corner; gl_Position = vec4(corner, 0.0, 1.0); }`;

/*
 * The orb, drawn for each pixel: a thick wave rolling through a glass ball.
 * Its colours are light, not paint: each LIGHT shines on the parts of the wave that face it.
 */
const FRAGMENT = `#version 300 es
precision highp float;
in vec2 at;
out vec4 color;
uniform float turn; // 0 to 1 over one loop

const int STEPS = 48;
const float STRIDE = 0.0426; // the shortest stride, as a share of the ball's depth
const float REACH = 0.3;     // how much of the distance to the wave one stride may cover
const float THICK = 0.17;     // half the wave's thickness; the ball is 1
const float EDGE = 0.88;      // how far out the wave reaches
const float SOLID = -1.6;     // this far inside, the wave hides everything behind it

uniform mediump sampler2D lights; // the gradient: a colour for each direction the wave can face

// Distance to the wave, roughly; negative inside it. Two ripples run over it, each a whole
// number of times per loop, so the end meets the start.
float wave(vec3 p) {
  p.xy *= 1.0 - 0.3 * p.z;
  float time = 6.2831853 * turn;
  float height = p.y - 0.24 * sin(3.4 * p.x - time)
    - 0.10 * sin(2.2 * p.z + 2.0 * p.x + time) + 0.35 * p.z;
  float faces = abs(height) * 0.75 - THICK;
  float rim = length(p) - EDGE;
  float corner = max(0.2 - abs(faces - rim), 0.0) / 0.2; // rounds where they meet
  return max(faces, rim) + corner * corner * 0.05;
}

vec3 facing(vec3 p) {
  vec2 e = vec2(0.02, 0.0);
  return normalize(vec3(
    wave(p + e.xyy) - wave(p - e.xyy),
    wave(p + e.yxy) - wave(p - e.yxy),
    wave(p + e.yyx) - wave(p - e.yyx)
  ));
}

// The ball itself: clear in the middle, tinted towards its edge.
vec3 glass(vec2 p) {
  float r4 = dot(p, p) * dot(p, p);
  return vec3(0.88, 0.97, 1.14)
    + p.x * vec3(0.03, 0.10, -0.07) + p.y * vec3(-0.04, -0.08, -0.02)
    + p.x * p.x * vec3(0.47, 0.04, -0.49) + p.y * p.y * vec3(0.29, 0.00, -0.55)
    + p.x * p.y * vec3(0.10, 0.01, -0.12)
    + r4 * (vec3(-0.65, -0.43, 0.35) + p.x * vec3(-0.15, -0.26, 0.11) + p.y * vec3(0.06, 0.13, 0.06))
    + r4 * r4 * vec3(0.34, 0.39, 0.03);
}

void main() {
  vec2 p = at * 1.02;
  float r2 = dot(p, p);
  float ball = 1.0 - smoothstep(0.96, 1.01, sqrt(r2));
  if (ball <= 0.0) { color = vec4(0.0); return; }

  // Walk from the front of the ball to the back until the wave is met, in long strides
  // through empty space and short ones near the wave. The further back an edge is, the
  // softer it looks.
  float depth = sqrt(max(1.0 - r2, 1e-4));
  float nearest = 1e9, before = 0.0, last = depth, z = depth, here = depth;
  bool met = false;
  for (int i = 0; i < STEPS; i++) {
    float d = wave(vec3(p, here));
    float blur = d / (0.024 + 0.208 * (1.0 - here / depth));
    if (!met && (d < 0.0 || blur < nearest)) {
      z = here;
      if (d < 0.0) {
        met = true;
        if (i > 0) z += (last - here) * -d / (before - d);
      }
    }
    nearest = min(nearest, blur);
    if (nearest < SOLID || here <= -depth) break; // nothing behind can show
    before = d;
    last = here;
    here = max(here - max(depth * STRIDE, d * REACH), -depth);
  }
  float cover = 1.0 / (1.0 + exp(clamp(4.0 * nearest, -40.0, 40.0)));

  // The glass is see-through: keep only its tint, so the orb sits on any background.
  vec3 tint = clamp(glass(p), 0.0, 1.0);
  float haze = 1.0 - min(tint.r, min(tint.g, tint.b));
  vec4 shell = vec4(tint - (1.0 - haze), haze);
  if (cover < 0.002) { color = shell * ball; return; } // only glass here

  vec3 at3 = vec3(p, z);
  vec3 n = facing(at3);
  vec3 lit = p.x * vec3(-0.05, -0.07, -0.13) + p.y * vec3(-0.18, -0.06, -0.05)
    + z * vec3(-0.05, 0.25, 0.27) + dot(at3, at3) * vec3(0.01, -0.12, -0.17);
  lit += texture(lights, n.xy * 0.5 + 0.5).rgb;
  // Glow: a hot pink from above, warm orange at the upper right, bright blue along the lower front,
  // and shade at the lower right.
  lit += vec3(0.16, -0.04, 0.10) * smoothstep(0.35, 0.95, n.y) * smoothstep(0.5, -0.5, p.x);
  lit += vec3(0.12, 0.05, -0.10) * smoothstep(0.5, 1.0, dot(n.xy, vec2(0.8, 0.6)));
  lit += vec3(-0.06, 0.12, 0.14) * smoothstep(-0.2, -0.8, n.y) * smoothstep(0.4, -0.4, p.x);
  lit *= 1.0 - 0.45 * smoothstep(0.35, 1.0, dot(n.xy, vec2(0.75, -0.66))) * smoothstep(-0.2, 0.6, p.x);
  float grey = dot(lit, vec3(0.3, 0.5, 0.2));
  lit = clamp(mix(vec3(grey), lit, 1.18), 0.0, 1.0);

  color = (vec4(lit, 1.0) * cover + shell * (1.0 - cover)) * ball;
}`;

/* The lights that make the gradient: x and y of the direction each comes from, then its colour. */
const LIGHTS = [
  [0.0, 0.0, 0.11, 0.16, 0.49],
  [0.55, 0.0, 0.25, 0.11, 0.33],
  [0.28, 0.48, 0.07, 0.06, 0.24],
  [-0.27, 0.48, 0.23, 0.07, 0.2],
  [-0.55, 0.0, -0.13, 0.01, 0.27],
  [-0.28, -0.48, 0.05, 0.08, 0.16],
  [0.28, -0.48, 0.0, 0.03, 0.2],
  [0.95, 0.0, 0.36, 0.25, 0.48],
  [0.67, 0.67, 0.75, 0.38, 0.66],
  [0.0, 0.95, 0.78, 0.52, 0.81],
  [-0.67, 0.67, 0.09, 0.22, 0.62],
  [-0.95, 0.0, 0.4, 0.32, 0.42],
  [-0.67, -0.67, 0.07, 0.13, 0.53],
  [0.0, -0.95, 0.2, 0.26, 0.7],
  [0.67, -0.67, 0.14, 0.17, 0.68],
] as const;
const GRADIENT_SIZE = 64;

/** Mixes the lights into one small picture, once, so drawing a frame only has to look colours up. */
const mixGradient = () => {
  const pixels = new Float32Array(GRADIENT_SIZE * GRADIENT_SIZE * 4);
  for (let i = 0; i < pixels.length; i += 4) {
    const column = (i / 4) % GRADIENT_SIZE;
    const row = Math.floor(i / 4 / GRADIENT_SIZE);
    const x = ((column + 0.5) / GRADIENT_SIZE) * 2 - 1;
    const y = ((row + 0.5) / GRADIENT_SIZE) * 2 - 1;
    for (const [atX, atY, red, green, blue] of LIGHTS) {
      const strength = Math.exp(-5 * ((x - atX) ** 2 + (y - atY) ** 2));
      pixels[i]! += red * strength;
      pixels[i + 1]! += green * strength;
      pixels[i + 2]! += blue * strength;
    }
  }
  return pixels;
};

/** Sets up drawing on the canvas. Returns null where WebGL is not available. */
function createRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    depth: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW,
  );
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const turn = gl.getUniformLocation(program, "turn");

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA16F,
    GRADIENT_SIZE,
    GRADIENT_SIZE,
    0,
    gl.RGBA,
    gl.FLOAT,
    mixGradient(),
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  return {
    draw(progress: number, pixels: number) {
      // Setting a size clears the canvas, so only when it differs. A new canvas is 300 by 150.
      if (canvas.width !== pixels || canvas.height !== pixels) {
        canvas.width = pixels;
        canvas.height = pixels;
        gl.viewport(0, 0, pixels, pixels);
      }
      gl.uniform1f(turn, progress);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    dispose() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

const Orb = (props: Props) => {
  /* Extract properties */
  const { size = "lg", paused = false, label } = props;

  /* Business logic */
  const hostRef = useRef<HTMLSpanElement>(null);
  const pausedRef = useRef(paused);
  const updateRef = useRef<() => void>(undefined);

  // Set up once; pausing and resizing reuse the same drawing.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const canvas = document.createElement("canvas");
    canvas.className = "block size-full";
    host.append(canvas);
    const renderer = createRenderer(canvas);
    if (!renderer) {
      // No WebGL: a plain disc in the AI colour.
      canvas.remove();
      host.dataset.plain = "";
      return () => {
        delete host.dataset.plain;
      };
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;
    let progress = 0;
    let width = 0;
    let visible = false;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (last) progress = (progress + (now - last) / LOOP_MS) % 1;
      last = now;
      renderer.draw(progress, drawingSize(width));
    };
    // Runs only while on screen, not paused, and motion is welcome.
    const update = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (!visible) return;
      width = host.clientWidth;
      if (pausedRef.current || reduced.matches) {
        renderer.draw(progress, drawingSize(width));
      } else {
        frame = requestAnimationFrame(tick);
      }
    };
    updateRef.current = update;
    const observer = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1]!.isIntersecting;
      update();
    });
    observer.observe(host);
    reduced.addEventListener("change", update);

    return () => {
      cancelAnimationFrame(frame);
      updateRef.current = undefined;
      observer.disconnect();
      reduced.removeEventListener("change", update);
      renderer.dispose();
      canvas.remove();
    };
  }, []);

  useEffect(() => {
    pausedRef.current = paused;
    updateRef.current?.();
  }, [paused, size]);

  return (
    <>
      <span
        ref={hostRef}
        {...(label
          ? { role: "img", "aria-label": label }
          : { "aria-hidden": true })}
        className={`block shrink-0 rounded-full data-plain:bg-(--fg-accent-ai) ${sizes[size]}`}
      />
    </>
  );
};

export default Orb;

// @kai/orb 1.2.0
