import type { SiteIconName } from '../types';

type Name =
  | SiteIconName
  | 'whatsapp' | 'instagram' | 'facebook' | 'tiktok' | 'phone' | 'mail' | 'pin' | 'arrow' | 'arrowDown'
  | 'plus' | 'close' | 'menu' | 'check' | 'grid' | 'chevron' | 'external' | 'play' | 'pause' | 'globe' | 'chevronDown' | 'lock'
  | 'trash' | 'copy' | 'eye' | 'eyeOff' | 'logout' | 'undo' | 'image' | 'palette' | 'type' | 'link' | 'layout' | 'upload' | 'drag' | 'quote' | 'help' | 'list' | 'footer';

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
  globe: 'M12 21a9 9 0 100-18 9 9 0 000 18zM3.5 9h17M3.5 15h17M12 3c2.5 2.6 3.6 5.6 3.6 9s-1.1 6.4-3.6 9c-2.5-2.6-3.6-5.6-3.6-9S9.5 5.6 12 3z',
  chevronDown: 'M6 9l6 6 6-6',
  lock: 'M6 11h12v9H6zm2.5 0V8a3.5 3.5 0 017 0v3',
  trash: 'M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3',
  copy: 'M8 8h12v12H8zM4 16V4h12',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zm10 3a3 3 0 100-6 3 3 0 000 6z',
  eyeOff: 'M3 3l18 18M10.6 6.1A9.7 9.7 0 0112 6c6.4 0 10 6 10 6a17 17 0 01-3.2 3.9M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7c1.6 0 3-.4 4.3-1',
  logout: 'M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10',
  undo: 'M9 14L4 9l5-5M4 9h11a5 5 0 010 10h-3',
  image: 'M4 5h16v14H4zm0 11l5-5 4 4 3-3 4 4M15 9.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3z',
  palette: 'M12 21a9 9 0 110-18c5 0 9 3.6 9 8 0 2.8-2.2 4-4.5 4H15a2 2 0 00-1.4 3.4A1.5 1.5 0 0112 21zM7.5 11.5h.01M10 7.5h.01M15 7.5h.01',
  type: 'M5 6V4h14v2M12 4v16m-3 0h6',
  link: 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1',
  layout: 'M4 4h16v16H4zM4 9h16M9 9v11',
  upload: 'M12 16V4m-5 5l5-5 5 5M4 16v4h16v-4',
  drag: 'M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01',
  quote: 'M7 17c-2 0-3-1.5-3-3.5C4 10 6 7 9 6l.5 1C8 8 7 9.5 7 11h2v6zm10 0c-2 0-3-1.5-3-3.5 0-3.5 2-6.5 5-7.5l.5 1c-1.5 1-2.5 2.5-2.5 4h2v6z',
  help: 'M12 21a9 9 0 100-18 9 9 0 000 18zm-2.5-12a2.5 2.5 0 114 2c-.9.6-1.5 1.2-1.5 2.5M12 17h.01',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  footer: 'M4 4h16v16H4zM4 15h16',
};

export function Icon({ n, size = 20, className, stroke = 1.6 }: { n: Name; size?: number; className?: string; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`ico ico-${n}${className ? ` ${className}` : ''}`}>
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
