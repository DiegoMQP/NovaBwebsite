import { useEffect, useRef } from 'react';

/** Ventana sobre <dialog>: el navegador resuelve foco, tecla Esc y lectores de pantalla. */
export default function Dialogo({ className = '', etiqueta, onCerrar, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialogo = ref.current;
    dialogo.showModal();
    document.documentElement.classList.add('sin-scroll');
    return () => {
      dialogo.close();
      document.documentElement.classList.remove('sin-scroll');
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className={`dialogo ${className}`}
      aria-label={etiqueta}
      onCancel={(e) => {
        e.preventDefault();
        onCerrar();
      }}
      onMouseDown={(e) => e.target === ref.current && onCerrar()}
    >
      <div className="dialogo__panel">{children}</div>
    </dialog>
  );
}

export function BotonCerrar({ onClick }) {
  return (
    <button type="button" className="cerrar" onClick={onClick} aria-label="Cerrar">
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path d="M5 5l14 14M19 5L5 19" />
      </svg>
    </button>
  );
}
