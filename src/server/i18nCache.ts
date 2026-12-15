/**
 * Memoria de traducciones para visitantes (tabla public.i18n_cache).
 * Leer: con la clave pública (es contenido publicado). Guardar: solo con la clave secreta;
 * si todavía no está cargada en Cloudflare, simplemente no se guarda (queda la caché del borde).
 */
import { PUBLIC_CONFIG } from '../config/public';
import { adminRest, secretKey, type RsEnv } from './rs';

export interface CachedRow { field_id: string; src: string; text: string; from_locale: string }

export async function loadCache(b: string, kind: 'menu' | 'site', l: string): Promise<CachedRow[]> {
  try {
    const headers = { apikey: PUBLIC_CONFIG.supabaseKey, authorization: `Bearer ${PUBLIC_CONFIG.supabaseKey}` };
    const res = await fetch(`${PUBLIC_CONFIG.supabaseUrl}/rest/v1/i18n_cache?business_id=eq.${encodeURIComponent(b)}&kind=eq.${kind}&locale=eq.${l}&select=field_id,src,text,from_locale&limit=5000`, { headers });
    if (!res.ok) return [];
    return (await res.json()) as CachedRow[];
  } catch {
    return [];
  }
}

export async function saveCache(env: RsEnv, b: string, kind: 'menu' | 'site', l: string, rows: { id: string; src: string; text: string; from: string }[]) {
  if (!rows.length) return;
  try {
    secretKey(env);
  } catch {
    return; // sin clave secreta: no se guarda
  }
  try {
    await adminRest(env, '/i18n_cache?on_conflict=business_id,kind,locale,field_id', {
      method: 'POST',
      prefer: 'resolution=merge-duplicates,return=minimal',
      body: rows.map((r) => ({ business_id: b, kind, locale: l, field_id: r.id, src: r.src.slice(0, 5000), text: r.text.slice(0, 8000), from_locale: r.from, updated_at: new Date().toISOString() })),
    });
  } catch {
    /* tabla todavía no creada o error: no frena al visitante */
  }
}
