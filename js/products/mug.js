/**
 * Construtor 3D da Caneca (suporta Masterprint, Deko, Alça Coração, Interior Colorido,
 * Mágica Preta, Xícara 180 ml com pires, Chopp vidro 475 ml e Com Colher).
 * Escala: 1 unidade = 100 mm.
 */
window.NV_BUILDERS = window.NV_BUILDERS || {};

window.NV_BUILDERS.caneca = function buildMug(artTexture, options) {
  const group = new THREE.Group();
  const disposables = [];
  const opts = options || {};
  const modelSpec = opts.modelSpec || {};
  const geom = modelSpec.geometry || {};

  const outerR = geom.outerR || 0.41;
  const innerR = geom.innerR || 0.368;
  const height = geom.height || 0.95;
  const handleType = geom.handleType || 'classic';
  const isGlass = Boolean(geom.glass);
  const isMagic = Boolean(geom.magic);
  const hasSaucer = Boolean(geom.saucer);
  const hasSpoon = Boolean(geom.spoon);
  const whiteOuter = Boolean(geom.whiteOuter);

  const bodyColorHex = whiteOuter ? '#ffffff' : (isMagic ? '#08080a' : (opts.color || '#ffffff'));
  const interiorMode = opts.mugInterior || 'match';
  const interiorColorHex = whiteOuter
    ? (opts.coloredInteriorColor || '#dc2626')
    : isMagic
      ? '#08080a'
      : (interiorMode === 'white' ? '#ffffff' : bodyColorHex);

  const baseY = hasSaucer ? 0.045 : 0;

  let outerMat;
  let innerMat;

  if (isGlass) {
    outerMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#e2f1ff'),
      roughness: 0.08,
      metalness: 0.02,
      transparent: true,
      opacity: 0.38,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.35,
      depthWrite: false
    });
    innerMat = outerMat;
    disposables.push(outerMat);
  } else if (isMagic) {
    outerMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#08080a'),
      roughness: 0.90,
      metalness: 0.0,
      clearcoat: 0.02,
      clearcoatRoughness: 0.80,
      envMapIntensity: 0.06
    });
    innerMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#08080a'),
      roughness: 0.75,
      metalness: 0.0,
      clearcoat: 0.06,
      clearcoatRoughness: 0.55,
      envMapIntensity: 0.08
    });
    disposables.push(outerMat, innerMat);
  } else {
    outerMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(bodyColorHex),
      roughness: 0.14,
      metalness: 0.02,
      clearcoat: 0.92,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.1
    });
    innerMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(interiorColorHex),
      roughness: 0.14,
      metalness: 0.02,
      clearcoat: 0.92,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.05
    });
    disposables.push(outerMat, innerMat);
  }

  // Pires da Xícara 180 ml
  if (hasSaucer) {
    const saucerPoints = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.32, 0.0),
      new THREE.Vector2(0.36, 0.014),
      new THREE.Vector2(0.56, 0.062),
      new THREE.Vector2(0.59, 0.075),
      new THREE.Vector2(0.57, 0.082),
      new THREE.Vector2(0.34, 0.044),
      new THREE.Vector2(0.0, 0.042)
    ];
    const saucerGeo = new THREE.LatheGeometry(saucerPoints, 72);
    const saucerMesh = new THREE.Mesh(saucerGeo, outerMat);
    saucerMesh.castShadow = true;
    saucerMesh.receiveShadow = true;
    group.add(saucerMesh);
    disposables.push(saucerGeo);
  }

  // Perfil externo + borda + fundo (LatheGeometry)
  const outerPoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(outerR - 0.035, 0.0),
    new THREE.Vector2(outerR - 0.012, 0.012),
    new THREE.Vector2(outerR, 0.038),
    new THREE.Vector2(outerR, height - 0.022),
    new THREE.Vector2(outerR - 0.008, height - 0.004),
    new THREE.Vector2((outerR + innerR) * 0.5, height)
  ];
  const outerGeo = new THREE.LatheGeometry(outerPoints, 72);
  const outerMesh = new THREE.Mesh(outerGeo, outerMat);
  outerMesh.position.y = baseY;
  outerMesh.castShadow = !isGlass;
  outerMesh.receiveShadow = true;
  group.add(outerMesh);
  disposables.push(outerGeo);

  // Perfil interno (cavidade; Chopp tem fundo grosso de vidro)
  const cavityBottomY = isGlass ? 0.19 : 0.062;
  const cavityWallBaseY = isGlass ? 0.21 : 0.095;
  const innerPoints = [
    new THREE.Vector2((outerR + innerR) * 0.5, height),
    new THREE.Vector2(innerR + 0.006, height - 0.005),
    new THREE.Vector2(innerR, height - 0.024),
    new THREE.Vector2(innerR, cavityWallBaseY),
    new THREE.Vector2(innerR - 0.025, cavityBottomY + 0.006),
    new THREE.Vector2(0.0, cavityBottomY)
  ];
  const innerGeo = new THREE.LatheGeometry(innerPoints, 72);
  const innerMesh = new THREE.Mesh(innerGeo, innerMat);
  innerMesh.position.y = baseY;
  innerMesh.castShadow = !isGlass;
  innerMesh.receiveShadow = true;
  group.add(innerMesh);
  disposables.push(innerGeo);

  // Fundo grosso extra visível no Chopp de vidro
  if (isGlass) {
    const baseGlassGeo = new THREE.CylinderGeometry(outerR - 0.015, outerR - 0.022, 0.17, 48);
    const baseGlassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#d8ecff'),
      roughness: 0.12,
      metalness: 0.02,
      transparent: true,
      opacity: 0.52,
      clearcoat: 1.0,
      envMapIntensity: 1.3
    });
    const baseGlassMesh = new THREE.Mesh(baseGlassGeo, baseGlassMat);
    baseGlassMesh.position.y = baseY + 0.09;
    group.add(baseGlassMesh);
    disposables.push(baseGlassGeo, baseGlassMat);
  }

  // Alça conforme o modelo
  if (handleType === 'heart') {
    // Alça em formato de coração: dois lóbulos arredondados em cima com V central nítido e ponta embaixo
    const vCenter = new THREE.Vector3(outerR + 0.16, baseY + height * 0.76, 0);
    const leftLobeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(outerR - 0.02, baseY + height * 0.70, 0),
      new THREE.Vector3(outerR + 0.05, baseY + height * 0.95, 0),
      new THREE.Vector3(outerR + 0.11, baseY + height * 0.94, 0),
      vCenter
    ]);
    const leftGeo = new THREE.TubeGeometry(leftLobeCurve, 28, 0.052, 18, false);
    leftGeo.scale(1.0, 1.0, 0.76);
    const leftMesh = new THREE.Mesh(leftGeo, innerMat);
    leftMesh.castShadow = true;
    leftMesh.receiveShadow = true;
    group.add(leftMesh);

    const rightHeartCurve = new THREE.CatmullRomCurve3([
      vCenter,
      new THREE.Vector3(outerR + 0.22, baseY + height * 0.94, 0),
      new THREE.Vector3(outerR + 0.31, baseY + height * 0.93, 0),
      new THREE.Vector3(outerR + 0.36, baseY + height * 0.70, 0),
      new THREE.Vector3(outerR + 0.25, baseY + height * 0.40, 0),
      new THREE.Vector3(outerR + 0.12, baseY + height * 0.21, 0),
      new THREE.Vector3(outerR - 0.02, baseY + height * 0.15, 0)
    ]);
    const rightGeo = new THREE.TubeGeometry(rightHeartCurve, 48, 0.052, 18, false);
    rightGeo.scale(1.0, 1.0, 0.76);
    const rightMesh = new THREE.Mesh(rightGeo, innerMat);
    rightMesh.castShadow = true;
    rightMesh.receiveShadow = true;
    group.add(rightMesh);
    disposables.push(leftGeo, rightGeo);
  } else if (handleType === 'robust') {
    // Alça robusta quadrada/ergonômica do Chopp 475 ml
    const robustCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(outerR - 0.02, baseY + height - 0.18, 0),
      new THREE.Vector3(outerR + 0.20, baseY + height - 0.18, 0),
      new THREE.Vector3(outerR + 0.26, baseY + height * 0.72, 0),
      new THREE.Vector3(outerR + 0.26, baseY + height * 0.34, 0),
      new THREE.Vector3(outerR + 0.20, baseY + 0.22, 0),
      new THREE.Vector3(outerR - 0.02, baseY + 0.22, 0)
    ]);
    const handleGeo = new THREE.TubeGeometry(robustCurve, 44, 0.064, 18, false);
    handleGeo.scale(1.0, 1.0, 0.82);
    const handleMesh = new THREE.Mesh(handleGeo, innerMat);
    group.add(handleMesh);
    disposables.push(handleGeo);
  } else {
    // Alça clássica ergonômica em C
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(outerR - 0.03, baseY + height - 0.14, 0),
      new THREE.Vector3(outerR + 0.14, baseY + height - 0.11, 0),
      new THREE.Vector3(outerR + 0.25, baseY + height * 0.56, 0),
      new THREE.Vector3(outerR + 0.24, baseY + height * 0.36, 0),
      new THREE.Vector3(outerR + 0.12, baseY + 0.17, 0),
      new THREE.Vector3(outerR - 0.03, baseY + 0.15, 0)
    ]);
    const handleGeo = new THREE.TubeGeometry(handleCurve, 44, 0.046, 18, false);
    handleGeo.scale(1.0, 1.0, 0.78);
    const handleMesh = new THREE.Mesh(handleGeo, innerMat);
    handleMesh.castShadow = true;
    handleMesh.receiveShadow = true;
    group.add(handleMesh);
    disposables.push(handleGeo);
  }

  // Colher encaixada na alça (modelo Com colher 325 ml)
  if (hasSpoon) {
    const spoonGroup = new THREE.Group();
    const spoonMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(interiorColorHex === '#ffffff' ? '#f8fafc' : interiorColorHex),
      roughness: 0.15,
      metalness: 0.04,
      clearcoat: 0.9,
      envMapIntensity: 1.05
    });
    disposables.push(spoonMat);

    // Suportes/olhais na alça
    const ringGeo = new THREE.TorusGeometry(0.032, 0.012, 10, 20);
    const topRing = new THREE.Mesh(ringGeo, innerMat);
    topRing.position.set(outerR + 0.23, baseY + height * 0.72, 0.04);
    topRing.rotation.x = Math.PI * 0.5;
    spoonGroup.add(topRing);

    const botRing = new THREE.Mesh(ringGeo, innerMat);
    botRing.position.set(outerR + 0.23, baseY + height * 0.35, 0.04);
    botRing.rotation.x = Math.PI * 0.5;
    spoonGroup.add(botRing);
    disposables.push(ringGeo);

    // Cabo da colher
    const stemGeo = new THREE.CylinderGeometry(0.016, 0.014, height * 0.88, 16);
    const stemMesh = new THREE.Mesh(stemGeo, spoonMat);
    stemMesh.position.set(outerR + 0.23, baseY + height * 0.62, 0.04);
    stemMesh.castShadow = true;
    spoonGroup.add(stemMesh);
    disposables.push(stemGeo);

    // Concha da colher no topo
    const bowlGeo = new THREE.SphereGeometry(0.068, 20, 16);
    bowlGeo.scale(0.82, 1.25, 0.38);
    const bowlMesh = new THREE.Mesh(bowlGeo, spoonMat);
    bowlMesh.position.set(outerR + 0.23, baseY + height * 1.08, 0.04);
    bowlMesh.castShadow = true;
    spoonGroup.add(bowlMesh);
    disposables.push(bowlGeo);

    group.add(spoonGroup);
  }

  // Área de arte aplicada no corpo
  const artWidthMm = modelSpec.artWidthMm || 251;
  const artHeightMm = modelSpec.artHeightMm || 95;
  const circMm = Math.PI * (outerR * 2 * 100);
  const arcLength = Math.min(Math.PI * 1.96, (artWidthMm / circMm) * Math.PI * 2);
  const gapAngle = Math.PI * 2 - arcLength;
  const thetaStart = Math.PI * 0.5 + gapAngle * 0.5;
  const artHeight = isGlass
    ? Math.min(height - 0.24, (artHeightMm / 100) * 0.92)
    : Math.min(height - 0.04, (artHeightMm / 100) * 0.955);

  const artGeo = new THREE.CylinderGeometry(
    outerR + 0.002,
    outerR + 0.002,
    artHeight,
    72,
    1,
    true,
    thetaStart,
    arcLength
  );
  disposables.push(artGeo);

  // Vista 3/4 clássica: arte centralizada de frente e alça visível na direita
  const rotY = -0.22;
  group.rotation.y = rotY;

  // Alinhamento matemático exato: centro do quadro 2D (u = 0.5) projeta no centro da silhueta do corpo
  const camPos = modelSpec.cameraPos || [0.15, 0.60, 2.75];
  const camTarget = modelSpec.cameraTarget || [0.06, 0.48, 0];
  const rArt = outerR + 0.002;
  const ySlice = camTarget[1];

  const fwd = new THREE.Vector3(
    camTarget[0] - camPos[0],
    camTarget[1] - camPos[1],
    camTarget[2] - camPos[2]
  ).normalize();
  const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();

  const projU = (phi) => {
    const qx = rArt * Math.sin(phi) - camPos[0];
    const qy = ySlice - camPos[1];
    const qz = rArt * Math.cos(phi) - camPos[2];
    const depth = qx * fwd.x + qy * fwd.y + qz * fwd.z;
    const horiz = qx * right.x + qy * right.y + qz * right.z;
    return horiz / Math.max(1e-6, depth);
  };

  // Extremos tangentes da silhueta no plano XZ
  const distXZ = Math.hypot(camPos[0], camPos[2]);
  const alphaCam = Math.atan2(camPos[0], camPos[2]);
  const tangentHalf = Math.acos(Math.min(0.999, rArt / Math.max(rArt + 0.01, distXZ)));
  let phiLeft = alphaCam - tangentHalf;
  let phiRight = alphaCam + tangentHalf;
  if (projU(phiLeft) > projU(phiRight)) {
    const tmp = phiLeft;
    phiLeft = phiRight;
    phiRight = tmp;
  }
  const uCenter = 0.5 * (projU(phiLeft) + projU(phiRight));

  // Bisseção para achar o ângulo mundo cuja projeção coincide com uCenter
  let lo = phiLeft;
  let hi = phiRight;
  for (let i = 0; i < 32; i++) {
    const mid = 0.5 * (lo + hi);
    if (projU(mid) < uCenter) lo = mid;
    else hi = mid;
  }
  const phiWorld = 0.5 * (lo + hi);

  let thetaFront = phiWorld - rotY;
  while (thetaFront < thetaStart) thetaFront += Math.PI * 2;
  while (thetaFront >= thetaStart + Math.PI * 2) thetaFront -= Math.PI * 2;

  const uFront = (thetaFront - thetaStart) / arcLength;
  artTexture.wrapS = THREE.RepeatWrapping;
  artTexture.offset.x = 0.5 - uFront;

  const magicInitialOpacity = isMagic ? (opts.magicState === 'hot' ? 1.0 : 0.0) : 1.0;

  const artMat = new THREE.MeshPhysicalMaterial({
    map: artTexture,
    transparent: true,
    opacity: magicInitialOpacity,
    visible: !isMagic || opts.magicState === 'hot',
    roughness: isMagic ? 0.55 : 0.14,
    metalness: 0.02,
    clearcoat: isMagic ? 0.22 : 0.92,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.05
  });
  disposables.push(artMat);

  const artMesh = new THREE.Mesh(artGeo, artMat);
  artMesh.position.y = isGlass ? baseY + 0.20 + artHeight * 0.5 : baseY + height * 0.5;
  group.add(artMesh);

  let magicAnimFrame = null;

  return {
    group,
    artMaterial: artMat,
    setMagicState(nextState) {
      if (!isMagic) return;
      if (magicAnimFrame) cancelAnimationFrame(magicAnimFrame);
      const targetOpacity = nextState === 'hot' ? 1.0 : 0.0;
      const startOpacity = artMat.opacity;
      if (nextState === 'hot') artMat.visible = true;
      const startTime = performance.now();
      const duration = 520;
      const step = (now) => {
        const t = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        artMat.opacity = startOpacity + (targetOpacity - startOpacity) * eased;
        artMat.needsUpdate = true;
        if (t < 1) {
          magicAnimFrame = requestAnimationFrame(step);
        } else {
          if (nextState !== 'hot') artMat.visible = false;
          magicAnimFrame = null;
        }
      };
      magicAnimFrame = requestAnimationFrame(step);
    },
    dispose() {
      if (magicAnimFrame) cancelAnimationFrame(magicAnimFrame);
      disposables.forEach((d) => d.dispose && d.dispose());
    }
  };
};
