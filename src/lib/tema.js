/** Convierte los colores de restaurantConfig en variables CSS. */
function luminancia(hex) {
  const [r, g, b] = hex
    .replace('#', '')
    .match(/../g)
    .map((par) => parseInt(par, 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contraste(a, b) {
  const [clara, oscura] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (clara + 0.05) / (oscura + 0.05);
}

export const variablesCss = ({ colores }) =>
  `:root{${Object.entries(colores).map(([k, v]) => `--${k}:${v}`).join(';')}}`;
