// Hurones en alta resolución (2x), al estilo de un spritesheet "chibi": cabeza grande y expresiva
// con cara crema, antifaz oscuro, ojos grandes con brillo y orejas redondas rosadas; cuerpo bicolor
// (marrón oscuro con una "silla" clara en el lomo), patas oscuras, cola tupida y contorno casi negro.
// El cuerpo se dibuja con un esqueleto: el lomo se arquea y se estira en cada zancada del galope.
import { Pix, mix, lighten, darken } from './pix.js';

export const SIDE_W = 56;
export const SIDE_H = 36;
export const VERT = 40;
const BASE = 33; // línea del suelo en la vista lateral

// --------------------------------------------------------------------- paletas
/** Construye la paleta de un hurón a partir de su apariencia. */
export function ferretPalette(look) {
  const body = look.body;
  const saddle = look.saddle ?? mix(body, '#ecd0a4', 0.55);
  const face = look.muzzle ?? '#f2e4cc';
  const leg = look.legs ?? darken(body, 0.35);
  const tail = look.tail ?? leg;
  return {
    o: look.outline ?? '#1f1519',
    b: body, B: darken(body, 0.25),
    s: saddle, h: lighten(saddle, 0.3),
    l: face, L: darken(face, 0.14),
    m: look.mask ?? darken(body, 0.45),
    e: look.eyes ?? '#140c10',
    w: '#ffffff',
    n: look.nose ?? '#f08a8a',
    r: look.ears ?? '#f0a0a0',
    p: leg, q: darken(leg, 0.3),
    t: tail, T: darken(tail, 0.25),
  };
}

// Apariencias de los tres hurones originales (mismos colores de siempre: blanco, sable y chocolate).
export const LOOKS = {
  sardi: { body: '#efe6d8', saddle: '#fbf5ea', legs: '#ded0bc', tail: '#e6dacb', muzzle: '#ffffff', mask: '#e0d0bf', eyes: '#b0203a', nose: '#f4a0b0', ears: '#f4a8b4', fluffy: false, size: 0 },
  pepis: { body: '#7a5448', saddle: '#caa07c', legs: '#4a3030', tail: '#4a3030', muzzle: '#f2e2cc', mask: '#4a3236', eyes: '#140c10', nose: '#f08a8a', ears: '#f0a0a0', fluffy: false, size: 0 },
  chonko: { body: '#5a3420', saddle: '#9c6c46', legs: '#3a1e10', tail: '#3a1e10', muzzle: '#dcc09c', mask: '#2e1a10', eyes: '#100808', nose: '#c87070', ears: '#e09080', fluffy: true, size: 1 },
};

// --------------------------------------------------------------------- cabeza
/** Cabeza de perfil 3/4 (mirando a la derecha) centrada en (cx, cy). */
function headSide(p, cx, cy, big, blink) {
  // Oreja trasera redonda con el interior rosa.
  p.disc(cx - 3.6, cy - 5.2, 2.8 + big * 0.2, 'b');
  p.disc(cx - 3.4, cy - 4.8, 1.4, 'r');
  // Cráneo: gorro marrón arriba y cara crema; la parte de delante es clara.
  p.ellipse(cx, cy, 7.2 + big * 0.4, 6.2 + big * 0.3, null, (x, y, dx, dy) => {
    if (dy < -0.4 && dx < 0.45) return dy < -0.75 ? 'B' : 'b';
    return dy > 0.75 ? 'L' : 'l';
  });
  // Antifaz desde detrás del ojo hacia la oreja.
  p.ellipse(cx - 0.6, cy + 0.2, 5.2, 1.9, 'm');
  // Ojo grande con brillo (o cerrado al parpadear).
  if (blink) p.hline(Math.round(cx + 2), Math.round(cy + 1), 3, 'e');
  else {
    p.rect(Math.round(cx + 2), Math.round(cy - 1), 3, 3, 'e');
    p.set(Math.round(cx + 2), Math.round(cy - 1), 'w');
  }
  // Hocico corto, mejilla sonrosada y nariz rosa en la punta.
  p.ellipse(cx + 4.8, cy + 2.4, 2.6, 1.8, 'l');
  p.set(Math.round(cx + 3), Math.round(cy + 3), 'r');
  p.rect(Math.round(cx + 6), Math.round(cy + 1), 2, 2, 'n');
}

