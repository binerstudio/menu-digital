/** Aviso que ven los visitantes cuando la página o el menú de un negocio está suspendido. */
import { useEffect, useState } from 'react';
import type { Locale } from '@/domain/types';
import { LOCALE_META } from '@/i18n';

const TEXT: Record<Locale, [string, string]> = {
  he: ['האתר בתחזוקה', 'נחזור לפעול בקרוב. תודה על הסבלנות.'],
  es: ['Página en mantenimiento', 'Volvemos pronto. Gracias por la paciencia.'],
  en: ['Under maintenance', 'We will be back soon. Thank you for your patience.'],
  ru: ['Сайт на обслуживании', 'Скоро вернёмся. Спасибо за терпение.'],
  fr: ['Site en maintenance', 'Nous revenons bientôt. Merci de votre patience.'],
  ar: ['الموقع قيد الصيانة', 'سنعود قريبًا. شكرًا لصبركم.'],
};
const ORDER: Locale[] = ['he', 'es', 'en', 'ru', 'fr', 'ar'];

export function Maintenance({ name }: { name?: string }) {
  const [l, setL] = useState<Locale>('he');
  useEffect(() => {
    document.documentElement.lang = l;
    document.documentElement.dir = LOCALE_META[l].dir;
    document.body.style.background = '#0f0e0d';
  }, [l]);
  return (
    <main className="mnt" style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', background: 'radial-gradient(circle at 50% 30%, #2a2622, #0f0e0d 70%)', color: '#f2ede6', fontFamily: "'Manrope', 'Heebo', system-ui, sans-serif", padding: 24, textAlign: 'center' }}>
      <div style={{ maxWidth: 460, display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
        <svg viewBox="0 0 48 48" width="54" height="54" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" style={{ opacity: 0.8 }}>
          <circle cx="24" cy="24" r="20" />
          <path d="M24 13v12l7 5" strokeLinecap="round" />
        </svg>
        {name && <p style={{ letterSpacing: '.2em', textTransform: 'uppercase', fontSize: 12, opacity: 0.6, margin: 0 }} dir="auto">{name}</p>}
        <h1 style={{ fontSize: 28, margin: 0, fontWeight: 700 }}>{TEXT[l][0]}</h1>
        <p style={{ margin: 0, opacity: 0.75, lineHeight: 1.6 }}>{TEXT[l][1]}</p>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', marginTop: 8 }}>
          {ORDER.map((x) => (
            <button key={x} type="button" lang={x} onClick={() => setL(x)} style={{ border: '1px solid rgba(255,255,255,.2)', background: x === l ? '#f2ede6' : 'transparent', color: x === l ? '#0f0e0d' : '#f2ede6', borderRadius: 99, padding: '6px 12px', font: 'inherit', fontSize: 13, cursor: 'pointer' }}>
              {LOCALE_META[x].native}
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
