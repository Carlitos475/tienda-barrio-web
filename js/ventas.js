// =============================================
// ventas.js
// =============================================

const CLAVE_PRODUCTOS_STORAGE = "productos_tienda_barrio";
const CLAVE_VENTAS_STORAGE = "ventas_tienda_barrio";

let detalleVentaActual = [];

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
  FUNCIÓN: cargarProductosDesdeStorage
*/
function cargarProductosDesdeStorage() {
  const productosGuardados = localStorage.getItem(CLAVE_PRODUCTOS_STORAGE);

  if (productosGuardados) {
    productosData = JSON.parse(productosGuardados);
  }
}

/*
  FUNCIÓN: cargarVentasDesdeStorage
*/
function cargarVentasDesdeStorage() {
  const ventasGuardadas = localStorage.getItem(CLAVE_VENTAS_STORAGE);

  if (ventasGuardadas) {
    ventasData = JSON.parse(ventasGuardadas);
  }
}

/*
  FUNCIÓN: guardarProductosEnStorage
*/
function guardarProductosEnStorage() {
  localStorage.setItem(CLAVE_PRODUCTOS_STORAGE, JSON.stringify(productosData));
}

/*
  FUNCIÓN: guardarVentasEnStorage
*/
function guardarVentasEnStorage() {
  localStorage.setItem(CLAVE_VENTAS_STORAGE, JSON.stringify(ventasData));
}

/*
  FUNCIÓN: cargarSelectProductos
*/
function cargarSelectProductos() {
  const selectProducto = document.getElementById("select-producto");

  selectProducto.innerHTML = `<option value="">Seleccione un producto</option>`;

  productosData.forEach((producto) => {
    if (producto.stock > 0) {
      const option = document.createElement("option");
      option.value = producto.codigo;
      option.textContent = `${producto.nombre} - Stock: ${producto.stock} - Venta: ${formatearMoneda(producto.precioVenta)}`;
      selectProducto.appendChild(option);
    }
  });
}

/*
  FUNCIÓN: buscarProductoPorCodigo
*/
function buscarProductoPorCodigo(codigo) {
  return productosData.find((producto) => producto.codigo === codigo);
}

/*
  FUNCIÓN: obtenerFechaValidaDesdeTexto
*/
function obtenerFechaValidaDesdeTexto(fechaTexto) {
  if (!fechaTexto) return null;

  const fechaDirecta = new Date(fechaTexto);
  if (!isNaN(fechaDirecta.getTime())) {
    return fechaDirecta;
  }

  if (typeof fechaTexto === "string" && fechaTexto.includes("/")) {
    const partes = fechaTexto.split(",");

    if (partes.length >= 2) {
      const parteFecha = partes[0].trim();
      const parteHora = partes[1].trim().toLowerCase();

      const trozosFecha = parteFecha.split("/");
      if (trozosFecha.length === 3) {
        const dia = Number(trozosFecha[0]);
        const mes = Number(trozosFecha[1]) - 1;
        const anio = Number(trozosFecha[2]);

        const horaLimpia = parteHora
          .replace("a. m.", "")
          .replace("p. m.", "")
          .replace("am", "")
          .replace("pm", "")
          .trim();

        const trozosHora = horaLimpia.split(":");

        if (trozosHora.length >= 2) {
          let horas = Number(trozosHora[0]);
          const minutos = Number(trozosHora[1]);
          const segundos = trozosHora[2] ? Number(trozosHora[2]) : 0;

          const esPM = parteHora.includes("p. m.") || parteHora.includes("pm");
          const esAM = parteHora.includes("a. m.") || parteHora.includes("am");

          if (esPM && horas < 12) horas += 12;
          if (esAM && horas === 12) horas = 0;

          const fechaConvertida = new Date(anio, mes, dia, horas, minutos, segundos);

          if (!isNaN(fechaConvertida.getTime())) {
            return fechaConvertida;
          }
        }
      }
    }
  }

  return null;
}