/** Cabeza de frente (para la vista que mira hacia abajo). */
function headFront(p, cx, cy, big) {
  for (const s of [-1, 1]) {
    p.disc(cx + s * 8.5, cy - 4.8, 2.9 + big * 0.2, 'b');
    p.disc(cx + s * 8.3, cy - 4.4, 1.5, 'r');
  }
  p.ellipse(cx, cy, 9 + big * 0.5, 7.4, null, (x, y, dx, dy) => {
    if (dy < -0.45 && Math.abs(dx) < 0.55) return 'b';
    if (dy < -0.7) return 'b';
    return dy > 0.75 ? 'L' : 'l';
  });
  // Antifaz alrededor de los dos ojos, con el puente de la nariz claro.
  p.ellipse(cx - 4.4, cy + 0.6, 3.6, 2.2, 'm');
  p.ellipse(cx + 4.4, cy + 0.6, 3.6, 2.2, 'm');
  p.rect(Math.round(cx) - 1, Math.round(cy) - 1, 2, 3, 'l');
  for (const ex of [cx - 5, cx + 3]) {
    p.rect(Math.round(ex), Math.round(cy), 2, 2, 'e');
    p.set(Math.round(ex), Math.round(cy), 'w');
  }
  p.rect(Math.round(cx) - 1, Math.round(cy + 4), 2, 2, 'n');
  p.set(Math.round(cx - 6), Math.round(cy + 3), 'r');
  p.set(Math.round(cx + 5), Math.round(cy + 3), 'r');
}

/** Sombreado del lomo: marrón en cuello y cadera, silla clara en el centro, vientre oscuro. */
const bodyShade = (dx, dy, t) => {
  if (dy > 0.5) return 'B';
  if (t > 0.12 && t < 0.82 && dy < 0.2) return dy < -0.55 && t > 0.25 && t < 0.7 ? 'h' : 's';
  return 'b';
};

// --------------------------------------------------------------------- vista lateral
// Fotogramas clave: cadera, hombros, arco del lomo, cabeceo y pies (relativos a cadera/hombros).
const GALLOP = [
  { hip: [15, 25], sh: [28, 25], arch: 6, head: 0, ff: [-4, 0], bf: [6, 0] },   // recogido
  { hip: [13, 24], sh: [29, 23], arch: 3, head: -1, ff: [5, 2], bf: [-4, 0] },  // impulso
  { hip: [11, 23], sh: [31, 23], arch: 0, head: -1, ff: [7, 3], bf: [-7, 3] },  // vuelo estirado
  { hip: [12, 24], sh: [30, 25], arch: 1, head: 1, ff: [3, 0], bf: [-5, 2] },   // aterriza delante
  { hip: [14, 25], sh: [29, 25], arch: 4, head: 1, ff: [-1, 0], bf: [2, 3] },   // recoge
  { hip: [15, 25], sh: [28, 24], arch: 5, head: 0, ff: [-3, 1], bf: [5, 0] },
];
const SNEAK = [
  { hip: [12, 27], sh: [30, 27], arch: -1, head: 2, ff: [3, 0], bf: [-3, 1] },
  { hip: [12, 27], sh: [30, 27], arch: -1, head: 2, ff: [0, 1], bf: [0, 0] },
  { hip: [12, 27], sh: [30, 27], arch: -1, head: 2, ff: [-3, 0], bf: [3, 1] },
  { hip: [12, 27], sh: [30, 27], arch: -1, head: 2, ff: [0, 0], bf: [0, 1] },
];
const IDLE = [
  { hip: [13, 25], sh: [29, 24], arch: 4, head: -1, ff: [0, 0], bf: [1, 0] },
  { hip: [13, 25], sh: [29, 24], arch: 4.6, head: -2, ff: [0, 0], bf: [1, 0], blink: true },
];

