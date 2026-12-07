# AGENTS.md — frontend_WebBaaUx

## 1. Directiva de mantenimiento

Este archivo es la fuente de verdad operativa para agentes que trabajen en `frontend_WebBaaUx/`. Antes de cambiar código, rutas, variables de entorno, contratos HTTP o comandos, lee la sección correspondiente y actualiza este documento en el mismo cambio.

Reglas obligatorias:

- No inventar endpoints ni campos: el contrato real vive en `src/services/*.ts` y `src/types/index.ts`; si el backend cambia, actualizar ambos.
- No exponer valores reales de `.env` ni secretos. Solo se documentan nombres de variables `VITE_*` y su propósito.
- Toda modificación debe pasar `npm run typecheck` y `npm run build` antes de considerarse terminada.
- Mantener el idioma de la UI en español (`es-MX`) y las convenciones visuales descritas en la sección 5.
- No agregar dependencias sin justificar tamaño, alternativa nativa y uso concreto.
- Respetar `strict`, `noUnusedLocals` y `noUnusedParameters` de TypeScript; no silenciar errores con `any`, `as any` o `@ts-ignore` salvo deuda ya documentada y con plan de retiro.
- Si se toca autenticación, rutas o tokens, revisar la sección 4 completa antes de ejecutar.

## 2. Stack, entorno y despliegue SPA

### Stack declarado

| Área | Tecnología | Versión declarada en `package.json` |
|---|---|---|
| UI | React + React DOM | `^19.0.0` |
| Lenguaje | TypeScript | `~5.7.2` |
| Build/dev server | Vite | `^6.0.7` |
| Plugin React | `@vitejs/plugin-react` | `^4.3.4` |
| Router | `react-router-dom` | `^6.28.1` |
| Formularios | `react-hook-form` + `@hookform/resolvers` + `zod` | `^7.54.2` / `^3.9.1` / `^3.24.1` |
| Estilos | Tailwind CSS + PostCSS + Autoprefixer | `^3.4.17` / `^8.4.49` / `^10.4.20` |
| Animación | `framer-motion` | `^11.15.0` |
| Gráficas | `recharts` | `^2.15.0` |
| Iconos | `lucide-react` | `^0.468.0` |
| Fechas | `date-fns` | `^4.1.0` |
| QR | `qrcode.react` | `^4.2.0` |
| Imagen a PNG | `html-to-image` | `^1.11.11` |
| Toasts | `sonner` | `^1.7.1` |
| Utilidades CSS | `clsx` + `tailwind-merge` | `^2.1.1` / `^2.6.0` |
| PWA y push | Manifest + Service Worker + Web Push + Web Audio API | Nativo del navegador, sin dependencias |

### Entorno

| Variable | Uso | Valor por defecto |
|---|---|---|
| `VITE_API_URL` | Base URL del backend. `src/lib/api.ts` construye `${API_BASE}/api${path}`. | Vacío: mismo origen (`/api/...`) |
| `VITE_DEMO_MODE` | Activa el catálogo demo en las consultas públicas (`?demo=true`). Se resuelve en tiempo de build. | `false` (ausente equivale a `false`) |

- `.env.example` declara `VITE_API_URL` y `VITE_DEMO_MODE`; no contiene secretos. Está comentado con los dos escenarios de API: vacío en local (el proxy de Vite resuelve `/api`) y la URL pública del backend en Render para Vercel, sin `/api` y sin barra diagonal final. `VITE_DEMO_MODE` debe quedarse en `false` en producción y activarse solo en local/staging para demostraciones.
- En desarrollo, `vite.config.ts` proxyfica `/api` y `/uploads` a `http://127.0.0.1:8001`. El puerto del frontend es `5173`. Las imágenes de demo (`/demo/*.svg`) se sirven desde `public/demo/` del propio frontend, no por proxy.
- El README menciona el backend en `8000`, pero la configuración real de Vite apunta a `8001`. Usar `8001` o ajustar el proxy de forma explícita.
- En producción no hay proxy de Vite: si el frontend y la API no comparten origen, `VITE_API_URL` debe apuntar al backend con CORS habilitado. Las imágenes subidas (`/uploads/...`) se resuelven con `resolveMediaUrl()` (`src/lib/utils.ts`), que antepone `VITE_API_URL`; las rutas locales `/images/...` y `/demo/...` no se tocan.
- Service Worker y Web Push requieren HTTPS en producción (o `localhost` en desarrollo). El `manifest.webmanifest` se enlaza desde `index.html`.

### Despliegue SPA

- `vercel.json` reescribe `/(.*)` → `/index.html` para que React Router resuelva rutas profundas.
- `dist/` es el artefacto de `npm run build`.
- CI: `.github/workflows/ci.yml` ejecuta `npm ci`, `npm run typecheck` y `npm run build` en push/PR a `staging` y `main`.
- No hay variables de entorno de producción en el repositorio; deben configurarse en el proveedor.

## 3. Comandos exactos

Ejecutar desde `frontend_WebBaaUx/`:

| Comando | Efecto |
|---|---|
| `npm install` | Instala dependencias. |
| `Copy-Item .env.example .env` (PowerShell) / `cp .env.example .env` | Crea `.env` local; opcional en desarrollo porque el proxy funciona sin variable. |
| `npm run dev` | Levanta Vite en `http://localhost:5173`. |
| `npm run typecheck` | Ejecuta `tsc --noEmit`. |
| `npm run build` | Ejecuta `tsc --noEmit && vite build`; genera `dist/`. |
| `npm run preview` | Sirve el build de producción localmente. |
| `npm ci` | Instalación reproducible usada por CI. |

