import { useState, type CSSProperties } from 'react';
import { IconImage } from './icons';

/**
 * Imagen con carga diferida, aparición suave y un relleno elegante
 * (degradé con los colores del negocio) si no hay foto o falla la carga.
 */
export function SmartImage({
  src, alt, className = '', style, eager, sizes,
}: { src?: string; alt: string; className?: string; style?: CSSProperties; eager?: boolean; sizes?: string }) {
  const [state, setState] = useState<'loading' | 'loaded' | 'error'>(src ? 'loading' : 'error');
  const [prevSrc, setPrevSrc] = useState(src);
  if (prevSrc !== src) {
    setPrevSrc(src);
    setState(src ? 'loading' : 'error');
  }
  return (
    <div className={`smart-img is-${state} ${className}`} style={style}>
      {src && state !== 'error' && (
        <img
          src={src}
          alt={alt}
          sizes={sizes}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          onLoad={() => setState('loaded')}
          onError={() => setState('error')}
        />
      )}
      {state === 'error' && (
        <div className="smart-img__fallback" role="img" aria-label={alt}>
          <IconImage size={28} />
        </div>
      )}
    </div>
  );
}
