import { iniciarDB, obtenerCultivos, guardarCultivo } from "./storage.js";
import { plantillasCultivos } from "./plantillasCultivos.js";
import { generarCultivoDesdePlantilla } from "./motorCalendario.js";

let cultivos = [];
let vistaActual = "portada";
let cultivoSeleccionado = null;
let modoVistaTareas = "fecha";

let perfilGlobal = {
  zonaClimatica: "mediterranea",
  tipoEntorno: "exterior",
  tipoCultivo: "maceta",
  tipoSustrato: "arcilloso",
  exposicionSolar: "pleno"
};

export async function iniciarApp() {
  await iniciarDB();
  cultivos = await obtenerCultivos();
  render();
}

function render() {
  function renderPestanas() {
  const cont = document.getElementById("pestanas");
  if (!cont) return;

  const activos = cultivos.filter(c => c.estado === "activo");

  let html = "";

  if (vistaActual !== "portada") {
    html += `<div class="pestana" onclick="irPortada()">Portada</div>`;
  }

  activos.forEach(c => {
    if (vistaActual === "cultivo" && c.id === cultivoSeleccionado) return;
    html += `<div class="pestana" onclick="irCultivo('${c.id}')">${c.nombre}</div>`;
  });

  if (vistaActual !== "tareas")
    html += `<div class="pestana" onclick="irTareas()">Tareas</div>`;

  if (vistaActual !== "historial")
    html += `<div class="pestana" onclick="irHistorial()">Historial</div>`;

  if (vistaActual !== "nuevo")
    html += `<div class="pestana" onclick="irNuevo()">+ Nuevo</div>`;

  if (vistaActual !== "configuracion")
    html += `<div class="pestana" onclick="irConfiguracion()">⚙ Config</div>`;

  cont.innerHTML = html;
}
  const app = document.getElementById("app");

  app.innerHTML = `
    <div class="cuaderno">
      <div class="espiral"></div>
      <div class="portada">
        <div id="contenido"></div>
        <div class="pestanas" id="pestanas"></div>
      </div>
    </div>
  `;

  renderContenido();
  renderPestanas();
}

/* =========================
   CONTENIDO
========================= */

