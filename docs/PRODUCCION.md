# Salida a producción: lista de pasos

Estos pasos usan tus cuentas y secretos, así que los haces tú. Nunca pegues tokens ni claves en un chat,
en un issue ni en el repositorio: solo en Vercel o en los secretos de GitHub.

Orden sugerido: 1 → 2 → 3 → 4 → 5 → 6. Los pasos 7 a 9 son opcionales y se pueden hacer después.

## 1. Base de datos en Turso

1. Crea la base en turso.tech (región cercana: `aws-us-east-1` o la que ofrezca más cerca de Vercel).
2. Copia su URL (`libsql://…turso.io`) y crea un token de acceso para esa base.
3. En Vercel → Project → Settings → Environment Variables (Production) agrega:
   - `DATABASE_URL` = la URL `libsql://…`
   - `DATABASE_AUTH_TOKEN` = el token

## 2. Acceso con Google (Auth.js)

1. En Google Cloud Console → APIs y servicios → Credenciales, crea un **ID de cliente OAuth** de tipo
   *Aplicación web*.
2. URI de redirección autorizadas:
   - `https://spiralfocus.mx/api/auth/callback/google`
   - `http://localhost:3000/api/auth/callback/google` (para probar en local)
3. En la pantalla de consentimiento deja la app en modo *Interno* o agrega tus correos como usuarios de prueba.
4. En Vercel agrega:
   - `AUTH_GOOGLE_ID` y `AUTH_GOOGLE_SECRET` (del cliente OAuth)
   - `AUTH_SECRET`: genera uno nuevo con `npx auth secret` (no reutilices el de `.env.local`)
   - `ADMIN_EMAILS`: tu correo de Google
   - `STAFF_EMAILS`: el correo de Noa, si va a usar el CRM con acceso limitado
   - `APP_URL` = `https://spiralfocus.mx`
   - **No** agregues `AUTH_DEV_LOGIN`.

## 3. Cron

En Vercel agrega `CRON_SECRET` con un valor largo y aleatorio (por ejemplo, el resultado de `npx auth secret`).
Vercel lo envía solo a `/api/cron/followups` (diario, 9:00 Cancún) y `/api/cron/weekly` (lunes, 9:00).

## 4. Migraciones y datos iniciales contra Turso

Desde tu máquina, en la carpeta del proyecto (PowerShell):

```powershell
$env:DATABASE_URL = "libsql://…"; $env:DATABASE_AUTH_TOKEN = "…"; npm run db:migrate; npm run db:seed
```

Después cierra esa terminal para no dejar el token en la sesión. `db:migrate` aplica `0000_crm_init` y
`0001_sprint3`; `db:seed` es idempotente.

## 5. Fusionar los PR

1. Fusiona el PR #2 (`feat/crm-foundation`) en `master`.
2. Fusiona el PR de este sprint (`feat/crm-sprint3`), que parte de él.
3. Vercel despliega solo. Entra a `https://spiralfocus.mx/admin` con tu correo y revisa
   `/admin/integraciones`.

## 6. Aviso de privacidad (abogado)

Pide que revise `/aviso-de-privacidad` con estos tratamientos, que ya ocurren en el sistema:

- Formularios de `/cotiza`, `/`, `/personas` y `/empresas`: nombre, WhatsApp, correo opcional, negocio,
  servicio, fecha y mensaje, con casilla de consentimiento.
- Leads de Meta Lead Ads, si se activan.
- Guardado en Turso (proveedor en EE. UU.) y hospedaje en Vercel.
- Eventos en Google Calendar con el nombre del cliente o del negocio y la locación (sin teléfono ni correo).
- Correos internos por Resend sin teléfono ni correo del lead.
- Acceso de colaboradores (rol limitado).
- Límite de envíos con un hash de la IP, que se borra a los dos días.
- Respaldos cifrados durante 30 días.

## 7. Google Calendar (W06, opcional)

1. En Google Cloud Console habilita **Google Calendar API** en el mismo proyecto.
2. Crea una **cuenta de servicio** (sin roles) y una **clave JSON**.
3. En Google Calendar → configuración del calendario → *Compartir con personas*: agrega el correo de la cuenta
   de servicio con permiso **Hacer cambios en eventos**.
4. En Vercel agrega:
   - `GOOGLE_CALENDAR_ID`: tu correo o el ID del calendario
   - `GOOGLE_SERVICE_ACCOUNT_EMAIL`: el `client_email` del JSON
   - `GOOGLE_SERVICE_ACCOUNT_KEY`: el `private_key` del JSON, completo
5. Redespliega y revisa `/admin/integraciones`. Después borra el archivo JSON de tu computadora.

## 8. Avisos por correo (Resend, opcional)

Verifica el dominio en Resend y agrega `RESEND_API_KEY`, `RESEND_FROM` y `NOTIFY_EMAIL`. Sin esto todo
funciona: solo no llegan el recordatorio diario ni el reporte semanal (el reporte se ve en `/admin/reporte`).

## 9. Respaldos programados (opcional, recomendado)

Turso ya guarda una restauración a un punto en el tiempo según tu plan. Además, el workflow
`.github/workflows/backup.yml` exporta la base a diario y la cifra antes de subirla. El repositorio es
**público**, por eso el respaldo sale cifrado.

1. En GitHub → Settings → Secrets and variables → Actions, agrega:
   - `TURSO_DATABASE_URL` y `TURSO_AUTH_TOKEN` (de preferencia un token de solo lectura)
   - `BACKUP_PASSPHRASE`: una frase larga que guardes en tu gestor de contraseñas. Sin ella el respaldo no se puede abrir.
2. Pruébalo en Actions → *Respaldo de Turso* → *Run workflow*.
3. Para restaurar, descarga el artefacto y descífralo:
   `openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -in backup.sql.enc -out backup.sql`.
   Luego crea una base vacía, corre `npm run db:migrate` y carga `backup.sql`.

## 10. Enlaces del sitio

- Perfil de Instagram: pon `https://spiralfocus.mx/cotiza` como enlace de la biografía.
- Los botones del sitio ya enlazan `/cotiza` (menú y sección de contacto), y el formulario de contacto
  guarda el lead en el CRM.
