export default function Cantidad({ valor, minimo = 1, onCambio, nombre }) {
  return (
    <div className="cantidad" role="group" aria-label={`Cantidad de ${nombre}`}>
      <button
        type="button"
        aria-label="Quitar uno"
        disabled={valor <= minimo}
        onClick={() => onCambio(valor - 1)}
      >
        −
      </button>
      <output aria-live="polite">{valor}</output>
      <button type="button" aria-label="Agregar uno" onClick={() => onCambio(valor + 1)}>
        +
      </button>
    </div>
  );
}
