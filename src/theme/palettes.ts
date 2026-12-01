/**
 * Paletas curadas. Cada una define fondos y tinta para modo claro y oscuro,
 * más dos colores de acento sugeridos (el dueño puede cambiarlos).
 */
export interface Tones {
  bg: string;
  surface: string;
  surface2: string;
  ink: string;
}
export interface Palette {
  id: string;
  name: string;
  accent: string;
  accent2: string;
  light: Tones;
  dark: Tones;
}

export const PALETTES: Palette[] = [
  {
    id: 'lino', name: 'Lino', accent: '#A4532B', accent2: '#4F5D3A',
    light: { bg: '#F3EDE3', surface: '#FBF8F2', surface2: '#E9E1D3', ink: '#231C16' },
    dark: { bg: '#17130F', surface: '#211B16', surface2: '#2C251E', ink: '#F2EADF' },
  },
  {
    id: 'olivo', name: 'Olivo', accent: '#5E6B3A', accent2: '#C28A3E',
    light: { bg: '#EDEEE6', surface: '#F8F8F3', surface2: '#E0E2D6', ink: '#1D2117' },
    dark: { bg: '#121510', surface: '#1B1F17', surface2: '#252A1F', ink: '#EBEDE3' },
  },
  {
    id: 'terracota', name: 'Terracota', accent: '#C2502B', accent2: '#2F5D62',
    light: { bg: '#F5EBE2', surface: '#FCF6F1', surface2: '#ECDCCF', ink: '#2A1A12' },
    dark: { bg: '#1A110D', surface: '#241813', surface2: '#30211A', ink: '#F5E8DE' },
  },
  {
    id: 'mar', name: 'Mar', accent: '#1F6F78', accent2: '#E07A5F',
    light: { bg: '#ECF1F1', surface: '#F8FAFA', surface2: '#DCE6E6', ink: '#13262A' },
    dark: { bg: '#0D1719', surface: '#142124', surface2: '#1C2D30', ink: '#E5EEEE' },
  },
  {
    id: 'rosa', name: 'Rosa', accent: '#B1455A', accent2: '#6E8B74',
    light: { bg: '#F6ECEB', surface: '#FCF7F6', surface2: '#EEDCDA', ink: '#2B1B1E' },
    dark: { bg: '#1A1112', surface: '#24181A', surface2: '#302124', ink: '#F5E8E9' },
  },
  {
    id: 'pizarra', name: 'Pizarra', accent: '#D49A55', accent2: '#7FA39A',
    light: { bg: '#ECEBE8', surface: '#F7F7F5', surface2: '#DEDCD7', ink: '#1C1D1F' },
    dark: { bg: '#111315', surface: '#1A1D20', surface2: '#24282C', ink: '#ECE9E4' },
  },
  {
    id: 'brasa', name: 'Brasa', accent: '#E5562A', accent2: '#F0BE4C',
    light: { bg: '#F4EEE8', surface: '#FCF9F6', surface2: '#E9DFD5', ink: '#1F1410' },
    dark: { bg: '#120D0B', surface: '#1C1512', surface2: '#271D19', ink: '#F4EAE0' },
  },
  {
    id: 'noche', name: 'Medianoche', accent: '#C8A96B', accent2: '#7C8DB5',
    light: { bg: '#ECEDF1', surface: '#F8F8FA', surface2: '#DDDFE6', ink: '#161A24' },
    dark: { bg: '#0D111A', surface: '#151A26', surface2: '#1E2433', ink: '#E8EBF2' },
  },
];

export function getPalette(id: string): Palette {
  return PALETTES.find((p) => p.id === id) ?? PALETTES[0];
}
