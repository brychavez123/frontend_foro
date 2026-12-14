/**
 * URLs de los microservicios.
 *
 * - En local (localhost): se llama directo a ms-usuarios (8081), ms-foro (8082) y ms-moderacion (8083).
 * - En la EC2 (cualquier otro host): se usan rutas relativas "/api", y el Nginx de la EC2
 *   las reparte a cada microservicio (/api/usuarios → 8081, /api/moderacion → 8083, /api/ → 8082).
 */
const host = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
const esLocal = host === 'localhost' || host === '127.0.0.1';

export const environment = {
  production: false,
  api: esLocal
    ? {
        usuarios: 'http://localhost:8081/api',
        foro: 'http://localhost:8082/api',
        moderacion: 'http://localhost:8083/api',
      }
    : {
        usuarios: '/api',
        foro: '/api',
        moderacion: '/api',
      },
};
