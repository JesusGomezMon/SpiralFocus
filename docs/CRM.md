# CRM de Spiral Focus

Módulo privado en `/admin` para leads, cotizaciones, pagos, gastos y métricas comerciales.
Next.js 16 · Auth.js v5 (Google) · Drizzle ORM · SQLite local / Turso (libSQL) en producción.

## Arranque local

```bash
cp .env.example .env.local     # completa AUTH_SECRET (npx auth secret) y ADMIN_EMAILS
npm install
npm run db:migrate             # crea data/crm.db
npm run db:seed                # paquetes, ajustes e inversión en equipo (idempotente)
npm run dev                    # http://localhost:3000/admin
```

Con `AUTH_DEV_LOGIN=1` aparece el botón «Entrar (solo desarrollo local)», que entra como el primer correo de
`ADMIN_EMAILS`. Ese botón no existe en producción.

## Producción en Vercel

Vercel no conserva archivos entre despliegues, así que un `.db` local se perdería. Producción usa Turso, que es
SQLite gestionado (mismo esquema y mismas consultas).

1. Crea la base en Turso y obtén su URL (`libsql://…`) y un token.
2. En Vercel → Settings → Environment Variables (Production), agrega:
   `DATABASE_URL`, `DATABASE_AUTH_TOKEN`, `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `ADMIN_EMAILS`.
   No agregues `AUTH_DEV_LOGIN`.
3. En Google Cloud Console crea un cliente OAuth (aplicación web) con la URI de redirección
   `https://spiralfocus.mx/api/auth/callback/google` (y `http://localhost:3000/api/auth/callback/google` para local).
4. Aplica migraciones y seed contra Turso desde tu máquina:
   ```bash
   DATABASE_URL=libsql://… DATABASE_AUTH_TOKEN=… npm run db:migrate
   DATABASE_URL=libsql://… DATABASE_AUTH_TOKEN=… npm run db:seed
   ```
5. Despliega. Entra a `https://spiralfocus.mx/admin` con un correo de `ADMIN_EMAILS`.

Nunca compartas tokens ni secretos por chat ni los subas al repositorio (`.env*` está ignorado salvo `.env.example`).

## Qué hace

| Pantalla | Uso |
| --- | --- |
| `/admin` | Meta de 14 días (solo cobros verificados), métricas del plan, contactos del día y seguimientos vencidos |
| `/admin/leads` | Lista con búsqueda y filtros por estado y prioridad |
| `/admin/leads/nuevo` | Alta rápida desde el móvil; teléfono a `+52…`; si el teléfono ya existe abre la ficha existente |
| `/admin/leads/[id]` | Datos, contactos y notas, cambio de estado, cotizaciones, pagos e historial |
| `/admin/cotizaciones/[id]` | Vista imprimible (Ctrl+P → PDF) para revisar y enviar a mano |
| `/admin/gastos` | Gastos; la categoría `publicidad` alimenta CPL, CAC y ROAS |

## Reglas de negocio

- Dinero en centavos enteros; anticipo = total × `deposit_pct` (50% por defecto, en `settings`).
- No se puede pasar un lead a **reservado** sin un anticipo **verificado**.
- **Perdido** exige motivo; **no contactar** marca `do_not_contact` y lo saca de seguimientos.
- Enviar una cotización mueve el lead a «cotización enviada» si estaba en una etapa anterior.
- Las referencias de pago rechazan números de 12 o más dígitos (nada de tarjetas o cuentas completas).
- Duplicados bloqueados en la base: único por `(source, external_id)` y por teléfono E.164.
- Métricas con denominador 0 se muestran como «N/D».
- Nada se envía a clientes automáticamente.

## Pruebas

```bash
npm test          # reglas de dinero, métricas y teléfonos
npx tsc --noEmit
npm run lint
```

Probado de punta a punta en navegador: login, alta, duplicado, bloqueo de reserva, cotización 1,499 / 749.50,
rechazo de tarjeta completa, pago verificado, reserva y métricas del panel.

## Sprint 2: captación y avisos

| Ruta | Uso |
| --- | --- |
| `/cotiza` | Formulario público con consentimiento; crea lead `web_form` o agrega nota si el teléfono ya existe. Trampa anti-bots y descarte de envíos instantáneos |
| `/aviso-de-privacidad` | Aviso de privacidad simplificado. Revísalo con un abogado antes de anunciar |
| `/api/webhooks/meta-leads` | Webhook propio de Meta Lead Ads (sin n8n) |
| `/api/cron/followups` | Recordatorio diario de seguimientos por correo (9:00 Cancún) |
| `/admin/integraciones` | Estado de configuración y errores de integración |

### Configurar Meta Lead Ads