function renderContenido() {
  const cont = document.getElementById("contenido");

  if (vistaActual === "portada") {
    cont.innerHTML = `
      <h1>Mi Cuaderno de Huerta 🌱</h1>
      <div class="ilustracion">🪴 🌿 🚿 🪓</div>
    `;
    return;
  }

  if (vistaActual === "cultivo") {
    const cultivo = cultivos.find(c => c.id === cultivoSeleccionado);
    if (!cultivo) return;

    const esArchivado = cultivo.estado === "archivado";

    let tareasPendientes = [];
    let tareasRealizadas = [];

    cultivo.tareas.forEach(t => {

      if (!t.recurrente) {
        if (t.estado === "pendiente") {
          tareasPendientes.push({
            fecha: t.fechaProgramada,
            tipo: t.descripcion || t.tipo,
            cultivoId: cultivo.id,
            tareaId: t.id,
            origen: t.origen || "motor",
            recurrente: false
          });
        } else {
          tareasRealizadas.push({
            fecha: t.fechaProgramada,
            tipo: t.descripcion || t.tipo,
            cultivoId: cultivo.id,
            tareaId: t.id,
            recurrente: false
          });
        }
      }

      if (t.recurrente) {
        tareasPendientes.push({
          fecha: t.fechaProxima,
          tipo: t.descripcion || t.tipo,
          cultivoId: cultivo.id,
          tareaId: t.id,
          recurrente: true
        });

        t.historial.forEach(h => {
          tareasRealizadas.push({
            fecha: h.fecha,
            tipo: t.descripcion || t.tipo,
            cultivoId: cultivo.id,
            tareaId: t.id,
            fechaOriginal: h.fecha,
            recurrente: true
          });
        });
      }

    });

    tareasPendientes.sort((a,b)=> new Date(a.fecha)-new Date(b.fecha));
    tareasRealizadas.sort((a,b)=> new Date(a.fecha)-new Date(b.fecha));

    cont.innerHTML = `
      <h1>${cultivo.nombre}</h1>

      ${!esArchivado ? `
        <button onclick="archivarCultivo('${cultivo.id}')">Archivar cultivo</button>
      ` : `<p><em>Cultivo archivado (solo lectura)</em></p>`}

      <p><strong>Siembra:</strong> ${new Date(cultivo.fechaSiembra).toLocaleDateString()}</p>
      <p><strong>Cosecha estimada:</strong> ${new Date(cultivo.fechaEstimadaCosecha).toLocaleDateString()}</p>

      <hr>

      <h3>Próximas tareas</h3>

      ${!esArchivado ? `
        <button onclick="mostrarFormularioNuevaTarea('${cultivo.id}')">➕ Nueva tarea</button>
      ` : ""}

      ${
        tareasPendientes.length
          ? `
            <table border="1" cellpadding="5" cellspacing="0">
              <tr><th>Fecha</th><th>Tarea</th>${!esArchivado ? "<th>Acciones</th>" : ""}</tr>
              ${tareasPendientes.map(t => `
                <tr>
                  <td>${new Date(t.fecha).toLocaleDateString()}</td>
                  <td>${t.tipo}</td>
                  ${!esArchivado ? `
                  <td>
                    <button onclick="marcarHecha('${t.cultivoId}','${t.tareaId}')">Confirmar</button>
                    <button onclick="editarFechaTarea('${t.cultivoId}','${t.tareaId}')">✏️</button>
                    ${t.origen === "usuario" ? `
                      <button onclick="eliminarTarea('${t.cultivoId}','${t.tareaId}')">🗑️</button>
                    ` : ""}
                  </td>` : ""}
                </tr>
              `).join("")}
            </table>
          `
          : "<p>No hay tareas pendientes.</p>"
      }

      <hr>

      <h3>Bitácora</h3>

      ${
        tareasRealizadas.length
          ? `
            <table border="1" cellpadding="5" cellspacing="0">
              <tr><th>Fecha</th><th>Tarea</th>${!esArchivado ? "<th>Acción</th>" : ""}</tr>
              ${tareasRealizadas.map(t => `
                <tr>
                  <td>${new Date(t.fecha).toLocaleDateString()}</td>
                  <td>${t.tipo}</td>
                  ${!esArchivado ? `
                    <td>
                      <button onclick="revertirTarea('${t.cultivoId}','${t.tareaId}','${t.fechaOriginal || ""}')">
                        Revertir
                      </button>
                    </td>
                  ` : ""}
                </tr>
              `).join("")}
            </table>
          `
          : "<p>Aún no hay tareas registradas.</p>"
      }
    `;
    return;
  }

  if (vistaActual === "tareas") {
    renderAgenda(cont, false);
    return;
  }

  if (vistaActual === "historial") {
    renderAgenda(cont, true);
    return;
  }

  if (vistaActual === "nuevo") {
    renderFormularioNuevo(cont);
    return;
  }

  if (vistaActual === "configuracion") {
    cont.innerHTML = `<h1>Configuración</h1>`;
    return;
  }
}

/* =========================
   NUEVAS FUNCIONES
========================= */

window.mostrarFormularioNuevaTarea = function(cultivoId) {
  const descripcion = prompt("Descripción de la tarea:");
  if (!descripcion) return;

  const fecha = prompt("Fecha (YYYY-MM-DD):");
  if (!fecha) return;

  agregarTareaManual(cultivoId, descripcion, fecha);
};

async function agregarTareaManual(cultivoId, descripcion, fecha) {
  const cultivo = cultivos.find(c => c.id === cultivoId);
  if (!cultivo) return;

  const nuevaTarea = {
    id: crypto.randomUUID(),
    tipo: "manual",
    descripcion,
    fechaProgramada: new Date(fecha).toISOString(),
    recurrente: false,
    historial: [],
    estado: "pendiente",
    critica: false,
    origen: "usuario"
  };

  cultivo.tareas.push(nuevaTarea);

  await guardarCultivo(cultivo);
  cultivos = await obtenerCultivos();
  render();
}

window.editarFechaTarea = async function(cultivoId, tareaId) {
  const cultivo = cultivos.find(c => c.id === cultivoId);
  if (!cultivo) return;

  const tarea = cultivo.tareas.find(t => t.id === tareaId);
  if (!tarea || tarea.estado === "realizada") return;

  const nuevaFecha = prompt("Nueva fecha (YYYY-MM-DD):");
  if (!nuevaFecha) return;

  if (tarea.recurrente) {
    tarea.fechaProxima = new Date(nuevaFecha).toISOString();
  } else {
    tarea.fechaProgramada = new Date(nuevaFecha).toISOString();
  }

  await guardarCultivo(cultivo);
  cultivos = await obtenerCultivos();
  render();
};

window.eliminarTarea = async function(cultivoId, tareaId) {
  if (!confirm("¿Eliminar esta tarea manual?")) return;

  const cultivo = cultivos.find(c => c.id === cultivoId);
  if (!cultivo) return;

  cultivo.tareas = cultivo.tareas.filter(t => t.id !== tareaId);

  await guardarCultivo(cultivo);
  cultivos = await obtenerCultivos();
  render();
};
