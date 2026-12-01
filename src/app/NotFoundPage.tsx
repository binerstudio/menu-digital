import { useEffect, useState } from 'react';
import { isDemoMode } from '@/config/env';
import type { Business } from '@/domain/types';
import { services } from '@/services';
import { Link } from './router';

/**
 * Se muestra cuando la URL no corresponde a ningún negocio.
 * No es una página principal: en modo demostración solo lista los menús de prueba.
 */
export function NotFoundPage({ reason, host }: { reason: string; host: string }) {
  const [demo, setDemo] = useState<Business[]>([]);
  useEffect(() => {
    document.documentElement.dir = 'ltr';
    document.documentElement.lang = 'es';
    if (isDemoMode) services.menus.listBusinesses().then(setDemo);
  }, []);

  return (
    <main className="notfound" style={{ ['--brand' as string]: '#1A1714' }}>
      <div className="notfound__card">
        <p className="eyebrow">Menú digital</p>
        <h1>{reason === 'unknown_domain' ? 'Este dominio no tiene un menú asignado' : 'Menú no encontrado'}</h1>
        {reason === 'unknown_domain' && <p className="muted">Dominio: <code>{host}</code></p>}
        {demo.length > 0 && (
          <>
            <p className="muted">Menús de demostración:</p>
            <ul className="notfound__list">
              {demo.map((b) => (
                <li key={b.id}>
                  <Link to={`/m/${b.slug}`}>/m/{b.slug}</Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </main>
  );
}
