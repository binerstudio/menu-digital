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
- `src/sites/repository.ts`: acceso a los datos. Lee la versión publicada de la tabla `site_versions` (borrador/publicado, igual que los menús). Si la tabla todavía no existe o el negocio no tiene página cargada, muestra la demostración del código.
- `src/sites/templates/<plantilla>/`: componente y estilos de cada plantilla, totalmente separados.
- `src/sites/shared/`: motor de animaciones sin librerías (revelados, parallax, progreso de scroll, contadores, transiciones), ayudas (WhatsApp, mapa, horarios) e íconos.
- El código y los estilos de las páginas web se descargan aparte (solo al abrir `/w/...`): los menús no cargan nada nuevo.

**Conexión con los menús.** Cada sitio tiene `businessId` (el mismo id del negocio en la plataforma) y `catalog: { enabled, label, menuSlug | url }`. Con `enabled: true` aparece el botón (por ejemplo "Ver catálogo", "View menu", "Our products") en la página, el menú y el pie, y lleva al menú existente `/m/<menuSlug>` con una transición. En la demo de Aurea está activado y apunta al menú de Botánica solo como ejemplo. No se duplica ningún catálogo ni se tocaron las rutas de los menús.

**Contacto.** Los formularios de las páginas arman el mensaje y abren WhatsApp: el cliente lo revisa y lo envía él.

**Accesibilidad y movimiento.** Todas respetan "reducir movimiento" del sistema (se muestran sin animaciones), tienen enlace "Saltar al contenido", foco visible y textos alternativos.

**Agregar una plantilla nueva.** Crear `src/sites/templates/<id>/` (componente + CSS), sumarla en `SiteTemplateId`, en `registry.ts` y como entrada CSS en `scripts/build.mjs`.


## 11. Panel de las páginas web, idiomas y traducciones

**Acceso.** En el pie de cada página hay un enlace discreto ("Administrar" / "ניהול"…) que lleva a `/w/<negocio>/admin`. Se entra con correo y contraseña (las mismas cuentas de Supabase que los menús) o con Google, si está activado. Cada cuenta solo puede editar los negocios que tiene asignados en `menu_owners`; cualquier otra ve "Sin acceso a esta página". La base lo hace cumplir con RLS, no solo la pantalla.

**Paso único en Supabase (SQL Editor):** pegar y ejecutar `supabase/sites.sql`. Solo agrega la tabla `site_versions` y las funciones `site_publish` / `site_create`; no cambia nada de los menús. Carga además las tres páginas de demostración (negocios `biz_aurea`, `biz_pulso`, `biz_barro`). Después, dar acceso al dueño:

```sql
select menu_add_owner('correo@del-dueño.com', 'biz_aurea');
```

Para un cliente nuevo: `select site_create('biz_cliente', 'cliente', 'editorial');` y luego `menu_add_owner`. Si las demos cambian en el código, se regenera el archivo con `node scripts/gen-sites-sql.mjs`.

**Google.** El botón "Continuar con Google" aparece solo cuando Google está activado en Supabase (Authentication → Sign In / Providers → Google). Hace falta:
1. En Google Cloud Console → APIs y servicios → Credenciales: crear un "ID de cliente de OAuth" de tipo *Aplicación web*, con la URI de redirección autorizada `https://lganhjrncelnmjnqpnvz.supabase.co/auth/v1/callback`. (Pantalla de consentimiento: tipo externo, nombre de la app y correo de soporte.)
2. En Supabase → Authentication → Providers → Google: activar y pegar el *Client ID* y el *Client Secret*.
3. En Supabase → Authentication → URL Configuration → Redirect URLs: agregar `https://menu-digital-3v2.pages.dev/**` (y el dominio propio, si se usa).
Quien entra con Google igual necesita que su correo esté asignado con `menu_add_owner`.

