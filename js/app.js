/**
 * Controlador principal da interface NV Mockup 3D.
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
  const btnSampleArt = document.getElementById('btnSampleArt');
  const artStatus = document.getElementById('artStatus');
  const artFileName = document.getElementById('artFileName');
  const artDpiBadge = document.getElementById('artDpiBadge');
  const artWarning = document.getElementById('artWarning');
  const artWarningText = document.getElementById('artWarningText');

  const artScale = document.getElementById('artScale');
  const artOffsetX = document.getElementById('artOffsetX');
  const artOffsetY = document.getElementById('artOffsetY');
  const artScaleVal = document.getElementById('artScaleVal');
  const artOffsetXVal = document.getElementById('artOffsetXVal');
  const artOffsetYVal = document.getElementById('artOffsetYVal');
  const btnCenterArt = document.getElementById('btnCenterArt');
  const btnClearArt = document.getElementById('btnClearArt');

  const btnExportPng = document.getElementById('btnExportPng');
  const btnExportVideo = document.getElementById('btnExportVideo');
  const btnResetCamera = document.getElementById('btnResetCamera');
  const exportNote = document.getElementById('exportNote');
  const recordingOverlay = document.getElementById('recordingOverlay');
  const recBarFill = document.getElementById('recBarFill');

  const scene = new window.NVScene(canvas3d);
  const artCanvas = new window.NVArtCanvas();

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

    // Cores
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
    artFileName.textContent = artCanvas.fileName;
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

  function syncSlidersFromArt() {
    artScale.value = Math.round(artCanvas.scale * 100);
    artOffsetX.value = Math.round(artCanvas.offsetX * 100);
    artOffsetY.value = Math.round(artCanvas.offsetY * 100);
    artScaleVal.textContent = `${artScale.value}%`;
    artOffsetXVal.textContent = `${artOffsetX.value}%`;
    artOffsetYVal.textContent = `${artOffsetY.value}%`;
  }

  function selectProduct(id) {
    const spec = products.catalog[id];
    if (!spec) return;
    state.productId = id;
    state.color = spec.defaultColor;

    renderProductPills();
    renderProductOptions();
    artCanvas.setProductSpec(spec, state.color);
    rebuildModel(true);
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

  // Upload de arte
  artInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        artCanvas.center();
        artCanvas.setImage(img, file.name);
        syncSlidersFromArt();
        updateDpiUi();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    artInput.value = '';
  });

  // Arte de exemplo
  btnSampleArt.addEventListener('click', () => {
    window.NVArtCanvas.generateSampleImage(getSpec(), (img, name) => {
      artCanvas.center();
      artCanvas.setImage(img, name);
      syncSlidersFromArt();
      updateDpiUi();
    });
  });

  // Sliders de tamanho e posição
  artScale.addEventListener('input', () => {
    artScaleVal.textContent = `${artScale.value}%`;
    artCanvas.setTransform({ scale: Number(artScale.value) / 100 });
    updateDpiUi();
  });

  artOffsetX.addEventListener('input', () => {
    artOffsetXVal.textContent = `${artOffsetX.value}%`;
    artCanvas.setTransform({ offsetX: Number(artOffsetX.value) / 100 });
  });

  artOffsetY.addEventListener('input', () => {
    artOffsetYVal.textContent = `${artOffsetY.value}%`;
    artCanvas.setTransform({ offsetY: Number(artOffsetY.value) / 100 });
  });

  btnCenterArt.addEventListener('click', () => {
    artCanvas.center();
    syncSlidersFromArt();
    updateDpiUi();
  });

  btnClearArt.addEventListener('click', () => {
    artCanvas.clearImage();
    updateDpiUi();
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

  // Fundos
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

  // Inicialização com produto padrão + arte de exemplo
  selectProduct(state.productId);
  window.NVArtCanvas.generateSampleImage(getSpec(), (img, name) => {
    artCanvas.setImage(img, name);
    updateDpiUi();
  });

  // Expõe API simples para testes automatizados
  window.__NV_APP__ = {
    selectProduct,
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
          artCanvas.center();
          artCanvas.setImage(img, name);
          syncSlidersFromArt();
          updateDpiUi();
          resolve(true);
        });
      });
    }
  };
})();
