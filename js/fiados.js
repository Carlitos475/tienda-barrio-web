// =============================================
// fiados.js
// =============================================

const CLAVE_VENTAS_STORAGE = "ventas_tienda_barrio";
const CLAVE_FIADOS_STORAGE = "fiados_tienda_barrio";
const CLAVE_ABONOS_STORAGE = "abonos_tienda_barrio";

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
  FUNCIÓN: obtenerFechaValida
*/
function obtenerFechaValida(fechaTexto) {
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
    fiadosData = JSON.parse(fiadosGuardados);
  }
}

/*
  FUNCIÓN: cargarAbonosDesdeStorage
*/
function cargarAbonosDesdeStorage() {
  const abonosGuardados = localStorage.getItem(CLAVE_ABONOS_STORAGE);

  if (abonosGuardados) {
    abonosData = JSON.parse(abonosGuardados);
  }
}

/*
  FUNCIÓN: guardarFiadosEnStorage
*/
function guardarFiadosEnStorage() {
  localStorage.setItem(CLAVE_FIADOS_STORAGE, JSON.stringify(fiadosData));
}

/*
  FUNCIÓN: guardarAbonosEnStorage
*/
function guardarAbonosEnStorage() {
  localStorage.setItem(CLAVE_ABONOS_STORAGE, JSON.stringify(abonosData));
}

/*
  FUNCIÓN: construirFiadosDesdeVentas
*/
function construirFiadosDesdeVentas() {
  const ventasFiadas = ventasData.filter((venta) => venta.medioPago === "FIADO");

  ventasFiadas.forEach((venta, index) => {
    const idFiado = `FIADO_${index}_${venta.total}_${venta.cliente}`;
    const yaExiste = fiadosData.some((fiado) => fiado.id === idFiado);

    if (!yaExiste) {
      fiadosData.push({
        id: idFiado,
        cliente: venta.cliente || "Sin nombre",
        fecha: venta.fecha,
        totalFiado: Number(venta.total),
        abonado: 0,
        saldoPendiente: Number(venta.total),
        estado: "PENDIENTE"
      });
    }
  });

  guardarFiadosEnStorage();
}

/*
  FUNCIÓN: calcularDiasTranscurridos
*/
function calcularDiasTranscurridos(fechaTexto) {
  const fecha = obtenerFechaValida(fechaTexto);
  if (!fecha) return 0;

  const hoy = new Date();
  const diferenciaMs = hoy - fecha;

  return Math.floor(diferenciaMs / (1000 * 60 * 60 * 24));
}

/*
  FUNCIÓN: obtenerClaseEstadoFiado
*/
function obtenerClaseEstadoFiado(estado, dias) {
  if (estado === "PAGADO") {
    return "status status--success";
  }

  if (dias > 15) {
    return "status status--danger";
  }

  return "status status--warning";
}

/*
  FUNCIÓN: renderizarTablaFiados
*/
function renderizarTablaFiados() {
  const tbody = document.getElementById("tabla-fiados");
  const contador = document.getElementById("contador-fiados");

  tbody.innerHTML = "";
  contador.textContent = `${fiadosData.length} registros`;

  if (fiadosData.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7">No hay fiados registrados.</td>
      </tr>
    `;
    return;
  }

  fiadosData.forEach((fiado) => {
    const fila = document.createElement("tr");
    const dias = calcularDiasTranscurridos(fiado.fecha);
    const claseEstado = obtenerClaseEstadoFiado(fiado.estado, dias);

    const fechaValida = obtenerFechaValida(fiado.fecha);
    const fechaTexto = fechaValida ? fechaValida.toLocaleDateString("es-CO") : "Registro anterior";

    fila.innerHTML = `
      <td>${fiado.cliente}</td>
      <td>${fechaTexto}</td>
      <td>${formatearMoneda(fiado.totalFiado)}</td>
      <td>${formatearMoneda(fiado.abonado)}</td>
      <td>${formatearMoneda(fiado.saldoPendiente)}</td>
      <td>${dias}</td>
      <td><span class="${claseEstado}">${fiado.estado}</span></td>
    `;

    tbody.appendChild(fila);
  });
}

/*
  FUNCIÓN: renderizarTablaAbonos
*/
function renderizarTablaAbonos() {
  const tbody = document.getElementById("tabla-abonos");
  const contador = document.getElementById("contador-abonos");

  tbody.innerHTML = "";
  contador.textContent = `${abonosData.length} abonos`;

  if (abonosData.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="3">No hay abonos registrados.</td>
      </tr>
    `;
    return;
  }

  abonosData
    .slice()
    .reverse()
    .forEach((abono) => {
      const fila = document.createElement("tr");

      const fechaValida = obtenerFechaValida(abono.fecha);
      const fechaTexto = fechaValida ? fechaValida.toLocaleString("es-CO") : "Registro anterior";

      fila.innerHTML = `
        <td>${abono.cliente}</td>
        <td>${fechaTexto}</td>
        <td>${formatearMoneda(abono.monto)}</td>
      `;

      tbody.appendChild(fila);
    });
}

