/**
 * Gerencia o canvas 2D da arte aplicada ao produto por camadas:
 * - Fundo da área de arte (sem fundo, cor sólida ou degradê 2 cores)
 * - Múltiplas camadas de imagem (Ajustar, Preencher, Esticar, Repetir)
 * - Múltiplas camadas de texto (6 fontes, cor, negrito, contorno)
 * - Transformações por camada: tamanho, posição H/V, girar, espelhar, opacidade, ordem
 * - Cálculo de DPI pela maior imagem e aviso de proporção (no modo Ajustar)
 */
window.NVArtCanvas = class NVArtCanvas {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 2048;
    this.canvas.height = 1024;
    this.ctx = this.canvas.getContext('2d');

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.encoding = THREE.sRGBEncoding;
    this.texture.anisotropy = 8;

    this.baseColor = '#ffffff';
    this.productSpec = null;

    this.bg = {
      mode: 'none', // 'none' | 'solid' | 'gradient'
      color1: '#ffffff',
      color2: '#dbeafe',
      dir: 'vertical' // 'vertical' | 'horizontal'
    };

    this.layers = [];
    this.activeLayerId = null;
    this._nextId = 1;
    this.onRender = null;
  }

  setProductSpec(spec, baseColor) {
    this.productSpec = spec;
    this.baseColor = baseColor || spec.defaultColor;

    const maxDim = 2048;
    const ratio = spec.artWidthMm / spec.artHeightMm;
    const nextW = ratio >= 1 ? maxDim : Math.max(256, Math.round(maxDim * ratio));
    const nextH = ratio >= 1 ? Math.max(256, Math.round(maxDim / ratio)) : maxDim;

    if (this.canvas.width !== nextW || this.canvas.height !== nextH) {
      this.canvas.width = nextW;
      this.canvas.height = nextH;
      if (this.texture) this.texture.dispose();
      this.texture = new THREE.CanvasTexture(this.canvas);
      this.texture.encoding = THREE.sRGBEncoding;
      this.texture.anisotropy = 8;
    }

    this.render();
  }

  setBaseColor(hex) {
    this.baseColor = hex;
    this.render();
  }

  setArtBackground(partial) {
    Object.assign(this.bg, partial);
    this.render();
  }

  getActiveLayer() {
    return this.layers.find((l) => l.id === this.activeLayerId) || null;
  }

  setActiveLayer(id) {
    if (this.layers.some((l) => l.id === id)) {
      this.activeLayerId = id;
    }
  }

  addImageLayer(img, fileName, replaceAll = false) {
    if (replaceAll) {
      this.layers = [];
    }
    const id = `layer-${this._nextId++}`;
    const layer = {
      id,
      type: 'image',
      name: fileName || 'Imagem',
      image: img,
      fitMode: 'contain', // 'contain' | 'cover' | 'stretch' | 'tile'
      scale: 1.0,
      offsetX: 0,
      offsetY: 0,
      rotation: 0,
      flipH: false,
      opacity: 1.0
    };
    this.layers.push(layer);
    this.activeLayerId = id;
    this.render();
    return layer;
  }

  addTextLayer(opts = {}) {
    const id = `layer-${this._nextId++}`;
    const text = (opts.text || 'Seu Texto').trim() || 'Seu Texto';
    const layer = {
      id,
      type: 'text',
      name: text.slice(0, 14),
      text,
      fontFamily: opts.fontFamily || "'Segoe UI', Roboto, Arial, sans-serif",
      fontSize: typeof opts.fontSize === 'number' ? opts.fontSize : 100,
      color: opts.color || '#0f172a',
      bold: opts.bold !== undefined ? opts.bold : true,
      strokeColor: opts.strokeColor || '#ffffff',
      strokeWidth: typeof opts.strokeWidth === 'number' ? opts.strokeWidth : 0,
      scale: typeof opts.scale === 'number' ? opts.scale : 1.0,
      offsetX: typeof opts.offsetX === 'number' ? opts.offsetX : 0,
      offsetY: typeof opts.offsetY === 'number' ? opts.offsetY : 0,
      rotation: typeof opts.rotation === 'number' ? opts.rotation : 0,
      flipH: Boolean(opts.flipH),
      opacity: typeof opts.opacity === 'number' ? opts.opacity : 1.0
    };
    this.layers.push(layer);
    this.activeLayerId = id;
    this.render();
    return layer;
  }

  updateActiveLayer(patch) {
    const layer = this.getActiveLayer();
    if (!layer) return null;
    Object.assign(layer, patch);
    if (layer.type === 'text' && typeof patch.text === 'string') {
      layer.name = (patch.text.trim() || 'Texto').slice(0, 14);
    }
    this.render();
    return layer;
  }

  duplicateActiveLayer() {
    const src = this.getActiveLayer();
    if (!src) return null;
    const id = `layer-${this._nextId++}`;
    const copy = {
      ...src,
      id,
      name: `${src.name.slice(0, 11)} (2)`,
      offsetX: Math.min(0.45, src.offsetX + 0.04),
      offsetY: Math.min(0.45, src.offsetY + 0.04)
    };
    const idx = this.layers.indexOf(src);
    this.layers.splice(idx + 1, 0, copy);
    this.activeLayerId = id;
    this.render();
    return copy;
  }

  deleteActiveLayer() {
    const idx = this.layers.findIndex((l) => l.id === this.activeLayerId);
    if (idx === -1) return;
    this.layers.splice(idx, 1);
    const next = this.layers[Math.min(idx, this.layers.length - 1)];
    this.activeLayerId = next ? next.id : null;
    this.render();
  }

  moveActiveLayer(delta) {
    const idx = this.layers.findIndex((l) => l.id === this.activeLayerId);
    if (idx === -1) return;
    const target = idx + delta;
    if (target < 0 || target >= this.layers.length) return;
    const [item] = this.layers.splice(idx, 1);
    this.layers.splice(target, 0, item);
    this.render();
  }

  centerActiveLayer() {
    const layer = this.getActiveLayer();
    if (!layer) return;
    layer.scale = 1.0;
    layer.offsetX = 0;
    layer.offsetY = 0;
    layer.rotation = 0;
    this.render();
  }

  clearAll() {
    this.layers = [];
    this.activeLayerId = null;
    this.render();
  }

  // Compatibilidade com código anterior
  setImage(img, fileName) {
    this.addImageLayer(img, fileName, true);
  }
  clearImage() {
    this.clearAll();
  }
  center() {
    this.centerActiveLayer();
  }

  render() {
    const { width: w, height: h } = this.canvas;
    const ctx = this.ctx;

    // 1. Fundo da área de arte
    if (this.bg.mode === 'solid') {
      ctx.fillStyle = this.bg.color1 || '#ffffff';
      ctx.fillRect(0, 0, w, h);
    } else if (this.bg.mode === 'gradient') {
      const grad =
        this.bg.dir === 'horizontal'
          ? ctx.createLinearGradient(0, 0, w, 0)
          : ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, this.bg.color1 || '#ffffff');
      grad.addColorStop(1, this.bg.color2 || '#dbeafe');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    } else if (this.baseColor === 'transparent') {
      ctx.clearRect(0, 0, w, h);
    } else {
      ctx.fillStyle = this.baseColor || '#ffffff';
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Estado vazio discreto
    if (this.layers.length === 0) {
      if (this.bg.mode === 'none') {
        const isDark = this.isColorDark(this.baseColor);
        ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.18)' : 'rgba(15,23,42,0.14)';
        ctx.lineWidth = Math.max(4, w * 0.003);
        ctx.setLineDash([18, 14]);
        const pad = Math.min(w, h) * 0.06;
        ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
        ctx.setLineDash([]);

        ctx.fillStyle = isDark ? 'rgba(255,255,255,0.45)' : 'rgba(15,23,42,0.38)';
        ctx.font = `600 ${Math.round(Math.min(w, h) * 0.055)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Suba sua arte (PNG ou JPG)', w * 0.5, h * 0.5);
      }
      this.texture.needsUpdate = true;
      if (this.onRender) this.onRender();
      return;
    }

    // 3. Renderiza cada camada na ordem (baixo -> topo)
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    for (const layer of this.layers) {
      ctx.save();
      ctx.globalAlpha = typeof layer.opacity === 'number' ? layer.opacity : 1.0;

      const cx = w * 0.5 + (layer.offsetX || 0) * w;
      const cy = h * 0.5 + (layer.offsetY || 0) * h;
      ctx.translate(cx, cy);
      if (layer.rotation) {
        ctx.rotate((layer.rotation * Math.PI) / 180);
      }
      if (layer.flipH) {
        ctx.scale(-1, 1);
      }

      if (layer.type === 'image' && layer.image) {
        this._drawImageLayer(ctx, layer, w, h);
      } else if (layer.type === 'text') {
        this._drawTextLayer(ctx, layer, w, h);
      }

      ctx.restore();
    }

    this.texture.needsUpdate = true;
    if (this.onRender) this.onRender();
  }

  _drawImageLayer(ctx, layer, w, h) {
    const img = layer.image;
    const imgW = img.naturalWidth || img.width;
    const imgH = img.naturalHeight || img.height;
    const scale = layer.scale || 1.0;
    const mode = layer.fitMode || 'contain';

    if (mode === 'tile') {
      const baseTile = Math.min(w, h) * 0.32 * scale;
      const ratio = imgW / imgH;
      const tileW = Math.max(24, ratio >= 1 ? baseTile : baseTile * ratio);
      const tileH = Math.max(24, ratio >= 1 ? baseTile / ratio : baseTile);
      const span = Math.hypot(w, h) * 1.2;
      const cols = Math.ceil(span / tileW) + 2;
      const rows = Math.ceil(span / tileH) + 2;
      const startX = -Math.floor(cols / 2) * tileW - tileW * 0.5;
      const startY = -Math.floor(rows / 2) * tileH - tileH * 0.5;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          ctx.drawImage(img, startX + c * tileW, startY + r * tileH, tileW, tileH);
        }
      }
      return;
    }

    let drawW;
    let drawH;
    if (mode === 'stretch') {
      drawW = w * scale;
      drawH = h * scale;
    } else if (mode === 'cover') {
      const coverScale = Math.max(w / imgW, h / imgH);
      drawW = imgW * coverScale * scale;
      drawH = imgH * coverScale * scale;
    } else {
      // 'contain' (Ajustar)
      const fitScale = Math.min(w / imgW, h / imgH);
      drawW = imgW * fitScale * scale;
      drawH = imgH * fitScale * scale;
    }

    ctx.drawImage(img, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
  }

  _drawTextLayer(ctx, layer, w, h) {
    const baseSize = Math.min(w, h) * 0.11 * ((layer.fontSize || 100) / 100) * (layer.scale || 1.0);
    const weight = layer.bold ? '700' : '400';
    ctx.font = `${weight} ${Math.max(12, Math.round(baseSize))}px ${layer.fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const lines = String(layer.text || '').split('\n');
    const lineHeight = baseSize * 1.18;
    const totalH = lineHeight * (lines.length - 1);

    lines.forEach((line, idx) => {
      const y = -totalH * 0.5 + idx * lineHeight;
      if (layer.strokeWidth > 0) {
        ctx.strokeStyle = layer.strokeColor || '#ffffff';
        ctx.lineWidth = Math.max(2, (layer.strokeWidth / 10) * (baseSize * 0.18));
        ctx.lineJoin = 'round';
        ctx.strokeText(line, 0, y);
      }
      ctx.fillStyle = layer.color || '#0f172a';
      ctx.fillText(line, 0, y);
    });
  }

  getDpiReport() {
    const imageLayers = this.layers.filter((l) => l.type === 'image' && l.image);
    if (imageLayers.length === 0 || !this.productSpec) return null;

    // Avalia pela maior imagem (em resolução natural)
    const mainLayer = imageLayers.reduce((best, cur) => {
      const bArea = (best.image.naturalWidth || best.image.width) * (best.image.naturalHeight || best.image.height);
      const cArea = (cur.image.naturalWidth || cur.image.width) * (cur.image.naturalHeight || cur.image.height);
      return cArea > bArea ? cur : best;
    }, imageLayers[0]);

    const imgW = mainLayer.image.naturalWidth || mainLayer.image.width;
    const imgH = mainLayer.image.naturalHeight || mainLayer.image.height;
    const canvasW = this.canvas.width;
    const canvasH = this.canvas.height;

    const mode = mainLayer.fitMode || 'contain';
    let drawnFractionW = 1;
    let drawnFractionH = 1;

    if (mode === 'tile') {
      const baseTile = Math.min(canvasW, canvasH) * 0.32 * (mainLayer.scale || 1);
      const ratio = imgW / imgH;
      const tileW = ratio >= 1 ? baseTile : baseTile * ratio;
      const tileH = ratio >= 1 ? baseTile / ratio : baseTile;
      drawnFractionW = tileW / canvasW;
      drawnFractionH = tileH / canvasH;
    } else if (mode === 'stretch') {
      drawnFractionW = mainLayer.scale || 1;
      drawnFractionH = mainLayer.scale || 1;
    } else {
      const refScale = mode === 'cover' ? Math.max(canvasW / imgW, canvasH / imgH) : Math.min(canvasW / imgW, canvasH / imgH);
      drawnFractionW = (imgW * refScale * (mainLayer.scale || 1)) / canvasW;
      drawnFractionH = (imgH * refScale * (mainLayer.scale || 1)) / canvasH;
    }

    const printedWidthInches = (this.productSpec.artWidthMm * drawnFractionW) / 25.4;
    const printedHeightInches = (this.productSpec.artHeightMm * drawnFractionH) / 25.4;

    const dpiX = imgW / Math.max(0.1, printedWidthInches);
    const dpiY = imgH / Math.max(0.1, printedHeightInches);
    const effectiveDpi = Math.round(Math.min(dpiX, dpiY));

    // Aviso de proporção apenas no modo Ajustar (contain) da camada ativa (ou principal)
    const inspectLayer = this.getActiveLayer();
    const propLayer = inspectLayer && inspectLayer.type === 'image' ? inspectLayer : mainLayer;
    let aspectWarning = '';
    if ((propLayer.fitMode || 'contain') === 'contain') {
      const pW = propLayer.image.naturalWidth || propLayer.image.width;
      const pH = propLayer.image.naturalHeight || propLayer.image.height;
      const imgRatio = pW / pH;
      const areaRatio = this.productSpec.artWidthMm / this.productSpec.artHeightMm;
      const ratioDiff = Math.max(imgRatio / areaRatio, areaRatio / imgRatio);
      if (ratioDiff >= 1.45) {
        if (imgRatio > 1.1 && areaRatio < 0.95) {
          aspectWarning = 'Sua arte está deitada e a capa é em pé — ela vai aparecer como faixa no meio. Use "Preencher" ou ajuste o tamanho.';
        } else {
          aspectWarning = `O formato da arte é diferente da área (${this.productSpec.artWidthMm}×${this.productSpec.artHeightMm} mm). Use "Preencher" ou "Esticar" se quiser cobrir tudo.`;
        }
      }
    }

    if (effectiveDpi < 100) {
      return {
        dpi: effectiveDpi,
        status: 'low',
        message: `Resolução muito baixa (${effectiveDpi} DPI) para ${this.productSpec.artWidthMm}×${this.productSpec.artHeightMm} mm. Pode pixelar na impressão.`,
        aspectWarning
      };
    }
    if (effectiveDpi < 150) {
      return {
        dpi: effectiveDpi,
        status: 'warn',
        message: `Resolução média-baixa (${effectiveDpi} DPI). Recomendamos 150+ DPI para melhor nitidez.`,
        aspectWarning
      };
    }
    return {
      dpi: effectiveDpi,
      status: 'ok',
      message: '',
      aspectWarning
    };
  }

  isColorDark(hex) {
    if (!hex || hex[0] !== '#') return false;
    const c = hex.substring(1);
    const r = parseInt(c.substr(0, 2), 16);
    const g = parseInt(c.substr(2, 2), 16);
    const b = parseInt(c.substr(4, 2), 16);
    return (r * 299 + g * 587 + b * 114) / 1000 < 128;
  }

  static generateSampleImage(productSpec, callback) {
    const c = document.createElement('canvas');
    const ratio = productSpec.artWidthMm / productSpec.artHeightMm;
    c.width = ratio >= 1 ? 1800 : Math.round(1800 * ratio);
    c.height = ratio >= 1 ? Math.round(1800 / ratio) : 1800;

    const ctx = c.getContext('2d');
    const w = c.width;
    const h = c.height;

    if (productSpec.id === 'camiseta') {
      ctx.clearRect(0, 0, w, h);
    } else {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#fdf2f8');
      grad.addColorStop(0.5, '#eff6ff');
      grad.addColorStop(1, '#f0fdfa');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.fillStyle = 'rgba(29, 78, 216, 0.12)';
    ctx.beginPath();
    ctx.arc(w * 0.16, h * 0.24, Math.min(w, h) * 0.22, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(15, 118, 110, 0.14)';
    ctx.beginPath();
    ctx.arc(w * 0.84, h * 0.78, Math.min(w, h) * 0.26, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(236, 72, 153, 0.12)';
    ctx.beginPath();
    ctx.arc(w * 0.82, h * 0.2, Math.min(w, h) * 0.14, 0, Math.PI * 2);
    ctx.fill();

    if (productSpec.id !== 'camiseta') {
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.16)';
      ctx.lineWidth = Math.max(3, Math.min(w, h) * 0.006);
      const pad = Math.min(w, h) * 0.06;
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
    }

    const baseFont = Math.min(w, h);
    const drawBadge = (cx) => {
      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.font = `700 ${Math.round(baseFont * 0.125)}px Georgia, serif`;
      ctx.fillText('NV Papelaria', cx, h * 0.40);

      ctx.fillStyle = '#0f766e';
      ctx.font = `600 ${Math.round(baseFont * 0.052)}px sans-serif`;
      ctx.fillText('PRESENTES • GOIÂNIA', cx, h * 0.54);

      ctx.fillStyle = '#64748b';
      ctx.font = `500 ${Math.round(baseFont * 0.04)}px sans-serif`;
      ctx.fillText(`${productSpec.artWidthMm} × ${productSpec.artHeightMm} mm`, cx, h * 0.66);
    };

    drawBadge(w * 0.5);

    const img = new Image();
    img.onload = () => callback(img, 'arte-exemplo-nv.png');
    img.src = c.toDataURL('image/png');
  }
};
