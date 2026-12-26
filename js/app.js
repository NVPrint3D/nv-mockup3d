/**
 * Controlador principal da interface NV Mockup 3D (com editor por camadas).
 */
(function () {
  const APP_VERSION = '20261225-10';

  // Auto-atualização via version.json (sem cache) com guarda em sessionStorage para evitar loop
  if (typeof window !== 'undefined' && window.location && window.location.protocol.startsWith('http')) {
    fetch(`version.json?t=${Date.now()}`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const srvVer = data && data.version ? String(data.version) : '';
        if (!srvVer || srvVer === APP_VERSION) return;
        try {
          if (sessionStorage.getItem('nv_reloaded_version') === srvVer) return;
          sessionStorage.setItem('nv_reloaded_version', srvVer);
        } catch {}
        const nextUrl = new URL(window.location.href);
        nextUrl.searchParams.set('v', srvVer);
        window.location.replace(nextUrl.toString());
      })
      .catch(() => {});
  }

  const products = window.NV_PRODUCTS;
  const builders = window.NV_BUILDERS;

  const state = {
    productId: products.activeOrder[0],
    color: products.catalog[products.activeOrder[0]].defaultColor,
    binding: 'spiral',
    mugInterior: 'match',
    mugModel: products.catalog.caneca.defaultModel || 'masterprint',
    coloredInteriorColor: '#dc2626',
    magicState: 'cold',
    coverSide: 'front',
    bgMode: 'studio'
  };

  const canvas3d = document.getElementById('canvas3d');
  const stageWrapper = document.getElementById('stageWrapper');
  const productPills = document.getElementById('productPills');
  const specText = document.getElementById('specText');
  const colorSwatches = document.getElementById('colorSwatches');
  const bindingGroup = document.getElementById('bindingGroup');
  const mugStyleGroup = document.getElementById('mugStyleGroup');
  const mugModelGroup = document.getElementById('mugModelGroup');
  const mugModelGrid = document.getElementById('mugModelGrid');
  const mugMagicGroup = document.getElementById('mugMagicGroup');
  const productColorGroup = document.getElementById('productColorGroup');
  const productInfoBox = document.getElementById('productInfoBox');
  const coverSideBar = document.getElementById('coverSideBar');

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
  const btnViewFront = document.getElementById('btnViewFront');
  const rotatedViewHint = document.getElementById('rotatedViewHint');

  const scene = new window.NVScene(canvas3d);
  scene.onViewRotateChange = (rotated) => {
    rotatedViewHint.classList.toggle('hidden', !rotated);
  };
  const artCanvas = new window.NVArtCanvas();

  const artBoardTitle = document.getElementById('artBoardTitle');
  const artBoardWrap = document.getElementById('artBoardWrap');
  const artPreview2d = document.getElementById('artPreview2d');
  const btnToggleGrid = document.getElementById('btnToggleGrid');
  const btnBoardAddPhoto = document.getElementById('btnBoardAddPhoto');
  const zoneCenterBar = document.getElementById('zoneCenterBar');
  const zoneBtns = document.querySelectorAll('#zoneCenterBtns .zone-btn');

  const quickTextBar = document.getElementById('quickTextBar');
  const quickTextInput = document.getElementById('quickTextInput');
  const quickTextSize = document.getElementById('quickTextSize');
  const quickTextSizeVal = document.getElementById('quickTextSizeVal');
  const btnQuickTextMinus = document.getElementById('btnQuickTextMinus');
  const btnQuickTextPlus = document.getElementById('btnQuickTextPlus');
  const quickTextFont = document.getElementById('quickTextFont');
  const quickTextColor = document.getElementById('quickTextColor');
  const btnQuickTextBold = document.getElementById('btnQuickTextBold');
  const quickTextStrokeColor = document.getElementById('quickTextStrokeColor');
  const quickTextStrokeWidth = document.getElementById('quickTextStrokeWidth');
  const quickTextStrokeWidthVal = document.getElementById('quickTextStrokeWidthVal');

  const artEditor2D = new window.NVArtEditor2D(artPreview2d, artBoardWrap, artCanvas, () => {
    renderLayersUi();
    updateDpiUi();
  });
  artEditor2D.getZoneSideFrac = (spec) => Math.abs(getZoneOffsetX(spec, 'left'));

  artCanvas.onRender = () => artEditor2D.draw();

  btnToggleGrid.addEventListener('click', () => {
    const next = !artEditor2D.showGrid;
    artEditor2D.setShowGrid(next);
    btnToggleGrid.classList.toggle('active', next);
  });

  function getSpec() {
    const base = products.catalog[state.productId];
    if (state.productId === 'caneca' && base.models) {
      const m = base.models[state.mugModel] || base.models[base.defaultModel];
      return {
        ...base,
        ...m,
        id: 'caneca',
        modelId: m.id,
        colors: base.colors,
        defaultColor: base.defaultColor,
        hasMugModels: true
      };
    }
    return base;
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

  function renderMugModels() {
    const base = products.catalog.caneca;
    if (state.productId !== 'caneca' || !base.models) {
      mugModelGroup.classList.add('hidden');
      return;
    }
    mugModelGroup.classList.remove('hidden');
    mugModelGrid.innerHTML = '';
    const order = base.modelOrder || Object.keys(base.models);
    order.forEach((mId) => {
      const m = base.models[mId];
      if (!m) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `model-chip${mId === state.mugModel ? ' active' : ''}`;
      btn.textContent = m.shortName || m.name;
      btn.dataset.model = mId;
      btn.addEventListener('click', () => selectMugModel(mId));
      mugModelGrid.appendChild(btn);
    });
  }

  function renderProductOptions() {
    const spec = getSpec();
    specText.textContent = `Área de arte: ${spec.artWidthMm} × ${spec.artHeightMm} mm`;
    productInfoBox.textContent = spec.infoText;

    renderMugModels();

    productColorGroup.classList.toggle('hidden', Boolean(spec.hideColorSwatches));
    colorSwatches.innerHTML = '';
    const activeSwatchColor = spec.forceColoredInterior ? state.coloredInteriorColor : state.color;
    spec.colors.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `swatch-btn${c.hex === activeSwatchColor ? ' active' : ''}`;
      if (c.hex === 'transparent') {
        btn.classList.add('bg-prev-transparent');
      } else {
        btn.style.backgroundColor = c.hex;
      }
      btn.title = c.name;
      btn.setAttribute('aria-label', c.name);
      btn.addEventListener('click', () => {
        if (spec.forceColoredInterior) {
          state.coloredInteriorColor = c.hex;
        } else {
          state.color = c.hex;
          artCanvas.setBaseColor(c.hex);
        }
        rebuildModel(false);
        renderProductOptions();
      });
      colorSwatches.appendChild(btn);
    });

    bindingGroup.classList.toggle('hidden', !spec.hasBinding);
    mugStyleGroup.classList.toggle('hidden', !spec.hasMugInterior);
    mugMagicGroup.classList.toggle('hidden', !spec.hasMagicToggle);
    coverSideBar.classList.toggle('hidden', !spec.hasBackCover);
    zoneCenterBar.classList.toggle('hidden', !(spec.id === 'caneca' || spec.id === 'garrafa'));
  }

  function rebuildModel(resetCam) {
    const spec = getSpec();
    const builder = builders[state.productId];
    if (!builder) return;

    const instance = builder(artCanvas.texture, {
      color: state.color,
      coloredInteriorColor: state.coloredInteriorColor,
      binding: state.binding,
      mugInterior: state.mugInterior,
      modelSpec: spec,
      magicState: state.magicState,
      backArtTexture: artCanvas.backTexture
    });

    let camPos = spec.cameraPos;
    if (spec.hasBackCover && state.coverSide === 'back' && camPos) {
      camPos = [-camPos[0], camPos[1], -camPos[2]];
    }
    scene.setProduct(instance, camPos, spec.cameraTarget, resetCam);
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
    const hasLayers = layers.length > 0;
    zoneBtns.forEach((b) => { b.disabled = !hasLayers; });
    if (!hasLayers) {
      layersBar.classList.add('hidden');
      layerEditor.classList.add('hidden');
      quickTextBar.classList.add('hidden');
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
      quickTextBar.classList.add('hidden');
      return;
    }

    layerEditor.classList.remove('hidden');
    fitModesGroup.classList.toggle('hidden', active.type !== 'image');
    // Texto é editado no painel rápido logo abaixo do quadro (#quickTextBar)
    textEditorBox.classList.add('hidden');
    quickTextBar.classList.toggle('hidden', active.type !== 'text');

    if (active.type === 'image') {
      document.querySelectorAll('#fitModesGrid .fit-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.fit === (active.fitMode || 'contain'));
      });
    } else if (active.type === 'text') {
      const fSize = Math.round(active.fontSize || 100);
      quickTextInput.value = active.text;
      quickTextSize.value = fSize;
      quickTextSizeVal.textContent = `${fSize}%`;
      quickTextFont.value = active.fontFamily;
      quickTextColor.value = active.color;
      btnQuickTextBold.classList.toggle('active', Boolean(active.bold));
      quickTextStrokeColor.value = active.strokeColor || '#ffffff';
      quickTextStrokeWidth.value = active.strokeWidth || 0;
      quickTextStrokeWidthVal.textContent = String(active.strokeWidth || 0);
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

  function updateBoardTitle() {
    const spec = getSpec();
    if (spec.hasBackCover) {
      const sideLabel = state.coverSide === 'back' ? 'Contra capa' : 'Capa';
      artBoardTitle.textContent = `${sideLabel}: ${spec.artWidthMm} × ${spec.artHeightMm} mm`;
    } else {
      artBoardTitle.textContent = `Área plana: ${spec.artWidthMm} × ${spec.artHeightMm} mm`;
    }
  }

  function syncCoverSideUi() {
    document.querySelectorAll('#coverSideControl .seg-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.side === state.coverSide);
    });
  }

  function setCoverSide(side) {
    const spec = getSpec();
    if (!spec.hasBackCover) return;
    const target = side === 'back' ? 'back' : 'front';
    state.coverSide = target;
    artCanvas.setSide(target);
    syncCoverSideUi();
    updateBoardTitle();

    if (target === 'back' && !artCanvas.hasBackContent()) {
      window.NVArtCanvas.generateBackSampleImage(spec, (img, name) => {
        artCanvas.setImage(img, name);
        renderLayersUi();
        updateDpiUi();
        syncArtBgUi();
      });
    } else {
      renderLayersUi();
      updateDpiUi();
      syncArtBgUi();
    }

    const camPos = target === 'back'
      ? [-spec.cameraPos[0], spec.cameraPos[1], -spec.cameraPos[2]]
      : spec.cameraPos;
    scene.resetCamera(camPos, spec.cameraTarget);
  }

  function getEffectiveBaseColor(spec) {
    if (spec.geometry && spec.geometry.glass) return 'transparent';
    if (spec.forceColoredInterior) return '#ffffff';
    return state.color;
  }

  function selectMugModel(modelId) {
    const base = products.catalog.caneca;
    if (!base.models || !base.models[modelId]) return;
    state.mugModel = modelId;
    const spec = getSpec();
    if (spec.id === 'caneca' && state.productId !== 'caneca') {
      state.productId = 'caneca';
    }

    renderProductOptions();
    artCanvas.setProductSpec(spec, getEffectiveBaseColor(spec));
    updateBoardTitle();
    artEditor2D.updateAspect();
    rebuildModel(true);
    renderLayersUi();
    updateDpiUi();
  }

  function selectProduct(id) {
    const rawSpec = products.catalog[id];
    if (!rawSpec) return;
    state.productId = id;
    state.color = rawSpec.defaultColor;
    state.coverSide = 'front';
    artCanvas.setSide('front');
    syncCoverSideUi();

    const spec = getSpec();
    renderProductPills();
    renderProductOptions();
    artCanvas.setProductSpec(spec, getEffectiveBaseColor(spec));
    updateBoardTitle();
    artEditor2D.updateAspect();
    rebuildModel(true);
    renderLayersUi();
    updateDpiUi();
    syncArtBgUi();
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

  // Botão + Foto junto do quadro
  btnBoardAddPhoto.addEventListener('click', () => artInput.click());

  // Alternância Capa / Contra capa
  document.querySelectorAll('#coverSideControl .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => setCoverSide(btn.dataset.side));
  });

  // Alternância Fria / Quente (Caneca Mágica)
  document.querySelectorAll('#mugMagicControl .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#mugMagicControl .seg-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.magicState = btn.dataset.magic;
      if (scene.currentProduct && typeof scene.currentProduct.setMagicState === 'function') {
        scene.currentProduct.setMagicState(state.magicState);
      } else {
        rebuildModel(false);
      }
    });
  });

  // Controles rápidos de texto logo abaixo do quadro
  quickTextInput.addEventListener('input', () => {
    artCanvas.updateActiveLayer({ text: quickTextInput.value });
    renderLayersUi();
  });
  quickTextSize.addEventListener('input', () => {
    const nextSize = Number(quickTextSize.value);
    quickTextSizeVal.textContent = `${nextSize}%`;
    artCanvas.updateActiveLayer({ fontSize: nextSize });
  });
  btnQuickTextMinus.addEventListener('click', () => {
    const a = artCanvas.getActiveLayer();
    if (!a || a.type !== 'text') return;
    const nextSize = Math.max(30, Math.round((a.fontSize || 100) - 10));
    artCanvas.updateActiveLayer({ fontSize: nextSize });
    renderLayersUi();
  });
  btnQuickTextPlus.addEventListener('click', () => {
    const a = artCanvas.getActiveLayer();
    if (!a || a.type !== 'text') return;
    const nextSize = Math.min(300, Math.round((a.fontSize || 100) + 10));
    artCanvas.updateActiveLayer({ fontSize: nextSize });
    renderLayersUi();
  });
  quickTextFont.addEventListener('change', () => {
    artCanvas.updateActiveLayer({ fontFamily: quickTextFont.value });
  });
  quickTextColor.addEventListener('input', () => {
    artCanvas.updateActiveLayer({ color: quickTextColor.value });
  });
  btnQuickTextBold.addEventListener('click', () => {
    const a = artCanvas.getActiveLayer();
    if (!a) return;
    artCanvas.updateActiveLayer({ bold: !a.bold });
    renderLayersUi();
  });
  quickTextStrokeColor.addEventListener('input', () => {
    artCanvas.updateActiveLayer({ strokeColor: quickTextStrokeColor.value });
  });
  quickTextStrokeWidth.addEventListener('input', () => {
    quickTextStrokeWidthVal.textContent = quickTextStrokeWidth.value;
    artCanvas.updateActiveLayer({ strokeWidth: Number(quickTextStrokeWidth.value) });
  });

  // Arte de exemplo
  btnSampleArt.addEventListener('click', () => {
    const spec = getSpec();
    if (spec.hasBackCover && state.coverSide === 'back') {
      window.NVArtCanvas.generateBackSampleImage(spec, (img, name) => {
        artCanvas.setImage(img, name);
        renderLayersUi();
        updateDpiUi();
      });
      return;
    }
    window.NVArtCanvas.generateSampleImage(spec, (img, name) => {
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

  function getCylindricalSilhouettePhi(spec, frac = 0.5) {
    const outerR = spec.geometry && spec.geometry.outerR ? spec.geometry.outerR : (spec.id === 'garrafa' ? 0.35 : 0.41);
    const rArt = outerR + 0.002;
    const camPos = spec.cameraPos || [0.15, 0.60, 2.75];
    const camTarget = spec.cameraTarget || [0.06, 0.48, 0];
    const ySlice = camTarget[1];
    const fwd = new THREE.Vector3(camTarget[0] - camPos[0], camTarget[1] - camPos[1], camTarget[2] - camPos[2]).normalize();
    const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
    const projU = (phi) => {
      const qx = rArt * Math.sin(phi) - camPos[0];
      const qy = ySlice - camPos[1];
      const qz = rArt * Math.cos(phi) - camPos[2];
      return (qx * right.x + qy * right.y + qz * right.z) / Math.max(1e-6, qx * fwd.x + qy * fwd.y + qz * fwd.z);
    };
    const distXZ = Math.hypot(camPos[0], camPos[2]);
    const alphaCam = Math.atan2(camPos[0], camPos[2]);
    const tangentHalf = Math.acos(Math.min(0.999, rArt / Math.max(rArt + 0.01, distXZ)));
    let phiL = alphaCam - tangentHalf;
    let phiR = alphaCam + tangentHalf;
    if (projU(phiL) > projU(phiR)) { const t = phiL; phiL = phiR; phiR = t; }
    const uL = projU(phiL);
    const uR = projU(phiR);
    const uTarget = uL + frac * (uR - uL);
    let lo = phiL, hi = phiR;
    for (let i = 0; i < 32; i++) {
      const mid = 0.5 * (lo + hi);
      if (projU(mid) < uTarget) lo = mid; else hi = mid;
    }
    return 0.5 * (lo + hi);
  }

  function getCylindricalFrontPhi(spec) {
    if (spec.id === 'garrafa') return 0.02;
    return getCylindricalSilhouettePhi(spec, 0.5);
  }

  function getZoneOffsetX(spec, zone) {
    if (zone === 'front') return 0;
    const outerR = spec.geometry && spec.geometry.outerR ? spec.geometry.outerR : (spec.id === 'garrafa' ? 0.35 : 0.41);
    const circMm = Math.PI * (outerR * 2 * 100);
    const arcLength = spec.id === 'garrafa'
      ? Math.PI * 2
      : Math.min(Math.PI * 1.96, (spec.artWidthMm / circMm) * Math.PI * 2);

    if (spec.id === 'garrafa') {
      if (zone === 'left') {
        const phiQ = getCylindricalSilhouettePhi({ ...spec, id: 'garrafa_proj', geometry: { outerR: 0.35 } }, 0.25);
        return (phiQ - 0.02) / (Math.PI * 2);
      }
      if (zone === 'right') {
        const phiQ = getCylindricalSilhouettePhi({ ...spec, id: 'garrafa_proj', geometry: { outerR: 0.35 } }, 0.75);
        return (phiQ - 0.02) / (Math.PI * 2);
      }
      if (zone === 'back') return -0.5;
      return 0;
    }

    const rotY = -0.22;
    const gapAngle = Math.PI * 2 - arcLength;
    const thetaStart = Math.PI * 0.5 + gapAngle * 0.5;
    const phiFront = getCylindricalFrontPhi(spec);

    const toTexOffset = (phi) => {
      let th = phi - rotY;
      while (th < thetaStart) th += Math.PI * 2;
      while (th >= thetaStart + Math.PI * 2) th -= Math.PI * 2;
      return (th - thetaStart) / arcLength;
    };

    const uFront = toTexOffset(phiFront);
    const mugOffsetX = 0.5 - uFront;

    if (zone === 'back') {
      const uGeomBack = toTexOffset(phiFront - Math.PI);
      let uTexBack = (uGeomBack + mugOffsetX) % 1;
      if (uTexBack < 0) uTexBack += 1;
      let off = uTexBack - 0.5;
      if (off > 0) off -= 1;
      return Math.max(-0.6, Math.min(0.6, off));
    }

    // Lado esq. (1/4 da silhueta) e Lado dir. (3/4 da silhueta) calibrados por projeção exata
    const frac = zone === 'left' ? 0.25 : 0.75;
    const phiZone = getCylindricalSilhouettePhi(spec, frac);
    const uGeomZone = toTexOffset(phiZone);
    let uTexZone = (uGeomZone + mugOffsetX) % 1;
    if (uTexZone < 0) uTexZone += 1;
    let off = uTexZone - 0.5;
    if (zone === 'left' && off > 0) off -= 1;
    if (zone === 'right' && off < 0) off += 1;
    return Math.max(-0.6, Math.min(0.6, off));
  }

  function resetViewToFront() {
    const spec = getSpec();
    const camPos = spec.hasBackCover && state.coverSide === 'back'
      ? [-spec.cameraPos[0], spec.cameraPos[1], -spec.cameraPos[2]]
      : spec.cameraPos;
    scene.resetCamera(camPos, spec.cameraTarget);
  }

  zoneBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const active = artCanvas.getActiveLayer();
      if (!active) return;
      const spec = getSpec();
      const zone = btn.dataset.zone;
      const nextOffsetX = getZoneOffsetX(spec, zone);
      artCanvas.updateActiveLayer({ offsetX: nextOffsetX });
      artCanvas.bringActiveLayerToTop();
      renderLayersUi();

      if (zone === 'back') {
        const phiFront = getCylindricalFrontPhi(spec);
        scene.setZoneCamera(spec.cameraPos, spec.cameraTarget, phiFront - Math.PI);
      } else {
        resetViewToFront();
      }
    });
  });

  btnViewFront.addEventListener('click', resetViewToFront);

  btnResetCamera.addEventListener('click', resetViewToFront);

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
    scene,
    artCanvas,
    artEditor2D,
    getZoneOffsetX: (zone) => getZoneOffsetX(getSpec(), zone),
    selectProduct,
    selectMugModel,
    setCoverSide,
    setMagicState: (m) => {
      const btn = document.querySelector(`#mugMagicControl .seg-btn[data-magic="${m}"]`);
      if (btn) btn.click();
    },
    getState: () => ({ ...state }),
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
