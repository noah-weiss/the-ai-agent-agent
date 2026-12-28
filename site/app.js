(function () {
  var panel = document.getElementById('panel');
  var nav = document.getElementById('nav');
  var ghost = document.getElementById('ghost');
  var spot = document.getElementById('spot');

  if (window.matchMedia('(pointer: fine)').matches) {
    document.addEventListener('mousemove', function (e) {
      spot.style.setProperty('--mx', e.clientX + 'px');
      spot.style.setProperty('--my', e.clientY + 'px');
    }, { passive: true });
  }

  var ghosts = { who: 'Agent', services: 'Services', clients: 'Clients', testimonials: 'Proof', contact: 'Talk' };
  var current = 'who';

  var panels = {};
  Array.prototype.forEach.call(panel.querySelectorAll('[data-panel]'), function (el) {
    panels[el.getAttribute('data-panel')] = el;
  });

  function setGhost(word) {
    if (ghost.textContent === word) return;
    ghost.classList.add('swap');
    setTimeout(function () {
      ghost.textContent = word;
      ghost.classList.remove('swap');
    }, 180);
  }

  function show(section) {
    if (!panels[section]) section = 'who';
    current = section;
    panel.classList.toggle('wide', section === 'services');
    panel.classList.toggle('who', section === 'who');
    panel.classList.toggle('proof', section === 'testimonials');

    Object.keys(panels).forEach(function (key) {
      var el = panels[key];
      if (key === section) {
        el.hidden = false;
        el.classList.remove('rise');
        void el.offsetWidth;
        el.classList.add('rise');
      } else {
        el.hidden = true;
      }
    });

    setGhost(ghosts[section] || 'Agent');

    nav.querySelectorAll('button').forEach(function (btn) {
      var isActive = btn.getAttribute('data-section') === section;
      btn.classList.toggle('active', isActive);
      if (isActive) {
        btn.setAttribute('aria-current', 'true');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    if (window.matchMedia('(max-width: 899px)').matches && section !== 'who') {
      setTimeout(function () {
        panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 40);
    }

    var nextHash = section === 'who' ? '' : '#' + section;
    if ((location.hash || '') !== nextHash) {
      history.replaceState(null, '', nextHash || location.pathname);
    }
  }

  nav.querySelectorAll('button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      show(btn.getAttribute('data-section'));
    });
    btn.addEventListener('mouseenter', function () {
      setGhost(btn.getAttribute('data-ghost'));
    });
    btn.addEventListener('mouseleave', function () {
      setGhost(ghosts[current]);
    });
  });

  document.querySelectorAll('[data-goto]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      show(el.getAttribute('data-goto'));
    });
  });

  document.getElementById('logoBtn').addEventListener('click', function (e) {
    e.preventDefault();
    show('who');
    if (window.matchMedia('(max-width: 899px)').matches) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  function sectionFromHash() {
    var hash = (location.hash || '').replace('#', '');
    return panels[hash] ? hash : 'who';
  }

  window.addEventListener('hashchange', function () {
    show(sectionFromHash());
  });

  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    var order = ['who', 'services', 'clients', 'testimonials', 'contact'];
    var i = order.indexOf(current);
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      show(order[Math.min(order.length - 1, i + 1)]);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      show(order[Math.max(0, i - 1)]);
    } else if (e.key === 'Escape' || e.key === '0') {
      show('who');
    } else if (e.key >= '1' && e.key <= '4') {
      show(order[Number(e.key)]);
    }
  });

  show(sectionFromHash());
})();
