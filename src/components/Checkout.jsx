import { useRef, useState } from 'react';
import { restaurantConfig as config } from '../config/restaurant.config.js';
import menuData from '../config/menu.json';
import { usePedido } from '../context/PedidoContext.jsx';
import { costoEnvio, dinero } from '../lib/formato.js';
import { seleccionInicial } from '../lib/pedido.js';
import { construirMensaje, enlaceWhatsApp } from '../lib/whatsapp.js';
import BuscadorColonia from './BuscadorColonia.jsx';
import { Resultado } from './Cobertura.jsx';
import { IconoChat } from './Telefono.jsx';

const rapidos = menuData.productos.filter((p) => p.categoria === 'complementos' && p.disponible);

/** Devuelve { campo: mensaje } con lo que falta para enviar. */
function validar({ cobertura, datos, total, cambio }) {
  const errores = {};
  if (!datos.colonia.trim() && !cobertura) errores.colonia = 'Elige tu colonia o código postal.';
  else if (!cobertura) errores.punto = 'Toca tu casa en el mapa para saber si llegamos.';
  else if (!cobertura.cubre) errores.punto = 'Elige una colonia donde sí entreguemos.';
  if (!datos.nombre.trim()) errores.nombre = 'Escribe tu nombre.';
  if (!datos.direccion.trim()) errores.direccion = 'Escribe calle, número y referencias.';
  if (cambio && !cambio.alcanza) errores.pagaCon = `Tu total es ${dinero(total)}. La cantidad debe cubrirlo.`;
  return errores;
}

