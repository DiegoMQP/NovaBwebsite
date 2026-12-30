import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { restaurantConfig } from './src/config/restaurant.config.js';
import { variablesCss } from './src/lib/tema.js';

/**
 * Escribe en el <head> todo lo que depende de la marca. Al hacerlo en el build,
 * los colores ya están en el primer pintado y WhatsApp/Google leen el título correcto.
 */
function marcaEnHtml() {
  const { seo, tema, icono } = restaurantConfig;
  return {
    name: 'marca-en-html',
    transformIndexHtml: () => [
      { tag: 'title', children: seo.titulo },
      { tag: 'meta', attrs: { name: 'claude:search', content: seo.resumen } },
      { tag: 'meta', attrs: { name: 'description', content: seo.descripcion } },
      { tag: 'meta', attrs: { property: 'og:title', content: seo.titulo } },
      { tag: 'meta', attrs: { property: 'og:description', content: seo.descripcion } },
      { tag: 'meta', attrs: { name: 'theme-color', content: tema.colores.negro } },
      { tag: 'link', attrs: { rel: 'icon', href: `./${icono}` } },
      { tag: 'style', children: variablesCss(tema) },
    ].map((etiqueta) => ({ ...etiqueta, injectTo: 'head' })),
  };
}

// `npm run build` compila la página. `npm run build:editor` compila aparte el editor de colonias,
// para que nunca se suba al sitio público.
export default defineConfig(({ mode }) => ({
  base: './', // Rutas relativas: funciona en un dominio propio o en una subcarpeta.
  plugins: mode === 'editor' ? [react()] : [react(), marcaEnHtml()],
  build:
    mode === 'editor'
      ? { outDir: 'dist-editor', copyPublicDir: false, rollupOptions: { input: 'editor.html' } }
      : {},
}));
