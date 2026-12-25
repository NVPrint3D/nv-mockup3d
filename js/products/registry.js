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
      cameraPos: [0.22, 1.15, 4.15],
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
