import { restaurantConfig as config } from '../config/restaurant.config.js';
import { Logo } from './Marca.jsx';
import Telefono, { numero, whatsapp } from './Telefono.jsx';

const pasos = [
  ['Elige', 'Agrega lo que se te antoje y personalízalo.'],
  ['Envía', 'Marca tu casa en el mapa y manda tu pedido por WhatsApp.'],
  ['Recibe', 'Te confirmamos por WhatsApp y te lo llevamos.'],
];

export default function Cierre() {
  return (
    <>
      <section id="pedidos" className="cierre" aria-labelledby="titulo-pedidos">
        <div className="contenedor cierre__rejilla">
          <div>
            <h2 id="titulo-pedidos">{config.servicio}</h2>
            <Telefono />
          </div>
          <ol className="pasos">
            {pasos.map(([titulo, texto]) => (
              <li key={titulo}>
                <strong>{titulo}</strong>
                <p>{texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <footer className="pie">
        <div className="contenedor pie__fila">
          <Logo />
          <p>{config.servicio}</p>
          <a {...whatsapp}>WhatsApp {numero}</a>
        </div>
      </footer>
    </>
  );
}
