/* Uhr-Kachel (digital und analog) und Begrüßung */

function initUhr() {
  const ticks = $('ticks');
  for (let i = 0; i < 12; i++) {
    const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    l.setAttribute('y1', i % 3 ? -86 : -82);
    l.setAttribute('y2', -92);
    l.setAttribute('transform', `rotate(${i * 30})`);
    if (i % 3 === 0) l.setAttribute('stroke-width', 4);
    ticks.appendChild(l);
  }
  tickUhr();
  setInterval(tickUhr, 1000);
}

function tickUhr() {
  const n = new Date(), h = n.getHours(), m = n.getMinutes(), s = n.getSeconds();
  $('time').textContent = `${pad(h)}:${pad(m)}`;
  $('date').textContent = `${TAGE[n.getDay()]}, ${n.getDate()}. ${MONATE[n.getMonth()]} ${n.getFullYear()}`;
  $('hh').setAttribute('transform', `rotate(${(h % 12) * 30 + m / 2})`);
  $('mh').setAttribute('transform', `rotate(${m * 6 + s / 10})`);
  $('sh').setAttribute('transform', `rotate(${s * 6})`);
  $('greet').textContent = h < 11 ? 'Guten Morgen' : h < 17 ? 'Guten Tag' : h < 22 ? 'Guten Abend' : 'Gute Nacht';
}
