import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  buildProceduralBurger,
  createProceduralTextures,
  ProceduralBurgerRig,
  ProceduralTextures,
} from './proceduralKit.ts';

export interface WebGLProbeResult {
  supported: boolean;
  isSoftwareGl: boolean;
}

export function probeWebGL(): WebGLProbeResult {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      return { supported: false, isSoftwareGl: false };
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: false };
  }
}

interface SceneInstance {
  container: HTMLElement;
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  rig: ProceduralBurgerRig;
  isVisible: boolean;
  resizeObserver: ResizeObserver;
  intersectionObserver: IntersectionObserver;
  onContextLost: (e: Event) => void;
  dispose: () => void;
}

// Pre-allocated math helpers (zero per-frame GC allocation)
const _tmpVec = new THREE.Vector3();

export class BurgerStageManager {
  private isTouch: boolean;
  private isSoftwareGl: boolean;
  private reducedMotion: boolean;
  private heroInstance: SceneInstance | null = null;
  private builderInstance: SceneInstance | null = null;
  private textures: ProceduralTextures;
  private rafId = 0;
  private timeoutId = 0;
  private tabHidden = false;
  private disposed = false;

  // Plain state object for GSAP/pointer rigs (no gsap.to in scroll onUpdate)
  public state = {
    introProgress: 0,
    mouseX: 0,
    mouseY: 0,
    builderProgress: 0,
    currentBuilderProgress: 0,
    currentRotX: 0,
    currentRotY: 0,
  };

  // Particle buffers for Hero smoke & sparks
  private sparksPoints: THREE.Points | null = null;
  private smokePoints: THREE.Points | null = null;
  private sparkPositions: Float32Array | null = null;
  private sparkSpeeds: Float32Array | null = null;
  private smokePositions: Float32Array | null = null;
  private smokeSpeeds: Float32Array | null = null;

  // Adaptive FPS monitor
  private fpsFrames = 0;
  private fpsLastTime = performance.now();
  private adaptiveDprScale = 1.0;

  private clock = new THREE.Clock();
  private onFallback: () => void;

  constructor(options: {
    isSoftwareGl: boolean;
    reducedMotion: boolean;
    onFallback: () => void;
  }) {
    this.isTouch = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
    this.isSoftwareGl = options.isSoftwareGl;
    this.reducedMotion = options.reducedMotion;
    this.onFallback = options.onFallback;
    this.textures = createProceduralTextures(this.isSoftwareGl ? 1 : 4);

    if (this.reducedMotion) {
      this.state.introProgress = 1;
      this.state.builderProgress = 1;
      this.state.currentBuilderProgress = 1;
    }

    document.addEventListener('visibilitychange', this.handleVisibilityChange);
  }

  private handleVisibilityChange = () => {
    this.tabHidden = document.visibilityState === 'hidden';
    if (!this.tabHidden && !this.disposed) {
      this.clock.getDelta();
      this.scheduleNextTick();
    }
  };

  private createRenderer(container: HTMLElement): THREE.WebGLRenderer {
    const rawDpr = window.devicePixelRatio || 1;
    const cap = this.isSoftwareGl ? 1 : this.isTouch ? 1.75 : 2;
    const dpr = Math.min(rawDpr, cap) * this.adaptiveDprScale;
    const useMsaa = !this.isSoftwareGl && rawDpr <= 1.5;

    const renderer = new THREE.WebGLRenderer({
      antialias: useMsaa,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(dpr);
    renderer.shadowMap.enabled = !this.isSoftwareGl && !this.isTouch;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const rect = container.getBoundingClientRect();
    renderer.setSize(Math.max(1, rect.width), Math.max(1, rect.height));
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    return renderer;
  }

  private setupLighting(scene: THREE.Scene, renderer: THREE.WebGLRenderer): THREE.PMREMGenerator {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const hemi = new THREE.HemisphereLight(0xffe6cc, 0x2c1b16, 0.72);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffdfb8, 2.2);
    key.position.set(3.5, 5.2, 4.0);
    if (!this.isSoftwareGl && !this.isTouch) {
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.camera.near = 0.5;
      key.shadow.camera.far = 15;
      key.shadow.camera.left = -2.5;
      key.shadow.camera.right = 2.5;
      key.shadow.camera.top = 2.5;
      key.shadow.camera.bottom = -2.5;
      key.shadow.bias = -0.0005;
      key.shadow.normalBias = 0.02;
    }
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xe8541e, 1.85);
    rim.position.set(-4.0, 2.2, -3.2);
    scene.add(rim);

    const underGlow = new THREE.PointLight(0xff6b2b, 2.4, 7.5, 2);
    underGlow.position.set(0, -1.8, 1.2);
    scene.add(underGlow);

    return pmrem;
  }