**Qué se edita.** El panel está armado como el de los menús: pestañas Secciones (lista para ordenar, mostrar u ocultar, agregar y borrar; cada sección se abre en su propia pantalla), Local, Acciones y Diseño, y abajo "Guardar y publicar". Identidad y colores, diseño (tipografías de la plantilla, tamaño de textos, botones, bordes, espacios, animaciones y efectos propios de cada plantilla), encabezado (orden de secciones, nombre en el menú, visibilidad, botón), cada sección (textos, ítems, fotos, botones con destino: WhatsApp, sección, enlace, teléfono, email o catálogo), galería (subir, reemplazar, borrar, ordenar, destacar), contacto y horarios, pie, catálogo e idiomas. Se guarda solo como borrador (en la base, visible desde cualquier dispositivo) y se ve en la vista previa; los visitantes lo ven recién al tocar "Publicar". "Descartar cambios" vuelve a lo publicado. Las fotos van al bucket `menu-images` dentro de la carpeta del negocio; al publicar se borran las que ya no se usan. El video del inicio es por enlace (archivo .mp4 o .webm).

**Idiomas.** Hebreo, español, inglés, ruso, francés y árabe (cada uno se activa o desactiva por página en Local → Idiomas); hebreo y árabe de derecha a izquierda, el resto de izquierda a derecha. En ruso, las tipografías sin letras cirílicas se reemplazan por una parecida que sí las tiene. Al entrar, los visitantes ven la página en hebreo (si está activo); otro idioma solo si lo eligen en el selector, y vale durante esa visita. El panel también abre en hebreo y el dueño lo cambia con su selector de idioma.

**Traducciones automáticas.** Usan el mismo motor que los menús (Cloudflare Workers AI, `/api/translate`). Cada texto guarda su original y el idioma detectado; si el dueño cambia un texto, la traducción vieja deja de usarse y se vuelve a traducir (unos segundos después de escribir, y siempre antes de publicar). Los textos repetidos se traducen una sola vez. Las correcciones manuales (Idiomas → Revisar y corregir) no se pisan nunca; "Volver a automática" las borra para regenerarlas. Si un visitante pide un idioma que todavía no está traducido, `/api/site-i18n` lo traduce desde la versión publicada (solo esos textos, con tope de uso) y mientras tanto se avisa "Traduciendo…".

## 12. Panel de RosenStudio (tus clientes)

