import { restaurantConfig as config } from '../config/restaurant.config.js';
import { telefonoLegible } from '../lib/formato.js';
import { enlaceWhatsApp } from '../lib/whatsapp.js';

export const numero = telefonoLegible(config.telefono);
export const whatsapp = {
  href: enlaceWhatsApp(config.whatsapp, `Hola, ${config.nombre}. Quiero hacer un pedido a domicilio.`),
  target: '_blank',
  rel: 'noopener noreferrer',
};

/** Globo de chat genérico, el mismo del menú de Canva. */
export const IconoChat = () => (
  <svg viewBox="0 0 60 54" width="26" height="24" fill="currentColor" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M12 0H48C55 0 60 5 60 12V30C60 37 55 42 48 42H26L12 54V42C5 42 0 37 0 30V12C0 5 5 0 12 0ZM13 21a4 4 0 1 0 8 0a4 4 0 1 0-8 0ZM26 21a4 4 0 1 0 8 0a4 4 0 1 0-8 0ZM39 21a4 4 0 1 0 8 0a4 4 0 1 0-8 0Z"
    />
  </svg>
);

export const IconoLlamar = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
    <path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z" />
  </svg>
);

/** El número en grande con sus dos acciones. Es lo más visible de la página. */
export default function Telefono() {
  return (
    <div className="telefono">
      <a className="telefono__numero" {...whatsapp} aria-label={`Escribir por WhatsApp al ${numero}`}>
        {numero}
      </a>
      <div className="telefono__acciones">
        <a className="boton boton--amarillo" {...whatsapp}>
          <IconoChat /> Pedir por WhatsApp
        </a>
        <a className="boton boton--contorno" href={`tel:+52${config.telefono}`}>
          <IconoLlamar /> Llamar
        </a>
      </div>
    </div>
  );
}
