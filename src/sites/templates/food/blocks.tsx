/**
 * Secciones comunes de las plantillas de comida (Pizzería y Pastelería).
 * La estructura es la misma; el aspecto lo pone cada plantilla con su prefijo de clases
 * ("pz" o "bk") y su hoja de estilos. Portada, carta y cabecera son propias de cada una.
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { SectionOf, SiteContent } from '../../types';
import { Icon, Stars } from '../../shared/Icon';
import { useCountUp, useInView } from '../../shared/motion';
import {
  catalogHref, img, instagramHref, mapEmbed, mapLink, mapQuery, navItems, openLabel, pad2, srcSet, telHref, waHref, weekRows, shekel,
} from '../../shared/helpers';
import { AdminLink, useSiteUi } from '../../SiteUi';
import { numberLocale } from '../../i18n/strings';

export const v = (o: Record<string, string | number>) => o as CSSProperties;
export type Go = (id: string) => void;
export type ToCat = (h: string) => (e: React.MouseEvent) => void;
export type Ctx = { site: SiteContent; go: Go; toCatalog: ToCat; p: string };

export function Head({ s, p, center, extra }: { s: { eyebrow?: string; title?: string; intro?: string }; p: string; center?: boolean; extra?: ReactNode }) {
  if (!s.eyebrow && !s.title && !s.intro) return null;
  return (
    <header className={`${p}-sh${center ? ` ${p}-sh--center` : ''}`}>
      {s.eyebrow && <p className={`${p}-eyebrow`} data-r="">{s.eyebrow}</p>}
      {s.title && <h2 className={`${p}-title`} data-r="">{s.title}</h2>}
      {s.intro && <p className={`${p}-lead`} data-r="">{s.intro}</p>}
      {extra}
    </header>
  );
}

export function About({ s, p }: { s: SectionOf<'about'>; p: string }) {
  const [a, b] = s.images;
  return (
    <section id={s.id} className={`${p}-sec ${p}-about`}>
      <div className={`${p}-wrap ${p}-about__grid`}>
        <div className={`${p}-about__pics`}>
          {a && <figure className={`${p}-about__a`} data-r=""><img src={img(a.src, 800, 1000)} srcSet={srcSet(a.src, [400, 800, 1200], 1.25)} sizes="(min-width: 900px) 34vw, 80vw" alt={a.alt} loading="lazy" /></figure>}
          {b && <figure className={`${p}-about__b`} data-r=""><img src={img(b.src, 600, 600)} alt={b.alt} loading="lazy" /></figure>}
        </div>
        <div className={`${p}-about__text`}>
          <Head s={s} p={p} />
          {s.paragraphs.map((x, k) => <p key={k} className={`${p}-p`} data-r="">{x}</p>)}
          {s.highlights && s.highlights.length > 0 && (
            <ul className={`${p}-checks`} data-r="">{s.highlights.map((h) => <li key={h}><Icon n="check" size={16} />{h}</li>)}</ul>
          )}
          {s.quote && (
            <blockquote className={`${p}-quote`} data-r="">
              <p>“{s.quote}”</p>
              {s.signature && <cite>— {s.signature}</cite>}
            </blockquote>
          )}
        </div>
      </div>
    </section>
  );
}

function Num({ it, run }: { it: SectionOf<'stats'>['items'][number]; run: boolean }) {
  const { locale } = useSiteUi();
  const val = useCountUp(it.value, run, it.decimals ?? 0, 1600, numberLocale(locale));
  return <li><strong>{it.prefix}{val}<span>{it.suffix}</span></strong><p>{it.label}</p></li>;
}
export function Stats({ s, p }: { s: SectionOf<'stats'>; p: string }) {
  const [ref, inView] = useInView<HTMLUListElement>();
  const { t } = useSiteUi();
  return (
    <section id={s.id} className={`${p}-stats`} aria-label={s.title ?? t('stats')}>
      <ul ref={ref} className={`${p}-wrap${inView ? ' in' : ''}`}>
        {s.items.map((it) => <Num key={it.id} it={it} run={inView} />)}
      </ul>
    </section>
  );
}

export function Features({ s, p }: { s: SectionOf<'features'>; p: string }) {
  return (
    <section id={s.id} className={`${p}-sec ${p}-feat`}>
      <div className={`${p}-wrap`}>
        <Head s={s} p={p} center />
        <ul className={`${p}-feat__grid`}>
          {s.items.map((f, k) => (
            <li key={f.id} data-r="" style={v({ '--i': k })}>
              <span className={`${p}-feat__ico`}><Icon n={f.icon ?? 'check'} size={24} /></span>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Lightbox({ items, index, onIndex, onClose, p }: { items: { src: string; alt: string; caption?: string }[]; index: number; onIndex: (k: number) => void; onClose: () => void; p: string }) {
  const n = items.length;
  const { t } = useSiteUi();
  const touch = useRef(0);
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onIndex((index + 1) % n);
      if (e.key === 'ArrowLeft') onIndex((index - 1 + n) % n);
    };
    window.addEventListener('keydown', key);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', key);
    };
  }, [index, n, onClose, onIndex]);
  const it = items[index];
  return (
    <div className={`${p}-lb`} role="dialog" aria-modal="true" aria-label={t('viewer')}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 50) onIndex((index + (d < 0 ? 1 : -1) + n) % n); }}>
      <button type="button" className={`${p}-lb__scrim`} onClick={onClose} aria-label={t('close')} tabIndex={-1} />
      <figure key={index}>
        <img src={img(it.src, 1600)} alt={it.alt} />
        <figcaption>{index + 1} / {n}{it.caption ? ` · ${it.caption}` : ''}</figcaption>
      </figure>
      <button type="button" className={`${p}-round ${p}-lb__close`} onClick={onClose} aria-label={t('close')} autoFocus><Icon n="close" size={20} /></button>
      {n > 1 && <>
        <button type="button" className={`${p}-round ${p}-lb__prev`} onClick={() => onIndex((index - 1 + n) % n)} aria-label={t('prev')}><Icon n="arrow" size={20} className={`${p}-flip`} /></button>
        <button type="button" className={`${p}-round ${p}-lb__next`} onClick={() => onIndex((index + 1) % n)} aria-label={t('next')}><Icon n="arrow" size={20} /></button>
      </>}
    </div>
  );
}

export function Gallery({ s, p }: { s: SectionOf<'gallery'>; p: string }) {
  const [box, setBox] = useState<number | null>(null);
  const { t } = useSiteUi();
  return (
    <section id={s.id} className={`${p}-sec ${p}-gal`}>
      <div className={`${p}-wrap`}>
        <Head s={s} p={p} />
        <ul className={`${p}-gal__grid`}>
          {s.items.map((it, k) => (
            <li key={it.id} className={k % 5 === 0 ? 'is-big' : ''} data-r="" style={v({ '--i': k % 6, '--rot': `${((k * 37) % 7) - 3}deg` })}>
              <button type="button" onClick={() => setBox(k)} aria-label={t('enlarge', { x: it.caption ?? it.alt })}>
                <img src={img(it.src, k % 5 === 0 ? 1000 : 600, k % 5 === 0 ? 1000 : 600)} alt={it.alt} loading="lazy" />
                {it.caption && <span>{it.caption}</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
      {box != null && <Lightbox p={p} items={s.items} index={box} onIndex={setBox} onClose={() => setBox(null)} />}
    </section>
  );
}

export function Process({ s, p }: { s: SectionOf<'process'>; p: string }) {
  return (
    <section id={s.id} className={`${p}-sec ${p}-proc`}>
      <div className={`${p}-wrap`}>
        <Head s={s} p={p} center />
        <ol className={`${p}-steps`}>
          {s.items.map((it, k) => (
            <li key={it.id} data-r="" style={v({ '--i': k })}>
              {it.image ? <span className={`${p}-steps__img`}><img src={img(it.image.src, 400, 400)} alt={it.image.alt} loading="lazy" /></span> : null}
              <span className={`${p}-steps__n`}>{pad2(k + 1)}</span>
              <h3>{it.title}</h3>
              <p>{it.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Team({ s, p }: { s: SectionOf<'team'>; p: string }) {
  return (
    <section id={s.id} className={`${p}-sec ${p}-team`}>
      <div className={`${p}-wrap`}>
        <Head s={s} p={p} center />
        <ul className={`${p}-team__grid`}>
          {s.items.map((m, k) => (
            <li key={m.id} data-r="" style={v({ '--i': k })}>
              <div className={`${p}-team__img`}><img src={img(m.image.src, 500, 600)} alt={m.image.alt} loading="lazy" /></div>
              <h3>{m.name}</h3>
              <p className={`${p}-team__role`}>{m.role}</p>
              <p className={`${p}-team__bio`}>{m.bio}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Testimonials({ s, p }: { s: SectionOf<'testimonials'>; p: string }) {
  return (
    <section id={s.id} className={`${p}-sec ${p}-testi`}>
      <div className={`${p}-wrap`}>
        <Head s={s} p={p} center />
        <ul className={`${p}-testi__grid`}>
          {s.items.map((q, k) => (
            <li key={q.id} data-r="" style={v({ '--i': k % 4, '--rot': `${k % 2 ? 1.5 : -1.5}deg` })}>
              <Stars value={q.rating ?? 5} size={15} className={`${p}-stars`} />
              <blockquote>{q.quote}</blockquote>
              <p className={`${p}-testi__who`}><b>{q.name}</b>{q.detail && <span>{q.detail}</span>}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Reviews({ s, site, p }: { s: SectionOf<'reviews'>; site: SiteContent; p: string }) {
  const { t, locale } = useSiteUi();
  const url = site.contact.reviewsUrl?.trim();
  return (
    <section id={s.id} className={`${p}-wrap ${p}-rev`}>
      <div className={`${p}-rev__card`} data-r="">
        <div className={`${p}-rev__score`}>
          <strong>{site.contact.rating ? site.contact.rating.toFixed(1) : '5.0'}</strong>
          <Stars value={5} size={18} className={`${p}-stars`} />
          {site.contact.reviewCount ? <span>{t('reviewsOnGoogle', { n: site.contact.reviewCount.toLocaleString(numberLocale(locale)) })}</span> : <span>{t('reviewsStamp')}</span>}
        </div>
        <div>
          {s.title && <h2 className={`${p}-title ${p}-title--sm`}>{s.title}</h2>}
          <p className={`${p}-p`}>{s.text}</p>
        </div>
        {url?.startsWith('http') && <a className={`${p}-btn`} href={url} target="_blank" rel="noopener noreferrer"><span>{s.button}</span><Icon n="external" size={16} /></a>}
      </div>
    </section>
  );
}

export function Faq({ s, p }: { s: SectionOf<'faq'>; p: string }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id={s.id} className={`${p}-sec ${p}-faq`}>
      <div className={`${p}-wrap ${p}-faq__grid`}>
        <Head s={s} p={p} />
        <ul>
          {s.items.map((f, k) => (
            <li key={f.id} className={open === k ? 'is-open' : ''} data-r="">
              <button type="button" aria-expanded={open === k} aria-controls={`${s.id}-${k}`} onClick={() => setOpen(open === k ? null : k)}>
                <span>{f.q}</span><Icon n="plus" size={18} />
              </button>
              <div className="acc__panel" id={`${s.id}-${k}`} role="region"><div><p>{f.a}</p></div></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Pricing({ s, site, p }: { s: SectionOf<'pricing'>; site: SiteContent; p: string }) {
  const { t } = useSiteUi();
  return (
    <section id={s.id} className={`${p}-sec ${p}-price`}>
      <div className={`${p}-wrap`}>
        <Head s={s} p={p} center />
        <ul className={`${p}-price__grid`}>
          {s.plans.map((x, k) => {
            const wa = waHref(site, [['', t('interestPlan', { x: x.name })]]);
            return (
              <li key={x.id} className={x.highlight ? 'is-hl' : ''} data-r="" style={v({ '--i': k })}>
                {x.badge && <span className={`${p}-chip`}>{x.badge}</span>}
                <h3>{x.name}</h3>
                <p className={`${p}-price__amt`}><strong>{shekel(x.price)}</strong> <span>{x.period}</span></p>
                {x.description && <p className={`${p}-price__desc`}>{x.description}</p>}
                <ul>{x.features.map((f) => <li key={f}><Icon n="check" size={15} />{f}</li>)}</ul>
                {wa && <a className={`${p}-btn${x.highlight ? '' : ` ${p}-btn--ghost`}`} href={wa} target="_blank" rel="noopener noreferrer"><span>{t('choose', { x: x.name })}</span></a>}
              </li>
            );
          })}
        </ul>
        {s.note && <p className={`${p}-note`}>{s.note}</p>}
      </div>
    </section>
  );
}

export function Location({ s, site, p }: { s: SectionOf<'location'>; site: SiteContent; p: string }) {
  const { t, locale } = useSiteUi();
  const q = mapQuery(site);
  const status = openLabel(site.hours, t, locale);
  return (
    <section id={s.id} className={`${p}-sec ${p}-loc`}>
      <div className={`${p}-wrap`}>
        <Head s={s} p={p} />
        <div className={`${p}-loc__grid`}>
          <div className={`${p}-loc__map`} data-r="">{q && <iframe src={mapEmbed(q, locale)} title={site.contact.address} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />}</div>
          <div className={`${p}-loc__card`} data-r="">
            {status && <p className={`${p}-status ${status.open ? 'is-open' : 'is-closed'}`}><i className={`${p}-dot`} />{status.text}</p>}
            <p className={`${p}-loc__addr`}><Icon n="pin" size={18} />{site.contact.address}</p>
            {s.text && <p className={`${p}-p`}>{s.text}</p>}
            <dl className={`${p}-hours`}>
              {weekRows(site.hours, locale).map((r) => (
                <div key={r.day} className={r.today ? 'is-today' : ''}><dt>{r.name}</dt><dd dir="ltr">{r.h ? `${r.h.open} – ${r.h.close}` : t('closed')}</dd></div>
              ))}
            </dl>
            <div className={`${p}-loc__btns`}>
              {q && <a className={`${p}-btn`} href={mapLink(site)} target="_blank" rel="noopener noreferrer"><Icon n="pin" size={16} /><span>{t('directions')}</span></a>}
              {site.contact.phone && <a className={`${p}-btn ${p}-btn--ghost`} href={telHref(site.contact.phone)}><Icon n="phone" size={16} /><span>{t('call')}</span></a>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Contact({ s, site, p }: { s: SectionOf<'contact'>; site: SiteContent; p: string }) {
  const { t } = useSiteUi();
  const qs = s.questions ?? [];
  const [ans, setAns] = useState<string[]>(() => qs.map(() => ''));
  const wa = waHref(site, qs.map((q, k) => [q.label, ans[k] ?? ''] as [string, string]));
  return (
    <section id={s.id} className={`${p}-sec ${p}-contact`}>
      <div className={`${p}-wrap`}>
        <div className={`${p}-contact__card`} data-r="">
          {s.image && <img className={`${p}-contact__img`} src={img(s.image.src, 900, 900)} alt={s.image.alt} loading="lazy" />}
          <div className={`${p}-contact__body`}>
            <Head s={s} p={p} />
            <p className={`${p}-lead`}>{s.text}</p>
            {qs.map((q, k) => (
              <fieldset key={q.id} className={`${p}-q`}>
                <legend>{q.label.replace(/:$/, '')}</legend>
                <div>
                  {q.options.map((o) => (
                    <button key={o} type="button" aria-pressed={ans[k] === o} className={ans[k] === o ? 'is-on' : ''} onClick={() => setAns((a) => a.map((x, j) => (j === k ? (x === o ? '' : o) : x)))}>
                      {ans[k] === o && <Icon n="check" size={14} />}{o}
                    </button>
                  ))}
                </div>
              </fieldset>
            ))}
            {wa && <a className={`${p}-btn ${p}-btn--lg ${p}-btn--wa`} href={wa} target="_blank" rel="noopener noreferrer"><Icon n="whatsapp" size={20} /><span>{s.button}</span></a>}
            <p className={`${p}-note`}>{t('waNote')}</p>
            <div className={`${p}-contact__alt`}>
              {site.contact.phone && <a href={telHref(site.contact.phone)}><Icon n="phone" size={16} />{site.contact.phone}</a>}
              {site.contact.email && <a href={`mailto:${site.contact.email}`}><Icon n="mail" size={16} />{site.contact.email}</a>}
              {site.contact.instagram && <a href={instagramHref(site.contact.instagram)} target="_blank" rel="noopener noreferrer"><Icon n="instagram" size={16} />@{site.contact.instagram}</a>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Banner grande hacia la carta online (el menú combinado de este negocio). */
