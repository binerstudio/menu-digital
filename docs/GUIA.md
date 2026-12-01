# Guía técnica — Menú Digital

## 1. Arquitectura

**Stack:** React 19 + TypeScript, compilado con esbuild a un sitio estático (SPA) que se publica en
Cloudflare Pages. No hay servidor propio todavía.

```
src/
  domain/types.ts          Modelo de datos (Business, MenuContent, Product, Category, Branding…)
  config/env.ts            Qué proveedor usar para cada servicio (variables de entorno)
  services/                CAPA DE SERVICIOS: lo único que toca datos
    index.ts               ← registro central: acá se elige cada implementación
    repositories/          MenuRepository (interfaz) + mock/ (datos de prueba en memoria)
    storage/               ImageStorage (interfaz) + mock/ (URLs temporales "blob:")
    auth/                  AuthService (interfaz) + demo/ (sin seguridad real)
    translation/           TranslationProvider + TranslationService (caché de traducciones)
  data/seed/               Negocios de prueba (solo los usa el repositorio mock)
  tenancy/resolveTenant.ts Qué negocio corresponde a la URL actual
  i18n/                    Textos de la interfaz en he/en/ru/es, dirección RTL/LTR, formato ₪
  theme/theme.ts           Colores del negocio → variables CSS
  app/                     App, router mínimo, página "no encontrado"
  features/menu/           Menú público
  features/product/        Pantalla de producto + galería
  features/editor/         Editor privado (acceso, paneles, borrador/publicación)
  styles/                  CSS global, menú y editor
```

**Regla principal:** los componentes visuales nunca leen los datos de prueba ni llaman a un
proveedor directamente. Siempre usan `services.menus`, `services.images`, `services.auth` y
`services.translation`. Para pasar a datos reales se reemplaza la implementación en
`src/services/index.ts` y ningún componente cambia.

### Público y privado

- Menú público: `/` (o `/m/<slug>`), producto: `/p/<id>`. Solo lee la versión **publicada**.
- Editor: `/admin/...`. Edita el **borrador**. Los cambios se guardan solos como borrador y el
  público los ve solo después de **"Guardar y publicar"**. "Descartar" vuelve a lo publicado.
- Flujo de acceso: `/admin/login`, `/admin/register`, `/admin/set-password?token=…`,
  `/admin/forgot`, `/admin/reset?token=…`.

### Idiomas

- El dueño escribe en un solo idioma (`sourceLocale`). El visitante elige entre hebreo, inglés, ruso
  y español; hebreo usa `dir="rtl"` real y tipografías hebreas (Frank Ruhl Libre / Heebo), los
  demás usan LTR (Cormorant Garamond / Manrope).
- Las traducciones de nombres, descripciones y categorías se generan **al publicar** y se guardan
  en `translations` de cada ítem. El menú público solo lee esa caché: las visitas no generan costo.
- Si el dueño cambia un nombre o una descripción, la traducción vieja se borra y se regenera en la
  próxima publicación.

### Modelo de datos (esquema sugerido para la base)

```
businesses      id, slug (único), source_locale, default_locale, enabled_locales[]
business_domains business_id, hostname (único)
business_owners  business_id, user_id            ← quién puede editar qué negocio
menu_versions   business_id, status ('draft'|'published'), content (JSON = MenuContent), updated_at
```

`MenuContent` (marca + categorías + productos) se guarda como un documento JSON por versión: es
lo más simple para borrador/publicación. Si más adelante hace falta, se puede normalizar en tablas
`products` y `categories` sin cambiar la interfaz `MenuRepository`.

Los precios se guardan en **agorot** (enteros: 1 ₪ = 100) para evitar errores de decimales.

## 2. Crear un negocio nuevo

**Hoy (modo prueba):** copiar `src/data/seed/ember.ts`, cambiar `id`, `slug`, `domains`, idiomas,
marca y productos, y agregarlo a `SEED_BUSINESSES` en `src/data/seed/index.ts`. También definir
`demoOwnerEmail`. Queda disponible en `/m/<slug>`.

**Con base de datos:** insertar una fila en `businesses` (slug único), opcionalmente su dominio en
`business_domains`, un `menu_versions` publicado vacío y vincular al dueño en `business_owners`.
Conviene hacer un script `scripts/create-business` cuando se elija la base. No hace falta compilar
ni publicar de nuevo el sitio: la misma app sirve a todos los negocios.

## 3. Configurar el menú

El dueño entra por el botón discreto del pie del menú → contraseña → editor:

- **Productos:** agregar, editar, eliminar, precio en ₪, descripción corta (160 caracteres),
  2–3 fotos desde la galería del celular o la computadora (la primera es la principal), categoría
  o "Sin categoría", marcar agotado, reordenar arrastrando ⠿ (dedo o mouse; también flechas del teclado).
- **Categorías:** opcionales; crear, renombrar, ordenar y eliminar. Si se elimina una categoría,
  sus productos quedan sin categoría. Sin categorías, el menú muestra una sola cuadrícula.
- **Diseño:** nombre, logo, color principal, color secundario, fondo claro u oscuro, con vista previa.
- **Guardar y publicar** en la barra inferior.

## 4. Dominio personalizado

`resolveTenant.ts` reconoce el negocio de tres formas:

