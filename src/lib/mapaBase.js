import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { restaurantConfig as config } from '../config/restaurant.config.js';
import { recurso } from './formato.js';

const { imagen, limites, tiles, atribucion } = config.mapa;

/**
 * Mapa de calles con imagen propia. Si hay conexión con OpenStreetMap, sus cuadros van encima.
 * Lo usan la página y el editor de zonas.
 */
export function crearMapa(contenedor, opciones) {
  const m = L.map(contenedor, {
    minZoom: 11,
    maxZoom: 18,
    zoomSnap: 0.25,
    maxBounds: L.latLngBounds(limites).pad(0.6),
    ...opciones,
  }).fitBounds(limites);
  m.attributionControl.setPrefix(false);
  L.imageOverlay(recurso(imagen), limites, { attribution: atribucion }).addTo(m);

  const capa = L.tileLayer(tiles, { maxZoom: 19 });
  let cargados = 0;
  capa
    .on('tileload', () => {
      cargados += 1;
    })
    .on('tileerror', () => {
      if (!cargados) capa.remove();
    })
    .addTo(m);

  // Reencuadra solo si cambia el ancho (girar el celular, redimensionar la ventana).
  let ancho = 0;
  const encuadre = () => {
    m.invalidateSize();
    if (contenedor.clientWidth === ancho) return;
    ancho = contenedor.clientWidth;
    m.fitBounds(limites, { animate: false });
  };
  encuadre();
  const tamano = new ResizeObserver(encuadre);
  tamano.observe(contenedor);
  m.on('unload', () => tamano.disconnect());
  return m;
}
