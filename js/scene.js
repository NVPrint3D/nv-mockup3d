/**
 * Cena 3D, iluminação de estúdio, cenários de fundo e exportação PNG/Vídeo.
 */
window.NVScene = class NVScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputEncoding = THREE.sRGBEncoding;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.94;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();

    // Ambiente de estúdio realista via RoomEnvironment
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new THREE.RoomEnvironment();
    this.envRT = pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // Câmera
    this.camera = new THREE.PerspectiveCamera(36, 1, 0.1, 30);
    this.camera.position.set(0.35, 0.55, 2.15);

    // Controles OrbitControls
    this.controls = new THREE.OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.enablePan = false;
    this.controls.minDistance = 1.1;
    this.controls.maxDistance = 5.5;
    this.controls.maxPolarAngle = Math.PI * 0.51;

    this.setupLights();
    this.setupFloor();

    this.currentProduct = null;
    this.bgMode = 'studio';
    this.isRecording = false;
    this.baseAzimuth = 0;
    this.isRotatedView = false;
    this.onViewRotateChange = null;

    this.controls.addEventListener('change', () => this._checkRotatedView());

    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.animate();
  }

  _checkRotatedView() {
    if (!this.controls || this.isRecording) return;
    const curAz = this.controls.getAzimuthalAngle();
    const diff = Math.atan2(Math.sin(curAz - this.baseAzimuth), Math.cos(curAz - this.baseAzimuth));
    const rotated = Math.abs(diff) > (10 * Math.PI) / 180;
    if (rotated !== this.isRotatedView) {
      this.isRotatedView = rotated;
      if (this.onViewRotateChange) this.onViewRotateChange(rotated);
    }
  }

  setupLights() {
    const hemi = new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 0.30);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffdf5, 1.08);
    keyLight.position.set(2.4, 3.8, 2.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 12;
    keyLight.shadow.camera.left = -2.2;
    keyLight.shadow.camera.right = 2.2;
    keyLight.shadow.camera.top = 2.5;
    keyLight.shadow.camera.bottom = -1.5;
    keyLight.shadow.bias = -0.0005;
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.32);
    fillLight.position.set(-2.5, 1.8, 1.8);
    this.scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 0.45);
    rimLight.position.set(0.2, 2.4, -3.0);
    this.scene.add(rimLight);
  }

  setupFloor() {
    const geo = new THREE.CircleGeometry(4.5, 64);
    geo.rotateX(-Math.PI * 0.5);

    this.shadowFloorMat = new THREE.ShadowMaterial({ opacity: 0.18 });
    this.woodFloorMat = new THREE.MeshStandardMaterial({
      map: this.createWoodTexture(),
      roughness: 0.62,
      metalness: 0.04
    });
    this.marbleFloorMat = new THREE.MeshStandardMaterial({
      map: this.createMarbleTexture(),
      roughness: 0.25,
      metalness: 0.05
    });

    this.floorMesh = new THREE.Mesh(geo, this.shadowFloorMat);
    this.floorMesh.receiveShadow = true;
    this.floorMesh.position.y = -0.001;
    this.scene.add(this.floorMesh);
  }

  createWoodTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#c49a6c';
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 180; i++) {
      const y = (i / 180) * 512;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(110, 68, 35, 0.18)' : 'rgba(235, 205, 165, 0.12)';
      ctx.lineWidth = 1 + (i % 4);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(170, y + (i % 5) - 2, 340, y - (i % 5) + 2, 512, y);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  createMarbleTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 24; i++) {
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(148, 163, 184, 0.28)' : 'rgba(203, 213, 225, 0.35)';
      ctx.lineWidth = 1 + (i % 3);
      ctx.beginPath();
      let x = (i * 47) % 512;
      let y = 0;
      ctx.moveTo(x, y);
      while (y < 512) {
        y += 32;
        x += Math.sin(y * 0.03 + i) * 18;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  setBackgroundMode(mode) {
    this.bgMode = mode;
    if (mode === 'wood') {
      this.floorMesh.material = this.woodFloorMat;
      this.floorMesh.visible = true;
    } else if (mode === 'marble') {
      this.floorMesh.material = this.marbleFloorMat;
      this.floorMesh.visible = true;
    } else {
      this.floorMesh.material = this.shadowFloorMat;
      this.floorMesh.visible = true;
    }
  }

  setProduct(productInstance, cameraPos, cameraTarget, resetCam) {
    if (this.currentProduct) {
      this.scene.remove(this.currentProduct.group);
      this.currentProduct.dispose();
    }
    this.currentProduct = productInstance;
    this.scene.add(productInstance.group);

    if (resetCam && cameraPos && cameraTarget) {
      this._snapCamera(cameraPos, cameraTarget, true);
    }
  }

  _snapCamera(pos, target, isNamedView = true) {
    const prevDamping = this.controls.enableDamping;
    this.controls.enableDamping = false;
    // Drena qualquer sphericalDelta/panOffset pendente de arrasto manual antes de posicionar
    this.controls.update();
    this.camera.position.set(...pos);
    this.controls.target.set(...target);
    this.controls.update();
    this.controls.enableDamping = prevDamping;
    if (isNamedView) {
      this.baseAzimuth = this.controls.getAzimuthalAngle();
    }
    this._checkRotatedView();
  }

  resetCamera(cameraPos, cameraTarget) {
    this._snapCamera(cameraPos, cameraTarget, true);
  }

  setCameraAzimuthOffset(cameraPos, cameraTarget, deltaAz, isNamedView = true) {
    const dx = cameraPos[0] - cameraTarget[0];
    const dy = cameraPos[1] - cameraTarget[1];
    const dz = cameraPos[2] - cameraTarget[2];
    const rXZ = Math.hypot(dx, dz);
    const az0 = Math.atan2(dx, dz);
    const nextAz = az0 + deltaAz;
    this._snapCamera(
      [
        cameraTarget[0] + rXZ * Math.sin(nextAz),
        cameraTarget[1] + dy,
        cameraTarget[2] + rXZ * Math.cos(nextAz)
      ],
      cameraTarget,
      isNamedView
    );
  }

  setZoneCamera(cameraPos, cameraTarget, phiWorld) {
    const distXZ = Math.hypot(cameraPos[0], cameraPos[2]);
    const targetY = cameraTarget[1];
    this._snapCamera(
      [distXZ * Math.sin(phiWorld), cameraPos[1], distXZ * Math.cos(phiWorld)],
      [0, targetY, 0],
      true
    );
  }

  setInteractionMode(mode) {
    this.controls.enabled = mode !== 'move-art';
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth || 800;
    const h = parent.clientHeight || 600;
    const aspect = w / h;
    this.camera.aspect = aspect;
    // Em telas estreitas (celular em pé), amplia FOV para caber largura + alça sem cortar
    this.camera.fov = aspect < 1 ? Math.min(54, 36 / Math.max(0.66, aspect)) : 36;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  /**
   * Exporta PNG do ângulo atual via Blob + ObjectURL (dispara download real).
   */
  exportPng(fileName) {
    this.renderer.render(this.scene, this.camera);

    const triggerDownload = (canvasEl) =>
      new Promise((resolve, reject) => {
        canvasEl.toBlob((blob) => {
          if (!blob) {
            reject(new Error('Falha ao gerar imagem PNG.'));
            return;
          }
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = fileName || 'nv-mockup.png';
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 4000);
          resolve({ fileName: a.download, size: blob.size });
        }, 'image/png');
      });

    if (this.bgMode === 'transparent') {
      return triggerDownload(this.canvas);
    }

    // Compõe fundo sólido/gradiente atrás do canvas transparente do WebGL
    const out = document.createElement('canvas');
    out.width = this.canvas.width;
    out.height = this.canvas.height;
    const ctx = out.getContext('2d');

    if (this.bgMode === 'white') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, out.width, out.height);
    } else if (this.bgMode === 'wood') {
      const g = ctx.createRadialGradient(out.width * 0.5, out.height * 0.3, 20, out.width * 0.5, out.height * 0.5, out.width * 0.8);
      g.addColorStop(0, '#f7efe5');
      g.addColorStop(1, '#e7d5c0');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, out.width, out.height);
    } else if (this.bgMode === 'marble') {
      const g = ctx.createRadialGradient(out.width * 0.5, out.height * 0.3, 20, out.width * 0.5, out.height * 0.5, out.width * 0.8);
      g.addColorStop(0, '#fbfcfd');
      g.addColorStop(1, '#e4e7ec');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, out.width, out.height);
    } else {
      const g = ctx.createRadialGradient(out.width * 0.5, out.height * 0.38, 20, out.width * 0.5, out.height * 0.5, out.width * 0.8);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.7, '#e8eef5');
      g.addColorStop(1, '#d7e0ec');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, out.width, out.height);
    }

    ctx.drawImage(this.canvas, 0, 0);
    return triggerDownload(out);
  }

  /**
   * Grava vídeo curto girando 360° no canvas composto (com fundo visível) para WhatsApp.
   */
  recordTurntableVideo(onProgress) {
    return new Promise((resolve, reject) => {
      if (!this.currentProduct || typeof MediaRecorder === 'undefined') {
        reject(new Error('Seu navegador não suporta gravação de vídeo direta.'));
        return;
      }

      // Canvas composto para o vídeo não sair com fundo preto em transparente/gradiente
      const comp = document.createElement('canvas');
      comp.width = Math.min(1280, this.canvas.width);
      comp.height = Math.round(comp.width * (this.canvas.height / this.canvas.width));
      const ctx = comp.getContext('2d');

      const mimeCandidates = [
        'video/mp4;codecs=avc1',
        'video/mp4',
        'video/webm;codecs=vp9',
        'video/webm;codecs=vp8',
        'video/webm'
      ];
      const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';

      const stream = comp.captureStream(30);
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      const chunks = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const ext = (mimeType && mimeType.includes('mp4')) ? 'mp4' : 'webm';
        const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
        resolve({ blob, ext });
      };

      recorder.onerror = (err) => reject(err);

      const startRot = this.currentProduct.group.rotation.y;
      const durationMs = 4200; // ~4.2s giro 360° suave para WhatsApp
      const startTime = performance.now();
      this.controls.enabled = false;
      recorder.start();

      const drawFrame = (now) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / durationMs);
        this.currentProduct.group.rotation.y = startRot + t * Math.PI * 2;
        this.renderer.render(this.scene, this.camera);

        // Fundo
        ctx.fillStyle = this.bgMode === 'white' || this.bgMode === 'transparent' ? '#ffffff' : '#eef2f7';
        ctx.fillRect(0, 0, comp.width, comp.height);
        ctx.drawImage(this.canvas, 0, 0, comp.width, comp.height);

        if (onProgress) onProgress(Math.round(t * 100));

        if (t < 1) {
          requestAnimationFrame(drawFrame);
        } else {
          this.currentProduct.group.rotation.y = startRot;
          this.controls.enabled = true;
          recorder.stop();
        }
      };

      requestAnimationFrame(drawFrame);
    });
  }
};
