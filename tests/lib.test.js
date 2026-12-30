import { describe, expect, it } from 'vitest';
import { cobertura, tarifas, zonas } from '../src/lib/cobertura.js';
import { coloniaCercana, coloniaEn, sugerirColonias } from '../src/lib/geo.js';
import { calcularCambio, calcularEnvio, claveLinea, detallarLineas, precioUnitario } from '../src/lib/pedido.js';
import { construirMensaje, enlaceWhatsApp } from '../src/lib/whatsapp.js';

// Datos propios: estas pruebas no dependen del menú real.
const menu = {
  extras: [{ id: 'queso', nombre: 'Queso', precio: 20 }],
  productos: [
    {
      id: 'torta',
      nombre: 'Torta',
      precio: 80,
      disponible: true,
      variantes: [
        {
          id: 'tam',
          opciones: [
            { id: 'n', nombre: 'Normal', precioExtra: 0 },
            { id: 'g', nombre: 'Grande', precioExtra: 25 },
          ],
        },
      ],
    },
  ],
};
const seleccion = { variantes: { tam: 'g' }, extras: ['queso'], sin: ['Cebolla'], notas: ' Bien dorada ' };

describe('pedido', () => {
  it('suma variantes y extras', () => {
    expect(precioUnitario(menu.productos[0], seleccion, menu)).toBe(125);
  });

  it('agrupa personalizaciones iguales y separa las distintas', () => {
    expect(claveLinea('torta', seleccion)).toBe(claveLinea('torta', { ...seleccion, notas: 'Bien dorada' }));
    expect(claveLinea('torta', seleccion)).not.toBe(claveLinea('torta', { ...seleccion, sin: [] }));
  });

  it('descarta del carrito guardado lo que ya no existe en el menú', () => {
    const linea = { clave: 'x', cantidad: 2, seleccion };
    expect(detallarLineas([{ ...linea, productoId: 'torta' }], menu)[0].importe).toBe(250);
    expect(detallarLineas([{ ...linea, productoId: 'ya-no-esta' }], menu)).toEqual([]);
  });
});

describe('envío', () => {
  const cuadro = (n, s = 0) => [[s, s], [s, n], [n, n], [n, s]];
  const lista = [
    { id: 'grande', area: 100, poligonos: [[cuadro(10), cuadro(9, 8)]] },
    { id: 'coto', area: 4, poligonos: [[cuadro(3, 1)]] },
  ];

  it('encuentra la colonia de un punto y prefiere el coto de adentro', () => {
    expect(coloniaEn([5, 5], lista).id).toBe('grande');
    expect(coloniaEn([2, 2], lista).id).toBe('coto');
    expect(coloniaEn([8.5, 8.5], lista)).toBeNull(); // hueco
    expect(coloniaEn([20, 20], lista)).toBeNull();
  });

  it('cubre los huecos entre contornos con la colonia más cercana', () => {
    expect(coloniaCercana([10.001, 5], lista).id).toBe('grande'); // a unos 110 m
    expect(coloniaCercana([10.01, 5], lista)).toBeNull(); // a más de 1 km
    // Un hueco real rodeado de colonias con entrega.
    expect(cobertura([20.740979, -103.428569], null).zona.costo).toBe(0);
  });

  it('da el mismo costo al tocar el centro de cada colonia o elegirla de la lista', () => {
    for (const z of zonas) {
      const tocada = cobertura(z.centro, null).zona;
      expect(tocada.area).toBeLessThanOrEqual(z.area);
      expect(cobertura(null, z).zona.costo).toBe(z.costo);
    }
  });

  it('no deja pedir donde no se entrega y pide elegir cuando falta la colonia', () => {
    const cerrada = zonas.find((z) => z.costo === null);
    expect(cobertura(null, cerrada).cubre).toBe(false);
    expect(cobertura([0, 0], null)).toEqual({ zona: null, cubre: false });
    expect(cobertura(null, { nombre: 'Sin contorno' })).toBeNull();
    expect(tarifas.map((x) => x.costo)).not.toContain(null);
  });

  it('no cobra desde el mínimo de envío gratis', () => {
    expect(calcularEnvio({ costo: 40 }, 379, 380)).toBe(40);
    expect(calcularEnvio({ costo: 40 }, 380, 380)).toBe(0);
    expect(calcularEnvio({ costo: 0 }, 99, 380)).toBe(0);
  });

  it('calcula el cambio', () => {
    expect(calcularCambio('500', 199)).toEqual({ alcanza: true, cambio: 301 });
    expect(calcularCambio('100', 199).alcanza).toBe(false);
    expect(calcularCambio('', 199)).toBeNull();
  });

  it('busca colonias sin acentos y por código postal', () => {
    const nombres = [{ nombre: 'La Tuzanía', cp: '45138' }, { nombre: 'Tuzania Ejidal' }];
    expect(sugerirColonias('tuzani', nombres).map((c) => c.nombre)).toEqual(['Tuzania Ejidal', 'La Tuzanía']);
    expect(sugerirColonias('4513', nombres).map((c) => c.nombre)).toEqual(['La Tuzanía']);
  });
});

describe('WhatsApp', () => {
  it('arma el mensaje completo y lo codifica en el enlace', () => {
    const lineas = detallarLineas([{ clave: 'x', productoId: 'torta', cantidad: 2, seleccion }], menu);
    const mensaje = construirMensaje({
      config: { nombre: 'Demo', metodosPago: [{ id: 'efectivo', nombre: 'Efectivo' }] },
      lineas,
      subtotal: 250,
      envio: 30,
      total: 280,
      punto: [20.75, -103.43],
      cambio: { alcanza: true, cambio: 220 },
      datos: { nombre: 'Ana', colonia: 'Americana', direccion: 'Calle 1 #2', metodoPago: 'efectivo', pagaCon: '500' },
    });
    for (const parte of ['*2 x Torta*: $250', 'Grande', 'Extras: Queso', 'Sin: Cebolla', 'Nota: Bien dorada',
      '*Productos:* $250', '*Envío:* $30', '*Total: $280*', 'maps?q=20.750000,-103.430000', 'A domicilio', 'Americana', 'Calle 1 #2', '*Paga con:* $500', '*Cambio:* $220']) {
      expect(mensaje).toContain(parte);
    }
    const url = new URL(enlaceWhatsApp('523300000000', mensaje));
    expect(url.origin + url.pathname).toBe('https://wa.me/523300000000');
    expect(url.searchParams.get('text')).toBe(mensaje);
  });
});
