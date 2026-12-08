import { useEffect, useRef, useState } from 'react';

interface LaptopIntroOverlayProps {
  onProgress: (scale: number, offsetYPercent: number) => void;
  onComplete: () => void;
}

const VERTEX_SRC = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

// Real-time GPU chroma-key + green edge despill for crisp black MacBook bezel
const FRAGMENT_SRC = `
  precision mediump float;
  varying vec2 vUv;

  uniform sampler2D uVideo;
  uniform vec2 uViewport;
  uniform vec2 uVideoSize;

  void main() {
    float viewAspect = uViewport.x / max(uViewport.y, 1.0);
    float vidAspect = uVideoSize.x / max(uVideoSize.y, 1.0);

    // Cover on landscape/desktop; contain on portrait/mobile so laptop edges stay uncropped
    vec2 uv = vUv;
    if (viewAspect >= vidAspect) {
      float scaleY = vidAspect / viewAspect;
      uv.y = (uv.y - 0.5) * scaleY + 0.5;
    } else if (viewAspect < 1.0) {
      float scaleY = viewAspect / vidAspect;
      uv.y = (uv.y - 0.5) / max(scaleY, 0.01) + 0.5;
      if (uv.y < 0.0 || uv.y > 1.0) {
        // Match studio background around portrait-letterboxed laptop
        vec3 bg = texture2D(uVideo, vec2(0.02, 0.96)).rgb;
        gl_FragColor = vec4(bg, 1.0);
        return;
      }
    } else {
      float scaleX = viewAspect / vidAspect;
      uv.x = (uv.x - 0.5) * scaleX + 0.5;
    }

    vec3 col = texture2D(uVideo, uv).rgb;

    // Key out bright chroma green while preserving silver/black/studio-gray pixels
    float maxRB = max(col.r, col.b);
    float gExcess = col.g - maxRB;
    float keyAlpha = 1.0 - smoothstep(0.11, 0.24, gExcess);

    // Subtle green despill along compressed 1080p bezel edges
    float spill = smoothstep(0.03, 0.16, gExcess);
    col.g = mix(col.g, maxRB * 1.02, spill);

    gl_FragColor = vec4(col, keyAlpha);
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * Self-contained laptop-opening green-screen intro overlay.
 * Chroma-keys /intro-laptop.mp4 on GPU so the live Hero scales inside the screen,
 * then unmounts cleanly leaving the underlying portfolio completely untouched.
 */
export function LaptopIntroOverlay({ onProgress, onComplete }: LaptopIntroOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fadingOut, setFadingOut] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      onProgress(1, 0);
      onComplete();
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      onProgress(1, 0);
      onComplete();
      return;
    }

    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: false,
      antialias: false,
    });
    if (!gl) {
      onProgress(1, 0);
      onComplete();
      return;
    }

    const vShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SRC);
    const fShader = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SRC);
    const program = gl.createProgram();
    if (!vShader || !fShader || !program) {
      onProgress(1, 0);
      onComplete();
      return;
    }

    gl.attachShader(program, vShader);
    gl.attachShader(program, fShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      onProgress(1, 0);
      onComplete();
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const aPosLoc = gl.getAttribLocation(program, 'aPos');
    const uVideoLoc = gl.getUniformLocation(program, 'uVideo');
    const uViewportLoc = gl.getUniformLocation(program, 'uViewport');
    const uVideoSizeLoc = gl.getUniformLocation(program, 'uVideoSize');

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const video = document.createElement('video');
    video.src = '/intro-laptop.mp4';
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.defaultPlaybackRate = 1.95;
    video.playbackRate = 1.95;

    let cancelled = false;
    let rafId = 0;
    let finishTriggered = false;

    const triggerFinish = () => {
      if (cancelled || finishTriggered) return;
      finishTriggered = true;
      onProgress(1, 0);
      setFadingOut(true);
      window.setTimeout(() => {
        if (!cancelled) onComplete();
      }, 280);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') triggerFinish();
    };
    window.addEventListener('keydown', onKeyDown);

    const syncSize = () => {
      // 1080p video already fills desktop sharply at DPR 1 without 1.5x texture oversampling
      const dpr = 1;
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    syncSize();
    window.addEventListener('resize', syncSize);

    // Safety timeout in case autoplay is blocked by browser policy
    const safetyTimer = window.setTimeout(() => {
      if (video.readyState < 2 || video.paused) triggerFinish();
    }, 3200);

    const drawFrame = () => {
      if (cancelled) return;

      if (video.readyState >= 2) {
        const dur = Math.max(video.duration || 5, 0.1);
        const t = Math.min(1, video.currentTime / dur);

        // Calibrated to the 1080p MacBook screen bounds as lid opens and camera pushes in
        let scale = 0.33;
        let offsetY = 12;
        if (t < 0.42) {
          const k = t / 0.42;
          scale = 0.33 + k * 0.04;
          offsetY = 12 - k * 9;
        } else if (t < 0.72) {
          const k = (t - 0.42) / 0.30;
          scale = 0.37 + k * 0.16;
          offsetY = 3 - k * 2;
        } else {
          const k = Math.min(1, (t - 0.72) / 0.22);
          const eased = k * k * (3 - 2 * k);
          scale = 0.53 + eased * 0.47;
          offsetY = 1 * (1 - eased);
        }
        onProgress(scale, offsetY);

        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.enableVertexAttribArray(aPosLoc);
        gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);

        gl.uniform1i(uVideoLoc, 0);
        gl.uniform2f(uViewportLoc, canvas.width, canvas.height);
        gl.uniform2f(uVideoSizeLoc, video.videoWidth || 1920, video.videoHeight || 1080);

        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        // Crossfade seamlessly once the laptop screen fills the viewport
        if (t >= 0.94) {
          triggerFinish();
        }
      }

      if (!finishTriggered) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const startPlayback = async () => {
      setVideoReady(true);
      try {
        await video.play();
        video.playbackRate = 1.95;
        rafId = requestAnimationFrame(drawFrame);
      } catch {
        triggerFinish();
      }
    };

    video.addEventListener('canplay', startPlayback, { once: true });
    video.addEventListener('ended', triggerFinish, { once: true });
    video.addEventListener('error', triggerFinish, { once: true });
    video.load();

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', syncSize);
      video.pause();
      video.removeAttribute('src');
      video.load();
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vShader);
      gl.deleteShader(fShader);
    };
  }, [onComplete, onProgress]);

  return (
    <div
      role="status"
      aria-label="Opening portfolio preview"
      onClick={() => {
        onProgress(1, 0);
        onComplete();
      }}
      className={`fixed inset-0 z-[60] cursor-pointer select-none transition-opacity duration-300 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Solid studio-gray backing prevents flash before first video frame decodes */}
      {!videoReady && <div className="absolute inset-0 bg-[#f3f4f6]" />}

      <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />

      <span className="pointer-events-none absolute right-5 bottom-5 border border-black/20 bg-white/80 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.06em] text-black/70 backdrop-blur-xs">
        Click to skip
      </span>
    </div>
  );
}
