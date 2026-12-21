import { writeFileSync } from 'node:fs';
const D = process.argv[2];
const f = n => Math.round(n * 10) / 10;
const svg = body => `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
<g fill="none" stroke="#000" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
${body.trim()}
</g>
</svg>
`;
const put = (p, b) => writeFileSync(`${D}/${p}`, svg(b));

function estrela(cx, cy, R, r) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r : R;
    pts.push(`${f(cx + rr * Math.cos(a))},${f(cy + rr * Math.sin(a))}`);
  }
  return `<polygon points="${pts.join(' ')}"/>`;
}
function raios(cx, cy, r1, r2, n = 8) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = i * 2 * Math.PI / n;
    d += `M${f(cx + r1 * Math.cos(a))} ${f(cy + r1 * Math.sin(a))} L${f(cx + r2 * Math.cos(a))} ${f(cy + r2 * Math.sin(a))} `;
  }
  return `<path d="${d.trim()}"/>`;
}
function flor(cx, cy, r0, R, n = 6, giro = 0) {
  let d = '';
  const P = (rad, a) => `${f(cx + rad * Math.cos(a))} ${f(cy + rad * Math.sin(a))}`;
  for (let i = 0; i < n; i++) {
    const a = giro + i * 2 * Math.PI / n, h = Math.PI / n * 0.8;
    d += `M${P(r0, a - h)} Q${P(R * 0.95, a - h * 1.4)} ${P(R, a)} Q${P(R * 0.95, a + h * 1.4)} ${P(r0, a + h)} `;
  }
  return `<circle cx="${cx}" cy="${cy}" r="${r0}"/><path d="${d.trim()}"/>`;
}
const olho = (x, y, r = 12) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#000" stroke="none"/>`;

// ---------- ANIMAIS ----------
put('animais/gatinho.svg', `<g transform="translate(0 -22)">
<circle cx="400" cy="230" r="110"/>
<path d="M329 146 L300 60 L372 124"/><path d="M428 124 L500 60 L471 146"/>
<ellipse cx="400" cy="455" rx="140" ry="115"/>
${olho(360, 215)}${olho(440, 215)}
<path d="M390 250 L410 250 L400 262 Z" fill="#000"/>
<path d="M400 262 Q385 285 370 272 M400 262 Q415 285 430 272"/>
<path d="M330 255 L265 243 M330 272 L265 282 M470 255 L535 243 M470 272 L535 282"/>
<path d="M538 460 Q655 460 625 340"/>
<path d="M325 555 Q345 530 365 560 M435 560 Q455 530 475 555"/></g>`);

put('animais/cachorro.svg', `
<circle cx="400" cy="250" r="120"/>
<path d="M296 190 Q215 170 240 330 Q275 350 287 291"/><path d="M504 190 Q585 170 560 330 Q525 350 513 291"/>
${olho(355, 230, 13)}${olho(445, 230, 13)}
<ellipse cx="400" cy="305" rx="58" ry="42"/>
<ellipse cx="400" cy="288" rx="18" ry="12" fill="#000"/>
<path d="M400 300 L400 318 M400 318 Q382 336 366 322 M400 318 Q418 336 434 322"/>
<path d="M331 348 Q260 420 300 560 L500 560 Q540 420 469 348"/>
<path d="M370 560 L370 495 M430 560 L430 495"/>
<ellipse cx="455" cy="455" rx="26" ry="20"/>
<path d="M512 480 Q595 470 605 390"/>`);

put('animais/peixe.svg', `
<ellipse cx="360" cy="300" rx="190" ry="120"/>
<path d="M545 270 L680 190 L680 410 L545 330"/>
<circle cx="250" cy="270" r="24"/>${olho(256, 270, 10)}
<path d="M178 322 Q195 334 212 322"/>
<path d="M300 186 Q360 95 440 191"/>
<path d="M300 232 Q332 300 300 368"/>
<path d="M385 250 Q412 280 385 310 M455 262 Q480 292 455 322 M385 320 Q412 350 385 380"/>
<circle cx="120" cy="175" r="18"/><circle cx="92" cy="118" r="12"/><circle cx="135" cy="75" r="9"/>`);

