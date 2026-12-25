/**
 * Construtor 3D da Garrafa / Squeeze 500 ml (área de arte 200 x 100 mm).
 */
window.NV_BUILDERS = window.NV_BUILDERS || {};

window.NV_BUILDERS.garrafa = function buildBottle(artTexture, options) {
  const group = new THREE.Group();
  const bodyColorHex = (options && options.color) || '#f8fafc';
  const disposables = [];

  const radius = 0.35;       // ~70 mm de diâmetro
  const bodyHeight = 1.62;   // corpo cilíndrico + ombro

  // Plástico fosco com leve brilho
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(bodyColorHex),
    roughness: 0.42,
    metalness: 0.02,
    clearcoat: 0.28,
    clearcoatRoughness: 0.30,
    envMapIntensity: 0.55
  });
  disposables.push(bodyMat);

  // Perfil da garrafa (LatheGeometry)
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(radius - 0.03, 0.0),
    new THREE.Vector2(radius - 0.008, 0.02),
    new THREE.Vector2(radius, 0.06),
    new THREE.Vector2(radius, 1.32),
    new THREE.Vector2(radius * 0.92, 1.44),
    new THREE.Vector2(radius * 0.65, 1.56),
    new THREE.Vector2(0.20, 1.62),
    new THREE.Vector2(0.20, 1.72),
    new THREE.Vector2(0.0, 1.72)
  ];
  const bodyGeo = new THREE.LatheGeometry(pts, 64);
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  group.add(bodyMesh);
  disposables.push(bodyGeo);

  // Tampa rosqueável + bico esportivo
  const capMat = new THREE.MeshStandardMaterial({
    color: 0x181c24,
    roughness: 0.45,
    metalness: 0.05,
    envMapIntensity: 0.4
  });
  disposables.push(capMat);

  const capGeo = new THREE.CylinderGeometry(0.225, 0.23, 0.22, 48);
  const capMesh = new THREE.Mesh(capGeo, capMat);
  capMesh.position.y = 1.79;
  capMesh.castShadow = true;
  group.add(capMesh);

  // Anel de pegada da tampa
  const ringGeo = new THREE.TorusGeometry(0.228, 0.015, 10, 40);
  ringGeo.rotateX(Math.PI * 0.5);
  const ringMesh = new THREE.Mesh(ringGeo, capMat);
  ringMesh.position.y = 1.71;
  group.add(ringMesh);

  // Base do bico + bico push-pull
  const nozzleBaseGeo = new THREE.CylinderGeometry(0.095, 0.115, 0.07, 32);
  const nozzleBase = new THREE.Mesh(nozzleBaseGeo, capMat);
  nozzleBase.position.y = 1.93;
  nozzleBase.castShadow = true;
  group.add(nozzleBase);

  const nozzleMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.35,
    metalness: 0.05
  });
  const nozzleGeo = new THREE.CylinderGeometry(0.055, 0.068, 0.14, 32);
  const nozzle = new THREE.Mesh(nozzleGeo, nozzleMat);
  nozzle.position.y = 2.02;
  nozzle.castShadow = true;
  group.add(nozzle);
  disposables.push(capGeo, ringGeo, nozzleBaseGeo, nozzleMat, nozzleGeo);

  // Área de arte 200 x 100 mm enrolada no corpo, centrada de frente (+Z)
  const arcLength = (200 / (Math.PI * 70)) * Math.PI * 2;
  const thetaStart = -arcLength * 0.5;
  const artGeo = new THREE.CylinderGeometry(
    radius + 0.002,
    radius + 0.002,
    1.0,
    64,
    1,
    true,
    thetaStart,
    arcLength
  );

  artTexture.wrapS = THREE.ClampToEdgeWrapping;
  artTexture.offset.x = 0;

  const artMat = new THREE.MeshPhysicalMaterial({
    map: artTexture,
    transparent: true,
    roughness: 0.40,
    metalness: 0.02,
    clearcoat: 0.25,
    clearcoatRoughness: 0.30,
    envMapIntensity: 0.50
  });

  const artMesh = new THREE.Mesh(artGeo, artMat);
  artMesh.position.y = 0.72;
  group.add(artMesh);
  disposables.push(artGeo, artMat);

  group.rotation.y = 0.02;

  return {
    group,
    artMaterial: artMat,
    dispose() {
      disposables.forEach((d) => d.dispose && d.dispose());
    }
  };
};
