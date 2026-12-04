// CartPole-v1 en el navegador: la física de Gymnasium y el Q-Learning tabular del notebook (10 bins por
// variable, mismos límites, α = 0.1, γ = 0.99, castigo de -100 al caer). Entrena al instante y juega sin explorar.
const N = 10, LIM = [4.8, 3, 0.418, 10];

function paso([x, v, t, w], a) {
  const f = a ? 10 : -10, cos = Math.cos(t), sin = Math.sin(t);
  const temp = (f + 0.05 * w * w * sin) / 1.1;
  const tacc = (9.8 * sin - cos * temp) / (0.5 * (4 / 3 - 0.1 * cos * cos / 1.1));
  return [x + 0.02 * v, v + 0.02 * (temp - 0.05 * tacc * cos / 1.1), t + 0.02 * w, w + 0.02 * tacc];
}
const cae = ([x, , t]) => Math.abs(x) > 2.4 || Math.abs(t) > 12 * Math.PI / 180;
const inicio = () => Array.from({ length: 4 }, () => Math.random() * 0.1 - 0.05);
const celda = s => s.map((v, i) => Math.min(N - 1, Math.max(0, Math.floor((v + LIM[i]) / (2 * LIM[i]) * N))));
const indice = s => celda(s).reduce((i, b) => i * N + b, 0) * 2;

function entrenar(episodios) {
  const q = Float32Array.from({ length: N ** 4 * 2 }, () => Math.random() * 0.2 - 0.1);
  const vistos = new Set(), recompensas = [];
  for (let e = 0, eps = 1; e < episodios; e++, eps = Math.max(0.05, eps - 0.95 / (episodios * 0.8))) {
    let s = inicio(), i = indice(s), total = 0;
    for (let fin = false; !fin; total++) {
      const a = Math.random() < eps ? +(Math.random() < 0.5) : +(q[i + 1] > q[i]);
      const s2 = paso(s, a), j = indice(s2), cayo = cae(s2);
      fin = cayo || total + 1 >= 500;
      const objetivo = cayo && total < 499 ? -100 : 1 + 0.99 * Math.max(q[j], q[j + 1]);
      q[i + a] += 0.1 * (objetivo - q[i + a]);
      vistos.add(i);
      s = s2; i = j;
    }
    recompensas.push(total);
  }
  const ultimas = recompensas.slice(-100);
  return { q, vistos: vistos.size, media: ultimas.length ? ultimas.reduce((a, b) => a + b) / ultimas.length : 0 };
}

export default function (div) {
  div.className = 'cartpole';
  div.innerHTML = `<canvas width="1280" height="440"></canvas>
    <p><label>Episodios de entrenamiento <input type="range" min="0" max="4000" step="200" value="2000"> <output>2000</output></label>
    <button>Reentrenar</button></p><p class="resumen"></p>`;
  const [lienzo, rango, salida, boton, resumen] = div.querySelectorAll('canvas, input, output, button, .resumen');
  const c = lienzo.getContext('2d'), css = v => getComputedStyle(div).getPropertyValue(v);
  c.scale(2, 2);
  let agente, s, pasos, partida, pausa;

  const nueva = () => { s = inicio(); pasos = 0; pausa = 0; partida++; };
  const preparar = () => {
    agente = entrenar(+rango.value);
    partida = 0;
    nueva();
  };
  rango.oninput = () => salida.value = rango.value;
  rango.onchange = boton.onclick = preparar;
  preparar();

  const reloj = setInterval(() => {
    if (!div.isConnected) return clearInterval(reloj);
    if (pausa && !--pausa) nueva();
    else if (!pausa) {
      const i = indice(s);
      s = paso(s, +(agente.q[i + 1] > agente.q[i]));
      if (cae(s) || ++pasos >= 500) pausa = 60;
    }
    dibujar();
  }, 20);

  function dibujar() {
    const W = 640, k = W / 5.6, y = 160, cx = W / 2 + s[0] * k, caido = pausa && pasos < 500;
    c.clearRect(0, 0, W, 220);
    c.lineCap = 'round';
    // Vía de ±2.4 y fronteras de los bins de posición: el rango ±4.8 deja solo 6 de los 10 dentro de la vía.
    c.strokeStyle = c.fillStyle = css('--suave');
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(W / 2 - 2.4 * k, y + 15); c.lineTo(W / 2 + 2.4 * k, y + 15); c.stroke();
    c.lineWidth = 1;
    for (let b = 0; b <= N; b++) {
      const x = -4.8 + 0.96 * b;
      if (Math.abs(x) < 2.4) { c.beginPath(); c.moveTo(W / 2 + x * k, y + 10); c.lineTo(W / 2 + x * k, y + 20); c.stroke(); }
    }
    c.font = '12px system-ui';
    c.fillText(`Partida ${partida} · paso ${pasos}${pausa ? (caido ? ' · se ha caído' : ' · ¡500 pasos!') : ''}`, 12, 22);
    c.fillText(`Estado discreto (x, ẋ, θ, θ̇) = (${celda(s)})`, 12, 40);
    c.fillStyle = css('--texto');
    c.fillRect(cx - 25, y - 15, 50, 30);
    c.strokeStyle = css(caido ? '--nb-out' : '--acento');
    c.lineWidth = 8;
    c.beginPath(); c.moveTo(cx, y - 15); c.lineTo(cx + Math.sin(s[2]) * k, y - 15 - Math.cos(s[2]) * k); c.stroke();
    resumen.textContent = `Media de las últimas 100 partidas de entrenamiento: ${agente.media.toFixed(1)} pasos · ` +
      `estados visitados: ${agente.vistos.toLocaleString('es')} de 10.000.`;
  }
}
