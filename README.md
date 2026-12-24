# Girasol Dinámico

Girasol animado con HTML, CSS y JavaScript sin dependencias. Toca a un lado de la pantalla y sopla una brisa de otoño hacia ese lado.

## Funcionalidades

- Entrada animada: crece el suelo, sube la planta y aparece la cabeza.
- La cabeza gira sin parar; con el viento acelera en el sentido de la ráfaga y vuelve poco a poco a su ritmo.
- La planta se mece desde la base del tallo.
- Líneas de viento y partículas hacia el lado tocado; hojas de otoño que caen por ambos lados.
- Cielo con sol y nubes que cruzan.
- Responsive en cualquier pantalla: móvil vertical y horizontal, tablet y escritorio. El tamaño se calcula con el lado disponible, usa la altura real del móvil (`dvh`) y respeta las zonas seguras (notch, barra inferior).
- Control con toque, clic o teclado (← →, Espacio, Enter).
- Respeta «reducir movimiento» del sistema.

## Estructura

```text
index.html        escena (cielo, suelo, planta, capa de efectos)
css/main.css      diseño, tamaños y animaciones de entrada
js/girasol.js     viento, giro de la cabeza, partículas y hojas (Web Animations API)
img/              girasol-completo.png y cabeza-de-girasol.png (500×500, fondo transparente)
.github/          despliegue en GitHub Pages
CHANGELOG.md      historial de versiones
```

La cabeza que gira se coloca sobre la del tallo con porcentajes medidos en las imágenes, por eso coincide en cualquier tamaño de pantalla. Las medidas están comentadas al principio de `css/main.css`.

## Ejecutar en local

```bash
npx serve -l 3000 .
```

Abre http://localhost:3000. Para verlo en el móvil desde la misma red Wi-Fi, usa la IP del equipo: `http://<ip-del-pc>:3000`.

## Despliegue

GitHub Pages con `.github/workflows/deploy.yml` en cada push a `main`.

## Créditos

Desarrollado por BMAS-DEV