/*
  FUNCIÓN: cargarSelectFiados
*/
function cargarSelectFiados() {
  const selectFiado = document.getElementById("select-fiado");

  selectFiado.innerHTML = `<option value="">Seleccione una cuenta</option>`;

  fiadosData
    .filter((fiado) => fiado.estado === "PENDIENTE")
    .forEach((fiado) => {
      const option = document.createElement("option");
      option.value = fiado.id;
      option.textContent = `${fiado.cliente} - Saldo: ${formatearMoneda(fiado.saldoPendiente)}`;
      selectFiado.appendChild(option);
    });
}

/*
  FUNCIÓN: registrarAbono
*/
function registrarAbono(event) {
  event.preventDefault();

  const idFiado = document.getElementById("select-fiado").value;
  const montoAbono = Number(document.getElementById("monto-abono").value);

  if (!idFiado) {
    mostrarToast("Debes seleccionar un fiado.", "error");
    return;
  }

  if (montoAbono <= 0) {
    mostrarToast("El monto del abono debe ser mayor a cero.", "error");
    return;
  }

  const fiado = fiadosData.find((item) => item.id === idFiado);

  if (!fiado) {
    mostrarToast("No se encontró la cuenta seleccionada.", "error");
    return;
  }

  if (montoAbono > fiado.saldoPendiente) {
    mostrarToast(`El abono no puede superar el saldo pendiente (${formatearMoneda(fiado.saldoPendiente)}).`, "error");
    return;
  }

  fiado.abonado += montoAbono;
  fiado.saldoPendiente -= montoAbono;

  if (fiado.saldoPendiente === 0) {
    fiado.estado = "PAGADO";
  }

  abonosData.push({
    fiadoId: fiado.id,
    cliente: fiado.cliente,
    fecha: new Date().toISOString(),
    monto: montoAbono
  });

  guardarFiadosEnStorage();
  guardarAbonosEnStorage();

  document.getElementById("form-abono").reset();

  cargarResumenFiados();
  renderizarTablaFiados();
  renderizarTablaAbonos();
  cargarSelectFiados();

  mostrarToast("Abono registrado correctamente.", "success");
}

/*
  FUNCIÓN: cargarResumenFiados
*/
function cargarResumenFiados() {
  const totalPendiente = fiadosData.reduce((acc, fiado) => acc + Number(fiado.saldoPendiente), 0);
  const pendientes = fiadosData.filter((fiado) => fiado.estado === "PENDIENTE").length;
  const pagados = fiadosData.filter((fiado) => fiado.estado === "PAGADO").length;
  const enMora = fiadosData.filter((fiado) => fiado.estado === "PENDIENTE" && calcularDiasTranscurridos(fiado.fecha) > 15).length;

  document.getElementById("fiados-total-pendiente").textContent = formatearMoneda(totalPendiente);
  document.getElementById("fiados-cantidad-pendientes").textContent = pendientes;
  document.getElementById("fiados-cantidad-pagados").textContent = pagados;
  document.getElementById("fiados-en-mora").textContent = enMora;
}

/*
  FUNCIÓN: inicializarEventos
*/
function inicializarEventos() {
  const formularioAbono = document.getElementById("form-abono");
  formularioAbono.addEventListener("submit", registrarAbono);
}

/*
  FUNCIÓN: inicializarModuloFiados
*/
function inicializarModuloFiados() {
  cargarVentasDesdeStorage();
  cargarFiadosDesdeStorage();
  cargarAbonosDesdeStorage();
  construirFiadosDesdeVentas();
  cargarResumenFiados();
  renderizarTablaFiados();
  renderizarTablaAbonos();
  cargarSelectFiados();
  inicializarEventos();
}

document.addEventListener("DOMContentLoaded", () => {
  inicializarModuloFiados();
});