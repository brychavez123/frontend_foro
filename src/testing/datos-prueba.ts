import { BehaviorSubject, of } from 'rxjs';

import { ComentarioDto, ContenidoModeradoDto, TemaDto, UsuarioDto } from '../app/core/http/api.models';
import {
  AccionVista,
  Autor,
  Categoria,
  ComentarioVista,
  Estadisticas,
  ResumenModeracion,
  Rol,
  TemaVista,
  Usuario,
} from '../app/core/models/models';

/** Datos y dobles de prueba compartidos por las pruebas unitarias (no forman parte de la app). */

export const API = {
  usuarios: 'http://localhost:8081/api',
  foro: 'http://localhost:8082/api',
  moderacion: 'http://localhost:8083/api',
};

export function usuario(parcial: Partial<Usuario> = {}): Usuario {
  return {
    id: 3,
    nombre: 'Sofía Rojas',
    email: 'sofia@foro.cl',
    rol: 'USUARIO',
    fechaRegistro: '2025-01-10',
    fechaNacimiento: '2001-11-20',
    bio: 'Programadora full stack',
    color: '#E84A8A',
    ...parcial,
  };
}

export const ADMIN = usuario({ id: 1, nombre: 'Administrador Bralomeo', email: 'admin@foro.cl', rol: 'ADMIN', color: '#5B4BDB' });
export const MODERADOR = usuario({ id: 2, nombre: 'Camila Moderadora', email: 'moderador@foro.cl', rol: 'MODERADOR', color: '#22C3A6' });
export const SOFIA = usuario();

export const CATEGORIAS: Categoria[] = [
  { id: 1, nombre: 'Tecnología', descripcion: 'Programación y hardware', icono: 'bi-cpu', color: '#5B4BDB' },
  { id: 2, nombre: 'Videojuegos', descripcion: 'Lanzamientos y partidas', icono: 'bi-controller', color: '#FF7A59' },
];

export function autor(parcial: Partial<Autor> = {}): Autor {
  return { id: 3, nombre: 'Sofía Rojas', color: '#E84A8A', bio: 'Bio', fechaRegistro: '2025-01-10', ...parcial };
}

export function tema(parcial: Partial<TemaVista> = {}): TemaVista {
  return {
    id: 10,
    titulo: '¿Qué teclado mecánico recomiendan?',
    contenido: 'Busco un teclado silencioso para programar muchas horas.',
    fechaCreacion: '2026-12-01T10:00:00',
    estado: 'ACTIVO',
    usuarioId: 3,
    categoriaId: 1,
    categoriaNombre: 'Tecnología',
    vistas: 5,
    likes: [4],
    totalComentarios: 1,
    autor: autor(),
    categoria: CATEGORIAS[0],
    ...parcial,
  };
}

export function comentario(parcial: Partial<ComentarioVista> = {}): ComentarioVista {
  return {
    id: 100,
    contenido: 'Switches marrones, sin duda.',
    fecha: '2026-12-02T10:00:00',
    estado: 'ACTIVO',
    temaId: 10,
    usuarioId: 4,
    autor: autor({ id: 4, nombre: 'Diego Muñoz', color: '#FF7A59', rol: 'USUARIO' }),
    tema: { id: 10, titulo: '¿Qué teclado mecánico recomiendan?' },
    ...parcial,
  };
}

export function accion(parcial: Partial<AccionVista> = {}): AccionVista {
  return {
    id: 50,
    tipoContenido: 'TEMA',
    contenidoId: 10,
    accion: 'BANEAR',
    motivo: 'Spam o publicidad',
    moderadorId: 2,
    moderadorNombre: 'Camila Moderadora',
    moderador: { nombre: 'Camila Moderadora' },
    fecha: '2026-12-03T10:00:00',
    descripcionContenido: '¿Qué teclado mecánico recomiendan?',
    ...parcial,
  };
}

export const RESUMEN: ResumenModeracion = {
  temasActivos: 4,
  temasBaneados: 1,
  comentariosActivos: 6,
  comentariosBaneados: 1,
  totalBaneos: 2,
  totalDesbaneos: 0,
  acciones7dias: 2,
};

export const ESTADISTICAS: Estadisticas = { temas: 4, comentarios: 6, usuarios: 5 };

// ---------- DTO tal como los envían los microservicios ----------

