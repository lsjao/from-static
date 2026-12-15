(function () {
  var W = 320, H = 200;
  var cv = document.getElementById('cv');
  var ctx = cv.getContext('2d');
  var slider = document.getElementById('t');
  var readout = document.getElementById('readout');

  // Draw a simple sunset scene once.
  var sc = document.createElement('canvas');
  sc.width = W; sc.height = H;
  var s = sc.getContext('2d');
  var sky = s.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#2b3a8c');
  sky.addColorStop(0.55, '#e0607e');
  sky.addColorStop(1, '#ffb347');
  s.fillStyle = sky; s.fillRect(0, 0, W, H);
  s.fillStyle = '#fff3c4';
  s.beginPath(); s.arc(220, 112, 30, 0, Math.PI * 2); s.fill();
  s.fillStyle = '#3b2a4a';
  s.beginPath(); s.moveTo(0, 150);
  s.bezierCurveTo(70, 105, 130, 150, 190, 130);
  s.bezierCurveTo(240, 115, 290, 140, W, 125);
  s.lineTo(W, H); s.lineTo(0, H); s.closePath(); s.fill();
  s.fillStyle = '#1c1530';
  s.beginPath(); s.moveTo(0, 175);
  s.bezierCurveTo(90, 150, 170, 190, W, 165);
  s.lineTo(W, H); s.lineTo(0, H); s.closePath(); s.fill();
  var scene = s.getImageData(0, 0, W, H).data;

  // Seeded Gaussian noise, so the static looks the same every time.
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var rand = rng(222);
  var noise = new Float32Array(W * H * 3);
  for (var i = 0; i < noise.length; i += 2) {
    var u = rand() || 1e-9, v = rand();
    var r = Math.sqrt(-2 * Math.log(u));
    noise[i] = 128 + 58 * r * Math.cos(2 * Math.PI * v);
    if (i + 1 < noise.length) noise[i + 1] = 128 + 58 * r * Math.sin(2 * Math.PI * v);
  }

  var img = ctx.createImageData(W, H);
  function draw(t) {
    var d = img.data, a = 1 - t, n = 0, p = 0;
    for (var k = 0; k < W * H; k++) {
      for (var c = 0; c < 3; c++) {
        var val = a * scene[p + c] + t * noise[n + c];
        d[p + c] = val < 0 ? 0 : val > 255 ? 255 : val;
      }
      d[p + 3] = 255; p += 4; n += 3;
    }
    ctx.putImageData(img, 0, 0);
    readout.textContent = 't = ' + t.toFixed(2);
  }

  slider.addEventListener('input', function () { stop(); draw(slider.value / 1000); });

  var raf = null;
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = null; } }
  function animateTo(target) {
    stop();
    var from = slider.value / 1000, t0 = null, dur = 3000 * Math.max(0.2, Math.abs(target - from));
    function step(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      var e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      var t = from + (target - from) * e;
      slider.value = Math.round(t * 1000);
      draw(t);
      raf = p < 1 ? requestAnimationFrame(step) : null;
    }
    raf = requestAnimationFrame(step);
  }
  document.getElementById('add').addEventListener('click', function () { animateTo(1); });
  document.getElementById('rem').addEventListener('click', function () { animateTo(0); });

  draw(0);
})();
