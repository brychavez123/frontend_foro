# Manual de despliegue en AWS — Bralomeo Foro (Sistema de Foros en Línea)

Al terminar tendrás una EC2 con el frontend Angular y los 3 microservicios Spring Boot conectados a
Oracle Autonomous Database. GitHub Actions construye las imágenes, las guarda en **Amazon ECR** y
actualiza los contenedores en cada push a `main`.

```
                       Internet :80
                           │
EC2 (Amazon Linux 2023) ── Nginx ─┬─ /api/usuarios    → ms-usuarios    127.0.0.1:8081 ─┐
creada con CloudFormation         ├─ /api/moderacion  → ms-moderacion  127.0.0.1:8083 ─┼─ Oracle Cloud
administrada por SSM (sin SSH)    ├─ /api/            → ms-foro        127.0.0.1:8082 ─┘  (Wallet desde S3,
                                  └─ /                → frontend-foro  127.0.0.1:4000      clave desde Secrets Manager)

GitHub Actions (deploy-aws.yml, uno por repo):
  tests → imagen en ECR (tag = SHA, inmutable) → deploy por SSM con rollback → prueba desde internet
```

| Repositorio | Imagen ECR | Ruta pública |
|---|---|---|
| [microservicio_usuario](https://github.com/brychavez123/microservicio_usuario) | `ms-usuarios` | `/api/usuarios` |
| [microservicio_foro](https://github.com/brychavez123/microservicio_foro) | `ms-foro` | `/api/categorias`, `/api/temas`, `/api/comentarios` |
| [microservicio_moderacion](https://github.com/brychavez123/microservicio_moderacion) | `ms-moderacion` | `/api/moderacion` |
| [frontend_foro](https://github.com/brychavez123/frontend_foro) | `frontend-foro` | `/` |

> Nunca pegues contraseñas, credenciales AWS ni el contenido del Wallet en el chat (Copilot / Claude),
> en el código, en capturas ni en GitHub. Solo van en **Secrets Manager**, **S3** y **GitHub Secrets**.

---

## 1. Oracle Cloud
1. Abre tu Autonomous Database y verifica que esté **Available**. Si está detenida, presiona **Start**: detenida da el error `ORA-12514`.
2. Abre **Database actions → SQL** y ejecuta como script (F5), en este orden:
   1. `microservicio_usuario/db/01_usuarios.sql`
   2. `microservicios_foro/db/02_foro.sql`
   3. `microservicio_moderacion/db/03_moderacion.sql`

   ⚠️ Los dos primeros **borran y recrean** las tablas.
3. **Database connection → Download wallet**: guarda el ZIP original en un lugar privado.
4. Abre el ZIP y, en `tnsnames.ora`, anota el **alias** que vas a usar (ej: `anitrnzofbzurs38_high`).
5. **Network → Access control list**: debe permitir la IP de la EC2. Para la demo, déjala abierta a cualquier IP; el Wallet (mTLS) protege la conexión.

## 2. Secreto de Oracle en AWS
En la consola de AWS trabaja siempre en **us-east-1**.

1. **Secrets Manager → Store a new secret → Other type of secret**.
2. Crea estas 3 claves (los nombres deben ser exactos):

   | Clave | Valor |
   |---|---|
   | `DB_URL` | El alias del `tnsnames.ora`, ej: `anitrnzofbzurs38_high` |
   | `DB_USERNAME` | `ADMIN` (o el usuario de tu esquema) |
   | `DB_PASSWORD` | Su contraseña |
3. Nómbralo `foro/oracle-db-credentials`, créalo y copia su **ARN completo**.

## 3. Infraestructura con CloudFormation
1. **VPC → Your VPCs**: anota la VPC por defecto. En **Subnets**, anota una subred de esa VPC con *Auto-assign public IPv4* = Yes.
2. **CloudFormation → Create stack → With new resources → Upload a template file**: sube [`ec2/foro-ec2-stack.yml`](ec2/foro-ec2-stack.yml).
3. Nombre del stack: `foro-ec2`. Parámetros:

   | Parámetro | Valor |
   |---|---|
   | `VpcId` / `PublicSubnetId` | Los del paso 1 |
   | `OracleCredentialsSecretArn` | ARN del paso 2 |
   | `OracleWalletObjectKey` | `Wallet.zip` |
   | `OracleWalletBucketName` | **Vacío** (el stack crea un bucket privado) |
   | `InstanceType` | `t3.medium` |
   | `CreateInstanceRole` | `false` (AWS Academy) |
   | `ExistingInstanceProfileName` | `LabInstanceProfile` |
   | `AllowedHttpCidr` | `0.0.0.0/0` |
4. Crea el stack y espera **CREATE_COMPLETE**. Si falla, revisa el primer error en la pestaña **Events**.
5. En **Outputs**, anota `InstanceId`, `WalletBucketName`, `WalletObjectKey` y `WebsiteUrl`.
6. **S3** → abre el bucket `WalletBucketName` → **Upload** del ZIP del Wallet **sin descomprimir**, renombrado a `Wallet.zip`.
7. **Systems Manager → Fleet Manager**: espera a que la instancia aparezca **Online** (2 a 3 minutos).

**Con Copilot o Claude y el AWS Agent Toolkit (opcional):** puedes pedirle que busque la VPC y la subred pública, que revise el estado del stack o que confirme si la instancia está Online. Revisa siempre lo que propone antes de aprobarlo.

## 4. GitHub Actions (en cada repositorio)
Los secretos y variables **son por repositorio**. En cada uno: **Settings → Secrets and variables → Actions**.

**Secrets** (en los 4 repos). En AWS Academy: **AWS Details → AWS CLI → Show**. Cópialos directo a GitHub:

| Nombre |
|---|
| `AWS_ACCESS_KEY_ID` |
| `AWS_SECRET_ACCESS_KEY` |
| `AWS_SESSION_TOKEN` |

> ⏰ Caducan con cada sesión del lab. Antes de desplegar, actualiza **los 3 en los 4 repos**.

**Variables**

| Variable | usuario · foro · moderacion | frontend_foro |
|---|---|---|
| `EC2_INSTANCE_ID` | `InstanceId` | `InstanceId` |
| `AWS_REGION` | `us-east-1` | `us-east-1` |
| `AWS_ACCOUNT_ID` (opcional) | ID de tu cuenta | ID de tu cuenta |
| `ORACLE_CREDENTIALS_SECRET_ARN` | ARN del paso 2 | — |
| `ORACLE_WALLET_S3_BUCKET` | `WalletBucketName` | — |
| `ORACLE_WALLET_S3_KEY` | `Wallet.zip` | — |

Puedes comprobar las credenciales con el workflow **Verify AWS credentials** (en usuario y foro).

## 5. Primer despliegue (en este orden)
En cada repo: **Actions → Publicar en ECR y desplegar en EC2 → Run workflow** (rama `main`), y espera el ✅ antes del siguiente:

1. `microservicio_usuario`: la prueba `/api/usuarios` responde 401 (protegido = OK).
2. `microservicio_foro`: `/api/temas` responde 200.
3. `microservicio_moderacion`: `/api/moderacion/resumen` responde 401.
4. `frontend_foro`: `/` responde 200.

Cada job publica su imagen en ECR (la crea si no existe) y reemplaza **solo su contenedor**. Si el nuevo
no responde, se **restaura automáticamente el anterior** (rollback). El resumen del job muestra `Website: http://IP/`.

## 6. Verificar (y mostrar en el video)
| Qué | URL |
|---|---|
| Frontend | `http://IP/` |
| Info del servicio | `http://IP/api/info` |
| Temas (público) | `http://IP/api/temas` |
| Login | `POST http://IP/api/usuarios/login` con `{ "email": "admin@foro.cl", "password": "Admin123!" }` |
| Moderación | `GET http://IP/api/moderacion/resumen`, Basic Auth `moderador@foro.cl` / `Modera123!` |

**Flujo automático para el video:** haz un cambio pequeño, luego `git add`, `git commit` y `git push origin main`. Muestra cómo corre el workflow en Actions y refresca la página.

## 7. Problemas frecuentes
| Síntoma | Qué revisar |
|---|---|
| `ExpiredToken` / `InvalidClientTokenId` | Credenciales del lab vencidas: actualiza los 3 secrets |
| Falla "Validar variables" | Falta `EC2_INSTANCE_ID` o alguna `ORACLE_*` en ese repo |
| `InvalidInstanceId` en SSM | EC2 apagada o no aparece *Online* en Fleet Manager |
| "ROLLBACK" y logs con `ORA-12514` | La base de Oracle está detenida |
| `ORA-12263` / `tnsnames` | El objeto de S3 no es el ZIP original o la clave no coincide con `ORACLE_WALLET_S3_KEY` |
| `ORA-01017` | Usuario o contraseña incorrectos en el secreto |
| Prueba de humo con HTTP 502 | Nginx funciona pero el contenedor de esa ruta no está arriba (despliega ese repo) |
| La web no abre después de reiniciar | La IP pública cambió: revisa la IP actual en EC2 o en el último despliegue |

## 8. Al terminar
- **CloudFormation → Delete stack** elimina la EC2. El bucket del Wallet se **conserva**: bórralo a mano (con sus versiones) si ya no lo necesitas.
- El stack no borra los repos de ECR, el secreto ni Oracle.