export function usuarioDto(parcial: Partial<UsuarioDto> = {}): UsuarioDto {
  return {
    id: 3,
    nombre: 'Sofía Rojas',
    email: 'sofia@foro.cl',
    rol: 'USUARIO',
    fechaRegistro: '2025-01-10',
    fechaNacimiento: '2001-11-20',
    bio: 'Programadora full stack',
    color: '#E84A8A',
    ...parcial,
  };
}

export function temaDto(parcial: Partial<TemaDto> = {}): TemaDto {
  return {
    id: 10,
    titulo: '¿Qué teclado mecánico recomiendan?',
    contenido: 'Busco un teclado silencioso para programar muchas horas.',
    fechaCreacion: '2026-12-01T10:00:00',
    estado: 'ACTIVO',
    categoriaId: 1,
    categoria: 'Tecnología',
    autorId: 3,
    autor: 'Sofía Rojas',
    totalComentarios: 1,
    vistas: 5,
    likes: [4],
    autorColor: '#E84A8A',
    autorBio: 'Bio',
    autorFechaRegistro: '2025-01-10',
    ...parcial,
  };
}

export function comentarioDto(parcial: Partial<ComentarioDto> = {}): ComentarioDto {
  return {
    id: 100,
    contenido: 'Switches marrones, sin duda.',
    fecha: '2026-12-02T10:00:00',
    estado: 'ACTIVO',
    temaId: 10,
    autorId: 4,
    autor: 'Diego Muñoz',
    autorColor: '#FF7A59',
    autorRol: 'USUARIO',
    ...parcial,
  };
}

export function contenidoDto(parcial: Partial<ContenidoModeradoDto> = {}): ContenidoModeradoDto {
  return {
    tipo: 'TEMA',
    id: 10,
    titulo: '¿Qué teclado mecánico recomiendan?',
    contenido: 'Busco un teclado silencioso',
    fecha: '2026-12-01T10:00:00',
    estado: 'ACTIVO',
    categoria: 'Tecnología',
    autorId: 3,
    autor: 'Sofía Rojas',
    ...parcial,
  };
}

// ---------- Dobles de servicios ----------

/** AuthService falso: mantiene la sesión en un BehaviorSubject y espía las llamadas HTTP. */
export function authFalso(inicial: Usuario | null = null) {
  const usuario$ = new BehaviorSubject<Usuario | null>(inicial);
  return {
    usuario$,
    get usuario() {
      return usuario$.value;
    },
    token: inicial ? 'dG9rZW4=' : null,
    tieneRol: (...roles: Rol[]) => !!usuario$.value && roles.includes(usuario$.value.rol),
    puedeModerar: () => !!usuario$.value && ['MODERADOR', 'ADMIN'].includes(usuario$.value.rol),
    esAutorOAdmin: (id: number) => !!usuario$.value && (usuario$.value.id === id || usuario$.value.rol === 'ADMIN'),
    passwordCorrecta: jasmine.createSpy('passwordCorrecta').and.returnValue(true),
    login: jasmine.createSpy('login').and.returnValue(of(SOFIA)),
    logout: jasmine.createSpy('logout').and.callFake(() => usuario$.next(null)),
    registrar: jasmine.createSpy('registrar').and.returnValue(of(SOFIA)),
    solicitarRecuperacion: jasmine.createSpy('solicitarRecuperacion').and.returnValue(of({ mensaje: 'ok', codigo: '123456', minutosValidez: 10 })),
    restablecerPassword: jasmine.createSpy('restablecerPassword').and.returnValue(of('ok')),
    actualizarSesion: jasmine.createSpy('actualizarSesion'),
  };
}

