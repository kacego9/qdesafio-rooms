/**
 * Configuración de entornos.
 * Para desarrollo local: servidor en http://localhost:3000
 * Para producción: cambiar SERVER_URL a tu servidor desplegado en Render/Railway
 */
export const environment = {
  production: false,
  // URL del servidor de Socket.IO
  serverUrl: 'http://localhost:3000'
};
