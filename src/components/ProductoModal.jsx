import { useState } from 'react';
import menuData from '../config/menu.json';
import { usePedido } from '../context/PedidoContext.jsx';
import { dinero, recurso } from '../lib/formato.js';
import { precioUnitario, seleccionInicial } from '../lib/pedido.js';
import Cantidad from './Cantidad.jsx';
import Dialogo, { BotonCerrar } from './Dialogo.jsx';

const alternar = (lista, valor) =>
  lista.includes(valor) ? lista.filter((v) => v !== valor) : [...lista, valor];

export default function ProductoModal({ producto, onCerrar }) {
  const { despachar } = usePedido();
  const [seleccion, setSeleccion] = useState(() => seleccionInicial(producto));
  const [cantidad, setCantidad] = useState(1);

  const cambiar = (cambios) => setSeleccion((actual) => ({ ...actual, ...cambios }));
  const total = precioUnitario(producto, seleccion, menuData) * cantidad;
  const extras = menuData.extras.filter((e) => producto.extras.includes(e.id));

  const agregar = () => {
    despachar({ tipo: 'agregar', productoId: producto.id, seleccion, cantidad });
    onCerrar();
  };

  return (
    <Dialogo className="dialogo--producto" etiqueta={producto.nombre} onCerrar={onCerrar}>
      <BotonCerrar onClick={onCerrar} />
      <div className="dialogo__contenido">
        <div className="producto__foto">
          <img src={recurso(producto.imagen)} alt="" />
        </div>
        <div className="producto__cuerpo">
          <h2>{producto.nombre}</h2>
          <p>{producto.descripcion}</p>

          {producto.variantes.map((v) => (
            <fieldset key={v.id}>
              <legend>{v.nombre}</legend>
              <div className="opciones">
                {v.opciones.map((o) => (
                  <label key={o.id} className="opcion">
                    <input
                      type="radio"
                      name={v.id}
                      checked={seleccion.variantes[v.id] === o.id}
                      onChange={() =>
                        cambiar({ variantes: { ...seleccion.variantes, [v.id]: o.id } })
                      }
                    />
                    <span>{o.nombre}</span>
                    {o.precioExtra > 0 && <small>+{dinero(o.precioExtra)}</small>}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}

          {extras.length > 0 && (
            <fieldset>
              <legend>Extras</legend>
              {extras.map((e) => (
                <label key={e.id} className="renglon">
                  <input
                    type="checkbox"
                    checked={seleccion.extras.includes(e.id)}
                    onChange={() => cambiar({ extras: alternar(seleccion.extras, e.id) })}
                  />
                  <span>{e.nombre}</span>
                  <small>+{dinero(e.precio)}</small>
                </label>
              ))}
            </fieldset>
          )}

          {producto.ingredientes.length > 0 && (
            <fieldset>
              <legend>Con o sin</legend>
              {producto.ingredientes.map((ingrediente) => {
                const sin = seleccion.sin.includes(ingrediente);
                return (
                  <div key={ingrediente} className="renglon">
                    <span className={sin ? 'tachado' : undefined}>{ingrediente}</span>
                    <div className="consin" role="group" aria-label={ingrediente}>
                      {['Con', 'Sin'].map((texto) => {
                        const activo = (texto === 'Sin') === sin;
                        return (
                          <button
                            key={texto}
                            type="button"
                            aria-pressed={activo}
                            onClick={() =>
                              !activo && cambiar({ sin: alternar(seleccion.sin, ingrediente) })
                            }
                          >
                            {texto}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </fieldset>
          )}

          <label className="campo">
            <span>Notas (opcional)</span>
            <textarea
              rows="2"
              maxLength={200}
              placeholder={producto.ejemploNota}
              value={seleccion.notas}
              onChange={(e) => cambiar({ notas: e.target.value })}
            />
          </label>
        </div>
      </div>
      <div className="dialogo__pie">
        <Cantidad valor={cantidad} onCambio={setCantidad} nombre={producto.nombre} />
        <button type="button" className="boton boton--amarillo" onClick={agregar}>
          Agregar al pedido <strong>{dinero(total)}</strong>
        </button>
      </div>
    </Dialogo>
  );
}