// ---------- BICHINHOS ----------
put('bichinhos/borboleta.svg', `
<ellipse cx="400" cy="330" rx="22" ry="115"/>
<circle cx="400" cy="175" r="34"/>
<path d="M388 143 Q360 85 330 72"/><circle cx="324" cy="68" r="10"/>
<path d="M412 143 Q440 85 470 72"/><circle cx="476" cy="68" r="10"/>
${olho(388, 172, 6)}${olho(412, 172, 6)}
<path d="M378 260 Q250 110 150 160 Q100 250 200 320 Q300 340 378 320"/>
<path d="M422 260 Q550 110 650 160 Q700 250 600 320 Q500 340 422 320"/>
<path d="M378 345 Q250 340 220 420 Q230 500 320 480 Q370 455 380 400"/>
<path d="M422 345 Q550 340 580 420 Q570 500 480 480 Q430 455 420 400"/>
<circle cx="240" cy="225" r="32"/><circle cx="560" cy="225" r="32"/>
<circle cx="300" cy="425" r="22"/><circle cx="500" cy="425" r="22"/>`);

put('bichinhos/joaninha.svg', `
<circle cx="400" cy="330" r="180"/>
<path d="M330 164 A72 72 0 1 1 470 164"/>
<circle cx="372" cy="120" r="14"/><circle cx="428" cy="120" r="14"/>
<path d="M375 80 Q350 32 320 30 M425 80 Q450 32 480 30"/>
<circle cx="318" cy="30" r="8" fill="#000"/><circle cx="482" cy="30" r="8" fill="#000"/>
<path d="M400 164 L400 510"/>
<circle cx="310" cy="265" r="28"/><circle cx="490" cy="265" r="28"/>
<circle cx="300" cy="385" r="28"/><circle cx="500" cy="385" r="28"/>
<circle cx="355" cy="465" r="24"/><circle cx="445" cy="465" r="24"/>
<path d="M223 300 L175 280 M223 360 L172 372 M250 430 L205 462"/>
<path d="M577 300 L625 280 M577 360 L628 372 M550 430 L595 462"/>`);

put('bichinhos/caracol.svg', `
<circle cx="430" cy="300" r="150"/>
<path d="M430 300 A30 30 0 0 1 490 300 A60 60 0 0 1 370 300 A90 90 0 0 1 550 300 A120 120 0 0 1 310 300"/>
<path d="M300 375 Q285 300 225 300 Q150 300 160 465 L640 465 Q690 465 665 430 L505 430"/>
<path d="M205 305 L180 215"/><circle cx="178" cy="200" r="15"/>${olho(178, 200, 6)}
<path d="M240 305 L252 220"/><circle cx="254" cy="205" r="15"/>${olho(254, 205, 6)}
<path d="M178 385 Q198 405 220 388"/>`);

put('bichinhos/abelha.svg', `
<ellipse cx="410" cy="330" rx="170" ry="115"/>
<path d="M360 220 Q340 330 360 440 M450 218 Q430 330 450 442 M520 242 Q505 330 520 418"/>
<circle cx="168" cy="310" r="70"/>
${olho(148, 292)}
<path d="M132 335 Q156 356 182 335"/>
<path d="M150 245 Q130 182 100 170"/><circle cx="94" cy="167" r="10"/>
<path d="M190 244 Q205 178 232 160"/><circle cx="238" cy="156" r="10"/>
<path d="M580 318 L632 330 L580 345"/>
<path d="M350 222 C270 80 400 60 405 215"/>
<path d="M415 215 C430 60 560 80 480 225"/>`);

