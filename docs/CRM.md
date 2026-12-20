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

## Siguiente (Sprint 2)

- Formulario público `/cotiza` con aviso de privacidad y consentimiento.
- Webhook propio de Meta Lead Ads (`/api/webhooks/meta-leads`): verificación de token y firma, lectura del lead por
  Graph API, normalización, deduplicación, registro en `integration_errors`.
- Recordatorio diario de seguimientos por correo (Vercel Cron).
