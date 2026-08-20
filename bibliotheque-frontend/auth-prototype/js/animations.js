/**
 * Animations de la scène "bibliothèque" :
 *  - génération des rayonnages décoratifs (une seule fois, DOM statique)
 *  - parallax doux des plans au curseur (requestAnimationFrame + lerp)
 *  - un livre glisse légèrement quand le curseur s'en approche
 * Désactivé si prefers-reduced-motion ou si périphérique tactile.
 */
(function () {
  'use strict';

  var scene = document.querySelector('.auth-scene');
  if (!scene) return;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarsePointer = window.matchMedia('(pointer: coarse)').matches;

  var BOOK_COLORS = [
    '#2A3850', '#33455F', '#233042', '#3E5170', '#1F2B3B',
    '#5A5F68', '#70757E', '#4A4F58', '#878C94',
    '#8A7350', '#A08A63', '#77613F',
    '#6E3B33', '#7E4A3F', '#8C5B4E',
    '#2E4A48', '#3B5C59', '#42645E'
  ];

  // --- Rayonnages ---
  function buildShelves() {
    var shelves = [
      { cls: 'shelf--back', rows: [2], n: 26, h: [56, 88], w: [12, 22] },
      { cls: 'shelf--mid', rows: [2, 1], n: 22, h: [72, 108], w: [14, 26] },
      { cls: 'shelf--front', rows: [2, 1, 0], n: 18, h: [88, 130], w: [16, 34] }
    ];

    shelves.forEach(function (shelf) {
      var el = document.createElement('div');
      el.className = 'auth-scene__shelf ' + shelf.cls;
      el.dataset.depth = shelf.cls === 'shelf--back' ? '0.4'
        : shelf.cls === 'shelf--mid' ? '0.55' : '0.75';

      shelf.rows.forEach(function (level) {
        for (var i = 0; i < shelf.n; i++) {
          var book = document.createElement('div');
          book.className = 'auth-scene__book';
          var color = BOOK_COLORS[Math.floor(Math.random() * BOOK_COLORS.length)];
          var h = shelf.h[0] + Math.random() * (shelf.h[1] - shelf.h[0]);
          var w = shelf.w[0] + Math.random() * (shelf.w[1] - shelf.w[0]);
          book.style.setProperty('--c', color);
          book.style.setProperty('--h', Math.round(h) + 'px');
          book.style.setProperty('--w', Math.round(w) + 'px');
          book.style.marginBottom = level * 6 + 'px';

          if (Math.random() < 0.16) {
            book.classList.add(Math.random() < 0.5 ? 'book--lean' : 'book--lean-alt');
          }
          if (level === 0 && shelf.cls === 'shelf--front' && Math.random() < 0.3) {
            book.dataset.react = '1';
          }
          el.appendChild(book);
        }
      });

      scene.appendChild(el);
    });
  }

  // --- Parallax ---
  var layers = [];
  var tx = 0, ty = 0, cx = 0, cy = 0;
  var rafId = null;

  function startParallax() {
    layers = Array.prototype.slice.call(scene.querySelectorAll('[data-depth]'));

    window.addEventListener('mousemove', function (e) {
      tx = e.clientX / window.innerWidth - 0.5;
      ty = e.clientY / window.innerHeight - 0.5;
    }, { passive: true });

    var books = Array.prototype.slice.call(scene.querySelectorAll('.book[data-react]'));

    window.addEventListener('mousemove', function (e) {
      var x = e.clientX, y = e.clientY;
      books.forEach(function (book) {
        var r = book.getBoundingClientRect();
        var near = x > r.left - 70 && x < r.right + 70 && y > r.top - 60 && y < r.bottom + 60;
        book.classList.toggle('book--out', near);
      });
    }, { passive: true });

    function frame() {
      cx += (tx - cx) * 0.05;
      cy += (ty - cy) * 0.05;
      layers.forEach(function (layer) {
        var d = parseFloat(layer.dataset.depth);
        layer.style.transform =
          'translate3d(' + (cx * d * -26).toFixed(1) + 'px,' + (cy * d * -16).toFixed(1) + 'px,0)';
      });
      rafId = window.requestAnimationFrame(frame);
    }
    frame();
  }

  function init() {
    buildShelves();
    if (!reduceMotion && !coarsePointer) {
      startParallax();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();