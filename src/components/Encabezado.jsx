import { useEffect, useState } from 'react';
import menuData from '../config/menu.json';
import { Logo } from './Marca.jsx';
import { IconoChat, numero, whatsapp } from './Telefono.jsx';

/** Barra fija: logo, secciones del menú y el número siempre a la vista. */
export default function Encabezado() {
  const [activa, setActiva] = useState(null);

  useEffect(() => {
    const secciones = [...document.querySelectorAll('[data-categoria]')];
    const observador = new IntersectionObserver(
      () => {
        const actual = secciones.findLast((s) => s.getBoundingClientRect().top < innerHeight * 0.35);
        const dentro = actual && secciones.at(-1).getBoundingClientRect().bottom > 80;
        setActiva(dentro ? actual.dataset.categoria : null);
      },
      { rootMargin: '-35% 0px -64% 0px' },
    );
    secciones.forEach((s) => observador.observe(s));
    return () => observador.disconnect();
  }, []);

  return (
    <header className="encabezado">
      <div className="contenedor encabezado__fila">
        <a className="encabezado__logo" href="#inicio" aria-label="Nova Burgers, inicio">
          <Logo />
        </a>
        <nav aria-label="Menú">
          {menuData.categorias.map((c) => (
            <a key={c.id} href={`#${c.id}`} aria-current={c.id === activa ? 'true' : undefined}>
              {c.nombre}
            </a>
          ))}
          <a href="#cobertura" aria-current={activa === 'cobertura' ? 'true' : undefined}>
            Envíos
          </a>
        </nav>
        <a className="encabezado__numero" {...whatsapp} aria-label={`WhatsApp ${numero}`}>
          <IconoChat />
          {numero}
        </a>
      </div>
    </header>
  );
}
