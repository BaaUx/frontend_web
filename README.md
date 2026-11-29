# baaUx — Frontend

Interfaz web de baaUx: landing de clientes, landing de comercios, catálogo, cuenta global del cliente, panel del comercio, panel de superadministrador, autenticación y experiencia de compra/reserva. Consume la API del repositorio `backend_WebBaaUx`.

## Tecnologías

- React 19 + TypeScript
- Vite
- Tailwind CSS
- React Router
- React Hook Form + Zod
- Framer Motion
- Recharts
- Sonner (notificaciones)
- lucide-react y qrcode.react

## Requisitos previos

- Node.js 20 o superior (se recomienda LTS).
- npm.
- Backend de baaUx ejecutándose en `http://127.0.0.1:8000`.

## Instalación

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

En macOS/Linux:

```bash
npm install
cp .env.example .env
npm run dev
```

## Variables de entorno

El proyecto funciona en desarrollo sin configuración adicional: `vite.config.ts` redirige `/api`, `/uploads` y `/demo` al backend local.

| Variable | Descripción | Valor por defecto |
| --- | --- | --- |
| `VITE_API_URL` | Prefijo opcional de la API | cadena vacía (usa `/api`) |

`.env.example` no contiene secretos y puede versionarse. Nunca subas `.env` con valores reales.

## Comandos

| Acción | Comando |
| --- | --- |
| Desarrollo | `npm run dev` |
| Comprobación de tipos | `npx tsc --noEmit` |
| Compilación | `npm run build` |
| Vista previa de producción | `npm run preview` |

La aplicación queda disponible en `http://localhost:5173`.

## Estructura

```
src/
  components/
    layout/        navbar, footer, sidebar y protección de rutas
    public/        tarjetas de ofertas y formularios públicos
    offers/        formulario de ofertas, tablas y flyer/QR
    ui/            componentes compartidos (botones, tarjetas, modales…)
  context/         autenticación de los tres roles y tema
  hooks/           hooks de API, countdown y document title
  lib/             cliente HTTP, constantes y utilidades
  pages/
    public/        landing de clientes, landing de comercios, catálogo, detalle
    auth/          login y registro de clientes y comercios, recuperación
    account/       tienda del cliente, pedidos, puntos y perfil
    app/           dashboard, ofertas, reservas, sucursales, fidelización, ajustes, admin
    superadmin/    panel global del propietario de baaUx
  services/        llamadas a endpoints del backend
  types/           tipos compartidos
```

## Vistas principales

| Ruta | Público | Descripción |
| --- | --- | --- |
| `/` | Cliente / visitante | Landing de clientes y catálogo destacado |
| `/comercios` | Comercios | Landing comercial con planes y contratación |
| `/ofertas` | Cliente / visitante | Catálogo con búsqueda y filtros |
| `/mi-tienda` | Cliente | Inicio tipo tienda después de iniciar sesión |
| `/mi-cuenta?tab=pedidos` | Cliente | Pedidos y códigos QR |
| `/mi-cuenta?tab=puntos` | Cliente | Puntos y recompensas |
| `/mi-cuenta?tab=perfil` | Cliente | Datos personales y cierre de sesión |
| `/app` | Comercio | Dashboard del negocio |
| `/app/sucursales` | Comercio | Administración de sucursales |
| `/app/validar` | Comercio | Validación por código, nombre o QR |
| `/superadmin` | Propietario | Panel global de la plataforma |

## Roles y permisos

El frontend adapta la navegación según el tipo de cuenta, pero la autoridad real está en el backend:

- Cliente: catálogo, reservas, pedidos, puntos y perfil.
- Comercio: su organización, sucursales, ofertas y operaciones.
- Superadministrador: comercios, planes, suscripciones y auditoría.
- Demo de comercio: solo lectura, con banner informativo y acciones deshabilitadas.

## Errores comunes

| Síntoma | Solución |
| --- | --- |
| Pantalla en blanco o errores de red | Arranca el backend en el puerto 8000. |
| El catálogo no carga | Revisa que `/api/public/offers` responda. |
| `401` al entrar | La sesión cambió de rol; cierra sesión e inicia con la cuenta correcta. |
| Error al compilar | Ejecuta `npm install` y `npx tsc --noEmit`. |
| Precios no aparecen en la landing de comercios | El backend debe exponer `/api/public/commercial`. |

## Relación con el backend

Este repositorio no incluye la API. Clona `backend_WebBaaUx`, sigue su README y ejecútalo antes de iniciar el frontend. Vite redirige las peticiones, por lo que no se requiere configuración adicional en desarrollo.

## Contribuir

1. Crea una rama desde `main`.
2. Mantén la interfaz en español y respeta el sistema de componentes compartidos.
3. Ejecuta `npm run build` antes de preparar un cambio.
4. No subas `.env`, dependencias instaladas ni compilaciones.
5. Publica solo con autorización explícita, según `GIT_WORKFLOW_RULES.md`.
