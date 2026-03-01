// =============================================
// gastos.js
// =============================================

const CLAVE_GASTOS_STORAGE = "gastos_tienda_barrio";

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
  FUNCIÓN: formatearMoneda
*/
function formatearMoneda(valor) {
  return `$ ${Number(valor).toLocaleString("es-CO")}`;
}

/*
  FUNCIÓN: cargarGastosDesdeStorage
*/
function cargarGastosDesdeStorage() {
  const gastosGuardados = localStorage.getItem(CLAVE_GASTOS_STORAGE);

  if (gastosGuardados) {
    gastosData = JSON.parse(gastosGuardados);
  }
}

/*
  FUNCIÓN: guardarGastosEnStorage
*/
function guardarGastosEnStorage() {
  localStorage.setItem(CLAVE_GASTOS_STORAGE, JSON.stringify(gastosData));
}

/*
  FUNCIÓN: obtenerFechaFormateada
*/
function obtenerFechaFormateada(fechaTexto) {
  const fecha = new Date(fechaTexto);

  if (isNaN(fecha.getTime())) {
    return "Registro anterior";
  }

  return fecha.toLocaleString("es-CO");
}

/*
  FUNCIÓN: esGastoDeHoy
*/
function esGastoDeHoy(fechaTexto) {
  const fechaGasto = new Date(fechaTexto);
  const hoy = new Date();

  if (isNaN(fechaGasto.getTime())) return false;

  return (
    fechaGasto.getDate() === hoy.getDate() &&
    fechaGasto.getMonth() === hoy.getMonth() &&
    fechaGasto.getFullYear() === hoy.getFullYear()
  );
}

/*
  FUNCIÓN: cargarResumenGastos
*/
function cargarResumenGastos() {
  const totalGastos = gastosData.reduce((acc, gasto) => acc + Number(gasto.monto), 0);
  const cantidadGastos = gastosData.length;

  const totalHoy = gastosData
    .filter((gasto) => esGastoDeHoy(gasto.fecha))
    .reduce((acc, gasto) => acc + Number(gasto.monto), 0);

  const categoriasUnicas = new Set(gastosData.map((gasto) => gasto.tipo)).size;

  document.getElementById("gastos-total").textContent = formatearMoneda(totalGastos);
  document.getElementById("gastos-cantidad").textContent = cantidadGastos;
  document.getElementById("gastos-hoy").textContent = formatearMoneda(totalHoy);
  document.getElementById("gastos-categorias").textContent = categoriasUnicas;
}

/*
  FUNCIÓN: renderizarTablaGastos
*/
function renderizarTablaGastos() {
  const tbody = document.getElementById("tabla-gastos");
  const contador = document.getElementById("contador-gastos");

  tbody.innerHTML = "";
  contador.textContent = `${gastosData.length} registros`;

  if (gastosData.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5">No hay gastos registrados.</td>
      </tr>
    `;
    return;
  }

  gastosData.forEach((gasto) => {
    const fila = document.createElement("tr");

    fila.innerHTML = `
      <td>${obtenerFechaFormateada(gasto.fecha)}</td>
      <td>${gasto.tipo}</td>
      <td>${formatearMoneda(gasto.monto)}</td>
      <td>${gasto.formaPago}</td>
      <td>${gasto.descripcion}</td>
    `;

    tbody.appendChild(fila);
  });
}

/*
  FUNCIÓN: registrarGasto
*/
function registrarGasto(event) {
  event.preventDefault();

  const tipo = document.getElementById("tipo-gasto").value;
  const monto = Number(document.getElementById("monto-gasto").value);
  const formaPago = document.getElementById("forma-pago-gasto").value;
  const descripcion = document.getElementById("descripcion-gasto").value.trim();

  if (!tipo || monto <= 0 || !formaPago || !descripcion) {
    mostrarToast("Debes completar todos los campos correctamente.", "error");
    return;
  }

  const nuevoGasto = {
    fecha: new Date().toISOString(),
    tipo,
    monto,
    formaPago,
    descripcion
  };

  gastosData.unshift(nuevoGasto);

  guardarGastosEnStorage();
  cargarResumenGastos();
  renderizarTablaGastos();

  document.getElementById("form-gasto").reset();

  mostrarToast("Gasto registrado correctamente.", "success");
}

/*
  FUNCIÓN: inicializarEventos
*/
function inicializarEventos() {
  const formulario = document.getElementById("form-gasto");
  formulario.addEventListener("submit", registrarGasto);
}

/*
  FUNCIÓN: inicializarModuloGastos
*/
function inicializarModuloGastos() {
  cargarGastosDesdeStorage();
  cargarResumenGastos();
  renderizarTablaGastos();
  inicializarEventos();
}

document.addEventListener("DOMContentLoaded", () => {
  inicializarModuloGastos();
});