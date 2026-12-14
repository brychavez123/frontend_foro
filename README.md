# Bralomeo Foro — Frontend del Sistema de Foros en Línea

Aplicación **Angular 19** de "Bralomeo Foro". Desarrollo Full Stack III (DSY2205) — **Experiencia 3**.

El FrontEnd **consume los 3 microservicios Spring Boot por API REST (JSON)** y Oracle Cloud guarda toda la información:

| Microservicio | URL local | Lo usa el FrontEnd para |
|---|---|---|
| ms-usuarios | `http://localhost:8081/api` | Login, registro, recuperar contraseña, perfil, administración de usuarios y roles |
| ms-foro | `http://localhost:8082/api` | Categorías, temas, búsqueda, comentarios, vistas, "me gusta" y estadísticas |
| ms-moderacion | `http://localhost:8083/api` | Panel de moderación: banear y desbanear, indicadores e historial |

Las URLs están en [`src/environments/environment.ts`](src/environments/environment.ts). El interceptor
[`auth.interceptor.ts`](src/app/core/http/auth.interceptor.ts) agrega la cabecera **HTTP Basic** a cada petición cuando hay sesión.

## Tecnologías
Angular 19 (componentes standalone, signals, control flow `@if/@for`) · `HttpClient` + interceptores · RxJS · Bootstrap 5.3 (grilla de 12 columnas) · Bootstrap Icons · CSS propio · Jasmine + Karma · SonarQube · Docker + Nginx

## Cuentas de prueba
| Rol | Email | Contraseña |
|---|---|---|
| Administrador | admin@foro.cl | Admin123! |
| Moderador | moderador@foro.cl | Modera123! |
| Usuario | sofia@foro.cl | Sofia123! |
| Usuario | diego@foro.cl | Diego123! |

En el login hay botones para cargar cada cuenta con un clic. Las cuentas vienen del script `db/01_usuarios.sql` de ms-usuarios.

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
| **Facade** | `core/services/foro.facade.ts`: las páginas solo hablan con la fachada, que coordina `UsuarioService` y `AuthService` (ms-usuarios), `ForoService` (ms-foro) y `ModeracionService` (ms-moderacion). Las páginas no conocen las URLs. |
| **Observer** | `core/state/coleccion.ts`: los datos que llegan de la API se guardan en arreglos dentro de un `BehaviorSubject`; los componentes se suscriben y se actualizan solos cuando cambian. |
| **Interceptor (Chain of Responsibility)** | `core/http/auth.interceptor.ts`: agrega las credenciales a todas las peticiones hacia los microservicios. |
| **Adapter** | `core/http/mapeadores.ts`: convierte los DTO JSON de cada microservicio en los modelos de las pantallas. |
| **Singleton** | Todos los servicios usan `@Injectable({ providedIn: 'root' })`: una sola instancia en toda la app. |
| **Guard / Strategy de rutas** | `core/guards/guards.ts` decide el acceso según la sesión y el rol. |

## Diseño responsive (3+ tamaños)
Grilla de 12 columnas de Bootstrap con breakpoints `col-12` (móvil), `col-md-*` (tablet) y `col-lg-*` / `col-xl-*` (escritorio). En móvil hay menú hamburguesa, tablas que ocultan columnas secundarias y formularios a una columna.

## Estructura
```
src/app
├── core/        models, http (DTO, mapeadores, errores, interceptor), state (Coleccion observable),
│                services (consumen las APIs), guards, validators
├── layout/      navbar, footer
├── shared/      avatar, logo, tema-card, modales, password-fuerza, error-campo, toasts, pipes
└── pages/       inicio, auth (login, registro, recuperar), perfil, categorias, categoria-detalle,
                 buscar, tema-detalle, tema-form, moderacion, admin, no-encontrado
```

## Ejecutar en local (como pide la evaluación)
1. **Base de datos (Oracle Cloud):** ejecuta `01_usuarios.sql` → `02_foro.sql` → `03_moderacion.sql`
   (o, si ya tenías la BD de la Experiencia 2, `01b_migracion_exp3.sql` → `02b_migracion_exp3.sql`).
2. **Microservicios** (cada uno en su terminal, con su `db.properties` y su Wallet):
   ```bash
   cd microservicio_usuario    && mvnw spring-boot:run   # 8081
   cd microservicios_foro      && mvnw spring-boot:run   # 8082
   cd microservicio_moderacion && mvnw spring-boot:run   # 8083
   ```
3. **FrontEnd:**
   ```bash
   npm install
   npm start                    # http://localhost:4200
   ```

## Pruebas unitarias (Jasmine + Karma)
- **201 pruebas** en 41 archivos `*.spec.ts`: servicios HTTP (con `HttpTestingController`), fachada, interceptor, mapeadores,
  validadores, guards, rutas, pipe, componentes compartidos y todas las páginas.
- Datos y dobles de prueba compartidos en [`src/testing/datos-prueba.ts`](src/testing/datos-prueba.ts).
- [`karma.conf.js`](karma.conf.js) **hace fallar la ejecución si la cobertura baja del 80 %** (statements, branches, functions y lines).

```bash
npm test             # modo interactivo en Chrome (Jasmine HTML reporter)
npm run test:cov     # una ejecución en Chrome Headless + cobertura
                     # -> coverage/frontend_foro/index.html  (reporte navegable)
                     # -> coverage/frontend_foro/lcov.info   (lo lee SonarQube)
```

Cobertura actual: **statements 99,8 % · branches 97,2 % · functions 99,5 % · lines 100 %**.

## SonarQube Cloud
No hay que instalar nada: el scanner viene en las dependencias (`sonarqube-scanner`).
1. Entra a [sonarcloud.io](https://sonarcloud.io) con la cuenta de GitHub e importa la organización `brychavez123`.
2. **Analyze new project** → elige `frontend_foro`.
3. En el proyecto: **Administration → Analysis Method** → desactiva **Automatic Analysis** (así toma la cobertura de Karma).
4. **My Account → Security** → genera un token.
5. En `frontend_foro/`:
   ```bash
   npm run test:cov
   npm run sonar -- -Dsonar.token=TU_TOKEN
   ```
6. En el dashboard del proyecto (rama `main` → *Overall Code*) revisa **Coverage ≥ 80 %**.

La configuración está en [`sonar-project.properties`](sonar-project.properties) (no guarda el token).

## Docker (Nginx)
```bash
docker build -t frontend-foro .
docker run -p 8080:80 frontend-foro   # http://localhost:8080
```

## Despliegue en AWS
- [`ec2/foro-ec2-stack.yml`](ec2/foro-ec2-stack.yml): plantilla CloudFormation que crea la EC2 (Docker + Nginx), el Security Group (solo puerto 80) y el bucket privado del Wallet. Nginx publica el front y las 3 APIs bajo una sola URL.
- `.github/workflows/deploy-aws.yml`: imagen en ECR y despliegue por SSM con rollback en cada push a `main`. El contenedor queda en `127.0.0.1:4000`.
- **Paso a paso: [MANUAL-DESPLIEGUE.md](MANUAL-DESPLIEGUE.md)**