// ---------- FADAS ----------
put('fadas/fada.svg', `
<circle cx="400" cy="170" r="60"/>
<path d="M342 190 Q300 85 400 82 Q500 85 458 190"/>
${estrela(400, 70, 22, 10)}
${olho(378, 170, 8)}${olho(422, 170, 8)}
<path d="M382 198 Q400 213 418 198"/>
<path d="M375 240 Q220 120 200 230 Q210 300 359 285"/>
<path d="M425 240 Q580 120 600 230 Q590 300 441 285"/>
<path d="M359 292 Q220 310 245 385 Q285 412 346 322"/>
<path d="M441 292 Q580 310 555 385 Q515 412 454 322"/>
<path d="M380 227 L290 470 Q400 500 510 470 L420 227"/>
<path d="M353 300 Q400 315 447 300"/>
<path d="M334 350 L282 400 M466 350 L520 302"/>
<path d="M520 302 L565 165"/>
${estrela(572, 140, 32, 14)}
<path d="M370 486 L370 560 L348 560 M430 486 L430 560 L452 560"/>`);

put('fadas/varinha.svg', `
${estrela(400, 230, 170, 75)}
<path d="M385 314 L385 555 Q400 572 415 555 L415 314"/>
${olho(365, 210, 11)}${olho(435, 210, 11)}
<path d="M368 252 Q400 278 432 252"/>
<path d="M150 110 L150 175 M118 142 L182 142"/>
<path d="M650 90 L650 145 M622 117 L678 117"/>
<path d="M620 440 L620 495 M592 467 L648 467"/>
<path d="M175 420 L175 465 M152 442 L198 442"/>
<circle cx="205" cy="320" r="12"/><circle cx="600" cy="305" r="10"/><circle cx="260" cy="510" r="9"/>`);

put('fadas/cogumelo.svg', `
<path d="M180 300 Q200 100 400 100 Q600 100 620 300 Z"/>
<path d="M300 300 L280 540 M500 300 L520 540"/>
<path d="M80 540 L720 540"/>
<path d="M360 540 L360 455 Q400 405 440 455 L440 540"/>
<circle cx="425" cy="497" r="6" fill="#000"/>
<circle cx="330" cy="395" r="25"/><path d="M305 395 L355 395 M330 370 L330 420"/>
<circle cx="470" cy="395" r="25"/><path d="M445 395 L495 395 M470 370 L470 420"/>
<circle cx="300" cy="200" r="30"/><circle cx="425" cy="160" r="26"/>
<circle cx="515" cy="235" r="30"/><circle cx="385" cy="255" r="22"/>
<path d="M130 540 L140 508 L150 540 L160 503 L170 540"/>
<path d="M620 540 L630 508 L640 540 L650 503 L660 540"/>`);

// ---------- PRINCESAS ----------
put('princesas/princesa.svg', `
<circle cx="400" cy="160" r="60"/>
<path d="M346 138 Q370 108 400 124 Q430 108 454 138"/>
<path d="M341 175 Q310 240 330 292 M459 175 Q490 240 470 292"/>
<path d="M352 124 L345 62 L375 86 L400 46 L425 86 L455 62 L448 124"/>
<circle cx="400" cy="88" r="8" fill="#000"/>
${olho(378, 165, 8)}${olho(422, 165, 8)}
<path d="M382 190 Q400 205 418 190"/>
<path d="M380 218 L360 320 L440 320 L420 218"/>
<path d="M360 320 Q250 450 220 550 L580 550 Q550 450 440 320"/>
<path d="M245 480 Q285 505 325 480 Q365 505 400 480 Q435 505 475 480 Q515 505 555 480"/>
<path d="M376 236 Q320 270 310 338 M424 236 Q480 270 490 338"/>
<circle cx="308" cy="352" r="13"/><circle cx="492" cy="352" r="13"/>`);