Dirección: **`/panel`** (hoy: https://menu-digital-3v2.pages.dev/panel). Solo lo ve el administrador.

**Puesta en marcha (una sola vez):**
1. Supabase → SQL Editor → pegar y ejecutar `supabase/platform.sql`. Solo agrega tablas nuevas (empiezan con `rs_`); no toca menús ni páginas. En la parte 9 figura el correo del administrador (`iairisrael7703@gmail.com`); si usás otro, cambialo antes de ejecutar.
2. Supabase → Project Settings → API Keys → **Secret keys** → crear una clave nueva y copiarla. Si la clave que se pegó en el chat al principio del proyecto sigue activa, borrala.
3. Cloudflare → Workers & Pages → **menu-digital** → Settings → Variables and Secrets → Add: tipo **Secret**, nombre **`SUPABASE_SECRET_KEY`**, valor: la clave del paso 2. Guardar y volver a publicar el último deploy (Deployments → ⋯ → Retry deployment).

Sin el paso 3 el panel funciona, pero no las invitaciones ni el ingreso con nombre de usuario (el panel lo avisa).

**Alta de un cliente:** "Agregar cliente" → nombre, dirección corta, dueño (nombre, WhatsApp, correo opcional), página maestra, menú maestro, precio y fecha. Se copian los maestros con el nombre y el teléfono del negocio (los datos de contacto de la demo no se copian) y vos quedás como co-dueño para abrir su panel.

**Ficha del cliente:**
- Abrir el panel de su página o de su menú, y verlos publicados.
- **Invitación:** "Crear invitación" → "Enviar por WhatsApp" (mensaje en hebreo, español, inglés o ruso). El dueño abre `/i/<código>`, elige usuario y contraseña, acepta las condiciones y entra solo a su negocio. Vale 30 días y una sola vez.
- **Personas con acceso:** cambiar contraseña (si alguien la olvida) o quitar el acceso.
- **Dominio propio:** comprarlo en Cloudflare, agregarlo como "Custom domain" del proyecto menu-digital (con y sin `www.`) y escribirlo acá. Si el cliente tiene página, la página queda en `dominio.com` y el menú en `dominio.com/menu`; si solo tiene menú, el menú queda en la raíz.
- **NFC:** los tres enlaces listos para copiar y grabar (Instagram, página o menú, reseñas de Google), con "Entregada".
- **Pagos:** un cuadro por mes desde el inicio; tocar = pagado / pendiente. La lista muestra quién debe.
- **Estado:** en preparación → activo; **suspender** muestra "en mantenimiento" en su página y su menú (al reactivar vuelven tal cual); dar de baja.
- **Notas internas** (se guardan solas) e **historial** automático.

**Ingreso con nombre de usuario:** en todos los paneles el campo dice "Correo o usuario". Con usuario, el servidor busca el correo con la clave secreta (nadie puede averiguarlo desde afuera).

## 13. Maestros nuevos: menús "Tienda" y "Delivery", páginas "Vidriera" y "Turnos"

**Cargarlos (una sola vez):** Supabase → SQL Editor → pegar y ejecutar `supabase/masters.sql`.
Solo agrega negocios nuevos (si ya existen no los cambia) y te deja como dueño:
- Menú **SOLE** (`/m/sole`) — estructura **Tienda**: buscador siempre visible, categorías como filtro, orden por precio, "en oferta", "disponibles" y variantes (talles, colores) a la vista. Para locales de venta (ropa, herramientas, vapes, tecnología…).
- Menú **Chispa** (`/m/chispa`) — estructura **Delivery**: el cliente agrega productos con "+", elige opción y cantidad, retiro o envío, nombre, dirección y comentarios, y el pedido llega armado al WhatsApp del negocio en el idioma del cliente. El negocio confirma. Hace falta el número de WhatsApp en "Local".
- Página **SOLE** (`/w/sole`) — plantilla **Vidriera**: estante de fotos, vitrina deslizable con filtros y consulta por WhatsApp, banner al catálogo (`/m/sole`), reseñas en movimiento y consulta con opciones.
- Página **Velvet** (`/w/velvet`) — plantilla **Turnos**: carta de precios, equipo con "Reservar con…" y pedido de turno paso a paso (servicio → con quién → día → horario → nombre). Muestra solo los días y horas en que el negocio abre; es un pedido por WhatsApp, el negocio confirma.

Los demos están escritos solo en hebreo: los demás idiomas los traduce la IA (igual que todo lo que escribe un dueño).

**Cambiar la estructura de cualquier menú:** panel del menú → Diseño → "Estructura del menú" (clásica, tienda o delivery). Los productos, fotos y traducciones no cambian.

**Estilos listos de las páginas:** panel de la página → Diseño → "Estilos listos" (4 por plantilla). Después se puede ajustar cualquier color.

## 14. Business Dashboard (`/dashboard`)

"Una calculadora con memoria" para cualquier negocio, con enlace libre: cada persona crea su cuenta (usuario y contraseña, correo opcional) y ve **solo sus datos**. No se conecta con los menús ni las páginas.

**Activarlo (una sola vez, después de platform.sql y de la clave secreta en Cloudflare):** Supabase → SQL Editor → ejecutar `supabase/dashboard.sql` (solo agrega tablas `dash_*`, cada cuenta ve solo lo suyo).

**Qué hace:**
- Anotar ingresos, gastos y cantidad de clientes, con teclado de calculadora que suma (120+80+45).
- Categorías de fábrica (en el idioma elegido), editables, ocultables y agregables.
- "Repetir cada mes" para lo fijo (alquiler, sueldos); se puede dejar de repetir desde un mes.
- Día / semana / mes / año, con flechas para ir hacia atrás.
- Ganancia, ingresos, gastos, clientes y promedio por cliente, comparados con el período anterior.
- Gráfico de ingresos y gastos (con vista de tabla) y reparto por categoría.
- Descarga en CSV (se abre con Excel).
- Hebreo, español, inglés y ruso.

**Compartirlo:** en tu panel → Plantillas → "Business Dashboard": copiar el enlace o mandarlo por WhatsApp con un mensaje en hebreo. Cuando tengas el dominio de RosenStudio, el mismo enlace funciona en `tudominio.com/dashboard`.

**Novedades (diciembre):** diseño oscuro con menú lateral (Inicio, Ventas, Gastos, Empleados, Estadísticas, Historial, Configuración), tarjetas grandes verde y negra, indicadores con "Sin cambio", gráfico de área con el pico marcado, anillos de margen, dona por categoría con porcentajes y avisos. El shekel (₪) es fijo en todos los idiomas (ya no se elige moneda).

**Empleados:** "Agregar empleado" (nombre, puesto, tarifa, mensual o por hora). "Registrar horas y pago" anota un gasto en **Sueldos** con el empleado: por hora calcula solo horas × tarifa (se puede corregir); mensual propone el sueldo completo. Borrar un empleado no borra sus pagos (quedan en gastos). Necesita `supabase/actualizacion.sql`.

## 15. Páginas con su menú gemelo (7 combinaciones + 3 menús solos)

Cada página trae su **menú gemelo**: mismos colores y letras que la página, pero con su propia estructura y movimiento (no es el mismo menú con otro color):

| Página (plantilla) | Menú gemelo | Lo que lo hace único |
|---|---|---|
| Aurea (Cinematográfica) | `/m/aurea` · "Cine" | Capítulos con números romanos, fotos que se abren como telón, líneas de puntos doradas |
| Pulso (Futurista) | `/m/pulso` · "Neón" | Grilla con luz que sigue el dedo, nombre con glitch, cinta inclinada, bordes de luz que giran |
| Barro (Editorial) | `/m/barro` · "Revista" | Sumario con páginas, letra capital, el color cambia al leer (papel, tinta, arcilla) |
| SOLE (Vidriera) | `/m/sole` · "Tienda" | Buscador y filtros, con las letras de la página |
| Velvet (Turnos) | `/m/velvet` · "Estudio" | Lista de precios con duración, sello que gira; "לקביעת תור" abre el turno de la página con el servicio elegido |
| Chispa (Pizzería, nueva) | `/m/chispa` · "Delivery" | El menú Delivery de siempre (carrito y pedido por WhatsApp) con los colores de Chispa |
| Dulce (Pastelería, nueva) | `/m/dulce` · "Delivery" | El menú Delivery con los colores rosados de Dulce y confites que caen (`decor: 'sprinkles'`) |

Los diseños "Pizzería" y "Pastelería" de menú siguen en el código (`src/menus/pizza`, `src/menus/bakery`) pero hoy no los usa ningún negocio.

Los **3 menús solos** (para quien quiere solo menú) siguen siendo Café Luna, Ember y Botánica.

**Al crear un cliente:** al elegir la página, su menú gemelo queda elegido solo (se puede cambiar por uno de los 3 solos o quitar). El menú copia los colores y la tipografía de la página.

**Colores combinados:** si en el panel de la página (Diseño) o del menú (Diseño) se cambian los colores, aparece "¿Dónde aplicamos estos colores?" con **Solo a la página / Solo al menú / A los dos**. Lo elegido se lleva al otro y se publica (si el otro tenía cambios sin publicar, queda en su borrador). En el panel del menú, "Separar de la página" deja elegir otra estructura y paleta.

**Plantillas nuevas de páginas:** "Pizzería / Comida rápida" y "Pastelería / Panadería", con 4 estilos listos cada una, sus tipografías (hebreo, árabe y ruso incluidos) y el mismo panel y traductor que las demás.

## 16. `supabase/actualizacion.sql` (un solo archivo)

Supabase → SQL Editor → New query → pegar **todo** `supabase/actualizacion.sql` → Run. Se puede ejecutar más de una vez. Hace:
1. Borrar clientes desde el panel (función solo para administradores; borra el negocio, su página, su menú, pagos, historial y fotos).
2. Empleados del Business Dashboard (cada cuenta ve solo los suyos).
3. Memoria de traducciones (`i18n_cache`): cada texto traducido se guarda una vez y los visitantes siguientes lo reciben al instante. Cualquiera puede leerla; solo el servidor (con `SUPABASE_SECRET_KEY` en Cloudflare) puede escribir. Se borra sola si se borra el negocio.
4. Maestros: menús gemelos de Aurea, Pulso, Barro y Velvet; SOLE y Chispa combinados con su página; páginas y menús nuevos de Chispa y Dulce. Las demostraciones se **reemplazan** por las nuevas (si editaste los maestros a mano, esos cambios se pisan). No toca clientes ni Café Luna, Ember o Botánica.

Regenerarlo después de cambiar los datos de los maestros: `node scripts/gen-update-sql.mjs`.

**Borrar un cliente:** panel → cliente → "Borrar cliente…" → escribir su nombre → "Borrar para siempre". No se puede deshacer. Los maestros no se pueden borrar.


## 17. Animaciones de entrada de las páginas

Las 7 páginas tienen su entrada propia (una vez por visita, unos 2,5 s, se saltea tocando o con una tecla, no aparece con "reducir movimiento" ni en la vista previa del panel). Se apagan en el panel → Diseño → Efectos → "Animación de entrada…".

| Página | Entrada |
|---|---|
| Aurea | Cortina con el nombre (la de siempre) |
| Pulso | Pantalla de arranque con contador (la de siempre) |
| Barro | El barro sube en el torno, aparece el nombre y la tapa se da vuelta como una revista |
| SOLE | Se prenden las luces de la vidriera, el nombre se enfoca, brilla el vidrio y se abren las puertas |
| Velvet | Cortinas de terciopelo que se abren y brillo rosado sobre el nombre |
| Chispa | La pizza entra girando, se corta en 4 porciones y el nombre cae rebotando |
| Dulce | Se abre la cajita, saltan confites y aparece el nombre con letra dulce |

Código: `src/sites/shared/Intro.tsx` y `intro.css`.

**Velvet con más movimiento:** luces de color que se mueven despacio en el fondo, grano de terciopelo, brillo rosado que sigue al mouse (solo computadora), cinta en movimiento debajo de la portada (sale de las palabras de la portada; se apaga con "Cinta en movimiento"), títulos con un brillo al aparecer, servicios con barrido de color y foto que crece, galería que se desliza sola y se frena al tocarla, fotos que se descubren como telón.

## 18. Traducciones rápidas y completas

- Al cambiar de idioma, el menú pide primero 30 textos y después el resto en tramos de 40, de a 4 en paralelo; cada tramo se muestra apenas llega.
- Lo traducido se guarda en `i18n_cache` (ver sección 16, punto 3). El primer visitante en un idioma espera la traducción; los siguientes la reciben toda de una vez.
- Las páginas: el traductor conoce las 7 demostraciones y los clientes.
- **Preparar las demostraciones:** panel de RosenStudio → Plantillas → "Traducciones de las demostraciones" → **Preparar traducciones**. Recorre las 7 páginas y los 10 menús en los 6 idiomas para que nadie tenga que esperar. Hace falta haber ejecutado `actualizacion.sql` y cargado `SUPABASE_SECRET_KEY` en Cloudflare.
