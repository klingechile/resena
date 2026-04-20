# Resena MVP - SaaS para locales gastronómicos

MVP funcional para food trucks, cafeterías, restaurantes y ferias de comida. Permite onboarding de local, gestión de menú digital, QR único por negocio, menú público responsive, pedidos básicos como invitado y panel interno con realtime.

## Stack

- **Frontend:** Next.js 14 (App Router), TypeScript, TailwindCSS, componentes estilo shadcn/ui
- **Backend/DB/Auth/Storage/Realtime:** Supabase
- **Formularios y validación:** React Hook Form + Zod
- **Estado UI:** Zustand (carrito)
- **QR:** `qrcode.react`
- **Deploy:** Netlify + plugin Next.js

## Arquitectura MVP

### Módulos

1. **Auth:** registro/login/recuperación para `admin_local`.
2. **Onboarding:** creación del negocio y vinculación al perfil.
3. **Admin panel:** dashboard, local, menú, pedidos y QR.
4. **Menú público:** `/m/[qr_token]` móvil, sin login.
5. **Pedidos:** carrito básico + checkout invitado.
6. **Realtime:** panel escucha inserciones de pedidos con Supabase Realtime.

### Roles

- `super_admin`: acceso global.
- `admin_local`: propietario del negocio.
- `staff`: gestión operativa del negocio asignado.
- `cliente_guest`: acceso público anónimo.

## Base de datos (Supabase)

- SQL principal: `supabase/schema.sql`
- Seeds demo: `supabase/seed.sql`

Incluye tablas: `profiles`, `businesses`, `menu_categories`, `dishes`, `dish_options`, `orders`, `order_status_history`, `notifications`; índices, triggers (autonum `order_number` por negocio), políticas RLS y datos demo.

## Variables de entorno

Copia `.env.example` a `.env.local`:

```bash
cp .env.example .env.local
```

Variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SITE_URL` (ej: `http://localhost:3000`)
- `SUPABASE_SERVICE_ROLE_KEY` (reservada para futuras server actions privilegiadas)

## Configuración Supabase paso a paso

1. Crear proyecto en Supabase.
2. En SQL Editor, ejecutar `supabase/schema.sql`.
3. Ejecutar `supabase/seed.sql` para cargar negocio demo.
4. Crear bucket de Storage llamado `public` (lectura pública).
5. Habilitar Realtime para tabla `orders` (Database > Replication).
6. Copiar URL + anon key a `.env.local`.

## Instalación y ejecución local

```bash
npm install
npm run dev
```

Abrir `http://localhost:3000`.

## Flujo funcional MVP

1. Registrar usuario admin local.
2. Completar onboarding del negocio.
3. Crear categorías y platos en `/admin/menu`.
4. Obtener QR en `/admin/qr`.
5. Abrir menú público en `/m/[qr_token]`.
6. Crear pedido desde carrito público.
7. Ver pedido en `/admin/pedidos` en tiempo real y cambiar estados.

## Deploy en Netlify

1. Push del repositorio a GitHub/GitLab.
2. Importar proyecto en Netlify.
3. Build command: `npm run build`.
4. Publicación: administrada por plugin `@netlify/plugin-nextjs`.
5. Configurar variables de entorno en Netlify con las mismas de `.env.local`.
6. Deploy.
7. Actualizar `NEXT_PUBLIC_SITE_URL` al dominio final para generar QR correctos.

## Estructura del proyecto

```txt
app/
  (auth)/
  (admin)/admin/
  m/[qr_token]/
components/
  admin/
  auth/
  menu/
  ui/
lib/
  supabase/
store/
supabase/
  schema.sql
  seed.sql
```

## Roadmap (fases futuras)

- Pagos integrados.
- Fidelización y campañas.
- Reseñas.
- Integraciones externas (Google/ERP/impresoras).
- Multi-sucursal avanzada.
- Reportería y analítica avanzada.

