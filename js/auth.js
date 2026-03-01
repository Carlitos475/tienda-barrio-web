// ======================================================
// AUTH.JS
// Protección general de sesión para Tienda de Barrio
// ======================================================

(function () {
  const CLAVES = {
    usuarios: "usuarios_tienda_barrio",
    sesion: "sesion_tienda_barrio",
    configuracion: "configuracion_tienda_barrio",
  };

  const USUARIO_POR_DEFECTO = {
    usuario: "admin",
    password: "1234",
    nombre: "Administrador",
    rol: "admin",
    activo: true,
  };

  const CONFIG_DEFAULT = {
    nombreTienda: "Tienda de Barrio",
    subtitulo: "Tu tienda de confianza",
    administrador: "Administrador",
    mensajeCorto: "solo lo mejor a tu alcance",
  };

  function leerJSON(clave, valorPorDefecto) {
    try {
      const dato = localStorage.getItem(clave);
      return dato ? JSON.parse(dato) : valorPorDefecto;
    } catch (error) {
      console.warn(`No se pudo leer la clave ${clave}:`, error);
      return valorPorDefecto;
    }
  }

  function guardarJSON(clave, valor) {
    localStorage.setItem(clave, JSON.stringify(valor));
  }

  function inicializarUsuarios() {
    const usuarios = leerJSON(CLAVES.usuarios, null);

    if (!usuarios || !Array.isArray(usuarios) || usuarios.length === 0) {
      guardarJSON(CLAVES.usuarios, [USUARIO_POR_DEFECTO]);
    }
  }

  function normalizarConfiguracion() {
    const config = leerJSON(CLAVES.configuracion, null);

    if (!config || typeof config !== "object") {
      guardarJSON(CLAVES.configuracion, CONFIG_DEFAULT);
      return CONFIG_DEFAULT;
    }

    const configuracionFinal = {
      nombreTienda: config.nombreTienda || CONFIG_DEFAULT.nombreTienda,
      subtitulo: config.subtitulo || CONFIG_DEFAULT.subtitulo,
      administrador: config.administrador || CONFIG_DEFAULT.administrador,
      mensajeCorto: config.mensajeCorto || CONFIG_DEFAULT.mensajeCorto,
    };

    guardarJSON(CLAVES.configuracion, configuracionFinal);
    return configuracionFinal;
  }

  function obtenerSesion() {
    return leerJSON(CLAVES.sesion, null);
  }

  function guardarSesion(sesion) {
    guardarJSON(CLAVES.sesion, sesion);
  }

  function cerrarSesion() {
    localStorage.removeItem(CLAVES.sesion);
    window.location.href = "login.html";
  }

  function haySesionActiva() {
    const sesion = obtenerSesion();

    if (!sesion) return false;
    if (!sesion.usuario) return false;

    // Si la sesión no debía recordarse, igual seguirá mientras no se cierre navegador.
    // En este proyecto se mantiene con localStorage para simplicidad visual/local.
    return true;
  }

  function protegerPagina() {
    const paginaActual = window.location.pathname.split("/").pop().toLowerCase();

    const paginasPublicas = ["login.html", ""];
    const esLogin = paginaActual === "login.html";
    const esPublica = paginasPublicas.includes(paginaActual);

    if (!esLogin && !haySesionActiva() && !esPublica) {
      window.location.href = "login.html";
      return;
    }

    if (esLogin && haySesionActiva()) {
      window.location.href = "admin.html";
    }
  }

  function aplicarConfiguracionVisual() {
    const config = normalizarConfiguracion();
    const sesion = obtenerSesion();

    const loginTitulo = document.getElementById("loginTituloTienda");
    const loginSubtitulo = document.getElementById("loginSubtituloTienda");
    const loginBadge = document.getElementById("loginBadge");
    const loginLogo = document.getElementById("loginLogo");

    if (loginTitulo) loginTitulo.textContent = config.nombreTienda;
    if (loginSubtitulo) {
      loginSubtitulo.textContent = config.subtitulo || "Ingresa al sistema";
    }
    if (loginBadge) {
      loginBadge.textContent = config.mensajeCorto || "Sistema administrativo";
    }
    if (loginLogo) {
      loginLogo.textContent = obtenerIniciales(config.nombreTienda);
    }

    // Aplica nombre del usuario en la interfaz si existe un espacio visible
    const posiblesEtiquetasUsuario = document.querySelectorAll(
      "#nombreUsuarioActual, .nombre-usuario-actual, .top-user-name, .user-name"
    );

    posiblesEtiquetasUsuario.forEach((elemento) => {
      if (sesion && sesion.nombreVisible) {
        elemento.textContent = sesion.nombreVisible;
      } else if (config.administrador) {
        elemento.textContent = config.administrador;
      }
    });
  }

  function obtenerIniciales(texto) {
    if (!texto || typeof texto !== "string") return "TB";

    const palabras = texto.trim().split(/\s+/).filter(Boolean);

    if (palabras.length === 1) {
      return palabras[0].slice(0, 2).toUpperCase();
    }

    return (palabras[0][0] + palabras[1][0]).toUpperCase();
  }

  function conectarBotonesCerrarSesion() {
    const botones = Array.from(document.querySelectorAll("button, a"));

    botones.forEach((boton) => {
      const texto = (boton.textContent || "").trim().toLowerCase();

      const coincideTexto = texto === "cerrar sesión" || texto === "cerrar sesion";
      const coincideAtributo =
        boton.id === "btnCerrarSesion" ||
        boton.classList.contains("btn-cerrar-sesion");

      if (coincideTexto || coincideAtributo) {
        boton.addEventListener("click", function (e) {
          e.preventDefault();
          cerrarSesion();
        });
      }
    });
  }

  // API global para usar desde otros archivos si hace falta
  window.AuthTienda = {
    CLAVES,
    leerJSON,
    guardarJSON,
    inicializarUsuarios,
    normalizarConfiguracion,
    obtenerSesion,
    guardarSesion,
    cerrarSesion,
    haySesionActiva,
    protegerPagina,
    aplicarConfiguracionVisual,
  };

  // Inicialización automática
  inicializarUsuarios();
  normalizarConfiguracion();
  protegerPagina();

  document.addEventListener("DOMContentLoaded", function () {
    aplicarConfiguracionVisual();
    conectarBotonesCerrarSesion();
  });
})();