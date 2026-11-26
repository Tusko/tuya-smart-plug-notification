// The status page's figure: the L-shaped apartment block, seen from above with the
// courtyard corner facing the viewer. Windows light up only while the plug is online.
// Projection kernel after iso-glow / iso-figure (MIT): +x down-right, +y down-left, +z up.

const C = Math.cos(Math.PI / 6);
const S = Math.sin(Math.PI / 6);
const n = (v) => +v.toFixed(2);
const P = (x, y, z) => [n((x - y) * C), n((x + y) * S - z)];
const plane = (O, U, V) => `matrix(${[...P(...U), ...P(...V), ...P(...O)].join(" ")})`;
const TOP = (x, y, z) => plane([x, y, z], [1, 0, 0], [0, 1, 0]);
const FRONT = (x, y, z) => plane([x, y, z], [1, 0, 0], [0, 0, -1]); // the y = max face
const SIDE = (x, y, z) => plane([x, y, z], [0, -1, 0], [0, 0, -1]); // the x = max face

const rect = (t, w, h, cls) => `<rect transform="${t}" class="${cls}" width="${w}" height="${h}"/>`;
const box = (x, y, z, w, d, h) =>
  rect(TOP(x, y, z + h), w, d, "f t") + rect(FRONT(x, y + d, z + h), w, h, "f") + rect(SIDE(x + w, y + d, z + h), d, h, "f s");

const FLOORS = 14;
const FLOOR = 12; // floor height
const BASE = 10; // ground floor band
const D = 40; // wing depth
const L = 170; // wing length
const H = BASE + FLOORS * FLOOR;
const WIN = 7;

const long = Array.from({ length: 9 }, (_, c) => 8 + c * 13.5);
// the four walls that show: two courtyard faces with balcony stacks, two wing ends
const WALLS = [
  { t: FRONT(D, D, H), cols: long, balconies: [2, 6] },
  { t: SIDE(D, L, H), cols: long, balconies: [2, 6] },
  { t: SIDE(L, D, H), cols: [8, 25], balconies: [] },
  { t: FRONT(0, L, H), cols: [8, 25], balconies: [] },
];
const rowY = (f) => H - BASE - (f + 1) * FLOOR + 2.5; // top of floor f's windows
const pane = (u, f) => `M${u} ${rowY(f)}h${WIN}v${WIN}h-${WIN}z`;
// stable scatter, 0..15, so the same flats are lit on every render
const pick = (w, f, c) => Math.imul(w * 101 + f * 31 + c * 17 + 7, 2654435761) >>> 28;

const VIEW = [-182, -186, 364, 386];

/** Inline SVG for one plug state: "online", "offline" or anything else for unknown. */
export function statusFigure(state) {
  const floors = [...Array(FLOORS).keys()];
  let dark = "";
  let live = "";
  WALLS.forEach(({ t, cols, balconies }, w) => {
    dark += `<path transform="${t}" class="w" d="${floors.map((f) => cols.map((u) => pane(u, f)).join("")).join("")}M${cols[0]} ${H - 9}h${WIN}v9h-${WIN}z"/>`;
    if (balconies.length) dark += `<path transform="${t}" class="b" d="${floors.map((f) => balconies.map((c) => `M${cols[c] - 2} ${rowY(f) + 5}h11v5h-11z`).join("")).join("")}"/>`;
    floors.forEach((f) => {
      const on = cols.filter((_, c) => (state === "online" ? pick(w, f, c) < 10 : state === "offline" && pick(w, f, c) === 15));
      if (on.length) live += `<path transform="${t}" class="${state === "online" ? "hot" : "candle"}" style="--f:${f}" d="${on.map((u) => pane(u, f)).join("")}"/>`;
    });
  });

  return (
    `<svg viewBox="${VIEW.join(" ")}">` +
    box(-16, -16, -6, L + 32, L + 32, 6) +
    `<path class="d" d="M${[[D + 14, L + 6], [D + 14, D + 14], [L + 6, D + 14]].map((p) => P(...p, 0).join(" ")).join("L")}"/>` +
    box(0, 0, 0, L, D, H) + box(70, 10, H, 24, 18, 8) +
    box(0, D, 0, D, L - D, H) + box(10, 100, H, 18, 22, 8) +
    dark +
    `<g class="lit">${live}</g>` +
    `</svg>`
  );
}
