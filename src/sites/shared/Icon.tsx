import type { SiteIconName } from '../types';

type Name =
  | SiteIconName
  | 'whatsapp' | 'instagram' | 'facebook' | 'tiktok' | 'phone' | 'mail' | 'pin' | 'arrow' | 'arrowDown'
  | 'plus' | 'close' | 'menu' | 'check' | 'grid' | 'chevron' | 'external' | 'play' | 'pause';

const P: Record<Name, string> = {
  leaf: 'M5 19c8 0 14-6 14-14-8 0-14 6-14 14zm0 0l7-7',
  sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z',
  shield: 'M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6zm-3 9l2 2 4-4',
  clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zm0-13v4l3 2',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z',
  star: 'M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z',
  hand: 'M8 13V6.5a1.5 1.5 0 013 0V12m0-6.5v-1a1.5 1.5 0 013 0V12m0-5.5a1.5 1.5 0 013 0V14c0 3.9-2.7 7-6.5 7S5 18.3 4 15l-1-3a1.5 1.5 0 012.8-1L8 14',
  drop: 'M12 3s6 6.4 6 11a6 6 0 01-12 0c0-4.6 6-11 6-11z',
  flame: 'M12 21c-3.9 0-6.5-2.7-6.5-6.2 0-3.8 3-6 4-9.8 2.2 1.4 3.5 3.6 3.6 5.7.8-.6 1.4-1.6 1.6-2.7 2 1.7 3.8 4.2 3.8 6.8 0 3.5-2.6 6.2-6.5 6.2z',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  target: 'M12 21a9 9 0 100-18 9 9 0 000 18zm0-4a5 5 0 100-10 5 5 0 000 10zm0-4a1 1 0 100-2 1 1 0 000 2z',
  users: 'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zm-6 9c0-3.3 2.7-6 6-6s6 2.7 6 6m1.5-9a3 3 0 100-6m1.5 15c0-2.8-1.4-5.1-3.5-5.8',
  chart: 'M4 20V10m6 10V4m6 16v-7m4 7H3',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4m8-4v4',
  gift: 'M4 11h16v9H4zM3 7h18v4H3zm9 0v13M12 7S10.5 3 8 3.5 7 7 12 7zm0 0s1.5-4 4-3.5S17 7 12 7z',
  cup: 'M5 8h12v5a6 6 0 01-12 0zm12 1h1.5a2.5 2.5 0 010 5H17M8 3v2m3-2v2m3-2v2',
  home: 'M4 11l8-7 8 7v9H4zm6 9v-6h4v6',
  sun: 'M12 16a4 4 0 100-8 4 4 0 000 8zm0-14v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4l1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  whatsapp: 'M4 20l1.3-3.9A8 8 0 1112 20a8 8 0 01-3.9-1zm5.3-11.3c-.3 0-.8.1-1 .7-.3.6-.4 1.4.3 2.6 1 1.6 2.4 3 4.4 3.8.9.3 1.6.2 2-.3.3-.4.4-.9.3-1.1l-1.7-.8c-.3-.1-.5 0-.7.3l-.4.5c-.9-.4-1.9-1.3-2.4-2.3l.4-.4c.2-.2.3-.4.2-.7l-.7-1.7c-.1-.4-.3-.6-.6-.6z',
  instagram: 'M7 3h10a4 4 0 014 4v10a4 4 0 01-4 4H7a4 4 0 01-4-4V7a4 4 0 014-4zm5 13.5a4.5 4.5 0 100-9 4.5 4.5 0 000 9zM17.5 6.5v.01',
  facebook: 'M14 8h3V4h-3a4 4 0 00-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z',
  tiktok: 'M14 3c.4 2.6 2 4.2 5 4.5v3.3c-1.8 0-3.5-.6-5-1.6V15a6 6 0 11-6-6v3.4A2.7 2.7 0 1011 15V3z',
  phone: 'M5 4h3.5l1.5 4.5-2 1.5a11 11 0 006 6l1.5-2 4.5 1.5V19a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z',
  mail: 'M3 6h18v12H3zm0 0l9 7 9-7',
  pin: 'M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21zm0-9a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
  arrow: 'M5 12h14m-5-6l6 6-6 6',
  arrowDown: 'M12 5v14m-6-5l6 6 6-6',
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6L6 18',
  menu: 'M4 8h16M4 16h16',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  grid: 'M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z',
  chevron: 'M9 6l6 6-6 6',
  external: 'M14 4h6v6m0-6L11 13M18 14v6H4V6h6',
  play: 'M7 4l13 8-13 8z',
  pause: 'M7 4h4v16H7zm6 0h4v16h-4z',
};

export function Icon({ n, size = 20, className, stroke = 1.6 }: { n: Name; size?: number; className?: string; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={P[n]} />
    </svg>
  );
}

export function Stars({ value = 5, size = 18, className }: { value?: number; size?: number; className?: string }) {
  return (
    <span className={className} role="img" aria-label={`${value} de 5 estrellas`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ ['--i' as string]: i }}>
          <path d={P.star} fill={i < Math.round(value) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      ))}
    </span>
  );
}
