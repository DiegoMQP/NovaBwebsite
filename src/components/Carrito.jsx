import { usePedido } from '../context/PedidoContext.jsx';
import { dinero } from '../lib/formato.js';
import Cantidad from './Cantidad.jsx';
import Checkout from './Checkout.jsx';
import { IconoChat, whatsapp } from './Telefono.jsx';
import Dialogo, { BotonCerrar } from './Dialogo.jsx';

export default function Carrito() {
  const { articulos, subtotal, carritoAbierto, setCarritoAbierto } = usePedido();
  const cuenta = `${articulos} ${articulos === 1 ? 'artículo' : 'artículos'}`;

  return (
    <>
      {/* En celular siempre está a la vista; en escritorio, solo con artículos. */}
      <nav className={`barra ${articulos ? 'barra--llena' : ''}`} aria-label="Accesos rápidos">
        <a href="#menu">
          <Icono d="M7 3v7a2.5 2.5 0 0 0 5 0V3M9.5 3v18M17 21V3c-2 1-3 4-3 7s1 4 3 4" />
          Menú
        </a>
        <a {...whatsapp}>
          <IconoChat />
          WhatsApp
        </a>
        {/* La clave reinicia la animación cada vez que cambia la cantidad. */}
        <button key={articulos} type="button" onClick={() => setCarritoAbierto(true)}>
          <Icono d="M5 8h14l-1 12H6L5 8ZM9 8V6.5a3 3 0 0 1 6 0V8" />
          {articulos > 0 ? (
            <>
              <span className="barra__pedido">
                <strong>Ver pedido</strong>
                <small>{cuenta}</small>
              </span>
              <strong className="barra__subtotal">{dinero(subtotal)}</strong>
            </>
          ) : (
            'Pedido'
          )}
        </button>
      </nav>
      {carritoAbierto && <Cajon onCerrar={() => setCarritoAbierto(false)} />}
    </>
  );
}

function Icono({ d }) {
  return (
    <svg className="icono" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function Cajon({ onCerrar }) {
  const { lineas } = usePedido();
  return (
    <Dialogo className="dialogo--carrito" etiqueta="Tu pedido" onCerrar={onCerrar}>
      <div className="carrito__encabezado">
        <h2>Tu pedido</h2>
        <BotonCerrar onClick={onCerrar} />
      </div>
      {lineas.length === 0 ? (
        <div className="carrito__vacio">
          <p>Tu pedido está vacío.</p>
          <button type="button" className="boton boton--amarillo" onClick={onCerrar}>
            Ver menú
          </button>
        </div>
      ) : (
        <Checkout onCerrar={onCerrar}>
          <ul className="lineas">
            {lineas.map((l) => (
              <Linea key={l.clave} linea={l} />
            ))}
          </ul>
        </Checkout>
      )}
    </Dialogo>
  );
}

function Linea({ linea }) {
  const { despachar } = usePedido();
  const { clave, producto, cantidad, importe, descripcion } = linea;
  const cambiar = (nueva) => despachar({ tipo: 'cantidad', clave, cantidad: nueva });

  return (
    <li className="linea">
      <div className="linea__texto">
        <strong>{producto.nombre}</strong>
        {descripcion.variantes && <p>{descripcion.variantes}</p>}
        {descripcion.extras && <p>Extras: {descripcion.extras}</p>}
        {descripcion.sin && <p>Sin: {descripcion.sin}</p>}
        {descripcion.notas && <p>Nota: {descripcion.notas}</p>}
      </div>
      <strong className="linea__importe">{dinero(importe)}</strong>
      <div className="linea__controles">
        <Cantidad valor={cantidad} onCambio={cambiar} nombre={producto.nombre} />
        <button
          type="button"
          className="enlace"
          onClick={() => cambiar(0)}
          aria-label={`Eliminar ${producto.nombre}`}
        >
          Eliminar
        </button>
      </div>
    </li>
  );
}
