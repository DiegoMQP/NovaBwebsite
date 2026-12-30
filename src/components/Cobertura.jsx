import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { restaurantConfig as config } from '../config/restaurant.config.js';
import { usePedido } from '../context/PedidoContext.jsx';
import { tarifas } from '../lib/cobertura.js';
import { costoEnvio, dinero } from '../lib/formato.js';
import { enlaceWhatsApp } from '../lib/whatsapp.js';
import BuscadorColonia from './BuscadorColonia.jsx';

// Leaflet y el mapa se descargan solo cuando la sección se acerca a la pantalla.
const MapaCobertura = lazy(() => import('./MapaCobertura.jsx'));

const { gratisDesde } = config.envio;

export default function Cobertura() {
  const { punto, cobertura, articulos, despachar, setCarritoAbierto } = usePedido();
  const seccion = useRef(null);
  const [cerca, setCerca] = useState(false);

  useEffect(() => {
    const observador = new IntersectionObserver(([e]) => e.isIntersecting && setCerca(true), {
      rootMargin: '600px',
    });
    observador.observe(seccion.current);
    return () => observador.disconnect();
  }, []);

  return (
    <section
      id="cobertura"
      data-categoria="cobertura"
      className="cobertura"
      ref={seccion}
      tabIndex={-1}
      aria-labelledby="titulo-cobertura"
    >
      <div className="contenedor cobertura__rejilla">
        <div className="cobertura__datos">
          <h2 id="titulo-cobertura">¿Llegamos a tu casa?</h2>
          <p>Solo entregamos a domicilio en las colonias pintadas. Por ahora no hay para recoger.</p>

          <BuscadorColonia />

          <div className="tarifas">
            {tarifas.map((t) => (
              <details key={t.costo} className="tarifa">
                <summary>
                  <i style={{ background: t.color }} />
                  <strong>{costoEnvio(t.costo)}</strong>
                  <span>
                    {t.zonas.length} {t.zonas.length === 1 ? 'colonia' : 'colonias'}
                  </span>
                </summary>
                <p>{t.zonas.map((z) => z.nombre).join(', ')}.</p>
              </details>
            ))}
          </div>
          <p className="cobertura__gratis">
            Envío gratis en pedidos desde <strong>{dinero(gratisDesde)}</strong>
          </p>
        </div>

        <div className="cobertura__mapa">
          <Suspense fallback={<div className="mapa mapa--cargando">Cargando mapa…</div>}>
            {cerca ? (
              <MapaCobertura
                punto={punto}
                zona={cobertura?.zona ?? null}
                onMarcar={(nuevo) => despachar({ tipo: 'punto', punto: nuevo })}
              />
            ) : (
              <div className="mapa mapa--cargando" />
            )}
          </Suspense>

          <div className="cobertura__respuesta" aria-live="polite">
            {cobertura ? (
              <Resultado cobertura={cobertura} />
            ) : (
              <p>Toca tu casa en el mapa. En celular, usa dos dedos para moverlo y acercarlo.</p>
            )}
            {cobertura?.cubre && articulos > 0 && (
              <button
                type="button"
                className="boton boton--amarillo"
                onClick={() => setCarritoAbierto(true)}
              >
                Volver a mi pedido
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Resultado({ cobertura: { zona, cubre } }) {
  if (!cubre) {
    const lugar = zona ? `a ${zona.nombre}` : 'a ese punto';
    return (
      <p className="resultado resultado--no">
        <strong>Por ahora no llegamos {lugar}</strong>
        <a
          href={enlaceWhatsApp(
            config.whatsapp,
            `Hola, ¿pueden entregar en ${zona?.nombre ?? 'mi colonia'}?`,
          )}
          target="_blank"
          rel="noopener noreferrer"
        >
          Pregúntanos por WhatsApp
        </a>
      </p>
    );
  }
  return (
    <p className="resultado">
      <strong>
        Sí llegamos a {zona.nombre}: envío {zona.costo ? `de ${dinero(zona.costo)}` : 'gratis'}
      </strong>
      {zona.costo > 0 && `Desde ${dinero(gratisDesde)} en productos, no pagas envío.`}
    </p>
  );
}