No existe script de lint ni de tests en `package.json`; no inventar `npm run lint` ni `npm test`.

## 4. Cliente HTTP, tokens y estado

### Cliente HTTP (`src/lib/api.ts`)

| Elemento | Comportamiento |
|---|---|
| `API_BASE` | `import.meta.env.VITE_API_URL ?? ""`. |
| `ApiError` | Expone `status: number`, `code: string`, `fieldErrors: Record<string, string>`. |
| `http.get/post/patch/put/delete` | Envían JSON salvo que el body sea `FormData`. Aceptan un tercer argumento opcional `TokenKind` para endpoints compartidos (por ejemplo `/push/*`). |
| `http.upload(path, file)` | Envía `FormData` con campo `file`. |
| Cabeceras | `Content-Type: application/json` si no es `FormData`; `Authorization: Bearer <token>` si existe token del tipo calculado. |
| Error de red | Lanza `ApiError` con `status = 0`, `code = "network_error"`. |
| `204` | Devuelve `undefined`. |
| Error HTTP | Usa `payload.detail`, `payload.code` y `payload.errors[]` (`field`, `message`). |

### Contratos de servicios destacados

| Servicio | Método | Contrato |
|---|---|---|
| `offersService.aiDraft` (`src/services/offers.service.ts`) | `POST /offers/ai-draft` | Envía `FormData` con `prompt?` (texto) e `image?` (`File`). Devuelve `OfferAiDraft`: `title`, `description`, `original_price_cents`, `price_cents`, `stock`, `expires_time_local`. |
| `offersService.update` (`src/services/offers.service.ts`) | `PATCH /offers/{id}` | Actualización parcial. `OffersPage` lo usa para “Descontar 1 en mostrador” enviando `{ stock: stock - 1 }`. |
| `businessService.update` (`src/services/auth.service.ts`) | `PATCH /business` | Perfil del comercio. Acepta `opens_at`/`closes_at` (`"HH:MM"` 24 h) además de los datos de contacto. `Business` y `PublicBusiness` los exponen como `string \| null` opcional. |
| `pushService` (`src/services/push.service.ts`) | `GET /push/vapid-public-key` · `POST /push/subscribe` · `POST /push/unsubscribe` | VAPID devuelve `{ public_key: string }`. `subscribe` envía el `PushSubscriptionJSON` (`endpoint`, `keys`, `expirationTime`). `unsubscribe` envía `{ endpoint }`. El token (`merchant` o `customer`) se pasa explícito porque `/push/*` no se deduce por ruta. |
| `publicService` (`src/services/public.service.ts`) | `GET /public/offers` · `/public/offers/colonies` · `/public/offers/{id}` · `/public/businesses/{slug}` | `offers`, `colonies` y `business` aplican `demo` desde `IS_DEMO_MODE`. `offer(publicId, options?)` acepta `{ track?: boolean; demo?: boolean }`; `demo` usa `options.demo ?? IS_DEMO_MODE`, así que un comercio demo puede previsualizar sus ofertas con `{ demo: true }` aunque `VITE_DEMO_MODE` esté en `false`. `track: false` evita registrar la visita (favoritos). Con `demo` en `false` el backend oculta los comercios `is_demo`; con `true` consulta el catálogo demo. |

### Tokens y selección de sesión

| Tipo (`TokenKind`) | Clave en `localStorage` |
|---|---|
| `merchant` | `baaux.token.merchant` |
| `customer` | `baaux.token.customer` |
| `superadmin` | `baaux.token.superadmin` |
| Legado | `baaux.token` (se migra una vez leyendo `payload.kind` del JWT) |

`kindForPath(path, method)` decide qué token adjuntar:

1. `path` empieza con `/customer/` → `customer`.
2. `POST` a `/public/offers/:id/reservations` → `customer`.
3. `path` empieza con `/superadmin/` → `superadmin`.
4. `path` empieza con `/admin/` → `superadmin` si existe token de superadmin; en caso contrario `merchant`.
5. Cualquier otro caso → `merchant`.

Consecuencia real: si en el mismo navegador coexisten tokens `superadmin` y `merchant`, las llamadas del panel de comercio a `/admin/*` (`AdminPage`) usarán el token de superadmin. Está documentado en la sección 6.

### Manejo de 401

- Si la respuesta es `401` y había token, y la ruta **no** termina en `/auth/me`, `api.ts` borra el token de ese `kind` y emite `window.dispatchEvent(new CustomEvent("baaux:unauthorized", { detail: { kind } }))`.
- `AuthContext`, `CustomerAuthContext` y `SuperAdminContext` escuchan `baaux:unauthorized` y cierran la sesión correspondiente.
- Las rutas `/auth/me` quedan excluidas para no borrar el token durante el arranque; eso permite que un token inválido persista si el fallo no es 401.

### Estado global (orden en `src/main.tsx`)

`ThemeProvider` → `AuthProvider` → `CustomerAuthProvider` → `SuperAdminProvider` → `App` (dentro de `BrowserRouter`), más `LogoIntro`, `ScrollToTop` y `Toaster` de `sonner`.

- `src/main.tsx` registra `/sw.js` al cargar la app si el navegador soporta Service Workers. El archivo vive en `public/sw.js` y solo se usa para Web Push y `notificationclick`; no hay caché offline.
- `public/manifest.webmanifest` declara `baaUx` como PWA instalable (`display: standalone`, `theme_color: #059669`, `background_color: #FAFAF9`).

