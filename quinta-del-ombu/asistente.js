/* Asistente de consultas embebido en la web. Responde con el motor de asistente-demos (POST /api/chat); no reserva. */
(function () {
  'use strict';
  // En la prueba local el mismo servidor atiende /api/chat; publicada, va al motor.
  var API = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? '/api/chat' : 'https://asistente-demos-gd.netlify.app/api/chat';
  var SLUG = 'quinta-del-ombu', TZ = 'America/Argentina/Buenos_Aires';
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var CLAVE = SLUG + ':chat:v1';

  var fab = document.getElementById('asis-fab'), panel = document.getElementById('asis'),
      lista = document.getElementById('asis-lista'), form = document.getElementById('asis-form'),
      campo = document.getElementById('asis-campo'), chips = document.getElementById('asis-chips'),
      teaser = document.getElementById('asis-teaser'), cerrar = document.getElementById('asis-x'),
      enviarBtn = document.getElementById('asis-enviar');
  if (!fab || !panel) return;

  function ahora() {
    var p = {};
    new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var f = p.year + '-' + p.month + '-' + p.day;
    return { fecha: f, hora: p.hour + ':' + p.minute, clave: f + 'T' + p.hour + ':' + p.minute };
  }
  function dow(f) { var a = f.split('-').map(Number); return new Date(Date.UTC(a[0], a[1] - 1, a[2])).getUTCDay(); }
  function sumar(f, n) { var a = f.split('-').map(Number); return new Date(Date.UTC(a[0], a[1] - 1, a[2] + n)).toISOString().slice(0, 10); }
  function textoHoy() { var a = ahora(), p = a.fecha.split('-'); return DIAS[dow(a.fecha)] + ' ' + Number(p[2]) + '/' + Number(p[1]) + '/' + p[0] + ', ' + a.hora + ' h'; }

  var estado = { msgs: [] };
  try { var g = JSON.parse(sessionStorage.getItem(CLAVE)); if (g && g.msgs) estado = g; } catch (e) {}
  function guardar() { try { sessionStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) {} }

  function visitante() {
    try {
      var v = localStorage.getItem(SLUG + ':visitante');
      if (!v) { v = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()); localStorage.setItem(SLUG + ':visitante', v); }
      return v;
    } catch (e) { return ''; }
  }

  function burbuja(rol, texto, clase) {
    var d = document.createElement('div');
    d.className = 'am ' + (rol === 'user' ? 'am-yo' : 'am-bot') + (clase ? ' ' + clase : '');
    d.textContent = texto; lista.appendChild(d); lista.scrollTop = lista.scrollHeight; return d;
  }
  function pintar() {
    lista.textContent = '';
    estado.msgs.forEach(function (m) { burbuja(m.role, m.text); });
    // Las preguntas frecuentes quedan a mano hasta que la persona escribe algo propio.
    chips.hidden = !!estado.libre;
    chips.querySelectorAll('button').forEach(function (b) { b.hidden = estado.msgs.some(function (m) { return m.text === b.getAttribute('data-q'); }); });
  }
  function bienvenida() {
    if (estado.msgs.length) return;
    estado.msgs.push({ role: 'model', text: '¡Hola! 👋 ¿Qué querés saber de la Quinta del Ombú?' });
    guardar();
  }

  var puntos = null;
  function escribiendo(on) {
    if (on && !puntos) {
      puntos = document.createElement('div'); puntos.className = 'am am-bot am-pts';
      puntos.setAttribute('aria-label', 'Escribiendo'); puntos.innerHTML = '<i></i><i></i><i></i>';
      lista.appendChild(puntos); lista.scrollTop = lista.scrollHeight;
    }
    if (!on && puntos) { puntos.remove(); puntos = null; }
  }
  var espera = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  function historial() {
    var t = [];
    estado.msgs.filter(function (m) { return m.text; }).slice(-40).forEach(function (m) {
      var rol = m.role === 'user' ? 'user' : 'model', p = t[t.length - 1];
      if (p && p.role === rol) p.text = (p.text + '\n' + m.text).slice(0, rol === 'user' ? 700 : 3000);
      else t.push({ role: rol, text: m.text.slice(0, rol === 'user' ? 700 : 3000) });
    });
    t = t.slice(-30);
    // La bienvenida es de la página: el servidor la ve como si la persona hubiera saludado, así no repite el saludo.
    if (t.length && t[0].role !== 'user') t.unshift({ role: 'user', text: 'Hola' });
    return t;
  }
  async function pedir(cuerpo) {
    var esperas = [2000, 4500], falla;
    for (var i = 0; i <= esperas.length; i++) {
      if (i) await espera(esperas[i - 1]);
      var ctl = new AbortController(), corte = setTimeout(function () { ctl.abort(); }, 45000);
      try {
        var r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: cuerpo, signal: ctl.signal });
        var d = await r.json().catch(function () { return {}; });
        if (r.ok && d.reply) return d.reply;
        falla = new Error(d.error || ('HTTP ' + r.status));
        if (!r.ok && [429, 500, 502, 503, 504].indexOf(r.status) < 0) break;
      } catch (e) { falla = e; } finally { clearTimeout(corte); }
    }
    throw falla;
  }

  var ocupado = false;
  async function enviar(texto) {
    texto = (texto || '').trim();
    if (!texto || ocupado) return;
    ocupado = true; enviarBtn.disabled = true; chips.hidden = true; estado.libre = true;
    estado.msgs.push({ role: 'user', text: texto.slice(0, 700) }); guardar(); burbuja('user', texto);
    campo.value = ''; ajustar();
    await espera(500); escribiendo(true);
    var reply;
    try {
      reply = await pedir(JSON.stringify({
        negocio: SLUG, visitante: visitante(), history: historial(), hoy: textoHoy()
      }));
    } catch (e) {
      escribiendo(false);
      burbuja('model', 'No me llegó la respuesta. Probá mandar el mensaje otra vez en unos segundos.', 'am-err');
      ocupado = false; enviarBtn.disabled = false; return;
    }
    var partes = reply.replace(/\[\[[^\]]*\]\]/g, '').replace(/\*\*?([^*]+)\*\*?/g, '$1').split(/\n\s*\n/).map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 4);
    for (var i = 0; i < partes.length; i++) {
      if (i) await espera(Math.min(1400, 400 + partes[i].length * 12));
      escribiendo(false); estado.msgs.push({ role: 'model', text: partes[i] }); burbuja('model', partes[i]);
      if (i < partes.length - 1) escribiendo(true);
    }
    escribiendo(false);
    guardar(); ocupado = false; enviarBtn.disabled = false; campo.focus({ preventScroll: true });
  }

  // Pregunta frecuente: respuesta fija escrita en la página, sin llamar a la IA (no gasta saldo).
  async function frecuente(boton) {
    if (ocupado) return;
    ocupado = true; enviarBtn.disabled = true;
    var q = boton.getAttribute('data-q'), r = boton.getAttribute('data-r');
    boton.hidden = true;
    estado.msgs.push({ role: 'user', text: q }); burbuja('user', q);
    escribiendo(true); await espera(600); escribiendo(false);
    estado.msgs.push({ role: 'model', text: r }); burbuja('model', r);
    guardar(); ocupado = false; enviarBtn.disabled = false;
  }

  // En el celular el teclado tapa la mitad de la pantalla: el panel sigue el área realmente visible
  // para que el campo de escritura quede siempre arriba del teclado.
  var vv = window.visualViewport, chico = window.matchMedia('(max-width:560px)');
  function acomodar() {
    if (panel.hidden) return;
    if (!vv || !chico.matches) { panel.style.bottom = ''; panel.style.height = ''; panel.style.top = ''; document.documentElement.classList.remove('asis-teclado'); return; }
    var tapado = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
    var teclado = tapado > 120 || document.activeElement === campo;
    document.documentElement.classList.toggle('asis-teclado', teclado);
    panel.style.bottom = tapado + 'px';
    panel.style.height = vv.height + 'px';
    lista.scrollTop = lista.scrollHeight;
  }
  if (vv) { vv.addEventListener('resize', acomodar); vv.addEventListener('scroll', acomodar); }
  campo.addEventListener('focus', acomodar); campo.addEventListener('blur', function () { setTimeout(acomodar, 50); });
  chico.addEventListener('change', acomodar);

  function ajustar() { campo.style.height = 'auto'; campo.style.height = Math.min(campo.scrollHeight + 4, 96) + 'px'; }
  function abrir() {
    bienvenida(); pintar(); panel.hidden = false; teaser.hidden = true;
    fab.setAttribute('aria-expanded', 'true'); fab.classList.add('abierto'); fab.classList.remove('llama');
    document.documentElement.classList.add('asis-abierto'); acomodar();
    setTimeout(function () { if (!chico.matches) campo.focus({ preventScroll: true }); lista.scrollTop = lista.scrollHeight; }, 60);
  }
  function cerrarPanel() {
    panel.hidden = true; fab.setAttribute('aria-expanded', 'false'); fab.classList.remove('abierto');
    document.documentElement.classList.remove('asis-abierto', 'asis-teclado'); panel.style.bottom = ''; panel.style.height = ''; fab.focus();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-asistente]');
    if (!b) return;
    e.preventDefault(); panel.hidden ? abrir() : cerrarPanel();
  });
  cerrar.addEventListener('click', cerrarPanel);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) cerrarPanel(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); enviar(campo.value); });
  campo.addEventListener('input', ajustar);
  campo.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar(campo.value); } });
  chips.addEventListener('click', function (e) { var b = e.target.closest('button[data-q]'); if (b) frecuente(b); });
  document.getElementById('asis-teaser-x').addEventListener('click', function () {
    teaser.hidden = true; fab.classList.remove('llama');
    try { sessionStorage.setItem(CLAVE + ':t', '1'); } catch (e) {}
  });

  // Invitación: aparece una sola vez por visita, sin tapar la web ni repetirse.
  var yaVisto = false;
  try { yaVisto = sessionStorage.getItem(CLAVE + ':t') === '1' || estado.msgs.length > 1; } catch (e) {}
  if (!yaVisto) {
    setTimeout(function () {
      if (panel.hidden) { teaser.hidden = false; fab.classList.add('llama'); try { sessionStorage.setItem(CLAVE + ':t', '1'); } catch (e) {} }
    }, 6000);
    setTimeout(function () { teaser.hidden = true; fab.classList.remove('llama'); }, 20000);
  }
})();

/* En celular el botón se achica al llegar al pie para no tapar el crédito */
(function () {
  var pie = document.querySelector(".pie"), fab = document.getElementById("asis-fab");
  if (!pie || !fab || !window.IntersectionObserver) return;
  new IntersectionObserver(function (e) { fab.classList.toggle("compacto", e[0].isIntersecting); }).observe(pie);
})();
