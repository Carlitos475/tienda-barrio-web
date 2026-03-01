// =============================================
// dashboard-data.js
// =============================================
// Este archivo contiene datos de prueba del dashboard.
// Más adelante estos datos se podrán reemplazar
// por datos reales traídos desde una base de datos o API.

// Objeto principal con toda la información del dashboard
const dashboardData = {
  // Resumen superior del panel
  resumen: {
    ventasHoy: 185000,
    gananciaEstimada: 52000,
    fiadoPendiente: 73000,
    stockAlerta: 4
  },

  // Lista de últimas ventas registradas
  ultimasVentas: [
    {
      fecha: "13/02/2026",
      total: 25000,
      medio: "EFECTIVO"
    },
    {
      fecha: "13/02/2026",
      total: 18000,
      medio: "TARJETA"
    },
    {
      fecha: "13/02/2026",
      total: 12000,
      medio: "FIADO"
    }
  ],

  // Lista de fiados recientes
  fiadosRecientes: [
    {
      cliente: "María González",
      saldo: 20000,
      dias: 3
    },
    {
      cliente: "José Ramírez",
      saldo: 15000,
      dias: 7
    },
    {
      cliente: "Ana Torres",
      saldo: 38000,
      dias: 12
    }
  ]
};