// =============================================
// reportes.js
// =============================================

const CLAVE_PRODUCTOS_STORAGE = "productos_tienda_barrio";
const CLAVE_VENTAS_STORAGE = "ventas_tienda_barrio";
const CLAVE_GASTOS_STORAGE = "gastos_tienda_barrio";
const CLAVE_FIADOS_STORAGE = "fiados_tienda_barrio";
const CLAVE_CONFIGURACION_STORAGE = "configuracion_tienda_barrio";

let graficoReportes = null;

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
    mensajeBienvenida: "Inteligencia del negocio"
  };
}

/*
  FUNCIÓN: aplicar configuración visual en reportes
*/
function aplicarConfiguracionVisual() {
  const configuracion = cargarConfiguracionDesdeStorage();
  const iniciales = obtenerIniciales(configuracion.nombreTienda);

  const brandLogo = document.getElementById("brand-logo-reportes");
  const brandTitle = document.getElementById("brand-title-reportes");
  const brandSubtitle = document.getElementById("brand-subtitle-reportes");
  const usuarioTopbar = document.getElementById("usuario-reportes-topbar");
  const badge = document.getElementById("badge-reportes");

  if (brandLogo) brandLogo.textContent = iniciales;
  if (brandTitle) brandTitle.textContent = configuracion.nombreTienda;
  if (brandSubtitle) brandSubtitle.textContent = configuracion.subtituloTienda;
  if (usuarioTopbar) usuarioTopbar.textContent = configuracion.nombreAdministrador;
  if (badge) badge.textContent = configuracion.mensajeBienvenida || "Inteligencia del negocio";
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
  FUNCIÓN: obtener fecha segura
*/
function obtenerFechaSegura(fechaTexto) {
  if (!fechaTexto) return null;

  const fecha = new Date(fechaTexto);
  if (!isNaN(fecha.getTime())) {
    return fecha;
  }

  return null;
}

/*
  FUNCIÓN: obtener llave mensual
  -----------------------------------------
  Retorna formato YYYY-MM
*/
function obtenerLlaveMes(fechaTexto) {
  const fecha = obtenerFechaSegura(fechaTexto);
  if (!fecha) return null;

  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");

  return `${anio}-${mes}`;
}

/*
  FUNCIÓN: obtener nombre del mes
*/
function obtenerNombreMes(llaveMes) {
  if (!llaveMes) return "Sin fecha";

  const [anio, mes] = llaveMes.split("-");
  const fecha = new Date(Number(anio), Number(mes) - 1, 1);

  return fecha.toLocaleDateString("es-CO", {
    year: "numeric",
    month: "long"
  });
}

/*
  FUNCIÓN: calcular ventas acumuladas
*/
function calcularVentasAcumuladas() {
  return ventasData.reduce((acc, venta) => acc + Number(venta.total), 0);
}

/*
  FUNCIÓN: calcular gastos acumulados
*/
function calcularGastosAcumulados() {
  return gastosData.reduce((acc, gasto) => acc + Number(gasto.monto), 0);
}

/*
  FUNCIÓN: calcular fiado pendiente real
*/
function calcularFiadoPendiente() {
  return fiadosData.reduce((acc, fiado) => acc + Number(fiado.saldoPendiente || 0), 0);
}

/*
  FUNCIÓN: calcular costo total vendido
*/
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

/*
  FUNCIÓN: calcular utilidad estimada
*/
function calcularUtilidadEstimada() {
  const ventas = calcularVentasAcumuladas();
  const costos = calcularCostoTotalVendido();
  const gastos = calcularGastosAcumulados();

  return ventas - costos - gastos;
}

/*
  FUNCIÓN: obtener datos resumen
*/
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
  FUNCIÓN: obtener resumen medios de pago
*/
function obtenerResumenMediosPago() {
  const resumen = {
    EFECTIVO: 0,
    TARJETA: 0,
    FIADO: 0
  };

  ventasData.forEach((venta) => {
    const medio = venta.medioPago;
    if (resumen[medio] !== undefined) {
      resumen[medio] += Number(venta.total);
    }
  });

  return resumen;
}

/*
  FUNCIÓN: obtener productos más vendidos
*/
function obtenerProductosMasVendidos() {
  const acumuladoProductos = {};

  ventasData.forEach((venta) => {
    venta.items.forEach((item) => {
      if (!acumuladoProductos[item.nombre]) {
        acumuladoProductos[item.nombre] = 0;
      }

      acumuladoProductos[item.nombre] += Number(item.cantidad);
    });
  });

  return Object.entries(acumuladoProductos)
    .sort((a, b) => b[1] - a[1]);
}

/*
  FUNCIÓN: obtener ventas por mes
*/
function obtenerVentasPorMes() {
  const acumulado = {};

  ventasData.forEach((venta) => {
    const llave = obtenerLlaveMes(venta.fecha);
    if (!llave) return;

    if (!acumulado[llave]) {
      acumulado[llave] = 0;
    }

    acumulado[llave] += Number(venta.total);
  });

  return Object.entries(acumulado)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([llave, total]) => ({
      mes: obtenerNombreMes(llave),
      llave,
      total
    }));
}

