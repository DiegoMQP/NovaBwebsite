import { normalizar } from './formato.js';

/** Punto dentro de un anillo [[lat, lng], ...] (regla par-impar). */
function dentroDeAnillo([lat, lng], anillo) {
  let dentro = false;
  for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i++) {
    const [latA, lngA] = anillo[i];
    const [latB, lngB] = anillo[j];
    if (lngA > lng !== lngB > lng && lat < ((latB - latA) * (lng - lngA)) / (lngB - lngA) + latA)
      dentro = !dentro;
  }
  return dentro;
}

const contiene = (colonia, punto) =>
  colonia.poligonos.some(
    ([borde, ...huecos]) =>
      dentroDeAnillo(punto, borde) && !huecos.some((hueco) => dentroDeAnillo(punto, hueco)),
  );

/** Colonia donde cae el punto. Si dos se enciman, gana la más chica (un coto dentro de otra). */
export const coloniaEn = (punto, colonias) =>
  colonias.filter((c) => contiene(c, punto)).sort((a, b) => a.area - b.area)[0] ?? null;

const KM_POR_GRADO = 111.195;

/** Distancia en km de un punto al borde de una colonia. A esta escala basta un plano local. */
function kmAlBorde([lat, lng], colonia) {
  const escala = Math.cos((lat * Math.PI) / 180);
  const plano = ([a, b]) => [(b - lng) * KM_POR_GRADO * escala, (a - lat) * KM_POR_GRADO];
  let minimo = Infinity;
  for (const anillo of colonia.poligonos.flat()) {
    for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i++) {
      const [x1, y1] = plano(anillo[j]);
      const [x2, y2] = plano(anillo[i]);
      const [dx, dy] = [x2 - x1, y2 - y1];
      const largo = dx * dx + dy * dy;
      const t = largo ? Math.min(1, Math.max(0, -(x1 * dx + y1 * dy) / largo)) : 0;
      minimo = Math.min(minimo, Math.hypot(x1 + t * dx, y1 + t * dy));
    }
  }
  return minimo;
}

/** Para los huecos entre contornos: la colonia más cercana, si está a menos de maximoKm. */
export function coloniaCercana(punto, colonias, maximoKm = 0.25) {
  const [cerca] = colonias
    .map((colonia) => ({ colonia, km: kmAlBorde(punto, colonia) }))
    .sort((a, b) => a.km - b.km);
  return cerca?.km <= maximoKm ? cerca.colonia : null;
}

/** Sugerencias por código postal o por nombre; primero las que empiezan con el texto. */
export function sugerirColonias(texto, colonias) {
  const consulta = normalizar(texto);
  if (consulta.length < 2) return [];
  if (/^\d+$/.test(consulta)) return colonias.filter((c) => c.cp?.startsWith(consulta));
  const posicion = (c) => normalizar(c.nombre).indexOf(consulta);
  return colonias
    .filter((c) => posicion(c) >= 0)
    .sort((a, b) => Number(posicion(a) > 0) - Number(posicion(b) > 0));
}
