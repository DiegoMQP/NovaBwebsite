import { useEffect, useId, useState } from 'react';
import { usePedido } from '../context/PedidoContext.jsx';
import { buscables } from '../lib/cobertura.js';
import { sugerirColonias } from '../lib/geo.js';

/** Buscador por colonia o código postal. Lo comparten el mapa y el carrito. */
export default function BuscadorColonia({ campo, error }) {
  const { datos, colonia: elegida, punto, despachar } = usePedido();
  const texto = datos.colonia;
  const id = useId();
  const [abierto, setAbierto] = useState(false);
  const [indice, setIndice] = useState(-1);

  const encontradas = sugerirColonias(texto, buscables);
  const sugerencias = abierto ? encontradas : [];
  const sinResultado = !elegida && !punto && texto.trim().length >= 5 && encontradas.length === 0;

  const elegir = (colonia) => {
    setAbierto(false);
    setIndice(-1);
    despachar({ tipo: 'colonia', colonia: { ...colonia } });
  };

  // La opción activa puede quedar fuera de la vista en listas largas.
  useEffect(() => {
    if (indice >= 0) document.getElementById(`${id}-${indice}`)?.scrollIntoView({ block: 'nearest' });
  }, [id, indice]);

  const teclas = (e) => {
    if (!sugerencias.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const paso = e.key === 'ArrowDown' ? 1 : -1;
      setIndice((i) => (i + paso + sugerencias.length) % sugerencias.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      elegir(sugerencias[Math.max(indice, 0)]);
    } else if (e.key === 'Escape') {
      e.preventDefault(); // Que no cierre también el carrito.
      setAbierto(false);
    }
  };

  return (
    <div className="campo buscador">
      <label htmlFor={campo ?? id}>Colonia o código postal</label>
      <div className="buscador__caja">
        <input
          id={campo ?? id}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-expanded={sugerencias.length > 0}
          aria-controls={`${id}-lista`}
          aria-activedescendant={indice >= 0 ? `${id}-${indice}` : undefined}
          placeholder="Ejemplo: 45138 o La Casita"
          maxLength={80}
          aria-invalid={Boolean(error)}
          aria-describedby={`${id}-nota`}
          value={texto}
          onChange={(e) => {
            despachar({ tipo: 'textoColonia', valor: e.target.value });
            setIndice(-1);
            setAbierto(true);
          }}
          onFocus={() => setAbierto(!elegida)}
          onBlur={() => setAbierto(false)}
          onKeyDown={teclas}
        />
        {sugerencias.length > 0 && (
          <ul id={`${id}-lista`} role="listbox" className="sugerencias">
            {sugerencias.map((c, i) => (
              <li
                key={`${c.nombre}-${c.cp}`}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === indice}
                // mousedown ocurre antes del blur, que cerraría la lista.
                onMouseDown={(e) => {
                  e.preventDefault();
                  elegir(c);
                }}
              >
                <span>{c.nombre}</span>
                {c.cp && <small>{c.cp}</small>}
              </li>
            ))}
          </ul>
        )}
      </div>
      <p
        id={`${id}-nota`}
        className={error ? 'error' : 'buscador__nota'}
        aria-live="polite"
      >
        {error ??
          (sinResultado
            ? 'No está en la lista. Toca tu casa en el mapa para saber si llegamos.'
            : elegida && !elegida.id && !punto && 'Toca tu casa en el mapa para saber si llegamos.')}
      </p>
    </div>
  );
}
