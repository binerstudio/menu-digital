/**
 * Estado público de un negocio (RosenStudio): si está suspendido o dado de baja,
 * su página y su menú muestran el aviso de mantenimiento. Si la tabla todavía no existe
 * o no hay conexión, se considera activo (nunca se apaga una página por un error).
 */
import { config } from '@/config/env';
import { rest } from '@/services/supabase/client';

export type PublicStatus = 'active' | 'setup' | 'suspended' | 'cancelled';
const cache = new Map<string, Promise<PublicStatus>>();

export function publicStatus(businessId: string): Promise<PublicStatus> {
  if (config.dataProvider !== 'supabase') return Promise.resolve('active');
  if (!cache.has(businessId)) {
    cache.set(
      businessId,
      rest('/rpc/rs_public_status', { method: 'POST', body: { p_business_id: businessId }, auth: false })
        .then((s: unknown) => (s === 'suspended' || s === 'cancelled' ? s : 'active') as PublicStatus)
        .catch(() => 'active' as const),
    );
  }
  return cache.get(businessId)!;
}

export const isOffline = (s: PublicStatus) => s === 'suspended' || s === 'cancelled';