  public initHero(container: HTMLElement): void {
    const renderer = this.createRenderer(container);
    const scene = new THREE.Scene();
    const rect = container.getBoundingClientRect();
    const camera = new THREE.PerspectiveCamera(
      36,
      Math.max(1, rect.width) / Math.max(1, rect.height),
      0.1,
      40
    );
    camera.position.set(0, 0.42, 4.95);
    camera.lookAt(0, -0.05, 0);

    const pmrem = this.setupLighting(scene, renderer);
    const rig = buildProceduralBurger(this.textures, {
      patties: 2,
      includeBacon: true,
      includeLettuce: true,
      includeTomato: true,
      lightweight: this.isTouch,
    });
    rig.root.scale.setScalar(0.95);
    scene.add(rig.root);

    // Rising ember sparks
    const sparkCount = this.isTouch ? 24 : 44;
    const sparkGeo = new THREE.BufferGeometry();
    this.sparkPositions = new Float32Array(sparkCount * 3);
    this.sparkSpeeds = new Float32Array(sparkCount);
    for (let i = 0; i < sparkCount; i++) {
      this.sparkPositions[i * 3] = (Math.random() - 0.5) * 4.0;
      this.sparkPositions[i * 3 + 1] = -2.0 + Math.random() * 4.2;
      this.sparkPositions[i * 3 + 2] = (Math.random() - 0.5) * 2.4 - 0.5;
      this.sparkSpeeds[i] = 0.45 + Math.random() * 0.85;
    }
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(this.sparkPositions, 3));
    const sparkMat = new THREE.PointsMaterial({
      map: this.textures.spark,
      size: 0.14,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.85,
    });
    this.sparksPoints = new THREE.Points(sparkGeo, sparkMat);
    scene.add(this.sparksPoints);

    // Rising grill smoke wisps
    const smokeCount = this.isTouch ? 8 : 14;
    const smokeGeo = new THREE.BufferGeometry();
    this.smokePositions = new Float32Array(smokeCount * 3);
    this.smokeSpeeds = new Float32Array(smokeCount);
    for (let i = 0; i < smokeCount; i++) {
      this.smokePositions[i * 3] = (Math.random() - 0.5) * 2.8;
      this.smokePositions[i * 3 + 1] = -1.6 + Math.random() * 3.8;
      this.smokePositions[i * 3 + 2] = -0.8 - Math.random() * 0.8;
      this.smokeSpeeds[i] = 0.22 + Math.random() * 0.25;
    }
    smokeGeo.setAttribute('position', new THREE.BufferAttribute(this.smokePositions, 3));
    const smokeMat = new THREE.PointsMaterial({
      map: this.textures.smoke,
      size: 1.45,
      transparent: true,
      depthWrite: false,
      opacity: 0.28,
    });
    this.smokePoints = new THREE.Points(smokeGeo, smokeMat);
    scene.add(this.smokePoints);

