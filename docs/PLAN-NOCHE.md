# Plan de trabajo (noche 14/12) — notas internas

Permiso del usuario: "te doy permiso de todo… avanzá lo máximo". No puedo ejecutar SQL en su Supabase
(el conector está en otra cuenta): todo lo de base va en archivos .sql para que él los pegue, y el código
funciona igual si las tablas todavía no existen (respaldo).

## Orden
1. Fase 1 — Panel RosenStudio (`/panel`), invitaciones (`/i/<token>`), ingreso con usuario,
   dominios propios para páginas (+ `/menu`), suspensión con aviso de mantenimiento.
   - SQL: `supabase/platform.sql` (tablas rs_*, funciones rs_*). Sin tocar tablas de menús.
   - Funciones Cloudflare: `functions/api/rs/*` con `SUPABASE_SECRET_KEY` (la carga él).
   - Modo demo: PlatformService local (localStorage) para probar.
2. Estilos listos en las 3 plantillas web (pestaña Diseño → "Estilo").
3. 2 menús nuevos (estructura distinta): `branding.layout` = 'store' (tienda/catálogo) y 'express'
   (comida rápida/delivery). Demos nuevas con respaldo en código + SQL.
4. 2 páginas web nuevas: comercio local (vidriera) y servicios (turnos). Mismo panel y traductor.
5. Business Dashboard (`/dashboard`): calculadora con memoria, gráficos animados, cuenta propia.
6. Sección "Destacados" en las páginas (lee productos del menú).

## Reglas
- No romper menús existentes (pruebas /tmp/qa/test.mjs, editor.mjs antes de cada push).
- Commit + push a main solo con todo probado. Mensajes con Co-Authored-By y Claude-Session.
- Al final: resumen para el usuario con lo que quedó y los pasos que tiene que hacer él.
