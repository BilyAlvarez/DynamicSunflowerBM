/**
 * Girasol Dinámico
 *
 * Toca un lado de la pantalla (o usa las flechas ← →) y sopla una brisa de
 * otoño hacia ese lado: la planta se mece, la cabeza acelera su giro en el
 * sentido del viento y aparecen líneas de viento, partículas y hojas.
 *
 * La entrada de la escena es CSS (css/main.css). Este archivo controla el giro
 * de la cabeza y los efectos, todos con la Web Animations API.
 */
(() => {
  'use strict';

  /* Configuración
     ======================================================================== */

  const COLORES_HOJA = ['#D2691E', '#B22222', '#DAA520', '#8B4513', '#CD853F', '#E07B39'];
  const COLORES_PARTICULA = ['#FFFFFF', '#F5F5DC', '#FAEBD7', '#FFE4C4'];

  /** Formas de hoja en un lienzo de 30 × 30: almendra, arce, redonda, alargada y estrella. */
  const FORMAS_HOJA = [
    'M15,2 Q25,8 28,15 Q25,22 15,28 Q5,22 2,15 Q5,8 15,2 Z',
    'M15,2 L18,10 L28,8 L20,14 L28,22 L18,18 L15,28 L12,18 L2,22 L10,14 L2,8 L12,10 Z',
    'M15,3 A12,12 0 1,1 14.9,3 Z',
    'M15,2 Q22,8 24,15 Q22,22 15,28 Q8,22 6,15 Q8,8 15,2 Z',
    'M15,2 L17,11 L26,11 L19,17 L21,26 L15,21 L9,26 L11,17 L4,11 L13,11 Z'
  ];

  const VUELTA_NORMAL_MS = 20000;   // duración de una vuelta de la cabeza en reposo
  const ESPERA_RAFAGA_MS = 350;     // tiempo mínimo entre ráfagas
  const MAX_EFECTOS = 160;          // tope de elementos animados a la vez

  /* Utilidades
     ======================================================================== */

  const azar = (min, max) => min + Math.random() * (max - min);
  const elegir = (lista) => lista[Math.floor(Math.random() * lista.length)];
  const suavizar = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);

  /* Escena
     ======================================================================== */

  class Girasol {
    constructor() {
      this.escena = document.getElementById('escena');
      this.planta = document.getElementById('planta');
      this.cabeza = document.getElementById('cabeza');
      this.efectos = document.getElementById('efectos');
      this.pista = document.getElementById('pista');

      this.movimientoReducido = matchMedia('(prefers-reduced-motion: reduce)');
      this.listo = false;
      this.ultimaRafaga = 0;
      this.rampa = 0;
      this.temporizadorCalma = 0;

      // Giro continuo de la cabeza; su velocidad y sentido se cambian con playbackRate.
      this.giro = this.cabeza.animate(
        [{ transform: 'rotate(0turn)' }, { transform: 'rotate(1turn)' }],
        { duration: VUELTA_NORMAL_MS, iterations: Infinity }
      );
      this.giro.pause();

      this.escuchar();
      this.entrar();
    }

    get reducido() {
      return this.movimientoReducido.matches;
    }

    /** Espera a que termine la entrada de la cabeza para empezar a girar y aceptar viento. */
    entrar() {
      const empezar = () => {
        if (this.listo) return;
        this.listo = true;
        this.giro.play();
      };
      this.cabeza.parentElement.addEventListener('animationend', empezar, { once: true });
      setTimeout(empezar, this.reducido ? 200 : 2400); // por si la animación no llega a dispararse
    }

    /** Toque o clic, teclado y cambio de pestaña. */
    escuchar() {
      this.escena.addEventListener('pointerdown', (e) => {
        if (e.button > 0) return;
        this.rafaga(e.clientX > window.innerWidth / 2 ? 1 : -1, e.clientY);
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') this.rafaga(1);
        else if (e.key === 'ArrowLeft') this.rafaga(-1);
        else if (e.key === ' ' || e.key === 'Enter') this.rafaga(Math.random() < 0.5 ? -1 : 1);
        else return;
        e.preventDefault();
      });

      // Con la pestaña oculta se descartan los efectos pendientes para que no se acumulen.
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) this.efectos.replaceChildren();
      });
    }

    /**
     * Lanza una ráfaga de viento.
     * @param {1|-1} direccion  1 hacia la derecha, -1 hacia la izquierda.
     * @param {number} [alturaToque]  Coordenada Y del toque, para centrar las líneas de viento.
     */
    rafaga(direccion, alturaToque) {
      const ahora = performance.now();
      if (!this.listo || ahora - this.ultimaRafaga < ESPERA_RAFAGA_MS) return;
      this.ultimaRafaga = ahora;
      this.pista.classList.add('pista--oculta');

      this.mecerPlanta(direccion);
      this.acelerarCabeza(direccion);
      this.lineasViento(direccion, alturaToque);
      this.particulas(direccion);
      this.hojas();
    }

    /* Planta y cabeza
       ---------------------------------------------------------------------- */

    /** Vaivén amortiguado desde la base del tallo. */
    mecerPlanta(direccion) {
      const grados = this.reducido ? 1.5 : 5;
      this.planta.animate(
        [
          { transform: 'rotate(0deg)' },
          { transform: `rotate(${grados * direccion}deg)`, offset: 0.3 },
          { transform: `rotate(${-grados * 0.4 * direccion}deg)`, offset: 0.65 },
          { transform: `rotate(${grados * 0.15 * direccion}deg)`, offset: 0.85 },
          { transform: 'rotate(0deg)' }
        ],
        { duration: 2600, easing: 'ease-in-out' }
      );
    }

    /** Acelera el giro en el sentido del viento y después lo devuelve a su ritmo normal. */
    acelerarCabeza(direccion) {
      const pico = (this.reducido ? 3 : 9) * direccion;
      clearTimeout(this.temporizadorCalma);
      this.cambiarVelocidad(pico, 450);
      this.temporizadorCalma = setTimeout(() => this.cambiarVelocidad(1, 1800), 1300);
    }

    /** Interpola playbackRate cuadro a cuadro; un valor negativo invierte el sentido. */
    cambiarVelocidad(destino, duracion) {
      cancelAnimationFrame(this.rampa);
      const inicio = performance.now();
      const desde = this.giro.playbackRate;
      const paso = (t) => {
        const p = Math.min(1, (t - inicio) / duracion);
        this.giro.playbackRate = desde + (destino - desde) * suavizar(p);
        if (p < 1) this.rampa = requestAnimationFrame(paso);
      };
      this.rampa = requestAnimationFrame(paso);
    }

    /* Efectos
       ---------------------------------------------------------------------- */

    /** Añade un elemento a la capa de efectos, lo anima y lo retira al terminar. */
    animarEfecto(elemento, keyframes, opciones) {
      if (this.efectos.childElementCount >= MAX_EFECTOS) return;
      this.efectos.appendChild(elemento);
      const animacion = elemento.animate(keyframes, { fill: 'forwards', ...opciones });
      animacion.onfinish = () => elemento.remove();
      animacion.oncancel = () => elemento.remove();
    }

    /** Líneas que salen del centro hacia el lado tocado, a la altura del toque. */
    lineasViento(direccion, alturaToque) {
      const ancho = window.innerWidth;
      const alto = window.innerHeight;
      const cantidad = this.reducido ? 2 : Math.round(azar(5, 9));
      const centroY = alturaToque ?? alto * 0.4;

      for (let i = 0; i < cantidad; i++) {
        const linea = document.createElement('div');
        linea.className = 'linea-viento';

        const largo = ancho * azar(0.12, 0.3);
        const y = Math.min(alto * 0.85, Math.max(alto * 0.05, centroY + azar(-0.25, 0.25) * alto));
        const desde = ancho * 0.5 + direccion * ancho * azar(0, 0.1) - largo / 2;
        const hasta = desde + direccion * ancho * azar(0.35, 0.55);

        linea.style.width = `${largo}px`;
        linea.style.top = `${y}px`;
        this.animarEfecto(linea, [
          { transform: `translateX(${desde}px)`, opacity: 0 },
          { opacity: 0.9, offset: 0.15 },
          { opacity: 0.9, offset: 0.8 },
          { transform: `translateX(${hasta}px)`, opacity: 0 }
        ], { duration: azar(1200, 2000), delay: i * 110, easing: 'ease-out' });
      }
    }

    /** Partículas de polvo arrastradas en el lado del viento; su tamaño escala con la pantalla. */
    particulas(direccion) {
      const ancho = window.innerWidth;
      const alto = window.innerHeight;
      const escala = Math.min(ancho, alto);
      const cantidad = this.reducido ? 6 : Math.round(azar(18, 28));

      for (let i = 0; i < cantidad; i++) {
        const particula = document.createElement('div');
        particula.className = 'particula';

        const tamano = azar(2, 5) * Math.max(1, escala / 700);
        const x = direccion > 0 ? ancho * azar(0.55, 0.95) : ancho * azar(0.05, 0.45);
        const recorrido = direccion * escala * azar(0.08, 0.18);

        particula.style.width = particula.style.height = `${tamano}px`;
        particula.style.top = `${alto * azar(0.15, 0.7)}px`;
        particula.style.background = elegir(COLORES_PARTICULA);
        this.animarEfecto(particula, [
          { transform: `translate(${x}px, 0) scale(1)`, opacity: 1 },
          { transform: `translate(${x + recorrido}px, ${azar(-0.05, 0.05) * escala}px) scale(0.3)`, opacity: 0 }
        ], { duration: azar(1400, 2400), delay: i * 45, easing: 'ease-out' });
      }
    }

    /** Hojas que caen por ambos lados con vaivén lateral, deriva y giro aleatorios. */
    hojas() {
      const ancho = window.innerWidth;
      const alto = window.innerHeight;
      const escala = Math.min(ancho, alto);
      const cantidad = this.reducido ? 3 : 14;

      for (let i = 0; i < cantidad; i++) {
        const hoja = document.createElement('div');
        hoja.className = 'hoja';
        hoja.appendChild(this.crearHojaSVG());

        const x = Math.random() < 0.5 ? ancho * azar(0, 0.35) : ancho * azar(0.65, 1);
        const sentido = Math.random() < 0.5 ? -1 : 1;
        const vaiven = escala * azar(0.03, 0.08) * sentido;
        const deriva = escala * azar(0.05, 0.15) * sentido;
        const giros = azar(0.6, 1.4) * 360 * sentido;
        const caida = alto + 60;

        // Cinco puntos de la trayectoria: aparece, cae oscilando y se desvanece al final.
        const keyframes = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
          offset: t,
          opacity: t === 0 || t === 1 ? 0 : 1,
          transform:
            `translate(${x + deriva * t + Math.sin(t * Math.PI * 2) * vaiven}px, ${-40 + caida * t}px) ` +
            `rotate(${giros * t}deg)`
        }));

        this.animarEfecto(hoja, keyframes, {
          duration: azar(2600, 4200) * Math.max(1, alto / 900),
          delay: i * 120,
          easing: 'ease-in'
        });
      }
    }

    /** SVG de una hoja con forma y color aleatorios. */
    crearHojaSVG() {
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', '0 0 30 30');
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', elegir(FORMAS_HOJA));
      path.setAttribute('fill', elegir(COLORES_HOJA));
      svg.appendChild(path);
      return svg;
    }
  }

  /* Inicio
     ======================================================================== */

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new Girasol());
  } else {
    new Girasol();
  }
})();
