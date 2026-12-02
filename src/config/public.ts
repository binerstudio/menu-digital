/**
 * Configuración PÚBLICA de servicios externos. Estos valores pueden estar en el
 * código: la "publishable/anon key" de Supabase está pensada para el navegador y
 * la seguridad real la ponen las políticas RLS (supabase/schema.sql).
 *
 * NUNCA poner acá la service_role / secret key.
 *
 * Si supabaseUrl está vacío, la app funciona en modo demostración (datos en memoria).
 */
export const PUBLIC_CONFIG = {
  supabaseUrl: 'https://lganhjrncelnmjnqpnvz.supabase.co',
  supabaseKey: 'sb_publishable_kg75KzauZp3nChQivqTdYA_2YAA_plM',
  /** Nombre del bucket de Storage para fotos y logos. */
  imagesBucket: 'menu-images',
};
