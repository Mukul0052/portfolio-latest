import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const TRAIL_LEN = 12;

interface LiquidFlowCanvasProps {
  paused?: boolean;
}

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uMouse;
  uniform vec2 uMouseVel;
  uniform float uHover;
  uniform vec4 uTrail[${TRAIL_LEN}]; // xy = uv, z = energy, w = angle

  // Compact value noise + FBM for smooth obsidian liquid-metal folds
  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    // 3 octaves cut ~25% noise math per pixel while keeping large liquid folds identical
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p = rot * p * 2.02 + vec2(17.1, 31.7);
      a *= 0.5;
    }
    return v;
  }

  // Computes liquid surface height + interactive cursor displacement
  float liquidHeight(vec2 p, out float trailEnergy) {
    float t = uTime * 0.14;

    // Accumulate tight, localized fluid ripples from damped pointer trail
    vec2 warp = vec2(0.0);
    trailEnergy = 0.0;

    for (int i = 0; i < ${TRAIL_LEN}; i++) {
      vec4 node = uTrail[i];
      if (node.z > 0.002) {
        vec2 tp = (node.xy - 0.5) * vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
        vec2 diff = p - tp;
        float dist = length(diff);
        float radius = 0.085 + (1.0 - node.z) * 0.045;
        float falloff = exp(-(dist * dist) / (radius * radius));
        float wave = sin(dist * 26.0 - uTime * 3.8) * 0.032;
        vec2 dir = vec2(cos(node.w), sin(node.w));
        warp += (dir * 0.085 + normalize(diff + 0.0001) * wave) * falloff * node.z;
        trailEnergy += falloff * node.z;
      }
    }

    // Localized, velocity-sensitive disturbance under active pointer (settles when cursor stops)
    vec2 mp = (uMouse - 0.5) * vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    float mDist = length(p - mp);
    float speed = clamp(length(uMouseVel), 0.0, 1.5);
    float activeGain = 0.14 + 0.86 * smoothstep(0.02, 0.38, speed);
    float mField = exp(-(mDist * mDist) / 0.016) * uHover * activeGain;
    warp += uMouseVel * 0.14 * mField;
    trailEnergy = clamp(trailEnergy * 0.72 + mField * 0.55, 0.0, 1.15);

    // Two-stage domain warping produces organic mercury/ferrofluid folds
    vec2 q = vec2(
      fbm(p * 1.65 + vec2(t * 0.7, -t * 0.4) + warp * 0.75),
      fbm(p * 1.65 + vec2(-t * 0.5, t * 0.6) + vec2(5.2, 1.3) - warp * 0.65)
    );

    vec2 r = vec2(
      fbm(p * 1.9 + 2.1 * q + vec2(1.7, 9.2) + t * 0.5 + warp * 0.95),
      fbm(p * 1.9 + 2.1 * q + vec2(8.3, 2.8) - t * 0.4 - warp * 0.85)
    );

    float h = fbm(p * 1.45 + 1.8 * r + warp * 0.7);
    // Subtle crisp ripple ring only within the tight pointer field
    h += trailEnergy * 0.09 * sin(mDist * 22.0 - uTime * 2.8);
    return h;
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);

    float trailEnergy = 0.0;
    float h = liquidHeight(p, trailEnergy);

    // Central-difference surface normal for glossy obsidian specular lighting
    float eps = 0.006;
    float dummy = 0.0;
    float hx = liquidHeight(p + vec2(eps, 0.0), dummy);
    float hy = liquidHeight(p + vec2(0.0, eps), dummy);
    vec3 normal = normalize(vec3((h - hx) / eps, (h - hy) / eps, 1.85));

    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    vec3 keyLight = normalize(vec3(-0.55, 0.75, 0.65));
    vec3 rimLight = normalize(vec3(0.75, -0.35, 0.55));

    vec3 halfKey = normalize(keyLight + viewDir);
    vec3 halfRim = normalize(rimLight + viewDir);

    float specKey = pow(max(dot(normal, halfKey), 0.0), 26.0);
    float specRim = pow(max(dot(normal, halfRim), 0.0), 14.0);
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.2);

    // Base dark obsidian shading with restrained silver specular
    float ridge = smoothstep(0.46, 0.78, h);
    vec3 baseColor = mix(vec3(0.011, 0.013, 0.013), vec3(0.072, 0.082, 0.079), ridge * 0.75);
    baseColor += vec3(0.62, 0.68, 0.66) * specKey * 0.50;
    baseColor += vec3(0.24, 0.34, 0.30) * specRim * 0.32;
    baseColor += vec3(0.16, 0.25, 0.22) * fresnel * 0.45;

    // Muted emerald / mint shimmer along steep ridges and tight cursor wake
    float slope = length(normal.xy);
    float emeraldMask = smoothstep(0.32, 0.85, slope) * (0.14 + trailEnergy * 0.85);
    float crest = smoothstep(0.48, 0.78, h);
    vec3 emeraldTint = mix(vec3(0.04, 0.36, 0.26), vec3(0.24, 0.72, 0.54), crest);
    baseColor += emeraldTint * emeraldMask * 0.52;

    // Subtle horizontal falloff keeps all 3 columns luminous while preserving obsidian contrast
    float vignette = smoothstep(1.55, 0.30, length(p * vec2(0.55, 1.0)));
    baseColor *= mix(0.52, 1.0, vignette);

    // Subtle film grain to prevent dark gradient banding
    float grain = (hash(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5) * 0.016;
    gl_FragColor = vec4(clamp(baseColor + grain, 0.0, 1.0), 1.0);
  }
