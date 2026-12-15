/**
 * DATOS DE PRUEBA. Solo los usa MockMenuRepository (src/services/index.ts).
 * Ningún componente visual importa este archivo.
 *
 * Las traducciones incluidas acá son de muestra, para demostrar el cambio de
 * idioma mientras no haya un proveedor de traducción automática conectado.
 */
import type { Business, MenuContent } from '@/domain/types';
import { cafeLuna } from './cafe-luna';
import { ember } from './ember';
import { botanica } from './botanica';
import { sole } from './sole';
import { chispa } from './chispa';
import { aurea } from './aurea';
import { pulso } from './pulso';
import { barro } from './barro';
import { velvet } from './velvet';
import { dulce } from './dulce';

export interface SeedBusiness {
  business: Business;
  menu: MenuContent;
  demoOwnerEmail: string;
}

/** Contraseña pública de demostración (se muestra en pantalla). No es un secreto. */
export const DEMO_PASSWORD = 'demo1234';

export const SEED_BUSINESSES: SeedBusiness[] = [cafeLuna, ember, botanica, sole, chispa, aurea, pulso, barro, velvet, dulce];
