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

Idiomas activos: hebreo, inglés, ruso, español, francés y árabe (hebreo y árabe con RTL real).
Para agregar otro: sumarlo a `LOCALES` (`src/domain/types.ts`), a los textos de `src/i18n/index.tsx`,
a `LANGS` en `functions/api/translate.ts` y, si usa otro alfabeto, a `src/lib/detectLanguage.ts`.
Al publicar, el editor traduce automáticamente todo el contenido a los idiomas nuevos.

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

## 5. Persistencia real: Supabase (ya implementado)

La app ya trae la conexión completa a Supabase, sin dependencias externas (API REST):

| Servicio | Implementación | Archivo |
|---|---|---|
| Datos (negocios, borrador, publicado) | Supabase Postgres + RLS | `services/repositories/supabase/` |
| Fotos y logos | Supabase Storage (bucket `menu-images`), comprimidas en el navegador | `services/storage/supabase/` |
| Login, verificación y recuperación | Supabase Auth (contraseñas con hash, enlaces de un solo uso) | `services/auth/supabase/` |
| Traducción automática | IA de Cloudflare (Workers AI, modelo m2m100) | `functions/api/translate.ts` |

### Activarla (una sola vez)

1. Crear el proyecto en Supabase y pegar **`supabase/schema.sql`** en *SQL Editor → Run*.
2. Poner la **Project URL** y la **publishable/anon key** en `src/config/public.ts`
   (son públicas; la seguridad la dan las políticas RLS). Nunca la `service_role`.
3. En Supabase → *Authentication → URL Configuration*:
   - Site URL: `https://menu-digital-3v2.pages.dev`
   - Redirect URLs: `https://menu-digital-3v2.pages.dev/**` (y cada dominio propio: `https://menu.cliente.co.il/**`)
4. Cargar los negocios (los de prueba están en `supabase/seed.sql`).
5. `git push` → Cloudflare publica. Con la URL cargada, la app sale del modo demostración sola.

### Dar acceso a un dueño

1. El dueño entra a `/admin/register` (o `/m/<slug>/admin/register`), pone su correo y abre el enlace que recibe para crear su contraseña.
2. El vendedor, en el SQL Editor: `select menu_add_owner('cliente@correo.com', 'biz_pizzeria');`

El vendedor nunca ve ni puede consultar contraseñas: solo administra qué correo edita qué negocio.

### Traducción automática

- **Idioma original detectado texto por texto** (`src/lib/detectLanguage.ts` + `src/services/translation/fields.ts`):
  hebreo, árabe y ruso por su alfabeto; español, francés e inglés por acentos y palabras frecuentes.
  Si un nombre es ambiguo ("Pizza Margarita"), se decide junto con su descripción. Un texto con
  letras latinas nunca se toma como hebreo, árabe o ruso.
- **Al publicar** (Editor → *Guardar y publicar*): todo lo nuevo o modificado se traduce a los 6 idiomas
  con `/api/translate` y se guarda en la base, al lado del original (`translations`, `_src`, `_lang`, `_tv`).
  El texto original del dueño nunca se reemplaza. Los visitantes leen esas traducciones al instante.
- **Respaldo para visitantes** (`/api/menu-i18n`): si al menú publicado le falta alguna traducción, se traduce
  al vuelo (solo textos de ese menú) y el navegador la guarda. Lo definitivo queda en la base al publicar.
- **Modelo**: Workers AI (IA de Cloudflare), Llama 4 Scout con respaldo Llama 3.3 70B y m2m100. Recibe el nombre
  y la frase del negocio como contexto y se controla que no aparezcan letras de otros alfabetos.
  Cupo gratuito diario de Cloudflare; si se agotara, ese día no se traduce lo nuevo (no se cobra).
- Si se mejora el traductor, subir `TRANSLATOR_VERSION` en `fields.ts`: las traducciones automáticas
  anteriores se regeneran solas (las escritas a mano no se tocan).
- El nombre del negocio y la dirección no se traducen (nombres propios; la dirección original ubica el mapa).

## 6. Cambiar de proveedor en el futuro

Patrón para cualquiera de los cuatro servicios:

1. Crear una clase que implemente la interfaz (`MenuRepository`, `ImageStorage`, `AuthService`, `TranslationProvider`).
2. Agregar su `case` en `src/services/index.ts`.
3. Elegirla con `MENU_DATA_PROVIDER`, `MENU_STORAGE_PROVIDER`, `MENU_AUTH_PROVIDER` o `MENU_TRANSLATION_PROVIDER`.

Ningún componente visual cambia.

## 7. Publicación en Cloudflare Pages

Configuración del proyecto (una sola vez, desde el panel de Cloudflare):

1. **Workers & Pages → Create → Pages → Connect to Git** → elegir el repositorio.
2. Build command: `npm run build` · Output directory: `dist` · variable `NODE_VERSION=20`.
3. Guardar. Cada `git push` a `main` publica automáticamente.

`wrangler.jsonc` define la salida (`dist`) y el binding de IA. `.node-version` fija Node 20.

La app funciona como SPA: Cloudflare Pages sirve `index.html` para cualquier ruta que no sea un
archivo (no hay `404.html`), así que `/m/cafe-luna/p/...` y `/admin` funcionan al recargar.

Sin variables de entorno, la app arranca en modo demostración con los negocios de prueba.

## 8. Mapa, reseñas y firma

- **Mapa**: Google Maps embebido con `output=embed` (gratis, sin clave de API). Usa la dirección cargada
  en *Editor → Local → Ubicación y mapa*. Tocar el mapa abre Google Maps (o el enlace propio si se cargó).
