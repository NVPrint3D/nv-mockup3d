/**
 * Construtor 3D da Caneca 325 ml (área de arte 251 x 95 mm).
 * Escala: 1 unidade = 100 mm.
 */
window.NV_BUILDERS = window.NV_BUILDERS || {};

window.NV_BUILDERS.caneca = function buildMug(artTexture, options) {
  const group = new THREE.Group();
  const bodyColorHex = (options && options.color) || '#ffffff';
  const interiorMode = (options && options.mugInterior) || 'match';
  const interiorColorHex = interiorMode === 'white' ? '#ffffff' : bodyColorHex;

  const outerR = 0.41;      // 82 mm de diâmetro
  const innerR = 0.368;     // parede ~4.2 mm
  const height = 0.95;      // 95 mm de altura

  // Materiais cerâmicos com brilho realista (clearcoat)
  const outerMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(bodyColorHex),
    roughness: 0.14,
    metalness: 0.02,
    clearcoat: 0.92,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.1
  });

  const innerMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(interiorColorHex),
    roughness: 0.14,
    metalness: 0.02,
    clearcoat: 0.92,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.05
  });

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
  outerMesh.castShadow = true;
  outerMesh.receiveShadow = true;
  group.add(outerMesh);

  // Perfil interno (cavidade da caneca)
  const innerPoints = [
    new THREE.Vector2((outerR + innerR) * 0.5, height),
    new THREE.Vector2(innerR + 0.006, height - 0.005),
    new THREE.Vector2(innerR, height - 0.024),
    new THREE.Vector2(innerR, 0.095),
    new THREE.Vector2(innerR - 0.025, 0.068),
    new THREE.Vector2(0.0, 0.062)
  ];
  const innerGeo = new THREE.LatheGeometry(innerPoints, 72);
  const innerMesh = new THREE.Mesh(innerGeo, innerMat);
  innerMesh.castShadow = true;
  innerMesh.receiveShadow = true;
  group.add(innerMesh);

  // Alça ergonômica em C no lado +X (vão da arte fica voltado para +X)
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(outerR - 0.03, height - 0.14, 0),
    new THREE.Vector3(outerR + 0.14, height - 0.11, 0),
    new THREE.Vector3(outerR + 0.25, height * 0.56, 0),
    new THREE.Vector3(outerR + 0.24, height * 0.36, 0),
    new THREE.Vector3(outerR + 0.12, 0.17, 0),
    new THREE.Vector3(outerR - 0.03, 0.15, 0)
  ]);
  const handleGeo = new THREE.TubeGeometry(handleCurve, 44, 0.046, 18, false);
  handleGeo.scale(1.0, 1.0, 0.78); // achatamento ergonômico da alça
  const handleMesh = new THREE.Mesh(handleGeo, innerMat);
  handleMesh.castShadow = true;
  handleMesh.receiveShadow = true;
  group.add(handleMesh);

  // Cilindro de arte (251 x 95 mm): circunferência = pi * 82 = 257.6 mm
  // Arco útil = 251 / 257.6 * 2*PI = ~6.12 rad, deixando o vão na direção da alça (+X)
  const arcLength = (251 / (Math.PI * 82)) * Math.PI * 2;
  const gapAngle = Math.PI * 2 - arcLength;
  // No CylinderGeometry do Three.js, theta=0 aponta para +Z.
  // Queremos o vão centrado em +X (theta = PI/2), então thetaStart = PI/2 + gapAngle/2
  const thetaStart = Math.PI * 0.5 + gapAngle * 0.5;
  const artHeight = 0.905; // pequena margem cerâmica no topo/base para realismo

  const artGeo = new THREE.CylinderGeometry(
    outerR + 0.0018,
    outerR + 0.0018,
    artHeight,
    72,
    1,
    true,
    thetaStart,
    arcLength
  );

  // Centraliza o meio da arte (u=0.5) na face visível com a alça na direita
  artTexture.wrapS = THREE.RepeatWrapping;
  artTexture.offset.x = -0.31;

  const artMat = new THREE.MeshPhysicalMaterial({
    map: artTexture,
    transparent: true,
    roughness: 0.14,
    metalness: 0.02,
    clearcoat: 0.92,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.05
  });

  const artMesh = new THREE.Mesh(artGeo, artMat);
  artMesh.position.y = height * 0.5;
  group.add(artMesh);

  // Vista 3/4 clássica: arte centralizada de frente e alça completa visível na direita
  group.rotation.y = -0.22;

  return {
    group,
    artMaterial: artMat,
    dispose() {
      artTexture.offset.x = 0;
      outerGeo.dispose();
      innerGeo.dispose();
      handleGeo.dispose();
      artGeo.dispose();
      outerMat.dispose();
      innerMat.dispose();
      artMat.dispose();
    }
  };
};