/*
  FUNCIÓN: agregarProductoAlDetalle
  -----------------------------------------
  Ahora guarda también:
  - costoUnitario
  - gananciaUnitario
  para que los reportes sean exactos.
*/
function agregarProductoAlDetalle() {
  const selectProducto = document.getElementById("select-producto");
  const inputCantidad = document.getElementById("cantidad-producto");
  const medioPago = document.getElementById("medio-pago");

  const codigoSeleccionado = selectProducto.value;
  const cantidad = Number(inputCantidad.value);

  if (!codigoSeleccionado) {
    mostrarToast("Debes seleccionar un producto.", "error");
    return;
  }

  if (cantidad <= 0) {
    mostrarToast("La cantidad debe ser mayor a cero.", "error");
    return;
  }

  const producto = buscarProductoPorCodigo(codigoSeleccionado);

  if (!producto) {
    mostrarToast("El producto seleccionado no existe.", "error");
    return;
  }

  if (cantidad > producto.stock) {
    mostrarToast(`Stock insuficiente. Disponible: ${producto.stock}`, "error");
    return;
  }

  const itemExistente = detalleVentaActual.find((item) => item.codigo === producto.codigo);

  if (itemExistente) {
    const nuevaCantidad = itemExistente.cantidad + cantidad;

    if (nuevaCantidad > producto.stock) {
      mostrarToast(`No puedes superar el stock disponible (${producto.stock}).`, "error");
      return;
    }

    itemExistente.cantidad = nuevaCantidad;
    itemExistente.subtotal = itemExistente.cantidad * itemExistente.precioUnitario;
    itemExistente.costoTotal = itemExistente.cantidad * itemExistente.costoUnitario;
    itemExistente.gananciaTotal = itemExistente.cantidad * itemExistente.gananciaUnitario;
  } else {
    const precioVenta = Number(producto.precioVenta);
    const costoUnitario = Number(producto.precioCompra);
    const gananciaUnitario = precioVenta - costoUnitario;

    detalleVentaActual.push({
      codigo: producto.codigo,
      nombre: producto.nombre,
      cantidad: cantidad,
      precioUnitario: precioVenta,
      costoUnitario: costoUnitario,
      gananciaUnitario: gananciaUnitario,
      subtotal: cantidad * precioVenta,
      costoTotal: cantidad * costoUnitario,
      gananciaTotal: cantidad * gananciaUnitario
    });
  }

  renderizarDetalleVenta();
  actualizarResumenVenta();
  document.getElementById("resumen-medio-pago").textContent = medioPago.value;

  mostrarToast("Producto agregado al detalle.", "success");
}