| Contexto | Responsabilidad | Persistencia |
|---|---|---|
| `src/context/ThemeContext.tsx` | Tema claro/oscuro por clase en `<html>`. | `baaux.theme` |
| `src/context/AuthContext.tsx` | Sesión de comercio: `user`, `business`, login, registro, logout, `refresh`, `updateBusiness`, `updateUser`. | Token `merchant` |
| `src/context/CustomerAuthContext.tsx` | Sesión de cliente: `customer`, reservas hidratadas, login, registro, logout, `updateCustomer`, `refreshReservations`. | Token `customer` + `baaux.favorites` |
| `src/context/SuperAdminContext.tsx` | Sesión de superadministrador; valida con `GET /superadmin/auth/me`. | Token `superadmin` |

- `isAuthenticated` se deriva de `Boolean(user)` o `Boolean(customer)`, no del token.
- `AuthContext.refresh()` intenta `authService.me()`; si falla, prueba `customerAuthService.me()` para no destruir una sesión de cliente, pero puede enmascarar fallos reales y dejar un token de comercio inválido.
- `CustomerAuthContext.refresh()` no borra el token de cliente ante errores distintos de 401; el usuario puede quedar con UI deslogueada y token residual.
- Favoritos: `src/lib/favorites.ts` guarda IDs en `baaux.favorites` y se sincroniza con `customerFavoritesService` (`/customer/favorites`). El evento local es `baaux:favorites`.
- Modo demo del storefront: se decide en build con `VITE_DEMO_MODE` (`src/lib/demo-mode.ts` exporta `IS_DEMO_MODE`). `publicService` agrega el parámetro `demo` automáticamente en sus lecturas públicas; `OfferDetailPage` además fuerza `demo: IS_DEMO_MODE || Boolean(business?.is_demo)` desde `useAuth()` para que un comercio demo previsualice sus propias ofertas en staging/producción, y espera a que `AuthContext.loading` termine (loader de `useApi` devuelve `null`) antes de lanzar la consulta. No existe botón, badge, banner, `sessionStorage` ni lectura de `?demo=1` en la UI pública. Dentro de `/app` el comportamiento sigue derivándose de `business.is_demo`.

### Hooks (`src/hooks/useApi.ts`)

| Hook | Comportamiento |
|---|---|
| `useApi(loader, deps)` | Devuelve `{ data, loading, error, reload, setData }`. Ejecuta `loader` al montar y cuando cambian `deps` o `version`. Si `loader` devuelve `null`, pausa la consulta y conserva `loading: true` hasta que cambien las dependencias (se usa para esperar la sesión). No usa `AbortController`; una respuesta vieja puede pisar a una nueva. |
| `useDebounce(value, delay = 350)` | Retrasa valores de búsqueda. |
| `useDocumentTitle(title)` | Aplica `"<title> · baaUx"`. |
| `useCountdown(target)` | Etiqueta de tiempo restante; actualiza cada 30 s. Acepta `null \| undefined` o una fecha inválida y devuelve `Sin límite` sin lanzar `RangeError: Invalid time value`. |

## 5. Mapa de rutas, guards y convenciones UI

### Rutas (`src/App.tsx`)

| Ruta | Componente | Layout / guard |
|---|---|---|
| `/` | `LandingPage` | `PublicLayout` |
| `/comercios` | `OwnerLandingPage` | `PublicLayout` |
| `/ofertas` | `ExplorePage` | `PublicLayout` |
| `/ofertas/:publicId` | `OfferDetailPage` | `PublicLayout` |
| `/tienda/:slug` | `BusinessPage` | `PublicLayout` |
| `/reserva` | `ReservationPage` | `PublicLayout` |
| `/reserva/:code` | `ReservationPage` | `PublicLayout` |
| `/mi-tienda` | `CustomerHomePage` | `PublicLayout` |
| `/mi-cuenta` | `CustomerAccountPage` | `PublicLayout` |
| `/quienes-somos` | `AboutPage` | `PublicLayout` |
| `/terminos` | `TermsPage` | `PublicLayout` |
| `/privacidad` | `PrivacyPage` | `PublicLayout` |
| `*` | `NotFoundPage` | `PublicLayout` |
| `/login` | `LoginPage` | Sin layout público |
| `/registro` | `RegisterPage` | Sin layout público |
| `/cliente/login` | `CustomerLoginPage` | Sin layout público |
| `/cliente/registro` | `CustomerRegisterPage` | Sin layout público |
| `/recuperar` | `ResetPasswordPage` | Sin layout público |
| `/superadmin/login` | `SuperAdminLoginPage` | Sin layout público |
| `/superadmin` | `SuperAdminPage` | Guard interno: `Navigate` a `/superadmin/login` si no hay admin |
| `/app` | `DashboardPage` | `ProtectedRoute` + `AppShell` |
| `/app/ofertas` | `OffersPage` | `ProtectedRoute` + `AppShell` |
| `/app/reservas` | `ReservationsPage` | `ProtectedRoute` + `AppShell` |
| `/app/validar` | `ValidatePage` | `ProtectedRoute` + `AppShell` |
| `/app/fidelizacion` | `LoyaltyPage` | `ProtectedRoute` + `AppShell` |
| `/app/sucursales` | `BranchesPage` | `ProtectedRoute` + `AppShell` |
| `/app/admin` | `AdminPage` | `ProtectedRoute` + `AppShell`; visible solo si `business.is_admin` |
| `/app/analitica` | `AnalyticsPage` | `ProtectedRoute` + `AppShell` |
| `/app/notificaciones` | `NotificationsPage` | `ProtectedRoute` + `AppShell` |
| `/app/ajustes` | `SettingsPage` | `ProtectedRoute` + `AppShell` |