put('princesas/coroa.svg', `
<path d="M170 450 L130 170 L270 300 L400 110 L530 300 L670 170 L630 450 Z"/>
<path d="M160 380 L640 380"/>
<circle cx="280" cy="415" r="20"/><circle cx="400" cy="415" r="24"/><circle cx="520" cy="415" r="20"/>
<path d="M400 225 L428 268 L400 310 L372 268 Z"/>
<circle cx="130" cy="147" r="22"/><circle cx="400" cy="86" r="24"/><circle cx="670" cy="147" r="22"/>
<path d="M720 290 L720 340 M695 315 L745 315 M80 300 L80 350 M55 325 L105 325"/>`);

put('princesas/castelo.svg', `
<path d="M80 540 L720 540"/>
<path d="M250 540 L250 250 L290 250 L290 280 L330 280 L330 250 L370 250 L370 280 L430 280 L430 250 L470 250 L470 280 L510 280 L510 250 L550 250 L550 540"/>
<path d="M150 540 L150 220 M250 220 L250 250"/>
<path d="M140 220 L200 100 L260 220 Z"/>
<path d="M650 540 L650 220 M550 220 L550 250"/>
<path d="M540 220 L600 100 L660 220 Z"/>
<path d="M200 100 L200 58 L238 71 L200 84 M600 100 L600 58 L638 71 L600 84"/>
<path d="M350 540 L350 430 Q400 370 450 430 L450 540"/>
<path d="M185 335 L185 302 Q200 282 215 302 L215 335 Z M585 335 L585 302 Q600 282 615 302 L615 335 Z"/>
<circle cx="315" cy="345" r="22"/><circle cx="485" cy="345" r="22"/>`);

// ---------- PAISAGENS ----------
put('paisagens/casinha.svg', `
<path d="M60 540 L740 540"/>
<path d="M220 540 L220 320 L520 320 L520 540"/>
<path d="M190 320 L370 160 L550 320 Z"/>
<path d="M450 231 L450 160 L490 160 L490 267"/>
<circle cx="478" cy="122" r="15"/><circle cx="500" cy="84" r="19"/>
<path d="M330 540 L330 420 L410 420 L410 540"/><circle cx="395" cy="482" r="6" fill="#000"/>
<path d="M250 370 h60 v60 h-60 Z M280 370 V430 M250 400 H310"/>
<path d="M440 370 h55 v60 h-55 Z M467 370 V430 M440 400 H495"/>
<circle cx="640" cy="120" r="50"/>${raios(640, 120, 65, 95)}
<circle cx="120" cy="370" r="58"/>
<path d="M102 540 L102 425 M138 540 L138 425"/>`);

put('paisagens/montanhas.svg', `
<path d="M40 470 L230 180 L370 380 L500 220 L760 470"/>
<path d="M181 255 L205 275 L230 250 L255 275 L282 255"/>
<path d="M451 280 L475 300 L500 275 L530 302 L562 280"/>
<path d="M40 470 L760 470"/>
<ellipse cx="400" cy="535" rx="170" ry="38"/>
<circle cx="380" cy="150" r="45"/>
<path d="M560 120 Q575 105 590 120 Q605 105 620 120 M630 80 Q642 68 654 80 Q666 68 678 80"/>
<path d="M90 470 L125 395 L160 470 M640 470 L675 395 L710 470"/>`);

put('paisagens/jardim.svg', `
<path d="M60 540 L740 540"/>
${flor(300, 230, 45, 130)}
<path d="M300 275 Q288 420 300 540"/>
<path d="M294 430 Q225 380 195 425 Q240 465 293 450"/>
${flor(570, 350, 28, 80, 5, -Math.PI / 2)}
<path d="M570 378 Q580 460 570 540"/>
<path d="M574 470 Q630 440 655 470 Q620 500 576 490"/>
<circle cx="660" cy="105" r="45"/>${raios(660, 105, 58, 85)}
<path d="M120 540 L130 508 L140 540 L150 503 L160 540 M430 540 L440 510 L450 540 L460 505 L470 540"/>`);
console.log('ok');
