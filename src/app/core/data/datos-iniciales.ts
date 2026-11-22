import { AccionModeracion, Categoria, Comentario, Tema, Usuario } from '../models/models';

/** Fecha ISO relativa a "ahora" para que la demo siempre se vea reciente. */
function hace(dias: number, horas = 0): string {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() - dias);
  fecha.setHours(fecha.getHours() - horas);
  return fecha.toISOString();
}

export const USUARIOS_INICIALES: Usuario[] = [
  {
    id: 1, nombre: 'Administrador Bralomeo', email: 'admin@foro.cl', password: 'Admin123!', rol: 'ADMIN',
    fechaRegistro: hace(120), fechaNacimiento: '1995-03-14', color: '#5B4BDB',
    bio: 'Cuido que el foro sea un buen lugar para conversar.',
  },
  {
    id: 2, nombre: 'Camila Moderadora', email: 'moderador@foro.cl', password: 'Modera123!', rol: 'MODERADOR',
    fechaRegistro: hace(90), fechaNacimiento: '1998-07-02', color: '#22C3A6',
    bio: 'Moderadora de día, gamer de noche.',
  },
  {
    id: 3, nombre: 'Sofía Rojas', email: 'sofia@foro.cl', password: 'Sofia123!', rol: 'USUARIO',
    fechaRegistro: hace(60), fechaNacimiento: '2001-11-20', color: '#E84A8A',
    bio: 'Programadora full stack y fan de las series cortas.',
  },
  {
    id: 4, nombre: 'Diego Muñoz', email: 'diego@foro.cl', password: 'Diego123!', rol: 'USUARIO',
    fechaRegistro: hace(45), fechaNacimiento: '1999-05-09', color: '#FF7A59',
    bio: 'Corredor amateur y coleccionista de indies.',
  },
  {
    id: 5, nombre: 'Valentina Soto', email: 'valentina@foro.cl', password: 'Valen123!', rol: 'USUARIO',
    fechaRegistro: hace(20), fechaNacimiento: '2003-01-30', color: '#3A8DFF',
    bio: 'Estudiante de ingeniería. Siempre con audífonos.',
  },
];

export const CATEGORIAS_INICIALES: Categoria[] = [
  { id: 1, nombre: 'Tecnología', descripcion: 'Programación, hardware, gadgets e inteligencia artificial', icono: 'bi-cpu', color: '#5B4BDB' },
  { id: 2, nombre: 'Videojuegos', descripcion: 'Lanzamientos, recomendaciones y partidas en línea', icono: 'bi-controller', color: '#FF7A59' },
  { id: 3, nombre: 'Deportes', descripcion: 'Fútbol, básquetbol, running y todo lo que te mueva', icono: 'bi-trophy', color: '#22C3A6' },
  { id: 4, nombre: 'Música', descripcion: 'Bandas, conciertos, instrumentos y playlists', icono: 'bi-music-note-beamed', color: '#E84A8A' },
  { id: 5, nombre: 'Cine y Series', descripcion: 'Estrenos, reseñas y maratones', icono: 'bi-film', color: '#F5A524' },
  { id: 6, nombre: 'Educación', descripcion: 'Estudio, cursos, tips y recursos de aprendizaje', icono: 'bi-mortarboard', color: '#3A8DFF' },
];

export const TEMAS_INICIALES: Tema[] = [
  {
    id: 1, titulo: '¿Qué teclado mecánico recomiendan para programar?', categoriaId: 1, usuarioId: 3,
    contenido: 'Estoy buscando un teclado mecánico silencioso para programar muchas horas. ¿Switches rojos o marrones? Mi presupuesto es medio y me gustaría que fuera inalámbrico.',
    fechaCreacion: hace(0, 3), estado: 'ACTIVO', vistas: 132, likes: [2, 4, 5],
  },
  {
    id: 2, titulo: 'Los mejores juegos indie del año', categoriaId: 2, usuarioId: 4,
    contenido: 'Armemos una lista con los juegos indie que más les han gustado este año. Yo parto: uno de plataformas precioso y un roguelike que me robó el fin de semana.',
    fechaCreacion: hace(1, 2), estado: 'ACTIVO', vistas: 245, likes: [1, 3, 5],
  },
  {
    id: 3, titulo: 'Rutina para correr mis primeros 10K', categoriaId: 3, usuarioId: 5,
    contenido: 'Llevo un mes trotando 5K tres veces por semana. ¿Qué plan me recomiendan para llegar a los 10K sin lesionarme? ¿Conviene hacer fuerza también?',
    fechaCreacion: hace(2), estado: 'ACTIVO', vistas: 98, likes: [4],
  },
  {
    id: 4, titulo: 'Series para ver en un fin de semana', categoriaId: 5, usuarioId: 3,
    contenido: 'Busco miniseries cortas que se puedan terminar en un par de días. Me gustan los thrillers y las comedias negras.',
    fechaCreacion: hace(3, 5), estado: 'ACTIVO', vistas: 310, likes: [1, 2, 4, 5],
  },
  {
    id: 5, titulo: 'Angular 19 vs React: ¿cuál aprender primero?', categoriaId: 1, usuarioId: 5,
    contenido: 'Estoy terminando el ramo de Full Stack y quiero profundizar en un framework. ¿Qué me recomiendan para el mercado laboral en Chile?',
    fechaCreacion: hace(4), estado: 'ACTIVO', vistas: 410, likes: [1, 3],
  },
  {
    id: 6, titulo: 'Playlist colaborativa para estudiar', categoriaId: 4, usuarioId: 2,
    contenido: 'Hagamos una playlist de lo-fi, jazz y bandas sonoras para concentrarse. Dejen sus canciones favoritas en los comentarios.',
    fechaCreacion: hace(5), estado: 'ACTIVO', vistas: 187, likes: [3, 5],
  },
  {
    id: 7, titulo: 'Técnica Pomodoro: ¿les funciona?', categoriaId: 6, usuarioId: 4,
    contenido: 'He probado estudiar en bloques de 25 minutos, pero me cuesta volver después del descanso. ¿Qué variaciones usan?',
    fechaCreacion: hace(6), estado: 'ACTIVO', vistas: 76, likes: [5],
  },
  {
    id: 8, titulo: '¿Vale la pena el pase de temporada?', categoriaId: 2, usuarioId: 5,
    contenido: 'Mi juego favorito sacó un pase con cuatro expansiones. ¿Lo compran por adelantado o esperan las reseñas?',
    fechaCreacion: hace(8), estado: 'ACTIVO', vistas: 64, likes: [],
  },
  {
    id: 9, titulo: 'Película recomendada para ver en familia', categoriaId: 5, usuarioId: 4,
    contenido: 'Este domingo tenemos noche de cine con mis sobrinos (8 y 12 años). ¿Ideas que nos gusten a todos?',
    fechaCreacion: hace(10), estado: 'ACTIVO', vistas: 58, likes: [3],
  },
  {
    id: 10, titulo: 'Vendo cuentas pirateadas baratas', categoriaId: 4, usuarioId: 4,
    contenido: 'Escríbanme por interno para comprar cuentas premium a mitad de precio.',
    fechaCreacion: hace(11), estado: 'BANEADO', motivoBaneo: 'Venta de contenido ilegal: incumple las normas del foro',
    vistas: 12, likes: [],
  },
  {
    id: 11, titulo: 'Cómo armar un setup de escritorio ergonómico', categoriaId: 1, usuarioId: 2,
    contenido: 'Comparto lo que aprendí: altura del monitor, silla, luz natural y pausas activas. ¿Qué agregarían?',
    fechaCreacion: hace(13), estado: 'ACTIVO', vistas: 150, likes: [1, 3, 4, 5],
  },
  {
    id: 12, titulo: 'Final del campeonato: predicciones', categoriaId: 3, usuarioId: 3,
    contenido: '¿Quién creen que gana la final del domingo? Dejen su marcador y vemos quién acierta.',
    fechaCreacion: hace(15), estado: 'ACTIVO', vistas: 203, likes: [2, 4],
  },
];

