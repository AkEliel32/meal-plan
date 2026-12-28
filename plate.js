// Draws a dish from its ingredients, seen from above. The same dish always looks the same.
function plate(dish) {
  let s = [...dish.name].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296), R = (a, b) => a + rnd() * (b - a);
  const has = k => k in dish.eat, out = [];
  // n pieces scattered around (cx, cy)
  const put = (n, cx, cy, r, f) => { for (let i = 0; i < n; i++) { const a = R(0, 6.283), d = Math.sqrt(rnd()) * r; out.push(`<g transform="translate(${(cx + Math.cos(a) * d).toFixed(1)} ${(cy + Math.sin(a) * d).toFixed(1)}) rotate(${R(0, 360).toFixed(0)})">${f(i)}</g>`); } };
  const blob = (cx, cy, r, c, c2) => out.push(`<ellipse cx="${cx}" cy="${cy + 3}" rx="${r}" ry="${r * .88}" fill="${c2}"/><ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * .88}" fill="${c}"/>`);
  const cube = (w, c, c2) => () => `<rect x="${-w / 2}" y="${-w / 2 + 3}" width="${w}" height="${w}" rx="5" fill="${c2}"/><rect x="${-w / 2}" y="${-w / 2}" width="${w}" height="${w}" rx="5" fill="${c}"/>`;
  const oval = (a, b, c) => () => `<ellipse rx="${a}" ry="${b}" fill="${c}"/>`;
  const saucy = has('onion') && has('oil') && has('tomato');

  if (has('tortilla')) out.push('<circle cx="150" cy="156" r="101" fill="#c98f45"/><circle cx="150" cy="152" r="101" fill="#f0cd8d"/>'), put(16, 150, 152, 88, oval(8, 5, '#d9a357'));
  if (has('quinoa')) blob(116, 160, 74, '#f1dfb4', '#d3b878'), put(150, 116, 160, 66, oval(3, 2.4, '#d9b873')), put(70, 116, 160, 64, oval(2.6, 2.2, '#fff6dc'));
  if (has('spaghetti')) { blob(150, 156, 96, '#cf5a24', '#98330f'); put(46, 150, 154, 58, () => `<path d="M-46 0C-24 ${R(-34, -8).toFixed(0)} 18 ${R(8, 36).toFixed(0)} 46 ${R(-10, 10).toFixed(0)}" fill="none" stroke="${rnd() > .5 ? '#f0a04b' : '#e27f30'}" stroke-width="5.500" stroke-linecap="round"/>`); }
  if (has('sweetpot')) put(19, 100, 168, 54, cube(25, '#f08a2c', '#b95a10'));
  if (has('potato')) put(17, 100, 172, 52, cube(25, '#f7dc83', '#c79c3a'));
  if (has('bread')) out.push('<path d="M62 118q38-34 76 0v74q-38 12-76 0z" fill="#8d4f1f"/><path d="M69 122q31-26 62 0v64q-31 9-62 0z" fill="#efd3a0"/>');
  if (saucy && !has('spaghetti')) blob(182, 142, 70, '#c9301c', '#8d1a0d'), put(14, 182, 142, 56, oval(8, 4, '#e55a34'));
  if (has('blackbean') && has('mince')) blob(160, 146, 74, '#8f2f17', '#5e1a0b');
  if (has('mixedveg')) put(16, 150, 156, 80, cube(10, '#f58a1f', '#bd5f0b')), put(18, 150, 156, 80, oval(6, 6, '#5fae3c')), put(16, 150, 156, 80, oval(6, 4, '#ffd23f'));
  if (has('mince')) put(64, has('quinoa') || has('sweetpot') ? 182 : 155, 142, 54, () => `<rect x="-7" y="-5" width="${R(10, 17).toFixed(0)}" height="10" rx="4" fill="${rnd() > .5 ? '#7c3a1d' : '#96502b'}"/>`);
  if (has('broccoli')) put(8, 150, 226, 42, () => '<path d="M-5 0h10l3 20h-16z" fill="#8cc152"/><g fill="#24702f"><circle cx="-10" r="10"/><circle cx="10" r="10"/><circle cy="-9" r="11"/></g><g fill="#3f9a44"><circle cx="-8" cy="-4" r="5"/><circle cx="6" cy="-10" r="5"/></g>');
  if (has('carrot')) put(10, 72, 116, 34, () => '<circle r="12" fill="#d96a0c"/><circle r="9" fill="#ff9a35"/><circle r="3" fill="#d96a0c"/>');
  if (has('edamame')) put(15, 206, 206, 34, oval(9, 6, '#8ccf4d'));
  if (has('corn')) put(48, 150, 150, 76, oval(5, 4, '#ffcb2e'));
  if (has('blackbean')) put(24, has('mince') ? 158 : 160, 158, 66, () => '<ellipse rx="8" ry="5.500" fill="#24121a"/><ellipse cx="-2" cy="-2" rx="3" ry="1.200" fill="#7b6570"/>');
  if (has('whitebean')) put(20, 178, 160, 56, oval(8, 5.5, '#f7e8c9'));
  if (has('chickpea')) put(16, 160, 170, 66, oval(7, 7, '#e2b65e'));
  if (has('lentil')) put(34, 176, 152, 60, oval(4, 3.4, '#5b3a1a'));
  if (has('pepper') && !saucy) put(12, 160, 128, 62, i => `<path d="M-20 0q20-14 40 0" fill="none" stroke="${['#d8281c', '#ffb81f', '#4d9f3a'][i % 3]}" stroke-width="8" stroke-linecap="round"/>`);
  if (has('thigh') || has('breast')) [[196, 106, -18], [214, 142, 8], [190, 172, 30]].forEach(([x, y, a]) => out.push(`<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-36" y="-12" width="72" height="32" rx="15" fill="#7a3a10"/><rect x="-36" y="-17" width="72" height="32" rx="15" fill="#dc8c3a"/><path d="M-16-12l-6 22M2-13l-6 24M20-12l-6 22" stroke="#8a4415" stroke-width="4.500" stroke-linecap="round"/></g>`));
  if (has('salmon')) out.push('<g transform="translate(192 134) rotate(-24)"><rect x="-56" y="-26" width="112" height="62" rx="24" fill="#b8472c"/><rect x="-56" y="-33" width="112" height="62" rx="24" fill="#ff8f6b"/><path d="M-34-29q14 27 0 54M-12-31q14 29 0 58M10-31q14 29 0 58M32-29q14 27 0 54" fill="none" stroke="#ffd0bb" stroke-width="4"/></g>');
  if (has('meatball')) [[150, 108], [196, 132], [112, 146], [158, 164], [198, 186], [118, 200]].forEach(([x, y]) => out.push(`<circle cx="${x}" cy="${y + 4}" r="23" fill="#4c1d0b"/><circle cx="${x}" cy="${y}" r="23" fill="#87401f"/><path d="M${x - 14} ${y - 8}q8-11 20-8" stroke="#c57a4c" stroke-width="5" fill="none" stroke-linecap="round"/>`));
  if (has('egg')) [[170, 108], [212, 156], [160, 184]].forEach(([x, y]) => out.push(`<path d="M${x - 30} ${y}q-4-28 26-28t34 20-8 34-36 10-16-36z" fill="#fffaf0"/><circle cx="${x + 2}" cy="${y}" r="13" fill="#ffb21c"/><circle cx="${x - 2}" cy="${y - 4}" r="4" fill="#ffe08a"/>`));
  if (has('avocado')) [0, 1, 2, 3].forEach(i => out.push(`<g transform="translate(${92 + i * 15} ${196 + i * 7}) rotate(${-34 + i * 5})"><path d="M0-30q24 28 0 60-9-30 0-60z" fill="#3d7a2a"/><path d="M1-25q18 25 0 50-6-25 0-50z" fill="#d4e58a"/></g>`));
  if (saucy) put(9, 160, 146, 70, () => '<path d="M0 0q7-9 14 0-7 7-14 0z" fill="#4c9b34"/>');

  return `<svg viewBox="0 0 300 300" role="img" aria-label="${dish.name}"><circle cx="150" cy="158" r="138" fill="#5a0b09" opacity=".35"/><circle cx="150" cy="150" r="138" fill="#fff"/><circle cx="150" cy="150" r="138" fill="none" stroke="#e7d5cf" stroke-width="2"/><circle cx="150" cy="152" r="112" fill="#f6e9e4"/><g>${out.join('')}</g></svg>`;
}
