# Sala de juegos

Juegos de navegador: Trancazo, Hora Pico, Llamada en Espera, Ajolote Neón, Sopla y Bolón de nieve.
Sitio estático: la carpeta `public` se publica en Render.

## En línea
Trancazo trae su propio modo en línea. Llamada en Espera, Hora Pico y Bolón de nieve usan `public/en-linea/en-linea.js`
(códigos de 4 letras, sala, revancha y desconexión); sus instrucciones están al inicio de ese archivo.
Los navegadores se conectan directo con WebRTC; el servicio público de PeerJS solo los presenta.
Si cambias las reglas de un juego en línea, súbele la `v` para que no se mezclen versiones.
