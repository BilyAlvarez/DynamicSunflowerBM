class Girasol {
  constructor() {
    this.suelo = document.getElementById('suelo');
    this.cuerpo = document.getElementById('cuerpo');
    this.flor = document.getElementById('flor');
    this.viento = document.getElementById('viento');
    this.cesped = document.getElementById('cesped');
    this.hojasOtono = document.getElementById('hojasOtono');
    this.isAnimating = false;
    this.isReady = false;
    this.coloresOtono = ['#D2691E', '#8B0000', '#DAA520', '#8B4513', '#CD853F'];
    this.coloresParticulas = ['#FFF', '#F5F5DC', '#FAEBD7', '#FFE4C4'];
    this.formasHojas = [
      this.crearHojaAmapola,
      this.crearHojaMaple,
      this.crearHojaRedonda,
      this.crearHojaAlargada,
      this.crearHojaEstrella
    ];
    this.init();
  }

  init() {
    this.crearCesped();
    this.animarEntrada();
    this.setupEventListeners();
    this.handleImageErrors();
  }

  crearCesped() {
    const svgNS = 'http://www.w3.org/2000/svg';
    const cantidadHierbas = 80;
    
    for (let i = 0; i < cantidadHierbas; i++) {
      const hierba = document.createElementNS(svgNS, 'path');
      const x = (i / cantidadHierbas) * 1000;
      const altura = 20 + Math.random() * 30;
      const curvatura = -10 + Math.random() * 20;
      
      hierba.setAttribute('d', `M${x},60 Q${x + curvatura},${60 - altura/2} ${x + curvatura/2},${60 - altura}`);
      hierba.setAttribute('stroke', Math.random() > 0.5 ? '#228B22' : '#32CD32');
      hierba.setAttribute('stroke-width', '2');
      hierba.setAttribute('fill', 'none');
      hierba.setAttribute('stroke-linecap', 'round');
      hierba.classList.add('girasol__cesped-hierba');
      
      this.cesped.appendChild(hierba);
    }
  }

  animarEntrada() {
    setTimeout(() => {
      this.suelo.classList.add('girasol__suelo--visible');
    }, 0);

    setTimeout(() => {
      this.cuerpo.classList.add('girasol__cuerpo--visible');
    }, 500);

    setTimeout(() => {
      this.flor.classList.add('girasol__flor--visible');
      this.isReady = true;
    }, 1500);
  }

  setupEventListeners() {
    document.addEventListener('click', (e) => this.handleDocumentClick(e));
  }

  handleDocumentClick(e) {
    if (this.isAnimating || !this.isReady) return;
    
    const anchoVentana = window.innerWidth;
    const posicionClic = e.clientX;
    const esDerecha = posicionClic > anchoVentana / 2;
    
    this.triggerBrisaOtono(esDerecha);
  }

  triggerBrisaOtono(esDerecha) {
    if (this.isAnimating) return;
    this.isAnimating = true;

    this.incluirCabeza(esDerecha);
    this.crearLineasViento(esDerecha);
    this.crearParticulas(esDerecha);
    this.crearHojasCayendo(esDerecha);
    this.incluirCesped(esDerecha);

    setTimeout(() => this.restaurarNorma(), 3000);
  }

  inclinarCabeza(esDerecha) {
    this.flor.classList.remove('girasol__flor--visible');
    this.flor.classList.remove('girasol__flor--tilt-derecha');
    this.flor.classList.remove('girasol__flor--tilt-izquierda');
    
    const claseTilt = esDerecha 
      ? 'girasol__flor--tilt-derecha' 
      : 'girasol__flor--tilt-izquierda';
    this.flor.classList.add(claseTilt);
  }

  crearLineasViento(esDerecha) {
    const cantidadLineas = 5 + Math.floor(Math.random() * 4);
    
    for (let i = 0; i < cantidadLineas; i++) {
      setTimeout(() => {
        const linea = document.createElement('div');
        linea.className = 'girasol__linea-viento';
        
        const claseViento = esDerecha 
          ? 'girasol__linea-viento--derecha' 
          : 'girasol__linea-viento--izquierda';
        linea.classList.add(claseViento);
        
        linea.style.top = `${10 + Math.random() * 60}%`;
        linea.style.width = `${100 + Math.random() * 200}px`;
        linea.style.animationDuration = `${1.5 + Math.random() * 1}s`;
        linea.style.animationDelay = `${i * 0.15}s`;
        
        this.viento.appendChild(linea);
        setTimeout(() => linea.remove(), 3000);
      }, i * 150);
    }
  }

  crearParticulas(esDerecha) {
    const cantidadParticulas = 20 + Math.floor(Math.random() * 10);
    
    for (let i = 0; i < cantidadParticulas; i++) {
      setTimeout(() => {
        const particula = document.createElement('div');
        particula.className = 'girasol__particula';
        
        const claseParticula = esDerecha 
          ? 'girasol__particula--derecha' 
          : 'girasol__particula--izquierda';
        particula.classList.add(claseParticula);
        
        particula.style.left = esDerecha 
          ? `${60 + Math.random() * 40}%` 
          : `${Math.random() * 40}%`;
        particula.style.top = `${20 + Math.random() * 50}%`;
        particula.style.backgroundColor = this.coloresParticulas[Math.floor(Math.random() * this.coloresParticulas.length)];
        particula.style.width = `${2 + Math.random() * 4}px`;
        particula.style.height = particula.style.width;
        particula.style.setProperty('--particula-drift-y', `${-30 + Math.random() * 60}px`);
        particula.style.animationDuration = `${1.5 + Math.random() * 1}s`;
        particula.style.animationDelay = `${i * 0.05}s`;
        
        this.viento.appendChild(particula);
        setTimeout(() => particula.remove(), 3000);
      }, i * 50);
    }
  }

  crearHojasCayendo(esDerecha) {
    const cantidadHojas = 15;
    for (let i = 0; i < cantidadHojas; i++) {
      setTimeout(() => this.crearHoja(esDerecha), i * 120);
    }
  }

  crearHoja(esDerecha) {
    const contenedor = document.createElement('div');
    contenedor.className = 'girasol__hoja-otono';
    
    const claseCaida = esDerecha 
      ? 'girasol__hoja-otono--derecha' 
      : 'girasol__hoja-otono--izquierda';
    contenedor.classList.add(claseCaida);
    
    contenedor.style.left = esDerecha 
      ? `${65 + Math.random() * 35}%` 
      : `${Math.random() * 35}%`;
    contenedor.style.animationDuration = `${2 + Math.random() * 2}s`;
    
    const svg = this.generarHojaSVG();
    contenedor.appendChild(svg);
    
    this.hojasOtono.appendChild(contenedor);
    setTimeout(() => contenedor.remove(), 4500);
  }

  generarHojaSVG() {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 30 30');
    svg.setAttribute('xmlns', svgNS);
    
    const color = this.getColorOtono();
    const tipoHoja = Math.floor(Math.random() * this.formasHojas.length);
    
    this.formasHojas[tipoHoja](svg, color, svgNS);
    
    return svg;
  }

  crearHojaAmapola(svg, color, svgNS) {
    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', 'M15,2 Q25,8 28,15 Q25,22 15,28 Q5,22 2,15 Q5,8 15,2 Z');
    path.setAttribute('fill', color);
    svg.appendChild(path);
  }

  crearHojaMaple(svg, color, svgNS) {
    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', 'M15,2 L18,10 L28,8 L20,14 L28,22 L18,18 L15,28 L12,18 L2,22 L10,14 L2,8 L12,10 Z');
    path.setAttribute('fill', color);
    svg.appendChild(path);
  }

  crearHojaRedonda(svg, color, svgNS) {
    const circle = document.createElementNS(svgNS, 'circle');
    circle.setAttribute('cx', '15');
    circle.setAttribute('cy', '15');
    circle.setAttribute('r', '12');
    circle.setAttribute('fill', color);
    svg.appendChild(circle);
  }

  crearHojaAlargada(svg, color, svgNS) {
    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', 'M15,2 Q22,8 24,15 Q22,22 15,28 Q8,22 6,15 Q8,8 15,2 Z');
    path.setAttribute('fill', color);
    svg.appendChild(path);
  }

  crearHojaEstrella(svg, color, svgNS) {
    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', 'M15,2 L17,11 L26,11 L19,17 L21,26 L15,21 L9,26 L11,17 L4,11 L13,11 Z');
    path.setAttribute('fill', color);
    svg.appendChild(path);
  }

  getColorOtono() {
    const indice = Math.floor(Math.random() * this.coloresOtono.length);
    return this.coloresOtono[indice];
  }

  incluirCesped(esDerecha) {
    const hierbas = this.cesped.querySelectorAll('.girasol__cesped-hierba');
    hierbas.forEach(hierba => {
      const claseViento = esDerecha 
        ? 'girasol__cesped-hierba--viento-derecha' 
        : 'girasol__cesped-hierba--viento-izquierda';
      hierba.classList.add(claseViento);
    });
  }

  restaurarNorma() {
    this.flor.classList.remove('girasol__flor--tilt-derecha');
    this.flor.classList.remove('girasol__flor--tilt-izquierda');
    this.flor.classList.add('girasol__flor--visible');
    
    const hierbas = this.cesped.querySelectorAll('.girasol__cesped-hierba');
    hierbas.forEach(hierba => {
      hierba.classList.remove('girasol__cesped-hierba--viento-derecha');
      hierba.classList.remove('girasol__cesped-hierba--viento-izquierda');
    });
    
    this.isAnimating = false;
  }

  handleImageErrors() {
    const imagenFlor = document.querySelector('.girasol__flor-imagen');
    if (imagenFlor) {
      imagenFlor.onerror = () => {
        imagenFlor.src = 'img/cabeza-de-girasol.png';
        imagenFlor.alt = 'Imagen de girasol no disponible';
      };
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new Girasol();
});