`ProtectedRoute` (`src/components/layout/ProtectedRoute.tsx`) muestra pantalla de carga mientras `AuthContext.loading`; si no hay sesión redirige a `/login` con `state.from`.

### Carga diferida

- `src/App.tsx` importa con `React.lazy()` las páginas privadas de `/app/*`, el panel `/superadmin*`, y las vistas secundarias `/quienes-somos`, `/terminos` y `/privacidad`.
- `<Suspense fallback={<PageLoader />}>` envuelve las rutas en `App.tsx`; `PublicLayout` y `AppShell` tienen su propio `Suspense` alrededor del `Outlet` para conservar navbar/sidebar mientras carga el chunk.
- `PageLoader` (`src/components/ui/PageLoader.tsx`) usa `Skeleton` y `CardSkeleton`. El build mantiene `index-*.js` por debajo de 500 kB; `recharts` y los vendors conservan sus chunks propios.

### Navegación y layouts

- `PublicLayout`: `PublicNavbar` + `Outlet` + `PublicFooter` + `MobileBottomNav`.
- `AppShell`: sidebar fija de 264 px en desktop, drawer móvil, header sticky, breadcrumb por ruta, toggle de tema, menú de usuario y banner de demo.
- `MobileBottomNav`: navegación inferior móvil para rutas públicas; no se renderiza en `/comercios`, auth ni `/cliente/*`. No incluye enlace a `/comercios`.
- `PublicNavbar`: el enlace/tab “Negocios” (`/comercios`) solo se muestra a visitantes sin sesión de cliente y con `location.pathname === "/"`. Con sesión de cliente (`Boolean(customer)`) o fuera de la landing (`/ofertas`, `/mi-tienda`, `/mi-cuenta`, `/reserva`, `/tienda/...`, `/comercios`, etc.) se oculta por completo, tanto en escritorio como en el header móvil.
- `ScrollToTop`: restaura scroll al cambiar de ruta o hash. Solo usa `scrollIntoView`/`window.scrollTo`; nunca navega ni modifica el historial, para no secuestrar `popstate`.
- `BackButton` (`src/components/ui/BackButton.tsx`): botón “← Volver” para pantallas sin `PublicLayout`. Usa `navigate(-1)` y cae a una ruta segura (`/`, `/comercios` o `/cliente/login`) cuando no hay historial interno. Está en `RegisterPage`, `LoginPage`, `CustomerLoginPage`, `CustomerRegisterPage` y `ResetPasswordPage`.
- Salto interno de anclas: `scrollToSection(id)` (`src/lib/utils.ts`) elige la primera sección visible (móvil/escritorio) y desplaza sin apilar entradas. `MobileOwnerHome` usa botones para `#como-funciona`, `#planes` y `#contacto`; `PublicNavbar` intercepta los hashes de la misma landing con `preventDefault()` y solo navega cuando el destino es otra ruta.
- `LogoIntro`: animación de entrada de marca; no bloquea rutas.

### Landings públicas

- `LandingPage` es solo un orquestador: `HeroSection`, `CategoriesSection`, `LiveOffersSection`, `HowItWorksSection`, `BenefitsSection`, `FaqSection` y `OwnerCtaSection`, todos en `src/components/public/landing/`.
- `OwnerLandingPage` replica la misma arquitectura modular: `OwnerHeroSection`, `OwnerProblemStepsSection`, `OwnerLiveOffersSection`, `OwnerValueSplitSection`, `OwnerFaqContactSection` y `OwnerFinalCtaSection`, con contenido en `owner-landing.data.ts`. Todos usan `fadeUp`/`stagger` de `landing.motion.ts` y respetan `useReducedMotion`.
- La landing de comercios conserva `useDocumentTitle`, `tryDemo` (`demo@baaux.app` / `demo1234`), una sola consulta `publicService.offers({ page_size: 4 })` con skeletons y error, `<CommercialSection />` y las anclas `#inicio`, `#como-funciona`, `#precios`, `#planes` y `#contacto`. El escritorio toma las primeras 3 ofertas; el móvil muestra las 4 de la misma respuesta.
- `OwnerLandingPage` alterna `<MobileOwnerHome />` (`md:hidden`) con las secciones modulares de escritorio (`hidden md:block`). `MobileOwnerHome.tsx` (en `src/components/public/`) replica el lenguaje visual y táctil de `MobileHome.tsx`: carrusel de 3 banners con swipe y auto-avance, fila horizontal de ventajas, tarjetas de acción rápida (demo y asesor), 4 ofertas reales con `<OfferCard />`, pasos numerados desde `ownerSteps`, `<CommercialSection />` bajo `#planes`, acordeón de `ownerFaqs` y formulario de contacto rápido que reutiliza `POST /public/contract-requests` (mismo contrato que `CommercialSection`). Los datos de contacto viven en `ownerContactDetails` dentro de `owner-landing.data.ts` y los comparten escritorio y móvil.
- Como ambos breakpoints se renderizan a la vez, las anclas `#inicio`, `#como-funciona`, `#precios`, `#planes` y `#contacto` existen duplicadas en el DOM. `scrollToSection` y `ScrollToTop` resuelven el ancla visible (`getClientRects().length > 0`), y `PublicNavbar` intercepta los hashes de la misma landing para desplazar sin crear entradas de historial. Así el botón Atrás regresa a la página anterior desde el primer toque.
- Sesión demo: si el usuario entra con `tryDemo` y después abre `/registro` o `/login`, ambas páginas cierran automáticamente la sesión demo (`business.is_demo`) para no rebotarlo a `/app`. El banner de `AppShell` expone “Salir de demo”, que hace logout y regresa a `/comercios`. El acceso “Nueva oferta” en demo es un aviso deshabilitado, nunca un `href="#"`.
- El hero de comercios usa retícula arquitectónica con máscara radial, `pt-6 sm:pt-8 lg:pt-8`, y un Bento de 3 módulos: oferta activa con foto real y HUD (`12/15 apartados`, ingresos del día en `tabular-nums`), QR copiable con enlace corto y ticket de validación en mostrador. No reintroducir `AnimatedSpheres`, `PulseMockup`, badges rotados, ilustraciones `/demo/*.svg` ni encabezados `uppercase`.
- Imágenes de landing: `public/images/landing/*.jpg` son fotos Pexels optimizadas a máx. 2000 px y calidad ~82. La landing de comercios usa `pexels-dan-collier-43719888-7418152.jpg` en el hero y `pexels-brian-guzman-2161837316-37773117.jpg` en propuesta de valor; `banner-local.jpg` se reutiliza en la segunda tarjeta. No usar `banner-bakery.jpg` ni `banner-fresh.jpg` en la landing de comercios porque pertenecen a la landing de clientes. `pexels-buxteh-13814030.jpg`, `pexels-coldbeer-277046249-17590692.jpg` y `pexels-elliot-fz-45760245-16117709.jpg` quedan disponibles sin uso. Vite sirve los assets como `/images/landing/<archivo>`.

