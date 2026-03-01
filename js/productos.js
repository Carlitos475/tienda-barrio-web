// =============================================
// productos.js
// =============================================

const CLAVE_PRODUCTOS_STORAGE = "productos_tienda_barrio";

/*
  FUNCIÓN: mostrarToast
  -----------------------------------------
  Muestra mensajes visuales elegantes.
  tipos: success, error, info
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
  FUNCIÓN: obtenerEstadoStock
*/
function obtenerEstadoStock(stock, stockMinimo) {
  if (stock <= stockMinimo) {
    return "Stock bajo";
  }
  return "Normal";
}

/*
  FUNCIÓN: obtenerClaseEstado
*/
function obtenerClaseEstado(stock, stockMinimo) {
  if (stock <= stockMinimo) {
    return "status status--danger";
  }
  return "status status--success";
}

/*
  FUNCIÓN: guardarProductosEnStorage
*/
function guardarProductosEnStorage() {
  localStorage.setItem(CLAVE_PRODUCTOS_STORAGE, JSON.stringify(productosData));
}

/*
  FUNCIÓN: cargarProductosDesdeStorage
*/
function cargarProductosDesdeStorage() {
  const productosGuardados = localStorage.getItem(CLAVE_PRODUCTOS_STORAGE);

  if (productosGuardados) {
    productosData = JSON.parse(productosGuardados);
  } else {
    productosData = [];
    guardarProductosEnStorage();
  }
}

/*
  FUNCIÓN: renderizarTablaProductos
*/
function renderizarTablaProductos(listaProductos) {
  const tbody = document.getElementById("tabla-productos");
  const contador = document.getElementById("contador-productos");

  tbody.innerHTML = "";
  contador.textContent = `${listaProductos.length} productos`;

  if (listaProductos.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8">No hay productos registrados.</td>
      </tr>
    `;
    return;
  }

  listaProductos.forEach((producto) => {
    const fila = document.createElement("tr");

    const estadoTexto = obtenerEstadoStock(producto.stock, producto.stockMinimo);
    const estadoClase = obtenerClaseEstado(producto.stock, producto.stockMinimo);

    fila.innerHTML = `
      <td>${producto.codigo}</td>
      <td>${producto.nombre}</td>
      <td>${producto.categoria}</td>
      <td>${formatearMoneda(producto.precioCompra)}</td>
      <td>${formatearMoneda(producto.precioVenta)}</td>
      <td>${producto.stock}</td>
      <td>${producto.stockMinimo}</td>
      <td><span class="${estadoClase}">${estadoTexto}</span></td>
    `;

    tbody.appendChild(fila);
  });
}

/*
  FUNCIÓN: filtrarProductos
*/
function filtrarProductos(textoBusqueda) {
  const texto = textoBusqueda.toLowerCase().trim();

  const productosFiltrados = productosData.filter((producto) => {
    return (
      producto.nombre.toLowerCase().includes(texto) ||
      producto.codigo.toLowerCase().includes(texto) ||
      producto.categoria.toLowerCase().includes(texto)
    );
  });

  renderizarTablaProductos(productosFiltrados);
}

/*
  FUNCIÓN: toggleFormularioProducto
*/
function toggleFormularioProducto(mostrar) {
  const panelFormulario = document.getElementById("panel-formulario-producto");

  if (mostrar) {
    panelFormulario.classList.remove("hidden");
  } else {
    panelFormulario.classList.add("hidden");
  }
}

/*
  FUNCIÓN: limpiarFormulario
*/
function limpiarFormulario() {
  const formulario = document.getElementById("form-producto");
  formulario.reset();
}

/*
  FUNCIÓN: guardarProducto
*/
function guardarProducto(event) {
  event.preventDefault();

  const codigo = document.getElementById("codigo").value.trim();
  const nombre = document.getElementById("nombre").value.trim();
  const categoria = document.getElementById("categoria").value.trim();
  const precioCompra = document.getElementById("precioCompra").value;
  const precioVenta = document.getElementById("precioVenta").value;
  const stock = document.getElementById("stock").value;
  const stockMinimo = document.getElementById("stockMinimo").value;
  const unidad = document.getElementById("unidad").value;

  if (!codigo || !nombre || !categoria || !precioCompra || !precioVenta || !stock || !stockMinimo || !unidad) {
    mostrarToast("Debes completar todos los campos.", "error");
    return;
  }

  const codigoExiste = productosData.some(
    (producto) => producto.codigo.toLowerCase() === codigo.toLowerCase()
  );

  if (codigoExiste) {
    mostrarToast("Ya existe un producto con ese código.", "error");
    return;
  }

  const nuevoProducto = {
    codigo,
    nombre,
    categoria,
    precioCompra: Number(precioCompra),
    precioVenta: Number(precioVenta),
    stock: Number(stock),
    stockMinimo: Number(stockMinimo),
    unidad
  };

  productosData.push(nuevoProducto);
  guardarProductosEnStorage();
  renderizarTablaProductos(productosData);
  limpiarFormulario();
  toggleFormularioProducto(false);

  mostrarToast("Producto guardado correctamente.", "success");
}

/*
  FUNCIÓN: inicializarEventos
*/
function inicializarEventos() {
  const buscador = document.getElementById("buscador-productos");
  const btnToggleFormulario = document.getElementById("btn-toggle-formulario");
  const btnCancelarFormulario = document.getElementById("btn-cancelar-formulario");
  const formulario = document.getElementById("form-producto");

  buscador.addEventListener("input", (event) => {
    filtrarProductos(event.target.value);
  });

  btnToggleFormulario.addEventListener("click", () => {
    toggleFormularioProducto(true);
  });

  btnCancelarFormulario.addEventListener("click", () => {
    toggleFormularioProducto(false);
    limpiarFormulario();
    mostrarToast("Formulario cancelado.", "info");
  });

  formulario.addEventListener("submit", guardarProducto);
}

/*
  FUNCIÓN: inicializarModuloProductos
*/
function inicializarModuloProductos() {
  cargarProductosDesdeStorage();
  renderizarTablaProductos(productosData);
  inicializarEventos();
}

document.addEventListener("DOMContentLoaded", () => {
  inicializarModuloProductos();
});