function sideFrame(k, look, tailPhase) {
  const p = new Pix(SIDE_W, SIDE_H);
  const big = look.size ? 1.2 : 0;
  const [hx, hy] = k.hip;
  const [sx, sy] = k.sh;
  const R = 5.4 + big;

  // Cola tupida que baja hasta casi rozar el suelo.
  const tailEnd = { x: Math.max(2, hx - 13), y: BASE - 3 + Math.round(Math.sin(tailPhase) * 1.5) };
  p.curve({ x: hx, y: hy }, { x: hx - 7, y: hy + 1 }, tailEnd, (t) => 3.6 + big * 0.6 - t * 1.8, 't',
    (dx, dy) => (dy > 0.35 ? 'T' : 't'));

  // Patas: dos segmentos cortos y pie con deditos claros.
  const leg = (jx, jy, foot, key, back) => {
    const fx = jx + foot[0];
    const fy = BASE - foot[1];
    const mx = (jx + fx) / 2 + (back ? -1.5 : 1);
    const my = (jy + fy) / 2;
    p.line(jx, jy, mx, my, 2.4 + big * 0.4, key, 2);
    p.line(mx, my, fx, fy - 1, 2, key, 1.8);
    p.rect(Math.round(fx) - 2, Math.round(fy) - 1, 5, 2, key === 'p' ? 'q' : 'o');
    if (key === 'p') p.set(Math.round(fx) + 2, Math.round(fy) - 1, 'l');
  };
  const legY = (y) => y + R * 0.5;
  leg(sx - 2, legY(sy), [k.ff[0] - 3, k.ff[1] + 1], 'q', false);
  leg(hx + 2, legY(hy), [k.bf[0] + 3, k.bf[1] + 1], 'q', true);

  // Vientre (rellena bajo el lomo arqueado) y lomo con la silla clara.
  p.line(hx, hy + 1, sx, sy + 1, R * 0.85, 'B');
  const ctrl = { x: (hx + sx) / 2, y: Math.min(hy, sy) - k.arch * 1.6 };
  p.curve({ x: hx, y: hy }, ctrl, { x: sx, y: sy }, (t) => R + Math.sin(Math.PI * t) * 0.8, 'b', bodyShade);

  // Cuello oscuro y cabeza grande.
  const hdx = sx + 8;
  const hdy = sy - 7 + k.head;
  p.line(sx - 1, sy, hdx - 3, hdy + 2, R - 0.4, 'b');
  headSide(p, hdx, hdy, big, k.blink);

  leg(sx - 1, legY(sy), k.ff, 'p', false);
  leg(hx + 1, legY(hy), k.bf, 'p', true);

  if (look.fluffy) {
    p.outline('o');
    p.fluff('o', 5 + Math.round(hx * 3 + sx), 0.5);
  }
  p.outline('o');
  return p;
}

/** De pie sobre las patas traseras (mirando alrededor / en el corralito). */
function standFrame(look) {
  const p = new Pix(SIDE_W, SIDE_H);
  const big = look.size ? 1.2 : 0;
  p.curve({ x: 24, y: 30 }, { x: 16, y: 33 }, { x: 10, y: 33 }, (t) => 3.4 - t * 1.8, 't');
  p.line(25, 27, 23, BASE - 1, 2.2, 'q', 1.9);
  p.curve({ x: 26, y: 30 }, { x: 24, y: 22 }, { x: 28, y: 15 }, (t) => 5.4 + big - t * 0.8, 'b',
    (dx, dy, t) => (dx < -0.25 && t > 0.15 && t < 0.85 ? 's' : dx > 0.55 ? 'B' : 'b'));
  p.line(28, 28, 29, BASE - 1, 2.2, 'p', 1.9);
  p.rect(27, BASE - 2, 5, 2, 'q');
  p.line(30, 19, 33, 23, 1.8, 'p', 1.6);
  headSide(p, 30, 10, big, false);
  if (look.fluffy) { p.outline('o'); p.fluff('o', 9, 0.5); }
  p.outline('o');
  return p;
}