- **Reseñas de Google**: botón que abre el enlace de reseñas de cada negocio
  (*Editor → Local → Reseñas de Google*). Si el campo está vacío, la sección no se muestra.
- **Firma RosenStudio**: `src/features/menu/StudioSignature.tsx` (texto y enlaces fijos para todos los negocios).

## 9. Idiomas, botones de acción y formularios de WhatsApp

**Idiomas (Panel → Local → Idiomas del menú).** El dueño activa los idiomas que ofrece (hebreo, inglés, ruso, español, francés, árabe) y elige el idioma principal del negocio. Los visitantes nuevos ven siempre el menú en hebreo (si está activo), también al entrar directo a un producto; el selector cambia solo la vista y se recuerda en ese dispositivo. Los textos originales del dueño nunca se modifican: las traducciones se guardan aparte. Hebreo y árabe se muestran de derecha a izquierda.

**Botones de acción (Panel → Acciones).**
- *WhatsApp del negocio*: número que recibe los mensajes (cada negocio el suyo). Sin un número válido no se muestra ningún botón.
- *Mostrar botones de acción en el menú*: interruptor general.
- 8 acciones: Pedir por WhatsApp, Reservar una mesa, Reservar un turno, Consultar disponibilidad, Solicitar información, Agendar una cita, Personalizar pedido, Contactar por WhatsApp. Cada una se puede activar, renombrar, mostrar en todos los productos o solo en algunos, y también en la página principal.
- *Preguntas*: se editan, reordenan, borran o agregan; cada una puede ser obligatoria u opcional y de tipo texto corto, texto largo, selección (con opciones, por ejemplo los servicios de un salón), fecha, hora, cantidad o producto del menú. "Restaurar preguntas originales" vuelve a la plantilla.
- Los textos del dueño se traducen automáticamente al publicar, igual que los productos.

**Por producto (Productos → editar → Botones de este producto).** "Los generales del negocio" (por defecto), "Elegir para este producto" o "Sin botones".

**Qué ve el cliente.** Toca el botón → responde las preguntas → revisa el mensaje → "Continuar por WhatsApp" abre WhatsApp con el mensaje listo (producto, precio, opción y total incluidos, en el idioma del visitante). El cliente es quien decide enviarlo; nada se envía solo.

**Para programadores.** Tipos en `src/domain/types.ts` (`ACTION_TYPES`, `ActionsConfig`, `ProductActions`); plantillas en `src/features/actions/templates.ts`; textos fijos en 6 idiomas en `src/i18n/actions.ts`; armado del mensaje en `src/features/actions/text.ts`; interfaz en `src/features/actions/ActionUI.tsx`. Para sumar una acción nueva: agregar el tipo a `ACTION_TYPES`, su plantilla en `TEMPLATES`, sus textos en `ACTION_TEXT` y un ícono en `ICONS`.

## 10. Páginas web institucionales (/w/<negocio>)

Tres plantillas independientes de los menús, con rutas propias:

| Ruta de demo | Plantilla | Negocio ficticio |
|---|---|---|
| `/w/aurea` | Cinemática / Luxury (`cinematic`) | Aurea · Spa & Estética |
| `/w/pulso` | Futurista / Experimental (`futurist`) | Pulso · Performance Lab |
| `/w/barro` | Editorial / Interactiva (`editorial`) | Barro · Estudio de cerámica |

**Cómo está armado.**
- `src/sites/types.ts`: un único modelo de datos (`SiteContent`) para las tres plantillas: marca (nombre, logo, colores, tipografías), contacto (teléfono, WhatsApp, email, redes, dirección, enlace de reseñas), horarios, catálogo y la lista de secciones con su orden y visibilidad (`visible: false` la oculta; `nav` la muestra en el menú). Cambiar de plantilla = cambiar `template`, sin perder datos.
- `src/sites/data/*.ts`: contenido de las demos.
- `src/sites/repository.ts`: acceso a los datos. Hoy lee las demos del código; el futuro panel solo necesita una versión con Supabase (por ejemplo una tabla `site_versions` con borrador/publicado, como los menús). **Ese cambio de base de datos se consulta antes de hacerlo.**
- `src/sites/templates/<plantilla>/`: componente y estilos de cada plantilla, totalmente separados.
- `src/sites/shared/`: motor de animaciones sin librerías (revelados, parallax, progreso de scroll, contadores, transiciones), ayudas (WhatsApp, mapa, horarios) e íconos.
- El código y los estilos de las páginas web se descargan aparte (solo al abrir `/w/...`): los menús no cargan nada nuevo.

**Conexión con los menús.** Cada sitio tiene `businessId` (el mismo id del negocio en la plataforma) y `catalog: { enabled, label, menuSlug | url }`. Con `enabled: true` aparece el botón (por ejemplo "Ver catálogo", "View menu", "Our products") en la página, el menú y el pie, y lleva al menú existente `/m/<menuSlug>` con una transición. En la demo de Aurea está activado y apunta al menú de Botánica solo como ejemplo. No se duplica ningún catálogo ni se tocaron las rutas de los menús.

**Contacto.** Los formularios de las páginas arman el mensaje y abren WhatsApp: el cliente lo revisa y lo envía él.

**Accesibilidad y movimiento.** Todas respetan "reducir movimiento" del sistema (se muestran sin animaciones), tienen enlace "Saltar al contenido", foco visible y textos alternativos.

**Agregar una plantilla nueva.** Crear `src/sites/templates/<id>/` (componente + CSS), sumarla en `SiteTemplateId`, en `registry.ts` y como entrada CSS en `scripts/build.mjs`.