/** ForoFacade falsa: observables con datos fijos y espías para cada acción. */
export function facadeFalsa(sesion: Usuario | null = null) {
  const temas = [tema(), tema({ id: 11, titulo: 'Los mejores indies del año', categoriaId: 2, categoria: CATEGORIAS[1], likes: [], vistas: 50, totalComentarios: 3 })];
  return {
    usuario$: new BehaviorSubject<Usuario | null>(sesion),
    categorias$: new BehaviorSubject<Categoria[]>(CATEGORIAS),
    usuarios$: new BehaviorSubject<Usuario[]>([ADMIN, MODERADOR, SOFIA]),
    estadisticas$: new BehaviorSubject<Estadisticas | null>(ESTADISTICAS),
    resumenModeracion$: new BehaviorSubject<ResumenModeracion | null>(RESUMEN),
    temas$: new BehaviorSubject<TemaVista[]>(temas),
    temasActivos$: new BehaviorSubject<TemaVista[]>(temas),
    categoriasConConteo$: new BehaviorSubject(CATEGORIAS.map((c) => ({ ...c, totalTemas: 1 }))),
    autoresDestacados$: new BehaviorSubject<Autor[]>([autor()]),
    temasModeracion$: new BehaviorSubject<TemaVista[]>([tema(), tema({ id: 12, estado: 'BANEADO', motivoBaneo: 'Spam' })]),
    comentariosModeracion$: new BehaviorSubject<ComentarioVista[]>([comentario(), comentario({ id: 101, estado: 'BANEADO', motivoBaneo: 'Ofensivo' })]),
    historial$: new BehaviorSubject<AccionVista[]>([accion(), accion({ id: 51, accion: 'DESBANEAR', tipoContenido: 'COMENTARIO', motivo: undefined })]),
    usuarioActual: sesion,
    inicializar: jasmine.createSpy('inicializar'),
    refrescar: jasmine.createSpy('refrescar'),
    tema$: jasmine.createSpy('tema$').and.callFake((id: number) => of(temas.find((t) => t.id === id))),
    comentariosDeTema$: jasmine.createSpy('comentariosDeTema$').and.returnValue(of([comentario()])),
    temasDeCategoria$: jasmine.createSpy('temasDeCategoria$').and.returnValue(of(temas)),
    temasDeUsuario$: jasmine.createSpy('temasDeUsuario$').and.returnValue(of(temas)),
    categoria$: jasmine.createSpy('categoria$').and.callFake((id: number) => of(CATEGORIAS.find((c) => c.id === id))),
    buscarEnServidor$: jasmine.createSpy('buscarEnServidor$').and.returnValue(of(temas)),
    buscar: jasmine.createSpy('buscar').and.callFake((lista: TemaVista[]) => lista),
    ordenar: jasmine.createSpy('ordenar').and.callFake((lista: TemaVista[]) => lista),
    publicarTema: jasmine.createSpy('publicarTema').and.returnValue(of(tema({ id: 99 }))),
    editarTema: jasmine.createSpy('editarTema').and.returnValue(of(tema())),
    eliminarTema: jasmine.createSpy('eliminarTema').and.returnValue(of(undefined)),
    registrarVista: jasmine.createSpy('registrarVista'),
    alternarLike: jasmine.createSpy('alternarLike').and.returnValue(of(true)),
    comentar: jasmine.createSpy('comentar').and.returnValue(of(comentario())),
    editarComentario: jasmine.createSpy('editarComentario').and.returnValue(of(comentario())),
    eliminarComentario: jasmine.createSpy('eliminarComentario').and.returnValue(of(undefined)),
    cargarModeracion: jasmine.createSpy('cargarModeracion'),
    moderar: jasmine.createSpy('moderar').and.returnValue(of(undefined)),
    eliminarRegistroModeracion: jasmine.createSpy('eliminarRegistroModeracion').and.returnValue(of(undefined)),
    contarPorEstado: jasmine.createSpy('contarPorEstado').and.returnValue(0),
    cargarUsuarios: jasmine.createSpy('cargarUsuarios'),
    cambiarRol: jasmine.createSpy('cambiarRol').and.returnValue(of(SOFIA)),
    eliminarUsuario: jasmine.createSpy('eliminarUsuario').and.returnValue(of(undefined)),
    crearCategoria: jasmine.createSpy('crearCategoria').and.returnValue(of(CATEGORIAS[0])),
    actualizarCategoria: jasmine.createSpy('actualizarCategoria').and.returnValue(of(CATEGORIAS[0])),
    eliminarCategoria: jasmine.createSpy('eliminarCategoria').and.returnValue(of(undefined)),
    nombreCategoriaDisponible: jasmine.createSpy('nombreCategoriaDisponible').and.returnValue(true),
  };
}

/** NotificacionService falso. */
export function notificacionesFalsas() {
  return jasmine.createSpyObj('NotificacionService', ['exito', 'error', 'info', 'aviso', 'cerrar']);
}
