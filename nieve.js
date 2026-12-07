/*!
 * nieve-web v1.0.0 · Nieve de Navidad para cualquier web, en un solo archivo y sin dependencias.
 * © 2026 Platita Software (https://platita.es) · Licencia MIT · Hecho con ayuda de Claude (Anthropic)
 * https://github.com/APAInsular/nieve-web
 *
 * Uso:
 *   <script src="nieve.js" defer></script>
 *
 * Opciones (todas opcionales, en la propia etiqueta <script>):
 *   data-color="#6cc0f5"        Color de los copos (hex de 3 o 6 cifras). Por defecto, blanco con borde suave.
 *   data-copos="70"             Máximo de copos en pantallas grandes (en el móvil salen unos 25).
 *   data-desde="2026-12-01"     Primer día con nieve (fecha del visitante).
 *   data-hasta="2027-01-06"     Último día con nieve. Sin fechas: del 1 de diciembre al 6 de enero de cada año.
 *   data-boton="Quitar nieve"   Texto del botón para quitarla. data-boton="no" para no mostrar botón.
 *   data-boton-poner="Poner nieve"
 *   data-lado="izquierda"       Esquina del botón: izquierda o derecha.
 *   data-capa="30"              z-index del lienzo (el botón va uno por encima).
 */
(function () {
  'use strict';

  var script = document.currentScript;
  var opc = (script && script.dataset) || {};
  var CLAVE = 'nieve-web';

  // Nada de nieve si el sistema pide «reducir movimiento»
  var sinMovimiento = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  if (sinMovimiento.matches) return;

  // ¿Toca nieve hoy?
  function fecha(texto, finDelDia) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto || '');
    if (!m) return null;
    return finDelDia ? new Date(+m[1], m[2] - 1, +m[3], 23, 59, 59) : new Date(+m[1], m[2] - 1, +m[3]);
  }
  var hoy = new Date();
  var desde = fecha(opc.desde, false);
  var hasta = fecha(opc.hasta, true);
  var toca;
  if (desde || hasta) {
    toca = (!desde || hoy >= desde) && (!hasta || hoy <= hasta);
  } else {
    toca = hoy.getMonth() === 11 || (hoy.getMonth() === 0 && hoy.getDate() <= 6);
  }
  if (!toca) return;

  // Color: hex del usuario o blanco por defecto (con un contorno para que se vea en fondos claros)
  function rgb(hex) {
    var h = (hex || '').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (!/^[0-9a-f]{6}$/i.test(h)) return null;
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)].join(',');
  }
  var color = rgb(opc.color);
  var blanco = !color;
  if (blanco) color = '255,255,255';

  var maxCopos = Math.min(200, Math.max(10, parseInt(opc.copos, 10) || 70));
  var capa = parseInt(opc.capa, 10) || 30;
  var conBoton = opc.boton !== 'no';
  var textoQuitar = opc.boton && opc.boton !== 'no' ? opc.boton : 'Quitar nieve';
  var textoPoner = opc.botonPoner || 'Poner nieve';
  var derecha = opc.lado === 'derecha';

  function iniciar() {
    // Lienzo fijo que no recibe clics y que los lectores de pantalla ignoran
    var lienzo = document.createElement('canvas');
    lienzo.setAttribute('aria-hidden', 'true');
    var s = lienzo.style;
    s.position = 'fixed';
    s.inset = '0';
    s.top = s.left = '0';
    s.width = '100%';
    s.height = '100%';
    s.pointerEvents = 'none';
    s.zIndex = String(capa);
    document.body.appendChild(lienzo);
    var ctx = lienzo.getContext('2d');
    if (!ctx) return;

    var boton = null;
    if (conBoton) {
      boton = document.createElement('button');
      boton.type = 'button';
      var b = boton.style;
      b.position = 'fixed';
      b.bottom = '16px';
      b[derecha ? 'right' : 'left'] = '16px';
      b.zIndex = String(capa + 1);
      b.minHeight = '48px';
      b.padding = '0 16px';
      b.border = '1px solid rgba(0,0,0,.15)';
      b.borderRadius = '999px';
      b.background = 'rgba(255,255,255,.92)';
      b.color = '#1f2937';
      b.font = '600 14px/1 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
      b.boxShadow = '0 6px 18px rgba(0,0,0,.12)';
      b.cursor = 'pointer';
      document.body.appendChild(boton);
    }

    var copos = [];
    var ancho = 0;
    var alto = 0;
    var marco = 0;
    var activa = true;
    try {
      activa = localStorage.getItem(CLAVE) !== 'no';
    } catch (e) {}

    // Tres de cada diez son copos de seis brazos (más grandes y más lentos); el resto, puntos de nieve
    function nuevo(arriba) {
      var estrella = Math.random() < 0.3;
      return {
        x: Math.random() * ancho,
        y: arriba ? -14 : Math.random() * alto,
        r: estrella ? 5 + Math.random() * 5 : 1.8 + Math.random() * 2.4,
        v: estrella ? 0.3 + Math.random() * 0.4 : 0.45 + Math.random() * 0.8,
        fase: Math.random() * Math.PI * 2,
        amp: 0.3 + Math.random() * 0.7,
        a: estrella ? 0.55 + Math.random() * 0.3 : 0.45 + Math.random() * 0.35,
        estrella: estrella,
        giro: Math.random() * Math.PI,
      };
    }

    function pintarEstrella(c) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.giro);
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (var i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.moveTo(0, 0);
        ctx.lineTo(0, c.r);
        ctx.moveTo(0, c.r * 0.6);
        ctx.lineTo(c.r * 0.25, c.r * 0.82);
        ctx.moveTo(0, c.r * 0.6);
        ctx.lineTo(-c.r * 0.25, c.r * 0.82);
      }
      if (blanco) {
        // Contorno gris muy suave debajo para que la nieve blanca se vea sobre fondos claros
        ctx.strokeStyle = 'rgba(100,116,139,' + c.a * 0.35 + ')';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(' + color + ',' + c.a + ')';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
    }

    function medir() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      ancho = window.innerWidth;
      alto = window.innerHeight;
      lienzo.width = ancho * dpr;
      lienzo.height = alto * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Pocos copos: unos 25 en el móvil y el máximo indicado en pantallas grandes
      var total = Math.round(Math.min(maxCopos, Math.max(Math.min(25, maxCopos), ancho / 22)));
      while (copos.length < total) copos.push(nuevo(false));
      copos.length = total;
    }

    function pintar() {
      ctx.clearRect(0, 0, ancho, alto);
      for (var i = 0; i < copos.length; i++) {
        var c = copos[i];
        c.y += c.v;
        c.fase += 0.012;
        c.x += Math.sin(c.fase) * c.amp * 0.4;
        if (c.y > alto + 14) copos[i] = c = nuevo(true);
        if (c.estrella) {
          c.giro += 0.004;
          pintarEstrella(c);
        } else {
          ctx.beginPath();
          ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(' + color + ',' + c.a + ')';
          ctx.fill();
          if (blanco) {
            ctx.strokeStyle = 'rgba(100,116,139,' + c.a * 0.35 + ')';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      marco = requestAnimationFrame(pintar);
    }

    function parar() {
      cancelAnimationFrame(marco);
      marco = 0;
    }
    function seguir() {
      if (activa && !marco && !document.hidden) marco = requestAnimationFrame(pintar);
    }

    function aplicar() {
      lienzo.style.display = activa ? 'block' : 'none';
      if (boton) {
        boton.setAttribute('aria-pressed', String(activa));
        boton.textContent = activa ? textoQuitar : textoPoner;
      }
      if (activa) seguir();
      else {
        parar();
        ctx.clearRect(0, 0, ancho, alto);
      }
    }

    medir();
    aplicar();

    if (boton) {
      boton.addEventListener('click', function () {
        activa = !activa;
        try {
          localStorage.setItem(CLAVE, activa ? 'si' : 'no');
        } catch (e) {}
        aplicar();
      });
    }
    window.addEventListener('resize', medir, { passive: true });
    // Se para cuando la pestaña no está a la vista (no gasta batería ni CPU)
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) parar();
      else seguir();
    });
    // Si el visitante activa «reducir movimiento» con la página abierta, se quita todo
    if (sinMovimiento.addEventListener) {
      sinMovimiento.addEventListener('change', function (e) {
        if (!e.matches) return;
        activa = false;
        aplicar();
        if (boton) boton.remove();
      });
    }
  }

  if (document.body) iniciar();
  else document.addEventListener('DOMContentLoaded', iniciar);
})();
