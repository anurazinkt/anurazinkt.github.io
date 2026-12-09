/*
  Video ambient glow: a plain-JS port of the VideoAmbient React component.
  A tiny 64x36 canvas copies the video's frames and is blurred behind the
  player, like YouTube's ambient mode. The video must be a file on this site
  (a YouTube embed can't be copied onto a canvas).

  Usage:
  <div class="vamb" data-ambient data-blur="60" data-intensity="0.85">
    <video src="media/clip.mp4" poster="img/clip.jpg" controls playsinline preload="metadata"></video>
  </div>
*/
(function () {
  'use strict';
  document.querySelectorAll('[data-ambient]').forEach(function (box) {
    var video = box.querySelector('video');
    if (!video) return;
    var canvas = document.createElement('canvas');
    canvas.width = 64; canvas.height = 36;
    canvas.className = 'vamb-glow';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.filter = 'blur(' + (+box.dataset.blur || 60) + 'px)';
    canvas.style.opacity = box.dataset.intensity || 0.85;
    box.insertBefore(canvas, video);
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var raf = 0;

    function paint(src) { try { ctx.drawImage(src, 0, 0, 64, 36); } catch (e) { /* cross-origin: skip the glow */ } }
    // Before playback, glow from the poster so the effect shows at once.
    if (video.poster) { var img = new Image(); img.onload = function () { if (video.readyState < 2) paint(img); }; img.src = video.poster; }
    video.addEventListener('loadeddata', function () { paint(video); });
    video.addEventListener('seeked', function () { paint(video); });

    // Only run the loop while the video plays, instead of every frame forever.
    function loop() { paint(video); raf = requestAnimationFrame(loop); }
    video.addEventListener('play', function () { if (!raf) loop(); });
    ['pause', 'ended'].forEach(function (ev) { video.addEventListener(ev, function () { cancelAnimationFrame(raf); raf = 0; paint(video); }); });
  });
})();
