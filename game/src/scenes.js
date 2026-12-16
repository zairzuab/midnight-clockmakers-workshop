// Midnight Clockmaker's Workshop — procedural scene art.
// One dense workshop is drawn twice; the altered copy flips a set of
// named details. Each difference knows where it sits in panel space
// (604 x 560) so clicks and markers line up with the drawing.

export const PANEL_W = 604;
export const PANEL_H = 560;

// Every flippable detail in the workshop. `id` is the flag the painter
// checks; x/y/r are the click target in panel coordinates.
export const DETAILS = {
  moon:      { x: 150, y: 105, r: 34, label: 'the moon turned around' },
  star:      { x: 96,  y: 70,  r: 22, label: 'a star appeared' },
  clockface: { x: 398, y: 128, r: 62, label: 'the big clock tells another time' },
  pendulum:  { x: 262, y: 300, r: 34, label: 'the pendulum bob changed shape' },
  candle:    { x: 492, y: 392, r: 30, label: 'the candle went out' },
  lamp:      { x: 318, y: 372, r: 34, label: 'the oil lamp lost its glow' },
  cat:       { x: 128, y: 502, r: 42, label: 'the cat wandered off' },
  gear:      { x: 540, y: 92,  r: 40, label: 'the hanging gear turned copper' },
  book:      { x: 512, y: 218, r: 30, label: 'a book changed colour' },
  key:       { x: 52,  y: 262, r: 26, label: 'a key vanished from its hook' },
  teapot:    { x: 428, y: 420, r: 34, label: 'the teapot stopped steaming' },
  plant:     { x: 566, y: 300, r: 34, label: 'the plant bloomed' },
  blueprint: { x: 300, y: 96,  r: 40, label: 'the blueprint was redrawn' },
  hourglass: { x: 216, y: 418, r: 28, label: 'the hourglass ran down' },
  owl:       { x: 88,  y: 352, r: 32, label: 'the owl fell asleep' },
  rug:       { x: 330, y: 522, r: 44, label: 'the rug stripe changed colour' },
  watch:     { x: 372, y: 448, r: 28, label: 'a pocket watch went missing' },
  hammer:    { x: 150, y: 330, r: 30, label: 'the hammer swapped sides' },
};

