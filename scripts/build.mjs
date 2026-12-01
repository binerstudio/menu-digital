// Build y servidor de desarrollo con esbuild.
//   npm run build  → genera dist/ (lo que publica Cloudflare Pages)
//   npm run dev    → compila en modo observación y sirve en http://localhost:5173
import * as esbuild from 'esbuild';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dist = path.join(root, 'dist');
const serve = process.argv.includes('--serve');

// Configuración pública inyectada en el bundle (ver src/config/env.ts).
// Solo valores públicos: nunca poner claves secretas acá.
const appConfig = {
  // Vacío = automático: Supabase si src/config/public.ts tiene URL; si no, modo demostración.
  dataProvider: process.env.MENU_DATA_PROVIDER ?? '',
  storageProvider: process.env.MENU_STORAGE_PROVIDER ?? '',
  authProvider: process.env.MENU_AUTH_PROVIDER ?? '',
  translationProvider: process.env.MENU_TRANSLATION_PROVIDER ?? '',
  platformRootDomain: process.env.MENU_ROOT_DOMAIN ?? '',
  platformHosts: (process.env.MENU_PLATFORM_HOSTS ?? '').split(',').map((h) => h.trim()).filter(Boolean),
};

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
await cp(path.join(root, 'public'), dist, { recursive: true });

const options = {
  entryPoints: [path.join(root, 'src/main.tsx')],
  bundle: true,
  outdir: path.join(dist, 'assets'),
  entryNames: serve ? '[name]' : '[name]-[hash]',
  assetNames: '[name]-[hash]',
  format: 'esm',
  target: ['es2020', 'chrome90', 'safari15', 'firefox90'],
  jsx: 'automatic',
  minify: !serve,
  sourcemap: serve ? 'inline' : false,
  metafile: true,
  alias: { '@': path.join(root, 'src') },
  define: {
    __APP_CONFIG__: JSON.stringify(appConfig),
    'process.env.NODE_ENV': JSON.stringify(serve ? 'development' : 'production'),
  },
  logLevel: 'info',
};

async function writeHtml(metafile) {
  const outputs = Object.keys(metafile.outputs).map((p) => '/' + path.relative(dist, path.resolve(root, p)).split(path.sep).join('/'));
  const js = outputs.find((o) => o.endsWith('.js'));
  const css = outputs.find((o) => o.endsWith('.css'));
  let html = await readFile(path.join(root, 'public/index.html'), 'utf8');
  html = html
    .replace('<!--APP_CSS-->', css ? `<link rel="stylesheet" href="${css}">` : '')
    .replace('<!--APP_JS-->', `<script type="module" src="${js}"></script>`);
  await writeFile(path.join(dist, 'index.html'), html);
}

if (serve) {
  const ctx = await esbuild.context({
    ...options,
    plugins: [{ name: 'html', setup(b) { b.onEnd((r) => r.metafile && writeHtml(r.metafile)); } }],
  });
  await ctx.watch();
  const { port } = await ctx.serve({ servedir: dist, port: 5173, fallback: path.join(dist, 'index.html') });
  console.log(`\n  Menú digital en http://localhost:${port}\n`);
} else {
  const result = await esbuild.build(options);
  await writeHtml(result.metafile);
  console.log('Build listo en dist/');
}
