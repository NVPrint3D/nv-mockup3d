/**
 * Controlador principal da interface NV Mockup 3D (com editor por camadas).
 */
(function () {
  const products = window.NV_PRODUCTS;
  const builders = window.NV_BUILDERS;

  const state = {
    productId: products.activeOrder[0],
    color: products.catalog[products.activeOrder[0]].defaultColor,
    binding: 'spiral',
    mugInterior: 'match',
    bgMode: 'studio'
  };

  const canvas3d = document.getElementById('canvas3d');
  const stageWrapper = document.getElementById('stageWrapper');
  const productPills = document.getElementById('productPills');
  const specText = document.getElementById('specText');
  const colorSwatches = document.getElementById('colorSwatches');
  const bindingGroup = document.getElementById('bindingGroup');
  const mugStyleGroup = document.getElementById('mugStyleGroup');
  const productInfoBox = document.getElementById('productInfoBox');

  const artInput = document.getElementById('artInput');
  const btnAddText = document.getElementById('btnAddText');
  const btnSampleArt = document.getElementById('btnSampleArt');
  const artStatus = document.getElementById('artStatus');
  const artFileName = document.getElementById('artFileName');
  const artDpiBadge = document.getElementById('artDpiBadge');
  const artWarning = document.getElementById('artWarning');
  const artWarningText = document.getElementById('artWarningText');

  const layersBar = document.getElementById('layersBar');
  const layersList = document.getElementById('layersList');
  const layerEditor = document.getElementById('layerEditor');
  const fitModesGroup = document.getElementById('fitModesGroup');
  const textEditorBox = document.getElementById('textEditorBox');

  const btnLayerUp = document.getElementById('btnLayerUp');
  const btnLayerDown = document.getElementById('btnLayerDown');
  const btnLayerFlip = document.getElementById('btnLayerFlip');
  const btnLayerDup = document.getElementById('btnLayerDup');
  const btnLayerDel = document.getElementById('btnLayerDel');

  const layerTextInput = document.getElementById('layerTextInput');
  const layerFontSelect = document.getElementById('layerFontSelect');
  const layerTextColor = document.getElementById('layerTextColor');
  const btnTextBold = document.getElementById('btnTextBold');
  const layerStrokeColor = document.getElementById('layerStrokeColor');
  const layerStrokeWidth = document.getElementById('layerStrokeWidth');
  const layerStrokeWidthVal = document.getElementById('layerStrokeWidthVal');

  const artScale = document.getElementById('artScale');
  const artOffsetX = document.getElementById('artOffsetX');
  const artOffsetY = document.getElementById('artOffsetY');
  const layerRotate = document.getElementById('layerRotate');
  const layerOpacity = document.getElementById('layerOpacity');
  const artScaleVal = document.getElementById('artScaleVal');
  const artOffsetXVal = document.getElementById('artOffsetXVal');
  const artOffsetYVal = document.getElementById('artOffsetYVal');
  const layerRotateVal = document.getElementById('layerRotateVal');
  const layerOpacityVal = document.getElementById('layerOpacityVal');

  const artBgPickers = document.getElementById('artBgPickers');
  const artBgColor1 = document.getElementById('artBgColor1');
  const artBgColor2 = document.getElementById('artBgColor2');
  const artBgColor2Wrap = document.getElementById('artBgColor2Wrap');
  const btnArtBgDir = document.getElementById('btnArtBgDir');

  const btnCenterArt = document.getElementById('btnCenterArt');
  const btnClearArt = document.getElementById('btnClearArt');

  const btnExportPng = document.getElementById('btnExportPng');
  const btnExportVideo = document.getElementById('btnExportVideo');
  const btnResetCamera = document.getElementById('btnResetCamera');
  const exportNote = document.getElementById('exportNote');
  const recordingOverlay = document.getElementById('recordingOverlay');
  const recBarFill = document.getElementById('recBarFill');
  const orbitHint = document.getElementById('orbitHint');
  const btnModeOrbit = document.getElementById('btnModeOrbit');
  const btnModeMove = document.getElementById('btnModeMove');

  const scene = new window.NVScene(canvas3d);
  const artCanvas = new window.NVArtCanvas();

  const artBoardTitle = document.getElementById('artBoardTitle');
  const artBoardWrap = document.getElementById('artBoardWrap');
  const artPreview2d = document.getElementById('artPreview2d');
  const btnToggleGrid = document.getElementById('btnToggleGrid');

  const artEditor2D = new window.NVArtEditor2D(artPreview2d, artBoardWrap, artCanvas, () => {
    renderLayersUi();
    updateDpiUi();
  });

  artCanvas.onRender = () => artEditor2D.draw();

  btnToggleGrid.addEventListener('click', () => {
    const next = !artEditor2D.showGrid;
    artEditor2D.setShowGrid(next);
    btnToggleGrid.classList.toggle('active', next);
  });

  function getSpec() {
    return products.catalog[state.productId];
  }

  function renderProductPills() {
    productPills.innerHTML = '';
    products.activeOrder.forEach((id) => {
      const spec = products.catalog[id];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `pill-btn${id === state.productId ? ' active' : ''}`;
      btn.textContent = spec.shortName;
      btn.dataset.product = id;
      btn.addEventListener('click', () => selectProduct(id));
      productPills.appendChild(btn);
    });

    const activePill = productPills.querySelector('.pill-btn.active');
    if (activePill && activePill.scrollIntoView) {
      activePill.scrollIntoView({ behavior: 'auto', block: 'nearest', inline: 'center' });
    }
  }

  function renderProductOptions() {
    const spec = getSpec();
    specText.textContent = `Área de arte: ${spec.artWidthMm} × ${spec.artHeightMm} mm`;
    productInfoBox.textContent = spec.infoText;

    colorSwatches.innerHTML = '';
    spec.colors.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `swatch-btn${c.hex === state.color ? ' active' : ''}`;
      if (c.hex === 'transparent') {
        btn.classList.add('bg-prev-transparent');
      } else {
        btn.style.backgroundColor = c.hex;
      }
      btn.title = c.name;
      btn.setAttribute('aria-label', c.name);
      btn.addEventListener('click', () => {
        state.color = c.hex;
        artCanvas.setBaseColor(c.hex);
        rebuildModel(false);
        renderProductOptions();
      });
      colorSwatches.appendChild(btn);
    });

    bindingGroup.classList.toggle('hidden', !spec.hasBinding);
    mugStyleGroup.classList.toggle('hidden', !spec.hasMugInterior);
  }

  function rebuildModel(resetCam) {
    const spec = getSpec();
    const builder = builders[state.productId];
    if (!builder) return;

    const instance = builder(artCanvas.texture, {
      color: state.color,
      binding: state.binding,
      mugInterior: state.mugInterior
    });

    scene.setProduct(instance, spec.cameraPos, spec.cameraTarget, resetCam);
  }

  function updateDpiUi() {
    const report = artCanvas.getDpiReport();
    if (!report) {
      artStatus.classList.add('hidden');
      artWarning.classList.add('hidden');
      return;
    }

    artStatus.classList.remove('hidden');
    const imgCount = artCanvas.layers.filter((l) => l.type === 'image').length;
    artFileName.textContent = imgCount > 1 ? `${imgCount} imagens na arte` : (artCanvas.layers.find((l) => l.type === 'image')?.name || 'arte.png');
    artDpiBadge.textContent = `${report.dpi} DPI`;
    artDpiBadge.className = `dpi-badge ${report.status}`;

    const warnings = [];
    if (report.message) warnings.push(report.message);
    if (report.aspectWarning) warnings.push(report.aspectWarning);

    if (warnings.length === 0) {
      artWarning.classList.add('hidden');
    } else {
      artWarning.classList.remove('hidden');
      artWarning.classList.toggle('critical', report.status === 'low');
      artWarningText.textContent = warnings.join(' ');
    }
  }

  function renderLayersUi() {
    const layers = artCanvas.layers;
    if (layers.length === 0) {
      layersBar.classList.add('hidden');
      layerEditor.classList.add('hidden');
      return;
    }

    layersBar.classList.remove('hidden');
    layersList.innerHTML = '';

    // Exibe do topo para baixo ou em ordem intuitiva
    layers.forEach((l) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `layer-chip${l.id === artCanvas.activeLayerId ? ' active' : ''}`;

      if (l.type === 'image' && l.image) {
        const img = document.createElement('img');
        img.className = 'layer-thumb';
        img.src = l.image.src;
        img.alt = '';
        chip.appendChild(img);
      } else {
        const badge = document.createElement('span');
        badge.className = 'layer-thumb';
        badge.textContent = 'T';
        chip.appendChild(badge);
      }

      const label = document.createElement('span');
      label.textContent = l.name.length > 14 ? `${l.name.slice(0, 12)}…` : l.name;
      chip.appendChild(label);

      chip.addEventListener('click', () => {
        artCanvas.setActiveLayer(l.id);
        artEditor2D.draw();
        renderLayersUi();
        updateDpiUi();
      });

      layersList.appendChild(chip);
    });

    const active = artCanvas.getActiveLayer();
    if (!active) {
      layerEditor.classList.add('hidden');
      return;
    }

    layerEditor.classList.remove('hidden');
    fitModesGroup.classList.toggle('hidden', active.type !== 'image');
    textEditorBox.classList.toggle('hidden', active.type !== 'text');

    if (active.type === 'image') {
      document.querySelectorAll('#fitModesGrid .fit-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.fit === (active.fitMode || 'contain'));
      });
    } else if (active.type === 'text') {
      layerTextInput.value = active.text;
      layerFontSelect.value = active.fontFamily;
      layerTextColor.value = active.color;
      btnTextBold.classList.toggle('active', Boolean(active.bold));
      layerStrokeColor.value = active.strokeColor || '#ffffff';
      layerStrokeWidth.value = active.strokeWidth || 0;
      layerStrokeWidthVal.textContent = String(active.strokeWidth || 0);
    }

    btnLayerFlip.classList.toggle('active', Boolean(active.flipH));
    artScale.value = Math.round((active.scale || 1) * 100);
    artOffsetX.value = Math.round((active.offsetX || 0) * 100);
    artOffsetY.value = Math.round((active.offsetY || 0) * 100);
    layerRotate.value = Math.round(active.rotation || 0);
    layerOpacity.value = Math.round((active.opacity !== undefined ? active.opacity : 1) * 100);

    artScaleVal.textContent = `${artScale.value}%`;
    artOffsetXVal.textContent = `${artOffsetX.value}%`;
    artOffsetYVal.textContent = `${artOffsetY.value}%`;
    layerRotateVal.textContent = `${layerRotate.value}°`;
    layerOpacityVal.textContent = `${layerOpacity.value}%`;
  }

  function selectProduct(id) {
    const spec = products.catalog[id];
    if (!spec) return;
    state.productId = id;
    state.color = spec.defaultColor;

    renderProductPills();
    renderProductOptions();
    artCanvas.setProductSpec(spec, state.color);
    artBoardTitle.textContent = `Área plana: ${spec.artWidthMm} × ${spec.artHeightMm} mm`;
    artEditor2D.updateAspect();
    rebuildModel(true);
    renderLayersUi();
    updateDpiUi();
  }

  // Abas
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      document.querySelectorAll('.tab-pane').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
    });
  });

  // Adicionar imagem como nova camada
  artInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        artCanvas.addImageLayer(img, file.name, false);
        renderLayersUi();
        updateDpiUi();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    artInput.value = '';
  });

  // Adicionar camada de texto
  btnAddText.addEventListener('click', () => {
    artCanvas.addTextLayer({ text: 'Seu Texto', color: '#0f172a' });
    renderLayersUi();
  });

  // Arte de exemplo
  btnSampleArt.addEventListener('click', () => {
    window.NVArtCanvas.generateSampleImage(getSpec(), (img, name) => {
      artCanvas.setImage(img, name);
      renderLayersUi();
      updateDpiUi();
    });
  });

  // Ações de camada
  btnLayerUp.addEventListener('click', () => { artCanvas.moveActiveLayer(1); renderLayersUi(); });
  btnLayerDown.addEventListener('click', () => { artCanvas.moveActiveLayer(-1); renderLayersUi(); });
  btnLayerFlip.addEventListener('click', () => {
    const a = artCanvas.getActiveLayer();
    if (!a) return;
    artCanvas.updateActiveLayer({ flipH: !a.flipH });
    renderLayersUi();
  });
  btnLayerDup.addEventListener('click', () => { artCanvas.duplicateActiveLayer(); renderLayersUi(); updateDpiUi(); });
  btnLayerDel.addEventListener('click', () => { artCanvas.deleteActiveLayer(); renderLayersUi(); updateDpiUi(); });

  // Modos de encaixe da imagem
  document.querySelectorAll('#fitModesGrid .fit-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      artCanvas.updateActiveLayer({ fitMode: btn.dataset.fit });
      renderLayersUi();
      updateDpiUi();
    });
  });

  // Controles de texto
  layerTextInput.addEventListener('input', () => {
    artCanvas.updateActiveLayer({ text: layerTextInput.value });
    renderLayersUi();
  });
  layerFontSelect.addEventListener('change', () => {
    artCanvas.updateActiveLayer({ fontFamily: layerFontSelect.value });
  });
  layerTextColor.addEventListener('input', () => {
    artCanvas.updateActiveLayer({ color: layerTextColor.value });
  });
  btnTextBold.addEventListener('click', () => {
    const a = artCanvas.getActiveLayer();
    if (!a) return;
    artCanvas.updateActiveLayer({ bold: !a.bold });
    renderLayersUi();
  });
  layerStrokeColor.addEventListener('input', () => {
    artCanvas.updateActiveLayer({ strokeColor: layerStrokeColor.value });
  });
  layerStrokeWidth.addEventListener('input', () => {
    layerStrokeWidthVal.textContent = layerStrokeWidth.value;
    artCanvas.updateActiveLayer({ strokeWidth: Number(layerStrokeWidth.value) });
  });

  // Sliders da camada ativa
  artScale.addEventListener('input', () => {
    artScaleVal.textContent = `${artScale.value}%`;
    artCanvas.updateActiveLayer({ scale: Number(artScale.value) / 100 });
    updateDpiUi();
  });
  artOffsetX.addEventListener('input', () => {
    artOffsetXVal.textContent = `${artOffsetX.value}%`;
    artCanvas.updateActiveLayer({ offsetX: Number(artOffsetX.value) / 100 });
  });
  artOffsetY.addEventListener('input', () => {
    artOffsetYVal.textContent = `${artOffsetY.value}%`;
    artCanvas.updateActiveLayer({ offsetY: Number(artOffsetY.value) / 100 });
  });
  layerRotate.addEventListener('input', () => {
    layerRotateVal.textContent = `${layerRotate.value}°`;
    artCanvas.updateActiveLayer({ rotation: Number(layerRotate.value) });
  });
  layerOpacity.addEventListener('input', () => {
    layerOpacityVal.textContent = `${layerOpacity.value}%`;
    artCanvas.updateActiveLayer({ opacity: Number(layerOpacity.value) / 100 });
  });

  btnCenterArt.addEventListener('click', () => {
    artCanvas.centerActiveLayer();
    renderLayersUi();
    updateDpiUi();
  });

  btnClearArt.addEventListener('click', () => {
    artCanvas.clearAll();
    renderLayersUi();
    updateDpiUi();
  });

  // Fundo da área de arte
  function syncArtBgUi() {
    document.querySelectorAll('#artBgModeControl .seg-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.artbg === artCanvas.bg.mode);
    });
    artBgPickers.classList.toggle('hidden', artCanvas.bg.mode === 'none');
    artBgColor2Wrap.classList.toggle('hidden', artCanvas.bg.mode !== 'gradient');
    btnArtBgDir.classList.toggle('hidden', artCanvas.bg.mode !== 'gradient');
    btnArtBgDir.textContent = artCanvas.bg.dir === 'horizontal' ? 'Horizontal' : 'Vertical';
  }

  document.querySelectorAll('#artBgModeControl .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      artCanvas.setArtBackground({ mode: btn.dataset.artbg });
      syncArtBgUi();
    });
  });

  document.querySelectorAll('#artBgPalette .mini-swatch').forEach((sw) => {
    sw.addEventListener('click', () => {
      artBgColor1.value = sw.dataset.c;
      artCanvas.setArtBackground({ color1: sw.dataset.c });
    });
  });

  artBgColor1.addEventListener('input', () => artCanvas.setArtBackground({ color1: artBgColor1.value }));
  artBgColor2.addEventListener('input', () => artCanvas.setArtBackground({ color2: artBgColor2.value }));
  btnArtBgDir.addEventListener('click', () => {
    artCanvas.setArtBackground({ dir: artCanvas.bg.dir === 'vertical' ? 'horizontal' : 'vertical' });
    syncArtBgUi();
  });

  // Acabamento da agenda/caderneta
  document.querySelectorAll('#bindingControl .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#bindingControl .seg-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.binding = btn.dataset.binding;
      rebuildModel(false);
    });
  });

  // Interior/alça da caneca
  document.querySelectorAll('#mugInteriorControl .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#mugInteriorControl .seg-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.mugInterior = btn.dataset.interior;
      rebuildModel(false);
    });
  });

  // Fundos do palco
  document.querySelectorAll('#bgGrid .bg-card').forEach((card) => {
    card.addEventListener('click', () => {
      document.querySelectorAll('#bgGrid .bg-card').forEach((c) => c.classList.remove('active'));
      card.classList.add('active');
      state.bgMode = card.dataset.bg;
      stageWrapper.className = `stage-wrapper bg-${state.bgMode}`;
      scene.setBackgroundMode(state.bgMode);
    });
  });

  // Exportação PNG
  btnExportPng.addEventListener('click', async () => {
    const fileName = `nv-mockup-${state.productId}.png`;
    exportNote.textContent = '';
    try {
      await scene.exportPng(fileName);
      exportNote.textContent = `Imagem ${fileName} baixada!`;
    } catch (err) {
      exportNote.textContent = err.message || 'Erro ao baixar imagem PNG.';
    }
  });

  // Exportação Vídeo 360°
  btnExportVideo.addEventListener('click', async () => {
    exportNote.textContent = '';
    recordingOverlay.classList.remove('hidden');
    recBarFill.style.width = '0%';

    try {
      const { blob, ext } = await scene.recordTurntableVideo((pct) => {
        recBarFill.style.width = `${pct}%`;
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nv-mockup-${state.productId}-360.${ext}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      exportNote.textContent = `Vídeo 360° (.${ext}) pronto para enviar no WhatsApp!`;
    } catch (err) {
      exportNote.textContent = err.message || 'Não foi possível gravar o vídeo neste navegador.';
    } finally {
      recordingOverlay.classList.add('hidden');
    }
  });

  btnResetCamera.addEventListener('click', () => {
    const spec = getSpec();
    scene.resetCamera(spec.cameraPos, spec.cameraTarget);
  });

  // Modo de toque: Girar produto vs Mover arte
  let interactionMode = 'orbit';
  const activePointers = new Map();
  let lastDragPos = null;
  let pinchStartDist = 0;
  let pinchStartScale = 1;
  const raycaster = new THREE.Raycaster();

  function setInteractionMode(mode) {
    interactionMode = mode === 'move-art' ? 'move-art' : 'orbit';
    scene.setInteractionMode(interactionMode);
    btnModeOrbit.classList.toggle('active', interactionMode === 'orbit');
    btnModeMove.classList.toggle('active', interactionMode === 'move-art');
    orbitHint.textContent =
      interactionMode === 'move-art'
        ? 'Arraste para mover a arte • Pinça/scroll redimensiona'
        : 'Arraste para girar • Pinça/scroll para zoom';
    canvas3d.style.cursor = interactionMode === 'move-art' ? 'grab' : 'default';
    activePointers.clear();
    lastDragPos = null;
  }

  btnModeOrbit.addEventListener('click', () => setInteractionMode('orbit'));
  btnModeMove.addEventListener('click', () => setInteractionMode('move-art'));

  function trySelectLayerAtPointer(clientX, clientY) {
    if (!scene.currentProduct || artCanvas.layers.length <= 1) return;
    const rect = canvas3d.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    raycaster.setFromCamera(ndc, scene.camera);
    const meshes = [];
    scene.currentProduct.group.traverse((obj) => {
      if (obj.isMesh) meshes.push(obj);
    });
    const hits = raycaster.intersectObjects(meshes, false);
    const artHit = hits.find((h) => h.uv && (
      h.object.material === scene.currentProduct.artMaterial ||
      (Array.isArray(h.object.material) && h.object.material.includes(scene.currentProduct.artMaterial))
    ));
    if (!artHit) return;

    // Converte UV [0..1] para coordenadas normalizadas [-0.5..0.5]
    let u = artHit.uv.x + (artCanvas.texture ? artCanvas.texture.offset.x : 0);
    u = ((u % 1) + 1) % 1;
    const hitX = u - 0.5;
    const hitY = (1 - artHit.uv.y) - 0.5;

    // Procura de cima para baixo a camada mais próxima do toque
    for (let i = artCanvas.layers.length - 1; i >= 0; i--) {
      const l = artCanvas.layers[i];
      const radius = 0.28 * Math.min(1.5, l.scale || 1);
      if (Math.hypot(hitX - (l.offsetX || 0), hitY - (l.offsetY || 0)) <= radius) {
        artCanvas.setActiveLayer(l.id);
        renderLayersUi();
        updateDpiUi();
        break;
      }
    }
  }

  function getPinchDistance() {
    const pts = Array.from(activePointers.values());
    if (pts.length < 2) return 0;
    return Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
  }

  canvas3d.addEventListener('pointerdown', (e) => {
    if (interactionMode !== 'move-art') return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (canvas3d.setPointerCapture) {
      try { canvas3d.setPointerCapture(e.pointerId); } catch {}
    }

    if (activePointers.size === 1) {
      trySelectLayerAtPointer(e.clientX, e.clientY);
      lastDragPos = { x: e.clientX, y: e.clientY };
      canvas3d.style.cursor = 'grabbing';
    } else if (activePointers.size === 2) {
      pinchStartDist = getPinchDistance();
      const active = artCanvas.getActiveLayer();
      pinchStartScale = active ? active.scale || 1 : 1;
    }
  });

  canvas3d.addEventListener('pointermove', (e) => {
    if (interactionMode !== 'move-art' || !activePointers.has(e.pointerId)) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const active = artCanvas.getActiveLayer();
    if (!active) return;

    if (activePointers.size === 1 && lastDragPos) {
      const dx = e.clientX - lastDragPos.x;
      const dy = e.clientY - lastDragPos.y;
      lastDragPos = { x: e.clientX, y: e.clientY };

      const baseSpan = Math.max(220, Math.min(canvas3d.clientWidth, canvas3d.clientHeight));
      const sens = 1.45 / baseSpan;
      const nextX = Math.max(-0.5, Math.min(0.5, (active.offsetX || 0) + dx * sens));
      const nextY = Math.max(-0.5, Math.min(0.5, (active.offsetY || 0) + dy * sens));
      artCanvas.updateActiveLayer({ offsetX: nextX, offsetY: nextY });
      renderLayersUi();
    } else if (activePointers.size === 2 && pinchStartDist > 10) {
      const dist = getPinchDistance();
      const nextScale = Math.max(0.2, Math.min(2.2, pinchStartScale * (dist / pinchStartDist)));
      artCanvas.updateActiveLayer({ scale: nextScale });
      renderLayersUi();
      updateDpiUi();
    }
  });

  const endPointer = (e) => {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) pinchStartDist = 0;
    if (activePointers.size === 1) {
      const [only] = activePointers.values();
      lastDragPos = { x: only.x, y: only.y };
    } else if (activePointers.size === 0) {
      lastDragPos = null;
      if (interactionMode === 'move-art') canvas3d.style.cursor = 'grab';
    }
  };

  canvas3d.addEventListener('pointerup', endPointer);
  canvas3d.addEventListener('pointercancel', endPointer);

  canvas3d.addEventListener('wheel', (e) => {
    if (interactionMode !== 'move-art') return;
    const active = artCanvas.getActiveLayer();
    if (!active) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.06 : -0.06;
    const nextScale = Math.max(0.2, Math.min(2.2, (active.scale || 1) + delta));
    artCanvas.updateActiveLayer({ scale: nextScale });
    renderLayersUi();
    updateDpiUi();
  }, { passive: false });

  // Inicialização
  selectProduct(state.productId);
  window.NVArtCanvas.generateSampleImage(getSpec(), (img, name) => {
    artCanvas.setImage(img, name);
    renderLayersUi();
    updateDpiUi();
  });

  // API para testes automatizados
  window.__NV_APP__ = {
    artCanvas,
    artEditor2D,
    selectProduct,
    setInteractionMode,
    refreshUi: () => { renderLayersUi(); updateDpiUi(); syncArtBgUi(); },
    setBackground: (bg) => {
      const card = document.querySelector(`#bgGrid .bg-card[data-bg="${bg}"]`);
      if (card) card.click();
    },
    setBinding: (b) => {
      const btn = document.querySelector(`#bindingControl .seg-btn[data-binding="${b}"]`);
      if (btn) btn.click();
    },
    applySampleArt: () => {
      return new Promise((resolve) => {
        window.NVArtCanvas.generateSampleImage(getSpec(), (img, name) => {
          artCanvas.setImage(img, name);
          renderLayersUi();
          updateDpiUi();
          resolve(true);
        });
      });
    }
  };
})();
