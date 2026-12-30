const pesos = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 2 });

export const dinero = (monto) => `$${pesos.format(monto)}`;

export const costoEnvio = (costo) => (costo ? dinero(costo) : 'Gratis');

/** 3312345678 -> 33 1234 5678 (en Guadalajara la clave es de dos dígitos) */
export const telefonoLegible = (t) => `${t.slice(0, 2)} ${t.slice(2, 6)} ${t.slice(6)}`;

/** "Mora" y "móra" deben encontrarse igual. */
export const normalizar = (texto) =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/** Convierte una ruta de /public en una URL que respeta la carpeta de publicación. */
export const recurso = (ruta) =>
  /^(https?:|data:)/.test(ruta) ? ruta : `${import.meta.env.BASE_URL}${ruta}`;