/*
  FUNCIÓN: obtener gastos por mes
*/
function obtenerGastosPorMes() {
  const acumulado = {};

  gastosData.forEach((gasto) => {
    const llave = obtenerLlaveMes(gasto.fecha);
    if (!llave) return;

    if (!acumulado[llave]) {
      acumulado[llave] = 0;
    }

    acumulado[llave] += Number(gasto.monto);
  });

  return Object.entries(acumulado)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([llave, total]) => ({
      mes: obtenerNombreMes(llave),
      llave,
      total
    }));
}

/*
  FUNCIÓN: obtener costos por mes
*/
function obtenerCostosPorMes() {
  const acumulado = {};

  ventasData.forEach((venta) => {
    const llave = obtenerLlaveMes(venta.fecha);
    if (!llave) return;

    if (!acumulado[llave]) {
      acumulado[llave] = 0;
    }

    venta.items.forEach((item) => {
      if (typeof item.costoTotal !== "undefined") {
        acumulado[llave] += Number(item.costoTotal);
      } else if (typeof item.costoUnitario !== "undefined") {
        acumulado[llave] += Number(item.costoUnitario) * Number(item.cantidad);
      } else {
        const producto = productosData.find((p) => p.codigo === item.codigo);
        if (producto) {
          acumulado[llave] += Number(producto.precioCompra) * Number(item.cantidad);
        }
      }
    });
  });

  return Object.entries(acumulado)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([llave, total]) => ({
      mes: obtenerNombreMes(llave),
      llave,
      total
    }));
}

/*
  FUNCIÓN: obtener utilidad por mes
*/
function obtenerUtilidadPorMes() {
  const ventasMes = obtenerVentasPorMes();
  const costosMes = obtenerCostosPorMes();
  const gastosMes = obtenerGastosPorMes();

  const mapa = {};

  ventasMes.forEach((item) => {
    if (!mapa[item.llave]) {
      mapa[item.llave] = {
        mes: item.mes,
        ventas: 0,
        costos: 0,
        gastos: 0,
        utilidad: 0
      };
    }
    mapa[item.llave].ventas = item.total;
  });

  costosMes.forEach((item) => {
    if (!mapa[item.llave]) {
      mapa[item.llave] = {
        mes: item.mes,
        ventas: 0,
        costos: 0,
        gastos: 0,
        utilidad: 0
      };
    }
    mapa[item.llave].costos = item.total;
  });

  gastosMes.forEach((item) => {
    if (!mapa[item.llave]) {
      mapa[item.llave] = {
        mes: item.mes,
        ventas: 0,
        costos: 0,
        gastos: 0,
        utilidad: 0
      };
    }
    mapa[item.llave].gastos = item.total;
  });

  return Object.entries(mapa)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([, item]) => {
      item.utilidad = item.ventas - item.costos - item.gastos;
      return item;
    });
}

/*
  FUNCIÓN: aplicar estilo positivo/negativo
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
  FUNCIÓN: cargar tarjetas resumen
*/
function cargarTarjetasResumen() {
  const { ventas, costos, gastos, fiados, utilidad } = obtenerDatosResumen();

  const reporteVentas = document.getElementById("reporte-ventas");
  const reporteCostos = document.getElementById("reporte-costos");
  const reporteGastos = document.getElementById("reporte-gastos");
  const reporteFiados = document.getElementById("reporte-fiados");
  const reporteUtilidad = document.getElementById("reporte-utilidad");

  reporteVentas.textContent = formatearMoneda(ventas);
  reporteCostos.textContent = formatearMoneda(costos);
  reporteGastos.textContent = formatearMoneda(gastos);
  reporteFiados.textContent = formatearMoneda(fiados);
  reporteUtilidad.textContent = formatearMoneda(utilidad);

  aplicarEstiloResultado(reporteVentas, ventas);
  aplicarEstiloResultado(reporteCostos, costos > 0 ? -costos : 0);
  aplicarEstiloResultado(reporteGastos, gastos > 0 ? -gastos : 0);
  aplicarEstiloResultado(reporteFiados, fiados);
  aplicarEstiloResultado(reporteUtilidad, utilidad);
}