export function CatalogBanner({ site, toCatalog, p }: Ctx) {
  const { t } = useSiteUi();
  const href = catalogHref(site.catalog);
  if (!href) return null;
  return (
    <aside className={`${p}-wrap`}>
      <div className={`${p}-banner`} data-r="">
        <div>
          <p className={`${p}-eyebrow`}>{t('catalogKicker')}</p>
          <h2>{t('catalogTitle')}</h2>
          <p>{t('catalogText')}</p>
        </div>
        <a className={`${p}-btn ${p}-btn--lg ${p}-btn--invert`} href={href} onClick={toCatalog(href)}><span>{site.catalog.label}</span><Icon n="arrow" size={18} /></a>
      </div>
    </aside>
  );
}

export function Footer({ site, go, toCatalog, p }: Ctx) {
  const { t, locale } = useSiteUi();
  const items = navItems(site);
  const cat = catalogHref(site.catalog);
  const today = weekRows(site.hours, locale).find((r) => r.today);
  return (
    <footer className={`${p}-foot`}>
      <div className={`${p}-wrap ${p}-foot__grid`}>
        <div>
          <p className={`${p}-foot__brand`}>{site.brand.logo ? <img src={site.brand.logo} alt="" /> : null}{site.brand.name}</p>
          <p>{site.brand.description}</p>
          {site.footer?.text && <p className={`${p}-note`}>{site.footer.text}</p>}
          {site.footer?.showHours !== false && today && <p className={`${p}-note`}>{t('todayHours', { h: today.h ? `${today.h.open} – ${today.h.close}` : t('closed') })}</p>}
        </div>
        {items.length > 0 && (
          <div>
            <p className={`${p}-foot__h`}>{t('sections')}</p>
            <ul>{items.map((i) => <li key={i.id}><button type="button" onClick={() => go(i.id)}>{i.label}</button></li>)}</ul>
          </div>
        )}
        <div>
          <p className={`${p}-foot__h`}>{t('contact')}</p>
          <ul>
            {site.contact.address && <li>{site.contact.address}</li>}
            {site.contact.phone && <li><a href={telHref(site.contact.phone)}>{site.contact.phone}</a></li>}
            {site.contact.email && <li><a href={`mailto:${site.contact.email}`}>{site.contact.email}</a></li>}
            {cat && <li><a href={cat} onClick={toCatalog(cat)}>{site.catalog.label} →</a></li>}
            {site.footer?.links?.map((l) => <li key={l.id}><a href={l.url} target={/^https?:/.test(l.url) ? '_blank' : undefined} rel="noopener noreferrer">{l.label}</a></li>)}
          </ul>
          <div className={`${p}-social`}>
            {site.contact.instagram && <a href={instagramHref(site.contact.instagram)} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Icon n="instagram" size={18} /></a>}
            {site.contact.facebook && <a href={`https://facebook.com/${site.contact.facebook}`} target="_blank" rel="noopener noreferrer" aria-label="Facebook"><Icon n="facebook" size={18} /></a>}
            {site.contact.tiktok && <a href={`https://tiktok.com/@${site.contact.tiktok}`} target="_blank" rel="noopener noreferrer" aria-label="TikTok"><Icon n="tiktok" size={18} /></a>}
            {site.contact.others?.map((o) => <a key={o.id} href={o.url} target="_blank" rel="noopener noreferrer">{o.name}</a>)}
          </div>
        </div>
      </div>
      <div className={`${p}-wrap ${p}-foot__bar`}>
        <span>© {new Date().getFullYear()} {site.brand.name}</span>
        <span>{t('design')} · <a href="https://instagram.com/yair.rosenstein" target="_blank" rel="noopener noreferrer">RosenStudio</a></span>
        <AdminLink />
      </div>
    </footer>
  );
}
