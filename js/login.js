// ======================================================
// LOGIN.JS
// Manejo del acceso al sistema
// ======================================================

document.addEventListener("DOMContentLoaded", function () {
  const formLogin = document.getElementById("formLogin");
  const inputUsuario = document.getElementById("usuario");
  const inputPassword = document.getElementById("password");
  const inputRecordarSesion = document.getElementById("recordarSesion");
  const mensaje = document.getElementById("loginMensaje");
  const togglePassword = document.getElementById("togglePassword");

  if (!formLogin) return;

  function mostrarMensaje(texto, tipo = "error") {
    mensaje.textContent = texto;
    mensaje.className = `login-message ${tipo}`;
  }

  function limpiarMensaje() {
    mensaje.textContent = "";
    mensaje.className = "login-message";
  }

  togglePassword?.addEventListener("click", function () {
    const esPassword = inputPassword.type === "password";
    inputPassword.type = esPassword ? "text" : "password";
    togglePassword.textContent = esPassword ? "Ocultar" : "Ver";
  });

  formLogin.addEventListener("submit", function (e) {
    e.preventDefault();
    limpiarMensaje();

    const usuario = inputUsuario.value.trim();
    const password = inputPassword.value.trim();
    const recordar = inputRecordarSesion.checked;

    if (!usuario || !password) {
      mostrarMensaje("Debes ingresar usuario y contraseña.");
      return;
    }

    const usuarios = AuthTienda.leerJSON(AuthTienda.CLAVES.usuarios, []);

    const usuarioEncontrado = usuarios.find(
      (item) =>
        item.activo !== false &&
        item.usuario.toLowerCase() === usuario.toLowerCase() &&
        item.password === password
    );

    if (!usuarioEncontrado) {
      mostrarMensaje("Usuario o contraseña incorrectos.");
      return;
    }

    const config = AuthTienda.normalizarConfiguracion();

    const sesion = {
      usuario: usuarioEncontrado.usuario,
      rol: usuarioEncontrado.rol || "admin",
      nombreVisible:
        usuarioEncontrado.nombre ||
        config.administrador ||
        "Administrador",
      recordar: recordar,
      fechaLogin: new Date().toISOString(),
    };

    AuthTienda.guardarSesion(sesion);

    mostrarMensaje("Acceso correcto. Redirigiendo...", "success");

    setTimeout(() => {
      window.location.href = "admin.html";
    }, 700);
  });
});