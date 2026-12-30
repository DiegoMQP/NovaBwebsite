import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { restaurantConfig as c } from '../src/config/restaurant.config.js';
import envios from '../src/config/envios.json';
import menu from '../src/config/menu.json';
import colonias from '../src/data/colonias.json';
import { contraste } from '../src/lib/tema.js';

const unicos = (lista) => new Set(lista).size === lista.length;
const publico = (ruta) => /^https?:/.test(ruta) || existsSync(`public/${ruta}`);

/** Corre estas pruebas después de clonar: detectan los errores típicos de configuración. */
describe('restaurant.config.js', () => {
  it('tiene un WhatsApp mexicano válido, solo dígitos', () => {
    expect(c.whatsapp).toMatch(/^52(1)?\d{10}$/);
  });

  it('tiene un teléfono de 10 dígitos', () => {
    expect(c.telefono).toMatch(/^\d{10}$/);
  });

  it('usa el mismo número para llamar y para WhatsApp', () => {
    expect(c.whatsapp.slice(-10)).toBe(c.telefono);
  });

  it('usa colores que se pueden leer', () => {
    const { amarillo, negro, blanco } = c.tema.colores;
    expect(contraste(amarillo, negro)).toBeGreaterThan(7);
    expect(contraste(blanco, negro)).toBeGreaterThan(7);
  });

  it('encuentra el icono y la foto de portada', () => {
    expect([c.icono, c.fotoPortada, c.mapa.imagen].filter((r) => !publico(r))).toEqual([]);
  });
});

describe('envios.json', () => {
  it('tiene un costo válido (o null) para cada colonia', () => {
    expect(Object.keys(envios).sort()).toEqual(colonias.map((c) => c.id).sort());
    for (const costo of Object.values(envios))
      expect(costo === null || (Number.isFinite(costo) && costo >= 0)).toBe(true);
  });
});

describe('menu.json', () => {
  it('no repite identificadores', () => {
    for (const lista of [menu.productos, menu.categorias, menu.extras]) {
      expect(unicos(lista.map((x) => x.id))).toBe(true);
    }
  });

  it('cobra los precios del menú impreso', () => {
    expect(Object.fromEntries(menu.productos.map((p) => [p.id, p.precio]))).toEqual({
      'combo-nova': 159,
      'combo-boneless': 165,
      clasica: 99,
      'clasica-doble': 129,
      'boneless-bbq': 149,
      'boneless-mango': 149,
      'papas-gajo': 65,
      'papas-francesa': 65,
      refresco: 20,
    });
  });

  it.each(menu.productos.map((p) => [p.id, p]))('%s está completo', (_, p) => {
    expect(p.precio).toBeGreaterThan(0);
    expect(menu.categorias.map((x) => x.id)).toContain(p.categoria);
    expect(p.extras.filter((id) => !menu.extras.some((e) => e.id === id))).toEqual([]);
    expect(p.variantes.every((v) => v.opciones.length > 0)).toBe(true);
    expect(publico(p.imagen)).toBe(true);
  });
});