### Convenciones UI

| Tema | Convención |
|---|---|
| Alias | `@/` → `src/` en `vite.config.ts` y `tsconfig.json`. Usar imports `@/...`. |
| Tailwind | `darkMode: "class"`; paleta `brand` esmeralda 50–950; neutros `stone`; fuentes `Inter` (sans) y `Plus Jakarta Sans` (`font-display`). |
| Utilidad de clases | `cn()` de `src/lib/utils.ts` (clsx + tailwind-merge). |
| Botones | `src/components/ui/Button.tsx`: variantes `primary`, `secondary`, `outline`, `ghost`, `danger`, `success`; tamaños `sm`, `md`, `lg`, `icon`; prop `loading`. |
| Formularios | `react-hook-form` + `zodResolver`; `Field` con `label`, `htmlFor`, `error`, `hint`, `required`; `noValidate` en `<form>`; `maxLength` en inputs. |
| Dinero | Siempre centavos enteros en API (`*_cents`); `money(cents)` formatea MXN. En captura de precios se escribe en pesos y se convierte con `Math.round(Number(valor) * 100)`. |
| Fechas | `date-fns` con locale `es`; helpers `formatDate`, `formatDateTime`, `pickupLabel`, `expiryLabel`, `relativeTime`; en algunos puntos se usa `toLocaleString("es-MX")`. |
| Toasts | `sonner`: `toast.success` / `toast.error`; mensajes de error con `errorMessage(error)`. |
| Estados vacíos/carga | `EmptyState`, `Skeleton`, `CardSkeleton`, `TableSkeleton`. |
| Imagen de oferta en detalle | `SmartOfferImage` (`src/components/ui/SmartOfferImage.tsx`): fondo con la misma imagen `blur-xl scale-110 opacity-35 object-cover` y primer plano `object-contain` en contenedor `aspect-[16/10] max-h-[420px]`. `OfferDetailPage` la envuelve en un botón que abre un lightbox `role="dialog"`; se cierra con `Escape`, clic fuera o botón, y bloquea el scroll del body mientras está abierto. |
| Tarjetas de catálogo | `OfferCard` mantiene `aspect-[4/3]`, `object-cover object-center` y fondo `bg-stone-100 dark:bg-stone-800` para evitar saltos de layout y recortes agresivos. |
| Subida de imagen | `src/lib/image-upload.ts` (`downscaleImage`): acepta fotos de cámara aunque `file.type` venga vacío (detecta `.jpg/.jpeg/.png/.webp/.heic/.heif`), decodifica con `createImageBitmap` y cae a `Image` + `URL.createObjectURL` (siempre revoca el Object URL). Siempre re-encoda a **JPEG** con calidad 0.85 y lado mayor máximo 1400 px (fondo blanco fijo), devuelve un `File` con extensión `.jpg` y lanza un error en español si el navegador no puede decodificar HEIC/HEIF. `OfferFormModal.handleFile` muestra la vista previa local de inmediato, comprime antes de subir, rechaza el archivo si tras comprimir supera 5 MB, resetea el `<input type="file">` para permitir reintentar, bloquea la subida en demo (“En modo demostración no se pueden subir fotos nuevas”) y muestra cualquier fallo con `toast.error(errorMessage(error))`. La vista previa usa `object-contain`. |
| URLs de imágenes | `resolveMediaUrl(url)` (`src/lib/utils.ts`) antepone `VITE_API_URL` cuando la URL empieza con `/uploads/` o `uploads/`; deja intactas `http(s)://`, `data:`, `blob:`, `/images/...` y `/demo/...`. Se aplica en `ProductImage`, `SmartOfferImage`, `OfferDetailPage`, `BusinessPage`, `AppShell`, `ReservationPage`, `ValidatePage`, `FlyerModal` y la vista previa de `OfferFormModal`. |
| Modo demo | Sin UI pública dedicada: `VITE_DEMO_MODE=true` hace que `publicService` consulte el catálogo demo. No agregar botones, badges ni banners de demo al storefront. En `/app`, `business.is_demo` mantiene el modo de solo lectura. |
| Badges de estado | `OfferStatusBadge`, `ReservationStatusBadge`. |
| Menús de acciones | `ActionMenu` (`src/components/ui/ActionMenu.tsx`) abre el menú con `createPortal` en `document.body`, `position: fixed` y `z-[60]` para que `overflow-x-auto` no lo recorte. Alinea a la derecha con `getBoundingClientRect()` y lo abre hacia arriba si no hay espacio debajo. Cierra con clic fuera, `Escape`, `resize` y `scroll` (`capture: true`); expone `aria-haspopup="menu"`, `aria-expanded`, `role="menu"`/`menuitem` y navegación con flechas. |
| Modales | `Modal`, `ConfirmDialog`; en móvil se usan hojas inferiores con `rounded-t-3xl`. |
| Errores de render | `RouteErrorBoundary` (`src/components/ui/ErrorBoundary.tsx`) envuelve todas las rutas en `App.tsx` y se reinicia al cambiar de ruta/query. `ErrorBoundary` (clase base) también envuelve `<App />` en `main.tsx`. Muestra tarjeta clara/oscura con “Reintentar”, “Mis pedidos” (`/mi-cuenta?tab=pedidos`) y “Volver al inicio” en vez de pantalla en blanco. |
| Precios y stock | `OfferFormModal` valida precio original ≥ precio de oferta y vigencia futura en horario local. |
| Horario del comercio | `SettingsPage` captura `opens_at`/`closes_at` con `type="time"` y `disabled={!canMutate}` en demo; exige ambos o ninguno y cierre > apertura. `OfferDetailPage`, `BusinessPage` y `ReservationPage` muestran el horario, si está abierto/cerrado ahora y un aviso de próxima apertura cuando aplica. La comparación usa la hora local del cliente. |
| Topes de apartado | Una sola leyenda contextual por vista: `reservationLimitsText(maxUnits)` (`"Máx. N unidades por apartado y hasta 2 apartados activos simultáneos."`) junto al selector de `ReservationForm` (usado por `OfferDetailPage`) y `PICKUP_TOLERANCE_TEXT` (`"Cuentas con 15 min de tolerancia después de la hora límite en mostrador."`) solo en el ticket de `ReservationPage`. `BusinessPage` ya no repite la leyenda global. `ReservationForm` acota la cantidad a `min(3, disponible)` y calcula `activeReservations` contando solo reservas `confirmed` no vencidas (`expires_at` nulo o futuro): permite apartar mientras el conteo sea `< 2` y bloquea al llegar a `2`. El backend replica la misma regla (`MAX_ACTIVE_RESERVATIONS = 2`) y permite 2 apartados activos incluso sobre la misma oferta; el 3.º responde `409 active_reservation_limit`. `ValidatePage` permite confirmar `expired` dentro de los 15 min de tolerancia y muestra el tiempo de gracia restante. |
| Ticket de reserva (QR) | `ReservationPage` muestra siempre un `QRCodeSVG` (`qrcode.react`, `size={192}`, `level="M"`) que codifica `reservation.public_code`, envuelto en un contenedor fijo `rounded-2xl bg-white p-4 shadow-sm ring-1 ring-stone-200` para conservar contraste en modo oscuro. Se renderiza con `status === "confirmed"` o con `status === "expired"` dentro de los 15 min de tolerancia (`PICKUP_TOLERANCE_TEXT`). Debajo queda el código alfanumérico grande con botón de copiar como respaldo manual. |
| Cobro en mostrador | En `ValidatePage`, cada apartado confirmable muestra un banner de alto contraste (`border-2 border-amber-500 bg-amber-50 text-amber-950 dark:border-amber-400/70 dark:bg-amber-500/15 dark:text-amber-100`) justo encima del botón de entrega: “⚠️ COBRA EN MOSTRADOR ANTES DE ENTREGAR”, “Total a cobrar al cliente: {money(amountDue)} MXN” en `tabular-nums` y el desglose `unidades × precio = subtotal` (con descuento por canje si aplica). El botón y el modal de confirmación usan “Confirmar cobro ({money(amountDue)}) y entrega”. Recordatorio: el cliente aparta en línea y paga en efectivo/tarjeta al recoger. |
| “Al cierre” / “Mañana al cierre” | En `OfferFormModal`, “Al cierre” fija `expires_at` con `business.closes_at` (fallback `21:00`) para hoy; “Mañana al cierre” usa la misma hora y envía la vigencia al día siguiente. El selector manual de hora queda oculto hasta pulsar “Elegir otra hora”, que muestra el input `type="time"` y los chips Hoy/Mañana. El formulario calcula la fecha al guardar. |
| Formulario de oferta | `OfferFormModal` en 2 pasos con indicador “Paso 1: Foto” / “Paso 2: Datos de la oferta”. Crear abre en Paso 1; editar (cualquier `offer`) abre en Paso 2. El footer solo muestra “Publicar oferta”/“Guardar cambios” en Paso 2, con `w-full sm:w-auto`. |
| Foto de oferta | Paso 1 es exclusivamente captura/subida de foto: un área táctil grande abre la cámara (`accept="image/*"` + `capture="environment"`), con botón “Subir de galería”, vista previa inmediata, “Cambiar foto” y “Quitar”. “Continuar a los datos →” aparece cuando la foto ya se subió; “Continuar sin foto →” avanza directo al Paso 2. Límite 5 MB tras comprimir a JPEG 1400 px. |
| IA de ofertas | `OfferFormModal` no usa dictado por voz ni autocompletado con IA: el Paso 1 no tiene nota escrita ni botón “Autocompletar con IA”, y el componente no llama `offersService.aiDraft`. El método `POST /offers/ai-draft` sigue definido en `src/services/offers.service.ts` por compatibilidad de contrato, pero no se importa ni se usa en el formulario. |
| Etiquetas del formulario | Paso 2 usa labels/hints cortos de una línea; precios con `inputMode="decimal"`, stock con `inputMode="numeric"` y alturas `h-12`. Al escribir Precio normal aparecen chips `-30% / -40% / -50%` calculados en pesos enteros que rellenan el precio de oferta y muestran el ahorro. Stock con chips 3/5/10/20 e input al lado; vigencia con En 2 h/Al cierre/Mañana al cierre. Al crear: `stock = 5` y vigencia en `business.closes_at` si aún no pasa hoy, o En 2 h como respaldo. Las opciones secundarias quedan colapsadas. |
| Horario obligatorio | Si faltan `opens_at` o `closes_at`, `OfferFormModal` bloquea la creación con aviso y enlace a `/app/ajustes`; `OffersPage` muestra un banner equivalente. Editar una oferta existente no se bloquea. |
| Checklist de primer ingreso | `DashboardPage` muestra “Completa tu tienda en 3 pasos” (horario/dirección, fidelidad y primera oferta) con progreso y acciones directas; se oculta cuando los 3 pasos están listos o si `business.is_demo`. |
| Oferta top del dashboard | En “Ofertas con más movimiento”, la tarjeta lleva a `/app/ofertas?oferta=<id>`; `OffersPage` localiza la oferta en la página cargada o con `offersService.get(id)`, la resalta con `ring-2 ring-brand-500 bg-brand-50/40 dark:bg-brand-500/10` y hace `scrollIntoView({ behavior: "smooth", block: "center" })`; no abre `OfferFormModal`. El resaltado dura ~4 s y, si la oferta venía de otra página, se antepone temporalmente a la lista. El enlace discreto “Ver en tienda” (`/ofertas/<public_id>`, pestaña nueva) solo se muestra si `effective_status === "active"` y `available_units > 0`; `TopOffer` expone `effective_status` desde `/dashboard` y `/analytics`. En `AnalyticsPage`, el título de cada oferta top también enlaza internamente a `/app/ofertas?oferta=<id>`. |
| Oferta no disponible | `OfferDetailPage` usa el título “Esta oferta ya no está disponible” y la descripción “Es posible que ya se haya agotado o haya llegado a su hora de cierre.” solo cuando el backend responde 404 (oferta `paused`/`closed`, inexistente o de otro catálogo demo). Cuando `GET /public/offers/{public_id}` devuelve la oferta con `status` efectivo `expired` o `sold_out`, muestra la ficha completa con el aviso “Oferta vencida” u “Oferta agotada” y sustituye `ReservationForm` por una tarjeta con “Ver otras ofertas”; también ofrece “Explorar ofertas” y, si hay sesión de comercio, “Volver a mi panel”. |
| Detalle interno de oferta | En `OffersTable`/`OffersCards`, el título (tabla y tarjetas móviles) es un `<button type="button">` que dispara `onInspect(offer)`; nunca navega a `/ofertas/<public_id>`. `OfferInspectModal` muestra foto (`SmartOfferImage`), `OfferStatusBadge`, título, descripción, precio de oferta vs. normal, ahorro, disponibles/totales, vigencia (`expiryLabel` + fecha/hora), sucursal y acciones rápidas “Descontar 1 en mostrador”, “Pausar/Reactivar” y “Ver flyer / QR”. “Editar producto” cierra el detalle y abre `OfferFormModal` con la oferta; en demo se deshabilita con aviso. |
| Puntos de fidelidad | `OfferFormModal` no configura puntos: el sistema los calcula con la configuración del comercio (`loyalty_enabled`, `points_per_currency`, `points_per_purchase`). |
| Flyer y compartir | `FlyerModal` usa `html-to-image` + `QRCodeSVG`; “Compartir por WhatsApp” intenta `navigator.share` con el PNG y cae a descarga + `wa.me`. `OffersPage` ofrece compartir el enlace en 1 clic. |
| Descuento en mostrador | En `OffersPage`, “Descontar 1 en mostrador” hace `PATCH /offers/{id}` con `stock - 1`; deshabilitado en demo, ofertas no activas o sin unidades disponibles. |
| Pausa rápida | En `OffersPage`, “Ya se acabó (Pausar)” hace `PATCH /offers/{id}/status` con `paused` sin confirmación. Detiene nuevos apartados y conserva válidos los QR/códigos ya emitidos. Deshabilitado en demo. |
| PWA y push | `InstallAppButton` usa `beforeinstallprompt`/`appinstalled`; `NotificationToggle` pide permiso, obtiene la VAPID key y registra la suscripción con el token `merchant` o `customer`. Ambos controles aparecen en `AppShell`/`NotificationsPage` (comercio) y `CustomerAccountPage` (cliente). |
| Aviso sonoro del panel | `AppShell` consulta `/business/notifications/unread-count` cada 15 s. Si el contador sube, muestra un `toast` de `sonner` y reproduce un timbre breve con Web Audio API (sin `.mp3`). El contexto de audio se desbloquea con el primer `pointerdown`. |
| Demo | `business.is_demo` implica solo lectura. `AppShell` muestra banner y bloquea "Nueva oferta"; `OffersPage` y `DashboardPage` deshabilitan creación, descuento rápido y pausa rápida; `SettingsPage` bloquea horario y guardado. El resto de acciones no está cubierto de forma consistente (ver sección 6). |

