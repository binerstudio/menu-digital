import { useLocale } from '@/i18n';
import { IconInstagram, IconWhatsapp } from '@/ui/icons';

/**
 * Firma de RosenStudio al pie de cada menú.
 * Fijos en todos los idiomas: "WEBSITE DESIGN & DIGITAL MENUS" y "RosenStudio".
 * La pregunta, la descripción y los textos de contacto siguen el idioma del visitante.
 */
const STUDIO = {
  name: 'RosenStudio',
  instagramHandle: 'yair.rosenstein',
  instagramUrl: 'https://instagram.com/yair.rosenstein',
  whatsappUrl: 'https://wa.me/5491130160770',
};

export function StudioSignature() {
  const { t } = useLocale();
  return (
    <aside className="studio" aria-label={STUDIO.name}>
      <p className="studio__kicker" dir="ltr" lang="en">Website design &amp; digital menus</p>
      <p className="studio__question">{t('studioQuestion')}</p>
      <p className="studio__desc">{t('studioDesc')}</p>
      <div className="studio__links">
        <a href={STUDIO.instagramUrl} target="_blank" rel="noopener noreferrer" className="studio__link">
          <IconInstagram size={17} />
          <span dir="ltr">{STUDIO.instagramHandle}</span>
        </a>
        <a href={STUDIO.whatsappUrl} target="_blank" rel="noopener noreferrer" className="studio__link">
          <IconWhatsapp size={17} />
          <span>{t('whatsapp')}</span>
        </a>
      </div>
      <p className="studio__name" dir="ltr" lang="en">{STUDIO.name}</p>
    </aside>
  );
}
