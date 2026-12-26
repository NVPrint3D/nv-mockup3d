/**
 * Registro central de produtos do NV Mockup 3D.
 * Estrutura pronta para adicionar novos produtos (garrafa/squeeze, camiseta, chaveiro) futuramente.
 */
window.NV_PRODUCTS = {
  activeOrder: ['caneca', 'agenda', 'caderneta', 'garrafa', 'camiseta', 'chaveiro'],

  catalog: {
    caneca: {
      id: 'caneca',
      name: 'Caneca 325 ml',
      shortName: 'Caneca 325 ml',
      artWidthMm: 251,
      artHeightMm: 95,
      recommendedDpi: 150,
      idealDpi: 300,
      infoText: 'Cerâmica 325 ml com brilho realista. Área útil: 251 × 95 mm enrolada no corpo, com vão natural próximo à alça.',
      hasBinding: false,
      hasMugInterior: true,
      hasMugModels: true,
      defaultModel: 'masterprint',
      modelOrder: ['masterprint', 'deko', 'coracao', 'colorida', 'magica', 'xicara', 'chopp', 'colher'],
      // Medidas e geometria de cada modelo de caneca (fácil de ajustar pelo Marco)
      models: {
        masterprint: {
          id: 'masterprint',
          name: 'Masterprint 325 ml',
          shortName: 'Masterprint',
          artWidthMm: 251,
          artHeightMm: 95,
          recommendedDpi: 150,
          idealDpi: 300,
          infoText: 'Masterprint 325 ml — cerâmica clássica com brilho realista. Área útil: 251 × 95 mm.',
          hasMugInterior: true,
          hasMagicToggle: false,
          geometry: { outerR: 0.41, innerR: 0.368, height: 0.95, handleType: 'classic' },
          cameraPos: [0.15, 0.60, 2.75],
          cameraTarget: [0.06, 0.48, 0]
        },
        deko: {
          id: 'deko',
          name: 'Deko 325 ml',
          shortName: 'Deko 325 ml',
          artWidthMm: 245,
          artHeightMm: 98,
          recommendedDpi: 150,
          idealDpi: 300,
          infoText: 'Deko 325 ml — corpo levemente mais alto e estreito. Área útil: 245 × 98 mm.',
          hasMugInterior: true,
          hasMagicToggle: false,
          geometry: { outerR: 0.39, innerR: 0.35, height: 0.98, handleType: 'classic' },
          cameraPos: [0.15, 0.62, 2.80],
          cameraTarget: [0.06, 0.49, 0]
        },
        coracao: {
          id: 'coracao',
          name: 'Alça coração 325 ml',
          shortName: 'Alça coração',
          artWidthMm: 251,
          artHeightMm: 95,
          recommendedDpi: 150,
          idealDpi: 300,
          infoText: 'Caneca 325 ml com alça em formato de coração. Área útil: 251 × 95 mm.',
          hasMugInterior: true,
          hasMagicToggle: false,
          geometry: { outerR: 0.41, innerR: 0.368, height: 0.95, handleType: 'heart' },
          cameraPos: [0.18, 0.60, 2.85],
          cameraTarget: [0.08, 0.48, 0]
        },
        colorida: {
          id: 'colorida',
          name: 'Interior e alça coloridos 325 ml',
          shortName: 'Interior colorido',
          artWidthMm: 251,
          artHeightMm: 95,
          recommendedDpi: 150,
          idealDpi: 300,
          infoText: 'Corpo externo branco com interior e alça coloridos na cor escolhida. Área útil: 251 × 95 mm.',
          hasMugInterior: false,
          hasMagicToggle: false,
          forceColoredInterior: true,
          geometry: { outerR: 0.41, innerR: 0.368, height: 0.95, handleType: 'classic', whiteOuter: true },
          cameraPos: [0.15, 0.60, 2.75],
          cameraTarget: [0.06, 0.48, 0]
        },
        magica: {
          id: 'magica',
          name: 'Mágica preta 325 ml',
          shortName: 'Mágica preta',
          artWidthMm: 251,
          artHeightMm: 95,
          recommendedDpi: 150,
          idealDpi: 300,
          infoText: 'Caneca mágica preta fosca: fria esconde a estampa, quente revela sua arte! Área útil: 251 × 95 mm.',
          hasMugInterior: false,
          hasMagicToggle: true,
          hideColorSwatches: true,
          geometry: { outerR: 0.41, innerR: 0.368, height: 0.95, handleType: 'classic', magic: true },
          cameraPos: [0.15, 0.60, 2.75],
          cameraTarget: [0.06, 0.48, 0]
        },
        xicara: {
          id: 'xicara',
          name: 'Xícara 180 ml',
          shortName: 'Xícara 180 ml',
          artWidthMm: 200,
          artHeightMm: 70,
          recommendedDpi: 150,
          idealDpi: 300,
          infoText: 'Xícara 180 ml com pires de cerâmica. Área útil: 200 × 70 mm.',
          hasMugInterior: true,
          hasMagicToggle: false,
          geometry: { outerR: 0.34, innerR: 0.304, height: 0.70, handleType: 'classic', saucer: true },
          cameraPos: [0.15, 0.56, 2.55],
          cameraTarget: [0.05, 0.37, 0]
        },
        chopp: {
          id: 'chopp',
          name: 'Chopp vidro 475 ml',
          shortName: 'Chopp vidro',
          artWidthMm: 260,
          artHeightMm: 110,
          recommendedDpi: 150,
          idealDpi: 300,
          infoText: 'Caneca de chopp vidro jateado/transparente 475 ml com alça robusta e fundo grosso. Área útil: 260 × 110 mm.',
          hasMugInterior: false,
          hasMagicToggle: false,
          hideColorSwatches: true,
          geometry: { outerR: 0.43, innerR: 0.378, height: 1.24, handleType: 'robust', glass: true },
          cameraPos: [0.18, 0.74, 3.15],
          cameraTarget: [0.06, 0.62, 0]
        },
        colher: {
          id: 'colher',
          name: 'Com colher 325 ml',
          shortName: 'Com colher',
          artWidthMm: 251,
          artHeightMm: 95,
          recommendedDpi: 150,
          idealDpi: 300,
          infoText: 'Caneca 325 ml com colher encaixada na alça. Área útil: 251 × 95 mm.',
          hasMugInterior: true,
          hasMagicToggle: false,
          geometry: { outerR: 0.41, innerR: 0.368, height: 0.95, handleType: 'classic', spoon: true },
          cameraPos: [0.18, 0.64, 2.85],
          cameraTarget: [0.08, 0.50, 0]
        }
      },
      defaultColor: '#ffffff',
      colors: [
        { name: 'Branca', hex: '#ffffff' },
        { name: 'Preta', hex: '#1e293b' },
        { name: 'Rosa Bebê', hex: '#fbcfe8' },
        { name: 'Azul Bebê', hex: '#bae6fd' },
        { name: 'Vermelha', hex: '#dc2626' },
        { name: 'Amarela', hex: '#facc15' }
      ],
      cameraPos: [0.15, 0.60, 2.75],
      cameraTarget: [0.06, 0.48, 0]
    },

    agenda: {
      id: 'agenda',
      name: 'Agenda / Caderno A5',
      shortName: 'Agenda A5',
      artWidthMm: 148,
      artHeightMm: 210,
      recommendedDpi: 150,
      idealDpi: 300,
      infoText: 'Capa dura A5 com acabamento fosco. Área de arte frontal: 148 × 210 mm. Escolha entre Espiral (Wire-O) ou Costura.',
      hasBinding: true,
      hasBackCover: true,
      hasMugInterior: false,
      defaultColor: '#111318',
      colors: [
        { name: 'Preto', hex: '#111318' },
        { name: 'Branco', hex: '#f8fafc' },
        { name: 'Rosa', hex: '#f472b6' },
        { name: 'Azul Marinho', hex: '#172e6e' },
        { name: 'Verde Sálvia', hex: '#3f6a5e' },
        { name: 'Kraft', hex: '#b68d65' }
      ],
      specs: {
        coverW: 1.54,
        coverH: 2.15,
        coverThick: 0.025,
        pageThick: 0.14,
        spiralCount: 18,
        spiralRadius: 0.115
      },
      cameraPos: [0.72, 1.32, 4.2],
      cameraTarget: [0, 1.08, 0]
    },

    caderneta: {
      id: 'caderneta',
      name: 'Caderneta',
      shortName: 'Caderneta',
      artWidthMm: 100,
      artHeightMm: 143,
      recommendedDpi: 150,
      idealDpi: 300,
      infoText: 'Caderneta compacta de capa dura fosca. Área de arte frontal: 100 × 143 mm. Escolha entre Espiral (Wire-O) ou Costura.',
      hasBinding: true,
      hasBackCover: true,
      hasMugInterior: false,
      defaultColor: '#172e6e',
      colors: [
        { name: 'Azul Marinho', hex: '#172e6e' },
        { name: 'Preto', hex: '#111318' },
        { name: 'Branco', hex: '#f8fafc' },
        { name: 'Rosa', hex: '#f472b6' },
        { name: 'Verde Sálvia', hex: '#3f6a5e' },
        { name: 'Kraft', hex: '#b68d65' }
      ],
      specs: {
        coverW: 1.05,
        coverH: 1.48,
        coverThick: 0.022,
        pageThick: 0.10,
        spiralCount: 13,
        spiralRadius: 0.09
      },
      cameraPos: [0.55, 0.95, 3.05],
      cameraTarget: [0, 0.75, 0]
    },

    garrafa: {
      id: 'garrafa',
      name: 'Garrafa / Squeeze 500 ml',
      shortName: 'Garrafa 500 ml',
      artWidthMm: 200,
      artHeightMm: 100,
      recommendedDpi: 150,
      idealDpi: 300,
      infoText: 'Squeeze esportivo 500 ml com tampa rosqueável e bico. Área de arte enrolada: 200 × 100 mm.',
      hasBinding: false,
      hasMugInterior: false,
      defaultColor: '#f8fafc',
      colors: [
        { name: 'Branco', hex: '#f8fafc' },
        { name: 'Preto', hex: '#111318' },
        { name: 'Azul', hex: '#1d4ed8' },
        { name: 'Vermelho', hex: '#dc2626' },
        { name: 'Verde', hex: '#15803d' }
      ],
      cameraPos: [0.083, 1.15, 4.15],
      cameraTarget: [0, 1.02, 0]
    },

    camiseta: {
      id: 'camiseta',
      name: 'Camiseta Básica',
      shortName: 'Camiseta',
      artWidthMm: 250,
      artHeightMm: 300,
      recommendedDpi: 150,
      idealDpi: 300,
      infoText: 'Camiseta básica de malha fosca com gola redonda. Área de arte no peito: 250 × 300 mm.',
      hasBinding: false,
      hasMugInterior: false,
      defaultColor: '#f8fafc',
      colors: [
        { name: 'Branco', hex: '#f8fafc' },
        { name: 'Preto', hex: '#111318' },
        { name: 'Azul-Marinho', hex: '#172e6e' },
        { name: 'Vermelho', hex: '#dc2626' },
        { name: 'Cinza Mescla', hex: '#94a3b8' }
      ],
      cameraPos: [0.18, 1.25, 4.35],
      cameraTarget: [0, 1.15, 0]
    },

    chaveiro: {
      id: 'chaveiro',
      name: 'Chaveiro Acrílico',
      shortName: 'Chaveiro',
      artWidthMm: 60,
      artHeightMm: 40,
      recommendedDpi: 150,
      idealDpi: 300,
      infoText: 'Chaveiro retangular de acrílico com argola metálica. Área de arte frontal: 60 × 40 mm.',
      hasBinding: false,
      hasMugInterior: false,
      defaultColor: '#f8fafc',
      colors: [
        { name: 'Branco', hex: '#f8fafc' },
        { name: 'Preto', hex: '#111318' },
        { name: 'Transparente', hex: 'transparent' },
        { name: 'Azul', hex: '#1d4ed8' },
        { name: 'Rosa', hex: '#f472b6' }
      ],
      cameraPos: [0.18, 1.0, 3.25],
      cameraTarget: [0, 0.90, 0]
    }
  }
};