## 6. Deuda técnica real y puntos ciegos

| Severidad | Archivo(s) | Problema real | Impacto | Acción recomendada |
|---|---|---|---|---|
| Alta | `src/pages/superadmin/SuperAdminPage.tsx` | `saveCommercial` fuerza `demo_enabled: true` e `is_available: true` sin leer el estado real. | Guardar precios puede reactivar demo/disponibilidad accidentalmente. | Incluir ambos campos en el formulario o preservar los valores de `commercial.data`. |
| Alta | `src/lib/api.ts` | `kindForPath` elige `superadmin` para todo `/admin/*` si existe ese token. | Un merchant con sesión de superadmin abierta en el mismo navegador usa el token equivocado en `/app/admin`. | Separar prefijos (`/admin` de plataforma vs `/business` de merchant) o pasar el `kind` explícito por servicio. |
| Alta | `src/context/AuthContext.tsx` | `refresh()` prueba `customerAuthService.me()` ante cualquier fallo de comercio y no limpia el token de comercio inválido si el cliente sí existe. | Sesión de comercio zombie; requests posteriores con token inválido. | Distinguir 401/403 de errores de red y limpiar el token correspondiente. |
| Media | `src/services/saas.service.ts` | `summary`, `detail`, `commercial`, `payments`, `createPlan` y `registerPayment` usan `Record<string, unknown>`. | Casts inseguros en `SuperAdminPage` (`as number`, `as string`, `JSON.stringify`). | Definir interfaces reales en `src/types/index.ts` y usarlas. |
| Media | `src/pages/app/{ReservationsPage,ValidatePage,LoyaltyPage,BranchesPage,AdminPage}.tsx` | No respetan `business.is_demo`; botones de mutación siguen activos. `SettingsPage` y `OffersPage` ya usan `canMutate`. | La demo puede intentar operar y depender solo del backend para rechazar. | Centralizar un helper `canMutate = !business?.is_demo` y aplicarlo a acciones. |
| Media | `src/lib/api.ts` | Tokens en `localStorage`; no hay refresh token ni expiración proactiva. | Riesgo de XSS y sesiones largas; solo se reacciona a 401. | Evaluar cookies `HttpOnly` o al menos expiración/renovación explícita. |
| Media | `src/pages/app/ValidatePage.tsx` y `src/pages/app/ReservationsPage.tsx` | `(window as any).BarcodeDetector`, `catch (e: any)` y `setTimeout`/`requestAnimationFrame` sin cancelación robusta. | Fallos silenciosos y escaneo que puede seguir activo tras desmontar. | Tipar la API experimental y centralizar el ciclo de vida de la cámara. |
| Baja | `public/images/` | Directorio sin seguimiento en Git (`?? public/images/`). | Contenido local no reproducible en CI/despliegue. | Decidir si se versiona o se elimina; ajustar `.gitignore` si es temporal. |
| Baja | `src/pages/public/OwnerLandingPage.tsx` | Credenciales demo hardcodeadas: `demo@baaux.app` / `demo1234`. | Riesgo si el backend reutiliza esas credenciales en producción. | Mover a configuración de entorno o eliminar el acceso automático. |
| Baja | `src/pages/app/SettingsPage.tsx` | El plan muestra "Demo" para cualquier plan distinto de `pro` y el texto dice "Sin límites activos en esta demo". | Confusión para cuentas reales. | Derivar etiqueta de `business.plan` y `is_demo`. |
| Baja | `src/hooks/useApi.ts` | Sin `AbortController` ni deduplicación; `loaderRef` se reasigna en cada render. | Condiciones de carrera al cambiar filtros rápido. | Añadir cancelación y clave de request. |
| Baja | Repositorio | No hay ESLint ni tests automatizados (el `ErrorBoundary` global ya existe). | Regresiones no detectadas por CI. | Añadir lint/test mínimos. |
| Baja | `src/lib/utils.ts` | `mapsLink` y valores por defecto asumen "Mérida". | Difícil reutilizar en otras ciudades. | Parametrizar ciudad/estado. |

### Puntos ciegos operativos

- No hay validación runtime de respuestas: los tipos de `src/types/index.ts` son una promesa, no una garantía.
- El backend debe estar en `127.0.0.1:8001` para el flujo de desarrollo; el README dice `8000`.
- Sin `VITE_API_URL`, el build de producción espera que `/api` esté en el mismo origen.
- El escaneo QR depende de `BarcodeDetector`, no disponible en todos los navegadores; el fallback manual es obligatorio.
- El Service Worker solo atiende `push` y `notificationclick`; no hay caché offline ni estrategia de actualización. Web Push requiere HTTPS (o `localhost`) y permiso explícito del usuario.
- `VITE_DEMO_MODE` se resuelve en tiempo de build: cambiarla exige recompilar/redesplegar. Un build de producción con `true` expondría el catálogo demo; mantenerla en `false` fuera de local/staging.
- La demo no está aislada de mutaciones en todas las pantallas; el backend es la última defensa.
- No hay manejo de expiración de sesión más allá del 401; una pestaña abierta puede quedar con estado inconsistente.
