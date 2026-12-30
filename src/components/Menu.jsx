import { restaurantConfig as config } from '../config/restaurant.config.js';
import menuData from '../config/menu.json';
import { dinero, recurso } from '../lib/formato.js';
import { Planeta } from './Marca.jsx';

const grupos = menuData.categorias.map((c) => ({
  ...c,
  productos: menuData.productos.filter((p) => p.categoria === c.id),
}));

export default function Menu({ onElegir }) {
  return (
    <div id="menu">
      {grupos.map((g) => (
        <section
          key={g.id}
          id={g.id}
          data-categoria={g.id}
          className={`grupo ${g.id === 'combos' ? 'grupo--combos' : ''}`}
          aria-labelledby={`titulo-${g.id}`}
        >
          <div className="contenedor grupo__rejilla">
            <div className="grupo__titulo">
              <h2 id={`titulo-${g.id}`}>{g.nombre}</h2>
              {g.id === 'combos' && <Planeta className="grupo__planeta" />}
            </div>
            {g.id === 'combos' && (
              <p className="grupo__gratis">
                Envío gratis en pedidos desde {dinero(config.envio.gratisDesde)}
              </p>
            )}
            <ul className="platillos">
              {g.productos.map((p) => (
                <li key={p.id}>
                  <Platillo producto={p} onElegir={onElegir} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}
    </div>
  );
}

function Platillo({ producto, onElegir }) {
  const { nombre, descripcion, precio, imagen, disponible } = producto;
  return (
    <button
      type="button"
      className="platillo"
      disabled={!disponible}
      onClick={() => onElegir(producto)}
    >
      <span className="platillo__foto">
        <img src={recurso(imagen)} alt="" loading="lazy" />
      </span>
      <span className="platillo__texto">
        <span className="platillo__nombre">{nombre}</span>
        <span className="platillo__descripcion">{descripcion}</span>
        <span className="platillo__pie">
          <span className="platillo__precio">{disponible ? dinero(precio) : 'Agotado por hoy'}</span>
          {disponible && <span className="platillo__agregar">Agregar</span>}
        </span>
      </span>
    </button>
  );
}