1. En developers.facebook.com, en tu app: producto Webhooks → objeto **Page** → URL
   `https://spiralfocus.mx/api/webhooks/meta-leads` y un token de verificación que inventes
   (el mismo valor va en `META_VERIFY_TOKEN`). Suscribe el campo `leadgen`.
2. Suscribe tu página a la app y genera un token de acceso de página con permiso para leer leads
   (revisa en la documentación vigente de Meta los permisos exactos y si tu app necesita revisión).
3. En Vercel agrega `META_VERIFY_TOKEN`, `META_APP_SECRET`, `META_PAGE_ACCESS_TOKEN` y `META_GRAPH_VERSION`
   (la versión que muestre tu app). Redespliega.
4. Prueba con la herramienta de pruebas de Lead Ads de Meta y revisa `/admin/integraciones`.

Comportamiento: firma `X-Hub-Signature-256` obligatoria; un mismo `leadgen_id` nunca crea dos leads; si el teléfono ya
existe se agrega como nota; leads sin teléfono ni correo, o fallas de Graph API, quedan en `integration_errors`. El
webhook responde 200 aunque un lead falle, para que Meta no reintente en bucle.

### Avisos por correo y cron

Opcional: crea una cuenta en Resend, verifica el dominio y agrega `RESEND_API_KEY`, `RESEND_FROM`, `NOTIFY_EMAIL` y
`APP_URL`. Sin esto todo funciona; solo no llegan correos. Para el cron agrega `CRON_SECRET` (Vercel lo envía como
`Authorization: Bearer`). Los avisos llevan nombre, servicio y enlace; nunca teléfono ni correo del lead.

### Pruebas del Sprint 2

Probado con una Graph API simulada y en navegador: verificación del webhook, firma inválida (401), lead creado,
reintento sin duplicar, fusión por teléfono, errores registrados, cron con y sin secreto, formulario con
consentimiento, duplicado, bots y teléfono inválido.

## Sprint 3: producción, cierre y automatizaciones

| Ruta | Uso |
| --- | --- |
| `/admin/leads/[id]/editar` | Editar los datos de un lead; el historial registra qué campos cambiaron |
| `/admin/proyectos` | Proyectos activos, entregados y con renovación |
| `/admin/proyectos/[id]` | Fecha y hora de sesión, locación, estado, entrega, aprobación, permiso de publicación, horas reales, cierre, margen, calendario, renovación e ideas |
| `/admin/reporte` | Vista previa del reporte semanal (W07) |
| `/api/cron/weekly` | Reporte semanal por correo, lunes 9:00 Cancún |

### Reglas nuevas

- Al pasar un lead a **reservado** se crea su proyecto (una vez por cotización) y, si Google Calendar está
  configurado, su evento. El evento usa un ID fijo por proyecto: reintentar nunca lo duplica. Si hay otros
  eventos en ese horario no se crea nada; el proyecto muestra los choques y un botón «Crear de todos modos».
- **Marcar entregado** exige el enlace de entrega y fija el ingreso entregado (total de la cotización).
- **Ganado** exige proyecto entregado y saldo completo verificado, desde el proyecto o desde el cambio de estado.
- Gastos con **proyecto** calculan el margen real: ingreso − gastos ligados, en % y por hora real.
- Planes `*_MENSUAL`: la renovación se fija a un mes de la sesión. El cron diario avisa 7 días antes y el mismo
  día. «Crear cotización de renovación» deja un borrador y mueve la fecha un mes. Nada se cobra solo.
- **Roles**: `ADMIN_EMAILS` ve todo. `STAFF_EMAILS` (colaborador) ve leads, contactos, proyectos e ideas;
  no ve cotizaciones, pagos, gastos, métricas de dinero, reporte ni integraciones, y no puede reservar ni marcar ganado.
- **Formularios públicos** (`/cotiza` y el contacto de `/`, `/personas` y `/empresas`): crean o fusionan el lead
  por teléfono, con consentimiento, trampa anti-bots, descarte de envíos instantáneos y límite de 5 envíos por
  hora por IP y 3 por día por teléfono. Los límites se guardan con hash, nunca la IP en claro.

### Pruebas y CI

`.github/workflows/ci.yml` corre `npm test`, `tsc`, lint, migraciones sobre una base vacía y `build` en cada PR.
`.github/workflows/backup.yml` respalda Turso a diario, cifrado (ver `docs/PRODUCCION.md`).

## Pendiente

- W02 WhatsApp Cloud API (fase 2, después de validar requisitos, costos y el número actual).
- Configurar Meta Lead Ads solo si se usa formulario instantáneo.
- Rediseño del sitio (PR #1); al fusionarlo, conservar el `ContactSection` conectado al CRM.
