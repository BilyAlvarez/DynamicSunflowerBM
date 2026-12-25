(() => {
  'use strict';

  const LEAF_COLORS = ['#D2691E', '#B22222', '#DAA520', '#8B4513', '#CD853F', '#E07B39'];
  const PARTICLE_COLORS = ['#FFFFFF', '#F5F5DC', '#FAEBD7', '#FFE4C4'];

  const LEAF_SHAPES = [
    'M15,2 Q25,8 28,15 Q25,22 15,28 Q5,22 2,15 Q5,8 15,2 Z',
    'M15,2 L18,10 L28,8 L20,14 L28,22 L18,18 L15,28 L12,18 L2,22 L10,14 L2,8 L12,10 Z',
    'M15,3 A12,12 0 1,1 14.9,3 Z',
    'M15,2 Q22,8 24,15 Q22,22 15,28 Q8,22 6,15 Q8,8 15,2 Z',
    'M15,2 L17,11 L26,11 L19,17 L21,26 L15,21 L9,26 L11,17 L4,11 L13,11 Z'
  ];

  const NORMAL_TURN_MS = 20000;
  const GUST_COOLDOWN_MS = 350;
  const MAX_EFFECTS = 160;

  const random = (min, max) => min + Math.random() * (max - min);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const ease = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);

  class Sunflower {
    constructor() {
      this.scene = document.getElementById('scene');
      this.plant = document.getElementById('plant');
      this.head = document.getElementById('head');
      this.effects = document.getElementById('effects');
      this.hint = document.getElementById('hint');

      this.reducedMotionQuery = matchMedia('(prefers-reduced-motion: reduce)');
      this.ready = false;
      this.lastGust = 0;
      this.ramp = 0;
      this.calmTimer = 0;

      this.spin = this.head.animate(
        [{ transform: 'rotate(0turn)' }, { transform: 'rotate(1turn)' }],
        { duration: NORMAL_TURN_MS, iterations: Infinity }
      );
      this.spin.pause();

      this.listen();
      this.enter();
    }

    get reduced() {
      return this.reducedMotionQuery.matches;
    }

    enter() {
      const start = () => {
        if (this.ready) return;
        this.ready = true;
        this.spin.play();
      };
      this.head.parentElement.addEventListener('animationend', start, { once: true });
      setTimeout(start, this.reduced ? 200 : 2400);
    }

    listen() {
      this.scene.addEventListener('pointerdown', (e) => {
        if (e.button > 0) return;
        this.gust(e.clientX > window.innerWidth / 2 ? 1 : -1, e.clientY);
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') this.gust(1);
        else if (e.key === 'ArrowLeft') this.gust(-1);
        else if (e.key === ' ' || e.key === 'Enter') this.gust(Math.random() < 0.5 ? -1 : 1);
        else return;
        e.preventDefault();
      });

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) this.effects.replaceChildren();
      });
    }

    gust(direction, tapY) {
      const now = performance.now();
      if (!this.ready || now - this.lastGust < GUST_COOLDOWN_MS) return;
      this.lastGust = now;
      this.hint.classList.add('hint--hidden');

      this.swayPlant(direction);
      this.speedUpHead(direction);
      this.windLines(direction, tapY);
      this.particles(direction);
      this.leaves();
    }

    swayPlant(direction) {
      const degrees = this.reduced ? 1.5 : 5;
      this.plant.animate(
        [
          { transform: 'rotate(0deg)' },
          { transform: `rotate(${degrees * direction}deg)`, offset: 0.3 },
          { transform: `rotate(${-degrees * 0.4 * direction}deg)`, offset: 0.65 },
          { transform: `rotate(${degrees * 0.15 * direction}deg)`, offset: 0.85 },
          { transform: 'rotate(0deg)' }
        ],
        { duration: 2600, easing: 'ease-in-out' }
      );
    }

    speedUpHead(direction) {
      const peak = (this.reduced ? 3 : 9) * direction;
      clearTimeout(this.calmTimer);
      this.changeSpeed(peak, 450);
      this.calmTimer = setTimeout(() => this.changeSpeed(1, 1800), 1300);
    }

    changeSpeed(target, duration) {
      cancelAnimationFrame(this.ramp);
      const startTime = performance.now();
      const from = this.spin.playbackRate;
      const step = (t) => {
        const p = Math.min(1, (t - startTime) / duration);
        this.spin.playbackRate = from + (target - from) * ease(p);
        if (p < 1) this.ramp = requestAnimationFrame(step);
      };
      this.ramp = requestAnimationFrame(step);
    }

    animateEffect(element, keyframes, options) {
      if (this.effects.childElementCount >= MAX_EFFECTS) return;
      this.effects.appendChild(element);
      const animation = element.animate(keyframes, { fill: 'forwards', ...options });
      animation.onfinish = () => element.remove();
      animation.oncancel = () => element.remove();
    }

    windLines(direction, tapY) {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const count = this.reduced ? 2 : Math.round(random(5, 9));
      const centerY = tapY ?? height * 0.4;

      for (let i = 0; i < count; i++) {
        const line = document.createElement('div');
        line.className = 'wind-line';

        const length = width * random(0.12, 0.3);
        const y = Math.min(height * 0.85, Math.max(height * 0.05, centerY + random(-0.25, 0.25) * height));
        const from = width * 0.5 + direction * width * random(0, 0.1) - length / 2;
        const to = from + direction * width * random(0.35, 0.55);

        line.style.width = `${length}px`;
        line.style.top = `${y}px`;
        this.animateEffect(line, [
          { transform: `translateX(${from}px)`, opacity: 0 },
          { opacity: 0.9, offset: 0.15 },
          { opacity: 0.9, offset: 0.8 },
          { transform: `translateX(${to}px)`, opacity: 0 }
        ], { duration: random(1200, 2000), delay: i * 110, easing: 'ease-out' });
      }
    }

    particles(direction) {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const scale = Math.min(width, height);
      const count = this.reduced ? 6 : Math.round(random(18, 28));

      for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';

        const size = random(2, 5) * Math.max(1, scale / 700);
        const x = direction > 0 ? width * random(0.55, 0.95) : width * random(0.05, 0.45);
        const travel = direction * scale * random(0.08, 0.18);

        particle.style.width = particle.style.height = `${size}px`;
        particle.style.top = `${height * random(0.15, 0.7)}px`;
        particle.style.background = pick(PARTICLE_COLORS);
        this.animateEffect(particle, [
          { transform: `translate(${x}px, 0) scale(1)`, opacity: 1 },
          { transform: `translate(${x + travel}px, ${random(-0.05, 0.05) * scale}px) scale(0.3)`, opacity: 0 }
        ], { duration: random(1400, 2400), delay: i * 45, easing: 'ease-out' });
      }
    }

    leaves() {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const scale = Math.min(width, height);
      const count = this.reduced ? 3 : 14;

      for (let i = 0; i < count; i++) {
        const leaf = document.createElement('div');
        leaf.className = 'leaf';
        leaf.appendChild(this.createLeafSvg());

        const x = Math.random() < 0.5 ? width * random(0, 0.35) : width * random(0.65, 1);
        const side = Math.random() < 0.5 ? -1 : 1;
        const sway = scale * random(0.03, 0.08) * side;
        const drift = scale * random(0.05, 0.15) * side;
        const turns = random(0.6, 1.4) * 360 * side;
        const fall = height + 60;

        const keyframes = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
          offset: t,
          opacity: t === 0 || t === 1 ? 0 : 1,
          transform:
            `translate(${x + drift * t + Math.sin(t * Math.PI * 2) * sway}px, ${-40 + fall * t}px) ` +
            `rotate(${turns * t}deg)`
        }));

        this.animateEffect(leaf, keyframes, {
          duration: random(2600, 4200) * Math.max(1, height / 900),
          delay: i * 120,
          easing: 'ease-in'
        });
      }
    }

    createLeafSvg() {
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', '0 0 30 30');
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', pick(LEAF_SHAPES));
      path.setAttribute('fill', pick(LEAF_COLORS));
      svg.appendChild(path);
      return svg;
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new Sunflower());
  } else {
    new Sunflower();
  }
})();
