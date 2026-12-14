# Plan noche 2 (15/12) — pedido del usuario, en orden

1. Borrar clientes desde /panel (confirmación escribiendo el nombre). SQL rs_delete_client + fotos.
2. ₪ siempre (todos los idiomas; menús, páginas, dashboard sin $/€).
3. Aurea (cinematográfica): nombre de 2 palabras en la portada, una arriba de la otra (y sin perder el espacio).
4. Menú gemelo ÚNICO para cada página: Aurea, Pulso, Barro, SOLE, Velvet. Mismo estilo/colores/letras que su
   página, pero estructura y animaciones propias (no el mismo menú recoloreado). Ficha de producto con el mismo estilo.
5. 2 combinaciones nuevas página+menú: Chispa (pizzería/comida rápida, rehecha desde cero, pedido WhatsApp)
   y panadería/dulces. Total 7 combinaciones + 3 menús solos (Café Luna, Ember, Botánica).
6. Al cambiar colores (panel página o menú): preguntar "aplicar a página / menú / los dos".
7. Dashboard: estilo NOVA (negro + verde menta, menú lateral, tarjetas grandes, "Acción rápida"),
   gráficos profesionales tipo Aura Tech (anillos, dona con % al centro, área con puntos y pico, barras
   horizontales con degradé, columnas, tabla con verde/rojo), fácil de usar. Sección Empleados (mensual/por hora,
   registrar horas y pago → gasto "Sueldos"). ₪ fijo.
8. Un SQL de actualización (el usuario YA ejecutó platform.sql, masters.sql y dashboard.sql; falta la clave en
   Cloudflare, el proyecto está en otra cuenta de Cloudflare, probablemente la de Sholem Winer).

Reglas: no tocar los 3 menús básicos; no romper rutas; demos solo en hebreo (IA traduce); fotos solo verificadas
(src/data/seed/images.ts y las URLs ya usadas en src/sites/data); probar todo en teléfono y compu; commits con
Co-Authored-By. Usuario quiere TODO pulido y "fachero" como SOLE (página+menú).