export const COMENTARIOS_INICIALES: Comentario[] = [
  { id: 1, temaId: 1, usuarioId: 4, contenido: 'Switches marrones: tienen feedback táctil y no son tan ruidosos.', fecha: hace(0, 2), estado: 'ACTIVO' },
  { id: 2, temaId: 1, usuarioId: 5, contenido: 'Yo uso rojos con anillos amortiguadores y es súper silencioso.', fecha: hace(0, 1), estado: 'ACTIVO' },
  { id: 3, temaId: 2, usuarioId: 3, contenido: 'Un metroidvania con arte dibujado a mano sigue siendo mi favorito.', fecha: hace(1), estado: 'ACTIVO' },
  { id: 4, temaId: 2, usuarioId: 2, contenido: '¡Buen tema! Agrego un juego de granja cooperativo que es perfecto para jugar en pareja.', fecha: hace(0, 20), estado: 'ACTIVO' },
  { id: 5, temaId: 3, usuarioId: 4, contenido: 'Sube un 10% de distancia por semana y descansa un día entre salidas.', fecha: hace(1, 6), estado: 'ACTIVO' },
  { id: 6, temaId: 3, usuarioId: 3, contenido: 'Eres un inútil, no sabes nada de deporte.', fecha: hace(1, 4), estado: 'BANEADO', motivoBaneo: 'Lenguaje ofensivo hacia otro usuario' },
  { id: 7, temaId: 4, usuarioId: 5, contenido: 'Una miniserie británica de seis capítulos sobre un robo es lo mejor que vi este año.', fecha: hace(3), estado: 'ACTIVO' },
  { id: 8, temaId: 5, usuarioId: 1, contenido: 'Lo importante son las bases: TypeScript, componentes y consumo de APIs. Después cambiar es fácil.', fecha: hace(3, 10), estado: 'ACTIVO' },
  { id: 9, temaId: 5, usuarioId: 4, contenido: 'En mi práctica usan Angular con Spring Boot, así que voto Angular.', fecha: hace(3, 8), estado: 'ACTIVO' },
  { id: 10, temaId: 6, usuarioId: 3, contenido: 'Agrego bandas sonoras de videojuegos: son ideales para concentrarse.', fecha: hace(4), estado: 'ACTIVO' },
  { id: 11, temaId: 7, usuarioId: 5, contenido: 'Yo hago 50/10 y me funciona mejor que 25/5.', fecha: hace(5), estado: 'ACTIVO' },
  { id: 12, temaId: 11, usuarioId: 4, contenido: 'Un apoya pies cambió totalmente mi postura.', fecha: hace(12), estado: 'ACTIVO' },
  { id: 13, temaId: 12, usuarioId: 5, contenido: '2 a 1 en el alargue, lo veo clarito.', fecha: hace(14), estado: 'ACTIVO' },
];

export const ACCIONES_INICIALES: AccionModeracion[] = [
  { id: 1, tipoContenido: 'TEMA', contenidoId: 10, accion: 'BANEAR', motivo: 'Venta de contenido ilegal: incumple las normas del foro', moderadorId: 2, fecha: hace(10) },
  { id: 2, tipoContenido: 'COMENTARIO', contenidoId: 6, accion: 'BANEAR', motivo: 'Lenguaje ofensivo hacia otro usuario', moderadorId: 2, fecha: hace(1, 3) },
];
