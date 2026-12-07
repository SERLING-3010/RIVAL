// Silueta de la carta de leyenda (viewBox 280×400), escalada al tamaño pedido.
// Es el mismo contorno del diseño aprobado de las láminas especiales.

const BASE_W = 280;
const BASE_H = 400;

// Dos decimales bastan para dibujar y dejan el camino legible en las pruebas.
const round = (n: number): string => String(Math.round(n * 100) / 100);

export const cardPath = (width: number, height: number): string => {
  const sx = width / BASE_W;
  const sy = height / BASE_H;
  const x = (v: number): string => round(v * sx);
  const y = (v: number): string => round(v * sy);
  return [
    `M${x(40)} ${y(10)}`,
    `H${x(240)}`,
    `L${x(270)} ${y(40)}`,
    `V${y(300)}`,
    `Q${x(270)} ${y(330)} ${x(240)} ${y(345)}`,
    `L${x(140)} ${y(392)}`,
    `L${x(40)} ${y(345)}`,
    `Q${x(10)} ${y(330)} ${x(10)} ${y(300)}`,
    `V${y(40)}`,
    'Z',
  ].join(' ');
};
