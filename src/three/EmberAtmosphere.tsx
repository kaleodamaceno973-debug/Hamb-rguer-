import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

function createRadialGlowTexture(size: number, innerColor: string, midColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.35, midColor);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function canCreateWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

export default function EmberAtmosphere() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !canCreateWebGL()) {
      setSupported(false);
      return;
    }

    let disposed = false;
    const isTouch = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;
    const baseDpr = Math.min(window.devicePixelRatio || 1, isTouch ? 1.75 : 2);
    let currentDpr = baseDpr;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: (window.devicePixelRatio || 1) < 1.5,
        stencil: false,
        depth: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setSupported(false);
      return;
    }

    renderer.setPixelRatio(currentDpr);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.pointerEvents = 'none';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 50);
    camera.position.z = 8;

    const emberCount = isTouch ? 120 : 220;
    const emberGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(emberCount * 3);
    const velocities = new Float32Array(emberCount * 3);
    const colors = new Float32Array(emberCount * 3);
    const phases = new Float32Array(emberCount);

    const colorHot = new THREE.Color('#F9B233');
    const colorRed = new THREE.Color('#DD3333');
    const colorCream = new THREE.Color('#FFE2A8');
    const scratchColor = new THREE.Color();

    for (let i = 0; i < emberCount; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 14;
      positions[i3 + 1] = (Math.random() - 0.5) * 9;
      positions[i3 + 2] = (Math.random() - 0.5) * 4;

      velocities[i3] = (Math.random() - 0.5) * 0.25;
      velocities[i3 + 1] = 0.35 + Math.random() * 0.65;
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.1;
      phases[i] = Math.random() * Math.PI * 2;

      const mix = Math.random();
      if (mix < 0.6) {
        scratchColor.copy(colorHot);
      } else if (mix < 0.85) {
        scratchColor.copy(colorCream);
      } else {
        scratchColor.copy(colorRed);
      }
      colors[i3] = scratchColor.r;
      colors[i3 + 1] = scratchColor.g;
      colors[i3 + 2] = scratchColor.b;
    }

    const posAttr = new THREE.BufferAttribute(positions, 3);
    emberGeo.setAttribute('position', posAttr);
    emberGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const sparkTexture = createRadialGlowTexture(64, 'rgba(255,255,255,1)', 'rgba(249,178,51,0.55)');
    const emberMat = new THREE.PointsMaterial({
      size: isTouch ? 0.16 : 0.13,
      map: sparkTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    const emberPoints = new THREE.Points(emberGeo, emberMat);
    scene.add(emberPoints);

    // 3 soft procedural atmospheric grill-haze planes (atmosphere only)
    const smokeTexture = createRadialGlowTexture(128, 'rgba(249,178,51,0.16)', 'rgba(255,255,255,0.04)');
    const smokeGeo = new THREE.PlaneGeometry(6.5, 4.2);
    const smokePlanes: THREE.Mesh[] = [];
    const smokeMaterials: THREE.MeshBasicMaterial[] = [];

    for (let s = 0; s < 3; s++) {
      const mat = new THREE.MeshBasicMaterial({
        map: smokeTexture,
        transparent: true,
        opacity: 0.22 - s * 0.04,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(smokeGeo, mat);
      mesh.position.set((s - 1) * 2.4, -2.2 + s * 0.9, -1.5 - s * 0.5);
      scene.add(mesh);
      smokePlanes.push(mesh);
      smokeMaterials.push(mat);
    }

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();

    renderer.compile(scene, camera);

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      pointer.targetX = nx * 0.35;
      pointer.targetY = -ny * 0.2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    let inViewport = true;
    const io = new IntersectionObserver(
      (entries) => {
        inViewport = entries[0]?.isIntersecting ?? true;
        if (inViewport && !document.hidden && !contextLost) {
          scheduleFrame();
        }
      },
      { threshold: 0.02 }
    );
    io.observe(host);

    let contextLost = false;
    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      contextLost = true;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };
    const onContextRestored = () => {
      contextLost = false;
      renderer.compile(scene, camera);
      scheduleFrame();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const onVisibilityChange = () => {
      if (!document.hidden && inViewport && !contextLost) {
        lastTs = performance.now();
        scheduleFrame();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    let rafId: number | null = null;
    let lastTs = performance.now();
    let elapsed = 0;
    let perfAccum = 0;
    let perfFrames = 0;

    const animate = (now: number) => {
      rafId = null;
      if (disposed || document.hidden || !inViewport || contextLost) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      elapsed += dt;

      // Adaptive DPR check
      perfAccum += dt;
      perfFrames += 1;
      if (perfAccum >= 2.0) {
        const avgFps = perfFrames / perfAccum;
        if (avgFps < 45 && currentDpr > 1) {
          currentDpr = Math.max(1, currentDpr - 0.5);
          renderer.setPixelRatio(currentDpr);
          resize();
        }
        perfAccum = 0;
        perfFrames = 0;
      }

      pointer.x += (pointer.targetX - pointer.x) * 0.04;
      pointer.y += (pointer.targetY - pointer.y) * 0.04;
      camera.position.x = pointer.x;
      camera.position.y = pointer.y;

      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < emberCount; i++) {
        const i3 = i * 3;
        arr[i3] += (velocities[i3] + Math.sin(elapsed * 1.4 + phases[i]) * 0.16) * dt;
        arr[i3 + 1] += velocities[i3 + 1] * dt;
        arr[i3 + 2] += velocities[i3 + 2] * dt;

        if (arr[i3 + 1] > 4.8) {
          arr[i3] = (Math.random() - 0.5) * 14;
          arr[i3 + 1] = -4.6;
          arr[i3 + 2] = (Math.random() - 0.5) * 4;
        }
      }
      posAttr.needsUpdate = true;

      for (let s = 0; s < smokePlanes.length; s++) {
        const mesh = smokePlanes[s];
        mesh.position.y = -2.2 + ((elapsed * (0.14 + s * 0.04) + s * 1.1) % 3.4);
        mesh.position.x = (s - 1) * 2.4 + Math.sin(elapsed * 0.35 + s) * 0.4;
      }

      renderer.render(scene, camera);
      scheduleFrame();
    };

    const scheduleFrame = () => {
      if (disposed || rafId !== null) return;
      rafId = requestAnimationFrame(animate);
    };

    scheduleFrame();

    return () => {
      disposed = true;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      resizeObserver.disconnect();
      io.disconnect();

      emberGeo.dispose();
      emberMat.dispose();
      sparkTexture.dispose();
      smokeGeo.dispose();
      smokeTexture.dispose();
      smokeMaterials.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (!supported) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_75%,rgba(249,178,51,0.14),transparent_60%)]"
      />
    );
  }

  return <div ref={hostRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2]" />;
}
