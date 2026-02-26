export function generarCultivoDesdePlantilla(plantilla, perfil, fechaSiembra) {

  const fechaInicio = new Date(fechaSiembra);

  // =============================
  // 1️⃣ Calcular duración ajustada
  // =============================

  let duracion = plantilla.duracionDiasBase;

  if (plantilla.ajustesDuracion) {
    if (perfil.zonaClimatica && plantilla.ajustesDuracion[perfil.zonaClimatica]) {
      duracion += plantilla.ajustesDuracion[perfil.zonaClimatica];
    }
    if (perfil.tipoEntorno && plantilla.ajustesDuracion[perfil.tipoEntorno]) {
      duracion += plantilla.ajustesDuracion[perfil.tipoEntorno];
    }
  }

  const fechaCosecha = new Date(fechaInicio);
  fechaCosecha.setDate(fechaCosecha.getDate() + duracion);

  // =============================
  // 2️⃣ Calcular frecuencia riego ajustada
  // =============================

  let frecuenciaRiego = plantilla.riegoBaseDias;

  if (plantilla.ajustesRiego) {
    Object.keys(plantilla.ajustesRiego).forEach(condicion => {
      if (
        perfil.zonaClimatica === condicion ||
        perfil.tipoCultivo === condicion ||
        perfil.tipoSustrato === condicion ||
        perfil.tipoEntorno === condicion
      ) {
        frecuenciaRiego += plantilla.ajustesRiego[condicion];
      }
    });
  }

  if (frecuenciaRiego < 1) frecuenciaRiego = 1;

  // =============================
  // 3️⃣ Construir descripción final
  // =============================

  let descripcionFinal = plantilla.descripcionBase;

  if (plantilla.impactoGeografico && perfil.zonaClimatica) {
    if (plantilla.impactoGeografico[perfil.zonaClimatica]) {
      descripcionFinal += " " + plantilla.impactoGeografico[perfil.zonaClimatica];
    }
  }

  let recomendaciones = [];

  if (plantilla.ajustesDescriptivos) {
    Object.keys(plantilla.ajustesDescriptivos).forEach(categoria => {
      const valorPerfil = perfil[categoria];
      if (
        valorPerfil &&
        plantilla.ajustesDescriptivos[categoria][valorPerfil]
      ) {
        recomendaciones.push(
          plantilla.ajustesDescriptivos[categoria][valorPerfil]
        );
      }
    });
  }

  // =============================
  // 4️⃣ Generar tareas iniciales
  // =============================

  let tareas = [];

  plantilla.tareasBase.forEach(tarea => {

    // ---- Tarea NO recurrente ----
    if (tarea.offsetDias !== undefined) {
      const fecha = new Date(fechaInicio);
      fecha.setDate(fecha.getDate() + tarea.offsetDias);

      tareas.push({
        id: crypto.randomUUID(),
        tipo: tarea.tipo,
        fechaProgramada: fecha,
        recurrente: false,
        estado: "pendiente",
        critica: tarea.critica || false,
        origen: "plantilla"
      });
    }

    // ---- Tarea recurrente ----
    if (tarea.frecuenciaDias !== undefined) {
      const fecha = new Date(fechaInicio);

      tareas.push({
        id: crypto.randomUUID(),
        tipo: tarea.tipo,
        recurrente: true,
        frecuenciaDias: tarea.frecuenciaDias === "riego"
          ? frecuenciaRiego
          : tarea.frecuenciaDias,
        fechaProxima: fecha,
        historial: [],
        estado: "activa",
        critica: false,
        origen: "plantilla"
      });
    }

  });

  // =============================
  // 5️⃣ Retornar objeto cultivo
  // =============================

  return {
    nombre: plantilla.nombre,
    fechaSiembra: fechaInicio,
    fechaEstimadaCosecha: fechaCosecha,
    estado: "activo",
    descripcionFinal,
    requerimientosBase: plantilla.requerimientosBase,
    recomendacionesEntorno: recomendaciones,
    tareas
  };

}