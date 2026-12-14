/**
 * URLs de los microservicios. La evaluación pide ejecutar todo en local:
 * ms-usuarios (8081), ms-foro (8082) y ms-moderacion (8083).
 */
export const environment = {
  production: false,
  api: {
    usuarios: 'http://localhost:8081/api',
    foro: 'http://localhost:8082/api',
    moderacion: 'http://localhost:8083/api',
  },
};
