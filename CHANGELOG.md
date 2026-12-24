# Cambios

## 2.0.1 · 2026-12-24

- Acciones actualizadas a Node 24 (checkout v7, configure-pages v6, upload-pages-artifact v5, deploy-pages v5).
- Workflow de GitHub Pages renovado: publica solo los archivos del sitio, comprueba los enlaces locales, admite ejecución manual, no despliega por cambios solo de documentación y cancela despliegues en cola.
- Código sin comentarios; la explicación de medidas, tamaños y estructura pasa al README.

## 2.0.0 · 2026-12-24

Reescritura completa con diseño responsive.

- Escena adaptable a cualquier pantalla: móvil vertical y horizontal, tablet y escritorio. Usa la altura visible real del móvil (`dvh`) y las zonas seguras.
- La cabeza giratoria se coloca con porcentajes medidos en las imágenes y coincide con la del tallo en cualquier tamaño.
- La planta se mece desde la base del tallo; la cabeza acelera y frena con suavidad en el sentido del viento.
- Cielo con sol y nubes; suelo con césped.
- Control por teclado (← →, Espacio, Enter) además de toque y clic, y pista de uso.
- Respeta «reducir movimiento» del sistema y limita los efectos simultáneos.
- Código reorganizado y comentado; efectos con la Web Animations API.

## 1.0.0

Primera versión: girasol con entrada animada, giro de la cabeza y brisa de otoño al hacer clic.
