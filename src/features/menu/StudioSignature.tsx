import { IconInstagram, IconWhatsapp } from '@/ui/icons';

/**
 * Firma de RosenStudio al pie de cada menú. Texto fijo (en español, tal como fue pedido),
 * siempre de izquierda a derecha. Toma colores y tipografía del negocio para integrarse.
 */
const STUDIO = {
  instagramHandle: 'yair.rosenstein',
  instagramUrl: 'https://instagram.com/yair.rosenstein',
  whatsappUrl: 'https://wa.me/5491130160770',
};

export function StudioSignature() {
  return (
    <aside className="studio" dir="ltr" lang="es" aria-label="RosenStudio">
      <p className="studio__kicker">Website design &amp; digital menus</p>
      <p className="studio__question">¿Te gustaría tener una página como esta?</p>
      <p className="studio__desc">Diseño de páginas web, menús digitales y asesoría privada.</p>
      <div className="studio__links">
        <a href={STUDIO.instagramUrl} target="_blank" rel="noopener noreferrer" className="studio__link">
          <IconInstagram size={17} />
          <span>{STUDIO.instagramHandle}</span>
        </a>
        <a href={STUDIO.whatsappUrl} target="_blank" rel="noopener noreferrer" className="studio__link">
          <IconWhatsapp size={17} />
          <span>WhatsApp</span>
        </a>
      </div>
    </aside>
  );
}
