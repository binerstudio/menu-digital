# Menú Digital — Biner Studio

Plantilla maestra de menús digitales para muchos negocios (10–50+) con un único código.
Cada negocio tiene su propio nombre, logo, colores, fondo claro/oscuro, productos y categorías,
y se identifica por su dominio, por un subdominio o por la ruta `/m/<slug>`.

**Alcance:** solo el menú público y el editor privado del dueño. No incluye página principal,
panel empresarial, ventas, carrito, pedidos ni integración con NFC.

## Estado actual

| Parte | Estado |
|---|---|
| Menú público (cuadrícula, producto en pantalla propia, galería, categorías, 4 idiomas, RTL) | ✅ Funcionando |
| Editor (productos, fotos, categorías, drag & drop, agotados, diseño, borrador/publicación) | ✅ Funcionando |
| Base de datos | ⏳ **No conectada.** Datos de prueba en memoria: los cambios se pierden al recargar |
| Almacenamiento de imágenes | ⏳ **No conectado.** Las fotos subidas viven solo en la pestaña |
| Autenticación | ⏳ **No conectada.** Modo demostración, sin seguridad real (lo avisa en pantalla) |
| Traducción automática | ⏳ **No conectada.** Los negocios de prueba traen traducciones de muestra |

## Probarlo

```bash
npm install
npm run dev        # http://localhost:5173/m/cafe-luna
npm run build      # genera dist/ para Cloudflare Pages
```

Negocios de prueba:

- `/m/cafe-luna`: cafetería, fondo claro, escrita en hebreo, con categorías
- `/m/ember`: hamburguesería, fondo oscuro, escrita en inglés, sin categorías

Editor: botón **"ניהול / Administrar"** al pie del menú. Datos de prueba: `luna@demo.menu` o
`ember@demo.menu`, contraseña `demo1234` (se muestran en la pantalla de acceso).

## Documentación

Toda la guía está en **[docs/GUIA.md](docs/GUIA.md)**:

1. Arquitectura y estructura de carpetas
2. Cómo crear un negocio nuevo
3. Cómo configurar su menú
4. Cómo conectar un dominio personalizado
5. Qué falta para tener persistencia real y qué servicios hay que elegir
6. Cómo conectar base de datos, almacenamiento, autenticación y traducciones sin rehacer la app
7. Publicación en Cloudflare Pages