export const LEVELS = [
  {
    name: 'Midnight Workshop',
    sub: 'Level 1 · the hour before twelve',
    seconds: 240,
    diffs: ['moon', 'clockface', 'candle', 'cat', 'gear',
            'book', 'key', 'teapot', 'owl', 'rug'],
    pal: {
      wall: '#2b2340', wall2: '#1d1830', floor: '#4a3220', floor2: '#38240f',
      wood: '#6e4a26', woodDark: '#4c3016', brass: '#d9a441', brassDark: '#a9762a',
      copper: '#c46a4a', paper: '#e8dcc0', ink: '#3a2c18', glow: '#ffd98a',
      accent: '#7fd4c1', red: '#c94f4f', night: '#141c3a', night2: '#232f5e',
    },
  },
  {
    name: 'The Gear Loft',
    sub: 'Level 2 · above the sleeping town',
    seconds: 270,
    diffs: ['star', 'pendulum', 'lamp', 'gear', 'plant', 'blueprint',
            'hourglass', 'watch', 'hammer', 'moon', 'book'],
    pal: {
      wall: '#1f2e3a', wall2: '#15212b', floor: '#3d2c1c', floor2: '#2c1f12',
      wood: '#5f4023', woodDark: '#402a14', brass: '#e0b04e', brassDark: '#b07f2e',
      copper: '#cd7550', paper: '#e2d6ba', ink: '#332712', glow: '#ffe3a1',
      accent: '#8fd0ff', red: '#d05a5a', night: '#0e1a33', night2: '#1b2c55',
    },
  },
  {
    name: 'Belfry Atelier',
    sub: 'Level 3 · where the great bell dreams',
    seconds: 300,
    diffs: ['moon', 'star', 'clockface', 'pendulum', 'candle', 'lamp',
            'cat', 'plant', 'blueprint', 'hourglass', 'watch', 'hammer'],
    pal: {
      wall: '#33202e', wall2: '#241622', floor: '#46301e', floor2: '#332211',
      wood: '#71492a', woodDark: '#4e3018', brass: '#e5b855', brassDark: '#b98a33',
      copper: '#d07a52', paper: '#ecdfc4', ink: '#3d2b16', glow: '#ffdf9e',
      accent: '#ffb3c8', red: '#cf5555', night: '#181233', night2: '#2a2060',
    },
  },
];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function gear(ctx, x, y, r, teeth, color, dark, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  for (let i = 0; i < teeth; i++) {
    ctx.save();
    ctx.rotate((i / teeth) * Math.PI * 2);
    ctx.fillRect(-r * 0.16, -r * 1.18, r * 0.32, r * 0.34);
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = dark;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.4, r * 0.15, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = dark;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Paint the whole workshop into a 604x560 panel at (0,0).
// `flip` is a Set of detail ids that differ in this copy.
export function drawWorkshop(ctx, level, flip, t) {
  const p = level.pal;
  const F = (id) => flip.has(id);

  // wall + floor
  const wall = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  wall.addColorStop(0, p.wall); wall.addColorStop(1, p.wall2);
  ctx.fillStyle = wall; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2;
  for (let x = 40; x < PANEL_W; x += 76) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 470); ctx.stroke();
  }
  const floor = ctx.createLinearGradient(0, 470, 0, PANEL_H);
  floor.addColorStop(0, p.floor); floor.addColorStop(1, p.floor2);
  ctx.fillStyle = floor; ctx.fillRect(0, 470, PANEL_W, 90);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  for (let x = -60; x < PANEL_W; x += 92) {
    ctx.beginPath(); ctx.moveTo(x, 560); ctx.lineTo(x + 46, 470); ctx.stroke();
  }
  ctx.fillStyle = p.woodDark; ctx.fillRect(0, 464, PANEL_W, 8);

  // rug
  ctx.fillStyle = '#5e2f3a'; rr(ctx, 190, 496, 300, 52, 10); ctx.fill();
  ctx.fillStyle = F('rug') ? p.accent : p.brass;
  ctx.fillRect(206, 516, 268, 9);
  ctx.strokeStyle = 'rgba(232,220,192,0.5)'; ctx.lineWidth = 2;
  rr(ctx, 198, 502, 284, 40, 8); ctx.stroke();

  // arched window with night sky
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(62, 232); ctx.lineTo(62, 110);
  ctx.arc(137, 110, 75, Math.PI, 0);
  ctx.lineTo(212, 232); ctx.closePath();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, 30, 0, 232);
  sky.addColorStop(0, p.night2); sky.addColorStop(1, p.night);
  ctx.fillStyle = sky; ctx.fillRect(52, 25, 170, 215);
  // stars (fixed constellation; one extra when flipped)
  const stars = [[84, 62], [112, 44], [178, 58], [196, 96], [76, 128],
                 [188, 150], [104, 168], [160, 196], [86, 202]];
  ctx.fillStyle = '#f4ecd2';
  for (const [sx, sy] of stars) {
    ctx.beginPath(); ctx.arc(sx, sy, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  if (F('star')) {
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(96, 70, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,233,168,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(96, 56); ctx.lineTo(96, 84);
    ctx.moveTo(82, 70); ctx.lineTo(110, 70); ctx.stroke();
  }
  // moon (crescent flips direction)
  ctx.fillStyle = '#f7e9bb';
  ctx.beginPath(); ctx.arc(150, 105, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = p.night2;
  ctx.beginPath();
  ctx.arc(F('moon') ? 136 : 164, 98, 23, 0, Math.PI * 2); ctx.fill();
  // rooftops silhouette
  ctx.fillStyle = '#0d1226';
  ctx.beginPath();
  ctx.moveTo(52, 232); ctx.lineTo(52, 206); ctx.lineTo(92, 188);
  ctx.lineTo(120, 206); ctx.lineTo(152, 192); ctx.lineTo(186, 208);
  ctx.lineTo(222, 198); ctx.lineTo(222, 232); ctx.closePath(); ctx.fill();
  ctx.fillStyle = p.glow;
  ctx.fillRect(98, 212, 6, 8); ctx.fillRect(166, 214, 6, 8);
  ctx.restore();
  ctx.strokeStyle = p.woodDark; ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(62, 232); ctx.lineTo(62, 110);
  ctx.arc(137, 110, 75, Math.PI, 0);
  ctx.lineTo(212, 232); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(137, 36); ctx.lineTo(137, 232); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(62, 150); ctx.lineTo(212, 150); ctx.stroke();
  ctx.fillStyle = p.wood; ctx.fillRect(48, 230, 178, 12);

  // plant on the sill (blooms when flipped)
  ctx.fillStyle = p.copper;
  ctx.beginPath();
  ctx.moveTo(552, 322); ctx.lineTo(580, 322); ctx.lineTo(574, 348);
  ctx.lineTo(558, 348); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4d7d4a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const [lx, ly] of [[556, 292], [566, 282], [578, 294], [560, 302], [574, 304]]) {
    ctx.beginPath(); ctx.moveTo(566, 324);
    ctx.quadraticCurveTo(566, 306, lx, ly); ctx.stroke();
    ctx.fillStyle = '#5d9457';
    ctx.beginPath(); ctx.ellipse(lx, ly, 8, 5, lx / 40, 0, Math.PI * 2); ctx.fill();
  }
  if (F('plant')) {
    for (const [fx, fy] of [[556, 288], [576, 290], [566, 276]]) {
      ctx.fillStyle = '#ff9db8';
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(fx + Math.cos(a) * 6, fy + Math.sin(a) * 6, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffd98a';
      ctx.beginPath(); ctx.arc(fx, fy, 3.4, 0, Math.PI * 2); ctx.fill();
    }
  }

  // blueprint poster (gear drawing vs moon drawing)
  ctx.fillStyle = '#274b63'; rr(ctx, 252, 52, 96, 92, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(220,238,248,0.85)'; ctx.lineWidth = 2;
  rr(ctx, 258, 58, 84, 80, 3); ctx.stroke();
  if (F('blueprint')) {
    ctx.beginPath(); ctx.arc(300, 96, 24, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#274b63';
    ctx.beginPath(); ctx.arc(312, 88, 20, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(220,238,248,0.85)';
    ctx.beginPath(); ctx.arc(300, 96, 24, 0.6, 2.4); ctx.stroke();
  } else {
    gear(ctx, 300, 96, 22, 9, 'rgba(220,238,248,0.9)', '#274b63', 0.3);
  }
  ctx.strokeStyle = 'rgba(220,238,248,0.55)';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(266, 126 + i * 6); ctx.lineTo(334, 126 + i * 6); ctx.stroke();
  }

  // big wall clock (hands move when flipped)
  ctx.fillStyle = p.woodDark;
  ctx.beginPath(); ctx.arc(398, 128, 84, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = p.brass;
  ctx.beginPath(); ctx.arc(398, 128, 76, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = p.paper;
  ctx.beginPath(); ctx.arc(398, 128, 68, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = p.ink;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const numerals = ['XII', 'III', 'VI', 'IX'];
  numerals.forEach((n, i) => {
    const a = (i / 4) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(n, 398 + Math.cos(a) * 52, 128 + Math.sin(a) * 52);
  });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(398 + Math.cos(a) * 62, 128 + Math.sin(a) * 62, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  const hourA = F('clockface') ? -0.5 : -2.35;   // ~5:00 vs ~11:55
  const minA = F('clockface') ? 2.6 : -0.12;
  ctx.strokeStyle = p.ink; ctx.lineCap = 'round';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(398, 128);
  ctx.lineTo(398 + Math.sin(hourA) * 36, 128 - Math.cos(hourA) * 36); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(398, 128);
  ctx.lineTo(398 + Math.sin(minA) * 54, 128 - Math.cos(minA) * 54); ctx.stroke();
  ctx.fillStyle = p.brassDark;
  ctx.beginPath(); ctx.arc(398, 128, 7, 0, Math.PI * 2); ctx.fill();

  // pendulum clock body under the big clock
  ctx.fillStyle = p.wood; rr(ctx, 232, 196, 60, 150, 8); ctx.fill();
  ctx.fillStyle = 'rgba(20,16,34,0.85)'; rr(ctx, 242, 208, 40, 124, 6); ctx.fill();
  const swing = Math.sin(t / 620) * 0.16;
  ctx.save();
  ctx.translate(262, 216); ctx.rotate(swing);
  ctx.strokeStyle = p.brass; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 84); ctx.stroke();
  ctx.fillStyle = p.brass;
  if (F('pendulum')) {
    ctx.save(); ctx.translate(0, 96); ctx.rotate(Math.PI / 4);
    ctx.fillRect(-15, -15, 30, 30); ctx.restore();
  } else {
    ctx.beginPath(); ctx.arc(0, 96, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = p.brassDark;
    ctx.beginPath(); ctx.arc(0, 96, 10, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // hanging gears top-right (one turns copper)
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(540, 0); ctx.lineTo(540, 52); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(486, 0); ctx.lineTo(486, 30); ctx.stroke();
  gear(ctx, 486, 62, 26, 10, p.brassDark, p.wall2, t / 9000);
  gear(ctx, 540, 96, 36, 12, F('gear') ? p.copper : p.brass,
       F('gear') ? '#8a4630' : p.brassDark, -t / 12000);

  // shelf with books + jars (one book changes colour)
  ctx.fillStyle = p.wood; ctx.fillRect(466, 238, 128, 10);
  ctx.fillStyle = p.woodDark;
  ctx.fillRect(474, 248, 8, 16); ctx.fillRect(578, 248, 8, 16);
  const bookCols = ['#7a3b3b', '#3b5a7a', '#4a7a4f', '#7a5a2e', '#5a3b7a'];
  bookCols.forEach((c, i) => {
    ctx.fillStyle = (i === 2 && F('book')) ? '#d98a2e' : c;
    const bw = 17, bh = 44 - (i % 3) * 5;
    rr(ctx, 472 + i * 20, 238 - bh, bw, bh, 2); ctx.fill();
    ctx.fillStyle = 'rgba(232,220,192,0.75)';
    ctx.fillRect(472 + i * 20 + 3, 238 - bh + 6, bw - 6, 3);
  });
  // jar of screws
  ctx.fillStyle = 'rgba(190,220,235,0.35)';
  rr(ctx, 574, 202, 20, 36, 5); ctx.fill();
  ctx.fillStyle = p.brassDark; ctx.fillRect(572, 196, 24, 8);
  ctx.fillStyle = p.brass;
  ctx.beginPath(); ctx.arc(580, 226, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(588, 218, 3.4, 0, Math.PI * 2); ctx.fill();

  // key hooks (one key vanishes)
  ctx.fillStyle = p.wood; rr(ctx, 28, 248, 74, 12, 4); ctx.fill();
  const drawKey = (x, y, s) => {
    ctx.strokeStyle = p.brass; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y, 9 * s, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y + 9 * s); ctx.lineTo(x, y + 30 * s); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y + 22 * s); ctx.lineTo(x + 9 * s, y + 22 * s);
    ctx.moveTo(x, y + 30 * s); ctx.lineTo(x + 9 * s, y + 30 * s);
    ctx.stroke();
  };
  if (!F('key')) drawKey(52, 272, 1);
  drawKey(82, 272, 0.85);

  // pegboard with tools (hammer swaps sides; owl sits below)
  ctx.fillStyle = '#3d2c1e'; rr(ctx, 28, 300, 176, 140, 8); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  for (let px = 44; px < 196; px += 18)
    for (let py = 316; py < 430; py += 18) {
      ctx.beginPath(); ctx.arc(px, py, 2, 0, Math.PI * 2); ctx.fill();
    }
  const hammerX = F('hammer') ? 176 : 150;
  const wrenchX = F('hammer') ? 150 : 176;
  // hammer
  ctx.strokeStyle = p.wood; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hammerX, 356); ctx.lineTo(hammerX, 402); ctx.stroke();
  ctx.fillStyle = '#9aa3ad'; rr(ctx, hammerX - 17, 332, 34, 18, 4); ctx.fill();
  // wrench
  ctx.strokeStyle = '#9aa3ad'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(wrenchX, 348); ctx.lineTo(wrenchX, 400); ctx.stroke();
  ctx.beginPath(); ctx.arc(wrenchX, 340, 10, 0.7, 5.4); ctx.stroke();
  // screwdrivers
  for (const [sx, c] of [[56, p.red], [80, p.accent], [104, p.brass]]) {
    ctx.strokeStyle = '#c8ccd2'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(sx, 368); ctx.lineTo(sx, 402); ctx.stroke();
    ctx.fillStyle = c; rr(ctx, sx - 6, 332, 12, 38, 5); ctx.fill();
  }
  // owl figurine on a perch (eyes close when flipped)
  ctx.strokeStyle = p.wood; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(58, 392); ctx.lineTo(118, 392); ctx.stroke();
  ctx.fillStyle = '#8a6a4a';
  ctx.beginPath(); ctx.ellipse(88, 362, 24, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a8845e';
  ctx.beginPath(); ctx.ellipse(88, 372, 15, 19, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6a4a';
  ctx.beginPath();
  ctx.moveTo(68, 340); ctx.lineTo(76, 324); ctx.lineTo(84, 338);
  ctx.moveTo(92, 338); ctx.lineTo(100, 324); ctx.lineTo(108, 340);
  ctx.closePath(); ctx.fill();
  if (F('owl')) {
    ctx.strokeStyle = p.ink; ctx.lineWidth = 3;
    for (const ex of [79, 97]) {
      ctx.beginPath(); ctx.arc(ex, 354, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    }
    ctx.fillStyle = p.ink; ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('z', 116, 336); ctx.fillText('z', 126, 322);
  } else {
    for (const ex of [79, 97]) {
      ctx.fillStyle = '#fff6dd';
      ctx.beginPath(); ctx.arc(ex, 354, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = p.ink;
      ctx.beginPath(); ctx.arc(ex, 355, 3.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.fillStyle = p.brass;
  ctx.beginPath();
  ctx.moveTo(83, 363); ctx.lineTo(93, 363); ctx.lineTo(88, 370);
  ctx.closePath(); ctx.fill();

  // workbench
  ctx.fillStyle = p.wood; rr(ctx, 196, 452, 392, 20, 4); ctx.fill();
  ctx.fillStyle = p.woodDark;
  ctx.fillRect(210, 472, 16, 62); ctx.fillRect(556, 472, 16, 62);
  ctx.fillRect(196, 470, 392, 10);
  // drawer fronts
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  rr(ctx, 246, 484, 120, 36, 4); ctx.stroke();
  rr(ctx, 396, 484, 120, 36, 4); ctx.stroke();
  ctx.fillStyle = p.brass;
  ctx.beginPath(); ctx.arc(306, 502, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(456, 502, 5, 0, Math.PI * 2); ctx.fill();

  // hourglass (sand runs down)
  ctx.fillStyle = p.woodDark;
  ctx.fillRect(196, 388, 40, 8); ctx.fillRect(196, 446, 40, 8);
  ctx.fillStyle = 'rgba(200,228,240,0.4)';
  ctx.beginPath();
  ctx.moveTo(202, 396); ctx.lineTo(230, 396); ctx.lineTo(219, 421);
  ctx.lineTo(230, 446); ctx.lineTo(202, 446); ctx.lineTo(213, 421);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8c87a';
  if (F('hourglass')) {
    ctx.beginPath();
    ctx.moveTo(206, 446); ctx.lineTo(226, 446); ctx.lineTo(216, 430);
    ctx.closePath(); ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(205, 398); ctx.lineTo(227, 398); ctx.lineTo(216, 416);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(210, 446); ctx.lineTo(222, 446); ctx.lineTo(216, 438);
    ctx.closePath(); ctx.fill();
  }

  // oil lamp (glow dies when flipped)
  if (!F('lamp')) {
    const glow = ctx.createRadialGradient(318, 372, 6, 318, 372, 86);
    glow.addColorStop(0, 'rgba(255,217,138,0.55)');
    glow.addColorStop(1, 'rgba(255,217,138,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(318, 372, 86, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = p.brassDark;
  ctx.beginPath(); ctx.ellipse(318, 446, 26, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(310, 404, 16, 40);
  ctx.fillStyle = F('lamp') ? 'rgba(160,170,180,0.5)' : 'rgba(255,224,150,0.85)';
  ctx.beginPath();
  ctx.moveTo(306, 404); ctx.quadraticCurveTo(318, 344, 330, 404);
  ctx.closePath(); ctx.fill();
  if (!F('lamp')) {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.ellipse(318, 386, 6, 13, 0, 0, Math.PI * 2); ctx.fill();
  }

  // pocket watches on the bench (one goes missing)
  const pocketWatch = (x, y) => {
    ctx.strokeStyle = p.brass; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y - 24, 6, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = p.brass;
    ctx.beginPath(); ctx.arc(x, y, 19, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = p.paper;
    ctx.beginPath(); ctx.arc(x, y, 14.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = p.ink; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 4, y - 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 3); ctx.stroke();
  };
  pocketWatch(372, 448);
  if (!F('watch')) pocketWatch(408, 452);
  gear(ctx, 352, 436, 15, 9, p.brassDark, p.woodDark, 0.5);

  // teapot (steam stops when flipped)
  ctx.fillStyle = '#4a6a7a';
  ctx.beginPath(); ctx.ellipse(428, 428, 30, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(402, 420); ctx.quadraticCurveTo(382, 410, 388, 398);
  ctx.quadraticCurveTo(400, 404, 406, 414); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4a6a7a'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(458, 426, 13, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = p.brass;
  ctx.beginPath(); ctx.arc(428, 402, 6, 0, Math.PI * 2); ctx.fill();
  if (!F('teapot')) {
    ctx.strokeStyle = 'rgba(240,246,250,0.85)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const dx of [-8, 4]) {
      ctx.beginPath();
      ctx.moveTo(388 + dx, 392);
      ctx.bezierCurveTo(380 + dx, 378, 396 + dx, 370, 388 + dx, 354);
      ctx.stroke();
    }
  }

  // candle (flame dies when flipped)
  if (!F('candle')) {
    const glow = ctx.createRadialGradient(492, 378, 4, 492, 378, 64);
    glow.addColorStop(0, 'rgba(255,205,110,0.6)');
    glow.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(492, 378, 64, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = p.brassDark;
  ctx.beginPath(); ctx.ellipse(492, 450, 22, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#efe3c8'; rr(ctx, 482, 392, 20, 56, 4); ctx.fill();
  ctx.fillStyle = '#e2d2ae';
  ctx.beginPath(); ctx.ellipse(492, 394, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
  if (!F('candle')) {
    const flick = Math.sin(t / 90) * 1.6;
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.ellipse(492 + flick, 378, 7, 14, flick / 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff0bc';
    ctx.beginPath();
    ctx.ellipse(492 + flick, 382, 3.4, 7.5, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(200,205,215,0.7)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(492, 388);
    ctx.bezierCurveTo(486, 376, 498, 368, 492, 356);
    ctx.stroke();
  }

  // scattered gears + screws on the bench
  gear(ctx, 262, 440, 17, 10, p.brass, p.woodDark, 0.2);
  gear(ctx, 292, 448, 12, 8, p.copper, p.woodDark, 0.9);
  gear(ctx, 536, 440, 16, 11, p.brassDark, p.woodDark, 0.4);
  ctx.fillStyle = '#c8ccd2';
  for (const [sx, sy] of [[330, 452], [452, 452], [514, 454]]) {
    ctx.beginPath(); ctx.arc(sx, sy, 3.4, 0, Math.PI * 2); ctx.fill();
  }

  // cat asleep on the floor (wanders off when flipped)
  if (!F('cat')) {
    ctx.fillStyle = '#3a3f4a';
    ctx.beginPath(); ctx.ellipse(128, 510, 46, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(88, 498, 19, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(74, 486); ctx.lineTo(78, 470); ctx.lineTo(88, 482);
    ctx.moveTo(92, 482); ctx.lineTo(102, 470); ctx.lineTo(104, 488);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3a3f4a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(170, 516);
    ctx.quadraticCurveTo(196, 508, 192, 488);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(240,240,245,0.75)'; ctx.lineWidth = 2.6;
    for (const ex of [80, 96]) {
      ctx.beginPath(); ctx.arc(ex, 498, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(240,240,245,0.8)';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText('z', 66, 472); ctx.fillText('z', 56, 458);
  }

  // warm vignette
  const vig = ctx.createRadialGradient(302, 280, 240, 302, 280, 520);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(8,6,18,0.42)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}
