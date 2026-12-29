(async () => {
  const L = window.CarinoLiquid; if (!L) return;
  const PAL = { chrome: ['#f8f8ff', '#1a1a1c'], berry: ['#ffd2ea', '#8c2c63'], navy: ['#bfe0ff', '#1f2c6b'] };
  const heart = await L.make(document.getElementById('lq-heart'), { draw: L.heartDraw, w: 600, h: 660, c1: PAL.chrome[0], c2: PAL.chrome[1] });
  let word = null;
  const wc = document.getElementById('lq-word'), live = document.getElementById('word-live');
  async function setWord(on) {
    wc.hidden = !on; live.hidden = on;
    if (on && !word) word = await L.make(wc, { draw: L.wordDraw, w: 1400, h: 340, c1: cur[0], c2: cur[1] });
  }
  let cur = PAL.chrome;
  document.querySelectorAll('[data-pal]').forEach(b => b.addEventListener('click', () => {
    cur = PAL[b.dataset.pal];
    document.querySelectorAll('[data-pal]').forEach(x => x.setAttribute('aria-pressed', x === b));
    heart && heart.setColors(...cur); word && word.setColors(...cur);
  }));
  document.getElementById('lq-wordtoggle').addEventListener('change', e => setWord(e.target.checked));
})();
