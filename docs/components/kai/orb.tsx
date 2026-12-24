"use client";

import { useEffect, useRef } from "react";

interface Props {
  /** sm: 40px · md: 80px · lg: 160px · xl: 240px. */
  size?: "sm" | "md" | "lg" | "xl";
  /** Hold the orb still. */
  paused?: boolean;
  /** What the orb stands for, for screen readers, e.g. "Listening". Leave out when it is decoration. */
  label?: string;
}

const sizes = { sm: "size-10", md: "size-20", lg: "size-40", xl: "size-60" };

/* One loop: half a turn, after which the shape looks the same again. */
const LOOP_MS = 1467;

/* Two triangles that cover the canvas. */
const VERTEX = `#version 300 es
in vec2 corner;
out vec2 at;
void main() { at = corner; gl_Position = vec4(corner, 0.0, 1.0); }`;

/*
 * The orb, drawn for each pixel: a thick, saddle-shaped sheet turning inside a glass ball.
 * Its colours are light, not paint: each LIGHT shines on the parts of the sheet that face it.
 */
const FRAGMENT = `#version 300 es
precision highp float;
in vec2 at;
out vec4 color;
uniform float turn; // 0 to 1 over one loop

const int STEPS = 48;
const float RADIUS = 0.88;    // of the sheet; the ball is 1
const float BEND = -1.05;     // depth of the saddle
const float THICKNESS = 0.2;
const float ROUNDNESS = 0.2; // of the sheet's edge

// Where each light is (the xy of the direction it comes from) and its colour.
const int LIGHTS = 15;
const vec2 LIGHT_AT[LIGHTS] = vec2[](
  vec2(0.00, 0.00), vec2(0.55, 0.00), vec2(0.28, 0.48), vec2(-0.27, 0.48), vec2(-0.55, 0.00),
  vec2(-0.28, -0.48), vec2(0.28, -0.48), vec2(0.95, 0.00), vec2(0.67, 0.67), vec2(0.00, 0.95),
  vec2(-0.67, 0.67), vec2(-0.95, 0.00), vec2(-0.67, -0.67), vec2(0.00, -0.95), vec2(0.67, -0.67)
);
const vec3 LIGHT_COLOR[LIGHTS] = vec3[](
  vec3(0.11, 0.16, 0.49), vec3(0.25, 0.11, 0.33), vec3(0.07, 0.06, 0.24), vec3(0.23, 0.07, 0.20),
  vec3(-0.13, 0.01, 0.27), vec3(0.05, 0.08, 0.16), vec3(0.00, 0.03, 0.20), vec3(0.36, 0.25, 0.48),
  vec3(0.75, 0.38, 0.66), vec3(0.78, 0.52, 0.81), vec3(0.09, 0.22, 0.62), vec3(0.40, 0.32, 0.42),
  vec3(0.07, 0.13, 0.53), vec3(0.20, 0.26, 0.70), vec3(0.14, 0.17, 0.68)
);

mat3 pose; // the sheet's axes: across, along, up

// Distance to the sheet, roughly; negative inside it.
float sheet(vec3 p) {
  p.xy *= 1.0 - 0.3 * p.z;
  vec3 q = p * pose;
  float height = q.z - BEND * q.x * q.y;
  float r2 = dot(p, p);
  float faces = sqrt(height * height + 1e-4) - THICKNESS * (1.0 - 0.2 * r2);
  float rim = sqrt(r2) - RADIUS;
  float m = max(ROUNDNESS - abs(faces - rim), 0.0) / ROUNDNESS;
  return max(faces, rim) + m * m * ROUNDNESS * 0.25;
}

vec3 facing(vec3 p) {
  vec2 e = vec2(0.02, 0.0);
  return normalize(vec3(
    sheet(p + e.xyy) - sheet(p - e.xyy),
    sheet(p + e.yxy) - sheet(p - e.yxy),
    sheet(p + e.yyx) - sheet(p - e.yyx)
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

  // Turn the sheet about its long axis, which leans a little towards the viewer.
  float angle = 1.55 - 3.14159265 * turn;
  vec3 across = normalize(vec3(1.0, -0.03, 0.05));
  vec3 side = normalize(vec3(0.03, 1.0, 0.0));
  vec3 front = cross(across, side);
  pose = mat3(across, cos(angle) * side + sin(angle) * front, cos(angle) * front - sin(angle) * side);

  // Walk from the front of the ball to the back until the sheet is met. The further back
  // an edge is, the softer it looks.
  float depth = sqrt(max(1.0 - r2, 1e-4));
  float cover = 0.0, nearest = 1e9, before = 0.0, z = 0.0;
  bool met = false;
  for (int i = 0; i < STEPS; i++) {
    float t = 1.0 - 2.0 * float(i) / float(STEPS - 1);
    float d = sheet(vec3(p, t * depth));
    float blur = d / (0.03 + 0.26 * (1.0 - t));
    cover = max(cover, 1.0 / (1.0 + exp(clamp(4.0 * blur, -40.0, 40.0))));
    if (!met && (d < 0.0 || blur < nearest)) {
      nearest = blur;
      z = t * depth;
      if (d < 0.0) {
        met = true;
        if (i > 0) z += 2.0 * depth / float(STEPS - 1) * -d / (before - d);
      }
    }
    before = d;
  }

  vec3 at3 = vec3(p, z);
  vec3 n = facing(at3);
  vec3 lit = p.x * vec3(-0.05, -0.07, -0.13) + p.y * vec3(-0.18, -0.06, -0.05)
    + z * vec3(-0.05, 0.25, 0.27) + dot(at3, at3) * vec3(0.01, -0.12, -0.17);
  for (int i = 0; i < LIGHTS; i++) {
    vec2 away = n.xy - LIGHT_AT[i];
    lit += LIGHT_COLOR[i] * exp(-5.0 * dot(away, away));
  }
  // Glow: a hot pink from above, warm orange at the upper right, bright blue along the lower front,
  // and shade at the lower right.
  lit += vec3(0.16, -0.04, 0.10) * smoothstep(0.35, 0.95, n.y) * smoothstep(0.5, -0.5, p.x);
  lit += vec3(0.12, 0.05, -0.10) * smoothstep(0.5, 1.0, dot(n.xy, vec2(0.8, 0.6)));
  lit += vec3(-0.06, 0.12, 0.14) * smoothstep(-0.2, -0.8, n.y) * smoothstep(0.4, -0.4, p.x);
  lit *= 1.0 - 0.45 * smoothstep(0.35, 1.0, dot(n.xy, vec2(0.75, -0.66))) * smoothstep(-0.2, 0.6, p.x);
  float grey = dot(lit, vec3(0.3, 0.5, 0.2));
  lit = clamp(mix(vec3(grey), lit, 1.18), 0.0, 1.0);

  // The glass is see-through: keep only its tint, so the orb sits on any background.
  vec3 tint = clamp(glass(p), 0.0, 1.0);
  float haze = 1.0 - min(tint.r, min(tint.g, tint.b));
  vec4 shell = vec4(tint - (1.0 - haze), haze);
  color = (vec4(lit, 1.0) * cover + shell * (1.0 - cover)) * ball;
}`;

/** Sets up drawing on the canvas. Returns null where WebGL is not available. */
function createRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: false });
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

  return {
    draw(progress: number) {
      const pixels = Math.round(
        canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2),
      );
      // Setting a size clears the canvas, so only when it differs. A new canvas is 300 by 150.
      if (canvas.width !== pixels || canvas.height !== pixels) {
        canvas.width = pixels;
        canvas.height = pixels;
      }
      gl.viewport(0, 0, pixels, pixels);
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
  // Where in the loop the orb is, kept while it is paused.
  const progressRef = useRef(0);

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
    let visible = false;
    const tick = (now: number) => {
      if (last) {
        progressRef.current =
          (progressRef.current + (now - last) / LOOP_MS) % 1;
      }
      last = now;
      renderer.draw(progressRef.current);
      frame = requestAnimationFrame(tick);
    };
    // Runs only while on screen, not paused, and motion is welcome.
    const update = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !paused && !reduced.matches) {
        frame = requestAnimationFrame(tick);
      } else {
        renderer.draw(progressRef.current);
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry!.isIntersecting;
      update();
    });
    observer.observe(host);
    reduced.addEventListener("change", update);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduced.removeEventListener("change", update);
      renderer.dispose();
      canvas.remove();
    };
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
