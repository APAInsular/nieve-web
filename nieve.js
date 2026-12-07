/*!
 * nieve-web v1.1.0 · Nieve de Navidad para cualquier web, en un solo archivo y sin dependencias.
 * © 2026 Platita Software (https://platita.es) · Licencia MIT · Hecho con ayuda de Claude (Anthropic)
 * https://platita.es/herramientas/nieve/ · https://github.com/APAInsular/nieve-web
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
 *   data-recordar="no"          No guardar en el navegador si el visitante la quita.
 *   data-manual                 No empezar sola: se arranca con NieveWeb.iniciar({ ... }).
 *
 * API (desde la 1.1.0):
 *   var nieve = NieveWeb.iniciar({ color: '#6cc0f5', copos: 50, lado: 'derecha' });  // mismas opciones, sin «data-»
 *   nieve.destruir();                                                                // la quita del todo
 *   NieveWeb.version                                                                 // '1.1.0'
 */
(function () {
  'use strict';

  var VERSION = '1.1.0';
  var CLAVE = 'nieve-web';
  var script = document.currentScript;
  var actual = null;

  function sinMovimiento() {
    return window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  }

  function fecha(texto, finDelDia) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto || '');
    if (!m) return null;
    return finDelDia ? new Date(+m[1], m[2] - 1, +m[3], 23, 59, 59) : new Date(+m[1], m[2] - 1, +m[3]);
  }

  // ¿Toca nieve hoy? Sin fechas: del 1 de diciembre al 6 de enero de cada año
  function toca(opc) {
    var hoy = new Date();
    var desde = fecha(opc.desde, false);
    var hasta = fecha(opc.hasta, true);
    if (desde || hasta) return (!desde || hoy >= desde) && (!hasta || hoy <= hasta);
    return hoy.getMonth() === 11 || (hoy.getMonth() === 0 && hoy.getDate() <= 6);
  }

  function rgb(hex) {
    var h = String(hex || '').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (!/^[0-9a-f]{6}$/i.test(h)) return null;
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)].join(',');
  }

  /** Arranca la nieve con las opciones dadas. Devuelve { destruir } o null si hoy no toca. */
  function iniciar(opc) {
    opc = opc || {};
    if (actual) actual.destruir();

    var movimiento = sinMovimiento();
    if ((movimiento && movimiento.matches) || !toca(opc) || !document.body) return null;

    var color = rgb(opc.color);
    var blanco = !color;
    if (blanco) color = '255,255,255';
    var maxCopos = Math.min(200, Math.max(10, parseInt(opc.copos, 10) || 70));
    var capa = parseInt(opc.capa, 10) || 30;
    var conBoton = opc.boton !== 'no' && opc.boton !== false;
    var textoQuitar = typeof opc.boton === 'string' && opc.boton !== 'no' ? opc.boton : 'Quitar nieve';
    var textoPoner = opc.botonPoner || 'Poner nieve';
    var derecha = opc.lado === 'derecha';
    var recordar = opc.recordar !== 'no' && opc.recordar !== false;

    // Lienzo fijo que no recibe clics y que los lectores de pantalla ignoran (estilos por CSSOM: válidos con CSP)
    var lienzo = document.createElement('canvas');
    lienzo.setAttribute('aria-hidden', 'true');
    var s = lienzo.style;
    s.position = 'fixed';
    s.top = s.left = '0';
    s.width = '100%';
    s.height = '100%';
    s.pointerEvents = 'none';
    s.zIndex = String(capa);
    document.body.appendChild(lienzo);
    var ctx = lienzo.getContext('2d');
    if (!ctx) {
      lienzo.remove();
      return null;
    }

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
    if (recordar) {
      try {
        activa = localStorage.getItem(CLAVE) !== 'no';
      } catch (e) {}
    }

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

    function alPulsar() {
      activa = !activa;
      if (recordar) {
        try {
          localStorage.setItem(CLAVE, activa ? 'si' : 'no');
        } catch (e) {}
      }
      aplicar();
    }
    // Se para cuando la pestaña no está a la vista (no gasta batería ni CPU)
    function alCambiarVisibilidad() {
      if (document.hidden) parar();
      else seguir();
    }
    // Si el visitante activa «reducir movimiento» con la página abierta, se quita todo
    function alCambiarMovimiento(e) {
      if (e.matches) instancia.destruir();
    }

    var instancia = {
      destruir: function () {
        parar();
        window.removeEventListener('resize', medir);
        document.removeEventListener('visibilitychange', alCambiarVisibilidad);
        if (movimiento && movimiento.removeEventListener) movimiento.removeEventListener('change', alCambiarMovimiento);
        lienzo.remove();
        if (boton) boton.remove();
        if (actual === instancia) actual = null;
      },
    };

    medir();
    aplicar();
    if (boton) boton.addEventListener('click', alPulsar);
    window.addEventListener('resize', medir, { passive: true });
    document.addEventListener('visibilitychange', alCambiarVisibilidad);
    if (movimiento && movimiento.addEventListener) movimiento.addEventListener('change', alCambiarMovimiento);

    actual = instancia;
    return instancia;
  }

  window.NieveWeb = { version: VERSION, iniciar: iniciar };

  // Arranque automático con las opciones data-… de la etiqueta <script>, salvo con data-manual
  var datos = (script && script.dataset) || {};
  if (!('manual' in datos)) {
    var arrancar = function () {
      iniciar(datos);
    };
    if (document.body) arrancar();
    else document.addEventListener('DOMContentLoaded', arrancar);
  }
})();
