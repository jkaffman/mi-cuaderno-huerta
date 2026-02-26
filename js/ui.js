import { iniciarDB, obtenerCultivos, guardarCultivo } from "./storage.js";
import { plantillasCultivos } from "./plantillasCultivos.js";
import { generarCultivoDesdePlantilla } from "./motorCalendario.js";

let cultivos = [];
let vistaActual = "portada";
let cultivoSeleccionado = null;
let modoVistaTareas = "fecha"; // fecha | cultivo | tipo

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
   CONTENIDO PRINCIPAL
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
    const esArchivado = cultivo.estado === "archivado";
    if (!cultivo) return;

    let tareasPendientes = [];
    let tareasRealizadas = [];

    cultivo.tareas.forEach(t => {

      if (!t.recurrente) {
        if (t.estado === "pendiente") {
  tareasPendientes.push({
    fecha: t.fechaProgramada,
    tipo: t.tipo,
    cultivoId: cultivo.id,
    tareaId: t.id
  });
}
                 else {
          tareasRealizadas.push({
            fecha: t.fechaProgramada,
            tipo: t.tipo,
            cultivoId: cultivo.id,
            tareaId: t.id,
            recurrente: false
          });
        }
      }

      if (t.recurrente) {
        tareasPendientes.push({
  fecha: t.fechaProxima,
  tipo: t.tipo,
  cultivoId: cultivo.id,
  tareaId: t.id
});

        t.historial.forEach(h => {
  tareasRealizadas.push({
    fecha: h.fecha,
    tipo: t.tipo,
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

${cultivo.estado !== "archivado" ? `
<button onclick="archivarCultivo('${cultivo.id}')" style="margin-bottom:10px;">
  Archivar cultivo
</button>
` : `
<p><em>Cultivo archivado (solo lectura)</em></p>
`}

<p><strong>Siembra:</strong> ${new Date(cultivo.fechaSiembra).toLocaleDateString()}</p>
<p><strong>Cosecha estimada:</strong> ${new Date(cultivo.fechaEstimadaCosecha).toLocaleDateString()}</p>

<hr>

      <h3>Descripción</h3>
      <p>${cultivo.descripcionFinal}</p>

      <hr>

      <h3>Próximas tareas</h3>
      ${
        tareasPendientes.length
          ? `
            <table border="1" cellpadding="5" cellspacing="0">
<tr><th>Fecha</th><th>Tarea</th>${cultivo.estado !== "archivado" ? "<th>Acción</th>" : ""}</tr>
${tareasPendientes.map(t => `
  <tr>
    <td>${new Date(t.fecha).toLocaleDateString()}</td>
    <td>${t.tipo}</td>
    ${cultivo.estado !== "archivado" ? `
      <td>
        <button onclick="marcarHecha('${t.cultivoId}','${t.tareaId}')">
          Confirmar
        </button>
      </td>
    ` : ""}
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
<tr><th>Fecha</th><th>Tarea</th>${cultivo.estado !== "archivado" ? "<th>Acción</th>" : ""}</tr>
${tareasRealizadas.map(t => `
  <tr>
    <td>${new Date(t.fecha).toLocaleDateString()}</td>
    <td>${t.tipo}</td>
    ${cultivo.estado !== "archivado" ? `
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
  cont.innerHTML = `
    <h1>Configuración</h1>
    <p>Aquí podrás editar zona climática, tipo de suelo, etc.</p>

    <hr>
    <h3 style="color:#b00020;">Zona de riesgo</h3>

    <button 
      onclick="restablecerApp()" 
      style="
        background:#b00020;
        color:white;
        padding:10px;
        border:none;
        border-radius:6px;
        cursor:pointer;
      ">
      ⚠ Restablecer cuaderno completo
    </button>

    <p style="font-size:0.9em; color:#666;">
      Esta acción eliminará todos los cultivos, tareas e historial almacenados en este dispositivo.
    </p>
  `;
  return;
}
}

/* =========================
   PESTAÑAS LATERALES
========================= */

function renderPestanas() {
  const cont = document.getElementById("pestanas");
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

/* =========================
   AGENDA
========================= */

function extraerTareas(esHistorial) {
  let lista = [];

  cultivos
  .filter(c => c.estado === "activo")
  .forEach(c => {
    c.tareas.forEach(t => {

      if (!t.recurrente) {
  if (esHistorial && t.estado !== "realizada") return;
  if (!esHistorial && t.estado === "realizada") return;

  lista.push({
    fecha: t.fechaProgramada,
    cultivo: c.nombre,
    tipo: t.tipo,
    cultivoId: c.id,
    tareaId: t.id,
    fechaOriginal: t.fechaProgramada,
    tareaRef: t
  });
}

      if (t.recurrente) {
        if (esHistorial) {
          t.historial.forEach(f => {
  lista.push({
    fecha: f.fecha,
    cultivo: c.nombre,
    tipo: t.tipo,
    cultivoId: c.id,
    tareaId: t.id,
    fechaOriginal: f.fecha
  });
});

        } else {
          lista.push({
            fecha: t.fechaProxima,
            cultivo: c.nombre,
            tipo: t.tipo,
            cultivoId: c.id,
            tareaRef: t
          });
        }
      }

    });
  });

  return lista;
}

function renderAgenda(cont, esHistorial) {
  const tareas = extraerTareas(esHistorial);

  if (!tareas.length) {
    cont.innerHTML = "<h2>No hay tareas.</h2>";
    return;
  }

  let html = `<h2>${esHistorial ? "Historial" : "Tareas Pendientes"}</h2>`;


  if (modoVistaTareas === "fecha") {
    tareas.sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
    tareas.forEach(t => html += filaTarea(t, esHistorial));
  }

  if (modoVistaTareas === "cultivo") {
    const grupos = agruparPor(tareas, "cultivo");
    Object.keys(grupos).forEach(g => {
      html += `<h3>--- ${g} ---</h3>`;
      grupos[g].forEach(t => html += filaTarea(t, esHistorial));
    });
  }

  if (modoVistaTareas === "tipo") {
    const grupos = agruparPor(tareas, "tipo");
    Object.keys(grupos).forEach(g => {
      html += `<h3>--- ${g} ---</h3>`;
      grupos[g].forEach(t => html += filaTarea(t, esHistorial));
    });
  }

  html += renderBotonesOrden();
if (esHistorial) {

  const archivados = cultivos.filter(c => c.estado === "archivado");

  if (archivados.length) {
    html += `<hr><h3>Cultivos archivados</h3><ul>`;

    archivados.forEach(c => {
      html += `
        <li>
          <a href="#" onclick="verArchivado('${c.id}')">
            ${c.nombre}
          </a>
        </li>
      `;
    });

    html += `</ul>`;
  }
}
  cont.innerHTML = html;
}

function filaTarea(t, esHistorial) {

  let boton = "";

  // Botón Confirmar (solo en vista Tareas)
  if (!esHistorial && t.cultivoId && t.tareaRef) {
    boton = `<button onclick="marcarHecha('${t.cultivoId}','${t.tareaRef.id}')">Confirmar</button>`;
  }

  // Botón Revertir (solo en Historial y si es cultivo activo)
  if (esHistorial && t.cultivoId && t.tareaId) {
    boton = `<button onclick="revertirTarea('${t.cultivoId}','${t.tareaId}','${t.fechaOriginal || ""}')">Revertir</button>`;
  }

  return `
    <div style="display:flex; justify-content:space-between; border-bottom:1px solid #ddd; padding:5px;">
      <div>${new Date(t.fecha).toLocaleDateString()} | ${t.cultivo} | ${t.tipo}</div>
      ${boton}
    </div>
  `;
}

function agruparPor(lista, campo) {
  return lista.reduce((acc, item) => {
    if (!acc[item[campo]]) acc[item[campo]] = [];
    acc[item[campo]].push(item);
    return acc;
  }, {});
}

function renderBotonesOrden() {
  let botones = "<hr><div>";

  if (modoVistaTareas !== "fecha")
    botones += `<button onclick="cambiarOrden('fecha')">Ordenar por fecha</button>`;

  if (modoVistaTareas !== "cultivo")
    botones += `<button onclick="cambiarOrden('cultivo')">Ordenar por cultivo</button>`;

  if (modoVistaTareas !== "tipo")
    botones += `<button onclick="cambiarOrden('tipo')">Ordenar por tarea</button>`;

  botones += "</div>";
  return botones;
}

/* =========================
   FORMULARIO NUEVO
========================= */

function renderFormularioNuevo(cont) {
  const opciones = plantillasCultivos
    .map(c => `<option value="${c.id}">${c.nombre}</option>`)
    .join("");

  cont.innerHTML = `
    <h1>Nuevo cultivo</h1>
    <select id="cultivoSelect">${opciones}</select>
    <input type="date" id="fechaSiembra" />
    <button onclick="crearCultivo()">Crear</button>
  `;
}

/* =========================
   ACCIONES
========================= */
window.archivarCultivo = async function(cultivoId) {

  if (!confirm("¿Deseas archivar este cultivo?")) {
    return;
  }

  const cultivo = cultivos.find(c => c.id === cultivoId);
  if (!cultivo) return;

  cultivo.estado = "archivado";

  await guardarCultivo(cultivo);
  cultivos = await obtenerCultivos();

  vistaActual = "portada";
  cultivoSeleccionado = null;

  render();
};

window.crearCultivo = async function() {
  const id = document.getElementById("cultivoSelect").value;
  const fecha = document.getElementById("fechaSiembra").value;
  if (!fecha) return alert("Selecciona fecha");

  const plantilla = plantillasCultivos.find(c => c.id === id);
  const cultivo = generarCultivoDesdePlantilla(plantilla, perfilGlobal, fecha);
  cultivo.id = Date.now().toString();
  cultivo.nombre = `${cultivo.nombre} – ${new Date(fecha).toLocaleDateString()}`;

  await guardarCultivo(cultivo);
  cultivos = await obtenerCultivos();
  vistaActual = "cultivo";
  cultivoSeleccionado = cultivo.id;
  render();
};

window.marcarHecha = async function(cultivoId, tareaId) {

  if (!confirm("¿Confirmar que esta tarea fue realizada?")) {
    return;
  }

  const cultivo = cultivos.find(c => c.id === cultivoId);
  if (!cultivo) return;

  const tarea = cultivo.tareas.find(t => t.id === tareaId);
  if (!tarea) return;

  if (!tarea.recurrente) {
    tarea.estado = "realizada";
  } else {
    tarea.historial.push({ fecha: new Date(tarea.fechaProxima).toISOString() });

    const nuevaFecha = new Date(tarea.fechaProxima);
    nuevaFecha.setDate(nuevaFecha.getDate() + tarea.frecuenciaDias);
    tarea.fechaProxima = nuevaFecha.toISOString();
  }

  await guardarCultivo(cultivo);
  cultivos = await obtenerCultivos();
  render();
};
window.revertirTarea = async function(cultivoId, tareaId, fechaEspecifica) {

  if (!confirm("¿Deseas revertir esta tarea?")) {
    return;
  }

  const cultivo = cultivos.find(c => c.id === cultivoId);
  if (!cultivo) return;

  const tarea = cultivo.tareas.find(t => t.id === tareaId);
  if (!tarea) return;

  if (!tarea.recurrente) {
    // Tarea normal
    tarea.estado = "pendiente";
  } else {
    // Tarea recurrente: eliminar solo esa ejecución
    tarea.historial = tarea.historial.filter(
      h => h.fecha !== fechaEspecifica
    );
  }

  await guardarCultivo(cultivo);
  cultivos = await obtenerCultivos();
  render();
};

window.cambiarOrden = function(modo) {
  modoVistaTareas = modo;
  render();
};

window.irPortada = function() {
  vistaActual = "portada";
  render();
};

window.irCultivo = function(id) {
  vistaActual = "cultivo";
  cultivoSeleccionado = id;
  render();
};

window.verArchivado = function(id) {
  vistaActual = "cultivo";
  cultivoSeleccionado = id;
  render();
};

window.irTareas = function() {
  vistaActual = "tareas";
  render();
};

window.irHistorial = function() {
  vistaActual = "historial";
  render();
};

window.irNuevo = function() {
  vistaActual = "nuevo";
  render();
};

window.irConfiguracion = function() {
  vistaActual = "configuracion";
  render();
};

window.restablecerApp = async function() {

  const confirmacion1 = confirm(
    "⚠ Esto eliminará TODOS los datos del cuaderno en este dispositivo.\n\n¿Deseas continuar?"
  );

  if (!confirmacion1) return;

  const confirmacion2 = confirm(
    "Esta acción NO se puede deshacer.\n\n¿Confirmas que deseas borrar todo?"
  );

  if (!confirmacion2) return;

  // Cerrar base si está abierta
  if (window.db) {
    window.db.close();
  }

// Intentar cerrar cualquier conexión abierta
try {
  indexedDB.databases().then(dbs => {
    dbs.forEach(dbInfo => {
      indexedDB.deleteDatabase(dbInfo.name);
    });
  });
} catch (e) {
  // algunos navegadores no soportan indexedDB.databases()
}

// Borrar base específica
const request = indexedDB.deleteDatabase("miCuadernoHuertaDB");

request.onblocked = function() {
  alert("La base estaba en uso. Se recargará la aplicación.");
  location.reload();
};

request.onsuccess = function() {
  alert("El cuaderno fue restablecido correctamente.");
  location.reload();
};

request.onerror = function() {
  alert("Ocurrió un error al intentar borrar los datos.");
};
};