    if (!this.isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onContextLost = (e: Event) => {
      e.preventDefault();
      this.onFallback();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const resizeObserver = new ResizeObserver(() => {
      const r = container.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      camera.aspect = r.width / r.height;
      camera.updateProjectionMatrix();
      renderer.setSize(r.width, r.height);
    });
    resizeObserver.observe(container);

    const instance: SceneInstance = {
      container,
      renderer,
      scene,
      camera,
      rig,
      isVisible: true,
      resizeObserver,
      intersectionObserver: new IntersectionObserver(
        (entries) => {
          instance.isVisible = entries[0]?.isIntersecting ?? false;
          if (instance.isVisible) this.scheduleNextTick();
        },
        { threshold: 0.05 }
      ),
      onContextLost,
      dispose: () => {
        resizeObserver.disconnect();
        instance.intersectionObserver.disconnect();
        renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
        rig.dispose();
        sparkGeo.dispose();
        sparkMat.dispose();
        smokeGeo.dispose();
        smokeMat.dispose();
        pmrem.dispose();
        renderer.dispose();
      },
    };
    instance.intersectionObserver.observe(container);

    // Pointer parallax
    const handlePointer = (clientX: number, clientY: number) => {
      const nx = (clientX / window.innerWidth) * 2 - 1;
      const ny = (clientY / window.innerHeight) * 2 - 1;
      this.state.mouseX = THREE.MathUtils.clamp(nx, -1, 1);
      this.state.mouseY = THREE.MathUtils.clamp(ny, -1, 1);
    };
    window.addEventListener(
      'pointermove',
      (e) => handlePointer(e.clientX, e.clientY),
      { passive: true }
    );
    window.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches[0]) handlePointer(e.touches[0].clientX, e.touches[0].clientY);
      },
      { passive: true }
    );

    this.heroInstance = instance;
    this.startLoop();
  }

  public initBuilder(container: HTMLElement): void {
    if (this.builderInstance) return;
    const renderer = this.createRenderer(container);
    const scene = new THREE.Scene();
    const rect = container.getBoundingClientRect();
    const camera = new THREE.PerspectiveCamera(
      34,
      Math.max(1, rect.width) / Math.max(1, rect.height),
      0.1,
      40
    );
    camera.position.set(0, 0.55, 5.15);
    camera.lookAt(0, -0.02, 0);

    const pmrem = this.setupLighting(scene, renderer);
    const rig = buildProceduralBurger(this.textures, {
      patties: 2,
      includeBacon: true,
      includeLettuce: true,
      includeTomato: true,
      lightweight: this.isTouch,
    });
    rig.root.scale.setScalar(0.92);
    scene.add(rig.root);

    if (!this.isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const resizeObserver = new ResizeObserver(() => {
      const r = container.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      camera.aspect = r.width / r.height;
      camera.updateProjectionMatrix();
      renderer.setSize(r.width, r.height);
    });
    resizeObserver.observe(container);

    const instance: SceneInstance = {
      container,
      renderer,
      scene,
      camera,
      rig,
      isVisible: false,
      resizeObserver,
      intersectionObserver: new IntersectionObserver(
        (entries) => {
          instance.isVisible = entries[0]?.isIntersecting ?? false;
          if (instance.isVisible) this.scheduleNextTick();
        },
        { threshold: 0.05 }
      ),
      onContextLost,
      dispose: () => {
        resizeObserver.disconnect();
        instance.intersectionObserver.disconnect();
        renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
        rig.dispose();
        pmrem.dispose();
        renderer.dispose();
      },
    };
    instance.intersectionObserver.observe(container);
    this.builderInstance = instance;
  }

  public setBuilderProgress(progress: number): void {
    this.state.builderProgress = THREE.MathUtils.clamp(progress, 0, 1);
  }

  public setIntroProgress(progress: number): void {
    this.state.introProgress = THREE.MathUtils.clamp(progress, 0, 1);
  }

  private startLoop(): void {
    this.clock.start();
    this.scheduleNextTick();
  }

  private scheduleNextTick(): void {
    if (this.disposed || this.tabHidden) return;
    const anyVisible =
      (this.heroInstance && this.heroInstance.isVisible) ||
      (this.builderInstance && this.builderInstance.isVisible);
    if (!anyVisible) return;
    if (this.rafId || this.timeoutId) return;

    this.rafId = requestAnimationFrame(this.tick);
  }

  private afterDraw(renderer: THREE.WebGLRenderer, cb: () => void): void {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) return;
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          this.timeoutId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.timeoutId = window.setTimeout(cb, 80);
        }
      };
      this.timeoutId = window.setTimeout(poll, 5);
    } else {
      this.timeoutId = window.setTimeout(cb, 80);
    }
  }

  private tick = (): void => {
    this.rafId = 0;
    this.timeoutId = 0;
    if (this.disposed || this.tabHidden) return;

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    // Adaptive resolution scaling if FPS drops below 45 fps
    if (!this.isSoftwareGl) {
      this.fpsFrames++;
      const now = performance.now();
      if (now - this.fpsLastTime >= 1500) {
        const fps = (this.fpsFrames * 1000) / (now - this.fpsLastTime);
        if (fps < 45 && this.adaptiveDprScale > 0.65) {
          this.adaptiveDprScale = Math.max(0.65, this.adaptiveDprScale - 0.15);
          const cap = this.isTouch ? 1.75 : 2;
          const nextDpr = Math.max(1, Math.min(window.devicePixelRatio || 1, cap) * this.adaptiveDprScale);
          this.heroInstance?.renderer.setPixelRatio(nextDpr);
          this.builderInstance?.renderer.setPixelRatio(nextDpr);
        }
        this.fpsFrames = 0;
        this.fpsLastTime = now;
      }
    }

    // Update Hero
    let activeRenderer: THREE.WebGLRenderer | null = null;
    if (this.heroInstance && this.heroInstance.isVisible) {
      const { rig, renderer, scene, camera } = this.heroInstance;
      const targetRotY = this.state.mouseX * 0.28 + (this.reducedMotion ? 0 : Math.sin(elapsed * 0.55) * 0.14);
      const targetRotX = this.state.mouseY * 0.16 + 0.12;
      this.state.currentRotY = THREE.MathUtils.damp(this.state.currentRotY, targetRotY, 6, dt);
      this.state.currentRotX = THREE.MathUtils.damp(this.state.currentRotX, targetRotX, 6, dt);
      rig.root.rotation.set(this.state.currentRotX, this.state.currentRotY, 0);
      rig.root.position.y = this.reducedMotion ? 0 : Math.sin(elapsed * 1.4) * 0.04;

      // Intro drop-in layer by layer
      const layers = rig.layers;
      const n = layers.length;
      for (let i = 0; i < n; i++) {
        const layer = layers[i];
        const segStart = (i / n) * 0.72;
        const segEnd = segStart + 0.28;
        const localT = THREE.MathUtils.clamp((this.state.introProgress - segStart) / (segEnd - segStart), 0, 1);
        const eased = 1 - Math.pow(1 - localT, 3);
        layer.group.position.y = THREE.MathUtils.lerp(layer.startY, layer.targetY, eased);
        layer.group.rotation.y = (1 - eased) * (i % 2 === 0 ? 0.6 : -0.6);
      }

      // Animate sparks & smoke without allocations
      if (!this.reducedMotion && this.sparkPositions && this.sparkSpeeds && this.sparksPoints) {
        for (let i = 0; i < this.sparkSpeeds.length; i++) {
          let y = this.sparkPositions[i * 3 + 1] + this.sparkSpeeds[i] * dt;
          if (y > 2.4) {
            y = -1.9;
            this.sparkPositions[i * 3] = (Math.random() - 0.5) * 3.8;
          }
          this.sparkPositions[i * 3 + 1] = y;
          this.sparkPositions[i * 3] += Math.sin(elapsed * 2 + i) * 0.18 * dt;
        }
        this.sparksPoints.geometry.attributes.position.needsUpdate = true;
      }

      if (!this.reducedMotion && this.smokePositions && this.smokeSpeeds && this.smokePoints) {
        for (let i = 0; i < this.smokeSpeeds.length; i++) {
          let y = this.smokePositions[i * 3 + 1] + this.smokeSpeeds[i] * dt;
          if (y > 2.3) y = -1.7;
          this.smokePositions[i * 3 + 1] = y;
        }
        this.smokePoints.geometry.attributes.position.needsUpdate = true;
      }

      renderer.render(scene, camera);
      activeRenderer = renderer;
    }

    // Update Scroll Builder
    if (this.builderInstance && this.builderInstance.isVisible) {
      const { rig, renderer, scene, camera } = this.builderInstance;
      this.state.currentBuilderProgress = THREE.MathUtils.damp(
        this.state.currentBuilderProgress,
        this.reducedMotion ? 1 : this.state.builderProgress,
        7.5,
        dt
      );
      const p = this.state.currentBuilderProgress;
      const layers = rig.layers;
      const count = layers.length;

      // Map scroll progress 0..1 across 7 visual assembly phases
      for (let i = 0; i < count; i++) {
        const layer = layers[i];
        const stepStart = (i / count) * 0.84;
        const stepEnd = stepStart + 0.16;
        const lt = THREE.MathUtils.clamp((p - stepStart) / (stepEnd - stepStart), 0, 1);
        const eased = 1 - Math.pow(1 - lt, 3);
        const dropY = layer.targetY + 2.8;
        layer.group.position.y = THREE.MathUtils.lerp(dropY, layer.targetY, eased);
        layer.group.scale.setScalar(THREE.MathUtils.lerp(0.65, 1.0, eased));
        layer.group.visible = lt > 0.01;
        layer.group.rotation.y = (1 - eased) * 0.8;
      }

      _tmpVec.set(0.18, p * Math.PI * 0.65 - 0.3, 0);
      rig.root.rotation.x = _tmpVec.x;
      rig.root.rotation.y = _tmpVec.y;

      renderer.render(scene, camera);
      activeRenderer = renderer;
    }

    if (activeRenderer) {
      if (this.isSoftwareGl) {
        this.afterDraw(activeRenderer, () => this.scheduleNextTick());
      } else {
        this.scheduleNextTick();
      }
    }
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    clearTimeout(this.timeoutId);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    this.heroInstance?.dispose();
    this.builderInstance?.dispose();
    Object.values(this.textures).forEach((t) => t.dispose());
  }
}
