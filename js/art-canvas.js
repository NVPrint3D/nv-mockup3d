/**
 * Gerencia o canvas 2D da arte aplicada ao produto, mantendo proporção real
 * e calculando a resolução efetiva (DPI) com base nas dimensões em mm.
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

    this.image = null;
    this.fileName = '';
    this.baseColor = '#ffffff';
    this.scale = 1.0;
    this.offsetX = 0; // -0.5 a +0.5
    this.offsetY = 0; // -0.5 a +0.5
    this.productSpec = null;
  }

  setProductSpec(spec, baseColor) {
    this.productSpec = spec;
    this.baseColor = baseColor || spec.defaultColor;

    // Ajusta proporção do canvas offscreen para bater com os mm reais da área de arte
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

  setImage(img, fileName) {
    this.image = img;
    this.fileName = fileName || 'arte.png';
    this.render();
  }

  clearImage() {
    this.image = null;
    this.fileName = '';
    this.render();
  }

  setTransform({ scale, offsetX, offsetY }) {
    if (typeof scale === 'number') this.scale = scale;
    if (typeof offsetX === 'number') this.offsetX = offsetX;
    if (typeof offsetY === 'number') this.offsetY = offsetY;
    this.render();
  }

  center() {
    this.scale = 1.0;
    this.offsetX = 0;
    this.offsetY = 0;
    this.render();
  }

  render() {
    const { width: w, height: h } = this.canvas;
    const ctx = this.ctx;

    // Fundo base na cor do produto (ou transparente se baseColor === 'transparent')
    if (this.baseColor === 'transparent') {
      ctx.clearRect(0, 0, w, h);
    } else {
      ctx.fillStyle = this.baseColor || '#ffffff';
      ctx.fillRect(0, 0, w, h);
    }

    if (this.image) {
      const imgW = this.image.naturalWidth || this.image.width;
      const imgH = this.image.naturalHeight || this.image.height;

      // Encaixe proporcional sem distorcer (contain no estado 100%)
      const fitScale = Math.min(w / imgW, h / imgH);
      const drawW = imgW * fitScale * this.scale;
      const drawH = imgH * fitScale * this.scale;

      const x = (w - drawW) * 0.5 + this.offsetX * w;
      const y = (h - drawH) * 0.5 + this.offsetY * h;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(this.image, x, y, drawW, drawH);
    } else {
      // Estado vazio discreto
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
  }

  getDpiReport() {
    if (!this.image || !this.productSpec) return null;

    const imgW = this.image.naturalWidth || this.image.width;
    const imgH = this.image.naturalHeight || this.image.height;

    const canvasW = this.canvas.width;
    const canvasH = this.canvas.height;
    const fitScale = Math.min(canvasW / imgW, canvasH / imgH);
    const drawnFractionW = (imgW * fitScale * this.scale) / canvasW;
    const drawnFractionH = (imgH * fitScale * this.scale) / canvasH;

    const printedWidthInches = (this.productSpec.artWidthMm * drawnFractionW) / 25.4;
    const printedHeightInches = (this.productSpec.artHeightMm * drawnFractionH) / 25.4;

    const dpiX = imgW / Math.max(0.1, printedWidthInches);
    const dpiY = imgH / Math.max(0.1, printedHeightInches);
    const effectiveDpi = Math.round(Math.min(dpiX, dpiY));

    // Verifica diferença de proporção (ex: arte deitada numa capa em pé)
    const imgRatio = imgW / imgH;
    const areaRatio = this.productSpec.artWidthMm / this.productSpec.artHeightMm;
    const ratioDiff = Math.max(imgRatio / areaRatio, areaRatio / imgRatio);
    let aspectWarning = '';
    if (ratioDiff >= 1.45) {
      if (imgRatio > 1.1 && areaRatio < 0.95) {
        aspectWarning = 'Sua arte está deitada e a capa é em pé — ela vai aparecer como faixa no meio. Você pode ajustar o tamanho ou enviar arte no formato da capa.';
      } else {
        aspectWarning = `O formato da arte é bem diferente da área do produto (${this.productSpec.artWidthMm}×${this.productSpec.artHeightMm} mm). Você pode ajustar o tamanho se quiser preencher mais.`;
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

  /**
   * Gera uma arte de exemplo nítida proporcional ao produto para demonstração rápida.
   */
  static generateSampleImage(productSpec, callback) {
    const c = document.createElement('canvas');
    const ratio = productSpec.artWidthMm / productSpec.artHeightMm;
    c.width = ratio >= 1 ? 1800 : Math.round(1800 * ratio);
    c.height = ratio >= 1 ? Math.round(1800 / ratio) : 1800;

    const ctx = c.getContext('2d');
    const w = c.width;
    const h = c.height;

    if (productSpec.id === 'camiseta') {
      // Na camiseta, fundo transparente e sem caixa retangular para assentar direto no tecido
      ctx.clearRect(0, 0, w, h);
    } else {
      // Fundo gradiente suave
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#fdf2f8');
      grad.addColorStop(0.5, '#eff6ff');
      grad.addColorStop(1, '#f0fdfa');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // Formas geométricas decorativas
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
      // Moldura interna elegante
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.16)';
      ctx.lineWidth = Math.max(3, Math.min(w, h) * 0.006);
      const pad = Math.min(w, h) * 0.06;
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
    }

    // Tipografia central (para caneca 251x95mm, posiciona frente e verso para aparecer dos dois lados da alça)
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

    if (productSpec.id === 'caneca') {
      drawBadge(w * 0.5);
    } else {
      drawBadge(w * 0.5);
    }

    const img = new Image();
    img.onload = () => callback(img, 'arte-exemplo-nv.png');
    img.src = c.toDataURL('image/png');
  }
};
