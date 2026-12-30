import costos from '../config/envios.json';
import colonias from '../data/colonias.json';
import otrosNombres from '../data/otros-nombres.json';
import { coloniaCercana, coloniaEn } from './geo.js';

/** Colonias con contorno. costo: número en pesos, o null si no se entrega ahí. */
export const zonas = colonias.map((c) => ({ ...c, costo: costos[c.id] ?? null }));

const porId = new Map(zonas.map((z) => [z.id, z]));

/** Precios en uso, de menor a mayor, con su color y sus colonias. Más oscuro es más caro. */
const COLORES = ['#FFB62B', '#F07F1F', '#C2410C', '#7C2D12', '#431407'];
export const tarifas = [...new Set(zonas.map((z) => z.costo).filter((c) => c !== null))]
  .sort((a, b) => a - b)
  .map((costo, i) => ({
    costo,
    color: COLORES[Math.min(i, COLORES.length - 1)],
    zonas: zonas.filter((z) => z.costo === costo),
  }));

/** Todo lo que se puede buscar. Sin id no hay contorno: se pide tocar la casa en el mapa. */
export const buscables = [
  ...zonas.map(({ id, nombre, cp }) => ({ id, nombre, cp })),
  ...otrosNombres,
].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

/** La casa marcada manda; si no hay, cuenta la colonia elegida. null = falta elegir. */
export function cobertura(punto, colonia) {
  const zona = punto
    ? (coloniaEn(punto, zonas) ?? coloniaCercana(punto, zonas))
    : porId.get(colonia?.id);
  if (!punto && !zona) return null;
  return { zona: zona ?? null, cubre: zona != null && zona.costo !== null };
}
