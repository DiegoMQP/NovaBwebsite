/**
 * CONFIGURACIÓN DE NOVA BURGERS
 * Los platillos y precios están en menu.json. Después de un cambio corre `npm test`.
 */
export const restaurantConfig = {
  slug: 'nova-burgers', // separa el pedido guardado en el navegador
  nombre: 'Nova Burgers',
  slogan: 'Hamburguesas de res 100% Angus',
  servicio: 'Pedidos a domicilio',
  icono: 'icono.svg', // archivos dentro de /public
  fotoPortada: 'hero.webp',

  seo: {
    titulo: 'Nova Burgers: pedidos a domicilio',
    descripcion:
      'Hamburguesas 100% Angus, boneless y papas a domicilio. Haz tu pedido por WhatsApp al 33 2574 4346.',
    resumen:
      'Sitio web de Nova Burgers para pedir a domicilio. Muestra el menú con precios de combos, hamburguesas, boneless y papas. El cliente arma su pedido y lo envía por WhatsApp al 33 2574 4346.',
  },

  tema: {
    colores: {
      amarillo: '#FFB62B',
      negro: '#000000',
      blanco: '#FFFFFF',
    },
  },

  telefono: '3325744346', // 10 dígitos
  whatsapp: '523325744346', // 52 + 10 dígitos

  // El costo por colonia está en envios.json: 0 es gratis y null es "no entregamos ahí".
  envio: {
    gratisDesde: 380, // total de productos con el que ya no se cobra envío
  },

  // Mapa de calles de OpenStreetMap. La atribución es obligatoria.
  mapa: {
    imagen: 'mapa.webp',
    limites: [
      [20.711277, -103.460326],
      [20.770675, -103.396812],
    ],
    tiles: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    atribucion:
      '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> | Colonias: IIEG Jalisco',
  },

  metodosPago: [
    { id: 'efectivo', nombre: 'Efectivo' },
    { id: 'transferencia', nombre: 'Transferencia', nota: 'Te mandamos los datos por WhatsApp.' },
  ],
};