| Forma | Ejemplo | Configuración |
|---|---|---|
| Ruta | `menu-digital.pages.dev/m/cafe-luna` | Ninguna (funciona ya) |
| Subdominio | `cafe-luna.menus.binerstudio.com` | Variable `MENU_ROOT_DOMAIN=menus.binerstudio.com` y un DNS comodín `*.menus` |
| Dominio propio | `menu.cafeluna.co.il` | Registrar el dominio en el negocio (`domains`) |

Pasos para un dominio propio en Cloudflare Pages:

1. En el proyecto de Pages → **Custom domains** → *Set up a domain* → `menu.cafeluna.co.il`.
2. En el DNS del cliente, crear el `CNAME` que indique Cloudflare (`menu` → `<proyecto>.pages.dev`).
   Si el dominio ya está en Cloudflare, se crea solo.
3. Agregar `menu.cafeluna.co.il` a los dominios del negocio (en la base: `business_domains`).
4. Listo: la app ve un dominio que no es de la plataforma y busca a qué negocio pertenece.

Si se usan dominios propios de la plataforma además de `*.pages.dev` (por ejemplo
`menus.binerstudio.com` con rutas `/m/…`), agregarlos en `MENU_PLATFORM_HOSTS` (separados por coma).

Cloudflare Pages permite una cantidad limitada de dominios personalizados por proyecto según el plan;
para 50 o más clientes conviene revisar ese límite o usar subdominios. **Es una decisión de costo a
conversar.**

## 5. Qué falta para tener persistencia real

Nada de esto está conectado todavía, a propósito:

1. **Base de datos** para negocios, dominios, dueños y versiones del menú.
2. **Almacenamiento de imágenes** (fotos y logos).
3. **Autenticación** de dueños con verificación de correo y recuperación por enlace.
4. **Traducción automática** (opcional pero necesaria para que productos nuevos se traduzcan).
5. **Seguridad del lado del servidor:** que solo el dueño pueda escribir su negocio (por ejemplo
   Row Level Security). La verificación de la interfaz no alcanza por sí sola.

### Servicios que hay que elegir

| Necesidad | Opciones razonables |
|---|---|
| Base de datos + autenticación | Supabase (Postgres + Auth + RLS), Firebase (Firestore + Auth), Cloudflare D1 + un proveedor de auth |
| Imágenes | Supabase Storage, Cloudflare R2 (+ Cloudflare Images para redimensionar), Firebase Storage |
| Correos (verificación / recuperación) | Los incluye Supabase/Firebase Auth; para dominio propio de envío: Resend, Postmark |
| Traducción | DeepL API, Google Cloud Translation, Azure Translator |

Supabase cubre base, autenticación, imágenes y correos en un solo servicio. Ninguno está contratado.

## 6. Conectar servicios sin rehacer la app

Patrón para cualquiera de los cuatro:

1. Crear una clase que implemente la interfaz, en su carpeta:
   - `services/repositories/<proveedor>/XMenuRepository.ts` → `MenuRepository`
   - `services/storage/<proveedor>/XImageStorage.ts` → `ImageStorage` (`persistent = true`)
   - `services/auth/<proveedor>/XAuthService.ts` → `AuthService` (`mode = 'provider'`)
   - `services/translation/<proveedor>/XTranslationProvider.ts` → `TranslationProvider`
2. Agregar el `case` en `src/services/index.ts`.
3. Definir la variable de entorno (`MENU_DATA_PROVIDER`, `MENU_STORAGE_PROVIDER`,
   `MENU_AUTH_PROVIDER`, `MENU_TRANSLATION_PROVIDER`) en Cloudflare Pages.

Notas por servicio:

- **Base:** `getPublishedMenu` debe poder leerse sin sesión; `getMenuState`, `saveDraft`,
  `publishDraft` y `discardDraft` deben exigir que el usuario sea dueño del negocio, en el servidor.
- **Auth:** las contraseñas las guarda solo el proveedor, con hash. Ni la app ni el vendedor pueden
  verlas. Los enlaces de verificación y de recuperación deben apuntar a
  `https://<dominio>/admin/set-password` y `https://<dominio>/admin/reset` (el proveedor agrega el token).
  En modo demo, registro y recuperación responden "no configurado" a propósito.
- **Imágenes:** subir con una URL firmada o una política por negocio
  (`<businessId>/product/...`). Pendiente: borrar del almacenamiento las imágenes que ya no use
  ninguna versión, recién después de publicar (no antes, para no romper el menú publicado).
- **Traducción:** la clave secreta va en el servidor (por ejemplo una Cloudflare Pages Function
  `/api/translate`); el proveedor del navegador solo llama a ese endpoint. Se usa en `publish()`.

## 7. Publicación en Cloudflare Pages

Configuración del proyecto (una sola vez, desde el panel de Cloudflare):

1. **Workers & Pages → Create → Pages → Connect to Git** → elegir el repositorio.
2. Build command: `npm run build` · Output directory: `dist` · variable `NODE_VERSION=20`.
3. Guardar. Cada `git push` a `main` publica automáticamente.

La app funciona como SPA: Cloudflare Pages sirve `index.html` para cualquier ruta que no sea un
archivo (no hay `404.html`), así que `/m/cafe-luna/p/...` y `/admin` funcionan al recargar.

Sin variables de entorno, la app arranca en modo demostración con los negocios de prueba.
