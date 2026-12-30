import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { tarifas, zonas } from '../lib/cobertura.js';
import { costoEnvio } from '../lib/formato.js';
import { crearMapa } from '../lib/mapaBase.js';

const colorDe = new Map(tarifas.map((t) => [t.costo, t.color]));

const normal = (z) =>
  z.costo === null
    ? { color: '#555', weight: 1, opacity: 0.6, fillColor: '#777', fillOpacity: 0.22 }
    : { color: '#000', weight: 1.5, opacity: 0.8, fillColor: colorDe.get(z.costo), fillOpacity: 0.5 };

const elegida = { color: '#000', weight: 5, opacity: 1, fillOpacity: 0.3 };

const iconoCliente = L.divIcon({
  className: 'marca-cliente',
  html: '<svg viewBox="0 0 32 42"><path d="M16 2C8 2 2 8 2 16c0 10 14 24 14 24s14-14 14-24C30 8 24 2 16 2Z"/><circle cx="16" cy="16" r="5"/></svg>',
  iconSize: [32, 42],
  iconAnchor: [16, 40],
});

/** Colonias pintadas por costo de envío. A propósito no marca dónde está el negocio. */
export default function MapaCobertura({ punto, zona, onMarcar }) {
  const contenedor = useRef(null);
  const mapa = useRef(null);
  const capas = useRef(new Map());
  const alMarcar = useRef(onMarcar);

  useEffect(() => {
    alMarcar.current = onMarcar;
  });

  useEffect(() => {
    // En celular un dedo mueve la página y dos dedos mueven el mapa.
    const m = crearMapa(contenedor.current, { scrollWheelZoom: false, dragging: !L.Browser.mobile });
    // Las grandes primero, para que los cotos queden encima.
    for (const z of [...zonas].sort((a, b) => b.area - a.area)) {
      const capa = L.polygon(z.poligonos, normal(z)).addTo(m);
      if (!L.Browser.mobile)
        capa.bindTooltip(
          `${z.nombre}: ${z.costo === null ? 'por ahora no llegamos' : costoEnvio(z.costo)}`,
          { sticky: true, className: 'mapa__nombre' },
        );
      capas.current.set(z.id, capa);
    }
    m.on('click', (e) => alMarcar.current([e.latlng.lat, e.latlng.lng]));
    mapa.current = m;
    const guardadas = capas.current;
    return () => {
      m.remove();
      guardadas.clear();
    };
  }, []);

  useEffect(() => {
    if (!zona) return undefined;
    const capa = capas.current.get(zona.id);
    capa.setStyle(elegida).bringToFront();
    return () => capa.setStyle(normal(zona));
  }, [zona]);

  // Con la casa marcada, el cliente ya está viendo ese lugar: solo se acerca al elegir de la lista.
  useEffect(() => {
    if (!zona || punto) return;
    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const limites = capas.current.get(zona.id).getBounds().pad(0.3);
    mapa.current[quieto ? 'fitBounds' : 'flyToBounds'](limites, { maxZoom: 16, duration: 0.8 });
  }, [zona, punto]);

  useEffect(() => {
    if (!punto) return undefined;
    const pin = L.marker(punto, { icon: iconoCliente, alt: 'Tu casa', interactive: false });
    pin.addTo(mapa.current);
    return () => pin.remove();
  }, [punto]);

  return (
    <div
      ref={contenedor}
      className="mapa"
      role="region"
      aria-label="Mapa de colonias con entrega. Toca tu casa para saber el costo de envío."
    />
  );
}
