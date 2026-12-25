/**
 * Construtor 3D da Camiseta básica (área de arte no peito: 250 x 300 mm).
 * Malha orgânica com dobras suaves, mangas curtas e gola redonda.
 */
window.NV_BUILDERS = window.NV_BUILDERS || {};

window.NV_BUILDERS.camiseta = function buildTshirt(artTexture, options) {
  const group = new THREE.Group();
  const shirtColorHex = (options && options.color) || '#f8fafc';
  const disposables = [];

  // Textura sutil de trama de algodão para o tecido fosco
  const weaveCanvas = document.createElement('canvas');
  weaveCanvas.width = 64;
  weaveCanvas.height = 64;
  const wctx = weaveCanvas.getContext('2d');
  wctx.fillStyle = '#808080';
  wctx.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 2) {
    for (let x = 0; x < 64; x += 2) {
      wctx.fillStyle = (x + y) % 4 === 0 ? '#909090' : '#707070';
      wctx.fillRect(x, y, 1, 1);
    }
  }
  const weaveTex = new THREE.CanvasTexture(weaveCanvas);
  weaveTex.wrapS = THREE.RepeatWrapping;
  weaveTex.wrapT = THREE.RepeatWrapping;
  weaveTex.repeat.set(24, 24);
  disposables.push(weaveTex);

  const fabricMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(shirtColorHex),
    roughness: 0.90,
    metalness: 0.0,
    bumpMap: weaveTex,
    bumpScale: 0.004,
    envMapIntensity: 0.20
  });
  disposables.push(fabricMat);

  // Tronco esculpido com seção elíptica, ombros caídos e dobras verticais sutis
  const torsoH = 2.05;
  const torsoGeo = new THREE.CylinderGeometry(0.68, 0.72, torsoH, 48, 28, false);
  const pos = torsoGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const ny = (y + torsoH * 0.5) / torsoH; // 0 na barra, 1 no ombro
    // Achatamento frontal/traseiro do tronco
    z *= 0.36;

    // Silhueta anatômica (cintura leve e ombros mais largos)
    const waistFactor = 1.0 - 0.05 * Math.sin(ny * Math.PI);
    const shoulderTaper = ny > 0.86 ? 1.0 - (ny - 0.86) * 2.2 : 1.0;
    x *= waistFactor * Math.max(0.32, shoulderTaper);

    // Caimento suave nos ombros e cavidade da gola
    if (ny > 0.88) {
      const neckDist = Math.abs(x) / 0.68;
      if (neckDist < 0.38 && z > 0) {
        y -= (1.0 - neckDist / 0.38) * 0.14;
      } else {
        y -= Math.max(0, neckDist - 0.35) * 0.14;
      }
    }

    // Dobras verticais sutis do tecido
    const angle = Math.atan2(z, x);
    const fold = Math.sin(angle * 7 + ny * 3.0) * 0.012 * (1.0 - ny * 0.5);
    z += fold * Math.sign(z || 1);

    pos.setXYZ(i, x, y, z);
  }
  torsoGeo.computeVertexNormals();

  const torsoMesh = new THREE.Mesh(torsoGeo, fabricMat);
  torsoMesh.position.y = 1.15;
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  group.add(torsoMesh);
  disposables.push(torsoGeo);

  // Gola redonda (ribana) bem visível com profundidade interna do decote
  const collarGeo = new THREE.TorusGeometry(0.22, 0.036, 16, 40);
  collarGeo.rotateX(Math.PI * 0.5 - 0.30);
  collarGeo.scale(1.06, 0.78, 1.0);
  const collarMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(shirtColorHex).multiplyScalar(0.92),
    roughness: 0.92,
    metalness: 0.0,
    envMapIntensity: 0.18
  });
  const collarMesh = new THREE.Mesh(collarGeo, collarMat);
  collarMesh.position.set(0, 2.06, 0.04);
  collarMesh.castShadow = true;
  group.add(collarMesh);

  // Sombra interna da abertura do pescoço
  const neckHoleGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.05, 32);
  neckHoleGeo.scale(1.02, 1.0, 0.65);
  const neckHoleMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(shirtColorHex).multiplyScalar(0.68),
    roughness: 0.95
  });
  const neckHole = new THREE.Mesh(neckHoleGeo, neckHoleMat);
  neckHole.position.set(0, 2.06, 0.01);
  neckHole.rotation.x = 0.25;
  group.add(neckHole);
  disposables.push(collarGeo, collarMat, neckHoleGeo, neckHoleMat);

  // Mangas curtas achatadas e caídas naturalmente para baixo (malha básica)
  const buildSleeve = (side) => {
    const sGeo = new THREE.CylinderGeometry(0.20, 0.16, 0.44, 28, 10);
    sGeo.scale(1.0, 1.0, 0.42);
    const sMesh = new THREE.Mesh(sGeo, fabricMat);
    sMesh.position.set(side * 0.62, 1.82, 0.0);
    sMesh.rotation.z = side * 1.02;
    sMesh.castShadow = true;
    sMesh.receiveShadow = true;
    group.add(sMesh);
    disposables.push(sGeo);
  };
  buildSleeve(-1);
  buildSleeve(1);

  // Área de arte no peito: 250 x 300 mm (proporção 5:6), levemente curvada sobre o peito
  const artW = 0.85;
  const artH = 1.02;
  const artGeo = new THREE.PlaneGeometry(artW, artH, 20, 20);
  const apos = artGeo.attributes.position;
  for (let i = 0; i < apos.count; i++) {
    const ax = apos.getX(i);
    const ay = apos.getY(i);
    // Acompanha suavemente a curvatura do peito
    const curveZ = 0.258 - (ax * ax) * 0.16 - (ay * ay) * 0.015;
    apos.setZ(i, curveZ);
  }
  artGeo.computeVertexNormals();

  artTexture.wrapS = THREE.ClampToEdgeWrapping;
  artTexture.offset.x = 0;

  const artMat = new THREE.MeshStandardMaterial({
    map: artTexture,
    transparent: true,
    roughness: 0.88,
    metalness: 0.0,
    bumpMap: weaveTex,
    bumpScale: 0.002,
    envMapIntensity: 0.20,
    polygonOffset: true,
    polygonOffsetFactor: -1
  });

  const artMesh = new THREE.Mesh(artGeo, artMat);
  artMesh.position.set(0, 1.28, 0.0);
  group.add(artMesh);
  disposables.push(artGeo, artMat);

  group.rotation.y = 0.0;

  return {
    group,
    artMaterial: artMat,
    dispose() {
      disposables.forEach((d) => d.dispose && d.dispose());
    }
  };
};
