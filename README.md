# Bralomeo Foro — Frontend del Sistema de Foros en Línea

Aplicación **Angular 19** de "Bralomeo Foro". Desarrollo Full Stack III (DSY2205) — Experiencia 2.

> Según las instrucciones de la evaluación, el front **funciona por separado del backend**: toda la información se maneja con **listas y arreglos de Angular** (`src/app/core/data/datos-iniciales.ts`). Además se guarda una copia en `localStorage` para no perder los cambios al recargar. El botón "Restablecer datos de demostración" del pie de página vuelve a los datos de ejemplo.

## Tecnologías
Angular 19 (componentes standalone, signals, control flow `@if/@for`) · RxJS · Bootstrap 5.3 (grilla de 12 columnas) · Bootstrap Icons · CSS propio · Docker + Nginx

## Cuentas de prueba
| Rol | Email | Contraseña |
|---|---|---|
| Administrador | admin@foro.cl | Admin123! |
| Moderador | moderador@foro.cl | Modera123! |
| Usuario | sofia@foro.cl | Sofia123! |
| Usuario | diego@foro.cl | Diego123! |

En el login hay botones para cargar cada cuenta con un clic.

## Pantallas
| Ruta | Pantalla | Acceso |
|---|---|---|
| `/` | Inicio: hero, categorías, temas recientes, tendencias | Todos |
| `/login` | Inicio de sesión | Invitados |
| `/registro` | Registro de usuarios | Invitados |
| `/recuperar` | Recuperar contraseña en 3 pasos (email, código, nueva clave) | Todos |
| `/perfil` | Modificación de perfil, cambio de contraseña y mis temas | Con sesión |
| `/categorias` y `/categorias/:id` | 6 categorías, con filtro y orden de temas | Todos |
| `/buscar?q=` | Búsqueda por texto, categoría y orden | Todos |
| `/temas/:id` | Detalle, me gusta, comentar, editar o eliminar lo propio | Todos (comentar requiere sesión) |
| `/temas/nuevo` y `/temas/:id/editar` | Publicar o editar tema con vista previa | Con sesión |
| `/moderacion` | Panel: indicadores, banear y desbanear temas y comentarios, historial | MODERADOR y ADMIN |
| `/admin` | Usuarios (cambiar rol, eliminar) y CRUD de categorías | ADMIN |
| `**` | Página 404 | Todos |

## Roles
- **Usuario**: publica, comenta, da "me gusta", edita y elimina lo suyo.
- **Moderador**: lo anterior + panel de moderación (banear y desbanear, ver el contenido baneado).
- **Administrador**: todo lo anterior + administra usuarios, roles y categorías, y edita o elimina cualquier publicación.

Las rutas se protegen con guards (`autenticadoGuard`, `invitadoGuard`, `rolGuard`).

## Validaciones
- **Contraseña (7 reglas)**: 8 a 20 caracteres, mayúscula, minúscula, número, carácter especial y sin espacios. Tiene medidor de fuerza y checklist en vivo. La confirmación debe coincidir, y al cambiarla debe ser distinta a la actual.
- **Registro**: nombre solo con letras (3 a 60), email con formato válido y no registrado, edad mínima de 13 años y aceptar las normas.
- **Login**: email válido, credenciales correctas y enlace a recuperar tras 2 intentos fallidos.
- **Recuperar**: email registrado y código de 6 dígitos con vencimiento de 10 minutos.
- **Perfil**: mismas reglas que el registro, email único (excepto el propio) y biografía de hasta 160 caracteres.
- **Tema**: título de 10 a 150, categoría obligatoria, contenido de 20 a 4000 y no solo espacios.
- **Comentario**: 2 a 1000 caracteres. **Baneo**: motivo de 5 a 500. **Categoría**: nombre único de 3 a 80 y descripción de 10 a 255.

## Patrones de diseño
| Patrón | Implementación |
|---|---|
| **Facade** | `core/services/foro.facade.ts`: las páginas solo hablan con la fachada, que coordina `UsuarioService`, `ForoService`, `ModeracionService` y `AuthService`. |
| **Observer** | `core/state/coleccion.ts`: cada arreglo vive en un `BehaviorSubject`; los componentes se suscriben y se actualizan solos cuando cambian los datos. |
| **Singleton** | Todos los servicios usan `@Injectable({ providedIn: 'root' })`: una sola instancia en toda la app. |
| **Guard / Strategy de rutas** | `core/guards/guards.ts` decide el acceso según la sesión y el rol. |

## Diseño responsive (3+ tamaños)
Grilla de 12 columnas de Bootstrap con breakpoints `col-12` (móvil), `col-md-*` (tablet) y `col-lg-*` / `col-xl-*` (escritorio). En móvil hay menú hamburguesa, tablas que ocultan columnas secundarias y formularios a una columna.

## Estructura
```
src/app
├── core/        models, data (arreglos iniciales), state (Coleccion observable), services, guards, validators
├── layout/      navbar, footer
├── shared/      avatar, logo, tema-card, modales, password-fuerza, error-campo, toasts, pipes
└── pages/       inicio, auth (login, registro, recuperar), perfil, categorias, categoria-detalle,
                 buscar, tema-detalle, tema-form, moderacion, admin, no-encontrado
```

## Ejecutar
```bash
npm install
npm start                       # http://localhost:4200

# Docker (Nginx)
docker build -t frontend-foro .
docker run -p 8080:80 frontend-foro   # http://localhost:8080
```

## Despliegue en AWS
- [`ec2/foro-ec2-stack.yml`](ec2/foro-ec2-stack.yml): plantilla CloudFormation que crea la EC2 (Docker + Nginx), el Security Group (solo puerto 80) y el bucket privado del Wallet. Nginx publica el front y las 3 APIs bajo una sola URL.
- `.github/workflows/deploy-aws.yml`: imagen en ECR y despliegue por SSM con rollback en cada push a `main`. El contenedor queda en `127.0.0.1:4000`.
- **Paso a paso: [MANUAL-DESPLIEGUE.md](MANUAL-DESPLIEGUE.md)**
