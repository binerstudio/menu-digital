// Build y servidor de desarrollo con esbuild.
//   npm run build  → genera dist/ (lo que publica Cloudflare Pages)
//   npm run dev    → compila en modo observación y sirve en http://localhost:5173
import * as esbuild from 'esbuild';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { existsSync } from 'node:fs';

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
  entryPoints: [
    path.join(root, 'src/main.tsx'),
    // Estilos de cada plantilla de página web: archivos aparte que se cargan solo al abrir un sitio.
    path.join(root, 'src/sites/templates/cinematic/cinematic.css'),
    path.join(root, 'src/sites/templates/futurist/futurist.css'),
    path.join(root, 'src/sites/templates/editorial/editorial.css'),
    path.join(root, 'src/sites/templates/showcase/showcase.css'),
    path.join(root, 'src/sites/templates/service/service.css'),
    path.join(root, 'src/sites/templates/pizza/pizza.css'),
    path.join(root, 'src/sites/templates/bakery/bakery.css'),
    path.join(root, 'src/sites/admin/admin.css'),
    // Estructuras de menú "Tienda" y "Delivery" (solo las descargan los menús que las usan).
    path.join(root, 'src/menus/store/store.css'),
    path.join(root, 'src/menus/express/express.css'),
    ...['cinema', 'neon', 'magazine', 'salon', 'pizza', 'bakery'].map((n) => path.join(root, `src/menus/${n}/${n}.css`)).filter((f) => existsSync(f)),
    // Panel de RosenStudio y Business Dashboard.
    path.join(root, 'src/platform/panel/panel.css'),
    path.join(root, 'src/dashboard/dashboard.css'),
  ],
  // El código de las páginas web se descarga aparte: el menú no carga nada de eso.
  splitting: true,
  chunkNames: 'chunks/[name]-[hash]',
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
  const url = (p) => '/' + path.relative(dist, path.resolve(root, p)).split(path.sep).join('/');
  const entries = Object.entries(metafile.outputs);
  const [jsKey, jsOut] = entries.find(([, o]) => o.entryPoint?.endsWith('src/main.tsx'));
  const js = url(jsKey);
  const css = jsOut.cssBundle ? url(jsOut.cssBundle) : null;
  // Hojas de estilo de las plantillas de páginas web, por nombre (cinematic, futurist, editorial).
  const siteCss = {};
  for (const [k, o] of entries) {
    const m = o.entryPoint?.match(/src\/(?:sites\/(?:templates\/)?|platform\/|dashboard\/|(menus)\/)?([a-z]+)\/[a-z]+\.css$/);
    // Los menús llevan el prefijo "menu-": una página y su menú gemelo pueden llamarse igual (pizza, bakery).
    if (m) siteCss[m[1] ? `menu-${m[2]}` : m[2]] = url(k);
  }
  // Trozos compartidos que el menú importa directamente: se precargan para no sumar demora.
  const preload = jsOut.imports
    .filter((i) => i.kind === 'import-statement')
    .map((i) => `<link rel="modulepreload" href="${url(i.path)}">`)
    .join('\n    ');
  let html = await readFile(path.join(root, 'public/index.html'), 'utf8');
  html = html
    .replace('<!--APP_CSS-->', (css ? `<link rel="stylesheet" href="${css}">` : '') + (preload ? `\n    ${preload}` : ''))
    .replace(
      '<!--APP_JS-->',
      `<script id="site-assets" type="application/json">${JSON.stringify(siteCss)}</script>\n    <script type="module" src="${js}"></script>`,
    );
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