// --------------------------------------------------------------------- vistas frontal y trasera
function downFrame(i, look) {
  const p = new Pix(VERT, VERT);
  const big = look.size ? 1.1 : 0;
  const bob = [0, -1, 0, -1][i];
  const a = [1, 0, -1, 0][i];
  // Lomo detrás de la cabeza, con la silla clara en el centro.
  p.ellipse(20, 15 + bob, 7.8 + big, 8.6 + big * 0.5, null, (x, y, dx, dy) => {
    if (dy > 0.65) return 'B';
    if (Math.abs(dx) < 0.55 && dy < 0.5) return dy < -0.4 ? 'h' : 's';
    return 'b';
  });
  p.rect(10 - big, 20 + bob + a, 4, 3, 'p');
  p.rect(26 + big, 20 + bob - a, 4, 3, 'p');
  headFront(p, 20, 26 + bob, big);
  p.rect(14, 33 + bob - a, 4, 3, 'p');
  p.rect(22, 33 + bob + a, 4, 3, 'p');
  p.set(15, 35 + bob - a, 'l');
  p.set(23, 35 + bob + a, 'l');
  if (look.fluffy) { p.outline('o'); p.fluff('o', 13 + i, 0.5); }
  p.outline('o');
  return p;
}

function upFrame(i, look) {
  const p = new Pix(VERT, VERT);
  const big = look.size ? 1.1 : 0;
  const bob = [0, -1, 0, -1][i];
  const a = [1, 0, -1, 0][i];
  const sway = [1, 0, -1, 0][i];
  p.rect(11, 14 + bob - a, 4, 3, 'p');
  p.rect(25, 14 + bob + a, 4, 3, 'p');
  // Cola tupida abajo y lomo con la silla clara.
  p.curve({ x: 20, y: 29 }, { x: 20 + sway * 2, y: 33 }, { x: 20 + sway * 3, y: 38 }, (t) => 3.4 - t * 1.7, 't',
    (dx) => (dx > 0.4 ? 'T' : 't'));
  p.ellipse(20, 22 + bob, 8 + big, 9.4 + big * 0.5, null, (x, y, dx, dy) => {
    if (Math.abs(dx) < 0.6 && dy > -0.7 && dy < 0.55) return dy < -0.2 ? 'h' : 's';
    return Math.abs(dx) > 0.8 ? 'B' : 'b';
  });
  p.rect(10 - big, 26 + bob + a, 4, 3, 'p');
  p.rect(26 + big, 26 + bob - a, 4, 3, 'p');
  // Nuca: cabeza oscura con las orejas redondas de interior claro.
  for (const s of [-1, 1]) {
    p.disc(20 + s * 6.8, 6.5 + bob, 2.7, 'b');
    p.disc(20 + s * 6.6, 6.8 + bob, 1.3, 'l');
  }
  p.ellipse(20, 10.5 + bob, 7.4 + big * 0.4, 6, null, (x, y, dx, dy) => (dy > 0.6 ? 'B' : 'b'));
  if (look.fluffy) { p.outline('o'); p.fluff('o', 21 + i, 0.5); }
  p.outline('o');
  return p;
}

/**
 * Todos los fotogramas de un hurón:
 * side: 0-5 galope, 6-9 sigilo, 10-11 reposo, 12 de pie; down/up: 0-3 andar.
 */
export function ferretSheets(look) {
  const pal = ferretPalette(look);
  const side = [
    ...GALLOP.map((k, i) => sideFrame(k, look, i)),
    ...SNEAK.map((k, i) => sideFrame(k, look, i * 1.5)),
    ...IDLE.map((k, i) => sideFrame(k, look, i * 3)),
    standFrame(look),
  ];
  const down = [0, 1, 2, 3].map((i) => downFrame(i, look));
  const up = [0, 1, 2, 3].map((i) => upFrame(i, look));
  return { pal, side, down, up };
}

export { lighten };
