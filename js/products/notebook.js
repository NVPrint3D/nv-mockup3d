/**
 * Construtor 3D compartilhado para Agenda / Caderno A5 e Caderneta.
 * Suporta acabamento Espiral (Wire-O) ou Costura (Brochura), com papel fosco realista.
 */
window.NV_BUILDERS = window.NV_BUILDERS || {};

(function () {
  // Textura procedural sutil para simular folhas empilhadas no miolo
  function createPagesTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f8f5ee';
    ctx.fillRect(0, 0, 64, 256);

    for (let y = 0; y < 256; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? 'rgba(148, 163, 184, 0.25)' : 'rgba(203, 213, 225, 0.14)';
      ctx.fillRect(0, y, 64, 1);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 2);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function buildNotebookProduct(productSpec, artTexture, options) {
    const group = new THREE.Group();
    const s = productSpec.specs;
    const coverColorHex = (options && options.color) || productSpec.defaultColor;
    const binding = (options && options.binding) || 'spiral';
    const backArtTexture = (options && options.backArtTexture) || null;

    const coverW = s.coverW;
    const coverH = s.coverH;
    const coverT = s.coverThick;
    const pageT = s.pageThick;
    const totalT = pageT + coverT * 2;
    const centerY = coverH * 0.5 + 0.02;

    const disposables = [];

    // Material de papel fosco para capa e contracapa (envMapIntensity baixo evita lavar cores escuras)
    const backCoverMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(coverColorHex),
      roughness: 0.85,
      metalness: 0.0,
      envMapIntensity: 0.22
    });
    disposables.push(backCoverMat);

    // Contracapa (face -Z recebe a arte de trás quando disponível)
    const backGeo = new THREE.BoxGeometry(coverW, coverH, coverT);
    let backMeshMaterial = backCoverMat;
    let backArtMat = null;
    if (backArtTexture) {
      backArtTexture.wrapS = THREE.ClampToEdgeWrapping;
      backArtTexture.wrapT = THREE.ClampToEdgeWrapping;
      backArtTexture.offset.set(0, 0);
      backArtTexture.repeat.set(1, 1);
      backArtMat = new THREE.MeshStandardMaterial({
        map: backArtTexture,
        roughness: 0.84,
        metalness: 0.0,
        envMapIntensity: 0.22
      });
      disposables.push(backArtMat);
      backMeshMaterial = [
        backCoverMat,
        backCoverMat,
        backCoverMat,
        backCoverMat,
        backCoverMat,
        backArtMat
      ];
    }
    const backMesh = new THREE.Mesh(backGeo, backMeshMaterial);
    backMesh.position.set(0, centerY, -totalT * 0.5 + coverT * 0.5);
    backMesh.castShadow = true;
    backMesh.receiveShadow = true;
    group.add(backMesh);
    disposables.push(backGeo);

    // Miolo de páginas
    const pagesTex = createPagesTexture();
    const pagesMat = new THREE.MeshStandardMaterial({
      map: pagesTex,
      roughness: 0.88,
      metalness: 0.0
    });
    const pagesGeo = new THREE.BoxGeometry(coverW - 0.05, coverH - 0.05, pageT);
    const pagesMesh = new THREE.Mesh(pagesGeo, pagesMat);
    pagesMesh.position.set(0.012, centerY, 0);
    pagesMesh.castShadow = true;
    pagesMesh.receiveShadow = true;
    group.add(pagesMesh);
    disposables.push(pagesTex, pagesMat, pagesGeo);

    // Capa frontal (faces laterais/traseira na cor da capa, face frontal +Z com a arte em papel fosco)
    artTexture.wrapS = THREE.ClampToEdgeWrapping;
    artTexture.wrapT = THREE.ClampToEdgeWrapping;
    artTexture.offset.set(0, 0);
    artTexture.repeat.set(1, 1);

    const frontArtMat = new THREE.MeshStandardMaterial({
      map: artTexture,
      roughness: 0.84,
      metalness: 0.0,
      envMapIntensity: 0.22
    });
    const frontGeo = new THREE.BoxGeometry(coverW, coverH, coverT);
    // Ordem das faces no BoxGeometry: +X, -X, +Y, -Y, +Z (frente), -Z
    const frontMaterials = [
      backCoverMat,
      backCoverMat,
      backCoverMat,
      backCoverMat,
      frontArtMat,
      backCoverMat
    ];
    const frontMesh = new THREE.Mesh(frontGeo, frontMaterials);
    frontMesh.position.set(0, centerY, totalT * 0.5 - coverT * 0.5);
    frontMesh.castShadow = true;
    frontMesh.receiveShadow = true;
    group.add(frontMesh);
    disposables.push(frontArtMat, frontGeo);

    if (binding === 'spiral') {
      // Espiral metálico Wire-O na borda esquerda (-X)
      const metalMat = new THREE.MeshStandardMaterial({
        color: 0xdbe2ea,
        metalness: 0.88,
        roughness: 0.22,
        envMapIntensity: 1.25
      });
      const holeMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.9
      });
      disposables.push(metalMat, holeMat);

      const ringGeo = new THREE.TorusGeometry(s.spiralRadius, 0.015, 12, 28);
      const holeGeo = new THREE.CylinderGeometry(0.02, 0.02, totalT + 0.004, 12);
      holeGeo.rotateX(Math.PI * 0.5);
      disposables.push(ringGeo, holeGeo);

      const marginY = 0.14;
      const usableH = coverH - marginY * 2;
      const count = s.spiralCount;

      for (let i = 0; i < count; i++) {
        const y = centerY - usableH * 0.5 + (usableH * i) / (count - 1);

        // Anel metálico duplo (efeito Wire-O) visível abraçando a borda esquerda
        const ring1 = new THREE.Mesh(ringGeo, metalMat);
        ring1.position.set(-coverW * 0.5 + 0.015, y - 0.012, 0);
        ring1.rotation.y = Math.PI * 0.5;
        ring1.castShadow = true;
        group.add(ring1);

        const ring2 = new THREE.Mesh(ringGeo, metalMat);
        ring2.position.set(-coverW * 0.5 + 0.015, y + 0.012, 0);
        ring2.rotation.y = Math.PI * 0.5;
        ring2.castShadow = true;
        group.add(ring2);

        // Furo na capa
        const hole = new THREE.Mesh(holeGeo, holeMat);
        hole.position.set(-coverW * 0.5 + 0.048, y, 0);
        group.add(hole);
      }
    } else {
      // Costura / Brochura: lombada arredondada unindo capa e contracapa
      const spineRadius = totalT * 0.5;
      const spineGeo = new THREE.CylinderGeometry(
        spineRadius,
        spineRadius,
        coverH,
        24,
        1,
        false,
        Math.PI * 0.5,
        Math.PI
      );
      const spineMesh = new THREE.Mesh(spineGeo, backCoverMat);
      spineMesh.position.set(-coverW * 0.5, centerY, 0);
      spineMesh.castShadow = true;
      spineMesh.receiveShadow = true;
      group.add(spineMesh);
      disposables.push(spineGeo);
    }

    // Inclinação sutil inicial para valorizar a capa e a espessura
    group.rotation.y = -0.26;

    return {
      group,
      artMaterial: frontArtMat,
      backArtMaterial: backArtMat,
      dispose() {
        disposables.forEach((d) => d.dispose && d.dispose());
      }
    };
  }

  window.NV_BUILDERS.agenda = function (artTexture, options) {
    return buildNotebookProduct(window.NV_PRODUCTS.catalog.agenda, artTexture, options);
  };

  window.NV_BUILDERS.caderneta = function (artTexture, options) {
    return buildNotebookProduct(window.NV_PRODUCTS.catalog.caderneta, artTexture, options);
  };
})();
