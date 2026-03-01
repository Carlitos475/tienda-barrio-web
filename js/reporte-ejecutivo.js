// =============================================
// reporte-ejecutivo.js
// =============================================

const CLAVE_PRODUCTOS_STORAGE = "productos_tienda_barrio";
const CLAVE_VENTAS_STORAGE = "ventas_tienda_barrio";
const CLAVE_GASTOS_STORAGE = "gastos_tienda_barrio";
const CLAVE_FIADOS_STORAGE = "fiados_tienda_barrio";
const CLAVE_CONFIGURACION_STORAGE = "configuracion_tienda_barrio";

let graficoEjecutivo = null;

/*
  FUNCIÓN: formatearMoneda
*/
function formatearMoneda(valor) {
  return `$ ${Number(valor).toLocaleString("es-CO")}`;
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
  FUNCIÓN: cargar configuración
*/
function cargarConfiguracionDesdeStorage() {
  const data = localStorage.getItem(CLAVE_CONFIGURACION_STORAGE);

  if (data) {
    return JSON.parse(data);
  }

  return {
    nombreTienda: "Tienda de Barrio",
    subtituloTienda: "Panel administrador",
    nombreAdministrador: "Administrador",
    mensajeBienvenida: "Panel principal"
  };
}

/*
  FUNCIÓN: cargar datos desde storage
*/
function cargarProductosDesdeStorage() {
  const data = localStorage.getItem(CLAVE_PRODUCTOS_STORAGE);
  if (data) productosData = JSON.parse(data);
}

function cargarVentasDesdeStorage() {
  const data = localStorage.getItem(CLAVE_VENTAS_STORAGE);
  if (data) ventasData = JSON.parse(data);
}

function cargarGastosDesdeStorage() {
  const data = localStorage.getItem(CLAVE_GASTOS_STORAGE);
  if (data) gastosData = JSON.parse(data);
}

function cargarFiadosDesdeStorage() {
  const data = localStorage.getItem(CLAVE_FIADOS_STORAGE);
  if (data) fiadosData = JSON.parse(data);
}

/*
  FUNCIÓN: calcular resumen
*/
function calcularVentasAcumuladas() {
  return ventasData.reduce((acc, venta) => acc + Number(venta.total), 0);
}

function calcularGastosAcumulados() {
  return gastosData.reduce((acc, gasto) => acc + Number(gasto.monto), 0);
}

function calcularFiadoPendiente() {
  return fiadosData.reduce((acc, fiado) => acc + Number(fiado.saldoPendiente || 0), 0);
}

function calcularCostoTotalVendido() {
  let costoTotal = 0;

  ventasData.forEach((venta) => {
    venta.items.forEach((item) => {
      if (typeof item.costoTotal !== "undefined") {
        costoTotal += Number(item.costoTotal);
        return;
      }

      if (typeof item.costoUnitario !== "undefined") {
        costoTotal += Number(item.costoUnitario) * Number(item.cantidad);
        return;
      }

      const producto = productosData.find((p) => p.codigo === item.codigo);

      if (producto) {
        costoTotal += Number(producto.precioCompra) * Number(item.cantidad);
      }
    });
  });

  return costoTotal;
}

function calcularUtilidadEstimada() {
  return calcularVentasAcumuladas() - calcularCostoTotalVendido() - calcularGastosAcumulados();
}

function obtenerDatosResumen() {
  return {
    ventas: calcularVentasAcumuladas(),
    costos: calcularCostoTotalVendido(),
    gastos: calcularGastosAcumulados(),
    fiados: calcularFiadoPendiente(),
    utilidad: calcularUtilidadEstimada()
  };
}

/*
  FUNCIÓN: obtener medios de pago
*/
function obtenerResumenMediosPago() {
  const resumen = {
    EFECTIVO: 0,
    TARJETA: 0,
    FIADO: 0
  };

  ventasData.forEach((venta) => {
    if (resumen[venta.medioPago] !== undefined) {
      resumen[venta.medioPago] += Number(venta.total);
    }
  });

  return resumen;
}

/*
  FUNCIÓN: obtener productos más vendidos
*/
function obtenerProductosMasVendidos() {
  const acumulado = {};

  ventasData.forEach((venta) => {
    venta.items.forEach((item) => {
      if (!acumulado[item.nombre]) {
        acumulado[item.nombre] = 0;
      }

      acumulado[item.nombre] += Number(item.cantidad);
    });
  });

  return Object.entries(acumulado)
    .sort((a, b) => b[1] - a[1]);
}

/*
  FUNCIÓN: aplicar configuración visual
*/
function aplicarConfiguracionVisual() {
  const configuracion = cargarConfiguracionDesdeStorage();

  document.getElementById("ejecutivo-nombre-tienda").textContent = configuracion.nombreTienda;
  document.getElementById("ejecutivo-subtitulo").textContent = configuracion.subtituloTienda;
  document.getElementById("ejecutivo-administrador").textContent = configuracion.nombreAdministrador;
  document.getElementById("ejecutivo-fecha").textContent = new Date().toLocaleString("es-CO");
}

/*
  FUNCIÓN: cargar tarjetas
*/
function cargarTarjetasEjecutivas() {
  const { ventas, costos, gastos, fiados, utilidad } = obtenerDatosResumen();

  const ventasEl = document.getElementById("ejecutivo-ventas");
  const costosEl = document.getElementById("ejecutivo-costos");
  const gastosEl = document.getElementById("ejecutivo-gastos");
  const fiadosEl = document.getElementById("ejecutivo-fiados");
  const utilidadEl = document.getElementById("ejecutivo-utilidad");

  ventasEl.textContent = formatearMoneda(ventas);
  costosEl.textContent = formatearMoneda(costos);
  gastosEl.textContent = formatearMoneda(gastos);
  fiadosEl.textContent = formatearMoneda(fiados);
  utilidadEl.textContent = formatearMoneda(utilidad);

  utilidadEl.classList.remove("valor-positivo", "valor-negativo");
  if (utilidad > 0) utilidadEl.classList.add("valor-positivo");
  if (utilidad < 0) utilidadEl.classList.add("valor-negativo");
}

/*
  FUNCIÓN: renderizar tabla utilidad
*/
function renderizarTablaUtilidad() {
  const tbody = document.getElementById("tabla-ejecutivo-utilidad");
  const { ventas, costos, gastos, utilidad } = obtenerDatosResumen();

  const claseUtilidad = utilidad < 0 ? "valor-negativo" : utilidad > 0 ? "valor-positivo" : "";

  tbody.innerHTML = `
    <tr>
      <td>Ventas acumuladas</td>
      <td>${formatearMoneda(ventas)}</td>
    </tr>
    <tr>
      <td>(-) Costo de lo vendido</td>
      <td>${formatearMoneda(costos)}</td>
    </tr>
    <tr>
      <td>(-) Gastos acumulados</td>
      <td>${formatearMoneda(gastos)}</td>
    </tr>
    <tr>
      <td><strong>(=) Utilidad estimada</strong></td>
      <td><strong class="${claseUtilidad}">${formatearMoneda(utilidad)}</strong></td>
    </tr>
  `;
}

/*
  FUNCIÓN: renderizar medios
*/
function renderizarTablaMedios() {
  const tbody = document.getElementById("tabla-ejecutivo-medios");
  const resumen = obtenerResumenMediosPago();

  tbody.innerHTML = "";

  Object.entries(resumen).forEach(([medio, total]) => {
    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td>${medio}</td>
      <td>${formatearMoneda(total)}</td>
    `;
    tbody.appendChild(fila);
  });
}

/*
  FUNCIÓN: renderizar productos
*/
function renderizarTablaProductos() {
  const tbody = document.getElementById("tabla-ejecutivo-productos");
  const productos = obtenerProductosMasVendidos();

  tbody.innerHTML = "";

  if (productos.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="2">Sin datos</td>
      </tr>
    `;
    return;
  }

  productos.forEach(([nombre, cantidad]) => {
    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td>${nombre}</td>
      <td>${cantidad}</td>
    `;
    tbody.appendChild(fila);
  });
}

/*
  FUNCIÓN: renderizar gráfica
*/
function renderizarGraficoEjecutivo() {
  const canvas = document.getElementById("grafico-ejecutivo");
  if (!canvas) return;

  const { ventas, costos, gastos, utilidad } = obtenerDatosResumen();

  if (graficoEjecutivo) {
    graficoEjecutivo.destroy();
  }

  graficoEjecutivo = new Chart(canvas, {
    type: "bar",
    data: {
      labels: [
        "Ventas acumuladas",
        "Costo de lo vendido",
        "Gastos acumulados",
        "Utilidad estimada"
      ],
      datasets: [
        {
          label: "Valor en pesos",
          data: [ventas, costos, gastos, utilidad],
          borderRadius: 12,
          maxBarThickness: 70
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        title: {
          display: true,
          text: "Resumen general del negocio",
          font: {
            size: 18,
            weight: "bold"
          }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              return formatearMoneda(context.raw);
            }
          }
        }
      },
      scales: {
        y: {
          ticks: {
            callback: function(value) {
              return "$ " + Number(value).toLocaleString("es-CO");
            }
          }
        }
      }
    }
  });
}

/*
  FUNCIÓN: imprimir
*/
function inicializarImpresion() {
  const btn = document.getElementById("btn-imprimir-ejecutivo");
  btn.addEventListener("click", () => {
    window.print();
  });
}

/*
  FUNCIÓN: inicializar vista
*/
function inicializarReporteEjecutivo() {
  cargarProductosDesdeStorage();
  cargarVentasDesdeStorage();
  cargarGastosDesdeStorage();
  cargarFiadosDesdeStorage();

  aplicarConfiguracionVisual();
  cargarTarjetasEjecutivas();
  renderizarTablaUtilidad();
  renderizarTablaMedios();
  renderizarTablaProductos();
  renderizarGraficoEjecutivo();
  inicializarImpresion();
}

document.addEventListener("DOMContentLoaded", () => {
  inicializarReporteEjecutivo();
});