/*
  FUNCIÓN: renderizar cálculo de utilidad
*/
function renderizarCalculoUtilidad() {
  const tbody = document.getElementById("tabla-calculo-utilidad");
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
  FUNCIÓN: renderizar medios de pago
*/
function renderizarMediosPago() {
  const tbody = document.getElementById("tabla-medios-pago");
  tbody.innerHTML = "";

  const resumen = obtenerResumenMediosPago();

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
  FUNCIÓN: renderizar productos más vendidos
*/
function renderizarProductosMasVendidos() {
  const tbody = document.getElementById("tabla-productos-vendidos");
  tbody.innerHTML = "";

  const productosOrdenados = obtenerProductosMasVendidos();

  if (productosOrdenados.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="2">Sin datos</td>
      </tr>
    `;
    return;
  }

  productosOrdenados.forEach(([nombre, cantidad]) => {
    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td>${nombre}</td>
      <td>${cantidad}</td>
    `;
    tbody.appendChild(fila);
  });
}

/*
  FUNCIÓN: renderizar gráfica principal
*/
function renderizarGraficaReportes() {
  const canvas = document.getElementById("grafico-reportes");
  if (!canvas) return;

  const { ventas, costos, gastos, utilidad } = obtenerDatosResumen();

  if (graficoReportes) {
    graficoReportes.destroy();
  }

  graficoReportes = new Chart(canvas, {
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
          borderRadius: 10,
          maxBarThickness: 60
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 700
      },
      plugins: {
        legend: {
          display: false
        },
        title: {
          display: true,
          text: "Resumen financiero de la tienda",
          font: {
            size: 16,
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
          beginAtZero: false,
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
  FUNCIÓN: crear hoja desde arreglo con ancho de columnas
*/
function crearHojaConAnchos(datos, anchos = []) {
  const hoja = XLSX.utils.json_to_sheet(datos);
  if (anchos.length > 0) {
    hoja["!cols"] = anchos.map((w) => ({ wch: w }));
  }
  return hoja;
}

/*
  FUNCIÓN: exportar a Excel
  -----------------------------------------
  Mejora estructura del archivo con estadísticas mensuales.
*/
function exportarExcel() {
  const configuracion = cargarConfiguracionDesdeStorage();
  const { ventas, costos, gastos, fiados, utilidad } = obtenerDatosResumen();

  const libro = XLSX.utils.book_new();

  const hojaResumen = crearHojaConAnchos(
    [
      { Concepto: "Tienda", Valor: configuracion.nombreTienda },
      { Concepto: "Administrador", Valor: configuracion.nombreAdministrador },
      { Concepto: "Fecha de generación", Valor: new Date().toLocaleString("es-CO") },
      { Concepto: "", Valor: "" },
      { Concepto: "Ventas acumuladas", Valor: ventas },
      { Concepto: "Costo de lo vendido", Valor: costos },
      { Concepto: "Gastos acumulados", Valor: gastos },
      { Concepto: "Fiado pendiente", Valor: fiados },
      { Concepto: "Utilidad estimada", Valor: utilidad }
    ],
    [28, 24]
  );

  const ventasPorMes = obtenerVentasPorMes().map((item) => ({
    Mes: item.mes,
    Total: item.total
  }));

  const gastosPorMes = obtenerGastosPorMes().map((item) => ({
    Mes: item.mes,
    Total: item.total
  }));

  const utilidadPorMes = obtenerUtilidadPorMes().map((item) => ({
    Mes: item.mes,
    Ventas: item.ventas,
    Costos: item.costos,
    Gastos: item.gastos,
    Utilidad: item.utilidad
  }));

  const resumenMedios = Object.entries(obtenerResumenMediosPago()).map(([medio, total]) => ({
    "Medio de pago": medio,
    Total: total
  }));

  const productosVendidos = obtenerProductosMasVendidos().map(([nombre, cantidad]) => ({
    Producto: nombre,
    "Cantidad vendida": cantidad
  }));

  const conceptos = [
    {
      Concepto: "Ventas acumuladas",
      Explicacion: "Es todo el dinero que ha entrado por las ventas registradas en el sistema."
    },
    {
      Concepto: "Costo de lo vendido",
      Explicacion: "Es lo que costaron los productos que ya se vendieron."
    },
    {
      Concepto: "Gastos acumulados",
      Explicacion: "Es la suma de pagos del negocio como servicios, arriendo y otros egresos."
    },
    {
      Concepto: "Fiado pendiente",
      Explicacion: "Es el dinero que todavía deben pagar los clientes por ventas fiadas."
    },
    {
      Concepto: "Utilidad estimada",
      Explicacion: "Es lo que queda después de restar a las ventas el costo de los productos vendidos y también los gastos."
    }
  ];

  const hojaVentasMes = crearHojaConAnchos(ventasPorMes, [22, 18]);
  const hojaGastosMes = crearHojaConAnchos(gastosPorMes, [22, 18]);
  const hojaUtilidadMes = crearHojaConAnchos(utilidadPorMes, [22, 18, 18, 18, 18]);
  const hojaMedios = crearHojaConAnchos(resumenMedios, [22, 18]);
  const hojaProductos = crearHojaConAnchos(productosVendidos, [34, 18]);
  const hojaConceptos = crearHojaConAnchos(conceptos, [24, 80]);

  XLSX.utils.book_append_sheet(libro, hojaResumen, "Resumen");
  XLSX.utils.book_append_sheet(libro, hojaVentasMes, "Ventas por mes");
  XLSX.utils.book_append_sheet(libro, hojaGastosMes, "Gastos por mes");
  XLSX.utils.book_append_sheet(libro, hojaUtilidadMes, "Utilidad por mes");
  XLSX.utils.book_append_sheet(libro, hojaMedios, "Medios de pago");
  XLSX.utils.book_append_sheet(libro, hojaProductos, "Productos vendidos");
  XLSX.utils.book_append_sheet(libro, hojaConceptos, "Conceptos");

  XLSX.writeFile(libro, "Reporte_Tienda_Barrio_Mensual.xlsx");
  mostrarToast("Excel exportado con estadísticas mensuales.", "success");
}

/*
  FUNCIÓN: agregar encabezado PDF
*/
function agregarEncabezadoPDF(pdf, configuracion) {
  pdf.setFillColor(18, 52, 86);
  pdf.rect(0, 0, 210, 22, "F");

  pdf.setTextColor(255, 255, 255);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(18);
  pdf.text(configuracion.nombreTienda || "Tienda de Barrio", 14, 14);

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  pdf.text(`Administrador: ${configuracion.nombreAdministrador || "Administrador"}`, 136, 10);
  pdf.text(`Fecha: ${new Date().toLocaleString("es-CO")}`, 136, 16);

  pdf.setTextColor(15, 23, 42);
}

/*
  FUNCIÓN: exportar a PDF
*/
function exportarPDF() {
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF("p", "mm", "a4");
  const configuracion = cargarConfiguracionDesdeStorage();
  const { ventas, costos, gastos, fiados, utilidad } = obtenerDatosResumen();

  agregarEncabezadoPDF(pdf, configuracion);

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(15);
  pdf.text("Resumen financiero", 14, 32);

  pdf.autoTable({
    startY: 36,
    theme: "grid",
    styles: {
      fontSize: 10,
      cellPadding: 3
    },
    headStyles: {
      fillColor: [22, 163, 74]
    },
    head: [["Concepto", "Valor"]],
    body: [
      ["Ventas acumuladas", formatearMoneda(ventas)],
      ["Costo de lo vendido", formatearMoneda(costos)],
      ["Gastos acumulados", formatearMoneda(gastos)],
      ["Fiado pendiente", formatearMoneda(fiados)],
      ["Utilidad estimada", formatearMoneda(utilidad)]
    ]
  });

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(14);
  pdf.text("Fórmula de la utilidad", 14, pdf.lastAutoTable.finalY + 12);

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  pdf.text(
    "Ventas acumuladas - costo de lo vendido - gastos acumulados = utilidad estimada",
    14,
    pdf.lastAutoTable.finalY + 19
  );

  const canvas = document.getElementById("grafico-reportes");
  if (canvas) {
    const imagenGrafico = canvas.toDataURL("image/png", 1.0);
    pdf.addImage(imagenGrafico, "PNG", 14, pdf.lastAutoTable.finalY + 26, 182, 72);
  }

  const resumenMedios = obtenerResumenMediosPago();
  const mediosBody = Object.entries(resumenMedios).map(([medio, total]) => [medio, formatearMoneda(total)]);

  pdf.autoTable({
    startY: pdf.lastAutoTable.finalY + 104,
    theme: "striped",
    styles: {
      fontSize: 9,
      cellPadding: 2.5
    },
    headStyles: {
      fillColor: [18, 52, 86]
    },
    head: [["Medio de pago", "Total"]],
    body: mediosBody
  });

  const productosBody = obtenerProductosMasVendidos().map(([nombre, cantidad]) => [nombre, String(cantidad)]);

  pdf.autoTable({
    startY: pdf.lastAutoTable.finalY + 8,
    theme: "striped",
    styles: {
      fontSize: 9,
      cellPadding: 2.5
    },
    headStyles: {
      fillColor: [18, 52, 86]
    },
    head: [["Producto", "Cantidad vendida"]],
    body: productosBody.length > 0 ? productosBody : [["Sin datos", "0"]]
  });

  pdf.addPage();
  agregarEncabezadoPDF(pdf, configuracion);

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(15);
  pdf.text("Interpretación sencilla del reporte", 14, 32);

  pdf.autoTable({
    startY: 38,
    theme: "grid",
    styles: {
      fontSize: 10,
      cellPadding: 3
    },
    headStyles: {
      fillColor: [22, 163, 74]
    },
    head: [["Concepto", "Explicación"]],
    body: [
      ["Ventas acumuladas", "Es todo el dinero que ha entrado por las ventas registradas en el sistema."],
      ["Costo de lo vendido", "Es lo que costaron los productos que ya se vendieron. No es el precio de venta, sino el costo de compra."],
      ["Gastos acumulados", "Es la suma de pagos del negocio como servicios, arriendo, transporte, papelería y otros egresos."],
      ["Fiado pendiente", "Es el dinero que los clientes todavía deben pagar por ventas fiadas."],
      ["Utilidad estimada", "Es lo que queda después de restar a las ventas el costo de los productos vendidos y también los gastos."]
    ]
  });

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(14);
  pdf.text("Lectura rápida para el tendero", 14, pdf.lastAutoTable.finalY + 14);

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  pdf.text("• Si la utilidad sale en verde, el negocio está dejando ganancia estimada.", 14, pdf.lastAutoTable.finalY + 22);
  pdf.text("• Si la utilidad sale en rojo, hay pérdida estimada en el periodo revisado.", 14, pdf.lastAutoTable.finalY + 28);
  pdf.text("• Si el fiado pendiente sube, hay más dinero por cobrar a clientes.", 14, pdf.lastAutoTable.finalY + 34);
  pdf.text("• Si los gastos suben demasiado, la utilidad disminuye aunque las ventas sean buenas.", 14, pdf.lastAutoTable.finalY + 40);
  pdf.text("• Este reporte sirve como apoyo para revisar el estado general del negocio.", 14, pdf.lastAutoTable.finalY + 46);

  pdf.save("Reporte_Tienda_Barrio_Profesional.pdf");
  mostrarToast("Reporte en PDF exportado correctamente.", "success");
}

/*
  FUNCIÓN: inicializar exportaciones
*/
function inicializarExportaciones() {
  const btnExcel = document.getElementById("btn-exportar-excel");
  const btnPDF = document.getElementById("btn-exportar-pdf");

  btnExcel.addEventListener("click", exportarExcel);
  btnPDF.addEventListener("click", exportarPDF);
}

/*
  FUNCIÓN: inicializar módulo
*/
function inicializarModuloReportes() {
  cargarProductosDesdeStorage();
  cargarVentasDesdeStorage();
  cargarGastosDesdeStorage();
  cargarFiadosDesdeStorage();

  aplicarConfiguracionVisual();
  cargarTarjetasResumen();
  renderizarCalculoUtilidad();
  renderizarMediosPago();
  renderizarProductosMasVendidos();
  renderizarGraficaReportes();
  inicializarExportaciones();
}

document.addEventListener("DOMContentLoaded", () => {
  inicializarModuloReportes();
});