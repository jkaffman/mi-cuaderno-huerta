export const plantillasCultivos = [

  // =========================
  // 1. TOMATE
  // =========================
  {
    id: "tomate",
    nombre: "Tomate",

    descripcionBase:
      "El tomate es una planta de crecimiento rápido que produce frutos durante varios meses si recibe buena luz y riego constante.",

    impactoGeografico: {
      arida: "En zonas áridas requiere riego muy regular y protección frente al sol intenso.",
      semiArida: "En clima semiárido necesita mantener humedad constante en el suelo.",
      mediterranea: "En clima mediterráneo se adapta muy bien, evitando heladas tardías.",
      templadaHumeda: "En zonas húmedas es importante prevenir hongos.",
      friaAustral: "En zonas frías el crecimiento es más lento."
    },

    requerimientosBase: {
      luz: "Pleno sol.",
      riego: "Frecuente y constante.",
      suelo: "Rico en materia orgánica y bien drenado."
    },

    ajustesDescriptivos: {
      tipoEntorno: {
        invernadero: "En invernadero el crecimiento se acelera, pero requiere ventilación."
      },
      tipoCultivo: {
        maceta: "En maceta necesita contenedores grandes y riegos más frecuentes."
      }
    },

    duracionDiasBase: 150,
    ajustesDuracion: { friaAustral: 20, invernadero: -10 },

    riegoBaseDias: 3,
    ajustesRiego: { arida: -1, semiArida: -1, maceta: -1, arcilloso: 1 },

    tareasBase: [
      { tipo: "siembra", offsetDias: 0, critica: true },
      { tipo: "tutorado", offsetDias: 25 },
      { tipo: "fertilizacion", offsetDias: 30 },
      { tipo: "control", frecuenciaDias: 14 },
      { tipo: "cosecha", offsetDias: 150, critica: true }
    ]
  },

  // =========================
  // 2. LECHUGA
  // =========================
  {
    id: "lechuga",
    nombre: "Lechuga",

    descripcionBase:
      "La lechuga es un cultivo de ciclo corto ideal para huertas domésticas y cosechas frecuentes.",

    impactoGeografico: {
      arida: "En zonas áridas requiere riego frecuente.",
      semiArida: "En clima semiárido crece bien con riego regular.",
      mediterranea: "Prospera en primavera y otoño.",
      templadaHumeda: "Crece vigorosa, pero vigilar exceso de humedad.",
      friaAustral: "El crecimiento puede ser más lento."
    },

    requerimientosBase: {
      luz: "Sol suave o parcial.",
      riego: "Frecuente y ligero.",
      suelo: "Suelto y fértil."
    },

    ajustesDescriptivos: {},

    duracionDiasBase: 60,
    ajustesDuracion: { friaAustral: 10 },

    riegoBaseDias: 2,
    ajustesRiego: { arida: -1, maceta: -1 },

    tareasBase: [
      { tipo: "siembra", offsetDias: 0, critica: true },
      { tipo: "fertilizacion", offsetDias: 20 },
      { tipo: "control", frecuenciaDias: 10 },
      { tipo: "cosecha", offsetDias: 60, critica: true }
    ]
  },

  // =========================
  // 3. AJO
  // =========================
  {
    id: "ajo",
    nombre: "Ajo",

    descripcionBase:
      "El ajo es un cultivo de ciclo largo que se desarrolla bien en climas templados.",

    impactoGeografico: {
      arida: "En zonas áridas el riego debe ser moderado.",
      mediterranea: "Se adapta muy bien al invierno suave.",
      templadaHumeda: "Evitar exceso de humedad prolongada.",
      friaAustral: "Tolera frío, pero el ciclo puede alargarse."
    },

    requerimientosBase: {
      luz: "Pleno sol.",
      riego: "Moderado.",
      suelo: "Bien drenado."
    },

    ajustesDescriptivos: {},

    duracionDiasBase: 180,
    ajustesDuracion: { friaAustral: 20 },

    riegoBaseDias: 7,
    ajustesRiego: { arida: -1, arcilloso: 1 },

    tareasBase: [
      { tipo: "siembra", offsetDias: 0, critica: true },
      { tipo: "fertilizacion", offsetDias: 40 },
      { tipo: "control", frecuenciaDias: 21 },
      { tipo: "cosecha", offsetDias: 180, critica: true }
    ]
  },

  // =========================
  // 4. CEBOLLA
  // =========================
  {
    id: "cebolla",
    nombre: "Cebolla",
    descripcionBase:
      "La cebolla es un cultivo de ciclo medio que requiere buen drenaje y riego regular.",
    impactoGeografico: {},
    requerimientosBase: {
      luz: "Pleno sol.",
      riego: "Moderado y constante.",
      suelo: "Suelto y bien drenado."
    },
    ajustesDescriptivos: {},
    duracionDiasBase: 150,
    ajustesDuracion: {},
    riegoBaseDias: 5,
    ajustesRiego: {},
    tareasBase: [
      { tipo: "siembra", offsetDias: 0, critica: true },
      { tipo: "fertilizacion", offsetDias: 30 },
      { tipo: "control", frecuenciaDias: 15 },
      { tipo: "cosecha", offsetDias: 150, critica: true }
    ]
  },

  // =========================
  // 5. ZANAHORIA
  // =========================
  {
    id: "zanahoria",
    nombre: "Zanahoria",
    descripcionBase:
      "La zanahoria es un cultivo de raíz que necesita suelo suelto para desarrollarse correctamente.",
    impactoGeografico: {},
    requerimientosBase: {
      luz: "Pleno sol.",
      riego: "Regular.",
      suelo: "Profundo y suelto."
    },
    ajustesDescriptivos: {},
    duracionDiasBase: 90,
    ajustesDuracion: {},
    riegoBaseDias: 4,
    ajustesRiego: {},
    tareasBase: [
      { tipo: "siembra", offsetDias: 0, critica: true },
      { tipo: "control", frecuenciaDias: 15 },
      { tipo: "cosecha", offsetDias: 90, critica: true }
    ]
  },

  // =========================
  // 6. PAPA
  // =========================
  {
    id: "papa",
    nombre: "Papa",
    descripcionBase:
      "La papa es un cultivo de ciclo medio que requiere aporque para proteger los tubérculos.",
    impactoGeografico: {},
    requerimientosBase: {
      luz: "Pleno sol.",
      riego: "Regular.",
      suelo: "Suelto y profundo."
    },
    ajustesDescriptivos: {},
    duracionDiasBase: 120,
    ajustesDuracion: {},
    riegoBaseDias: 4,
    ajustesRiego: {},
    tareasBase: [
      { tipo: "siembra", offsetDias: 0, critica: true },
      { tipo: "aporque", offsetDias: 40 },
      { tipo: "aporque", offsetDias: 60 },
      { tipo: "control", frecuenciaDias: 15 },
      { tipo: "cosecha", offsetDias: 120, critica: true }
    ]
  },

  // =========================
  // 7. ESPINACA
  // =========================
  {
    id: "espinaca",
    nombre: "Espinaca",
    descripcionBase:
      "La espinaca es un cultivo de hoja de ciclo corto que prefiere temperaturas moderadas.",
    impactoGeografico: {},
    requerimientosBase: {
      luz: "Sol parcial o pleno.",
      riego: "Frecuente.",
      suelo: "Fértil y húmedo."
    },
    ajustesDescriptivos: {},
    duracionDiasBase: 50,
    ajustesDuracion: {},
    riegoBaseDias: 2,
    ajustesRiego: {},
    tareasBase: [
      { tipo: "siembra", offsetDias: 0, critica: true },
      { tipo: "control", frecuenciaDias: 10 },
      { tipo: "cosecha", offsetDias: 50, critica: true }
    ]
  },

  // =========================
  // 8. ALBAHACA
  // =========================
  {
    id: "albahaca",
    nombre: "Albahaca",
    descripcionBase:
      "La albahaca es una planta aromática sensible al frío que requiere sol y riego moderado.",
    impactoGeografico: {},
    requerimientosBase: {
      luz: "Pleno sol.",
      riego: "Regular sin encharcar.",
      suelo: "Suelto y fértil."
    },
    ajustesDescriptivos: {},
    duracionDiasBase: 90,
    ajustesDuracion: {},
    riegoBaseDias: 3,
    ajustesRiego: {},
    tareasBase: [
      { tipo: "siembra", offsetDias: 0, critica: true },
      { tipo: "poda", offsetDias: 40 },
      { tipo: "cosecha", offsetDias: 60, critica: true }
    ]
  },

  // =========================
  // 9. PEREJIL
  // =========================
  {
    id: "perejil",
    nombre: "Perejil",
    descripcionBase:
      "El perejil es una planta aromática de crecimiento moderado y fácil manejo.",
    impactoGeografico: {},
    requerimientosBase: {
      luz: "Sol parcial o pleno.",
      riego: "Regular.",
      suelo: "Fértil y húmedo."
    },
    ajustesDescriptivos: {},
    duracionDiasBase: 80,
    ajustesDuracion: {},
    riegoBaseDias: 3,
    ajustesRiego: {},
    tareasBase: [
      { tipo: "siembra", offsetDias: 0, critica: true },
      { tipo: "cosecha", offsetDias: 80, critica: true }
    ]
  },

  // =========================
  // 10. AJÍ
  // =========================
  {
    id: "aji",
    nombre: "Ají",
    descripcionBase:
      "El ají es una planta de ciclo largo que necesita calor y buena exposición solar.",
    impactoGeografico: {
      friaAustral: "En zonas frías conviene cultivarlo en invernadero."
    },
    requerimientosBase: {
      luz: "Pleno sol.",
      riego: "Moderado y constante.",
      suelo: "Rico y bien drenado."
    },
    ajustesDescriptivos: {},
    duracionDiasBase: 160,
    ajustesDuracion: { friaAustral: 20 },
    riegoBaseDias: 4,
    ajustesRiego: { arida: -1 },
    tareasBase: [
      { tipo: "siembra", offsetDias: 0, critica: true },
      { tipo: "fertilizacion", offsetDias: 30 },
      { tipo: "control", frecuenciaDias: 15 },
      { tipo: "cosecha", offsetDias: 160, critica: true }
    ]
  }

];
