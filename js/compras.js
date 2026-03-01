// =============================================
// compras.js
// =============================================

const CLAVE_PRODUCTOS_STORAGE = "productos_tienda_barrio";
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
  FUNCIÓN: formatearMoneda
*/
function formatearMoneda(valor) {
  return `$ ${Number(valor).toLocaleString("es-CO")}`;
}

/*
  FUNCIÓN: cargar productos desde storage
*/
function cargarProductosDesdeStorage() {
  const productosGuardados = localStorage.getItem(CLAVE_PRODUCTOS_STORAGE);

  if (productosGuardados) {
    productosData = JSON.parse(productosGuardados);
  }
}

/*
  FUNCIÓN: guardar productos en storage
*/
function guardarProductosEnStorage() {
  localStorage.setItem(CLAVE_PRODUCTOS_STORAGE, JSON.stringify(productosData));
}

/*
  FUNCIÓN: cargar compras desde storage
*/
function cargarComprasDesdeStorage() {
  const comprasGuardadas = localStorage.getItem(CLAVE_COMPRAS_STORAGE);

  if (comprasGuardadas) {
    comprasData = JSON.parse(comprasGuardadas);
  }
}

/*
  FUNCIÓN: guardar compras en storage
*/
function guardarComprasEnStorage() {
  localStorage.setItem(CLAVE_COMPRAS_STORAGE, JSON.stringify(comprasData));
}

/*
  FUNCIÓN: cargar select de productos
*/
function cargarSelectProductosCompra() {
  const select = document.getElementById("select-producto-compra");

  select.innerHTML = `<option value="">Seleccione un producto</option>`;

  productosData.forEach((producto) => {
    const option = document.createElement("option");
    option.value = producto.codigo;
    option.textContent = `${producto.nombre} - Stock actual: ${producto.stock}`;
    select.appendChild(option);
  });
}

/*
  FUNCIÓN: obtener fecha formateada
*/
function obtenerFechaFormateada(fechaTexto) {
  const fecha = new Date(fechaTexto);

  if (isNaN(fecha.getTime())) {
    return "Registro anterior";
  }

  return fecha.toLocaleString("es-CO");
}

/*
  FUNCIÓN: es compra de hoy
*/
function esCompraDeHoy(fechaTexto) {
  const fecha = new Date(fechaTexto);
  const hoy = new Date();

  if (isNaN(fecha.getTime())) return false;

  return (
    fecha.getDate() === hoy.getDate() &&
    fecha.getMonth() === hoy.getMonth() &&
    fecha.getFullYear() === hoy.getFullYear()
  );
}

/*
  FUNCIÓN: cargar resumen compras
*/
function cargarResumenCompras() {
  const totalComprado = comprasData.reduce((acc, compra) => acc + Number(compra.total), 0);
  const cantidadCompras = comprasData.length;

  const totalHoy = comprasData
    .filter((compra) => esCompraDeHoy(compra.fecha))
    .reduce((acc, compra) => acc + Number(compra.total), 0);

  const unidadesCompradas = comprasData.reduce((acc, compra) => acc + Number(compra.cantidad), 0);

  document.getElementById("compras-total").textContent = formatearMoneda(totalComprado);
  document.getElementById("compras-cantidad").textContent = cantidadCompras;
  document.getElementById("compras-hoy").textContent = formatearMoneda(totalHoy);
  document.getElementById("compras-unidades").textContent = unidadesCompradas;
}

/*
  FUNCIÓN: renderizar tabla compras
*/
function renderizarTablaCompras() {
  const tbody = document.getElementById("tabla-compras");
  const contador = document.getElementById("contador-compras");

  tbody.innerHTML = "";
  contador.textContent = `${comprasData.length} registros`;

  if (comprasData.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6">No hay compras registradas.</td>
      </tr>
    `;
    return;
  }

  comprasData.forEach((compra) => {
    const fila = document.createElement("tr");

    fila.innerHTML = `
      <td>${obtenerFechaFormateada(compra.fecha)}</td>
      <td>${compra.nombreProducto}</td>
      <td>${compra.cantidad}</td>
      <td>${formatearMoneda(compra.costoUnitario)}</td>
      <td>${formatearMoneda(compra.total)}</td>
      <td>${compra.proveedor}</td>
    `;

    tbody.appendChild(fila);
  });
}

/*
  FUNCIÓN: registrar compra
*/
function registrarCompra(event) {
  event.preventDefault();

  const codigoProducto = document.getElementById("select-producto-compra").value;
  const cantidad = Number(document.getElementById("cantidad-compra").value);
  const costoUnitario = Number(document.getElementById("costo-unitario-compra").value);
  const proveedor = document.getElementById("proveedor-compra").value.trim();

  if (!codigoProducto || cantidad <= 0 || costoUnitario <= 0 || !proveedor) {
    mostrarToast("Debes completar todos los campos correctamente.", "error");
    return;
  }

  const producto = productosData.find((item) => item.codigo === codigoProducto);

  if (!producto) {
    mostrarToast("No se encontró el producto seleccionado.", "error");
    return;
  }

  const totalCompra = cantidad * costoUnitario;

  const nuevaCompra = {
    fecha: new Date().toISOString(),
    codigoProducto: producto.codigo,
    nombreProducto: producto.nombre,
    cantidad,
    costoUnitario,
    total: totalCompra,
    proveedor
  };

  producto.stock = Number(producto.stock) + cantidad;
  producto.precioCompra = costoUnitario;

  comprasData.unshift(nuevaCompra);

  guardarComprasEnStorage();
  guardarProductosEnStorage();

  cargarResumenCompras();
  renderizarTablaCompras();
  cargarSelectProductosCompra();

  document.getElementById("form-compra").reset();

  mostrarToast("Compra registrada correctamente y stock actualizado.", "success");
}

/*
  FUNCIÓN: inicializar eventos
*/
function inicializarEventos() {
  const formulario = document.getElementById("form-compra");
  formulario.addEventListener("submit", registrarCompra);
}

/*
  FUNCIÓN: inicializar módulo compras
*/
function inicializarModuloCompras() {
  cargarProductosDesdeStorage();
  cargarComprasDesdeStorage();
  cargarSelectProductosCompra();
  cargarResumenCompras();
  renderizarTablaCompras();
  inicializarEventos();
}

document.addEventListener("DOMContentLoaded", () => {
  inicializarModuloCompras();
});