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

### Cómo encaja la cabeza

La cabeza que gira se coloca sobre la del tallo con porcentajes medidos en las imágenes (500 × 500 px, fondo transparente), por eso coincide en cualquier tamaño de pantalla:

| Imagen | Medida |
|---|---|
| `girasol-completo.png` | cabeza centrada en (249.5, 161), 219 px de diámetro; base del tallo en y = 467 (93.4 %) |
| `cabeza-de-girasol.png` | flor centrada en (249.5, 241), 331 px de diámetro |

En `css/main.css`, `.cabeza` ocupa el 68.9 % de la planta (`left: 15.5%`, `top: -1%`) y gira alrededor de `49.9% 48.2%`. La planta se mece desde `50% 93.4%`, la base del tallo.

### Tamaños

- `--planta`: lado de la caja de la planta, `min(135vw, 72dvh, 860px)`. El dibujo ocupa el 59 % del ancho de la imagen, así que en vertical la caja puede superar el ancho de la pantalla sin cortar el girasol.
- `--suelo`: alto del suelo, `clamp(56px, 13dvh, 170px)`.
- Móvil en horizontal (alto ≤ 500 px): más planta y menos suelo.

### Código

- `js/girasol.js`: una clase `Girasol`. `rafaga()` coordina el vaivén de la planta, el cambio de velocidad de la cabeza (`playbackRate`, negativo para invertir el sentido) y los efectos. Cada efecto se anima con la Web Animations API y se elimina al terminar, con un tope de 160 simultáneos.
- La entrada de la escena (suelo, planta, cabeza) es CSS; el giro empieza cuando termina la animación de la cabeza.

## Ejecutar en local

```bash
npx serve -l 3000 .
```

Abre http://localhost:3000. Para verlo en el móvil desde la misma red Wi-Fi, usa la IP del equipo: `http://<ip-del-pc>:3000`.

## Despliegue

Sitio publicado: https://bilyalvarez.github.io/DynamicSunflowerBM/

El workflow `.github/workflows/deploy.yml` publica en GitHub Pages en cada push a `main` que toque el sitio (los cambios solo de documentación no despliegan). También se puede lanzar a mano desde **Actions → Pages → Run workflow**.

Qué hace:

1. Copia a `_site/` solo `index.html`, `css/`, `js/` e `img/`.
2. Comprueba que todos los archivos locales que enlaza `index.html` existen.
3. Sube el sitio y lo publica.

Configuración necesaria, una sola vez: **Settings → Pages → Build and deployment → Source: GitHub Actions**. En un repositorio privado, GitHub Pages requiere un plan de pago (Pro, Team o Enterprise); con el plan gratuito el repositorio debe ser público.

Todas las rutas del sitio son relativas, así que funciona igual en `/DynamicSunflowerBM/` que en un dominio propio.

## Créditos

Desarrollado por BMAS-DEV
