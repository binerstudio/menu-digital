// Genera supabase/seed.sql con los negocios de prueba (src/data/seed).
//   node scripts/gen-seed-sql.mjs
import * as esbuild from 'esbuild';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = await esbuild.build({
  entryPoints: [path.join(root, 'src/data/seed/index.ts')],
  bundle: true, write: false, format: 'esm', platform: 'node',
  alias: { '@': path.join(root, 'src') },
});
const mod = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const arr = (a) => `array[${a.map(q).join(',')}]::text[]`;
let sql = '-- Negocios de prueba. Pegar en Supabase → SQL Editor DESPUÉS de schema.sql.\n-- Se puede ejecutar de nuevo: actualiza la versión publicada.\n\n';
for (const { business: b, menu } of mod.SEED_BUSINESSES) {
  sql += `insert into public.menu_businesses (id, slug, domains, source_locale, default_locale, enabled_locales)\nvalues (${q(b.id)}, ${q(b.slug)}, ${arr(b.domains)}, ${q(b.sourceLocale)}, ${q(b.defaultLocale)}, ${arr(b.enabledLocales)})\non conflict (id) do update set slug = excluded.slug, domains = excluded.domains, source_locale = excluded.source_locale, default_locale = excluded.default_locale, enabled_locales = excluded.enabled_locales;\n`;
  sql += `insert into public.menu_versions (business_id, status, content)\nvalues (${q(b.id)}, 'published', $json$${JSON.stringify(menu)}$json$::jsonb)\non conflict (business_id, status) do update set content = excluded.content;\n\n`;
}
await writeFile(path.join(root, 'supabase/seed.sql'), sql);
console.log('supabase/seed.sql listo:', mod.SEED_BUSINESSES.length, 'negocios');