`;

function getRenderScale(): number {
  return window.innerWidth < 768 ? 0.65 : 0.75;
}

export function LiquidFlowCanvas({ paused = false }: LiquidFlowCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(paused);
  const resumeRef = useRef<(() => void) | null>(null);
  const [webglUnsupported, setWebglUnsupported] = useState(false);

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) {
      resumeRef.current?.();
    }
  }, [paused]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnsupported(true);
      return;
    }

    const dpr = getRenderScale();
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const trail = Array.from({ length: TRAIL_LEN }, () => new THREE.Vector4(0.5, 0.5, 0, 0));
    const uniforms = {
      uTime: { value: 0 },
      uResolution: {
        value: new THREE.Vector2(container.clientWidth * dpr, container.clientHeight * dpr),
      },
      uMouse: { value: new THREE.Vector2(0.55, 0.55) },
      uMouseVel: { value: new THREE.Vector2(0, 0) },
      uHover: { value: 0 },
      uTrail: { value: trail },
    };

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      depthWrite: false,
      depthTest: false,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const targetMouse = new THREE.Vector2(0.55, 0.55);
    const prevMouse = new THREE.Vector2(0.55, 0.55);
    let targetHover = 0;
    let trailHead = 0;
    let lastTrailDist = 0;

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (clientX - rect.left) / rect.width;
      const ny = 1 - (clientY - rect.top) / rect.height;
      targetMouse.set(nx, ny);
      targetHover = 1;
    };

    const onPointerMove = (e: PointerEvent) => updatePointer(e.clientX, e.clientY);
    const onPointerLeave = () => {
      targetHover = 0;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);

    const onResize = () => {
      if (!container || !container.clientWidth || !container.clientHeight) return;
      const nextDpr = getRenderScale();
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(container.clientWidth, container.clientHeight);
      uniforms.uResolution.value.set(container.clientWidth * nextDpr, container.clientHeight * nextDpr);
    };
    window.addEventListener('resize', onResize);

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    let rafId = 0;
    let lastTime = performance.now();
    let isVisible = true;

    const renderFrame = (now: number) => {
      rafId = 0;
      const active = isVisible && !pausedRef.current;
      if (!active && !prefersReducedMotion) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!prefersReducedMotion) {
        uniforms.uTime.value += dt;
      }

      // Smooth pointer tracking + velocity calculation
      uniforms.uMouse.value.lerp(targetMouse, 0.18);
      uniforms.uHover.value += (targetHover - uniforms.uHover.value) * 0.08;

      const vx = uniforms.uMouse.value.x - prevMouse.x;
      const vy = uniforms.uMouse.value.y - prevMouse.y;
      uniforms.uMouseVel.value.lerp(new THREE.Vector2(vx * 12, vy * 12), 0.22);

      const moveDist = Math.hypot(vx, vy);
      lastTrailDist += moveDist;

      if (lastTrailDist > 0.014 && targetHover > 0.1) {
        const angle = Math.atan2(vy, vx);
        trail[trailHead].set(
          uniforms.uMouse.value.x,
          uniforms.uMouse.value.y,
          Math.min(0.85, 0.28 + moveDist * 11),
          angle,
        );
        trailHead = (trailHead + 1) % TRAIL_LEN;
        lastTrailDist = 0;
      }

      for (let i = 0; i < TRAIL_LEN; i++) {
        trail[i].z *= 0.89;
      }

      prevMouse.copy(uniforms.uMouse.value);
      renderer.render(scene, camera);

      if (!prefersReducedMotion && isVisible && !pausedRef.current) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const wakeLoop = () => {
      if (isVisible && !pausedRef.current && !prefersReducedMotion && !rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(renderFrame);
      }
    };
    resumeRef.current = wakeLoop;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
        wakeLoop();
      },
      { threshold: 0.01 },
    );
    observer.observe(container);

    // Always draw one initial frame so paused canvases are ready behind curtains
    renderer.render(scene, camera);
    if (!prefersReducedMotion && !pausedRef.current) {
      rafId = requestAnimationFrame(renderFrame);
    }

    return () => {
      resumeRef.current = null;
      cancelAnimationFrame(rafId);
      observer.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglUnsupported) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_60%_35%,rgba(255,255,255,0.14)_0%,rgba(20,20,24,0.85)_42%,#000000_80%)]"
      />
    );
  }

  return <div ref={containerRef} aria-hidden="true" className="pointer-events-none absolute inset-0" />;
}
