// Turns each entry's Abstract / Coverage / Legislation panels into buttons that show and hide them.
document.documentElement.classList.add('js');
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.entry').forEach(function (entry) {
    var panels = entry.querySelectorAll('.panel');
    if (!panels.length) return;
    var bar = entry.querySelector('.toggles');
    if (!bar) { bar = document.createElement('div'); bar.className = 'toggles'; panels[0].before(bar); }
    panels.forEach(function (panel) {
      var items = panel.querySelectorAll('li').length;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = panel.dataset.label + (items ? ' (' + items + ')' : '');
      btn.setAttribute('aria-expanded', 'false');
      btn.addEventListener('click', function () {
        var open = panel.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      bar.appendChild(btn);
    });
  });
});

// Figure viewer: click a figure to see it full size. Arrows (or arrow keys) step through
// that paper's figures; click the background, the x, or press Esc to close.
function openFigures(links, start) {
  var n = start, many = links.length > 1;
  var box = document.createElement('div');
  box.className = 'lightbox';
  var dots = '';
  for (var i = 0; i < links.length; i++) dots += '<span></span>';
  box.innerHTML = '<button type="button" class="close" aria-label="Close">&times;</button>' +
    '<img alt=""><p></p>' +
    (many ? '<div class="pager"><button type="button" class="nav prev" aria-label="Previous figure">&#8249;</button>' +
      '<div class="dots">' + dots + '</div>' +
      '<button type="button" class="nav next" aria-label="Next figure">&#8250;</button></div>' : '');
  var img = box.querySelector('img'), cap = box.querySelector('p');
  function show() {
    img.src = links[n].href;
    var src = links[n].querySelector('img'); img.alt = src ? src.alt : '';
    var c = links[n].parentNode.querySelector('figcaption');
    cap.textContent = c ? c.textContent : '';
    box.querySelectorAll('.dots span').forEach(function (d, i) { d.className = i === n ? 'on' : ''; });
  }
  function step(d) { n = (n + d + links.length) % links.length; show(); }
  function close() { box.remove(); document.removeEventListener('keydown', key); }
  function key(k) { if (k.key === 'Escape') close(); if (k.key === 'ArrowRight') step(1); if (k.key === 'ArrowLeft') step(-1); }
  box.addEventListener('click', function (e) {
    if (e.target.closest('.prev')) return step(-1);
    if (e.target.closest('.next')) return step(1);
    if (e.target === img || e.target.closest('.pager')) return;
    close();
  });
  // Swipe left/right on phones and tablets to change figures
  var x0 = null, y0 = null;
  box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (x0 === null || !many) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
    x0 = null;
  });
  document.addEventListener('keydown', key);
  show();
  document.body.appendChild(box);
}
document.addEventListener('click', function (e) {
  var link = e.target.closest('.panel figure a');
  var thumb = e.target.closest('.thumb');
  if (!link && !thumb) return;
  e.preventDefault();
  var entry = (link || thumb).closest('.entry');
  var links = Array.prototype.slice.call(entry.querySelectorAll('.panel figure a'));
  openFigures(links, link ? links.indexOf(link) : 0);
});

// On the thumbnail layout, put the paper's first figure beside its title.
document.addEventListener('DOMContentLoaded', function () {
  if (!document.body.classList.contains('thumbs')) return;
  document.querySelectorAll('.entry').forEach(function (entry) {
    var figs = entry.querySelectorAll('.panel figure img');
    if (!figs.length) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'thumb';
    b.setAttribute('aria-label', 'View figures');
    b.innerHTML = '<img alt="" src="' + figs[0].getAttribute('src') + '">' + (figs.length > 1 ? '<span class="count">1 of ' + figs.length + '</span>' : '');
    entry.prepend(b);
  });
});
