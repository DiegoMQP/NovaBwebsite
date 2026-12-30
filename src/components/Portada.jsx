import { restaurantConfig as config } from '../config/restaurant.config.js';
import { recurso } from '../lib/formato.js';
import { Estrella, Logo } from './Marca.jsx';
import Telefono from './Telefono.jsx';

export default function Portada() {
  return (
    <section id="inicio" className="portada">
      <div className="contenedor portada__rejilla">
        <div className="portada__texto">
          <h1>
            <Logo className="portada__logo" />
          </h1>
          <p className="portada__slogan">{config.slogan}</p>
          <p className="portada__servicio">{config.servicio}</p>
          <Telefono />
        </div>

        {/* El anillo del planeta del logo rodea la hamburguesa: medio pasa por detrás y medio por delante. */}
        <div className="orbita">
          <svg className="orbita__anillo" viewBox="0 0 600 600" aria-hidden="true">
            <path d="M22 300A278 74 0 0 1 578 300A262 50 0 0 0 38 300Z" transform="rotate(-17 300 300)" />
          </svg>
          <img
            src={recurso(config.fotoPortada)}
            alt="Hamburguesa Clásica con pan brioche, lechuga, tomate, cebolla y queso"
            width="1033"
            height="895"
            fetchPriority="high"
          />
          <svg className="orbita__anillo orbita__anillo--frente" viewBox="0 0 600 600" aria-hidden="true">
            <path d="M22 300A278 92 0 0 0 578 300A262 60 0 0 1 38 300Z" transform="rotate(-17 300 300)" />
          </svg>
          <Estrella className="estrella estrella--1" />
          <Estrella className="estrella estrella--2" />
          <Estrella className="estrella estrella--3" />
        </div>
      </div>
    </section>
  );
}
