/**
 * Construtor 3D do Chaveiro retangular de acrílico (área de arte 60 x 40 mm).
 */
window.NV_BUILDERS = window.NV_BUILDERS || {};

window.NV_BUILDERS.chaveiro = function buildKeychain(artTexture, options) {
  const group = new THREE.Group();
  const baseColorHex = (options && options.color) || '#f8fafc';
  const isTransparent = baseColorHex === 'transparent';
  const disposables = [];

  const w = 1.50; // 60 mm
  const h = 1.00; // 40 mm
  const r = 0.12; // cantos arredondados
  const depth = 0.10;

  // Shape retangular com cantos arredondados
  const shape = new THREE.Shape();
  const x0 = -w * 0.5;
  const y0 = -h * 0.5;
  shape.moveTo(x0 + r, y0);
  shape.lineTo(x0 + w - r, y0);
  shape.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
  shape.lineTo(x0 + w, y0 + h - r);
  shape.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h);
  shape.lineTo(x0 + r, y0 + h);
  shape.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r);
  shape.lineTo(x0, y0 + r);
  shape.quadraticCurveTo(x0, y0, x0 + r, y0);

  const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.016,
    bevelSegments: 3
  });
  extrudeGeo.center();

  const bodyMat = isTransparent
    ? new THREE.MeshPhysicalMaterial({
        color: 0xe2e8f0,
        roughness: 0.10,
        metalness: 0.02,
        transparent: true,
        opacity: 0.45,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        envMapIntensity: 1.15
      })
    : new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(baseColorHex),
        roughness: 0.18,
        metalness: 0.02,
        clearcoat: 0.85,
        clearcoatRoughness: 0.08,
        envMapIntensity: 0.85
      });

  const bodyMesh = new THREE.Mesh(extrudeGeo, bodyMat);
  bodyMesh.position.y = 0.68;
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  group.add(bodyMesh);

  // Contorno/borda sutil de acrílico para destacar base branca/clara do fundo
  const edgesGeo = new THREE.EdgesGeometry(extrudeGeo, 24);
  const edgesMat = new THREE.LineBasicMaterial({
    color: 0x94a3b8,
    transparent: true,
    opacity: 0.55
  });
  const edgesLine = new THREE.LineSegments(edgesGeo, edgesMat);
  edgesLine.position.y = 0.68;
  group.add(edgesLine);
  disposables.push(extrudeGeo, bodyMat, edgesGeo, edgesMat);

  // Arte frontal (60 x 40 mm)
  const artGeo = new THREE.PlaneGeometry(w - 0.06, h - 0.06);
  artTexture.wrapS = THREE.ClampToEdgeWrapping;
  artTexture.offset.x = 0;

  const artMat = new THREE.MeshPhysicalMaterial({
    map: artTexture,
    transparent: true,
    roughness: 0.22,
    metalness: 0.02,
    clearcoat: 0.75,
    clearcoatRoughness: 0.10,
    envMapIntensity: 0.75
  });

  const artMesh = new THREE.Mesh(artGeo, artMat);
  artMesh.position.set(0, 0.68, depth * 0.5 + 0.022);
  group.add(artMesh);
  disposables.push(artGeo, artMat);

  // Metal cromado para argola, elo e corrente curta
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xdbe2ea,
    metalness: 0.90,
    roughness: 0.18,
    envMapIntensity: 1.25
  });
  disposables.push(metalMat);

  // Ilhós/pino no topo da placa
  const grommetGeo = new THREE.CylinderGeometry(0.055, 0.055, depth + 0.045, 20);
  grommetGeo.rotateX(Math.PI * 0.5);
  const grommet = new THREE.Mesh(grommetGeo, metalMat);
  grommet.position.set(0, 1.11, 0);
  group.add(grommet);
  disposables.push(grommetGeo);

  // Elo inferior + 2 elos de corrente curta
  const linkGeo = new THREE.TorusGeometry(0.065, 0.015, 10, 22);
  linkGeo.scale(0.75, 1.15, 1.0);
  disposables.push(linkGeo);

  const link1 = new THREE.Mesh(linkGeo, metalMat);
  link1.position.set(0, 1.22, 0);
  link1.castShadow = true;
  group.add(link1);

  const link2 = new THREE.Mesh(linkGeo, metalMat);
  link2.position.set(0, 1.32, 0);
  link2.rotation.y = Math.PI * 0.5;
  link2.castShadow = true;
  group.add(link2);

  // Argola principal no topo
  const ringGeo = new THREE.TorusGeometry(0.22, 0.022, 12, 36);
  const ring = new THREE.Mesh(ringGeo, metalMat);
  ring.position.set(0, 1.56, 0);
  ring.castShadow = true;
  group.add(ring);
  disposables.push(ringGeo);

  group.rotation.y = -0.18;

  return {
    group,
    artMaterial: artMat,
    dispose() {
      disposables.forEach((d) => d.dispose && d.dispose());
    }
  };
};
