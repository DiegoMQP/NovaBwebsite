import { costoEnvio, dinero } from './formato.js';

/** Arma el texto del pedido. WhatsApp muestra en negritas lo que va entre asteriscos. */
export function construirMensaje({
  config,
  lineas,
  subtotal,
  envio,
  total,
  punto,
  colonia,
  datos,
  cambio,
}) {
  const metodo = config.metodosPago.find((m) => m.id === datos.metodoPago);
  const m = [`*Nuevo pedido: ${config.nombre}*`, '', `*Cliente:* ${datos.nombre.trim()}`, '', '*Pedido*'];

  for (const { cantidad, producto, importe, descripcion } of lineas) {
    m.push(`• *${cantidad} x ${producto.nombre}*: ${dinero(importe)}`);
    if (descripcion.variantes) m.push(`   ${descripcion.variantes}`);
    if (descripcion.extras) m.push(`   Extras: ${descripcion.extras}`);
    if (descripcion.sin) m.push(`   Sin: ${descripcion.sin}`);
    if (descripcion.notas) m.push(`   Nota: ${descripcion.notas}`);
  }

  m.push('', `*Productos:* ${dinero(subtotal)}`, `*Envío:* ${costoEnvio(envio)}`);
  m.push(`*Total: ${dinero(total)}*`, '');
  m.push('*Entrega:* A domicilio', `*Colonia:* ${datos.colonia.trim() || 'Ver mapa'}${colonia?.cp ? `, CP ${colonia.cp}` : ''}`);
  m.push(`*Dirección:* ${datos.direccion.trim()}`);
  if (punto) m.push(`*Mapa:* https://www.google.com/maps?q=${punto.map((n) => n.toFixed(6)).join(',')}`);
  m.push('', `*Pago:* ${metodo.nombre}`);
  if (cambio?.alcanza) {
    m.push(`*Paga con:* ${dinero(Number(datos.pagaCon))}`, `*Cambio:* ${dinero(cambio.cambio)}`);
  }
  return m.join('\n');
}

export const enlaceWhatsApp = (numero, mensaje) =>
  `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
