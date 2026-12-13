import type { ReactNode } from 'react';
import type { SiteButton, SiteContent } from '../types';
import { buttonLink } from './helpers';

/** Botón con destino configurable desde el panel (WhatsApp, sección, enlace, teléfono, email o catálogo). */
export function SiteBtn({
  site, b, className, go, toCatalog, children,
}: {
  site: SiteContent;
  b: SiteButton | undefined;
  className?: string;
  go: (id: string) => void;
  toCatalog?: (href: string) => (e: React.MouseEvent) => void;
  children?: ReactNode;
}) {
  const l = buttonLink(site, b);
  if (!l || !b) return null;
  const onClick = l.section
    ? (e: React.MouseEvent) => {
        e.preventDefault();
        go(l.section!);
      }
    : l.catalog && toCatalog
      ? toCatalog(l.href)
      : undefined;
  return (
    <a className={className} href={l.href} onClick={onClick} {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {children ?? <span>{b.label}</span>}
    </a>
  );
}
