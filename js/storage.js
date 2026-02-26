const DB_NAME = "miCuadernoHuertaDB";
const DB_VERSION = 1;

let db;

// ==========================
// Inicializar base de datos
// ==========================

export function iniciarDB() {
  return new Promise((resolve, reject) => {

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject("Error al abrir la base de datos");

    request.onsuccess = (event) => {
      db = event.target.result;
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      db = event.target.result;

      if (!db.objectStoreNames.contains("cultivos")) {
        db.createObjectStore("cultivos", { keyPath: "id" });
      }

      if (!db.objectStoreNames.contains("perfil")) {
        db.createObjectStore("perfil", { keyPath: "id" });
      }
    };

  });
}

// ==========================
// Guardar cultivo
// ==========================

export function guardarCultivo(cultivo) {
  return new Promise((resolve, reject) => {

    const transaction = db.transaction(["cultivos"], "readwrite");
    const store = transaction.objectStore("cultivos");

    const request = store.put(cultivo);

    request.onsuccess = () => resolve(true);
    request.onerror = () => reject("Error al guardar cultivo");

  });
}

// ==========================
// Obtener todos los cultivos
// ==========================

export function obtenerCultivos() {
  return new Promise((resolve, reject) => {

    const transaction = db.transaction(["cultivos"], "readonly");
    const store = transaction.objectStore("cultivos");

    const request = store.getAll();

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject("Error al obtener cultivos");

  });
}

// ==========================
// Guardar perfil
// ==========================

export function guardarPerfil(perfil) {
  return new Promise((resolve, reject) => {

    const transaction = db.transaction(["perfil"], "readwrite");
    const store = transaction.objectStore("perfil");

    const request = store.put({ id: "perfilPrincipal", ...perfil });

    request.onsuccess = () => resolve(true);
    request.onerror = () => reject("Error al guardar perfil");

  });
}

// ==========================
// Obtener perfil
// ==========================

export function obtenerPerfil() {
  return new Promise((resolve, reject) => {

    const transaction = db.transaction(["perfil"], "readonly");
    const store = transaction.objectStore("perfil");

    const request = store.get("perfilPrincipal");

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject("Error al obtener perfil");

  });
}