export default function Checkout({ children, onCerrar }) {
  const pedido = usePedido();
  const { datos, subtotal, envio, total, punto, cobertura, cambio, faltaParaGratis, despachar } = pedido;
  const formulario = useRef(null);
  const [intento, setIntento] = useState(false);
  const [enviado, setEnviado] = useState(false);

  const errores = validar(pedido);
  const valido = Object.keys(errores).length === 0;
  const visibles = intento ? errores : {};
  const metodo = config.metodosPago.find((m) => m.id === datos.metodoPago);
  const enlace = valido
    ? enlaceWhatsApp(config.whatsapp, construirMensaje({ config, ...pedido }))
    : undefined;

  const dato = (campo) => ({
    id: `dato-${campo}`,
    value: datos[campo],
    'aria-invalid': Boolean(visibles[campo]),
    'aria-describedby': visibles[campo] ? `error-${campo}` : undefined,
    onChange: (e) => despachar({ tipo: 'dato', campo, valor: e.target.value }),
  });

  const mostrarFaltantes = () => {
    setIntento(true);
    const primero = ['colonia', 'punto', 'nombre', 'direccion', 'pagaCon'].find((campo) => errores[campo]);
    const campo = formulario.current.querySelector(`#dato-${primero}`);
    campo?.scrollIntoView({ block: 'center' });
    campo?.focus({ preventScroll: true });
  };

  const irAlMapa = () => {
    onCerrar();
    // Espera a que el cajón se cierre: mientras está abierto, la página no se desplaza.
    setTimeout(() => {
      const seccion = document.getElementById('cobertura');
      seccion.focus({ preventScroll: true });
      seccion.querySelector('.cobertura__mapa').scrollIntoView();
    }, 50);
  };

  // Solo se anuncia cuando el envío sí tendría costo.
  const invitar = faltaParaGratis > 0 && cobertura?.zona?.costo !== 0;

  return (
    <>
      <div className="dialogo__contenido carrito__cuerpo" ref={formulario}>
        {children}

        {invitar && (
          <div className="gratis">
            <p>
              Agrega <strong>{dinero(faltaParaGratis)}</strong> más y el envío es gratis.
            </p>
            {rapidos.some((p) => p.precio >= faltaParaGratis) && (
              <div className="opciones">
                {rapidos.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="gratis__boton"
                    onClick={() =>
                      despachar({
                        tipo: 'agregar',
                        productoId: p.id,
                        seleccion: seleccionInicial(p),
                        cantidad: 1,
                      })
                    }
                  >
                    + {p.nombre} {dinero(p.precio)}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <h3>¿A dónde lo llevamos?</h3>
        <BuscadorColonia campo="dato-colonia" error={visibles.colonia} />
        <div>
          {cobertura && <Resultado cobertura={cobertura} />}
          <button
            type="button"
            id="dato-punto"
            className={`boton marcar ${datos.colonia && !cobertura ? 'boton--negro' : 'boton--contorno'}`}
            aria-describedby={visibles.punto ? 'error-punto' : undefined}
            onClick={irAlMapa}
          >
            {punto ? 'Cambiar mi casa en el mapa' : 'Marcar mi casa en el mapa'}
          </button>
          {visibles.punto && (
            <p className="error" id="error-punto">
              {visibles.punto}
            </p>
          )}
        </div>
        <Campo campo="nombre" texto="Nombre" errores={visibles}>
          <input type="text" autoComplete="name" maxLength={80} {...dato('nombre')} />
        </Campo>
        <Campo campo="direccion" texto="Dirección y referencias" errores={visibles}>
          <textarea
            rows="2"
            autoComplete="street-address"
            maxLength={250}
            placeholder="Calle, número, entre calles, color de la puerta"
            {...dato('direccion')}
          />
        </Campo>

        <fieldset>
          <legend>Método de pago</legend>
          <div className="opciones">
            {config.metodosPago.map((m) => (
              <label key={m.id} className="opcion">
                <input
                  type="radio"
                  name="pago"
                  checked={datos.metodoPago === m.id}
                  onChange={() => despachar({ tipo: 'dato', campo: 'metodoPago', valor: m.id })}
                />
                <span>{m.nombre}</span>
              </label>
            ))}
          </div>
          {metodo.nota && <p className="ayuda">{metodo.nota}</p>}
        </fieldset>

        {datos.metodoPago === 'efectivo' && (
          <Campo campo="pagaCon" texto="¿Con cuánto pagas? (opcional)" errores={visibles}>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              placeholder="Ejemplo: 500"
              {...dato('pagaCon')}
            />
            {cambio?.alcanza && cobertura?.cubre && (
              <p className="ayuda" role="status">
                Llevamos {dinero(cambio.cambio)} de cambio.
              </p>
            )}
          </Campo>
        )}
      </div>

      <div className="dialogo__pie carrito__pie">
        <dl className="totales">
          <div>
            <dt>Productos</dt>
            <dd>{dinero(subtotal)}</dd>
          </div>
          <div>
            <dt>Envío</dt>
            <dd>{cobertura?.cubre ? costoEnvio(envio) : cobertura ? 'No llegamos ahí' : datos.colonia ? 'Marca tu casa' : 'Elige tu colonia'}</dd>
          </div>
          <div className="totales__total">
            <dt>{cobertura?.cubre ? 'Total' : 'Total sin envío'}</dt>
            <dd>{dinero(total)}</dd>
          </div>
        </dl>

        {enviado && enlace ? (
          <div className="enviado" role="status">
            <p>Revisa WhatsApp y toca enviar para que nos llegue tu pedido.</p>
            <a className="boton boton--amarillo" href={enlace} target="_blank" rel="noopener noreferrer">
              Abrir WhatsApp de nuevo
            </a>
            <button
              type="button"
              className="enlace"
              onClick={() => {
                despachar({ tipo: 'vaciar' });
                onCerrar();
              }}
            >
              Ya lo envié, vaciar pedido
            </button>
          </div>
        ) : enlace ? (
          // Un enlace real: los navegadores móviles no lo bloquean como ventana emergente.
          <a
            className="boton boton--amarillo"
            href={enlace}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setEnviado(true)}
          >
            <IconoChat /> Enviar pedido por WhatsApp
          </a>
        ) : (
          <button type="button" className="boton boton--amarillo" onClick={mostrarFaltantes}>
            <IconoChat /> Enviar pedido por WhatsApp
          </button>
        )}
      </div>
    </>
  );
}

function Campo({ campo, texto, errores, children }) {
  return (
    <div className="campo">
      <label htmlFor={`dato-${campo}`}>{texto}</label>
      {children}
      {errores[campo] && (
        <p className="error" id={`error-${campo}`}>
          {errores[campo]}
        </p>
      )}
    </div>
  );
}