/*
  FUNCIÓN: renderizarDetalleVenta
*/
function renderizarDetalleVenta() {
  const tbody = document.getElementById("tabla-detalle-venta");
  tbody.innerHTML = "";

  if (detalleVentaActual.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6">No hay productos agregados.</td>
      </tr>
    `;
    return;
  }

  detalleVentaActual.forEach((item, index) => {
    const fila = document.createElement("tr");

    fila.innerHTML = `
      <td>${item.codigo}</td>
      <td>${item.nombre}</td>
      <td>${item.cantidad}</td>
      <td>${formatearMoneda(item.precioUnitario)}</td>
      <td>${formatearMoneda(item.subtotal)}</td>
      <td>
        <button class="btn-table-delete" onclick="eliminarItemDetalle(${index})">Quitar</button>
      </td>
    `;

    tbody.appendChild(fila);
  });
}

/*
  FUNCIÓN: eliminarItemDetalle
*/
function eliminarItemDetalle(index) {
  detalleVentaActual.splice(index, 1);
  renderizarDetalleVenta();
  actualizarResumenVenta();
  mostrarToast("Producto retirado del detalle.", "info");
}

/*
  FUNCIÓN: calcularTotalVenta
*/
function calcularTotalVenta() {
  return detalleVentaActual.reduce((acumulado, item) => acumulado + item.subtotal, 0);
}

/*
  FUNCIÓN: actualizarResumenVenta
*/
function actualizarResumenVenta() {
  const total = calcularTotalVenta();
  const totalItems = detalleVentaActual.reduce((acumulado, item) => acumulado + item.cantidad, 0);

  document.getElementById("resumen-items").textContent = totalItems;
  document.getElementById("resumen-subtotal").textContent = formatearMoneda(total);
  document.getElementById("resumen-total").textContent = formatearMoneda(total);
}

/*
  FUNCIÓN: descontarStockProductos
*/
function descontarStockProductos() {
  detalleVentaActual.forEach((itemVenta) => {
    const producto = productosData.find((productoActual) => productoActual.codigo === itemVenta.codigo);

    if (producto) {
      producto.stock -= itemVenta.cantidad;
    }
  });

  guardarProductosEnStorage();
}

/*
  FUNCIÓN: obtenerFechaActualISO
*/
function obtenerFechaActualISO() {
  return new Date().toISOString();
}

/*
  FUNCIÓN: formatearFechaVenta
*/
function formatearFechaVenta(fechaTexto) {
  const fecha = obtenerFechaValidaDesdeTexto(fechaTexto);

  if (!fecha) {
    return "Registro anterior";
  }

  return fecha.toLocaleString("es-CO");
}

/*
  FUNCIÓN: registrarVenta
*/
function registrarVenta() {
  const medioPago = document.getElementById("medio-pago").value;
  const clienteFiado = document.getElementById("cliente-fiado").value.trim();

  if (detalleVentaActual.length === 0) {
    mostrarToast("Debes agregar al menos un producto a la venta.", "error");
    return;
  }

  if (medioPago === "FIADO" && clienteFiado === "") {
    mostrarToast("Debes escribir el nombre del cliente para una venta fiada.", "error");
    return;
  }

  const nuevaVenta = {
    fecha: obtenerFechaActualISO(),
    items: detalleVentaActual.map((item) => ({
      codigo: item.codigo,
      nombre: item.nombre,
      cantidad: item.cantidad,
      precioUnitario: item.precioUnitario,
      costoUnitario: item.costoUnitario,
      gananciaUnitario: item.gananciaUnitario,
      subtotal: item.subtotal,
      costoTotal: item.costoTotal,
      gananciaTotal: item.gananciaTotal
    })),
    total: calcularTotalVenta(),
    medioPago: medioPago,
    cliente: medioPago === "FIADO" ? clienteFiado : "No aplica"
  };

  ventasData.unshift(nuevaVenta);
  guardarVentasEnStorage();
  descontarStockProductos();

  detalleVentaActual = [];
  renderizarDetalleVenta();
  actualizarResumenVenta();

  document.getElementById("cantidad-producto").value = 1;
  document.getElementById("cliente-fiado").value = "";

  cargarSelectProductos();
  renderizarVentasRegistradas();

  mostrarToast("Venta registrada correctamente.", "success");
}

/*
  FUNCIÓN: limpiarVentaActual
*/
function limpiarVentaActual() {
  detalleVentaActual = [];
  renderizarDetalleVenta();
  actualizarResumenVenta();
  document.getElementById("cantidad-producto").value = 1;
  document.getElementById("cliente-fiado").value = "";
  mostrarToast("Se limpió la venta actual.", "info");
}

/*
  FUNCIÓN: renderizarVentasRegistradas
*/
function renderizarVentasRegistradas() {
  const tbody = document.getElementById("tabla-ventas-registradas");
  const contador = document.getElementById("contador-ventas");

  tbody.innerHTML = "";
  contador.textContent = `${ventasData.length} ventas`;

  if (ventasData.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5">No hay ventas registradas.</td>
      </tr>
    `;
    return;
  }

  ventasData.forEach((venta) => {
    const fila = document.createElement("tr");
    const totalItems = venta.items.reduce((acumulado, item) => acumulado + item.cantidad, 0);

    fila.innerHTML = `
      <td>${formatearFechaVenta(venta.fecha)}</td>
      <td>${totalItems}</td>
      <td>${formatearMoneda(venta.total)}</td>
      <td>${venta.medioPago}</td>
      <td>${venta.cliente}</td>
    `;

    tbody.appendChild(fila);
  });
}

/*
  FUNCIÓN: inicializarEventos
*/
function inicializarEventos() {
  const btnAgregarDetalle = document.getElementById("btn-agregar-detalle");
  const btnRegistrarVenta = document.getElementById("btn-registrar-venta");
  const btnLimpiarVenta = document.getElementById("btn-limpiar-venta");
  const medioPago = document.getElementById("medio-pago");

  btnAgregarDetalle.addEventListener("click", agregarProductoAlDetalle);
  btnRegistrarVenta.addEventListener("click", registrarVenta);
  btnLimpiarVenta.addEventListener("click", limpiarVentaActual);

  medioPago.addEventListener("change", (event) => {
    document.getElementById("resumen-medio-pago").textContent = event.target.value;
  });
}

/*
  FUNCIÓN: inicializarModuloVentas
*/
function inicializarModuloVentas() {
  cargarProductosDesdeStorage();
  cargarVentasDesdeStorage();
  cargarSelectProductos();
  renderizarDetalleVenta();
  actualizarResumenVenta();
  renderizarVentasRegistradas();
  inicializarEventos();
  window.eliminarItemDetalle = eliminarItemDetalle;
}

document.addEventListener("DOMContentLoaded", () => {
  inicializarModuloVentas();
});