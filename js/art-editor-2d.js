/**
 * Editor plano 2D (Quadro da Arte) sincronizado com NVArtCanvas e com o 3D:
 * - Proporção exata da área de impressão do produto
 * - Grade leve opcional + marca de centro
 * - Moldura de seleção + 4 alças de canto na camada ativa
 * - Arrasto 1:1 com o dedo/mouse, redimensionamento por alça ou pinça e hit-test de camadas
 */
window.NVArtEditor2D = class NVArtEditor2D {
  constructor(canvasEl, wrapEl, artCanvas, onSyncUi) {
    this.canvas = canvasEl;
    this.wrap = wrapEl;
    this.ctx = canvasEl.getContext('2d');
    this.artCanvas = artCanvas;
    this.onSyncUi = onSyncUi;

    this.showGrid = true;
    this.pointers = new Map();
    this.dragMode = null; // 'move' | 'resize' | 'pinch'
    this.lastPos = null;
    this.resizeStartDist = 0;
    this.resizeStartScale = 1;
    this.pinchStartDist = 0;
    this.pinchStartScale = 1;

    this._bindEvents();
    window.addEventListener('resize', () => this.updateAspect());
  }

  setShowGrid(val) {
    this.showGrid = Boolean(val);
    this.draw();
  }

  updateAspect() {
    const spec = this.artCanvas.productSpec;
    if (!spec) return;
    const ratio = spec.artWidthMm / spec.artHeightMm;

    // Calcula tamanho exibido mantendo exatamente a proporção real da área (sem achatar em pé)
    const availW = Math.max(200, (this.wrap.parentElement && this.wrap.parentElement.clientWidth) || 380);
    const maxH = ratio < 1 ? 360 : 260;
    let dispW = availW;
    let dispH = dispW / ratio;
    if (dispH > maxH) {
      dispH = maxH;
      dispW = dispH * ratio;
    }
    this.wrap.style.width = `${Math.round(dispW)}px`;
    this.wrap.style.height = `${Math.round(dispH)}px`;

    const maxBuf = 560;
    if (ratio >= 1) {
      this.canvas.width = maxBuf;
      this.canvas.height = Math.max(120, Math.round(maxBuf / ratio));
    } else {
      this.canvas.height = 480;
      this.canvas.width = Math.max(120, Math.round(480 * ratio));
    }
    this.draw();
  }

  _getLayerBox(layer) {
    const w = this.canvas.width;
    const h = this.canvas.height;
    const srcCanvas = this.artCanvas.getCurrentCanvas ? this.artCanvas.getCurrentCanvas() : this.artCanvas.canvas;
    const srcW = srcCanvas.width;
    const srcH = srcCanvas.height;
    const scale = layer.scale || 1.0;

    let boxW = w * 0.45 * scale;
    let boxH = h * 0.35 * scale;

    if (layer.type === 'image' && layer.image) {
      const imgW = layer.image.naturalWidth || layer.image.width;
      const imgH = layer.image.naturalHeight || layer.image.height;
      const mode = layer.fitMode || 'contain';

      if (mode === 'tile') {
        boxW = w * 0.94;
        boxH = h * 0.94;
      } else if (mode === 'stretch') {
        boxW = w * scale;
        boxH = h * scale;
      } else {
        const refScale = mode === 'cover' ? Math.max(srcW / imgW, srcH / imgH) : Math.min(srcW / imgW, srcH / imgH);
        boxW = ((imgW * refScale * scale) / srcW) * w;
        boxH = ((imgH * refScale * scale) / srcH) * h;
      }
    } else if (layer.type === 'text') {
      const baseSize = Math.min(w, h) * 0.11 * ((layer.fontSize || 100) / 100) * scale;
      const lines = String(layer.text || 'Texto').split('\n');
      const maxLen = Math.max(...lines.map((l) => l.length), 3);
      boxW = Math.max(48, maxLen * baseSize * 0.62);
      boxH = Math.max(28, lines.length * baseSize * 1.25);
    }

    const cx = w * 0.5 + (layer.offsetX || 0) * w;
    const cy = h * 0.5 + (layer.offsetY || 0) * h;
    return { cx, cy, boxW, boxH, rotation: layer.rotation || 0 };
  }

  _getHandlePoints(box) {
    const hw = box.boxW * 0.5;
    const hh = box.boxH * 0.5;
    const rad = (box.rotation * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const corners = [
      { x: -hw, y: -hh },
      { x: hw, y: -hh },
      { x: hw, y: hh },
      { x: -hw, y: hh }
    ];
    return corners.map((c) => ({
      x: box.cx + c.x * cos - c.y * sin,
      y: box.cy + c.x * sin + c.y * cos
    }));
  }

  draw() {
    const w = this.canvas.width;
    const h = this.canvas.height;
    const ctx = this.ctx;

    ctx.clearRect(0, 0, w, h);

    // Se a base for transparente, desenha xadrez sutil atrás
    if (this.artCanvas.bg.mode === 'none' && this.artCanvas.baseColor === 'transparent') {
      const sz = 14;
      for (let y = 0; y < h; y += sz) {
        for (let x = 0; x < w; x += sz) {
          ctx.fillStyle = ((x / sz + y / sz) % 2 === 0) ? '#f1f5f9' : '#e2e8f0';
          ctx.fillRect(x, y, sz, sz);
        }
      }
    }

    // Copia a arte composta exata do lado ativo
    const srcCanvas = this.artCanvas.getCurrentCanvas ? this.artCanvas.getCurrentCanvas() : this.artCanvas.canvas;
    ctx.drawImage(srcCanvas, 0, 0, w, h);

    // Guia visual da frente visível (ESQUERDO / CENTRO / DIREITO) alinhada a 1/4, 1/2 e 3/4 da silhueta
    const spec = this.artCanvas.productSpec;
    if (spec && (spec.id === 'caneca' || spec.id === 'garrafa')) {
      const outerR = spec.geometry && spec.geometry.outerR ? spec.geometry.outerR : (spec.id === 'garrafa' ? 0.35 : 0.41);
      const circMm = Math.PI * (outerR * 2 * 100);
      const arcLength = spec.id === 'garrafa'
        ? Math.PI * 2
        : Math.min(Math.PI * 1.96, (spec.artWidthMm / circMm) * Math.PI * 2);
      // Centro das faixas ESQUERDO/DIREITO = exatamente o mesmo offsetX dos botões Lado esq./dir.
      const sideOffsetFrac = this.getZoneSideFrac
        ? this.getZoneSideFrac(spec)
        : Math.min(0.22, (Math.PI / 6) / Math.max(0.5, arcLength));
      const thirdW = w * sideOffsetFrac;
      const xT1 = w * 0.5 - thirdW * 0.5;
      const xT2 = w * 0.5 + thirdW * 0.5;
      const xLeft = w * 0.5 - thirdW * 1.5;
      const xRight = w * 0.5 + thirdW * 1.5;

      ctx.save();
      // Sombreado sutil nas laterais (lado / verso)
      ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
      ctx.fillRect(0, 0, xLeft, h);
      ctx.fillRect(xRight, 0, w - xRight, h);

      // Divisórias externas da janela frontal
      ctx.strokeStyle = 'rgba(29, 78, 216, 0.48)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      [xLeft, xRight].forEach((bx) => {
        ctx.beginPath();
        ctx.moveTo(bx, 0);
        ctx.lineTo(bx, h);
        ctx.stroke();
      });

      // Divisórias internas dos 3 terços (ESQUERDO / CENTRO / DIREITO)
      ctx.strokeStyle = 'rgba(29, 78, 216, 0.28)';
      ctx.lineWidth = 1;
      [xT1, xT2].forEach((bx) => {
        ctx.beginPath();
        ctx.moveTo(bx, 0);
        ctx.lineTo(bx, h);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Rótulos ESQUERDO / CENTRO / DIREITO sem se sobrepor e legíveis sobre arte
      const labelFont = Math.max(8, Math.min(11, Math.round(Math.min(w * 0.021, h * 0.048))));
      ctx.font = `800 ${labelFont}px sans-serif`;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';

      const pillH = labelFont + 6;
      const drawBadge = (cx, py, text, bg, fg) => {
        const tw = ctx.measureText(text).width + 8;
        ctx.fillStyle = bg;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(cx - tw * 0.5, py, tw, pillH, 999);
        else ctx.rect(cx - tw * 0.5, py, tw, pillH);
        ctx.fill();
        ctx.fillStyle = fg;
        ctx.fillText(text, cx, py + pillH * 0.5 + 0.5);
      };

      drawBadge(w * 0.5, 4, 'CENTRO', 'rgba(29, 78, 216, 0.94)', '#ffffff');
      drawBadge(w * (0.5 - sideOffsetFrac), 4 + pillH + 3, 'ESQUERDO', 'rgba(15, 23, 42, 0.86)', '#ffffff');
      drawBadge(w * (0.5 + sideOffsetFrac), 4 + pillH + 3, 'DIREITO', 'rgba(15, 23, 42, 0.86)', '#ffffff');

      const sideFont = Math.max(9, Math.min(11, Math.round(h * 0.052)));
      ctx.font = `700 ${sideFont}px sans-serif`;
      ctx.textBaseline = 'top';
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      if (xLeft > 56) ctx.fillText('lado/verso', xLeft * 0.5, 7);
      if (w - xRight > 56) ctx.fillText('lado/verso', xRight + (w - xRight) * 0.5, 7);
      ctx.restore();
    }

    // Grade leve opcional + marca de centro
    if (this.showGrid) {
      ctx.save();
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      [w / 3, (w * 2) / 3].forEach((gx) => {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      });
      [h / 3, (h * 2) / 3].forEach((gy) => {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      });

      // Cruz central
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(29, 78, 216, 0.35)';
      ctx.beginPath();
      ctx.moveTo(w * 0.5 - 10, h * 0.5);
      ctx.lineTo(w * 0.5 + 10, h * 0.5);
      ctx.moveTo(w * 0.5, h * 0.5 - 10);
      ctx.lineTo(w * 0.5, h * 0.5 + 10);
      ctx.stroke();
      ctx.restore();
    }

    // Moldura de seleção e 4 alças nos cantos da camada ativa
    const active = this.artCanvas.getActiveLayer();
    if (active) {
      const box = this._getLayerBox(active);
      ctx.save();
      ctx.translate(box.cx, box.cy);
      ctx.rotate((box.rotation * Math.PI) / 180);

      ctx.strokeStyle = '#1d4ed8';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(-box.boxW * 0.5, -box.boxH * 0.5, box.boxW, box.boxH);
      ctx.restore();

      const handles = this._getHandlePoints(box);
      handles.forEach((pt) => {
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#1d4ed8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
    }
  }

  _toCanvasCoords(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / Math.max(1, rect.width)) * this.canvas.width,
      y: ((clientY - rect.top) / Math.max(1, rect.height)) * this.canvas.height
    };
  }

  _hitTestLayer(pt) {
    for (let i = this.artCanvas.layers.length - 1; i >= 0; i--) {
      const l = this.artCanvas.layers[i];
      const box = this._getLayerBox(l);
      const dx = pt.x - box.cx;
      const dy = pt.y - box.cy;
      const rad = (-box.rotation * Math.PI) / 180;
      const lx = dx * Math.cos(rad) - dy * Math.sin(rad);
      const ly = dx * Math.sin(rad) + dy * Math.cos(rad);
      if (Math.abs(lx) <= box.boxW * 0.5 + 10 && Math.abs(ly) <= box.boxH * 0.5 + 10) {
        return l;
      }
    }
    return null;
  }

  _bindEvents() {
    this.canvas.addEventListener('pointerdown', (e) => {
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.canvas.setPointerCapture) {
        try { this.canvas.setPointerCapture(e.pointerId); } catch {}
      }

      if (this.pointers.size === 2) {
        const pts = Array.from(this.pointers.values());
        this.pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const active = this.artCanvas.getActiveLayer();
        this.pinchStartScale = active ? active.scale || 1 : 1;
        this.pinchStartFontSize = active ? active.fontSize || 100 : 100;
        this.dragMode = 'pinch';
        return;
      }

      const pt = this._toCanvasCoords(e.clientX, e.clientY);
      const active = this.artCanvas.getActiveLayer();

      // Verifica se tocou em uma alça de canto da camada ativa
      if (active) {
        const box = this._getLayerBox(active);
        const handles = this._getHandlePoints(box);
        const hitHandle = handles.some((h) => Math.hypot(pt.x - h.x, pt.y - h.y) <= 22);
        if (hitHandle) {
          this.dragMode = 'resize';
          this.resizeStartDist = Math.max(12, Math.hypot(pt.x - box.cx, pt.y - box.cy));
          this.resizeStartScale = active.scale || 1;
          this.resizeStartFontSize = active.fontSize || 100;
          return;
        }
      }

      // Hit-test para selecionar outra camada ao tocar
      const hit = this._hitTestLayer(pt);
      if (hit && hit.id !== this.artCanvas.activeLayerId) {
        this.artCanvas.setActiveLayer(hit.id);
        if (this.onSyncUi) this.onSyncUi();
      }

      if (this.artCanvas.getActiveLayer()) {
        this.dragMode = 'move';
        this.lastPos = { x: e.clientX, y: e.clientY };
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.pointers.has(e.pointerId)) return;
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      const active = this.artCanvas.getActiveLayer();
      if (!active) return;

      if (this.dragMode === 'pinch' && this.pointers.size === 2 && this.pinchStartDist > 10) {
        const pts = Array.from(this.pointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const factor = dist / this.pinchStartDist;
        if (active.type === 'text') {
          const nextSize = Math.round(Math.max(30, Math.min(300, (this.pinchStartFontSize || 100) * factor)));
          this.artCanvas.updateActiveLayer({ fontSize: nextSize });
        } else {
          const nextScale = Math.max(0.2, Math.min(2.2, this.pinchStartScale * factor));
          this.artCanvas.updateActiveLayer({ scale: nextScale });
        }
        if (this.onSyncUi) this.onSyncUi();
        return;
      }

      if (this.dragMode === 'resize') {
        const box = this._getLayerBox(active);
        const pt = this._toCanvasCoords(e.clientX, e.clientY);
        const dist = Math.max(12, Math.hypot(pt.x - box.cx, pt.y - box.cy));
        const factor = dist / this.resizeStartDist;
        if (active.type === 'text') {
          const nextSize = Math.round(Math.max(30, Math.min(300, (this.resizeStartFontSize || 100) * factor)));
          this.artCanvas.updateActiveLayer({ fontSize: nextSize });
        } else {
          const nextScale = Math.max(0.2, Math.min(2.2, this.resizeStartScale * factor));
          this.artCanvas.updateActiveLayer({ scale: nextScale });
        }
        if (this.onSyncUi) this.onSyncUi();
        return;
      }

      if (this.dragMode === 'move' && this.lastPos) {
        const rect = this.canvas.getBoundingClientRect();
        const dx = (e.clientX - this.lastPos.x) / Math.max(1, rect.width);
        const dy = (e.clientY - this.lastPos.y) / Math.max(1, rect.height);
        this.lastPos = { x: e.clientX, y: e.clientY };

        const nextX = Math.max(-0.6, Math.min(0.6, (active.offsetX || 0) + dx));
        const nextY = Math.max(-0.5, Math.min(0.5, (active.offsetY || 0) + dy));
        this.artCanvas.updateActiveLayer({ offsetX: nextX, offsetY: nextY });
        if (this.onSyncUi) this.onSyncUi();
      }
    });

    const endPtr = (e) => {
      this.pointers.delete(e.pointerId);
      if (this.pointers.size === 0) {
        this.dragMode = null;
        this.lastPos = null;
      }
    };

    this.canvas.addEventListener('pointerup', endPtr);
    this.canvas.addEventListener('pointercancel', endPtr);

    this.canvas.addEventListener('wheel', (e) => {
      const active = this.artCanvas.getActiveLayer();
      if (!active) return;
      e.preventDefault();
      if (active.type === 'text') {
        const delta = e.deltaY < 0 ? 10 : -10;
        const nextSize = Math.round(Math.max(30, Math.min(300, (active.fontSize || 100) + delta)));
        this.artCanvas.updateActiveLayer({ fontSize: nextSize });
      } else {
        const delta = e.deltaY < 0 ? 0.06 : -0.06;
        const nextScale = Math.max(0.2, Math.min(2.2, (active.scale || 1) + delta));
        this.artCanvas.updateActiveLayer({ scale: nextScale });
      }
      if (this.onSyncUi) this.onSyncUi();
    }, { passive: false });
  }
};
