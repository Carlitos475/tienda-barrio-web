// =============================================
// admin.js
// =============================================

const CLAVE_PRODUCTOS_STORAGE = "productos_tienda_barrio";
const CLAVE_VENTAS_STORAGE = "ventas_tienda_barrio";
const CLAVE_FIADOS_STORAGE = "fiados_tienda_barrio";
const CLAVE_GASTOS_STORAGE = "gastos_tienda_barrio";
const CLAVE_CONFIGURACION_STORAGE = "configuracion_tienda_barrio";

/*
  FUNCIÓN: formatearMoneda
*/
function formatearMoneda(valor) {
  return `$ ${Number(valor).toLocaleString("es-CO")}`;
}

/*
  FUNCIÓN: obtenerSaludo
*/
function obtenerSaludo() {
  const horaActual = new Date().getHours();

  if (horaActual < 12) return "Buenos días";
  if (horaActual < 18) return "Buenas tardes";
  return "Buenas noches";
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
  FUNCIÓN: cargarConfiguracionDesdeStorage
*/
function cargarConfiguracionDesdeStorage() {
  const configuracionGuardada = localStorage.getItem(CLAVE_CONFIGURACION_STORAGE);

  if (configuracionGuardada) {
    return JSON.parse(configuracionGuardada);
  }

  return {
    nombreTienda: "Tienda de Barrio",
    subtituloTienda: "Panel administrador",
    nombreAdministrador: "Administrador",
    mensajeBienvenida: "Panel principal"
  };
}

/*
  FUNCIÓN: aplicarConfiguracionVisual
*/
function aplicarConfiguracionVisual() {
  const configuracion = cargarConfiguracionDesdeStorage();
  const iniciales = obtenerIniciales(configuracion.nombreTienda);

  const brandLogo = document.querySelector(".brand-logo");
  const brandTitle = document.querySelector(".brand-title");
  const brandSubtitle = document.querySelector(".brand-subtitle");
  const nombreUsuario = document.getElementById("nombre-usuario");
  const pageBadge = document.querySelector(".page-badge");

  if (brandLogo) brandLogo.textContent = iniciales;
  if (brandTitle) brandTitle.textContent = configuracion.nombreTienda;
  if (brandSubtitle) brandSubtitle.textContent = configuracion.subtituloTienda;
  if (nombreUsuario) nombreUsuario.textContent = configuracion.nombreAdministrador;
  if (pageBadge) pageBadge.textContent = configuracion.mensajeBienvenida;

  mostrarSaludoUsuario(configuracion.nombreAdministrador);
}

/*
  FUNCIÓN: mostrarFechaActual
*/
function mostrarFechaActual() {
  const elementoFecha = document.getElementById("fecha-actual");
  if (!elementoFecha) return;

  const fecha = new Date();

  elementoFecha.textContent = fecha.toLocaleDateString("es-CO", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

/*
  FUNCIÓN: mostrarSaludoUsuario
*/
function mostrarSaludoUsuario(nombre = "Administrador") {
  const saludoUsuario = document.getElementById("saludo-usuario");
  const nombreUsuario = document.getElementById("nombre-usuario");

  if (saludoUsuario) {
    saludoUsuario.textContent = `${obtenerSaludo()}, ${nombre}`;
  }

  if (nombreUsuario) {
    nombreUsuario.textContent = nombre;
  }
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
  FUNCIÓN: cargarFiadosDesdeStorage
*/
function cargarFiadosDesdeStorage() {
  const fiadosGuardados = localStorage.getItem(CLAVE_FIADOS_STORAGE);

  if (fiadosGuardados) {
    return JSON.parse(fiadosGuardados);
  }

  return [];
}

/*
  FUNCIÓN: cargarGastosDesdeStorage
*/
function cargarGastosDesdeStorage() {
  const gastosGuardados = localStorage.getItem(CLAVE_GASTOS_STORAGE);

  if (gastosGuardados) {
    return JSON.parse(gastosGuardados);
  }

  return [];
}

/*
  FUNCIÓN: obtenerFechaVentaValida
*/
function obtenerFechaVentaValida(fechaTexto) {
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
  FUNCIÓN: esMismaFecha
*/
function esMismaFecha(fechaTexto) {
  const fecha = obtenerFechaVentaValida(fechaTexto);
  const hoy = new Date();

  if (!fecha) return false;

  return (
    fecha.getDate() === hoy.getDate() &&
    fecha.getMonth() === hoy.getMonth() &&
    fecha.getFullYear() === hoy.getFullYear()
  );
}

/*
  FUNCIÓN: calcularVentasHoy
*/
function calcularVentasHoy() {
  const ventasHoy = ventasData.filter((venta) => esMismaFecha(venta.fecha));
  return ventasHoy.reduce((acumulado, venta) => acumulado + Number(venta.total), 0);
}

/*
  FUNCIÓN: calcularCostoProductosVendidosHoy
*/
function calcularCostoProductosVendidosHoy() {
  const ventasHoy = ventasData.filter((venta) => esMismaFecha(venta.fecha));
  let costoTotal = 0;

  ventasHoy.forEach((venta) => {
    venta.items.forEach((itemVendido) => {
      if (typeof itemVendido.costoTotal !== "undefined") {
        costoTotal += Number(itemVendido.costoTotal);
        return;
      }

      if (typeof itemVendido.costoUnitario !== "undefined") {
        costoTotal += Number(itemVendido.costoUnitario) * Number(itemVendido.cantidad);
        return;
      }

      const producto = productosData.find(
        (productoActual) => productoActual.codigo === itemVendido.codigo
      );

      if (producto) {
        costoTotal += Number(producto.precioCompra) * Number(itemVendido.cantidad);
      }
    });
  });

  return costoTotal;
}

/*
  FUNCIÓN: calcularGastosHoy
*/
function calcularGastosHoy() {
  const gastosData = cargarGastosDesdeStorage();

  if (!Array.isArray(gastosData) || gastosData.length === 0) {
    return 0;
  }

  const gastosHoy = gastosData.filter((gasto) => esMismaFecha(gasto.fecha));

  return gastosHoy.reduce((acumulado, gasto) => acumulado + Number(gasto.monto), 0);
}

/*
  FUNCIÓN: calcularGananciaEstimadaHoy
*/
function calcularGananciaEstimadaHoy() {
  const ventasHoy = calcularVentasHoy();
  const costoProductos = calcularCostoProductosVendidosHoy();
  const gastosHoy = calcularGastosHoy();

  return ventasHoy - costoProductos - gastosHoy;
}

/*
  FUNCIÓN: calcularFiadoPendienteReal
*/
function calcularFiadoPendienteReal() {
  const fiadosData = cargarFiadosDesdeStorage();

  if (!Array.isArray(fiadosData) || fiadosData.length === 0) {
    return 0;
  }

  return fiadosData.reduce((acumulado, fiado) => {
    return acumulado + Number(fiado.saldoPendiente || 0);
  }, 0);
}

/*
  FUNCIÓN: calcularStockAlerta
*/
function calcularStockAlerta() {
  return productosData.filter(
    (producto) => Number(producto.stock) <= Number(producto.stockMinimo)
  ).length;
}

/*
  FUNCIÓN: obtenerUltimasVentas
*/
function obtenerUltimasVentas() {
  return ventasData.slice(0, 5).map((venta) => {
    const fechaValida = obtenerFechaVentaValida(venta.fecha);

    return {
      fecha: fechaValida ? fechaValida.toLocaleDateString("es-CO") : "Registro anterior",
      total: venta.total,
      medio: venta.medioPago
    };
  });
}

/*
  FUNCIÓN: obtenerFiadosRecientes
*/
function obtenerFiadosRecientes() {
  const hoy = new Date();
  const fiadosData = cargarFiadosDesdeStorage();

  if (!Array.isArray(fiadosData)) {
    return [];
  }

  return fiadosData
    .filter((fiado) => Number(fiado.saldoPendiente) > 0)
    .slice(0, 5)
    .map((fiado) => {
      const fechaVenta = obtenerFechaVentaValida(fiado.fecha);

      let dias = 0;
      if (fechaVenta) {
        const diferenciaMs = hoy - fechaVenta;
        dias = Math.floor(diferenciaMs / (1000 * 60 * 60 * 24));
      }

      return {
        cliente: fiado.cliente || "Sin nombre",
        saldo: fiado.saldoPendiente,
        dias: dias
      };
    });
}

/*
  FUNCIÓN: aplicarEstadoStock
*/
function aplicarEstadoStock(cantidad) {
  const stockElemento = document.getElementById("stock-alerta");
  if (!stockElemento) return;

  stockElemento.classList.remove("valor-positivo", "valor-negativo");

  if (cantidad === 0) {
    stockElemento.textContent = "Sin alertas";
    stockElemento.classList.add("valor-positivo");
    return;
  }

  stockElemento.textContent = `${cantidad} productos`;

  if (cantidad >= 5) {
    stockElemento.classList.add("valor-negativo");
  }
}

/*
  FUNCIÓN: aplicarEstiloResultado
*/
function aplicarEstiloResultado(elemento, valor) {
  if (!elemento) return;

  elemento.classList.remove("valor-positivo", "valor-negativo");

  if (valor < 0) {
    elemento.classList.add("valor-negativo");
  } else if (valor > 0) {
    elemento.classList.add("valor-positivo");
  }
}

/*
  FUNCIÓN: cargarResumen
*/
function cargarResumen() {
  const ventasHoy = document.getElementById("ventas-hoy");
  const gananciaEstimada = document.getElementById("ganancia-estimada");
  const fiadoPendiente = document.getElementById("fiado-pendiente");

  const totalVentasHoy = calcularVentasHoy();
  const totalGananciaHoy = calcularGananciaEstimadaHoy();
  const totalFiadoPendiente = calcularFiadoPendienteReal();
  const totalStockAlerta = calcularStockAlerta();

  ventasHoy.textContent = formatearMoneda(totalVentasHoy);
  gananciaEstimada.textContent = formatearMoneda(totalGananciaHoy);
  fiadoPendiente.textContent = formatearMoneda(totalFiadoPendiente);

  aplicarEstiloResultado(ventasHoy, totalVentasHoy);
  aplicarEstiloResultado(gananciaEstimada, totalGananciaHoy);
  aplicarEstiloResultado(fiadoPendiente, totalFiadoPendiente);
  aplicarEstadoStock(totalStockAlerta);
}

/*
  FUNCIÓN: cargarUltimasVentas
*/
function cargarUltimasVentas() {
  const tbody = document.getElementById("tabla-ultimas-ventas");
  const ultimasVentas = obtenerUltimasVentas();

  tbody.innerHTML = "";

  if (ultimasVentas.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="3">No hay ventas registradas.</td>
      </tr>
    `;
    return;
  }

  ultimasVentas.forEach((venta) => {
    const fila = document.createElement("tr");

    fila.innerHTML = `
      <td>${venta.fecha}</td>
      <td>${formatearMoneda(venta.total)}</td>
      <td>${venta.medio}</td>
    `;

    tbody.appendChild(fila);
  });
}

/*
  FUNCIÓN: cargarFiadosRecientes
*/
function cargarFiadosRecientes() {
  const tbody = document.getElementById("tabla-fiados-recientes");
  const fiadosRecientes = obtenerFiadosRecientes();

  tbody.innerHTML = "";

  if (fiadosRecientes.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="3">No hay fiados registrados.</td>
      </tr>
    `;
    return;
  }

  fiadosRecientes.forEach((fiado) => {
    const fila = document.createElement("tr");

    fila.innerHTML = `
      <td>${fiado.cliente}</td>
      <td>${formatearMoneda(fiado.saldo)}</td>
      <td>${fiado.dias}</td>
    `;

    tbody.appendChild(fila);
  });
}

/*
  FUNCIÓN: inicializarDashboard
*/
function inicializarDashboard() {
  cargarProductosDesdeStorage();
  cargarVentasDesdeStorage();
  aplicarConfiguracionVisual();
  mostrarFechaActual();
  cargarResumen();
  cargarUltimasVentas();
  cargarFiadosRecientes();
}

document.addEventListener("DOMContentLoaded", () => {
  inicializarDashboard();
});