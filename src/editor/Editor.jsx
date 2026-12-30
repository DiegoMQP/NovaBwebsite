import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import iniciales from '../config/envios.json';
import colonias from '../data/colonias.json';
import { costoEnvio, normalizar } from '../lib/formato.js';
import { crearMapa } from '../lib/mapaBase.js';

const CLAVE = 'editor-envios:nova-burgers';
const COLORES = ['#FFB62B', '#F07F1F', '#C2410C', '#7C2D12', '#431407'];
const GRIS = '#777777';
const nombreDe = (costo) => (costo === null ? 'No entregar' : costoEnvio(costo));

function leerGuardado() {
  try {
    const { costos, precios } = JSON.parse(localStorage.getItem(CLAVE));
    return { costos: { ...iniciales, ...costos }, precios };
  } catch {
    return { costos: iniciales, precios: [0, 30, 40] };
  }
}

/** Texto que se pega en el chat: una línea por precio. */
const resumir = (costos, precios) =>
  ['Colonias de entrega de Nova Burgers']
    .concat(
      [...precios, null].map((p) => {
        const nombres = colonias.filter((c) => costos[c.id] === p).map((c) => c.nombre);
        return `${nombreDe(p)} (${nombres.length}): ${nombres.join('; ') || 'ninguna'}`;
      }),
    )
    .join('\n\n');

export default function Editor() {
  const guardado = useRef(null);
  guardado.current ??= leerGuardado();
  const [costos, setCostos] = useState(guardado.current.costos);
  const [precios, setPrecios] = useState(guardado.current.precios);
  const [pincel, setPincel] = useState(0);
  const [nuevo, setNuevo] = useState('');
  const [filtro, setFiltro] = useState('');
  const [aviso, setAviso] = useState('');
  const contenedor = useRef(null);
  const texto = useRef(null);
  const capas = useRef(new Map());
  const pintar = useRef(null);

  const color = useMemo(
    () => (costo) => (costo === null ? GRIS : COLORES[Math.min(precios.indexOf(costo), 4)]),
    [precios],
  );

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify({ costos, precios }));
    } catch {
      // Sin almacenamiento: la selección vive hasta cerrar la página.
    }
  }, [costos, precios]);

  const cambiar = (id, costo) => {
    setCostos((actual) => ({ ...actual, [id]: costo }));
    setAviso('');
  };
  useEffect(() => {
    pintar.current = (id) => cambiar(id, pincel);
  });

  useEffect(() => {
    const m = crearMapa(contenedor.current, {});
    const guardadas = capas.current;
    for (const c of [...colonias].sort((a, b) => b.area - a.area)) {
      const capa = L.polygon(c.poligonos, { color: '#000', weight: 1.5 }).addTo(m);
      capa.on('click', () => pintar.current(c.id));
      capa.bindTooltip('', { sticky: true });
      guardadas.set(c.id, capa);
    }
    return () => {
      m.remove();
      guardadas.clear();
    };
  }, []);

  useEffect(() => {
    for (const c of colonias) {
      const costo = costos[c.id];
      const capa = capas.current.get(c.id);
      capa.setStyle({ fillColor: color(costo), fillOpacity: costo === null ? 0.25 : 0.6 });
      capa.setTooltipContent(`${c.nombre}: ${nombreDe(costo)}`);
    }
  }, [costos, color]);

  const agregarPrecio = (e) => {
    e.preventDefault();
    const costo = Number(nuevo);
    if (nuevo.trim() === '' || !Number.isFinite(costo) || costo < 0) return;
    setPrecios((actual) => [...new Set([...actual, costo])].sort((a, b) => a - b));
    setPincel(costo);
    setNuevo('');
  };

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto.current.value);
      setAviso('Copiado. Pégalo en el chat con Claude.');
    } catch {
      texto.current.focus();
      texto.current.select();
      setAviso('Ya está seleccionado: cópialo y pégalo en el chat con Claude.');
    }
  };

  const descargar = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(costos, null, 2)], { type: 'application/json' }));
    Object.assign(document.createElement('a'), { href: url, download: 'envios.json' }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const visibles = colonias.filter((c) => normalizar(`${c.nombre} ${c.cp}`).includes(normalizar(filtro)));

  return (
    <main className="contenedor editor">
      <header>
        <h1>Elige tus colonias de entrega</h1>
        <p>Escoge un precio y toca en el mapa las colonias que lo llevan. En gris, las que no entregas.</p>
      </header>

      <div className="editor__pinceles">
        <div className="editor__precios" role="group" aria-label="Precio para pintar">
          {[...precios, null].map((p) => (
            <button
              key={String(p)}
              type="button"
              className="pincel"
              aria-pressed={pincel === p}
              onClick={() => setPincel(p)}
            >
              <i style={{ background: color(p) }} />
              {nombreDe(p)}
              <small>{Object.values(costos).filter((c) => c === p).length}</small>
            </button>
          ))}
        </div>
        <form onSubmit={agregarPrecio}>
          <input
            type="number"
            inputMode="numeric"
            min="0"
            aria-label="Otro precio de envío"
            placeholder="Otro precio"
            value={nuevo}
            onChange={(e) => setNuevo(e.target.value)}
          />
          <button type="submit" className="boton boton--contorno">
            Agregar
          </button>
        </form>
      </div>

      <div className="editor__rejilla">
        <div ref={contenedor} className="editor__mapa" role="region" aria-label="Mapa de colonias" />
        <section className="editor__lista" aria-labelledby="titulo-lista">
          <h2 id="titulo-lista">Colonias</h2>
          <input
            type="search"
            aria-label="Buscar colonia o código postal"
            placeholder="Buscar colonia o código postal"
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
          />
          <ul>
            {visibles.map((c) => (
              <li key={c.id}>
                <i style={{ background: color(costos[c.id]) }} />
                <label htmlFor={`costo-${c.id}`}>{c.nombre}</label>
                <select
                  id={`costo-${c.id}`}
                  value={String(costos[c.id])}
                  onChange={(e) => cambiar(c.id, e.target.value === 'null' ? null : Number(e.target.value))}
                >
                  {[...precios, null].map((p) => (
                    <option key={String(p)} value={String(p)}>
                      {nombreDe(p)}
                    </option>
                  ))}
                </select>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="editor__resultado" aria-labelledby="titulo-resultado">
        <h2 id="titulo-resultado">Tu selección</h2>
        <p>Cuando termines, cópiala y pégala en el chat. Con eso se actualiza la página.</p>
        <textarea ref={texto} readOnly rows="8" aria-label="Selección en texto" value={resumir(costos, precios)} />
        <div className="editor__acciones">
          <button type="button" className="boton boton--amarillo" onClick={copiar}>
            Copiar mi selección
          </button>
          {import.meta.env.DEV && (
            <button type="button" className="boton boton--contorno" onClick={descargar}>
              Descargar envios.json
            </button>
          )}
          <button
            type="button"
            className="enlace"
            onClick={() => {
              setCostos(iniciales);
              setPrecios([0, 30, 40]);
              setPincel(0);
              setAviso('Volviste a lo que está en la página.');
            }}
          >
            Volver a lo que está en la página
          </button>
        </div>
        <p role="status">{aviso}</p>
      </section>
    </main>
  );
}
