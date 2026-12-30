/** Reglas de precio y del carrito. Funciones puras: no saben nada de React. */

/** Selección inicial de un platillo: primera opción de cada variante, sin extras. */
export const seleccionInicial = (producto) => ({
  variantes: Object.fromEntries(producto.variantes.map((v) => [v.id, v.opciones[0].id])),
  extras: [],
  sin: [],
  notas: '',
});

export const opcionesElegidas = (producto, seleccion) =>
  producto.variantes.map((variante) => ({
    variante,
    opcion: variante.opciones.find((o) => o.id === seleccion.variantes[variante.id]),
  }));

export const extrasElegidos = (seleccion, menu) =>
  menu.extras.filter((e) => seleccion.extras.includes(e.id));

export function precioUnitario(producto, seleccion, menu) {
  const variantes = opcionesElegidas(producto, seleccion).reduce(
    (suma, { opcion }) => suma + opcion.precioExtra,
    0,
  );
  const extras = extrasElegidos(seleccion, menu).reduce((suma, e) => suma + e.precio, 0);
  return producto.precio + variantes + extras;
}

/** Dos platillos con la misma personalización comparten clave y se suman en una línea. */
export const claveLinea = (productoId, s) =>
  JSON.stringify([
    productoId,
    Object.entries(s.variantes).sort(),
    [...s.extras].sort(),
    [...s.sin].sort(),
    s.notas.trim(),
  ]);

/** Textos que describen la personalización, para el carrito y para WhatsApp. */
export function describirSeleccion(producto, seleccion, menu) {
  const lineas = opcionesElegidas(producto, seleccion).map(({ opcion }) => opcion.nombre);
  const extras = extrasElegidos(seleccion, menu).map((e) => e.nombre);
  return {
    variantes: lineas.join(', '),
    extras: extras.join(', '),
    sin: seleccion.sin.join(', '),
    notas: seleccion.notas.trim(),
  };
}

/** Une las líneas guardadas con el menú vigente, para cobrar siempre el precio actual. */
export function detallarLineas(lineas, menu) {
  return lineas.flatMap((linea) => {
    const producto = menu.productos.find((p) => p.id === linea.productoId);
    if (!producto?.disponible) return [];
    if (opcionesElegidas(producto, linea.seleccion).some(({ opcion }) => !opcion)) return [];
    const unitario = precioUnitario(producto, linea.seleccion, menu);
    return [
      {
        ...linea,
        producto,
        unitario,
        importe: unitario * linea.cantidad,
        descripcion: describirSeleccion(producto, linea.seleccion, menu),
      },
    ];
  });
}

/** Costo del envío según la colonia. Desde cierto total de productos ya no se cobra. */
export const calcularEnvio = (zona, subtotal, gratisDesde) =>
  !zona?.costo || subtotal >= gratisDesde ? 0 : zona.costo;

/** Cambio para pagos en efectivo. null = no indicó con cuánto paga. */
export function calcularCambio(pagaCon, total) {
  if (String(pagaCon).trim() === '') return null;
  const monto = Number(pagaCon);
  if (!Number.isFinite(monto) || monto < total) return { alcanza: false, cambio: 0 };
  return { alcanza: true, cambio: Math.round((monto - total) * 100) / 100 };
}
