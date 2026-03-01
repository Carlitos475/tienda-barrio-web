// =============================================
// configuracion.js
// =============================================

const CLAVE_CONFIGURACION_STORAGE = "configuracion_tienda_barrio";
const CLAVE_PRODUCTOS_STORAGE = "productos_tienda_barrio";
const CLAVE_VENTAS_STORAGE = "ventas_tienda_barrio";
const CLAVE_FIADOS_STORAGE = "fiados_tienda_barrio";
const CLAVE_ABONOS_STORAGE = "abonos_tienda_barrio";
const CLAVE_GASTOS_STORAGE = "gastos_tienda_barrio";
const CLAVE_COMPRAS_STORAGE = "compras_tienda_barrio";

/*
  FUNCIÓN: mostrarToast
*/
function mostrarToast(mensaje, tipo = "info") {
  let contenedor = document.querySelector(".toast-container");

  if (!contenedor) {
    contenedor = document.createElement("div");
    contenedor.className = "toast-container";
    document.body.appendChild(contenedor);
  }

  const toast = document.createElement("div");
  toast.className = `toast toast--${tipo}`;
  toast.textContent = mensaje;

  contenedor.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

/*
  FUNCIÓN: obtenerIniciales
*/
function obtenerIniciales(texto) {
  if (!texto) return "TB";

  const palabras = texto.trim().split(" ").filter(Boolean);

  if (palabras.length === 1) {
    return palabras[0].substring(0, 2).toUpperCase();
  }

  return (palabras[0][0] + palabras[1][0]).toUpperCase();
}

/*
  FUNCIÓN: cargarConfiguracion
*/
function cargarConfiguracion() {
  const configuracionGuardada = localStorage.getItem(CLAVE_CONFIGURACION_STORAGE);

  if (configuracionGuardada) {
    configuracionData = JSON.parse(configuracionGuardada);
  }
}

/*
  FUNCIÓN: guardarConfiguracion
*/
function guardarConfiguracion() {
  localStorage.setItem(CLAVE_CONFIGURACION_STORAGE, JSON.stringify(configuracionData));
}

/*
  FUNCIÓN: llenarFormulario
*/
function llenarFormulario() {
  document.getElementById("nombre-tienda").value = configuracionData.nombreTienda;
  document.getElementById("subtitulo-tienda").value = configuracionData.subtituloTienda;
  document.getElementById("nombre-administrador").value = configuracionData.nombreAdministrador;
  document.getElementById("mensaje-bienvenida").value = configuracionData.mensajeBienvenida;
}

/*
  FUNCIÓN: renderizarVistaConfiguracion
*/
function renderizarVistaConfiguracion() {
  const iniciales = obtenerIniciales(configuracionData.nombreTienda);

  document.getElementById("brand-logo-config").textContent = iniciales;
  document.getElementById("brand-title-config").textContent = configuracionData.nombreTienda;
  document.getElementById("brand-subtitle-config").textContent = configuracionData.subtituloTienda;
  document.getElementById("usuario-config-topbar").textContent = configuracionData.nombreAdministrador;

  document.getElementById("config-resumen-tienda").textContent = configuracionData.nombreTienda;
  document.getElementById("config-resumen-admin").textContent = configuracionData.nombreAdministrador;
  document.getElementById("config-resumen-iniciales").textContent = iniciales;
  document.getElementById("config-resumen-subtitulo").textContent = configuracionData.subtituloTienda;
}

/*
  FUNCIÓN: guardarFormularioConfiguracion
*/
function guardarFormularioConfiguracion(event) {
  event.preventDefault();

  const nombreTienda = document.getElementById("nombre-tienda").value.trim();
  const subtituloTienda = document.getElementById("subtitulo-tienda").value.trim();
  const nombreAdministrador = document.getElementById("nombre-administrador").value.trim();
  const mensajeBienvenida = document.getElementById("mensaje-bienvenida").value.trim();

  if (!nombreTienda || !subtituloTienda || !nombreAdministrador || !mensajeBienvenida) {
    mostrarToast("Debes completar todos los campos.", "error");
    return;
  }

  configuracionData = {
    nombreTienda,
    subtituloTienda,
    nombreAdministrador,
    mensajeBienvenida
  };

  guardarConfiguracion();
  renderizarVistaConfiguracion();

  mostrarToast("Configuración guardada correctamente.", "success");
}

/*
  FUNCIÓN: restaurarConfiguracion
*/
function restaurarConfiguracion() {
  configuracionData = {
    nombreTienda: "Tienda de Barrio",
    subtituloTienda: "Panel administrador",
    nombreAdministrador: "Administrador",
    mensajeBienvenida: "Panel principal"
  };

  guardarConfiguracion();
  llenarFormulario();
  renderizarVistaConfiguracion();

  mostrarToast("Se restauró la configuración por defecto.", "info");
}

/*
  FUNCIÓN: limpiarSoloProductos
  -----------------------------------------
  Borra únicamente el inventario de productos.
*/
function limpiarSoloProductos() {
  const confirmar = confirm(
    "¿Seguro que deseas eliminar TODOS los productos?\\n\\nEsta acción dejará el inventario vacío."
  );

  if (!confirmar) {
    mostrarToast("Operación cancelada.", "info");
    return;
  }

  localStorage.removeItem(CLAVE_PRODUCTOS_STORAGE);

  mostrarToast("Se eliminaron todos los productos.", "success");
}

/*
  FUNCIÓN: reiniciarTodoElSistema
  -----------------------------------------
  Borra todos los registros y deja el sistema en blanco.
*/
function reiniciarTodoElSistema() {
  const confirmar = confirm(
    "¿Seguro que deseas reiniciar TODO el sistema?\\n\\nSe eliminarán:\\n- productos\\n- ventas\\n- fiados\\n- abonos\\n- gastos\\n- compras\\n- configuración\\n\\nEsta acción no se puede deshacer."
  );

  if (!confirmar) {
    mostrarToast("Operación cancelada.", "info");
    return;
  }

  localStorage.removeItem(CLAVE_PRODUCTOS_STORAGE);
  localStorage.removeItem(CLAVE_VENTAS_STORAGE);
  localStorage.removeItem(CLAVE_FIADOS_STORAGE);
  localStorage.removeItem(CLAVE_ABONOS_STORAGE);
  localStorage.removeItem(CLAVE_GASTOS_STORAGE);
  localStorage.removeItem(CLAVE_COMPRAS_STORAGE);
  localStorage.removeItem(CLAVE_CONFIGURACION_STORAGE);

  mostrarToast("Sistema reiniciado completamente.", "success");

  setTimeout(() => {
    location.reload();
  }, 1200);
}

/*
  FUNCIÓN: inicializarEventos
*/
function inicializarEventos() {
  const formulario = document.getElementById("form-configuracion");
  const btnRestaurar = document.getElementById("btn-restaurar-config");
  const btnLimpiarProductos = document.getElementById("btn-limpiar-productos-config");
  const btnReiniciarSistema = document.getElementById("btn-reiniciar-sistema-config");

  formulario.addEventListener("submit", guardarFormularioConfiguracion);
  btnRestaurar.addEventListener("click", restaurarConfiguracion);
  btnLimpiarProductos.addEventListener("click", limpiarSoloProductos);
  btnReiniciarSistema.addEventListener("click", reiniciarTodoElSistema);
}

/*
  FUNCIÓN: inicializarModuloConfiguracion
*/
function inicializarModuloConfiguracion() {
  cargarConfiguracion();
  llenarFormulario();
  renderizarVistaConfiguracion();
  inicializarEventos();
}

document.addEventListener("DOMContentLoaded", () => {
  inicializarModuloConfiguracion();
});